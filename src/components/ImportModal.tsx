import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import type { InspectionReport } from '../types';
import { parseInspectionText } from '../utils/textFormat';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (report: InspectionReport, alsoSaveAsTemplates: boolean) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [rawText, setRawText] = useState('');
  const [saveTemplates, setSaveTemplates] = useState(true);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleParse = () => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setError('אנא הדבק טקסט של מסדר לפני הייבוא.');
      return;
    }
    const parsed = parseInspectionText(trimmed);
    if (parsed.rooms.length === 0) {
      setError(
        'לא זוהו חדרים בטקסט. ודא שכל חדר מתחיל בשורה כמו "מספר חדר - 6".'
      );
      return;
    }
    setError('');
    onImport(parsed, saveTemplates);
    setRawText('');
    onClose();
  };

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Upload size={19} />
            ייבוא חכם מטקסט (וואטסאפ / הערות)
          </h3>
          <button
            type="button"
            className="bullet-item-remove"
            style={{ color: '#ffffff' }}
            onClick={onClose}
            aria-label="סגור"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--muted-text)' }}>
            הדבק סיכום מסדר קיים בפורמט הרגיל (<code>מספר חדר - 6</code>,{' '}
            <code>שמות חיילי החדר - ...</code>, <code>תקלות בינוי - ...</code>) והמערכת
            תפרק אותו אוטומטית לחדרים ותמלא את כל השדות.
          </p>

          <textarea
            className="textarea"
            style={{ minHeight: '13rem', fontSize: '0.88rem' }}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (error) setError('');
            }}
            placeholder={`סיכום מסדר מגורים\n\nמספר חדר - 101\nשמות חיילי החדר - חייל 1, חייל 2, חייל 3\nשמות נוכחים במסדר - חייל 1, חייל 2\nתקלות בינוי - השלמות צבע\nהערות הופעה ולבוש - אין\nהערות כלליות - סדר במקרר`}
          />

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={saveTemplates}
              onChange={(e) => setSaveTemplates(e.target.checked)}
            />
            <span>עדכן גם את תבנית החדרים והחיילים הקבועה לפי הטקסט</span>
          </label>

          {error && (
            <div
              style={{
                background: 'var(--alert-red-soft)',
                color: '#c81d38',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.86rem',
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              ביטול
            </button>
            <button type="button" className="btn btn-primary" onClick={handleParse}>
              <Upload size={16} />
              ייבא למסדר הפעיל
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
