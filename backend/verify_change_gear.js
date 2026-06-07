// Standalone verification script for the Change Gear Calculator formulas and search logic
import assert from 'assert';

const STANDARD_CHANGE_GEARS = [20, 24, 25, 28, 30, 32, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 127];

function calculateChangeGears(inputs) {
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
  const simpleMatches = [];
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
  const compoundMatches = [];
  const seen = new Set();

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

console.log('--- Running Change Gear Calculator Tests ---');

// Test 1: Lathe Metric Thread Cutting
// Cutting a 1.5mm pitch thread on a lathe with a 3.0mm pitch leadscrew.
// Target ratio = 1.5 / 3.0 = 0.5.
// Expected simple gear: 40 driver, 80 driven (40/80 = 0.5, 0% error)
const metricTest = calculateChangeGears({
  calc_type: 'lathe_metric',
  job_value: 1.5,
  leadscrew_value: 3.0
});

console.log('Metric Test Target Ratio:', metricTest.target_ratio);
console.log('Metric Test Best Simple match:', metricTest.simple[0]);
console.log('Metric Test Best Compound match:', metricTest.compound[0]);

assert.strictEqual(metricTest.target_ratio, 0.5);
assert.strictEqual(metricTest.simple[0].ratio, 0.5);
assert.strictEqual(metricTest.simple[0].error, 0);

console.log('✔ Metric Thread Cutting test passed!');

// Test 2: Gear Hobbing Setup
// Machine constant = 24, teeth to cut = 37.
// Target ratio = 24 / 37 ≈ 0.648648.
const hobbingTest = calculateChangeGears({
  calc_type: 'hobbing',
  job_value: 37,
  leadscrew_value: 24
});

console.log('Hobbing Test Target Ratio:', hobbingTest.target_ratio);
console.log('Hobbing Test Best Simple Match:', hobbingTest.simple[0]);
console.log('Hobbing Test Best Compound Match:', hobbingTest.compound[0]);

// Simple match target = 24/37. But 37 is prime and NOT in standard set.
// Standard change gears don't have 37. So simple error will be high.
// But compound train can be exact if it doesn't need 37, or it can approximate it closely.
// Wait! Let's check the compound ratio error.
assert.ok(hobbingTest.compound[0].error < 0.1, 'Compound train error should be extremely small');

console.log('✔ Gear Hobbing test passed!');
console.log('--- All Change Gear Calculator Verification Tests Passed! ---');
