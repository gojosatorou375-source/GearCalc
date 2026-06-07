import React, { useState, useEffect } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { useJobStore } from '../store/useJobStore';
import { Card } from '../components/Card';
import { InputField } from '../components/InputField';
import { Dropdown } from '../components/Dropdown';
import { Button } from '../components/Button';
import { GearCanvas } from '../components/GearCanvas';
import { calculateGear, calculateCNC, calculateGrinding, calculateLaser, calculateChangeGears } from '../utils/formulas';
import { validateGear, validateCNC, validateGrinding, validateLaser, validateChangeGear } from '../utils/validation';
import type { ValidationErrorMap } from '../utils/validation';

export const NewJobForm: React.FC = () => {
  const { t } = useTranslation();
  const { saveJob, setActiveTab, setSelectedJobId, loadJobDetails } = useJobStore();

  // 1. Metadata states
  const [jobNumber, setJobNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [operatorName, setOperatorName] = useState('');
  const [machineType, setMachineType] = useState('');
  const [moduleType, setModuleType] = useState<'gear' | 'cnc' | 'grinding' | 'laser' | 'change_gear'>('gear');

  // Change Gear inputs
  const [changeGearCalcType, setChangeGearCalcType] = useState<'lathe_metric' | 'lathe_imperial' | 'hobbing'>('lathe_metric');
  const [changeGearJobValue, setChangeGearJobValue] = useState('1.5');
  const [changeGearLeadscrewValue, setChangeGearLeadscrewValue] = useState('3.0');

  // Load preselected module if user clicked from dashboard
  useEffect(() => {
    const preselected = sessionStorage.getItem('preselected_module');
    if (preselected) {
      setModuleType(preselected as any);
      setResults(null);
      setIsFormValid(false);
      sessionStorage.removeItem('preselected_module');
    }
  }, []);

  // 2. Calculator Parameter states
  // Gear inputs
  const [gearType, setGearType] = useState<'spur' | 'helical' | 'bevel'>('spur');
  const [toothCount, setToothCount] = useState('30');
  const [outsideDiameter, setOutsideDiameter] = useState('64');
  const [module, setModule] = useState('2');
  const [pressureAngle, setPressureAngle] = useState('20');
  const [helixAngle, setHelixAngle] = useState('15');
  const [faceWidth, setFaceWidth] = useState('25');
  const [gearMaterial, setGearMaterial] = useState('Steel');

  // CNC inputs
  const [cncUnit, setCncUnit] = useState<'metric' | 'imperial'>('metric');
  const [cncToolDiameter, setCncToolDiameter] = useState('10');
  const [cncSpeed, setCncSpeed] = useState('100');
  const [cncChipLoad, setCncChipLoad] = useState('0.05');
  const [cncTeeth, setCncTeeth] = useState('4');
  const [cncDepth, setCncDepth] = useState('2');
  const [cncWidth, setCncWidth] = useState('5');

  // Grinding inputs
  const [grindMode, setGrindMode] = useState<'form grinding' | 'generating grinding' | 'threaded-wheel grinding'>('form grinding');
  const [grindWheelDia, setGrindWheelDia] = useState('350');
  const [grindWheelSpeed, setGrindWheelSpeed] = useState('35');
  const [grindWorkSpeed, setGrindWorkSpeed] = useState('1500');
  const [grindAxialFeed, setGrindAxialFeed] = useState('0.4');
  const [grindInfeedSpeed, setGrindInfeedSpeed] = useState('2');

  // Laser inputs
  const [laserMat, setLaserMat] = useState('mild steel');
  const [laserThickness, setLaserThickness] = useState('6');
  const [laserPower, setLaserPower] = useState('4');
  const [laserQuality, setLaserQuality] = useState<'rough' | 'standard' | 'fine'>('standard');
  const [laserGas, setLaserGas] = useState<'oxygen' | 'nitrogen' | 'air'>('oxygen');

  // 3. Validation & Results states
  const [metaErrors, setMetaErrors] = useState<{ [key: string]: string }>({});
  const [calcErrors, setCalcErrors] = useState<ValidationErrorMap>({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const handleModuleChange = (val: any) => {
    setModuleType(val);
    setResults(null);
    setIsFormValid(false);
    setCalcErrors({});
  };

  // Trigger calculation when inputs change (interactive real-time logic)
  useEffect(() => {
    let errs: ValidationErrorMap = {};
    let computedRes: any = null;

    if (moduleType === 'gear') {
      errs = validateGear(gearType, toothCount, outsideDiameter, module, pressureAngle, helixAngle);
      if (Object.keys(errs).length === 0) {
        computedRes = calculateGear({
          gear_type: gearType,
          tooth_count: parseInt(toothCount, 10),
          outside_diameter: parseFloat(outsideDiameter),
          module: parseFloat(module),
          pressure_angle: parseFloat(pressureAngle),
          helix_angle: gearType === 'helical' ? parseFloat(helixAngle) : undefined,
          face_width: faceWidth ? parseFloat(faceWidth) : undefined,
          material: gearMaterial,
        });
      }
    } else if (moduleType === 'cnc') {
      errs = validateCNC(cncToolDiameter, cncSpeed, cncChipLoad, cncTeeth);
      if (Object.keys(errs).length === 0) {
        computedRes = calculateCNC({
          tool_diameter: parseFloat(cncToolDiameter),
          cutting_speed: parseFloat(cncSpeed),
          chip_load: parseFloat(cncChipLoad),
          num_teeth: parseInt(cncTeeth, 10),
          depth_of_cut: cncDepth ? parseFloat(cncDepth) : undefined,
          width_of_cut: cncWidth ? parseFloat(cncWidth) : undefined,
          unit_system: cncUnit,
        });
      }
    } else if (moduleType === 'grinding') {
      errs = validateGrinding(grindWheelDia, grindWheelSpeed, grindWorkSpeed);
      if (Object.keys(errs).length === 0) {
        computedRes = calculateGrinding({
          wheel_diameter: parseFloat(grindWheelDia),
          wheel_speed: parseFloat(grindWheelSpeed),
          work_speed: parseFloat(grindWorkSpeed),
          axial_feed: grindAxialFeed ? parseFloat(grindAxialFeed) : undefined,
          infeed_speed: grindInfeedSpeed ? parseFloat(grindInfeedSpeed) : undefined,
          process_mode: grindMode,
        });
      }
    } else if (moduleType === 'laser') {
      errs = validateLaser(laserThickness, laserPower);
      if (Object.keys(errs).length === 0) {
        computedRes = calculateLaser({
          material_type: laserMat,
          thickness_mm: parseFloat(laserThickness),
          laser_power_kw: parseFloat(laserPower),
          quality_level: laserQuality,
          assist_gas: laserGas,
        });
      }
    } else if (moduleType === 'change_gear') {
      errs = validateChangeGear(changeGearJobValue, changeGearLeadscrewValue);
      if (Object.keys(errs).length === 0) {
        computedRes = calculateChangeGears({
          calc_type: changeGearCalcType,
          job_value: parseFloat(changeGearJobValue),
          leadscrew_value: parseFloat(changeGearLeadscrewValue),
        });
      }
    }

    setCalcErrors(errs);
    setResults(computedRes);
    
    // Valid if no errors
    setIsFormValid(Object.keys(errs).length === 0 && !!computedRes);
  }, [
    moduleType, gearType, toothCount, outsideDiameter, module, pressureAngle, helixAngle, faceWidth, gearMaterial,
    cncUnit, cncToolDiameter, cncSpeed, cncChipLoad, cncTeeth, cncDepth, cncWidth,
    grindMode, grindWheelDia, grindWheelSpeed, grindWorkSpeed, grindAxialFeed, grindInfeedSpeed,
    laserMat, laserThickness, laserPower, laserQuality, laserGas,
    changeGearCalcType, changeGearJobValue, changeGearLeadscrewValue
  ]);

  const handleSaveJob = async () => {
    // Validate metadata
    const mErrs: { [key: string]: string } = {};
    if (!jobNumber.trim()) mErrs.jobNumber = 'Job number is required';
    if (!customerName.trim()) mErrs.customerName = 'Customer name is required';
    if (!operatorName.trim()) mErrs.operatorName = 'Operator name is required';

    setMetaErrors(mErrs);
    if (Object.keys(mErrs).length > 0 || !isFormValid) return;

    setSaving(true);

    const payload: any = {
      job_number: jobNumber.trim(),
      customer_name: customerName.trim(),
      operator_name: operatorName.trim(),
      machine_type: machineType.trim(),
      job_type: moduleType,
    };

    if (moduleType === 'gear') {
      payload.gear_inputs = {
        gear_type: gearType,
        tooth_count: parseInt(toothCount, 10),
        outside_diameter: parseFloat(outsideDiameter),
        module: parseFloat(module),
        pressure_angle: parseFloat(pressureAngle),
        helix_angle: gearType === 'helical' ? parseFloat(helixAngle) : undefined,
        face_width: faceWidth ? parseFloat(faceWidth) : undefined,
        material: gearMaterial,
      };
      payload.gear_results = results;
    } else if (moduleType === 'cnc') {
      payload.cnc_inputs = {
        tool_diameter: parseFloat(cncToolDiameter),
        cutting_speed: parseFloat(cncSpeed),
        chip_load: parseFloat(cncChipLoad),
        num_teeth: parseInt(cncTeeth, 10),
        depth_of_cut: cncDepth ? parseFloat(cncDepth) : undefined,
        width_of_cut: cncWidth ? parseFloat(cncWidth) : undefined,
        unit_system: cncUnit,
      };
      payload.cnc_results = results;
    } else if (moduleType === 'grinding') {
      payload.grinding_inputs = {
        wheel_diameter: parseFloat(grindWheelDia),
        wheel_speed: parseFloat(grindWheelSpeed),
        work_speed: parseFloat(grindWorkSpeed),
        axial_feed: grindAxialFeed ? parseFloat(grindAxialFeed) : undefined,
        infeed_speed: grindInfeedSpeed ? parseFloat(grindInfeedSpeed) : undefined,
        process_mode: grindMode,
      };
      payload.grinding_results = results;
    } else if (moduleType === 'laser') {
      payload.laser_inputs = {
        material_type: laserMat,
        thickness_mm: parseFloat(laserThickness),
        laser_power_kw: parseFloat(laserPower),
        quality_level: laserQuality,
        assist_gas: laserGas,
      };
      payload.laser_results = results;
    } else if (moduleType === 'change_gear') {
      payload.change_gear_inputs = {
        calc_type: changeGearCalcType,
        job_value: parseFloat(changeGearJobValue),
        leadscrew_value: parseFloat(changeGearLeadscrewValue),
      };
      payload.change_gear_results = {
        ratio: results.target_ratio,
        simple_driver: results.simple[0]?.driver,
        simple_driven: results.simple[0]?.driven,
        simple_error: results.simple[0]?.error,
        compound_driver1: results.compound[0]?.driver1,
        compound_driven1: results.compound[0]?.driven1,
        compound_driver2: results.compound[0]?.driver2,
        compound_driven2: results.compound[0]?.driven2,
        compound_error: results.compound[0]?.error,
      };
    }

    try {
      const savedId = await saveJob(payload);
      // Navigate to details
      await loadJobDetails(savedId);
      setSelectedJobId(savedId);
      setActiveTab('job-detail');
    } catch (e) {
      console.error(e);
      alert(t('saveError'));
    } finally {
      setSaving(false);
    }
  };

  const getUtilizedGears = () => {
    const set = new Set<number>();
    if (moduleType === 'change_gear' && results) {
      if (results.simple && results.simple[0]) {
        set.add(results.simple[0].driver);
        set.add(results.simple[0].driven);
      }
      if (results.compound && results.compound[0]) {
        set.add(results.compound[0].driver1);
        set.add(results.compound[0].driven1);
        set.add(results.compound[0].driver2);
        set.add(results.compound[0].driven2);
      }
    }
    return set;
  };
  const utilizedGears = getUtilizedGears();

  const moduleOptions = [
    { label: t('gearSpur') + ' / Helical', value: 'gear' },
    { label: t('cncCalc'), value: 'cnc' },
    { label: t('grindingCalc'), value: 'grinding' },
    { label: t('laserCalc'), value: 'laser' },
    { label: t('changeGearCalc'), value: 'change_gear' },
  ];

  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '32px' }}>{t('newJob')}</h1>

      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Panel 1: Metadata */}
        <Card style={{ gridColumn: 'span 1' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px', color: 'var(--accent-color)' }}>
            {t('jobDetails')}
          </h2>

          <InputField
            label={t('jobNumber')}
            value={jobNumber}
            onChangeText={(txt) => setJobNumber(txt)} // React handles standard input props, wait! React standard input is onChange, but we can support custom callbacks
            onChange={(e) => setJobNumber(e.target.value)}
            placeholder="e.g. JB-2026-001"
            error={metaErrors.jobNumber}
          />

          <InputField
            label={t('customerName')}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Acme Precision Tools"
            error={metaErrors.customerName}
          />

          <InputField
            label={t('operatorName')}
            value={operatorName}
            onChange={(e) => setOperatorName(e.target.value)}
            placeholder="e.g. John Doe"
            error={metaErrors.operatorName}
          />

          <InputField
            label={`${t('machineType')} (${t('optional')})`}
            value={machineType}
            onChange={(e) => setMachineType(e.target.value)}
            placeholder="e.g. Haas VF-2"
          />

          <Dropdown
            label={t('selectModule')}
            options={moduleOptions}
            selectedValue={moduleType}
            onValueChange={handleModuleChange}
          />
        </Card>

        {/* Panel 2: Calculator Inputs */}
        <Card style={{ gridColumn: 'span 1' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px', color: 'var(--accent-color)' }}>
            Calculator Inputs
          </h2>

          {/* DYNAMIC CALCULATOR FORM SELECT */}

          {/* 1. Gear Inputs */}
          {moduleType === 'gear' && (
            <div>
              <Dropdown
                label={t('gearType')}
                options={[
                  { label: t('gearSpur'), value: 'spur' },
                  { label: t('gearHelical'), value: 'helical' },
                  { label: t('gearBevel'), value: 'bevel' },
                ]}
                selectedValue={gearType}
                onValueChange={(val: any) => setGearType(val)}
              />

              <InputField
                label={t('toothCount')}
                value={toothCount}
                onChange={(e) => setToothCount(e.target.value)}
                type="number"
                placeholder="z"
                error={calcErrors.tooth_count ? t(calcErrors.tooth_count) : undefined}
              />

              <InputField
                label={t('outsideDiameter')}
                value={outsideDiameter}
                onChange={(e) => setOutsideDiameter(e.target.value)}
                type="number"
                step="0.01"
                placeholder="Do (mm)"
                error={calcErrors.outside_diameter ? t(calcErrors.outside_diameter) : undefined}
              />

              <InputField
                label={t('module')}
                value={module}
                onChange={(e) => setModule(e.target.value)}
                type="number"
                step="0.01"
                placeholder="m"
                error={calcErrors.module ? t(calcErrors.module) : undefined}
              />

              <InputField
                label={t('pressureAngle')}
                value={pressureAngle}
                onChange={(e) => setPressureAngle(e.target.value)}
                type="number"
                step="0.1"
                placeholder="α (°)"
                error={calcErrors.pressure_angle ? t(calcErrors.pressure_angle) : undefined}
              />

              {gearType === 'helical' && (
                <InputField
                  label={t('helixAngle')}
                  value={helixAngle}
                  onChange={(e) => setHelixAngle(e.target.value)}
                  type="number"
                  step="0.1"
                  placeholder="β (°)"
                  error={calcErrors.helix_angle ? t(calcErrors.helix_angle) : undefined}
                />
              )}

              <InputField
                label={`${t('faceWidth')} (mm) (${t('optional')})`}
                value={faceWidth}
                onChange={(e) => setFaceWidth(e.target.value)}
                type="number"
                placeholder="b"
              />

              <InputField
                label={`${t('material')} (${t('optional')})`}
                value={gearMaterial}
                onChange={(e) => setGearMaterial(e.target.value)}
                placeholder="e.g. C45 Steel"
              />
            </div>
          )}

          {/* 2. CNC Inputs */}
          {moduleType === 'cnc' && (
            <div>
              <Dropdown
                label={t('unitSystem')}
                options={[
                  { label: t('unitMetric'), value: 'metric' },
                  { label: t('unitImperial'), value: 'imperial' },
                ]}
                selectedValue={cncUnit}
                onValueChange={(val: any) => setCncUnit(val)}
              />

              <InputField
                label={`${t('toolDiameter')} (${cncUnit === 'metric' ? 'mm' : 'inch'})`}
                value={cncToolDiameter}
                onChange={(e) => setCncToolDiameter(e.target.value)}
                type="number"
                step="0.001"
                error={calcErrors.tool_diameter ? t(calcErrors.tool_diameter) : undefined}
              />

              <InputField
                label={`${t('cuttingSpeed')} (${cncUnit === 'metric' ? 'm/min' : 'SFM'})`}
                value={cncSpeed}
                onChange={(e) => setCncSpeed(e.target.value)}
                type="number"
                error={calcErrors.cutting_speed ? t(calcErrors.cutting_speed) : undefined}
              />

              <InputField
                label={`${t('chipLoad')} (${cncUnit === 'metric' ? 'mm/tooth' : 'inch/tooth'})`}
                value={cncChipLoad}
                onChange={(e) => setCncChipLoad(e.target.value)}
                type="number"
                step="0.0001"
                error={calcErrors.chip_load ? t(calcErrors.chip_load) : undefined}
              />

              <InputField
                label={t('numTeeth')}
                value={cncTeeth}
                onChange={(e) => setCncTeeth(e.target.value)}
                type="number"
                error={calcErrors.num_teeth ? t(calcErrors.num_teeth) : undefined}
              />

              <InputField
                label={`${t('depthOfCut')} (${cncUnit === 'metric' ? 'mm' : 'inch'}) (${t('optional')})`}
                value={cncDepth}
                onChange={(e) => setCncDepth(e.target.value)}
                type="number"
                step="0.01"
              />

              <InputField
                label={`${t('widthOfCut')} (${cncUnit === 'metric' ? 'mm' : 'inch'}) (${t('optional')})`}
                value={cncWidth}
                onChange={(e) => setCncWidth(e.target.value)}
                type="number"
                step="0.01"
              />
            </div>
          )}

          {/* 3. Grinding Inputs */}
          {moduleType === 'grinding' && (
            <div>
              <Dropdown
                label={t('processMode')}
                options={[
                  { label: t('formGrinding'), value: 'form grinding' },
                  { label: t('generatingGrinding'), value: 'generating grinding' },
                  { label: t('threadedWheelGrinding'), value: 'threaded-wheel grinding' },
                ]}
                selectedValue={grindMode}
                onValueChange={(val: any) => setGrindMode(val)}
              />

              <InputField
                label={t('wheelDiameter')}
                value={grindWheelDia}
                onChange={(e) => setGrindWheelDia(e.target.value)}
                type="number"
                error={calcErrors.wheel_diameter ? t(calcErrors.wheel_diameter) : undefined}
              />

              <InputField
                label={t('wheelSpeed')}
                value={grindWheelSpeed}
                onChange={(e) => setGrindWheelSpeed(e.target.value)}
                type="number"
                error={calcErrors.wheel_speed ? t(calcErrors.wheel_speed) : undefined}
              />

              <InputField
                label={t('workSpeed')}
                value={grindWorkSpeed}
                onChange={(e) => setGrindWorkSpeed(e.target.value)}
                type="number"
                error={calcErrors.work_speed ? t(calcErrors.work_speed) : undefined}
              />

              <InputField
                label={`${t('axialFeed')} (mm/rev) (${t('optional')})`}
                value={grindAxialFeed}
                onChange={(e) => setGrindAxialFeed(e.target.value)}
                type="number"
                step="0.01"
              />

              <InputField
                label={`${t('infeedSpeed')} (mm/min) (${t('optional')})`}
                value={grindInfeedSpeed}
                onChange={(e) => setGrindInfeedSpeed(e.target.value)}
                type="number"
                step="0.01"
              />
            </div>
          )}

          {/* 4. Laser Inputs */}
          {moduleType === 'laser' && (
            <div>
              <Dropdown
                label={t('materialType')}
                options={[
                  { label: 'Mild Steel', value: 'mild steel' },
                  { label: 'Stainless Steel', value: 'stainless steel' },
                  { label: 'Aluminum', value: 'aluminum' },
                  { label: 'Other', value: 'other' },
                ]}
                selectedValue={laserMat}
                onValueChange={(val: any) => setLaserMat(val)}
              />

              <Dropdown
                label={t('qualityLevel')}
                options={[
                  { label: t('qualRough'), value: 'rough' },
                  { label: t('qualStandard'), value: 'standard' },
                  { label: t('qualFine'), value: 'fine' },
                ]}
                selectedValue={laserQuality}
                onValueChange={(val: any) => setLaserQuality(val)}
              />

              <Dropdown
                label={t('assistGas')}
                options={[
                  { label: t('gasOxygen'), value: 'oxygen' },
                  { label: t('gasNitrogen'), value: 'nitrogen' },
                  { label: t('gasAir'), value: 'air' },
                ]}
                selectedValue={laserGas}
                onValueChange={(val: any) => setLaserGas(val)}
              />

              <InputField
                label={t('thickness')}
                value={laserThickness}
                onChange={(e) => setLaserThickness(e.target.value)}
                type="number"
                step="0.1"
                error={calcErrors.thickness ? t(calcErrors.thickness) : undefined}
              />

              <InputField
                label={t('laserPower')}
                value={laserPower}
                onChange={(e) => setLaserPower(e.target.value)}
                type="number"
                step="0.1"
                error={calcErrors.laser_power ? t(calcErrors.laser_power) : undefined}
              />
            </div>
          )}

          {moduleType === 'change_gear' && (
            <div>
              <Dropdown
                label={t('calcType')}
                options={[
                  { label: t('latheMetric'), value: 'lathe_metric' },
                  { label: t('latheImperial'), value: 'lathe_imperial' },
                  { label: t('hobbing'), value: 'hobbing' },
                ]}
                selectedValue={changeGearCalcType}
                onValueChange={(val: any) => setChangeGearCalcType(val)}
              />

              <InputField
                label={t('jobValue')}
                value={changeGearJobValue}
                onChange={(e) => setChangeGearJobValue(e.target.value)}
                type="number"
                step="0.001"
                error={calcErrors.job_value ? t(calcErrors.job_value) : undefined}
              />

              <InputField
                label={t('leadscrewValue')}
                value={changeGearLeadscrewValue}
                onChange={(e) => setChangeGearLeadscrewValue(e.target.value)}
                type="number"
                step="0.001"
                error={calcErrors.leadscrew_value ? t(calcErrors.leadscrew_value) : undefined}
              />

              <div style={{ marginTop: '20px', padding: '12px', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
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
                          transition: 'all 0.25s ease'
                        }}
                      >
                        {g}T
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Panel 3: Results & Persistence */}
        <Card style={{ gridColumn: 'span 1' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px', color: 'var(--accent-color)' }}>
            Output Parameters
          </h2>

          {!isFormValid && (
            <div style={{ padding: '20px', backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid var(--error-color)', borderRadius: '8px', color: 'var(--error-color)', fontSize: '14px', fontStyle: 'italic' }}>
              🔧 Please enter valid dimensions above to compute machine outputs.
            </div>
          )}

          {isFormValid && results && (
            <div>
              {/* If Gear selected, show canvas visualization first */}
              {moduleType === 'gear' && results && results.pitch_diameter !== undefined && (
                <GearCanvas
                  toothCount={parseInt(toothCount, 10)}
                  module={parseFloat(module)}
                  pitchDiameter={results.pitch_diameter}
                  outsideDiameter={parseFloat(outsideDiameter)}
                  gearType={gearType}
                  helixAngle={gearType === 'helical' ? parseFloat(helixAngle) : 0}
                />
              )}

              {/* Outputs list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                {moduleType === 'gear' && results && results.pitch_diameter !== undefined && (
                  <>
                    {renderOutputRow(t('pitchDiameter'), `${results.pitch_diameter} mm`, true)}
                    {renderOutputRow(t('diametralPitch'), results.diametral_pitch)}
                    {renderOutputRow(t('circularPitch'), `${results.circular_pitch} mm`)}
                    {renderOutputRow(t('basePitch'), `${results.base_pitch} mm`)}
                    {renderOutputRow(t('addendum'), `${results.addendum} mm`)}
                    {renderOutputRow(t('dedendum'), `${results.dedendum} mm`)}
                    {renderOutputRow(t('centerDistance'), `${results.center_distance} mm`)}
                    {renderOutputRow(t('gearRatio'), results.gear_ratio)}
                  </>
                )}

                {moduleType === 'cnc' && results && results.rpm !== undefined && (
                  <>
                    {renderOutputRow(t('rpm'), `${results.rpm} RPM`, true)}
                    {renderOutputRow(t('feedRate'), `${results.feed_rate} ${cncUnit === 'metric' ? 'mm/min' : 'IPM'}`, true)}
                    {renderOutputRow(t('feedPerTooth'), `${results.feed_per_tooth} ${cncUnit === 'metric' ? 'mm/tooth' : 'inch/tooth'}`)}
                    {renderOutputRow(t('mrr'), `${results.material_removal_rate} ${cncUnit === 'metric' ? 'mm³/min' : 'inch³/min'}`)}
                    {renderOutputRow(t('sfm'), `${results.sfm} SFM`)}
                  </>
                )}

                {moduleType === 'grinding' && results && results.cycle_time !== undefined && (
                  <>
                    {renderOutputRow(t('cycleTime'), `${results.cycle_time} seconds`, true)}
                    {results.setup_warnings && (
                      <div style={{ marginTop: '16px', border: '1px solid var(--warning-color)', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--warning-transparent)', fontSize: '13px' }}>
                        <strong style={{ color: 'var(--warning-color)', display: 'block', marginBottom: '6px' }}>⚠ {t('setupWarnings')}</strong>
                        {results.setup_warnings.split(' | ').map((w: string, i: number) => (
                          <div key={i} style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>• {w}</div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {moduleType === 'laser' && results && results.recommended_power_min !== undefined && (
                  <>
                    {renderOutputRow(t('recPowerRange'), `${results.recommended_power_min} - ${results.recommended_power_max} kW`, true)}
                    {renderOutputRow(t('recSpeedRange'), `${results.cutting_speed_min} - ${results.cutting_speed_max} mm/min`, true)}
                  </>
                )}

                {moduleType === 'change_gear' && results && results.simple !== undefined && (
                  <>
                    {renderOutputRow(t('targetRatio'), results.target_ratio, true)}

                    {/* Simple Train Table */}
                    <div style={{ marginTop: '16px' }}>
                      <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--accent-color)', marginBottom: '8px' }}>
                        ⚙️ {t('simpleTrain')}
                      </h3>

                      {/* Diagram */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '16px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '16px', overflowX: 'auto' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '85px' }}>
                          <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', backgroundColor: 'rgba(0, 240, 255, 0.05)', color: 'var(--accent-color)', boxShadow: '0 0 8px rgba(0, 240, 255, 0.2)' }}>
                            {results.simple[0]?.driver}T
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>Spindle (Driver)</span>
                        </div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '18px', fontWeight: 'bold' }}>➔</span>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '85px' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px dashed rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'normal', fontSize: '12px', color: 'var(--text-secondary)' }}>
                            Any
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>Idler Gear</span>
                        </div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '18px', fontWeight: 'bold' }}>➔</span>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '85px' }}>
                          <div style={{ width: '56px', height: '56px', borderRadius: '50%', border: '2px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', backgroundColor: 'rgba(168, 85, 247, 0.05)', color: '#c084fc', boxShadow: '0 0 8px rgba(168, 85, 247, 0.2)' }}>
                            {results.simple[0]?.driven}T
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>Leadscrew (Driven)</span>
                        </div>
                      </div>

                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)' }}>{t('driverGear')} (A)</th>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)' }}>{t('drivenGear')} (B)</th>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)' }}>Ratio</th>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)', textAlign: 'right' }}>{t('error')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.simple.map((row: any, idx: number) => (
                            <tr key={idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.02)', backgroundColor: idx === 0 ? 'rgba(0, 240, 255, 0.03)' : 'transparent' }}>
                              <td style={{ padding: '8px 4px', fontWeight: 'bold' }}>{row.driver}</td>
                              <td style={{ padding: '8px 4px', fontWeight: 'bold' }}>{row.driven}</td>
                              <td style={{ padding: '8px 4px', fontFamily: 'monospace' }}>{row.ratio}</td>
                              <td style={{ padding: '8px 4px', textAlign: 'right', color: row.error === 0 ? '#10B981' : 'var(--text-primary)', fontWeight: row.error === 0 ? 'bold' : 'normal' }}>
                                {row.error === 0 ? t('exactMatch') : `${row.error}%`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Compound Train Table */}
                    <div style={{ marginTop: '20px' }}>
                      <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--accent-color)', marginBottom: '8px' }}>
                        ⚙️ {t('compoundTrain')}
                      </h3>

                      {/* Diagram */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '16px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '16px', overflowX: 'auto' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '70px' }}>
                          <div style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px', backgroundColor: 'rgba(0, 240, 255, 0.05)', color: 'var(--accent-color)', boxShadow: '0 0 8px rgba(0, 240, 255, 0.2)' }}>
                            {results.compound[0]?.driver1}T
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>Driver A</span>
                        </div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>➔</span>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '70px' }}>
                          <div style={{ width: '50px', height: '50px', borderRadius: '50%', border: '2px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px', backgroundColor: 'rgba(168, 85, 247, 0.05)', color: '#c084fc' }}>
                            {results.compound[0]?.driven1}T
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>Driven B</span>
                        </div>
                        <span style={{ color: 'var(--accent-color)', fontSize: '14px', fontWeight: 'bold' }}>+</span>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '70px' }}>
                          <div style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px', backgroundColor: 'rgba(0, 240, 255, 0.05)', color: 'var(--accent-color)' }}>
                            {results.compound[0]?.driver2}T
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>Driver C</span>
                        </div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>➔</span>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '70px' }}>
                          <div style={{ width: '56px', height: '56px', borderRadius: '50%', border: '2px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px', backgroundColor: 'rgba(168, 85, 247, 0.05)', color: '#c084fc', boxShadow: '0 0 8px rgba(168, 85, 247, 0.2)' }}>
                            {results.compound[0]?.driven2}T
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>Driven D</span>
                        </div>
                      </div>

                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)' }}>A / B</th>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)' }}>C / D</th>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)' }}>Ratio</th>
                            <th style={{ padding: '6px 4px', color: 'var(--text-secondary)', textAlign: 'right' }}>{t('error')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.compound.map((row: any, idx: number) => (
                            <tr key={idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.02)', backgroundColor: idx === 0 ? 'rgba(0, 240, 255, 0.03)' : 'transparent' }}>
                              <td style={{ padding: '8px 4px', fontWeight: 'bold' }}>{row.driver1} / {row.driven1}</td>
                              <td style={{ padding: '8px 4px', fontWeight: 'bold' }}>{row.driver2} / {row.driven2}</td>
                              <td style={{ padding: '8px 4px', fontFamily: 'monospace' }}>{row.ratio}</td>
                              <td style={{ padding: '8px 4px', textAlign: 'right', color: row.error === 0 ? '#10B981' : 'var(--text-primary)', fontWeight: row.error === 0 ? 'bold' : 'normal' }}>
                                {row.error === 0 ? t('exactMatch') : `${row.error}%`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              {/* Action save button */}
              <Button
                title={t('saveJob')}
                onClick={handleSaveJob}
                loading={saving}
                style={{ width: '100%', marginTop: '24px' }}
              />
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

const renderOutputRow = (label: string, value: string | number, highlight: boolean = false) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      padding: '10px 0',
      borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
      backgroundColor: highlight ? 'rgba(0, 240, 255, 0.03)' : 'transparent',
      borderRadius: highlight ? '6px' : '0',
      paddingLeft: highlight ? '8px' : '0',
      paddingRight: highlight ? '8px' : '0',
    }}
  >
    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{label}</span>
    <span style={{ fontSize: '15px', fontWeight: 'bold', color: highlight ? 'var(--accent-color)' : 'var(--text-primary)' }}>
      {value}
    </span>
  </div>
);
