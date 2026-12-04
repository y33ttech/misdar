import React from 'react';
import {
  Check,
  ClipboardList,
  FileDown,
  History,
  Smartphone,
  Upload,
  Users,
} from 'lucide-react';
import type { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  unitName: string;
  roomsCount: number;
  maintenanceCount: number;
  historyCount: number;
  onOpenInstallModal: () => void;
  onOpenImportModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onChangeTab,
  unitName,
  roomsCount,
  maintenanceCount,
  historyCount,
  onOpenInstallModal,
  onOpenImportModal,
}) => {
  return (
    <>
      <header className="site-header no-print">
        {/* Top Utility Strip (Mitgaisim signature two-tier bar) */}
        <div className="header-top-strip">
          <div className="header-top-strip-inner">
            <span>
              מערכת דיגיטלית למסדרי מגורים • {unitName || 'יחידה פעילה'} • שמירה אוטומטית ועבודה אופליין
            </span>
            <button
              type="button"
              className="top-utility-badge"
              onClick={onOpenInstallModal}
            >
              <Smartphone size={14} />
              התקנה לנייד (iPhone / Android)
            </button>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="header-main">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => onChangeTab('inspection')}
            aria-label="דף הבית מסדר"
          >
            <div>
              <span className="brand-wordmark">
                מסדר
                <span className="brand-check" aria-hidden="true">
                  <Check size={24} strokeWidth={3.2} />
                </span>
              </span>
              <span className="brand-sub">ניהול מסדרי מגורים ודוחות PDF</span>
            </div>
          </button>

          <div className="header-actions">
            <button
              type="button"
              className="icon-square-btn"
              title="ייבוא מסדר מטקסט"
              aria-label="ייבוא מסדר מטקסט"
              onClick={onOpenImportModal}
            >
              <Upload size={19} />
            </button>
            <button
              type="button"
              className="icon-square-btn"
              title="התקנה לנייד"
              aria-label="התקנה לנייד"
              onClick={onOpenInstallModal}
            >
              <Smartphone size={19} />
            </button>
            <button
              type="button"
              className="header-cta-btn"
              onClick={() => onChangeTab('export')}
            >
              <FileDown size={18} />
              <span>ייצוא PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Mitgaisim Rectangular Tab Bar */}
      <nav className="tab-switcher-bar no-print" aria-label="ניווט ראשי" style={{ marginTop: '1.25rem' }}>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'inspection' ? 'active' : ''}`}
          onClick={() => onChangeTab('inspection')}
        >
          <ClipboardList size={18} />
          <span>מסדר פעיל</span>
          <span className="tab-badge">{roomsCount}</span>
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => onChangeTab('export')}
        >
          <FileDown size={18} />
          <span>דוחות וייצוא PDF</span>
          {maintenanceCount > 0 && <span className="tab-badge">{maintenanceCount}</span>}
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === 'roster' ? 'active' : ''}`}
          onClick={() => onChangeTab('roster')}
        >
          <Users size={18} />
          <span>חדרים וחיילים</span>
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => onChangeTab('history')}
        >
          <History size={18} />
          <span>היסטוריה</span>
          {historyCount > 0 && <span className="tab-badge">{historyCount}</span>}
        </button>
      </nav>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav no-print" aria-label="ניווט מובייל">
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'inspection' ? 'active' : ''}`}
          onClick={() => onChangeTab('inspection')}
        >
          <ClipboardList size={20} />
          <span>מסדר</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => onChangeTab('export')}
        >
          <FileDown size={20} />
          <span>ייצוא PDF</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'roster' ? 'active' : ''}`}
          onClick={() => onChangeTab('roster')}
        >
          <Users size={20} />
          <span>חדרים</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => onChangeTab('history')}
        >
          <History size={20} />
          <span>היסטוריה</span>
        </button>
      </nav>
    </>
  );
};
