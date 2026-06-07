import React, { useState } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { useJobStore } from '../store/useJobStore';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { GearCanvas } from '../components/GearCanvas';
import { ArrowLeft, Printer, Trash2 } from 'lucide-react';

export const JobDetailView: React.FC = () => {
  const { t } = useTranslation();
  const { activeJob, deleteJob, setActiveTab, setSelectedJobId } = useJobStore();
  const [deleting, setDeleting] = useState(false);

  if (!activeJob) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>{t('noData')}</p>
        <Button title={t('back')} onClick={() => setActiveTab('saved-jobs')} variant="outline" style={{ marginTop: '16px' }} />
      </div>
    );
  }

  const handleDelete = async () => {
    if (!activeJob.id) return;
    const confirmDelete = window.confirm(t('deleteConfirmMsg'));
    if (!confirmDelete) return;

    setDeleting(true);
    try {
      await deleteJob(activeJob.id);
      setActiveTab('saved-jobs');
      setSelectedJobId(null);
    } catch (e) {
      console.error(e);
      alert('Failed to delete job specification.');
    } finally {
      setDeleting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const renderDetailRow = (label: string, value: string | number, highlight: boolean = false) => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '12px 0',
        borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
        backgroundColor: highlight ? 'rgba(0, 240, 255, 0.03)' : 'transparent',
        borderRadius: highlight ? '6px' : '0',
        paddingLeft: highlight ? '8px' : '0',
        paddingRight: highlight ? '8px' : '0',
      }}
    >
      <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontSize: '15px', fontWeight: 'bold', color: highlight ? 'var(--accent-color)' : 'var(--text-primary)' }}>
        {value}
      </span>
    </div>
  );

  const renderContent = () => {
    if (activeJob.job_type === 'gear' && activeJob.gear_inputs && activeJob.gear_results) {
      const gi = activeJob.gear_inputs;
      const gr = activeJob.gear_results;
      return (
        <div className="grid-3" style={{ alignItems: 'start' }}>
          {/* Inputs Column */}
          <Card style={{ gridColumn: 'span 1' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              {t('inputsSection')}
            </h3>
            {renderDetailRow(t('gearType'), gi.gear_type.toUpperCase())}
            {renderDetailRow(t('toothCount'), gi.tooth_count)}
            {renderDetailRow(t('outsideDiameter'), `${gi.outside_diameter} mm`)}
            {renderDetailRow(t('module'), gi.module)}
            {renderDetailRow(t('pressureAngle'), `${gi.pressure_angle}°`)}
            {gi.helix_angle ? renderDetailRow(t('helixAngle'), `${gi.helix_angle}°`) : null}
            {gi.face_width ? renderDetailRow(t('faceWidth'), `${gi.face_width} mm`) : null}
            {gi.material ? renderDetailRow(t('material'), gi.material) : null}
          </Card>

          {/* Outputs Column */}
          <Card style={{ gridColumn: 'span 1' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', color: 'var(--accent-color)' }}>
              {t('resultsSection')}
            </h3>
            {renderDetailRow(t('pitchDiameter'), `${gr.pitch_diameter} mm`, true)}
            {renderDetailRow(t('diametralPitch'), gr.diametral_pitch)}
            {renderDetailRow(t('circularPitch'), `${gr.circular_pitch} mm`)}
            {renderDetailRow(t('basePitch'), `${gr.base_pitch} mm`)}
            {renderDetailRow(t('addendum'), `${gr.addendum} mm`)}
            {renderDetailRow(t('dedendum'), `${gr.dedendum} mm`)}
            {renderDetailRow(t('centerDistance'), `${gr.center_distance} mm`)}
            {renderDetailRow(t('gearRatio'), gr.gear_ratio ?? 1.0)}
          </Card>

          {/* Visualization Column */}
          <Card style={{ gridColumn: 'span 1' }} className="no-print">
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              Profile Render
            </h3>
            <GearCanvas
              toothCount={gi.tooth_count}
              module={gi.module}
              pitchDiameter={gr.pitch_diameter}
              outsideDiameter={gi.outside_diameter}
              gearType={gi.gear_type}
              helixAngle={gi.helix_angle}
            />
          </Card>
        </div>
      );
    }

    if (activeJob.job_type === 'cnc' && activeJob.cnc_inputs && activeJob.cnc_results) {
      const ci = activeJob.cnc_inputs;
      const cr = activeJob.cnc_results;
      const isMetric = ci.unit_system === 'metric';
      const dimUnit = isMetric ? 'mm' : 'inch';
      const speedUnit = isMetric ? 'm/min' : 'SFM';
      const feedUnit = isMetric ? 'mm/min' : 'IPM';
      const fptUnit = isMetric ? 'mm/tooth' : 'inch/tooth';
      const mrrUnit = isMetric ? 'mm³/min' : 'inch³/min';

      return (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              {t('inputsSection')}
            </h3>
            {renderDetailRow(t('unitSystem'), ci.unit_system.toUpperCase())}
            {renderDetailRow(t('toolDiameter'), `${ci.tool_diameter} ${dimUnit}`)}
            {renderDetailRow(t('cuttingSpeed'), `${ci.cutting_speed} ${speedUnit}`)}
            {renderDetailRow(t('chipLoad'), `${ci.chip_load} ${fptUnit}`)}
            {renderDetailRow(t('numTeeth'), ci.num_teeth)}
            {ci.depth_of_cut ? renderDetailRow(t('depthOfCut'), `${ci.depth_of_cut} ${dimUnit}`) : null}
            {ci.width_of_cut ? renderDetailRow(t('widthOfCut'), `${ci.width_of_cut} ${dimUnit}`) : null}
          </Card>

          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', color: 'var(--accent-color)' }}>
              {t('resultsSection')}
            </h3>
            {renderDetailRow(t('rpm'), `${cr.rpm} RPM`, true)}
            {renderDetailRow(t('feedRate'), `${cr.feed_rate} ${feedUnit}`, true)}
            {renderDetailRow(t('feedPerTooth'), `${cr.feed_per_tooth} ${fptUnit}`)}
            {renderDetailRow(t('mrr'), `${cr.material_removal_rate} ${mrrUnit}`)}
            {renderDetailRow(t('sfm'), `${cr.sfm} SFM`)}
          </Card>
        </div>
      );
    }

    if (activeJob.job_type === 'grinding' && activeJob.grinding_inputs && activeJob.grinding_results) {
      const gri = activeJob.grinding_inputs;
      const grr = activeJob.grinding_results;

      return (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              {t('inputsSection')}
            </h3>
            {renderDetailRow(t('processMode'), gri.process_mode.toUpperCase())}
            {renderDetailRow(t('wheelDiameter'), `${gri.wheel_diameter} mm`)}
            {renderDetailRow(t('wheelSpeed'), `${gri.wheel_speed} m/s`)}
            {renderDetailRow(t('workSpeed'), `${gri.work_speed} mm/min`)}
            {gri.axial_feed ? renderDetailRow(t('axialFeed'), `${gri.axial_feed} mm/rev`) : null}
            {gri.infeed_speed ? renderDetailRow(t('infeedSpeed'), `${gri.infeed_speed} mm/min`) : null}
          </Card>

          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', color: 'var(--accent-color)' }}>
              {t('resultsSection')}
            </h3>
            {renderDetailRow(t('cycleTime'), `${grr.cycle_time} seconds`, true)}
            {grr.setup_warnings && (
              <div style={{ marginTop: '16px', border: '1px solid var(--warning-color)', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--warning-transparent)', fontSize: '13px' }}>
                <strong style={{ color: 'var(--warning-color)', display: 'block', marginBottom: '6px' }}>⚠ {t('setupWarnings')}</strong>
                {grr.setup_warnings.split(' | ').map((w: string, i: number) => (
                  <div key={i} style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>• {w}</div>
                ))}
              </div>
            )}
          </Card>
        </div>
      );
    }

    if (activeJob.job_type === 'laser' && activeJob.laser_inputs && activeJob.laser_results) {
      const li = activeJob.laser_inputs;
      const lr = activeJob.laser_results;

      return (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              {t('inputsSection')}
            </h3>
            {renderDetailRow(t('materialType'), li.material_type.toUpperCase())}
            {renderDetailRow(t('thickness'), `${li.thickness_mm} mm`)}
            {renderDetailRow(t('laserPower'), `${li.laser_power_kw} kW`)}
            {li.quality_level ? renderDetailRow(t('qualityLevel'), li.quality_level.toUpperCase()) : null}
            {li.assist_gas ? renderDetailRow(t('assistGas'), li.assist_gas.toUpperCase()) : null}
          </Card>

          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', color: 'var(--accent-color)' }}>
              {t('resultsSection')}
            </h3>
            {renderDetailRow(t('recPowerRange'), `${lr.recommended_power_min} - ${lr.recommended_power_max} kW`, true)}
            {renderDetailRow(t('recSpeedRange'), `${lr.cutting_speed_min} - ${lr.cutting_speed_max} mm/min`, true)}
          </Card>
        </div>
      );
    }

    if (activeJob.job_type === 'change_gear' && activeJob.change_gear_inputs && activeJob.change_gear_results) {
      const cgi = activeJob.change_gear_inputs;
      const cgr = activeJob.change_gear_results;

      const getUtilizedGears = () => {
        const set = new Set<number>();
        if (cgr.simple_driver) set.add(cgr.simple_driver);
        if (cgr.simple_driven) set.add(cgr.simple_driven);
        if (cgr.compound_driver1) set.add(cgr.compound_driver1);
        if (cgr.compound_driven1) set.add(cgr.compound_driven1);
        if (cgr.compound_driver2) set.add(cgr.compound_driver2);
        if (cgr.compound_driven2) set.add(cgr.compound_driven2);
        return set;
      };
      const utilizedGears = getUtilizedGears();

      let modeLabel = '';
      if (cgi.calc_type === 'lathe_metric') modeLabel = t('latheMetric');
      else if (cgi.calc_type === 'lathe_imperial') modeLabel = t('latheImperial');
      else if (cgi.calc_type === 'hobbing') modeLabel = t('hobbing');

      return (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              {t('inputsSection')}
            </h3>
            {renderDetailRow(t('calcType'), modeLabel)}
            {renderDetailRow(t('jobValue'), cgi.job_value)}
            {renderDetailRow(t('leadscrewValue'), cgi.leadscrew_value)}

            <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '16px' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>
                🔧 {t('availableGearsTitle')}
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[20, 24, 25, 28, 30, 32, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 127].map((g) => {
                  const isUsed = utilizedGears.has(g);
                  return (
                    <span
                      key={g}
                      style={{
                        fontSize: '11px',
                        fontWeight: 'bold',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        border: isUsed ? '1px solid #10B981' : '1px solid rgba(255, 255, 255, 0.05)',
                        backgroundColor: isUsed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                        color: isUsed ? '#10B981' : 'var(--text-secondary)',
                        boxShadow: isUsed ? '0 0 6px rgba(16, 185, 129, 0.2)' : 'none',
                      }}
                    >
                      {g}T
                    </span>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', color: 'var(--accent-color)' }}>
              {t('resultsSection')}
            </h3>
            {renderDetailRow(t('targetRatio'), cgr.ratio, true)}
            
            <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--accent-color)', marginBottom: '8px' }}>
                ⚙️ {t('simpleTrain')}
              </h4>

              {/* Simple Diagram */}
              {cgr.simple_driver && cgr.simple_driven && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '12px', overflowX: 'auto' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '70px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px', backgroundColor: 'rgba(0, 240, 255, 0.05)', color: 'var(--accent-color)' }}>
                      {cgr.simple_driver}T
                    </div>
                    <span style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>Driver</span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>➔</span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '70px' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', border: '2px dashed rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'normal', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      Any
                    </div>
                    <span style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>Idler</span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>➔</span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '70px' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px', backgroundColor: 'rgba(168, 85, 247, 0.05)', color: '#c084fc' }}>
                      {cgr.simple_driven}T
                    </div>
                    <span style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>Driven</span>
                  </div>
                </div>
              )}

              {renderDetailRow(t('driverGear') + ' (A)', cgr.simple_driver ?? '-')}
              {renderDetailRow(t('drivenGear') + ' (B)', cgr.simple_driven ?? '-')}
              {renderDetailRow(t('error'), cgr.simple_error === 0 ? t('exactMatch') : `${cgr.simple_error}%`)}
            </div>

            <div style={{ marginTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--accent-color)', marginBottom: '8px' }}>
                ⚙️ {t('compoundTrain')}
              </h4>

              {/* Compound Diagram */}
              {cgr.compound_driver1 && cgr.compound_driven1 && cgr.compound_driver2 && cgr.compound_driven2 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '12px', overflowX: 'auto' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: '2px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px', backgroundColor: 'rgba(0, 240, 255, 0.05)', color: 'var(--accent-color)' }}>
                      {cgr.compound_driver1}T
                    </div>
                    <span style={{ fontSize: '8px', color: 'var(--text-secondary)', marginTop: '2px' }}>Driver A</span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>➔</span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px', backgroundColor: 'rgba(168, 85, 247, 0.05)', color: '#c084fc' }}>
                      {cgr.compound_driven1}T
                    </div>
                    <span style={{ fontSize: '8px', color: 'var(--text-secondary)', marginTop: '2px' }}>Driven B</span>
                  </div>
                  <span style={{ color: 'var(--accent-color)', fontSize: '12px', fontWeight: 'bold' }}>+</span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: '2px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px', backgroundColor: 'rgba(0, 240, 255, 0.05)', color: 'var(--accent-color)' }}>
                      {cgr.compound_driver2}T
                    </div>
                    <span style={{ fontSize: '8px', color: 'var(--text-secondary)', marginTop: '2px' }}>Driver C</span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>➔</span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px', backgroundColor: 'rgba(168, 85, 247, 0.05)', color: '#c084fc' }}>
                      {cgr.compound_driven2}T
                    </div>
                    <span style={{ fontSize: '8px', color: 'var(--text-secondary)', marginTop: '2px' }}>Driven D</span>
                  </div>
                </div>
              )}

              {renderDetailRow(t('driver1') + ' / ' + t('driven1'), `${cgr.compound_driver1 ?? '-'} / ${cgr.compound_driven1 ?? '-'}`)}
              {renderDetailRow(t('driver2') + ' / ' + t('driven2'), `${cgr.compound_driver2 ?? '-'} / ${cgr.compound_driven2 ?? '-'}`)}
              {renderDetailRow(t('error'), cgr.compound_error === 0 ? t('exactMatch') : `${cgr.compound_error}%`)}
            </div>
          </Card>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => {
          setActiveTab('saved-jobs');
          setSelectedJobId(null);
        }}
        className="no-print"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          border: 'none',
          background: 'none',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '20px',
          transition: 'color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-color)'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <ArrowLeft size={16} /> <span>{t('back')}</span>
      </button>

      {/* Header Info */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '32px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '20px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '6px' }}>
            {t('jobNumShort')}: {activeJob.job_number}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.5' }}>
            {t('customerName')}: <strong style={{ color: 'var(--text-primary)' }}>{activeJob.customer_name}</strong><br />
            {t('operatorName')}: <strong style={{ color: 'var(--text-primary)' }}>{activeJob.operator_name}</strong>
            {activeJob.machine_type && (
              <> | {t('machineType')}: <strong style={{ color: 'var(--text-primary)' }}>{activeJob.machine_type}</strong></>
            )}
          </p>
        </div>

        {/* Action Controls */}
        <div className="no-print" style={{ display: 'flex', gap: '10px' }}>
          <Button
            title={t('print')}
            onClick={handlePrint}
            variant="outline"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          />
          <Button
            title={t('delete')}
            onClick={handleDelete}
            variant="danger"
            loading={deleting}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          />
        </div>
      </div>

      {/* Main calculation results content */}
      {renderContent()}
    </div>
  );
};
