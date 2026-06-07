import React from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './screens/Dashboard';
import { NewJobForm } from './screens/NewJobForm';
import { SavedJobsList } from './screens/SavedJobsList';
import { JobDetailView } from './screens/JobDetailView';
import { useJobStore } from './store/useJobStore';

export default function App() {
  const activeTab = useJobStore((state) => state.activeTab);

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'new-job':
        return <NewJobForm />;
      case 'saved-jobs':
        return <SavedJobsList />;
      case 'job-detail':
        return <JobDetailView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        {renderActiveScreen()}
      </main>
    </div>
  );
}
