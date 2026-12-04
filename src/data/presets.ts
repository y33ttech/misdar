import type {
  InspectionReport,
  PdfExportOptions,
  PdfExportPreset,
  RoomInspection,
  RoomStatus,
  RoomTemplate,
} from '../types';

export const QUICK_MAINTENANCE_TAGS: string[] = [
  'השלמות צבע',
  'תיקוני צבע בקיר',
  'מנורה / תאורה תקולה',
  'תיקון תריס',
  'מעצור לדלת',
  'ידיות לארונות',
  'איטום לדלת',
  'תיקון מיזוג / סדק במיזוג',
  'שקע חשמל תקול',
  'נזילה / אינסטלציה',
];

export const QUICK_UNIFORM_TAGS: string[] = [
  'אין',
  'חוסר דיסקית',
  'גילוח',
  'צחצוח נעליים',
  'מדים לא תקינים',
  'תספורת',
  'כומתה / חגורה',
];

export const QUICK_GENERAL_TAGS: string[] = [
  'ניקיון וסדר במקרר',
  'ניקיון חלונות ואדן חלון',
  'סדר בארונות',
  'שמות לארונות',
  'אבק מעל המקרר',
  'ניקיון מראה',
  'חידוש / החלפת שילוט',
  'ניקיון רצפה / אבק',
  'סידור מיטות',
  'פינוי ציוד מיותר',
];

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatHebrewDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getRoomStatus(room: RoomInspection): RoomStatus {
  if (room.status === 'passed' || room.status === 'failed' || room.status === 'pending') {
    return room.status;
  }
  return room.completed ? 'passed' : 'pending';
}

export function getRoomStatusLabel(status: RoomStatus): string {
  switch (status) {
    case 'passed':
      return 'עבר מסדר';
    case 'failed':
      return 'לא עבר (נכשל)';
    case 'pending':
    default:
      return 'ממתין לבדיקה';
  }
}

export const INITIAL_ROOM_TEMPLATES: RoomTemplate[] = [
  {
    id: 'tpl_room_101',
    roomNumber: '101',
    soldiers: ['חייל 1', 'חייל 2', 'חייל 3', 'חייל 4'],
  },
  {
    id: 'tpl_room_102',
    roomNumber: '102',
    soldiers: ['חייל 5', 'חייל 6', 'חייל 7', 'חייל 8'],
  },
  {
    id: 'tpl_room_103',
    roomNumber: '103',
    soldiers: ['חייל 9', 'חייל 10', 'חייל 11', 'חייל 12'],
  },
];

export function createSampleInspection(): InspectionReport {
  return {
    id: createId('misdar'),
    title: 'סיכום מסדר מגורים — גף לדוגמה',
    unitName: 'גף לדוגמה',
    date: getTodayISO(),
    inspectorName: '',
    updatedAt: new Date().toISOString(),
    rooms: [
      {
        id: createId('room'),
        roomNumber: '101',
        soldiers: ['חייל 1', 'חייל 2', 'חייל 3', 'חייל 4'],
        presentSoldiers: ['חייל 1', 'חייל 2', 'חייל 4'],
        maintenanceIssues: ['השלמות צבע', 'מעצור לדלת'],
        uniformNotes: 'אין',
        generalNotes: ['ניקיון וסדר במקרר', 'ניקיון חלונות ואדן חלון'],
        status: 'passed',
      },
      {
        id: createId('room'),
        roomNumber: '102',
        soldiers: ['חייל 5', 'חייל 6', 'חייל 7', 'חייל 8'],
        presentSoldiers: ['חייל 5', 'חייל 6', 'חייל 7', 'חייל 8'],
        maintenanceIssues: ['תיקון תריס'],
        uniformNotes: 'אין',
        generalNotes: ['שמות לארונות', 'סדר בארונות'],
        status: 'passed',
      },
      {
        id: createId('room'),
        roomNumber: '103',
        soldiers: ['חייל 9', 'חייל 10', 'חייל 11', 'חייל 12'],
        presentSoldiers: ['חייל 9', 'חייל 11'],
        maintenanceIssues: [],
        uniformNotes: 'אין',
        generalNotes: ['ניקיון מראה', 'אבק מעל המקרר'],
        status: 'failed',
      },
    ],
  };
}

export function createBlankInspectionFromTemplates(
  templates: RoomTemplate[],
  unitName = '',
  inspectorName = ''
): InspectionReport {
  return {
    id: createId('misdar'),
    title: unitName ? `סיכום מסדר מגורים ${unitName}` : 'סיכום מסדר מגורים',
    unitName,
    date: getTodayISO(),
    inspectorName,
    updatedAt: new Date().toISOString(),
    rooms: templates.map((tpl) => ({
      id: createId('room'),
      roomNumber: tpl.roomNumber,
      soldiers: [...tpl.soldiers],
      presentSoldiers: [],
      maintenanceIssues: [],
      uniformNotes: 'אין',
      generalNotes: [],
      status: 'pending',
    })),
  };
}

