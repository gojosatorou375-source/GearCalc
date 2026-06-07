import React, { useState, useEffect } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { useJobStore } from '../store/useJobStore';
import { Card } from '../components/Card';
import { InputField } from '../components/InputField';
import { Settings, Cpu, Zap, Target, Search, Calendar, User, ArrowUpDown } from 'lucide-react';

export const SavedJobsList: React.FC = () => {
  const { t } = useTranslation();
  const { jobs, fetchJobs, loading, setActiveTab, setSelectedJobId, loadJobDetails } = useJobStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'customer'>('date');

  useEffect(() => {
    fetchJobs();
  }, []);

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'gear': return <Settings style={{ color: 'var(--accent-color)' }} size={20} />;
      case 'cnc': return <Cpu style={{ color: 'var(--accent-color)' }} size={20} />;
      case 'grinding': return <Zap style={{ color: 'var(--accent-color)' }} size={20} />;
      case 'laser': return <Target style={{ color: 'var(--accent-color)' }} size={20} />;
      case 'change_gear': return <Settings style={{ color: 'var(--accent-color)' }} size={20} />;
      default: return <Settings size={20} />;
    }
  };

  const handleOpenJob = async (id: number) => {
    await loadJobDetails(id);
    setSelectedJobId(id);
    setActiveTab('job-detail');
  };

  const filteredJobs = jobs.filter((job) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      job.job_number.toLowerCase().includes(query) ||
      job.customer_name.toLowerCase().includes(query) ||
      job.operator_name.toLowerCase().includes(query)
    );
  });

  // Apply sorting
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === 'customer') {
      return a.customer_name.localeCompare(b.customer_name);
    }
    // Default: Date desc
    const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return dateB - dateA;
  });

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '8px' }}>{t('savedJobs')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            List of specifications stored in your SQLite database
          </p>
        </div>
        
        {/* Sort Toggles */}
        <div style={{ display: 'flex', gap: '8px', backgroundColor: 'var(--surface-color)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setSortBy('date')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: '600',
              borderRadius: '6px',
              cursor: 'pointer',
              backgroundColor: sortBy === 'date' ? 'var(--accent-color)' : 'transparent',
              color: sortBy === 'date' ? 'var(--bg-color)' : 'var(--text-secondary)',
              transition: 'all 0.2s'
            }}
          >
            <Calendar size={14} /> Date
          </button>
          <button
            onClick={() => setSortBy('customer')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: '600',
              borderRadius: '6px',
              cursor: 'pointer',
              backgroundColor: sortBy === 'customer' ? 'var(--accent-color)' : 'transparent',
              color: sortBy === 'customer' ? 'var(--bg-color)' : 'var(--text-secondary)',
              transition: 'all 0.2s'
            }}
          >
            <User size={14} /> Customer
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <input
          type="text"
          placeholder={t('searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-color)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '14px 16px 14px 44px',
            fontSize: '16px',
            color: 'var(--text-primary)',
            outline: 'none',
            transition: 'border-color 0.2s'
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--accent-color)'}
          onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
        />
        <Search
          size={18}
          style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-secondary)',
            pointerEvents: 'none'
          }}
        />
      </div>

      {/* Jobs Grid */}
      {loading && sortedJobs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading specifications...</div>
      ) : sortedJobs.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <Search size={48} style={{ display: 'block', margin: '0 auto 16px', opacity: 0.3 }} />
          <p>{t('noSavedJobs')}</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sortedJobs.map((job) => (
            <Card
              key={job.id}
              onClick={() => job.id && handleOpenJob(job.id)}
              className="interactive"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {getModuleIcon(job.job_type)}
                  <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
                    {t('jobNumShort')}: {job.job_number}
                  </h3>
                  <span
                    style={{
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--border-color)',
                      color: 'var(--accent-color)',
                      fontWeight: 'bold'
                    }}
                  >
                    {job.job_type === 'change_gear' ? t('changeGearCalc') : job.job_type.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                  {t('customerShort')}: <strong style={{ color: 'var(--text-primary)' }}>{job.customer_name}</strong> | 
                  Operator: <strong style={{ color: 'var(--text-primary)' }}>{job.operator_name}</strong>
                </div>
                {job.created_at && (
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '6px' }}>
                    📅 {t('dateShort')}: {new Date(job.created_at).toLocaleString()}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-color)', fontWeight: '600', fontSize: '14px' }}>
                <span>{t('viewCalculation')}</span>
                <span>→</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
