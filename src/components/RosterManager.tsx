import React, { useState } from 'react';
import { Play, Plus, RefreshCw, Trash2, Upload, Users, X } from 'lucide-react';
import type { RoomTemplate } from '../types';
import { createId } from '../data/presets';

interface RosterManagerProps {
  templates: RoomTemplate[];
  onSaveTemplates: (templates: RoomTemplate[]) => void;
  onStartNewFromTemplates: () => void;
  onSyncFromCurrentInspection: () => void;
  onOpenImportModal: () => void;
}

export const RosterManager: React.FC<RosterManagerProps> = ({
  templates,
  onSaveTemplates,
  onStartNewFromTemplates,
  onSyncFromCurrentInspection,
  onOpenImportModal,
}) => {
  const [newRoomNum, setNewRoomNum] = useState('');
  const [newSoldiersText, setNewSoldiersText] = useState('');
  const [soldierDrafts, setSoldierDrafts] = useState<Record<string, string>>({});

  const addTemplateRoom = () => {
    const cleanNum = newRoomNum.trim();
    if (!cleanNum) return;

    const soldiers = newSoldiersText
      .split(/,|\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    onSaveTemplates([
      ...templates,
      {
        id: createId('tpl'),
        roomNumber: cleanNum,
        soldiers,
      },
    ]);
    setNewRoomNum('');
    setNewSoldiersText('');
  };

  const deleteTemplateRoom = (id: string) => {
    onSaveTemplates(templates.filter((t) => t.id !== id));
  };

  const addSoldierToTemplate = (id: string) => {
    const name = (soldierDrafts[id] || '').trim();
    if (!name) return;
    onSaveTemplates(
      templates.map((t) =>
        t.id === id && !t.soldiers.includes(name)
          ? { ...t, soldiers: [...t.soldiers, name] }
          : t
      )
    );
    setSoldierDrafts((prev) => ({ ...prev, [id]: '' }));
  };

  const removeSoldierFromTemplate = (id: string, name: string) => {
    onSaveTemplates(
      templates.map((t) =>
        t.id === id ? { ...t, soldiers: t.soldiers.filter((s) => s !== name) } : t
      )
    );
  };

  return (
    <section>
      <div className="section-heading-wrap">
        <div>
          <h1 className="section-title">ניהול תבנית חדרים וחיילים</h1>
          <div className="deco-line" />
          <p className="section-subtitle">
            הגדר כאן פעם אחת את רשימת החדרים והחיילים הקבועים ביחידה — כדי להתחיל כל מסדר חדש בלחיצה אחת.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn btn-green" onClick={onStartNewFromTemplates}>
            <Play size={16} />
            התחל מסדר חדש מהתבנית
          </button>
          <button type="button" className="btn btn-ghost" onClick={onSyncFromCurrentInspection}>
            <RefreshCw size={16} />
            שמור חדרי המסדר הנוכחי כתבנית
          </button>
          <button type="button" className="btn btn-outline" onClick={onOpenImportModal}>
            <Upload size={16} />
            ייבוא חכם מטקסט
          </button>
        </div>
      </div>

      {/* Add New Room Template Card */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.08rem', fontWeight: 700 }}>
          הוספת חדר קבוע חדש
        </h2>
        <div className="form-grid form-grid-3">
          <div className="field-group">
            <label className="field-label" htmlFor="tpl-new-room">
              מספר חדר
            </label>
            <input
              id="tpl-new-room"
              type="text"
              className="input"
              value={newRoomNum}
              onChange={(e) => setNewRoomNum(e.target.value)}
              placeholder="לדוגמה: 8"
            />
          </div>

          <div className="field-group" style={{ gridColumn: 'span 1' }}>
            <label className="field-label" htmlFor="tpl-new-soldiers">
              שמות חיילי החדר (מופרדים בפסיק)
            </label>
            <input
              id="tpl-new-soldiers"
              type="text"
              className="input"
              value={newSoldiersText}
              onChange={(e) => setNewSoldiersText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTemplateRoom();
                }
              }}
              placeholder="חייל 1, חייל 2, חייל 3..."
            />
          </div>

          <div className="field-group" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-primary btn-full" onClick={addTemplateRoom}>
              <Plus size={17} />
              הוסף לתבנית
            </button>
          </div>
        </div>
      </div>

      {/* Template Rooms List */}
      {templates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
          <p style={{ margin: '0 0 0.4rem', fontWeight: 700, fontSize: '1.02rem' }}>
            עדיין לא הוגדרו חדרים קבועים בתבנית.
          </p>
          <p className="field-hint" style={{ margin: 0, fontSize: '0.88rem' }}>
            הוסף חדרים בטופס למעלה או לחץ על ״ייבוא חכם מטקסט״ כדי לייבא רשימת חדרים וחיילים קיימת.
          </p>
        </div>
      ) : (
        <div className="rooms-list">
          {templates.map((tpl) => (
          <div key={tpl.id} className="card-flat" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div className="room-number-pill" style={{ width: '2.7rem', height: '2.7rem' }}>
                  <span className="room-number-label">חדר</span>
                  <span className="room-number-val">{tpl.roomNumber}</span>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>חדר {tpl.roomNumber}</div>
                  <div className="field-hint">
                    <Users size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
                    {tpl.soldiers.length} חיילים משויכים
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-danger-ghost btn-sm"
                onClick={() => deleteTemplateRoom(tpl.id)}
              >
                <Trash2 size={15} />
                הסר
              </button>
            </div>

            <div className="chips-wrap" style={{ marginBottom: '0.65rem' }}>
              {tpl.soldiers.map((soldier) => (
                <span
                  key={soldier}
                  className="pill-badge pill-navy"
                  style={{ padding: '0.28rem 0.55rem', fontSize: '0.84rem', gap: '0.35rem' }}
                >
                  {soldier}
                  <button
                    type="button"
                    className="bullet-item-remove"
                    style={{ padding: 0 }}
                    onClick={() => removeSoldierFromTemplate(tpl.id, soldier)}
                    aria-label={`הסר את ${soldier}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>

            <div className="inline-add-row">
              <input
                type="text"
                className="input"
                value={soldierDrafts[tpl.id] || ''}
                onChange={(e) =>
                  setSoldierDrafts((prev) => ({ ...prev, [tpl.id]: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSoldierToTemplate(tpl.id);
                  }
                }}
                placeholder="הוסף שם חייל..."
              />
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={() => addSoldierToTemplate(tpl.id)}
              >
                <Plus size={15} />
                הוסף
              </button>
            </div>
          </div>
        ))}
        </div>
      )}
    </section>
  );
};
