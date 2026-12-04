import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_HEIGHT_PX = 1123; // 297mm at 96dpi
const PAGE_PADDING_TOP = 24;
const PAGE_PADDING_BOTTOM = 44;
const MAX_PAGE_CONTENT_HEIGHT = A4_HEIGHT_PX - PAGE_PADDING_TOP - PAGE_PADDING_BOTTOM;

function createPageShell(pageNum: number, totalPages: number): HTMLDivElement {
  const page = document.createElement('div');
  page.style.width = `${A4_WIDTH_PX}px`;
  page.style.minHeight = `${A4_HEIGHT_PX}px`;
  page.style.height = `${A4_HEIGHT_PX}px`;
  page.style.backgroundColor = '#ffffff';
  page.style.direction = 'rtl';
  page.style.textAlign = 'right';
  page.style.fontFamily =
    "'Heebo', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
  page.style.color = '#172635';
  page.style.position = 'relative';
  page.style.boxSizing = 'border-box';
  page.style.overflow = 'hidden';

  const body = document.createElement('div');
  body.className = 'pdf-page-inner';
  body.style.display = 'flex';
  body.style.flexDirection = 'column';
  body.style.gap = '14px';
  body.style.padding = '0';
  page.appendChild(body);

  const footer = document.createElement('div');
  footer.style.position = 'absolute';
  footer.style.bottom = '0';
  footer.style.left = '0';
  footer.style.right = '0';
  footer.style.height = '36px';
  footer.style.padding = '0 28px';
  footer.style.display = 'flex';
  footer.style.alignItems = 'center';
  footer.style.justifyContent = 'space-between';
  footer.style.backgroundColor = '#f3f4f6';
  footer.style.borderTop = '1px solid #dfe5eb';
  footer.style.fontSize = '12px';
  footer.style.color = '#5a6a7a';
  footer.innerHTML = `<span>הופק באמצעות מערכת מסדר (misdar)</span><span>עמוד ${pageNum} מתוך ${totalPages}</span>`;
  page.appendChild(footer);

  return page;
}

export interface PdfGenerationResult {
  mode: 'shared' | 'downloaded';
  fileName: string;
}

/**
 * Generates a crisp multi-page RTL Hebrew A4 PDF from the report preview element,
 * paginating discrete `.pdf-block` children so room cards never split awkwardly across pages.
 */
export async function generateSmartRtlPdf(
  sourceElement: HTMLElement,
  fileName: string,
  preferNativeShare = false
): Promise<PdfGenerationResult> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // Stage off-screen fixed-width A4 container so mobile screens render identical crisp desktop A4 layout
  const stage = document.createElement('div');
  stage.style.position = 'fixed';
  stage.style.left = '-12000px';
  stage.style.top = '0';
  stage.style.width = `${A4_WIDTH_PX}px`;
  stage.style.background = '#ffffff';
  stage.style.zIndex = '-1';
  document.body.appendChild(stage);

  try {
    const measureHost = document.createElement('div');
    measureHost.style.width = `${A4_WIDTH_PX}px`;
    measureHost.style.direction = 'rtl';
    measureHost.style.background = '#ffffff';
    stage.appendChild(measureHost);

    const blocks = Array.from(sourceElement.querySelectorAll<HTMLElement>('[data-pdf-block]'));
    const clonedBlocks = blocks.map((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      const isFullBleed = el.dataset.pdfBleed === 'true';
      if (!isFullBleed) {
        clone.style.marginRight = '28px';
        clone.style.marginLeft = '28px';
      }
      measureHost.appendChild(clone);
      return {
        node: clone,
        height: clone.getBoundingClientRect().height + 14,
      };
    });

    // Group blocks cleanly into pages
    const pageGroups: HTMLElement[][] = [];
    let currentGroup: HTMLElement[] = [];
    let currentHeight = 0;

    for (const item of clonedBlocks) {
      if (currentGroup.length > 0 && currentHeight + item.height > MAX_PAGE_CONTENT_HEIGHT) {
        pageGroups.push(currentGroup);
        currentGroup = [];
        currentHeight = 0;
      }
      currentGroup.push(item.node);
      currentHeight += item.height;
    }
    if (currentGroup.length > 0) {
      pageGroups.push(currentGroup);
    }

    // Remove temporary measurement host
    measureHost.remove();

    const totalPages = Math.max(1, pageGroups.length);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let i = 0; i < pageGroups.length; i++) {
      const pageShell = createPageShell(i + 1, totalPages);
      const inner = pageShell.querySelector('.pdf-page-inner') as HTMLElement;

      // Add top breathing space on pages 2+ (page 1 starts with full-bleed navy header band)
      if (i > 0) {
        inner.style.paddingTop = '24px';
      }

      for (const blockNode of pageGroups[i]) {
        inner.appendChild(blockNode);
      }

      stage.appendChild(pageShell);

      const canvas = await html2canvas(pageShell, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: A4_WIDTH_PX,
        height: A4_HEIGHT_PX,
        windowWidth: A4_WIDTH_PX,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');

      pageShell.remove();
    }

    const safeFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;

    if (preferNativeShare && typeof navigator !== 'undefined' && navigator.share) {
      const blob = pdf.output('blob');
      const file = new File([blob], safeFileName, { type: 'application/pdf' });
      const navWithCanShare = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (navWithCanShare.canShare && navWithCanShare.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: safeFileName.replace(/\.pdf$/i, ''),
        });
        return { mode: 'shared', fileName: safeFileName };
      }
    }

    pdf.save(safeFileName);
    return { mode: 'downloaded', fileName: safeFileName };
  } finally {
    stage.remove();
  }
}
