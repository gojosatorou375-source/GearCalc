import type { GearInputs, GearResults, CNCInputs, CNCResults, GrindingInputs, GrindingResults, LaserInputs, LaserResults, ChangeGearInputs, ChangeGearResults } from '../store/useJobStore';

/**
 * GEAR FORMULAS
 */
export function calculateGear(inputs: GearInputs): GearResults {
  const { gear_type, tooth_count, outside_diameter, module, pressure_angle, helix_angle } = inputs;
  
  const z = tooth_count;
  const m = module;
  const alphaRad = (pressure_angle * Math.PI) / 180;
  const betaRad = helix_angle ? (helix_angle * Math.PI) / 180 : 0;

  let pitchDiameter = 0;
  
  if (gear_type === 'helical' && helix_angle && helix_angle > 0) {
    pitchDiameter = (m * z) / Math.cos(betaRad);
  } else {
    pitchDiameter = m * z;
  }

  const diametralPitch = 25.4 / m;
  const circularPitch = Math.PI * m;
  const basePitch = circularPitch * Math.cos(alphaRad);
  const addendum = m;
  const dedendum = 1.25 * m;
  const centerDistance = (m * (z + z)) / 2;
  const gearRatio = 1.0;

  return {
    pitch_diameter: Math.round(pitchDiameter * 1000) / 1000,
    diametral_pitch: Math.round(diametralPitch * 1000) / 1000,
    circular_pitch: Math.round(circularPitch * 1000) / 1000,
    base_pitch: Math.round(basePitch * 1000) / 1000,
    addendum: Math.round(addendum * 1000) / 1000,
    dedendum: Math.round(dedendum * 1000) / 1000,
    center_distance: Math.round(centerDistance * 1000) / 1000,
    gear_ratio: gearRatio,
  };
}

/**
 * CNC FEEDS & SPEEDS FORMULAS
 */
export function calculateCNC(inputs: CNCInputs): CNCResults {
  const { tool_diameter, cutting_speed, chip_load, num_teeth, depth_of_cut, width_of_cut, unit_system } = inputs;
  
  const d = tool_diameter;
  const vc = cutting_speed;
  const fz = chip_load;
  const z = num_teeth;
  const ap = depth_of_cut ?? 0;
  const ae = width_of_cut ?? 0;

  let rpm = 0;
  let feedRate = 0;
  let feedPerTooth = fz;
  let mrr = 0;
  let sfm = 0;

  if (unit_system === 'metric') {
    rpm = (vc * 1000) / (Math.PI * d);
    feedRate = rpm * fz * z;
    sfm = vc * 3.28084;
    mrr = ap * ae * feedRate;
  } else {
    rpm = (vc * 3.82) / d;
    feedRate = rpm * fz * z;
    sfm = vc;
    mrr = ap * ae * feedRate;
  }

  return {
    rpm: Math.round(rpm * 10) / 10,
    feed_rate: Math.round(feedRate * 100) / 100,
    feed_per_tooth: Math.round(feedPerTooth * 10000) / 10000,
    material_removal_rate: Math.round(mrr * 100) / 100,
    sfm: Math.round(sfm * 10) / 10,
  };
}

/**
 * GRINDING PROCESS FORMULAS
 */
export function calculateGrinding(inputs: GrindingInputs): GrindingResults {
  const { wheel_diameter, wheel_speed, work_speed, axial_feed, infeed_speed, process_mode } = inputs;
  
  const vw = work_speed; 
  const vf = infeed_speed ?? 1.5;

  let multiplier = 1.0;
  if (process_mode === 'generating grinding') multiplier = 1.8;
  else if (process_mode === 'threaded-wheel grinding') multiplier = 1.3;

  const length = 120; 
  let cycleTime = (length / vw) * 60; 
  
  if (vf > 0) {
    cycleTime += (0.5 / vf) * 60;
  }
  
  cycleTime = cycleTime * multiplier;

  const warnings: string[] = [];
  
  if (wheel_speed > 45) {
    warnings.push('High wheel speed! Verify that the grinding wheel is rated for >45 m/s.');
  } else if (wheel_speed < 15) {
    warnings.push('Low wheel speed. May result in poor surface finish or wheel loading.');
  }

  const speedRatio = (wheel_speed * 1000 * 60) / vw;
  if (speedRatio > 15000) {
    warnings.push('Thermal burn risk! Low workpiece speed relative to grinding wheel speed.');
  }

  if (process_mode === 'generating grinding' && wheel_diameter < 150) {
    warnings.push('Small wheel diameter may limit indexing accuracy in generating grinding.');
  }

  return {
    cycle_time: Math.round(cycleTime * 10) / 10,
    setup_warnings: warnings.length > 0 ? warnings.join(' | ') : undefined,
  };
}

/**
 * LASER CUTTING GUIDANCE FORMULAS
 */
