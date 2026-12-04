import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  PencilLine,
  Plus,
  Shirt,
  Trash2,
  UserCheck,
  Users,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import type { RoomInspection, RoomStatus } from '../types';
import {
  getRoomStatus,
  QUICK_GENERAL_TAGS,
  QUICK_MAINTENANCE_TAGS,
  QUICK_UNIFORM_TAGS,
} from '../data/presets';

interface RoomCardEditorProps {
  room: RoomInspection;
  isExpanded: boolean;
  isLast: boolean;
  onToggleExpand: () => void;
  onUpdate: (updated: RoomInspection) => void;
  onDelete: () => void;
  onFinishAndNext: (status: RoomStatus) => void;
}

export const RoomCardEditor: React.FC<RoomCardEditorProps> = ({
  room,
  isExpanded,
  isLast,
  onToggleExpand,
  onUpdate,
  onDelete,
  onFinishAndNext,
}) => {
  const [newSoldier, setNewSoldier] = useState('');

  // "אחר" (Other) toggles + custom description drafts for every section
  const [showOtherPresent, setShowOtherPresent] = useState(false);
  const [otherPresentText, setOtherPresentText] = useState('');

  const [showOtherMaintenance, setShowOtherMaintenance] = useState(false);
  const [otherMaintenanceText, setOtherMaintenanceText] = useState('');

  const [showOtherUniform, setShowOtherUniform] = useState(false);
  const [otherUniformText, setOtherUniformText] = useState('');

  const [showOtherGeneral, setShowOtherGeneral] = useState(false);
  const [otherGeneralText, setOtherGeneralText] = useState('');

  const otherPresentRef = useRef<HTMLInputElement>(null);
  const otherMaintenanceRef = useRef<HTMLInputElement>(null);
  const otherUniformRef = useRef<HTMLInputElement>(null);
  const otherGeneralRef = useRef<HTMLInputElement>(null);

  const addSoldier = () => {
    const clean = newSoldier.trim();
    if (!clean) return;
    if (!room.soldiers.includes(clean)) {
      onUpdate({
        ...room,
        soldiers: [...room.soldiers, clean],
      });
    }
    setNewSoldier('');
  };

  const removeSoldier = (name: string) => {
    onUpdate({
      ...room,
      soldiers: room.soldiers.filter((s) => s !== name),
      presentSoldiers: room.presentSoldiers.filter((s) => s !== name),
    });
  };

  const togglePresent = (name: string) => {
    const exists = room.presentSoldiers.includes(name);
    onUpdate({
      ...room,
      presentSoldiers: exists
        ? room.presentSoldiers.filter((s) => s !== name)
        : [...room.presentSoldiers, name],
    });
  };

  const addOtherPresent = () => {
    const clean = otherPresentText.trim();
    if (!clean) return;
    if (!room.presentSoldiers.includes(clean)) {
      onUpdate({
        ...room,
        presentSoldiers: [...room.presentSoldiers, clean],
      });
    }
    setOtherPresentText('');
  };

  const addMaintenance = (text?: string) => {
    const clean = (text ?? otherMaintenanceText).trim();
    if (!clean || clean === 'אין') return;
    if (!room.maintenanceIssues.includes(clean)) {
      onUpdate({
        ...room,
        maintenanceIssues: [...room.maintenanceIssues, clean],
      });
    }
    if (text === undefined) setOtherMaintenanceText('');
  };

  const removeMaintenance = (index: number) => {
    onUpdate({
      ...room,
      maintenanceIssues: room.maintenanceIssues.filter((_, idx) => idx !== index),
    });
  };

  const addGeneral = (text?: string) => {
    const clean = (text ?? otherGeneralText).trim();
    if (!clean || clean === 'אין') return;
    if (!room.generalNotes.includes(clean)) {
      onUpdate({
        ...room,
        generalNotes: [...room.generalNotes, clean],
      });
    }
    if (text === undefined) setOtherGeneralText('');
  };

  const removeGeneral = (index: number) => {
    onUpdate({
      ...room,
      generalNotes: room.generalNotes.filter((_, idx) => idx !== index),
    });
  };

  const handleUniformChip = (tag: string) => {
    if (tag === 'אין') {
      onUpdate({ ...room, uniformNotes: 'אין' });
      setShowOtherUniform(false);
      setOtherUniformText('');
      return;
    }
    const current = room.uniformNotes.trim();
    if (!current || current === 'אין') {
      onUpdate({ ...room, uniformNotes: tag });
    } else if (!current.includes(tag)) {
      onUpdate({ ...room, uniformNotes: `${current}, ${tag}` });
    }
  };

  const addOtherUniform = () => {
    const clean = otherUniformText.trim();
    if (!clean) return;
    const current = room.uniformNotes.trim();
    if (!current || current === 'אין') {
      onUpdate({ ...room, uniformNotes: clean });
    } else if (!current.includes(clean)) {
      onUpdate({ ...room, uniformNotes: `${current}, ${clean}` });
    }
    setOtherUniformText('');
  };

  const roomStatus = getRoomStatus(room);
  const extraPresentSoldiers = room.presentSoldiers.filter(
    (name) => !room.soldiers.includes(name)
  );
  const hasUniformNote = room.uniformNotes.trim() !== '' && room.uniformNotes.trim() !== 'אין';

  return (
    <article
      className={`room-card ${isExpanded ? 'expanded' : ''} ${
        roomStatus === 'passed' ? 'completed' : roomStatus === 'failed' ? 'failed' : ''
      }`}
    >
      <button
        type="button"
        className="room-card-header"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
      >
        <div className="room-header-right">
          <div className="room-number-pill">
            <span className="room-number-label">חדר</span>
            <span className="room-number-val">{room.roomNumber || '?'}</span>
          </div>

          <div className="room-summary-meta">
            <div className="room-soldiers-preview">
              {room.soldiers.length > 0
                ? room.soldiers.join(', ')
                : 'לא הוזנו שמות חיילים'}
            </div>

            <div className="room-badges-row">
              {roomStatus === 'failed' && (
                <span className="pill-badge pill-red">
                  <XCircle size={12} />
                  לא עבר / נכשל
                </span>
              )}
              {roomStatus === 'passed' && (
                <span className="pill-badge pill-green">
                  <CheckCircle2 size={12} />
                  עבר מסדר
                </span>
              )}

              <span className="pill-badge pill-navy">
                <UserCheck size={12} />
                נוכחים: {room.presentSoldiers.length}/{room.soldiers.length}
              </span>

              {room.maintenanceIssues.length > 0 ? (
                <span className="pill-badge pill-red">
                  <Wrench size={12} />
                  {room.maintenanceIssues.length} תקלות בינוי
                </span>
              ) : (
                <span className="pill-badge pill-navy">בינוי תקין</span>
              )}

              {room.generalNotes.length > 0 && (
                <span className="pill-badge pill-blue">
                  {room.generalNotes.length} הערות כלליות
                </span>
              )}

              {hasUniformNote && (
                <span className="pill-badge pill-amber">
                  <Shirt size={12} />
                  הערת לבוש
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#445d76' }}>
          {roomStatus === 'passed' && <CheckCircle2 size={20} color="#4e9f3d" />}
          {roomStatus === 'failed' && <XCircle size={20} color="#ff425c" />}
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>

      {isExpanded && (
        <div className="room-card-body">
          {/* Room number */}
          <div className="form-grid form-grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor={`room-num-${room.id}`}>
                מספר חדר
              </label>
              <input
                id={`room-num-${room.id}`}
                type="text"
                className="input"
                value={room.roomNumber}
                onChange={(e) => onUpdate({ ...room, roomNumber: e.target.value })}
                placeholder="לדוגמה: 101"
              />
            </div>

            <div className="field-group">
              <span className="field-label">תוצאת מסדר בחדר</span>
              <div className="status-segmented" role="group" aria-label="תוצאת מסדר בחדר">
                <button
                  type="button"
                  className={`status-seg-btn ${roomStatus === 'passed' ? 'active-passed' : ''}`}
                  onClick={() => onUpdate({ ...room, status: 'passed' })}
                >
                  <CheckCircle2 size={15} />
                  עבר
                </button>
                <button
                  type="button"
                  className={`status-seg-btn ${roomStatus === 'failed' ? 'active-failed' : ''}`}
                  onClick={() => onUpdate({ ...room, status: 'failed' })}
                >
                  <XCircle size={15} />
                  לא עבר
                </button>
                <button
                  type="button"
                  className={`status-seg-btn ${roomStatus === 'pending' ? 'active-pending' : ''}`}
                  onClick={() => onUpdate({ ...room, status: 'pending' })}
                >
                  ממתין
                </button>
              </div>
            </div>
          </div>

          {/* Present Soldiers (One-Tap Attendance + אחר) */}
          <div className="field-group">
            <div className="field-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <UserCheck size={16} color="#4e9f3d" />
                שמות נוכחים במסדר (לחיצה לסימון)
              </span>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() =>
                    onUpdate({ ...room, presentSoldiers: [...room.soldiers] })
                  }
                >
                  סמן הכל
                </button>
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => onUpdate({ ...room, presentSoldiers: [] })}
                >
                  נקה
                </button>
              </div>
            </div>

            <div className="chips-wrap">
              {room.soldiers.map((soldier) => {
                const isPresent = room.presentSoldiers.includes(soldier);
                return (
                  <button
                    key={soldier}
                    type="button"
                    className={`soldier-toggle-chip ${isPresent ? 'present' : ''}`}
                    onClick={() => togglePresent(soldier)}
                  >
                    {isPresent && <Check size={15} strokeWidth={3} />}
                    <span>{soldier}</span>
                  </button>
                );
              })}

              {extraPresentSoldiers.map((extra) => (
                <button
                  key={extra}
                  type="button"
                  className="soldier-toggle-chip present"
                  onClick={() => togglePresent(extra)}
                  title="לחץ להסרה מרשימת הנוכחים"
                >
                  <Check size={15} strokeWidth={3} />
                  <span>{extra}</span>
                  <X size={13} />
                </button>
              ))}

              <button
                type="button"
                className={`quick-chip other-chip ${showOtherPresent ? 'active' : ''}`}
                style={{ padding: '0.45rem 0.78rem', borderRadius: 'var(--radius-sm)' }}
                onClick={() => {
                  const next = !showOtherPresent;
                  setShowOtherPresent(next);
                  if (next) setTimeout(() => otherPresentRef.current?.focus(), 30);
                }}
              >
                <PencilLine size={14} />
                אחר
              </button>
            </div>

            {showOtherPresent && (
              <div className="other-input-box">
                <span className="other-input-label">אחר — הוספת נוכח נוסף / פירוט:</span>
                <div className="inline-add-row" style={{ marginTop: 0 }}>
                  <input
                    ref={otherPresentRef}
                    type="text"
                    className="input"
                    value={otherPresentText}
                    onChange={(e) => setOtherPresentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addOtherPresent();
                      }
                    }}
                    placeholder="הקלד שם נוכח נוסף או פירוט..."
                  />
                  <button
                    type="button"
                    className="btn btn-green btn-sm"
                    onClick={addOtherPresent}
                  >
                    <Plus size={16} />
                    הוסף
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Room Soldiers Roster */}
          <div className="field-group">
            <div className="field-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Users size={16} color="#172635" />
                שמות חיילי החדר ({room.soldiers.length})
              </span>
              <span className="field-hint">כל החיילים הישנים בחדר</span>
            </div>

            {room.soldiers.length > 0 && (
              <div className="chips-wrap">
                {room.soldiers.map((soldier) => (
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
                      onClick={() => removeSoldier(soldier)}
                      aria-label={`הסר את ${soldier}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="inline-add-row">
              <input
                type="text"
                className="input"
                value={newSoldier}
                onChange={(e) => setNewSoldier(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSoldier();
                  }
                }}
                placeholder="הוסף שם חייל לחדר (לדוגמה: חייל 1)..."
              />
              <button type="button" className="btn btn-navy btn-sm" onClick={addSoldier}>
                <Plus size={16} />
                הוסף
              </button>
            </div>
          </div>

          {/* Maintenance Issues (תקלות בינוי + אחר) */}
          <div className="field-group">
            <div className="field-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Wrench size={16} color="#ff425c" />
                תקלות בינוי ({room.maintenanceIssues.length || 'אין'})
              </span>
              {room.maintenanceIssues.length > 0 && (
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => onUpdate({ ...room, maintenanceIssues: [] })}
                >
                  אפס ל״אין״
                </button>
              )}
            </div>

            <div className="chips-wrap">
              {QUICK_MAINTENANCE_TAGS.map((tag) => {
                const alreadyAdded = room.maintenanceIssues.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    className={`quick-chip ${alreadyAdded ? 'active' : ''}`}
                    onClick={() =>
                      alreadyAdded
                        ? onUpdate({
                            ...room,
                            maintenanceIssues: room.maintenanceIssues.filter((t) => t !== tag),
                          })
                        : addMaintenance(tag)
                    }
                  >
                    + {tag}
                  </button>
                );
              })}

              <button
                type="button"
                className={`quick-chip other-chip ${showOtherMaintenance ? 'active' : ''}`}
                onClick={() => {
                  const next = !showOtherMaintenance;
                  setShowOtherMaintenance(next);
                  if (next) setTimeout(() => otherMaintenanceRef.current?.focus(), 30);
                }}
              >
                <PencilLine size={13} />
                אחר
              </button>
            </div>

            {showOtherMaintenance && (
              <div className="other-input-box">
                <span className="other-input-label">אחר — תאר את תקלת הבינוי:</span>
                <div className="inline-add-row" style={{ marginTop: 0 }}>
                  <input
                    ref={otherMaintenanceRef}
                    type="text"
                    className="input"
                    value={otherMaintenanceText}
                    onChange={(e) => setOtherMaintenanceText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMaintenance();
                      }
                    }}
                    placeholder="תאר תקלת בינוי אחרת ולחץ הוסף..."
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => addMaintenance()}
                  >
                    <Plus size={16} />
                    הוסף
                  </button>
                </div>
              </div>
            )}

            {room.maintenanceIssues.length > 0 && (
              <div className="bullet-items">
                {room.maintenanceIssues.map((issue, idx) => (
                  <div key={`${issue}-${idx}`} className="bullet-item-row">
                    <span>• {issue}</span>
                    <button
                      type="button"
                      className="bullet-item-remove"
                      onClick={() => removeMaintenance(idx)}
                      aria-label="מחק תקלה"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Uniform & Appearance Notes (הערות הופעה ולבוש + אחר) */}
          <div className="field-group">
            <div className="field-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Shirt size={16} color="#0495f8" />
                הערות הופעה ולבוש
              </span>
            </div>

            <div className="chips-wrap">
              {QUICK_UNIFORM_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`quick-chip ${
                    tag === 'אין'
                      ? room.uniformNotes.trim() === 'אין' || room.uniformNotes.trim() === ''
                        ? 'active'
                        : ''
                      : room.uniformNotes.includes(tag)
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => handleUniformChip(tag)}
                >
                  {tag}
                </button>
              ))}

              <button
                type="button"
                className={`quick-chip other-chip ${showOtherUniform ? 'active' : ''}`}
                onClick={() => {
                  const next = !showOtherUniform;
                  setShowOtherUniform(next);
                  if (next) setTimeout(() => otherUniformRef.current?.focus(), 30);
                }}
              >
                <PencilLine size={13} />
                אחר
              </button>
            </div>

            {showOtherUniform && (
              <div className="other-input-box">
                <span className="other-input-label">אחר — תאר הערת הופעה ולבוש:</span>
                <div className="inline-add-row" style={{ marginTop: 0 }}>
                  <input
                    ref={otherUniformRef}
                    type="text"
                    className="input"
                    value={otherUniformText}
                    onChange={(e) => setOtherUniformText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addOtherUniform();
                      }
                    }}
                    placeholder="תאר הערת הופעה ולבוש אחרת..."
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={addOtherUniform}
                  >
                    <Plus size={16} />
                    הוסף
                  </button>
                </div>
              </div>
            )}

            <input
              type="text"
              className="input"
              value={room.uniformNotes}
              onChange={(e) => onUpdate({ ...room, uniformNotes: e.target.value })}
              placeholder="אין"
            />
          </div>

          {/* General Notes (הערות כלליות + אחר) */}
          <div className="field-group">
            <div className="field-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <AlertTriangle size={16} color="#d97706" />
                הערות כלליות ({room.generalNotes.length || 'אין'})
              </span>
              {room.generalNotes.length > 0 && (
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => onUpdate({ ...room, generalNotes: [] })}
                >
                  אפס ל״אין״
                </button>
              )}
            </div>

            <div className="chips-wrap">
              {QUICK_GENERAL_TAGS.map((tag) => {
                const alreadyAdded = room.generalNotes.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    className={`quick-chip ${alreadyAdded ? 'active' : ''}`}
                    onClick={() =>
                      alreadyAdded
                        ? onUpdate({
                            ...room,
                            generalNotes: room.generalNotes.filter((t) => t !== tag),
                          })
                        : addGeneral(tag)
                    }
                  >
                    + {tag}
                  </button>
                );
              })}

              <button
                type="button"
                className={`quick-chip other-chip ${showOtherGeneral ? 'active' : ''}`}
                onClick={() => {
                  const next = !showOtherGeneral;
                  setShowOtherGeneral(next);
                  if (next) setTimeout(() => otherGeneralRef.current?.focus(), 30);
                }}
              >
                <PencilLine size={13} />
                אחר
              </button>
            </div>

            {showOtherGeneral && (
              <div className="other-input-box">
                <span className="other-input-label">אחר — תאר הערה כללית:</span>
                <div className="inline-add-row" style={{ marginTop: 0 }}>
                  <input
                    ref={otherGeneralRef}
                    type="text"
                    className="input"
                    value={otherGeneralText}
                    onChange={(e) => setOtherGeneralText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addGeneral();
                      }
                    }}
                    placeholder="תאר הערה כללית אחרת ולחץ הוסף..."
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => addGeneral()}
                  >
                    <Plus size={16} />
                    הוסף
                  </button>
                </div>
              </div>
            )}

            {room.generalNotes.length > 0 && (
              <div className="bullet-items">
                {room.generalNotes.map((note, idx) => (
                  <div key={`${note}-${idx}`} className="bullet-item-row">
                    <span>• {note}</span>
                    <button
                      type="button"
                      className="bullet-item-remove"
                      onClick={() => removeGeneral(idx)}
                      aria-label="מחק הערה"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Room Footer Actions */}
          <div className="room-footer-actions">
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={onDelete}
            >
              <Trash2 size={15} />
              מחק חדר
            </button>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onFinishAndNext('failed')}
              >
                <XCircle size={16} />
                <span>{isLast ? 'סמן לא עבר' : 'לא עבר — הבא'}</span>
              </button>

              <button
                type="button"
                className="btn btn-green btn-sm"
                onClick={() => onFinishAndNext('passed')}
              >
                <CheckCircle2 size={16} />
                <span>{isLast ? 'סמן עבר' : 'עבר — לחדר הבא'}</span>
                {!isLast && <ArrowLeft size={15} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
