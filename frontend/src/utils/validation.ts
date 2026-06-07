import type { TxKey } from '../i18n/en';

export interface ValidationErrorMap {
  [key: string]: TxKey | undefined;
}

export function validateGear(
  gearType: 'spur' | 'helical' | 'bevel',
  toothCountStr: string,
  outsideDiameterStr: string,
  moduleStr: string,
  pressureAngleStr: string,
  helixAngleStr: string
): ValidationErrorMap {
  const errors: ValidationErrorMap = {};

  const z = parseInt(toothCountStr, 10);
  if (isNaN(z) || z < 6 || z > 500) {
    errors.tooth_count = 'errToothCount';
  }

  const doVal = parseFloat(outsideDiameterStr);
  if (isNaN(doVal) || doVal <= 0) {
    errors.outside_diameter = 'errOutsideDiameter';
  }

  const m = parseFloat(moduleStr);
  if (isNaN(m) || m <= 0) {
    errors.module = 'errModule';
  }

  const alpha = parseFloat(pressureAngleStr);
  if (isNaN(alpha) || alpha < 14.5 || alpha > 30) {
    errors.pressure_angle = 'errPressureAngle';
  }

  if (gearType === 'helical') {
    const beta = parseFloat(helixAngleStr);
    if (isNaN(beta) || beta < 0 || beta > 45) {
      errors.helix_angle = 'errHelixAngle';
    }
  }

  return errors;
}

export function validateCNC(
  toolDiameterStr: string,
  cuttingSpeedStr: string,
  chipLoadStr: string,
  numTeethStr: string
): ValidationErrorMap {
  const errors: ValidationErrorMap = {};

  const d = parseFloat(toolDiameterStr);
  if (isNaN(d) || d <= 0) {
    errors.tool_diameter = 'errToolDiameter';
  }

  const vc = parseFloat(cuttingSpeedStr);
  if (isNaN(vc) || vc <= 0) {
    errors.cutting_speed = 'errCuttingSpeed';
  }

  const fz = parseFloat(chipLoadStr);
  if (isNaN(fz) || fz <= 0) {
    errors.chip_load = 'errChipLoad';
  }

  const z = parseInt(numTeethStr, 10);
  if (isNaN(z) || z < 1) {
    errors.num_teeth = 'errNumTeeth';
  }

  return errors;
}

export function validateGrinding(
  wheelDiameterStr: string,
  wheelSpeedStr: string,
  workSpeedStr: string
): ValidationErrorMap {
  const errors: ValidationErrorMap = {};

  const wd = parseFloat(wheelDiameterStr);
  if (isNaN(wd) || wd <= 0) {
    errors.wheel_diameter = 'errToolDiameter';
  }

  const ws = parseFloat(wheelSpeedStr);
  if (isNaN(ws) || ws <= 0) {
    errors.wheel_speed = 'errToolDiameter';
  }

  const wks = parseFloat(workSpeedStr);
  if (isNaN(wks) || wks <= 0) {
    errors.work_speed = 'errToolDiameter';
  }

  return errors;
}

export function validateLaser(
  thicknessStr: string,
  laserPowerStr: string
): ValidationErrorMap {
  const errors: ValidationErrorMap = {};

  const t = parseFloat(thicknessStr);
  if (isNaN(t) || t <= 0) {
    errors.thickness = 'errToolDiameter';
  }

  const lp = parseFloat(laserPowerStr);
  if (isNaN(lp) || lp <= 0) {
    errors.laser_power = 'errToolDiameter';
  }

  return errors;
}

export function validateChangeGear(
  jobValueStr: string,
  leadscrewValueStr: string
): ValidationErrorMap {
  const errors: ValidationErrorMap = {};

  const jv = parseFloat(jobValueStr);
  if (isNaN(jv) || jv <= 0) {
    errors.job_value = 'errJobValue';
  }

  const lv = parseFloat(leadscrewValueStr);
  if (isNaN(lv) || lv <= 0) {
    errors.leadscrew_value = 'errLeadscrewValue';
  }

  return errors;
}
