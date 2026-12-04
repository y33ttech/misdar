import type { InspectionReport, RoomInspection, RoomTemplate } from '../types';
import { createSampleInspection, getRoomStatus, INITIAL_ROOM_TEMPLATES } from '../data/presets';

const KEYS = {
  ACTIVE_REPORT: 'misdar_active_report_v2',
  TEMPLATES: 'misdar_room_templates_v2',
  HISTORY: 'misdar_history_v2',
};

function normalizeRoom(room: RoomInspection): RoomInspection {
  return {
    ...room,
    status: getRoomStatus(room),
  };
}

function normalizeReport(report: InspectionReport): InspectionReport {
  return {
    ...report,
    rooms: Array.isArray(report.rooms) ? report.rooms.map(normalizeRoom) : [],
  };
}

function safeRead<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActiveReport(): InspectionReport {
  const saved = safeRead<InspectionReport>(KEYS.ACTIVE_REPORT);
  if (saved && Array.isArray(saved.rooms)) {
    return normalizeReport(saved);
  }
  const sample = createSampleInspection();
  safeWrite(KEYS.ACTIVE_REPORT, sample);
  return sample;
}

export function saveActiveReport(report: InspectionReport): void {
  safeWrite(KEYS.ACTIVE_REPORT, {
    ...report,
    updatedAt: new Date().toISOString(),
  });
}

export function loadRoomTemplates(): RoomTemplate[] {
  const saved = safeRead<RoomTemplate[]>(KEYS.TEMPLATES);
  if (saved && Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  safeWrite(KEYS.TEMPLATES, INITIAL_ROOM_TEMPLATES);
  return INITIAL_ROOM_TEMPLATES;
}

export function saveRoomTemplates(templates: RoomTemplate[]): void {
  safeWrite(KEYS.TEMPLATES, templates);
}

export function loadHistory(): InspectionReport[] {
  const saved = safeRead<InspectionReport[]>(KEYS.HISTORY);
  return Array.isArray(saved) ? saved.map(normalizeReport) : [];
}

export function saveHistory(history: InspectionReport[]): void {
  safeWrite(KEYS.HISTORY, history);
}
