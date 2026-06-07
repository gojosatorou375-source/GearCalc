import { create } from 'zustand';

export interface Job {
  id?: number;
  job_number: string;
  customer_name: string;
  operator_name: string;
  machine_type?: string;
  job_type: 'gear' | 'cnc' | 'grinding' | 'laser' | 'change_gear';
  created_at?: string;
  updated_at?: string;

  gear_inputs?: GearInputs;
  gear_results?: GearResults;
  cnc_inputs?: CNCInputs;
  cnc_results?: CNCResults;
  grinding_inputs?: GrindingInputs;
  grinding_results?: GrindingResults;
  laser_inputs?: LaserInputs;
  laser_results?: LaserResults;
  change_gear_inputs?: ChangeGearInputs;
  change_gear_results?: ChangeGearResults;
}

export interface ChangeGearInputs {
  calc_type: 'lathe_metric' | 'lathe_imperial' | 'hobbing';
  job_value: number;
  leadscrew_value: number;
}

export interface ChangeGearResults {
  ratio: number;
  simple_driver?: number;
  simple_driven?: number;
  simple_error?: number;
  compound_driver1?: number;
  compound_driven1?: number;
  compound_driver2?: number;
  compound_driven2?: number;
  compound_error?: number;
}

export interface GearInputs {
  gear_type: 'spur' | 'helical' | 'bevel';
  tooth_count: number;
  outside_diameter: number;
  module: number;
  pressure_angle: number;
  helix_angle?: number;
  face_width?: number;
  material?: string;
}

export interface GearResults {
  pitch_diameter: number;
  diametral_pitch: number;
  circular_pitch: number;
  base_pitch: number;
  addendum: number;
  dedendum: number;
  center_distance?: number;
  gear_ratio?: number;
}

export interface CNCInputs {
  tool_diameter: number;
  cutting_speed: number;
  chip_load: number;
  num_teeth: number;
  depth_of_cut?: number;
  width_of_cut?: number;
  unit_system: 'metric' | 'imperial';
}

export interface CNCResults {
  rpm: number;
  feed_rate: number;
  feed_per_tooth: number;
  material_removal_rate: number;
  sfm: number;
}

export interface GrindingInputs {
  wheel_diameter: number;
  wheel_speed: number;
  work_speed: number;
  axial_feed?: number;
  infeed_speed?: number;
  process_mode: 'form grinding' | 'generating grinding' | 'threaded-wheel grinding';
}

export interface GrindingResults {
  cycle_time: number;
  setup_warnings?: string;
}

export interface LaserInputs {
  material_type: string;
  thickness_mm: number;
  laser_power_kw: number;
  quality_level?: string;
  assist_gas?: string;
}

export interface LaserResults {
  recommended_power_min: number;
  recommended_power_max: number;
  cutting_speed_min: number;
  cutting_speed_max: number;
}

const API_BASE = 'http://localhost:5000/api';

interface JobStore {
  language: 'en' | 'ta';
  activeTab: 'dashboard' | 'new-job' | 'saved-jobs' | 'job-detail';
  selectedJobId: number | null;
  jobs: Job[];
  activeJob: Job | null;
  loading: boolean;
  
  // Actions
  setLanguage: (lang: 'en' | 'ta') => void;
  setActiveTab: (tab: 'dashboard' | 'new-job' | 'saved-jobs' | 'job-detail') => void;
  setSelectedJobId: (id: number | null) => void;
  fetchJobs: () => Promise<void>;
  loadJobDetails: (id: number) => Promise<Job | null>;
  saveJob: (job: Job) => Promise<number>;
  deleteJob: (id: number) => Promise<void>;
  setActiveJob: (job: Job | null) => void;
}

export const useJobStore = create<JobStore>((set, get) => ({
  language: 'en',
  activeTab: 'dashboard',
  selectedJobId: null,
  jobs: [],
  activeJob: null,
  loading: false,

  setLanguage: (lang: 'en' | 'ta') => set({ language: lang }),
  
  setActiveTab: (tab: 'dashboard' | 'new-job' | 'saved-jobs' | 'job-detail') => set({ activeTab: tab }),
  
  setSelectedJobId: (id: number | null) => set({ selectedJobId: id }),

  fetchJobs: async () => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/jobs`);
      if (!response.ok) throw new Error('API server returned error');
      const jobs = await response.json();
      set({ jobs, loading: false });
    } catch (error) {
      console.error('Failed to fetch jobs from backend API:', error);
      set({ loading: false });
    }
  },

  loadJobDetails: async (id: number) => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/jobs/${id}`);
      if (!response.ok) throw new Error('API server returned error');
      const activeJob = await response.json();
      set({ activeJob, loading: false });
      return activeJob;
    } catch (error) {
      console.error(`Failed to load job details for id=${id}:`, error);
      set({ loading: false });
      return null;
    }
  },

  saveJob: async (job: Job) => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(job)
      });
      if (!response.ok) throw new Error('API server returned error saving job');
      const data = await response.json();
      const insertedId = data.id;
      
      // Reload jobs
      const reloadRes = await fetch(`${API_BASE}/jobs`);
      if (reloadRes.ok) {
        const jobs = await reloadRes.json();
        set({ jobs });
      }
      
      set({ loading: false });
      return insertedId;
    } catch (error) {
      console.error('Failed to save job to API:', error);
      set({ loading: false });
      throw error;
    }
  },

  deleteJob: async (id: number) => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/jobs/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('API server returned error deleting job');
      
      // Reload list
      const reloadRes = await fetch(`${API_BASE}/jobs`);
      if (reloadRes.ok) {
        const jobs = await reloadRes.json();
        set({ jobs });
      }
      
      if (get().activeJob?.id === id) {
        set({ activeJob: null });
      }
      set({ loading: false });
    } catch (error) {
      console.error(`Failed to delete job ID ${id}:`, error);
      set({ loading: false });
      throw error;
    }
  },

  setActiveJob: (job: Job | null) => set({ activeJob: job }),
}));
