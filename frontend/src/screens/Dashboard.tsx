import React, { useEffect } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { useJobStore } from '../store/useJobStore';
import { Card } from '../components/Card';
import { Settings, BarChart2, Cpu, ArrowRight, Zap, Target } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { jobs, fetchJobs, setActiveTab, setSelectedJobId, loadJobDetails } = useJobStore();

  useEffect(() => {
    fetchJobs();
  }, []);

  const totalCount = jobs.length;
  const recentJobs = jobs.slice(0, 3);

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'gear': return <Settings className="text-accent" size={24} style={{ color: 'var(--accent-color)' }} />;
      case 'cnc': return <Cpu className="text-accent" size={24} style={{ color: 'var(--accent-color)' }} />;
      case 'grinding': return <Zap className="text-accent" size={24} style={{ color: 'var(--accent-color)' }} />;
      case 'laser': return <Target className="text-accent" size={24} style={{ color: 'var(--accent-color)' }} />;
      case 'change_gear': return <Settings className="text-accent" size={24} style={{ color: 'var(--accent-color)' }} />;
      default: return <Settings size={24} />;
    }
  };

  const handleLaunchModule = (moduleType: 'gear' | 'cnc' | 'grinding' | 'laser' | 'change_gear') => {
    // Navigate to New Job with predefined state or store config
    // For simple state-based routing: we can set activeTab to 'new-job'
    // Let's store temporary selections in sessionStorage or simply toggle tab
    sessionStorage.setItem('preselected_module', moduleType);
    setActiveTab('new-job');
  };

  const handleOpenJob = async (id: number) => {
    await loadJobDetails(id);
    setSelectedJobId(id);
    setActiveTab('job-detail');
  };

  return (
    <div className="animate-fade-in">
      {/* Title */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '8px' }}>
          {t('dashboardTitle')}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
          {t('dashboardSubtitle')}
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid-2" style={{ marginBottom: '40px' }}>
        <Card style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ backgroundColor: 'var(--accent-transparent)', padding: '16px', borderRadius: '10px' }}>
            <BarChart2 size={32} style={{ color: 'var(--accent-color)' }} />
          </div>
          <div>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'block' }}>
              {t('totalSavedJobs')}
            </span>
            <span style={{ fontSize: '32px', fontWeight: '800' }}>{totalCount}</span>
          </div>
        </Card>
        <Card style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ backgroundColor: 'var(--success-transparent)', padding: '16px', borderRadius: '10px' }}>
            <Database size={32} style={{ color: 'var(--success-color)' }} />
          </div>
          <div>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'block' }}>
              Local SQLite Database
            </span>
            <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--success-color)' }}>
              Online & Operational
            </span>
          </div>
        </Card>
      </div>

      {/* Module Launch Grid */}
      <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>{t('quickCalc')}</h2>
      <div className="grid-2" style={{ marginBottom: '40px' }}>
        <Card onClick={() => handleLaunchModule('gear')} className="interactive" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ backgroundColor: 'var(--border-color)', padding: '12px', borderRadius: '8px' }}>
              <Settings size={28} style={{ color: 'var(--accent-color)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{t('gearCalc')}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Spur & Helical profile parameters
              </p>
            </div>
          </div>
          <ArrowRight size={20} style={{ color: 'var(--accent-color)' }} />
        </Card>

        <Card onClick={() => handleLaunchModule('cnc')} className="interactive" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ backgroundColor: 'var(--border-color)', padding: '12px', borderRadius: '8px' }}>
              <Cpu size={28} style={{ color: 'var(--accent-color)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{t('cncCalc')}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Spindle RPM and feed speed rates
              </p>
            </div>
          </div>
          <ArrowRight size={20} style={{ color: 'var(--accent-color)' }} />
        </Card>

        <Card onClick={() => handleLaunchModule('grinding')} className="interactive" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ backgroundColor: 'var(--border-color)', padding: '12px', borderRadius: '8px' }}>
              <Zap size={28} style={{ color: 'var(--accent-color)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{t('grindingCalc')}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Estimated grinding cycle times & warnings
              </p>
            </div>
          </div>
          <ArrowRight size={20} style={{ color: 'var(--accent-color)' }} />
        </Card>

        <Card onClick={() => handleLaunchModule('laser')} className="interactive" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ backgroundColor: 'var(--border-color)', padding: '12px', borderRadius: '8px' }}>
              <Target size={28} style={{ color: 'var(--accent-color)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{t('laserCalc')}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Cutting speeds, laser power, & gas guidance
              </p>
            </div>
          </div>
          <ArrowRight size={20} style={{ color: 'var(--accent-color)' }} />
        </Card>

        <Card onClick={() => handleLaunchModule('change_gear')} className="interactive" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ backgroundColor: 'var(--border-color)', padding: '12px', borderRadius: '8px' }}>
              <Settings size={28} style={{ color: 'var(--accent-color)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{t('changeGearCalc')}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Lathe thread pitches & gear hobbing setups
              </p>
            </div>
          </div>
          <ArrowRight size={20} style={{ color: 'var(--accent-color)' }} />
        </Card>
      </div>

      {/* Recent Jobs */}
      <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>{t('recentJobs')}</h2>
      {recentJobs.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          <Settings size={40} style={{ display: 'block', margin: '0 auto 16px', opacity: 0.5 }} />
          <p>{t('noRecentJobs')}</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {recentJobs.map((job) => (
            <Card
              key={job.id}
              onClick={() => job.id && handleOpenJob(job.id)}
              className="interactive"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {getModuleIcon(job.job_type)}
                  <h3 style={{ fontSize: '16px', fontWeight: '700' }}>
                    {t('jobNumShort')}: {job.job_number}
                  </h3>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {t('customerShort')}: <strong style={{ color: 'var(--text-primary)' }}>{job.customer_name}</strong> | 
                  Operator: <strong style={{ color: 'var(--text-primary)' }}>{job.operator_name}</strong>
                </div>
              </div>
              <ArrowRight size={18} style={{ color: 'var(--text-secondary)' }} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Placeholder SVG helpers to represent database icons in vanilla React
const Database = ({ size, style }: { size: number, style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
    <path d="M3 5V19A9 3 0 0 0 21 19V5"></path>
    <path d="M3 12A9 3 0 0 0 21 12"></path>
  </svg>
);
