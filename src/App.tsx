import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileDown,
  Info,
  Plus,
  RotateCcw,
  Save,
  Upload,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import type {
  ActiveTab,
  InspectionReport,
  PdfExportPreset,
  RoomInspection,
  RoomStatus,
  RoomTemplate,
} from './types';
import {
  createBlankInspectionFromTemplates,
  createEmptyInspection,
  createId,
  getRoomStatus,
} from './data/presets';
import {
  loadActiveReport,
  loadHistory,
  loadRoomTemplates,
  saveActiveReport,
  saveHistory,
  saveRoomTemplates,
} from './utils/storage';
import { Header } from './components/Header';
import { RoomCardEditor } from './components/RoomCardEditor';
import { PdfExportPanel } from './components/PdfExportPanel';
import { RosterManager } from './components/RosterManager';
import { HistoryPanel } from './components/HistoryPanel';
import { InstallModal } from './components/InstallModal';
import { ImportModal } from './components/ImportModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('inspection');
  const [exportPresetIntent, setExportPresetIntent] = useState<PdfExportPreset>('full');
  const [report, setReport] = useState<InspectionReport>(() => loadActiveReport());
  const [templates, setTemplates] = useState<RoomTemplate[]>(() => loadRoomTemplates());
  const [history, setHistory] = useState<InspectionReport[]>(() => loadHistory());
  const [expandedRoomId, setExpandedRoomId] = useState<string | null>(
    () => loadActiveReport().rooms[0]?.id ?? null
  );

  const [toast, setToast] = useState<string | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist active report automatically
  useEffect(() => {
    saveActiveReport(report);
  }, [report]);

  // Capture Android/Desktop PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleTriggerInstall = async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    setDeferredInstallPrompt(null);
    setInstallModalOpen(false);
  };

  const updateRoom = (updatedRoom: RoomInspection) => {
    setReport((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)),
    }));
  };

  const deleteRoom = (roomId: string) => {
    setReport((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== roomId),
    }));
    if (expandedRoomId === roomId) {
      setExpandedRoomId(null);
    }
    notify('החדר הוסר מהמסדר.');
  };

  const addNewRoom = () => {
    const newRoom: RoomInspection = {
      id: createId('room'),
      roomNumber: '',
      soldiers: [],
      presentSoldiers: [],
      maintenanceIssues: [],
      uniformNotes: 'אין',
      generalNotes: [],
      status: 'pending',
    };
    setReport((prev) => ({
      ...prev,
      rooms: [...prev.rooms, newRoom],
    }));
    setExpandedRoomId(newRoom.id);
  };

  const handleFinishAndNext = (index: number, status: RoomStatus) => {
    const room = report.rooms[index];
    if (!room) return;
    updateRoom({ ...room, status });

    const statusWord = status === 'failed' ? 'סומן כלא עבר (נכשל)' : 'סומן כעבר מסדר';
    const nextRoom = report.rooms[index + 1];
    if (nextRoom) {
      setExpandedRoomId(nextRoom.id);
      notify(`חדר ${room.roomNumber} ${statusWord} — עובר לחדר ${nextRoom.roomNumber}`);
    } else {
      setExpandedRoomId(null);
      notify(`חדר ${room.roomNumber} ${statusWord}! ניתן לעבור לייצוא PDF.`);
    }
  };

  const openExportWithPreset = (preset: PdfExportPreset) => {
    setExportPresetIntent(preset);
    setActiveTab('export');
  };

  const handleStartFreshFromTemplates = () => {
    const fresh =
      templates.length > 0
        ? createBlankInspectionFromTemplates(
            templates,
            report.unitName || '',
            report.inspectorName
          )
        : createEmptyInspection(report.unitName || '', report.inspectorName);
    setReport(fresh);
    setExpandedRoomId(fresh.rooms[0]?.id ?? null);
    setActiveTab('inspection');
    notify(
      templates.length > 0
        ? 'נפתח מסדר חדש ונקי מתוך תבנית החדרים!'
        : 'נפתח מסדר חדש ונקי — לחץ "הוסף חדר" כדי להתחיל.'
    );
  };

  const handleSaveTemplates = (nextTemplates: RoomTemplate[]) => {
    setTemplates(nextTemplates);
    saveRoomTemplates(nextTemplates);
    notify('תבנית החדרים והחיילים עודכנה ונשמרה.');
  };

  const handleSyncTemplatesFromCurrent = () => {
    const derived: RoomTemplate[] = report.rooms
      .filter((r) => r.roomNumber.trim() !== '')
      .map((r) => ({
        id: createId('tpl'),
        roomNumber: r.roomNumber.trim(),
        soldiers: [...r.soldiers],
      }));
    setTemplates(derived);
    saveRoomTemplates(derived);
    notify(`נשמרו ${derived.length} חדרים מהמסדר הנוכחי כתבנית קבועה.`);
  };

  const handleSaveToHistory = () => {
    const roomNames = report.rooms
      .map((r) => r.roomNumber.trim())
      .filter(Boolean)
      .join(', ');
    const baseTitle = report.title.trim() || 'סיכום מסדר מגורים';
    const titleWithRooms =
      roomNames && !baseTitle.includes('חדרים')
        ? `${baseTitle} (חדרים: ${roomNames})`
        : baseTitle;

    const snapshot: InspectionReport = {
      ...report,
      id: createId('hist'),
      title: titleWithRooms,
      updatedAt: new Date().toISOString(),
    };
    const nextHistory = [snapshot, ...history];
    setHistory(nextHistory);
    saveHistory(nextHistory);
    notify('המסדר נשמר בהיסטוריה כולל שמות החדרים!');
  };

  const handleLoadFromHistory = (item: InspectionReport, goToExport = false) => {
    const cloned: InspectionReport = {
      ...item,
      rooms: item.rooms.map((r) => ({ ...r })),
    };
    setReport(cloned);
    setExpandedRoomId(cloned.rooms[0]?.id ?? null);
    setActiveTab(goToExport ? 'export' : 'inspection');
    notify('המסדר נטען מהיסטוריה.');
  };

  const handleDeleteHistoryItem = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    saveHistory(next);
    notify('הרשומה נמחקה מההיסטוריה.');
  };

  const handleImportText = (parsed: InspectionReport, alsoSaveAsTemplates: boolean) => {
    setReport(parsed);
    setExpandedRoomId(parsed.rooms[0]?.id ?? null);
    if (alsoSaveAsTemplates) {
      const nextTemplates: RoomTemplate[] = parsed.rooms.map((r) => ({
        id: createId('tpl'),
        roomNumber: r.roomNumber,
        soldiers: [...r.soldiers],
      }));
      setTemplates(nextTemplates);
      saveRoomTemplates(nextTemplates);
    }
    setActiveTab('inspection');
    notify(`יובאו בהצלחה ${parsed.rooms.length} חדרים!`);
  };

  // Summary metrics
  const passedCount = report.rooms.filter((r) => getRoomStatus(r) === 'passed').length;
  const failedCount = report.rooms.filter((r) => getRoomStatus(r) === 'failed').length;
  const totalSoldiers = report.rooms.reduce((s, r) => s + r.soldiers.length, 0);
  const totalPresent = report.rooms.reduce((s, r) => s + r.presentSoldiers.length, 0);
  const totalMaintenance = report.rooms.reduce(
    (s, r) => s + r.maintenanceIssues.length,
    0
  );

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        unitName={report.unitName}
        roomsCount={report.rooms.length}
        maintenanceCount={totalMaintenance}
        historyCount={history.length}
        onOpenInstallModal={() => setInstallModalOpen(true)}
        onOpenImportModal={() => setImportModalOpen(true)}
      />

      <main className="main-content">
        {activeTab === 'inspection' && (
          <section>
            <div className="section-heading-wrap">
              <div>
                <h1 className="section-title">{report.title || 'מסדר מגורים פעיל'}</h1>
                <div className="deco-line" />
                <p className="section-subtitle">
                  מלא את פרטי החדרים תוך כדי מעבר במגורים, ובסיום לחץ על ״ייצוא PDF״ לקבלת דוח מלא או ריכוז בינוי/כלליות.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => openExportWithPreset('full')}
                >
                  <FileDown size={17} />
                  ייצוא PDF מלא
                </button>
                <button
                  type="button"
                  className="btn btn-navy"
                  onClick={() => openExportWithPreset('maintenance_only')}
                >
                  <Wrench size={16} />
                  דוח תקלות בינוי בלבד
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => openExportWithPreset('failed_only')}
                >
                  <XCircle size={16} />
                  דוח נכשלים ({failedCount})
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleSaveToHistory}
                >
                  <Save size={16} />
                  שמור בהיסטוריה
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleStartFreshFromTemplates}
                >
                  <RotateCcw size={16} />
                  מסדר חדש נקי
                </button>
              </div>
            </div>

            {/* Mitgaisim-style Dark Callout Banner */}
            <div className="callout-banner">
              <div className="callout-icon-box">
                <Info size={22} />
              </div>
              <div>
                <h2 className="callout-title">טיפ למסדר מהיר מהנייד</h2>
                <p className="callout-text">
                  כל שינוי נשמר אוטומטית על הטלפון (עובד גם ללא אינטרנט). לחץ על שם חדר כדי לסמן נוכחים בלחיצה אחת, להוסיף תקלות בינוי או הערות כלליות, ובסיום לייצא PDF נפרד רק לתקלות בינוי או דוח מלא.
                </p>
              </div>
            </div>

            {/* Live KPI Stats */}
            <div className="stats-grid">
              <div className="stat-card green">
                <div className="stat-label">עברו מסדר</div>
                <div className="stat-value">
                  {passedCount}/{report.rooms.length}
                </div>
              </div>
              <div className="stat-card red">
                <div className="stat-label">לא עברו / נכשלו</div>
                <div className="stat-value">{failedCount}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">נוכחות במסדר</div>
                <div className="stat-value">
                  {totalPresent}/{totalSoldiers}
                </div>
              </div>
              <div className="stat-card navy">
                <div className="stat-label">תקלות בינוי</div>
                <div className="stat-value">{totalMaintenance}</div>
              </div>
            </div>

            {/* Inspection Metadata Card */}
            <div className="card" style={{ marginBottom: '1.25rem' }}>
              <div className="form-grid form-grid-3">
                <div className="field-group">
                  <label className="field-label" htmlFor="misdar-title">
                    כותרת המסדר
                  </label>
                  <input
                    id="misdar-title"
                    type="text"
                    className="input"
                    value={report.title}
                    onChange={(e) => setReport({ ...report, title: e.target.value })}
                    placeholder="לדוגמה: סיכום מסדר מגורים"
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="misdar-unit">
                    גף / יחידה
                  </label>
                  <input
                    id="misdar-unit"
                    type="text"
                    className="input"
                    value={report.unitName}
                    onChange={(e) => setReport({ ...report, unitName: e.target.value })}
                    placeholder="שם הגף / המחלקה"
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="misdar-date">
                    תאריך
                  </label>
                  <input
                    id="misdar-date"
                    type="date"
                    className="input"
                    value={report.date}
                    onChange={(e) => setReport({ ...report, date: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: '0.8rem' }}>
                <div className="field-group">
                  <label className="field-label" htmlFor="misdar-inspector">
                    שם מבצע המסדר (אופציונלי — יופיע בכותרת ה-PDF)
                  </label>
                  <input
                    id="misdar-inspector"
                    type="text"
                    className="input"
                    value={report.inspectorName}
                    onChange={(e) =>
                      setReport({ ...report, inspectorName: e.target.value })
                    }
                    placeholder="לדוגמה: סמל תורן / רס״פ"
                  />
                </div>
              </div>
            </div>

            {/* Rooms Accordion List or Clean Empty State */}
            {report.rooms.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '2.25rem 1.25rem' }}>
                <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.2rem', fontWeight: 700 }}>
                  עדיין אין חדרים במסדר הפעיל
                </h2>
                <p
                  className="field-hint"
                  style={{ margin: '0 auto 1.25rem', maxWidth: '28rem', fontSize: '0.92rem' }}
                >
                  התחל בהוספת החדר הראשון שלך, ייבא רשימת חדרים מטקסט קיים, או הגדר פעם אחת את תבנית החדרים הקבועה של הגף.
                </p>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    justifyContent: 'center',
                  }}
                >
                  <button type="button" className="btn btn-primary" onClick={addNewRoom}>
                    <Plus size={18} />
                    הוסף חדר ראשון
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setImportModalOpen(true)}
                  >
                    <Upload size={16} />
                    ייבוא חכם מטקסט
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setActiveTab('roster')}
                  >
                    <Users size={16} />
                    הגדר חדרים קבועים
                  </button>
                </div>
              </div>
            ) : (
              <div className="rooms-list">
                {report.rooms.map((room, index) => (
                  <RoomCardEditor
                    key={room.id}
                    room={room}
                    isExpanded={expandedRoomId === room.id}
                    isLast={index === report.rooms.length - 1}
                    onToggleExpand={() =>
                      setExpandedRoomId((prev) => (prev === room.id ? null : room.id))
                    }
                    onUpdate={updateRoom}
                    onDelete={() => deleteRoom(room.id)}
                    onFinishAndNext={(status) => handleFinishAndNext(index, status)}
                  />
                ))}
              </div>
            )}

            {/* Bottom Actions */}
            {report.rooms.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginTop: '1.25rem',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button type="button" className="btn btn-outline" onClick={addNewRoom}>
                  <Plus size={18} />
                  הוסף חדר למסדר
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '0.75rem 1.5rem', fontSize: '1.02rem' }}
                  onClick={() => openExportWithPreset('full')}
                >
                  <FileDown size={19} />
                  המשך לייצוא PDF ודוחות
                </button>
              </div>
            )}
          </section>
        )}

        {activeTab === 'export' && (
          <PdfExportPanel
            report={report}
            initialPreset={exportPresetIntent}
            onNotify={notify}
          />
        )}

        {activeTab === 'roster' && (
          <RosterManager
            templates={templates}
            onSaveTemplates={handleSaveTemplates}
            onStartNewFromTemplates={handleStartFreshFromTemplates}
            onSyncFromCurrentInspection={handleSyncTemplatesFromCurrent}
            onOpenImportModal={() => setImportModalOpen(true)}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPanel
            history={history}
            onSaveCurrentToHistory={handleSaveToHistory}
            onLoadReport={handleLoadFromHistory}
            onDeleteHistoryItem={handleDeleteHistoryItem}
          />
        )}
      </main>

      {/* Mitgaisim Navy Footer */}
      <footer className="site-footer no-print">
        <div className="footer-inner">
          <div>
            <h3 className="footer-col-title">מערכת מסדר (misdar)</h3>
            <div className="deco-line" />
            <p style={{ fontSize: '0.88rem', marginTop: '0.75rem', color: '#cbd5e1' }}>
              אפליקציית ווב מותאמת למובייל (Android & iPhone) לניהול מסדרי מגורים, מעקב נוכחות, ריכוז תקלות בינוי והפקת דוחות PDF בעברית.
            </p>
          </div>

          <div>
            <h3 className="footer-col-title">יכולות מרכזיות</h3>
            <div className="deco-line" />
            <ul className="footer-list">
              <li>ייצוא PDF מלא או ממוקד (בינוי / הערות כלליות)</li>
              <li>שמירה אוטומטית ועבודה ללא חיבור לאינטרנט</li>
              <li>תבניות חדרים וחיילים לשימוש חוזר</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">פרטיות ואבטחה</h3>
            <div className="deco-line" />
            <ul className="footer-list">
              <li>כל הנתונים נשמרים מקומית על המכשיר שלך בלבד</li>
              <li>ללא שליחת שמות חיילים לשרתים חיצוניים</li>
              <li>מתארח סטטית ב-GitHub Pages</li>
            </ul>
          </div>
        </div>
      </footer>

      <InstallModal
        isOpen={installModalOpen}
        canPromptInstall={Boolean(deferredInstallPrompt)}
        onTriggerInstall={handleTriggerInstall}
        onClose={() => setInstallModalOpen(false)}
      />

      <ImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImportText}
      />

      {toast && (
        <div className="toast-banner no-print" role="status" aria-live="polite">
          <CheckCircle2 size={18} color="#4e9f3d" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export default App;
