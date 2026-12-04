import type { InspectionReport, PdfExportOptions, RoomInspection } from '../types';
import {
  createId,
  formatHebrewDate,
  getRoomStatus,
  getRoomStatusLabel,
  getTodayISO,
} from '../data/presets';

function isNoneValue(val: string): boolean {
  const clean = val.trim().replace(/^[-:•\s]+|[-:•\s]+$/g, '');
  return !clean || clean === 'אין' || clean === 'ללא';
}

function splitListField(raw: string): string[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/^[•\-*]\s*/, ''))
    .filter((l) => l.length > 0 && !isNoneValue(l));
  return lines;
}

function splitSoldiersList(raw: string): string[] {
  const cleaned = raw.trim();
  if (!cleaned || isNoneValue(cleaned)) return [];

  if (cleaned.includes(',')) {
    return cleaned
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Handle space-separated "First Last First Last" pairs gracefully
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 4 && words.length % 2 === 0) {
    const pairs: string[] = [];
    for (let i = 0; i < words.length; i += 2) {
      pairs.push(`${words[i]} ${words[i + 1]}`);
    }
    return pairs;
  }

  return [cleaned];
}

/**
 * Parses a pasted Hebrew Misdar summary (like WhatsApp messages) into an InspectionReport.
 */
export function parseInspectionText(rawText: string): InspectionReport {
  const lines = rawText.split(/\r?\n/);
  let title = 'סיכום מסדר מגורים';
  let unitName = '';

  // Find header line before first "מספר חדר"
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^מספר\s*חדר/.test(trimmed)) break;
    title = trimmed;
    const matchUnit = trimmed.match(/סיכום\s+מסדר\s+(?:מגורים\s+)?(.+)/);
    if (matchUnit && matchUnit[1]) {
      unitName = matchUnit[1].trim();
    }
    break;
  }

  const rooms: RoomInspection[] = [];
  let currentRoom: {
    roomNumber: string;
    soldiersRaw: string;
    presentRaw: string;
    maintenanceRaw: string;
    uniformRaw: string;
    generalRaw: string;
  } | null = null;

  type SectionKey =
    | 'soldiersRaw'
    | 'presentRaw'
    | 'maintenanceRaw'
    | 'uniformRaw'
    | 'generalRaw'
    | null;
  let activeSection: SectionKey = null;

  const flushRoom = () => {
    if (!currentRoom) return;
    const soldiers = splitSoldiersList(currentRoom.soldiersRaw);
    const presentRawList = splitSoldiersList(currentRoom.presentRaw);

    // Match shortened present names back to full soldier names when unambiguous
    const presentSoldiers = presentRawList.map((pName) => {
      const exact = soldiers.find((s) => s === pName);
      if (exact) return exact;
      const startsWith = soldiers.find((s) => s.startsWith(pName) || pName.startsWith(s.split(' ')[0]));
      return startsWith || pName;
    });

    const maintenanceIssues = splitListField(currentRoom.maintenanceRaw);
    const generalNotes = splitListField(currentRoom.generalRaw);
    const uniformClean = currentRoom.uniformRaw.trim();

    rooms.push({
      id: createId('room'),
      roomNumber: currentRoom.roomNumber,
      soldiers,
      presentSoldiers: Array.from(new Set(presentSoldiers)),
      maintenanceIssues,
      uniformNotes: isNoneValue(uniformClean) ? 'אין' : uniformClean,
      generalNotes,
      status: 'passed',
    });
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const roomMatch = line.match(/^מספר\s*חדר\s*[-–—:]?\s*(.+)$/);
    if (roomMatch) {
      flushRoom();
      currentRoom = {
        roomNumber: roomMatch[1].trim(),
        soldiersRaw: '',
        presentRaw: '',
        maintenanceRaw: '',
        uniformRaw: '',
        generalRaw: '',
      };
      activeSection = null;
      continue;
    }

    if (!currentRoom) continue;

    const soldiersMatch = line.match(/^שמות\s*חיילי\s*החדר\s*[-–—:]\s*(.*)$/);
    if (soldiersMatch) {
      currentRoom.soldiersRaw = soldiersMatch[1].trim();
      activeSection = 'soldiersRaw';
      continue;
    }

    const presentMatch = line.match(/^שמות\s*נוכחים\s*במסדר\s*[-–—:]\s*(.*)$/);
    if (presentMatch) {
      currentRoom.presentRaw = presentMatch[1].trim();
      activeSection = 'presentRaw';
      continue;
    }

    const maintenanceMatch = line.match(/^תקלות\s*בינוי\s*[-–—:]\s*(.*)$/);
    if (maintenanceMatch) {
      currentRoom.maintenanceRaw = maintenanceMatch[1].trim();
      activeSection = 'maintenanceRaw';
      continue;
    }

    const uniformMatch = line.match(/^הערות\s*(?:הופעה\s*ו)?לבוש\s*[-–—:]\s*(.*)$/);
    if (uniformMatch) {
      currentRoom.uniformRaw = uniformMatch[1].trim();
      activeSection = 'uniformRaw';
      continue;
    }

    const generalMatch = line.match(/^הערות\s*כלליות\s*[-–—:]\s*(.*)$/);
    if (generalMatch) {
      currentRoom.generalRaw = generalMatch[1].trim();
      activeSection = 'generalRaw';
      continue;
    }

    // Continuation line for the current field
    if (activeSection) {
      currentRoom[activeSection] = currentRoom[activeSection]
        ? `${currentRoom[activeSection]}\n${line}`
        : line;
    }
  }

  flushRoom();

  return {
    id: createId('misdar'),
    title,
    unitName: unitName || '',
    date: getTodayISO(),
    inspectorName: '',
    rooms,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Formats an InspectionReport into clean WhatsApp-ready Hebrew text matching the selected export options.
 */
export function formatReportAsText(
  report: InspectionReport,
  options: PdfExportOptions
): string {
  const lines: string[] = [];
  const docTitle = options.customTitle.trim() || report.title || 'סיכום מסדר מגורים';

  lines.push(`*${docTitle}*`);
  const metaParts: string[] = [];
  if (report.date) metaParts.push(`תאריך: ${formatHebrewDate(report.date)}`);
  if (report.inspectorName.trim()) metaParts.push(`מבצע המסדר: ${report.inspectorName.trim()}`);
  if (metaParts.length > 0) {
    lines.push(metaParts.join(' | '));
  }
  lines.push('');

  const scopedRooms = options.onlyFailedRooms
    ? report.rooms.filter((r) => getRoomStatus(r) === 'failed')
    : report.rooms;

  if (options.includeFailedSummarySection) {
    const failedRooms = report.rooms.filter((r) => getRoomStatus(r) === 'failed');
    lines.push('*--- חדרים שלא עברו / נכשלו במסדר ---*');
    if (failedRooms.length === 0) {
      lines.push('כל החדרים עברו את המסדר בהצלחה.');
    } else {
      lines.push(
        `מספרי חדרים שנכשלו (${failedRooms.length}): ${failedRooms
          .map((r) => `חדר ${r.roomNumber}`)
          .join(', ')}`
      );
    }
    lines.push('');
  }

  if (options.includeRoomCards) {
    if (scopedRooms.length === 0 && options.onlyFailedRooms) {
      lines.push('אין חדרים שסומנו כלא עברו/נכשלו במסדר זה.');
      lines.push('');
    }
    for (const room of scopedRooms) {
      const statusText = getRoomStatusLabel(getRoomStatus(room));
      lines.push(`*מספר חדר - ${room.roomNumber}* (${statusText})`);
      if (options.includeSoldiers) {
        lines.push(
          `שמות חיילי החדר - ${room.soldiers.length > 0 ? room.soldiers.join(', ') : 'לא הוזנו'}`
        );
      }
      if (options.includeAttendance) {
        lines.push(
          `שמות נוכחים במסדר - ${
            room.presentSoldiers.length > 0 ? room.presentSoldiers.join(', ') : 'אין'
          }`
        );
      }
      if (options.includeMaintenance) {
        lines.push(
          `תקלות בינוי - ${
            room.maintenanceIssues.length > 0 ? room.maintenanceIssues.join('\n• ') : 'אין'
          }`
        );
      }
      if (options.includeUniform) {
        lines.push(`הערות הופעה ולבוש - ${room.uniformNotes.trim() || 'אין'}`);
      }
      if (options.includeGeneral) {
        if (room.generalNotes.length === 0) {
          lines.push('הערות כלליות - אין');
        } else if (room.generalNotes.length === 1) {
          lines.push(`הערות כלליות - ${room.generalNotes[0]}`);
        } else {
          lines.push('הערות כלליות -');
          room.generalNotes.forEach((n) => lines.push(`• ${n}`));
        }
      }
      lines.push('');
    }
  }

  if (options.includeMaintenanceSummarySection) {
    lines.push('*--- ריכוז תקלות בינוי ---*');
    const roomsWithIssues = scopedRooms.filter(
      (r) => !options.hideEmptyRooms || r.maintenanceIssues.length > 0
    );
    if (roomsWithIssues.length === 0) {
      lines.push('אין תקלות בינוי מדווחות.');
    } else {
      for (const room of roomsWithIssues) {
        if (room.maintenanceIssues.length === 0) {
          lines.push(`חדר ${room.roomNumber}: אין`);
        } else {
          lines.push(`*חדר ${room.roomNumber}:*`);
          room.maintenanceIssues.forEach((issue) => lines.push(`• ${issue}`));
        }
      }
    }
    lines.push('');
  }

  if (options.includeGeneralSummarySection) {
    lines.push('*--- ריכוז הערות כלליות ---*');
    const roomsWithNotes = scopedRooms.filter(
      (r) => !options.hideEmptyRooms || r.generalNotes.length > 0
    );
    if (roomsWithNotes.length === 0) {
      lines.push('אין הערות כלליות מדווחות.');
    } else {
      for (const room of roomsWithNotes) {
        if (room.generalNotes.length === 0) {
          lines.push(`חדר ${room.roomNumber}: אין`);
        } else {
          lines.push(`*חדר ${room.roomNumber}:*`);
          room.generalNotes.forEach((note) => lines.push(`• ${note}`));
        }
      }
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}
