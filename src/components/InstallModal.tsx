import React from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

interface InstallModalProps {
  isOpen: boolean;
  canPromptInstall: boolean;
  onTriggerInstall: () => void;
  onClose: () => void;
}

export const InstallModal: React.FC<InstallModalProps> = ({
  isOpen,
  canPromptInstall,
  onTriggerInstall,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Smartphone size={20} />
            התקנת אפליקציית מסדר בטלפון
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
          <p style={{ margin: 0, fontSize: '0.94rem' }}>
            האתר בנוי כאפליקציית <strong>PWA</strong> מלאה — ניתן להתקין אותו ישירות על מסך הבית באנדרואיד ובאייפון, והוא עובד גם ללא קליטה סלולרית במגורים.
          </p>

          {canPromptInstall && (
            <button
              type="button"
              className="btn btn-green btn-full"
              onClick={onTriggerInstall}
            >
              <Download size={18} />
              התקן את אפליקציית מסדר עכשיו
            </button>
          )}

          <div className="card-flat">
            <h4 style={{ margin: '0 0 0.45rem', color: 'var(--navy)' }}>
              באייפון (iPhone — Safari)
            </h4>
            <ol style={{ margin: 0, paddingRight: '1.25rem', fontSize: '0.9rem' }}>
              <li>פתח את האתר בדפדפן <strong>Safari</strong>.</li>
              <li>
                לחץ על כפתור השיתוף{' '}
                <Share size={14} style={{ verticalAlign: 'middle' }} /> בתחתית המסך.
              </li>
              <li>
                גלול למטה ובחר <strong>״הוסף למסך הבית״ (Add to Home Screen)</strong>.
              </li>
              <li>לחץ <strong>״הוסף״</strong> — האפליקציה תופיע כאייקון רגיל במסך הבית.</li>
            </ol>
          </div>

          <div className="card-flat">
            <h4 style={{ margin: '0 0 0.45rem', color: 'var(--navy)' }}>
              באנדרואיד (Android — Chrome)
            </h4>
            <ol style={{ margin: 0, paddingRight: '1.25rem', fontSize: '0.9rem' }}>
              <li>פתח את האתר בדפדפן <strong>Chrome</strong>.</li>
              <li>לחץ על תפריט שלוש הנקודות (⋮) בצד העליון.</li>
              <li>
                בחר <strong>״התקן אפליקציה״</strong> או{' '}
                <strong>״הוסף למסך הבית״</strong>.
              </li>
            </ol>
          </div>

          <button type="button" className="btn btn-navy btn-full" onClick={onClose}>
            הבנתי, סגור
          </button>
        </div>
      </div>
    </div>
  );
};
