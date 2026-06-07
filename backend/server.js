import express from 'express';
import cors from 'cors';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Open database connection
let db;
async function initDb() {
  db = await open({
    filename: path.join(__dirname, 'database.db'),
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.run('PRAGMA foreign_keys = ON');

  // Initialize schemas
  // 1. jobs metadata
  await db.run(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_number TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      operator_name TEXT NOT NULL,
      machine_type TEXT,
      job_type TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 2. gear inputs
  await db.run(`
    CREATE TABLE IF NOT EXISTS gear_inputs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      gear_type TEXT NOT NULL,
      tooth_count INTEGER NOT NULL,
      outside_diameter REAL NOT NULL,
      module REAL NOT NULL,
      pressure_angle REAL NOT NULL,
      helix_angle REAL,
      face_width REAL,
      material TEXT,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 3. gear results
  await db.run(`
    CREATE TABLE IF NOT EXISTS gear_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      pitch_diameter REAL NOT NULL,
      diametral_pitch REAL NOT NULL,
      circular_pitch REAL NOT NULL,
      base_pitch REAL NOT NULL,
      addendum REAL NOT NULL,
      dedendum REAL NOT NULL,
      center_distance REAL,
      gear_ratio REAL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 4. cnc inputs
  await db.run(`
    CREATE TABLE IF NOT EXISTS cnc_inputs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      tool_diameter REAL NOT NULL,
      cutting_speed REAL NOT NULL,
      chip_load REAL NOT NULL,
      num_teeth INTEGER NOT NULL,
      depth_of_cut REAL,
      width_of_cut REAL,
      unit_system TEXT NOT NULL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 5. cnc results
  await db.run(`
    CREATE TABLE IF NOT EXISTS cnc_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      rpm REAL NOT NULL,
      feed_rate REAL NOT NULL,
      feed_per_tooth REAL NOT NULL,
      material_removal_rate REAL,
      sfm REAL NOT NULL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 6. grinding inputs
  await db.run(`
    CREATE TABLE IF NOT EXISTS grinding_inputs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      wheel_diameter REAL NOT NULL,
      wheel_speed REAL NOT NULL,
      work_speed REAL NOT NULL,
      axial_feed REAL,
      infeed_speed REAL,
      process_mode TEXT NOT NULL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 7. grinding results
  await db.run(`
    CREATE TABLE IF NOT EXISTS grinding_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      cycle_time REAL NOT NULL,
      setup_warnings TEXT,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 8. laser inputs
  await db.run(`
    CREATE TABLE IF NOT EXISTS laser_inputs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      material_type TEXT NOT NULL,
      thickness_mm REAL NOT NULL,
      laser_power_kw REAL NOT NULL,
      quality_level TEXT,
      assist_gas TEXT,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 9. laser results
  await db.run(`
    CREATE TABLE IF NOT EXISTS laser_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      recommended_power_min REAL NOT NULL,
      recommended_power_max REAL NOT NULL,
      cutting_speed_min REAL NOT NULL,
      cutting_speed_max REAL NOT NULL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 10. change gear inputs
  await db.run(`
    CREATE TABLE IF NOT EXISTS change_gear_inputs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      calc_type TEXT NOT NULL,
      job_value REAL NOT NULL,
      leadscrew_value REAL NOT NULL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  // 11. change gear results
  await db.run(`
    CREATE TABLE IF NOT EXISTS change_gear_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER UNIQUE,
      ratio REAL NOT NULL,
      simple_driver INTEGER,
      simple_driven INTEGER,
      simple_error REAL,
      compound_driver1 INTEGER,
      compound_driven1 INTEGER,
      compound_driver2 INTEGER,
      compound_driven2 INTEGER,
      compound_error REAL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  console.log('Database initialized successfully.');
}

// REST ENDPOINTS

// 1. Get all jobs short summary
app.get('/api/jobs', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM jobs ORDER BY datetime(created_at) DESC');
    res.json(list);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Database error fetching jobs list.' });
  }
});

// 2. Get full job details by ID
app.get('/api/jobs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const job = await db.get('SELECT * FROM jobs WHERE id = ?', [id]);
    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    if (job.job_type === 'gear') {
      job.gear_inputs = await db.get('SELECT * FROM gear_inputs WHERE job_id = ?', [id]);
      job.gear_results = await db.get('SELECT * FROM gear_results WHERE job_id = ?', [id]);
    } else if (job.job_type === 'cnc') {
      job.cnc_inputs = await db.get('SELECT * FROM cnc_inputs WHERE job_id = ?', [id]);
      job.cnc_results = await db.get('SELECT * FROM cnc_results WHERE job_id = ?', [id]);
    } else if (job.job_type === 'grinding') {
      job.grinding_inputs = await db.get('SELECT * FROM grinding_inputs WHERE job_id = ?', [id]);
      job.grinding_results = await db.get('SELECT * FROM grinding_results WHERE job_id = ?', [id]);
    } else if (job.job_type === 'laser') {
      job.laser_inputs = await db.get('SELECT * FROM laser_inputs WHERE job_id = ?', [id]);
      job.laser_results = await db.get('SELECT * FROM laser_results WHERE job_id = ?', [id]);
    } else if (job.job_type === 'change_gear') {
      job.change_gear_inputs = await db.get('SELECT * FROM change_gear_inputs WHERE job_id = ?', [id]);
      job.change_gear_results = await db.get('SELECT * FROM change_gear_results WHERE job_id = ?', [id]);
    }

    res.json(job);
  } catch (error) {
    console.error(`Error fetching job details for ID ${id}:`, error);
    res.status(500).json({ error: 'Database error fetching job details.' });
  }
});

// 3. Save new job with nested inputs & results
app.post('/api/jobs', async (req, res) => {
  const job = req.body;

  if (!job.job_number || !job.customer_name || !job.operator_name || !job.job_type) {
    return res.status(400).json({ error: 'Required fields missing: job_number, customer_name, operator_name, job_type' });
  }

  try {
    // Perform operations in a transaction
    await db.run('BEGIN TRANSACTION');

    const jobResult = await db.run(
      `INSERT INTO jobs (job_number, customer_name, operator_name, machine_type, job_type, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'), datetime('now', 'localtime'))`,
      [job.job_number, job.customer_name, job.operator_name, job.machine_type || '', job.job_type]
    );
    const jobId = jobResult.lastID;

    if (job.job_type === 'gear' && job.gear_inputs && job.gear_results) {
      const gi = job.gear_inputs;
      const gr = job.gear_results;
      
      await db.run(
        `INSERT INTO gear_inputs (job_id, gear_type, tooth_count, outside_diameter, module, pressure_angle, helix_angle, face_width, material)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [jobId, gi.gear_type, gi.tooth_count, gi.outside_diameter, gi.module, gi.pressure_angle, gi.helix_angle ?? null, gi.face_width ?? null, gi.material ?? '']
      );

      await db.run(
        `INSERT INTO gear_results (job_id, pitch_diameter, diametral_pitch, circular_pitch, base_pitch, addendum, dedendum, center_distance, gear_ratio)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [jobId, gr.pitch_diameter, gr.diametral_pitch, gr.circular_pitch, gr.base_pitch, gr.addendum, gr.dedendum, gr.center_distance ?? null, gr.gear_ratio ?? null]
      );
    } else if (job.job_type === 'cnc' && job.cnc_inputs && job.cnc_results) {
      const ci = job.cnc_inputs;
      const cr = job.cnc_results;

      await db.run(
        `INSERT INTO cnc_inputs (job_id, tool_diameter, cutting_speed, chip_load, num_teeth, depth_of_cut, width_of_cut, unit_system)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [jobId, ci.tool_diameter, ci.cutting_speed, ci.chip_load, ci.num_teeth, ci.depth_of_cut ?? null, ci.width_of_cut ?? null, ci.unit_system]
      );

      await db.run(
        `INSERT INTO cnc_results (job_id, rpm, feed_rate, feed_per_tooth, material_removal_rate, sfm)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [jobId, cr.rpm, cr.feed_rate, cr.feed_per_tooth, cr.material_removal_rate ?? null, cr.sfm]
      );
    } else if (job.job_type === 'grinding' && job.grinding_inputs && job.grinding_results) {
      const gri = job.grinding_inputs;
      const grr = job.grinding_results;

      await db.run(
        `INSERT INTO grinding_inputs (job_id, wheel_diameter, wheel_speed, work_speed, axial_feed, infeed_speed, process_mode)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [jobId, gri.wheel_diameter, gri.wheel_speed, gri.work_speed, gri.axial_feed ?? null, gri.infeed_speed ?? null, gri.process_mode]
      );

      await db.run(
        `INSERT INTO grinding_results (job_id, cycle_time, setup_warnings)
         VALUES (?, ?, ?)`,
        [jobId, grr.cycle_time, grr.setup_warnings ?? null]
      );
    } else if (job.job_type === 'laser' && job.laser_inputs && job.laser_results) {
      const li = job.laser_inputs;
      const lr = job.laser_results;

      await db.run(
        `INSERT INTO laser_inputs (job_id, material_type, thickness_mm, laser_power_kw, quality_level, assist_gas)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [jobId, li.material_type, li.thickness_mm, li.laser_power_kw, li.quality_level ?? '', li.assist_gas ?? '']
      );

      await db.run(
        `INSERT INTO laser_results (job_id, recommended_power_min, recommended_power_max, cutting_speed_min, cutting_speed_max)
         VALUES (?, ?, ?, ?, ?)`,
        [jobId, lr.recommended_power_min, lr.recommended_power_max, lr.cutting_speed_min, lr.cutting_speed_max]
      );
    } else if (job.job_type === 'change_gear' && job.change_gear_inputs && job.change_gear_results) {
      const cgi = job.change_gear_inputs;
      const cgr = job.change_gear_results;

      await db.run(
        `INSERT INTO change_gear_inputs (job_id, calc_type, job_value, leadscrew_value)
         VALUES (?, ?, ?, ?)`,
        [jobId, cgi.calc_type, cgi.job_value, cgi.leadscrew_value]
      );

      await db.run(
        `INSERT INTO change_gear_results (job_id, ratio, simple_driver, simple_driven, simple_error, compound_driver1, compound_driven1, compound_driver2, compound_driven2, compound_error)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [jobId, cgr.ratio, cgr.simple_driver ?? null, cgr.simple_driven ?? null, cgr.simple_error ?? null, cgr.compound_driver1 ?? null, cgr.compound_driven1 ?? null, cgr.compound_driver2 ?? null, cgr.compound_driven2 ?? null, cgr.compound_error ?? null]
      );
    }

    await db.run('COMMIT');
    res.status(201).json({ id: jobId, message: 'Job saved successfully.' });
  } catch (error) {
    await db.run('ROLLBACK');
    console.error('Error saving job:', error);
    res.status(500).json({ error: 'Database error saving job details.' });
  }
});

// 4. Delete job
app.delete('/api/jobs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.run('DELETE FROM jobs WHERE id = ?', [id]);
    res.json({ message: 'Job deleted successfully.' });
  } catch (error) {
    console.error(`Error deleting job ${id}:`, error);
    res.status(500).json({ error: 'Database error deleting job.' });
  }
});

// Start server
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize SQLite Database:', err);
});
