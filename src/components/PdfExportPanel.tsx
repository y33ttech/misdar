import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileDown,
  FileText,
  ListChecks,
  MessageCircle,
  Printer,
  Share2,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import type { InspectionReport, PdfExportOptions, PdfExportPreset } from '../types';
import { formatHebrewDate, getPresetExportOptions } from '../data/presets';
import { generateSmartRtlPdf } from '../utils/pdfGenerator';
import { formatReportAsText } from '../utils/textFormat';

interface PdfExportPanelProps {
  report: InspectionReport;
  onNotify: (message: string) => void;
}

export const PdfExportPanel: React.FC<PdfExportPanelProps> = ({ report, onNotify }) => {
  const [options, setOptions] = useState<PdfExportOptions>(() =>
    getPresetExportOptions('full', report)
  );
  const [isExporting, setIsExporting] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const selectPreset = (preset: PdfExportPreset) => {
    setOptions(getPresetExportOptions(preset, report));
  };

  const updateOption = <K extends keyof PdfExportOptions>(
    key: K,
    value: PdfExportOptions[K]
  ) => {
    setOptions((prev) => ({
      ...prev,
      preset: key === 'customTitle' ? prev.preset : 'custom',
      [key]: value,
    }));
  };

  const docTitle = options.customTitle.trim() || report.title || 'סיכום מסדר מגורים';

  const buildFileName = () => {
    const cleanDate = report.date || 'today';
    const suffixMap: Record<PdfExportPreset, string> = {
      full: 'misdar-full',
      maintenance_only: 'misdar-binuy',
      general_only: 'misdar-general',
      maintenance_and_general: 'misdar-summary',
      custom: 'misdar-custom',
    };
    return `${suffixMap[options.preset]}-${cleanDate}.pdf`;
  };

  const handleGeneratePdf = async (preferShare: boolean) => {
    if (!previewRef.current) return;
    setIsExporting(true);
    try {
      const result = await generateSmartRtlPdf(
        previewRef.current,
        buildFileName(),
        preferShare
      );
      onNotify(
        result.mode === 'shared'
          ? 'קובץ ה-PDF מוכן לשיתוף!'
          : `קובץ ה-PDF הורד בהצלחה (${result.fileName})`
      );
    } catch (err) {
      console.error('PDF generation failed:', err);
      onNotify('אירעה שגיאה ביצירת ה-PDF. נסה גם את כפתור ההדפסה / שמירה כ-PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyText = async () => {
    const text = formatReportAsText(report, options);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      onNotify('הטקסט הועתק ללוח — מוכן להדבקה בוואטסאפ!');
      setTimeout(() => setCopiedText(false), 2200);
    } catch {
      onNotify('לא ניתן להעתיק אוטומטית בדפדפן זה.');
    }
  };

  const handleWhatsAppShare = () => {
    const text = formatReportAsText(report, options);
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const totalSoldiers = report.rooms.reduce((sum, r) => sum + r.soldiers.length, 0);
  const totalPresent = report.rooms.reduce((sum, r) => sum + r.presentSoldiers.length, 0);
  const totalMaintenance = report.rooms.reduce(
    (sum, r) => sum + r.maintenanceIssues.length,
    0
  );
  const totalGeneral = report.rooms.reduce((sum, r) => sum + r.generalNotes.length, 0);

  const maintenanceRooms = report.rooms.filter(
    (r) => !options.hideEmptyRooms || r.maintenanceIssues.length > 0
  );
  const generalRooms = report.rooms.filter(
    (r) => !options.hideEmptyRooms || r.generalNotes.length > 0
  );

  const badgeLabelMap: Record<PdfExportPreset, string> = {
    full: 'דוח מסדר מלא',
    maintenance_only: 'תקלות בינוי בלבד',
    general_only: 'הערות כלליות בלבד',
    maintenance_and_general: 'בינוי והערות כלליות',
    custom: 'דוח מותאם אישית',
  };

  return (
    <section>
      <div className="section-heading-wrap no-print">
        <div>
          <h1 className="section-title">דוחות וייצוא PDF</h1>
          <div className="deco-line" />
          <p className="section-subtitle">
            בחר סוג דוח — מסדר מלא, ריכוז תקלות בינוי בלבד, הערות כלליות בלבד או שילוב מותאם — והורד PDF מוכן לשליחה.
          </p>
        </div>
      </div>

      <div className="export-layout">
        {/* Controls Column */}
        <aside className="export-controls-panel no-print" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Quick Presets */}
          <div className="card">
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem', fontWeight: 700 }}>
              1. בחר תבנית דוח
            </h2>

            <div className="preset-grid">
              <button
                type="button"
                className={`preset-card-btn ${options.preset === 'full' ? 'selected' : ''}`}
                onClick={() => selectPreset('full')}
              >
                <FileText size={20} color="#0495f8" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <span className="preset-title">דוח מסדר מלא</span>
                  <span className="preset-desc">
                    כל החדרים, חיילים, נוכחים, בינוי, לבוש, הערות כלליות + טבלת ריכוז בינוי
                  </span>
                </div>
              </button>

              <button
                type="button"
                className={`preset-card-btn ${
                  options.preset === 'maintenance_only' ? 'selected' : ''
                }`}
                onClick={() => selectPreset('maintenance_only')}
              >
                <Wrench size={20} color="#ff425c" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <span className="preset-title">סקשן תקלות בינוי בלבד</span>
                  <span className="preset-desc">
                    ריכוז ממוקד לפי חדרים להעברה ישירה לבינוי / תחזוקה (מסנן חדרים תקינים)
                  </span>
                </div>
              </button>

              <button
                type="button"
                className={`preset-card-btn ${
                  options.preset === 'general_only' ? 'selected' : ''
                }`}
                onClick={() => selectPreset('general_only')}
              >
                <ListChecks size={20} color="#4e9f3d" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <span className="preset-title">סקשן הערות כלליות בלבד</span>
                  <span className="preset-desc">
                    ריכוז משימות ניקיון וסדר לפי חדרים לטיפול החיילים
                  </span>
                </div>
              </button>

              <button
                type="button"
                className={`preset-card-btn ${
                  options.preset === 'maintenance_and_general' ? 'selected' : ''
                }`}
                onClick={() => selectPreset('maintenance_and_general')}
              >
                <SlidersHorizontal
                  size={20}
                  color="#172635"
                  style={{ flexShrink: 0, marginTop: 2 }}
                />
                <div>
                  <span className="preset-title">בינוי + הערות כלליות (ריכוז משולב)</span>
                  <span className="preset-desc">
                    שני סקשנים ממוקדים ללא רשימות שמות ונוכחות
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Custom Sections Toggle */}
          <div className="card">
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem', fontWeight: 700 }}>
              2. התאמת סקשנים בדוח
            </h2>

            <div className="field-group" style={{ marginBottom: '0.85rem' }}>
              <label className="field-label" htmlFor="pdf-custom-title">
                כותרת הדוח ב-PDF
              </label>
              <input
                id="pdf-custom-title"
                type="text"
                className="input"
                value={options.customTitle}
                onChange={(e) => updateOption('customTitle', e.target.value)}
              />
            </div>

            <div className="checkbox-list">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={options.includeRoomCards}
                  onChange={(e) => updateOption('includeRoomCards', e.target.checked)}
                />
                <span>הצג פירוט מלא לפי כרטיס לכל חדר</span>
              </label>

              {options.includeRoomCards && (
                <div
                  style={{
                    paddingRight: '1.45rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                    borderRight: '2px solid var(--border-light)',
                  }}
                >
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={options.includeSoldiers}
                      onChange={(e) => updateOption('includeSoldiers', e.target.checked)}
                    />
                    <span>שמות חיילי החדר</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={options.includeAttendance}
                      onChange={(e) => updateOption('includeAttendance', e.target.checked)}
                    />
                    <span>שמות נוכחים במסדר</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={options.includeMaintenance}
                      onChange={(e) => updateOption('includeMaintenance', e.target.checked)}
                    />
                    <span>תקלות בינוי</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={options.includeUniform}
                      onChange={(e) => updateOption('includeUniform', e.target.checked)}
                    />
                    <span>הערות הופעה ולבוש</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={options.includeGeneral}
                      onChange={(e) => updateOption('includeGeneral', e.target.checked)}
                    />
                    <span>הערות כלליות</span>
                  </label>
                </div>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={options.includeMaintenanceSummarySection}
                  onChange={(e) =>
                    updateOption('includeMaintenanceSummarySection', e.target.checked)
                  }
                />
                <span>סקשן ריכוז תקלות בינוי</span>
              </label>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={options.includeGeneralSummarySection}
                  onChange={(e) =>
                    updateOption('includeGeneralSummarySection', e.target.checked)
                  }
                />
                <span>סקשן ריכוז הערות כלליות</span>
              </label>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={options.hideEmptyRooms}
                  onChange={(e) => updateOption('hideEmptyRooms', e.target.checked)}
                />
                <span>הסתר חדרים ללא תקלות/הערות בטבלאות הריכוז</span>
              </label>
            </div>
          </div>

          {/* Export Action Buttons */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem', fontWeight: 700 }}>
              3. הפקה ושיתוף
            </h2>

            <button
              type="button"
              className="btn btn-primary btn-full"
              disabled={isExporting}
              onClick={() => handleGeneratePdf(false)}
            >
              <FileDown size={18} />
              {isExporting ? 'מייצר קובץ PDF...' : 'הורד קובץ PDF'}
            </button>

            <button
              type="button"
              className="btn btn-green btn-full"
              disabled={isExporting}
              onClick={() => handleGeneratePdf(true)}
            >
              <Share2 size={17} />
              שתף קובץ PDF בנייד (וואטסאפ / מייל)
            </button>

            <button
              type="button"
              className="btn btn-outline btn-full"
              onClick={() => window.print()}
            >
              <Printer size={17} />
              הדפסה / שמירה כ-PDF וקטורי
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.2rem' }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopyText}>
                {copiedText ? <Check size={15} color="#4e9f3d" /> : <Copy size={15} />}
                {copiedText ? 'הועתק!' : 'העתק טקסט'}
              </button>
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={handleWhatsAppShare}
              >
                <MessageCircle size={15} />
                שלח בוואטסאפ
              </button>
            </div>
          </div>
        </aside>

        {/* Live A4 Document Preview */}
        <div className="preview-stage">
          <div ref={previewRef} className="pdf-document">
            {/* Full-bleed Navy Header Band */}
            <div className="pdf-header-band" data-pdf-block="header" data-pdf-bleed="true">
              <div>
                <h2 className="pdf-doc-title">{docTitle}</h2>
                <p className="pdf-doc-subtitle">
                  {report.unitName ? `יחידה / גף: ${report.unitName}` : 'דוח מסדר מגורים'}
                  {report.date ? `  •  תאריך: ${formatHebrewDate(report.date)}` : ''}
                  {report.inspectorName.trim()
                    ? `  •  מבצע המסדר: ${report.inspectorName.trim()}`
                    : ''}
                </p>
              </div>
              <span className="pdf-doc-badge">{badgeLabelMap[options.preset]}</span>
            </div>

            <div className="pdf-body">
              {/* Meta Summary Strip */}
              <div className="pdf-meta-strip" data-pdf-block="meta">
                <span>
                  <strong>סה״כ חדרים:</strong> {report.rooms.length}
                </span>
                <span>
                  <strong>נוכחות במסדר:</strong> {totalPresent}/{totalSoldiers} חיילים
                </span>
                <span>
                  <strong>תקלות בינוי:</strong> {totalMaintenance}
                </span>
                <span>
                  <strong>הערות כלליות:</strong> {totalGeneral}
                </span>
              </div>

              {/* Per-room detail cards */}
              {options.includeRoomCards && (
                <>
                  <div className="pdf-section-title-block" data-pdf-block="rooms-heading">
                    <h3 className="pdf-section-title">פירוט מסדר לפי חדרים</h3>
                    <div className="deco-line" />
                  </div>

                  {report.rooms.map((room) => (
                    <div
                      key={room.id}
                      className="pdf-room-block"
                      data-pdf-block={`room-${room.id}`}
                    >
                      <div className="pdf-room-head">
                        <span className="pdf-room-title">מספר חדר - {room.roomNumber}</span>
                        {options.includeAttendance && (
                          <span className="pdf-room-attendance">
                            נוכחות: {room.presentSoldiers.length}/{room.soldiers.length}
                          </span>
                        )}
                      </div>

                      <div className="pdf-room-rows">
                        {options.includeSoldiers && (
                          <div className="pdf-field-row">
                            <span className="pdf-field-key">שמות חיילי החדר:</span>
                            <span className="pdf-field-val">
                              {room.soldiers.length > 0 ? room.soldiers.join(', ') : 'לא הוזנו'}
                            </span>
                          </div>
                        )}

                        {options.includeAttendance && (
                          <div className="pdf-field-row">
                            <span className="pdf-field-key">שמות נוכחים במסדר:</span>
                            <span className="pdf-field-val">
                              {room.presentSoldiers.length > 0
                                ? room.presentSoldiers.join(', ')
                                : 'אין'}
                            </span>
                          </div>
                        )}

                        {options.includeMaintenance && (
                          <div className="pdf-field-row">
                            <span className="pdf-field-key">תקלות בינוי:</span>
                            <div className="pdf-field-val">
                              {room.maintenanceIssues.length === 0 ? (
                                'אין'
                              ) : room.maintenanceIssues.length === 1 ? (
                                room.maintenanceIssues[0]
                              ) : (
                                <ul className="pdf-bullet-list">
                                  {room.maintenanceIssues.map((issue, idx) => (
                                    <li key={idx}>{issue}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        )}

                        {options.includeUniform && (
                          <div className="pdf-field-row">
                            <span className="pdf-field-key">הערות הופעה ולבוש:</span>
                            <span className="pdf-field-val">
                              {room.uniformNotes.trim() || 'אין'}
                            </span>
                          </div>
                        )}

                        {options.includeGeneral && (
                          <div className="pdf-field-row">
                            <span className="pdf-field-key">הערות כלליות:</span>
                            <div className="pdf-field-val">
                              {room.generalNotes.length === 0 ? (
                                'אין'
                              ) : room.generalNotes.length === 1 ? (
                                room.generalNotes[0]
                              ) : (
                                <ul className="pdf-bullet-list">
                                  {room.generalNotes.map((note, idx) => (
                                    <li key={idx}>{note}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </>
              )}

              {/* Dedicated Maintenance Issues Summary Section (תקלות בינוי) */}
              {options.includeMaintenanceSummarySection && (
                <div className="pdf-summary-box" data-pdf-block="summary-maintenance">
                  <div className="pdf-summary-head maintenance">
                    <span>ריכוז תקלות בינוי לטיפול</span>
                    <span>{totalMaintenance} תקלות</span>
                  </div>
                  {maintenanceRooms.length === 0 ? (
                    <div style={{ padding: '0.9rem 1rem', fontSize: '0.9rem' }}>
                      אין תקלות בינוי פתוחות במסדר זה.
                    </div>
                  ) : (
                    <table className="pdf-summary-table">
                      <thead>
                        <tr>
                          <th style={{ width: '5.5rem' }}>חדר</th>
                          <th>פירוט תקלות בינוי</th>
                        </tr>
                      </thead>
                      <tbody>
                        {maintenanceRooms.map((room) => (
                          <tr key={room.id}>
                            <td style={{ fontWeight: 800 }}>חדר {room.roomNumber}</td>
                            <td>
                              {room.maintenanceIssues.length === 0 ? (
                                'אין'
                              ) : (
                                <ul className="pdf-bullet-list">
                                  {room.maintenanceIssues.map((issue, idx) => (
                                    <li key={idx}>{issue}</li>
                                  ))}
                                </ul>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* Dedicated General Notes Summary Section (הערות כלליות) */}
              {options.includeGeneralSummarySection && (
                <div className="pdf-summary-box" data-pdf-block="summary-general">
                  <div className="pdf-summary-head general">
                    <span>ריכוז הערות כלליות לביצוע</span>
                    <span>{totalGeneral} הערות</span>
                  </div>
                  {generalRooms.length === 0 ? (
                    <div style={{ padding: '0.9rem 1rem', fontSize: '0.9rem' }}>
                      אין הערות כלליות במסדר זה.
                    </div>
                  ) : (
                    <table className="pdf-summary-table">
                      <thead>
                        <tr>
                          <th style={{ width: '5.5rem' }}>חדר</th>
                          <th>פירוט הערות כלליות</th>
                        </tr>
                      </thead>
                      <tbody>
                        {generalRooms.map((room) => (
                          <tr key={room.id}>
                            <td style={{ fontWeight: 800 }}>חדר {room.roomNumber}</td>
                            <td>
                              {room.generalNotes.length === 0 ? (
                                'אין'
                              ) : (
                                <ul className="pdf-bullet-list">
                                  {room.generalNotes.map((note, idx) => (
                                    <li key={idx}>{note}</li>
                                  ))}
                                </ul>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>

            <div className="pdf-footer-strip">
              <span>מערכת מסדר (misdar) • {report.unitName || 'מגורים'}</span>
              <span>תאריך הפקה: {formatHebrewDate(report.date)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
