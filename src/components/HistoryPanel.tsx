import React from 'react';
import { Calendar, FileDown, FolderOpen, Save, Trash2, Wrench, XCircle } from 'lucide-react';
import type { InspectionReport } from '../types';
import { formatHebrewDate, getRoomStatus } from '../data/presets';

interface HistoryPanelProps {
  history: InspectionReport[];
  onSaveCurrentToHistory: () => void;
  onLoadReport: (report: InspectionReport, goToExport?: boolean) => void;
  onDeleteHistoryItem: (id: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onSaveCurrentToHistory,
  onLoadReport,
  onDeleteHistoryItem,
}) => {
  return (
    <section>
      <div className="section-heading-wrap">
        <div>
          <h1 className="section-title">היסטוריית מסדרים</h1>
          <div className="deco-line" />
          <p className="section-subtitle">
            כל המסדרים השמורים נשמרים מקומית במכשיר שלך, וניתן לפתוח או לייצא אותם מחדש ל-PDF בכל רגע.
          </p>
        </div>

        <button type="button" className="btn btn-green" onClick={onSaveCurrentToHistory}>
          <Save size={17} />
          שמור את המסדר הנוכחי בהיסטוריה
        </button>
      </div>

      {history.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.25rem' }}>
          <p style={{ margin: '0 0 0.85rem', fontSize: '1.05rem', fontWeight: 600 }}>
            עדיין לא נשמרו מסדרים בארכיון.
          </p>
          <p className="field-hint" style={{ margin: '0 0 1.25rem', fontSize: '0.9rem' }}>
            לחץ על ״שמור את המסדר הנוכחי בהיסטוריה״ כדי לתעד את המסדר הנוכחי לפני שתתחיל מסדר חדש.
          </p>
          <button type="button" className="btn btn-primary" onClick={onSaveCurrentToHistory}>
            <Save size={16} />
            שמור מסדר נוכחי
          </button>
        </div>
      ) : (
        <div className="rooms-list">
          {history.map((item) => {
            const totalMaint = item.rooms.reduce(
              (acc, r) => acc + r.maintenanceIssues.length,
              0
            );
            const totalGeneral = item.rooms.reduce(
              (acc, r) => acc + r.generalNotes.length,
              0
            );
            const failedRoomsCount = item.rooms.filter(
              (r) => getRoomStatus(r) === 'failed'
            ).length;
            const roomLabels = item.rooms
              .map((r) => r.roomNumber)
              .filter(Boolean)
              .join(', ');

            return (
              <div key={item.id} className="card" style={{ padding: '1rem 1.15rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
                      {item.title}
                    </h3>
                    {roomLabels && (
                      <div className="field-hint" style={{ marginTop: '0.2rem' }}>
                        חדרים: {roomLabels}
                      </div>
                    )}
                    <div className="room-badges-row" style={{ marginTop: '0.45rem' }}>
                      <span className="pill-badge pill-navy">
                        <Calendar size={12} />
                        {formatHebrewDate(item.date)}
                      </span>
                      <span className="pill-badge pill-green">{item.rooms.length} חדרים</span>
                      {failedRoomsCount > 0 && (
                        <span className="pill-badge pill-red">
                          <XCircle size={12} />
                          {failedRoomsCount} נכשלו
                        </span>
                      )}
                      <span className="pill-badge pill-amber">
                        <Wrench size={12} />
                        {totalMaint} תקלות בינוי
                      </span>
                      <span className="pill-badge pill-blue">{totalGeneral} הערות כלליות</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onLoadReport(item, false)}
                    >
                      <FolderOpen size={15} />
                      טען לעריכה
                    </button>
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={() => onLoadReport(item, true)}
                    >
                      <FileDown size={15} />
                      פתח ל-PDF
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      onClick={() => onDeleteHistoryItem(item.id)}
                      aria-label="מחק מהיסטוריה"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