export function getPresetExportOptions(
  preset: PdfExportPreset,
  report: InspectionReport
): PdfExportOptions {
  const unitSuffix = report.unitName ? ` — ${report.unitName}` : '';
  switch (preset) {
    case 'maintenance_only':
      return {
        preset,
        customTitle: `דוח תקלות בינוי בלבד${unitSuffix}`,
        onlyFailedRooms: false,
        includeRoomCards: false,
        includeSoldiers: false,
        includeAttendance: false,
        includeMaintenance: true,
        includeUniform: false,
        includeGeneral: false,
        includeMaintenanceSummarySection: true,
        includeGeneralSummarySection: false,
        includeFailedSummarySection: false,
        hideEmptyRooms: true,
      };
    case 'failed_only':
      return {
        preset,
        customTitle: `דוח חדרים שלא עברו מסדר${unitSuffix}`,
        onlyFailedRooms: true,
        includeRoomCards: true,
        includeSoldiers: true,
        includeAttendance: true,
        includeMaintenance: true,
        includeUniform: true,
        includeGeneral: true,
        includeMaintenanceSummarySection: false,
        includeGeneralSummarySection: false,
        includeFailedSummarySection: true,
        hideEmptyRooms: false,
      };
    case 'general_only':
      return {
        preset,
        customTitle: `ריכוז הערות כלליות${unitSuffix}`,
        onlyFailedRooms: false,
        includeRoomCards: false,
        includeSoldiers: false,
        includeAttendance: false,
        includeMaintenance: false,
        includeUniform: false,
        includeGeneral: true,
        includeMaintenanceSummarySection: false,
        includeGeneralSummarySection: true,
        includeFailedSummarySection: false,
        hideEmptyRooms: true,
      };
    case 'maintenance_and_general':
      return {
        preset,
        customTitle: `ריכוז תקלות בינוי והערות כלליות${unitSuffix}`,
        onlyFailedRooms: false,
        includeRoomCards: false,
        includeSoldiers: false,
        includeAttendance: false,
        includeMaintenance: true,
        includeUniform: false,
        includeGeneral: true,
        includeMaintenanceSummarySection: true,
        includeGeneralSummarySection: true,
        includeFailedSummarySection: false,
        hideEmptyRooms: true,
      };
    case 'custom':
      return {
        preset,
        customTitle: report.title || `סיכום מסדר מגורים${unitSuffix}`,
        onlyFailedRooms: false,
        includeRoomCards: true,
        includeSoldiers: true,
        includeAttendance: true,
        includeMaintenance: true,
        includeUniform: true,
        includeGeneral: true,
        includeMaintenanceSummarySection: true,
        includeGeneralSummarySection: true,
        includeFailedSummarySection: true,
        hideEmptyRooms: false,
      };
    case 'full':
    default:
      return {
        preset: 'full',
        customTitle: report.title || `סיכום מסדר מגורים${unitSuffix}`,
        onlyFailedRooms: false,
        includeRoomCards: true,
        includeSoldiers: true,
        includeAttendance: true,
        includeMaintenance: true,
        includeUniform: true,
        includeGeneral: true,
        includeMaintenanceSummarySection: true,
        includeGeneralSummarySection: false,
        includeFailedSummarySection: false,
        hideEmptyRooms: false,
      };
  }
}

function sanitizeFileSegment(raw: string): string {
  return raw
    .trim()
    .replace(/[/\\:*?"<>|]/g, '')
    .replace(/\s+/g, '_');
}

/**
 * Builds a clean PDF filename that includes the report type, room names/numbers, and date.
 */
export function buildReportFileName(
  report: InspectionReport,
  options: PdfExportOptions
): string {
  const cleanDate = report.date || getTodayISO();

  let relevantRooms = options.onlyFailedRooms
    ? report.rooms.filter((r) => getRoomStatus(r) === 'failed')
    : report.rooms;

  if (options.preset === 'maintenance_only' && options.hideEmptyRooms) {
    relevantRooms = relevantRooms.filter((r) => r.maintenanceIssues.length > 0);
  } else if (options.preset === 'general_only' && options.hideEmptyRooms) {
    relevantRooms = relevantRooms.filter((r) => r.generalNotes.length > 0);
  }

  const roomNames = relevantRooms
    .map((r) => sanitizeFileSegment(r.roomNumber))
    .filter(Boolean);

  const prefixMap: Record<PdfExportPreset, string> = {
    full: 'מסדר-מלא',
    maintenance_only: 'תקלות-בינוי',
    failed_only: 'מסדר-נכשלו',
    general_only: 'הערות-כלליות',
    maintenance_and_general: 'ריכוז-בינוי-וכלליות',
    custom: 'מסדר-מותאם',
  };

  const roomsPart =
    roomNames.length > 0
      ? `חדרים-${roomNames.slice(0, 12).join('-')}${roomNames.length > 12 ? '-ועוד' : ''}`
      : 'ללא-חדרים';

  return `${prefixMap[options.preset]}_${roomsPart}_${cleanDate}.pdf`;
}