export function calculateLaser(inputs: LaserInputs): LaserResults {
  const { material_type, thickness_mm, laser_power_kw, quality_level, assist_gas } = inputs;
  
  let basePower = 3.0;
  let baseSpeed = 1500;

  const mat = material_type.toLowerCase();
  const t = thickness_mm;

  if (mat.includes('mild')) {
    if (t <= 2) { basePower = 1.5; baseSpeed = 4000; }
    else if (t <= 6) { basePower = 3.0; baseSpeed = 1800; }
    else if (t <= 12) { basePower = 5.0; baseSpeed = 800; }
    else { basePower = 6.0; baseSpeed = 500; }
  } else if (mat.includes('stain') || mat.includes('steel')) {
    if (t <= 2) { basePower = 2.0; baseSpeed = 5000; }
    else if (t <= 6) { basePower = 4.0; baseSpeed = 1500; }
    else { basePower = 6.0; baseSpeed = 600; }
  } else if (mat.includes('alum')) {
    if (t <= 2) { basePower = 2.0; baseSpeed = 6000; }
    else if (t <= 6) { basePower = 4.0; baseSpeed = 1200; }
    else { basePower = 6.0; baseSpeed = 500; }
  } else {
    basePower = 0.5 * t + 1.0;
    baseSpeed = Math.max(200, 3000 / t);
  }

  let speedMultiplier = 1.0;
  if (quality_level === 'rough') {
    speedMultiplier = 1.25;
  } else if (quality_level === 'fine') {
    speedMultiplier = 0.8;
  }

  let powerMultiplier = 1.0;
  if (assist_gas === 'nitrogen') {
    powerMultiplier = 1.15;
    speedMultiplier *= 1.1;
  } else if (assist_gas === 'air') {
    powerMultiplier = 0.9;
    speedMultiplier *= 0.85;
  }

  const recPowerMin = basePower * 0.85 * powerMultiplier;
  const recPowerMax = basePower * 1.15 * powerMultiplier;
  
  const cuttingSpeedMin = baseSpeed * 0.85 * speedMultiplier;
  const cuttingSpeedMax = baseSpeed * 1.15 * speedMultiplier;

  return {
    recommended_power_min: Math.round(Math.max(0.5, recPowerMin) * 10) / 10,
    recommended_power_max: Math.round(Math.min(laser_power_kw, recPowerMax) * 10) / 10,
    cutting_speed_min: Math.round(cuttingSpeedMin),
    cutting_speed_max: Math.round(cuttingSpeedMax),
  };
}

/**
 * CHANGE GEAR CALCULATION ENGINE
 */
export const STANDARD_CHANGE_GEARS = [20, 24, 25, 28, 30, 32, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 127];

export interface ChangeGearMatch {
  driver: number;
  driven: number;
  ratio: number;
  error: number;
}

export interface ChangeGearCompoundMatch {
  driver1: number;
  driven1: number;
  driver2: number;
  driven2: number;
  ratio: number;
  error: number;
}

export function calculateChangeGears(inputs: ChangeGearInputs): {
  target_ratio: number;
  simple: ChangeGearMatch[];
  compound: ChangeGearCompoundMatch[];
} {
  const { calc_type, job_value, leadscrew_value } = inputs;
  
  let targetRatio = 1.0;
  if (calc_type === 'lathe_metric') {
    targetRatio = job_value / leadscrew_value;
  } else if (calc_type === 'lathe_imperial') {
    targetRatio = leadscrew_value / job_value;
  } else if (calc_type === 'hobbing') {
    targetRatio = leadscrew_value / job_value;
  }

  // Simple matches (A/B)
  const simpleMatches: ChangeGearMatch[] = [];
  for (let i = 0; i < STANDARD_CHANGE_GEARS.length; i++) {
    for (let j = 0; j < STANDARD_CHANGE_GEARS.length; j++) {
      if (i === j) continue;
      const driver = STANDARD_CHANGE_GEARS[i];
      const driven = STANDARD_CHANGE_GEARS[j];
      const ratio = driver / driven;
      const error = (Math.abs(ratio - targetRatio) / targetRatio) * 100;
      simpleMatches.push({ driver, driven, ratio, error });
    }
  }
  simpleMatches.sort((a, b) => a.error - b.error);

  // Compound matches ((A/B) * (C/D))
  const compoundMatches: ChangeGearCompoundMatch[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < STANDARD_CHANGE_GEARS.length; i++) {
    for (let j = 0; j < STANDARD_CHANGE_GEARS.length; j++) {
      if (i === j) continue;
      for (let k = 0; k < STANDARD_CHANGE_GEARS.length; k++) {
        if (k === i || k === j) continue;
        for (let l = 0; l < STANDARD_CHANGE_GEARS.length; l++) {
          if (l === i || l === j || l === k) continue;

          const A = STANDARD_CHANGE_GEARS[i];
          const B = STANDARD_CHANGE_GEARS[j];
          const C = STANDARD_CHANGE_GEARS[k];
          const D = STANDARD_CHANGE_GEARS[l];

          const ratio = (A / B) * (C / D);
          const error = (Math.abs(ratio - targetRatio) / targetRatio) * 100;

          // Deduplicate equivalent layouts
          const d1 = Math.min(A, C);
          const d2 = Math.max(A, C);
          const v1 = Math.min(B, D);
          const v2 = Math.max(B, D);
          const key = `${d1},${d2}-${v1},${v2}`;

          if (seen.has(key)) continue;
          seen.add(key);

          compoundMatches.push({
            driver1: A,
            driven1: B,
            driver2: C,
            driven2: D,
            ratio,
            error
          });
        }
      }
    }
  }
  compoundMatches.sort((a, b) => a.error - b.error);

  return {
    target_ratio: Math.round(targetRatio * 100000) / 100000,
    simple: simpleMatches.slice(0, 3).map(m => ({
      ...m,
      ratio: Math.round(m.ratio * 100000) / 100000,
      error: Math.round(m.error * 10000) / 10000
    })),
    compound: compoundMatches.slice(0, 3).map(m => ({
      ...m,
      ratio: Math.round(m.ratio * 100000) / 100000,
      error: Math.round(m.error * 10000) / 10000
    }))
  };
}
