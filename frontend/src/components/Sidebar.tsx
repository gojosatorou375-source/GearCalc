import React from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { useJobStore } from '../store/useJobStore';
import { LayoutDashboard, PlusCircle, Database, Languages, Wifi } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const { activeTab, setActiveTab, jobs } = useJobStore();

  const navItems = [
    { id: 'dashboard', label: t('home'), icon: LayoutDashboard },
    { id: 'new-job', label: t('newJob'), icon: PlusCircle },
    { id: 'saved-jobs', label: t('savedJobs'), icon: Database },
  ] as const;

  return (
    <div
      className="sidebar no-print"
      style={{
        width: 'var(--sidebar-width)',
        backgroundColor: 'var(--surface-color)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px',
        minHeight: '100vh',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0
      }}
    >
      <div>
        {/* Brand */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--accent-color)' }}>⚙</span> GearCalc
          </h2>
          <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
            Machining Calculations
          </span>
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || (item.id === 'saved-jobs' && activeTab === 'job-detail');
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid transparent',
                  backgroundColor: isActive ? 'var(--accent-transparent)' : 'transparent',
                  borderColor: isActive ? 'rgba(0, 240, 255, 0.2)' : 'transparent',
                  color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
                  fontSize: '15px',
                  fontWeight: isActive ? '600' : '400',
                  textAlign: 'left',
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--text-primary)';
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--text-secondary)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === 'saved-jobs' && jobs.length > 0 && (
                  <span
                    style={{
                      marginLeft: 'auto',
                      backgroundColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                      fontSize: '11px',
                      padding: '2px 6px',
                      borderRadius: '10px',
                      fontWeight: 'bold'
                    }}
                  >
                    {jobs.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Status Indicator */}
        <div
          style={{
            backgroundColor: 'rgba(255,255,255,0.01)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <div style={{ position: 'relative', display: 'flex' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success-color)' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success-color)', position: 'absolute', top: 0, left: 0, animation: 'ping 1.5s infinite', opacity: 0.7 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '12px', fontWeight: '600' }}>SQLite DB Active</span>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Production Mode</span>
          </div>
        </div>

        {/* Language Switcher */}
        <div>
          <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
            <Languages size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Language / மொழி
          </span>
          <div style={{ display: 'flex', backgroundColor: 'var(--bg-color)', borderRadius: '6px', padding: '2px', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setLanguage('en')}
              style={{
                flex: 1,
                padding: '6px 0',
                fontSize: '12px',
                fontWeight: 'bold',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: language === 'en' ? 'var(--accent-color)' : 'transparent',
                color: language === 'en' ? 'var(--bg-color)' : 'var(--text-secondary)',
                transition: 'all 0.2s ease'
              }}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('ta')}
              style={{
                flex: 1,
                padding: '6px 0',
                fontSize: '12px',
                fontWeight: 'bold',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: language === 'ta' ? 'var(--accent-color)' : 'transparent',
                color: language === 'ta' ? 'var(--bg-color)' : 'var(--text-secondary)',
                transition: 'all 0.2s ease'
              }}
            >
              தமிழ்
            </button>
          </div>
        </div>
      </div>

      {/* Animation definition for ping */}
      <style>{`
        @keyframes ping {
          0% { transform: scale(1); opacity: 1; }
          70%, 100% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
};
