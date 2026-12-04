export type RoomStatus = 'pending' | 'passed' | 'failed';

export interface RoomTemplate {
  id: string;
  roomNumber: string;
  soldiers: string[];
}

export interface RoomInspection {
  id: string;
  roomNumber: string;
  soldiers: string[];
  presentSoldiers: string[];
  maintenanceIssues: string[];
  uniformNotes: string;
  generalNotes: string[];
  status: RoomStatus;
  completed?: boolean; // legacy compatibility
}

export interface InspectionReport {
  id: string;
  title: string;
  unitName: string;
  date: string; // YYYY-MM-DD
  inspectorName: string;
  rooms: RoomInspection[];
  updatedAt: string;
}

export type PdfExportPreset =
  | 'full'
  | 'maintenance_only'
  | 'failed_only'
  | 'general_only'
  | 'maintenance_and_general'
  | 'custom';

export interface PdfExportOptions {
  preset: PdfExportPreset;
  customTitle: string;
  onlyFailedRooms: boolean;
  includeRoomCards: boolean;
  includeSoldiers: boolean;
  includeAttendance: boolean;
  includeMaintenance: boolean;
  includeUniform: boolean;
  includeGeneral: boolean;
  includeMaintenanceSummarySection: boolean;
  includeGeneralSummarySection: boolean;
  includeFailedSummarySection: boolean;
  hideEmptyRooms: boolean;
}

export type ActiveTab = 'inspection' | 'export' | 'roster' | 'history';
