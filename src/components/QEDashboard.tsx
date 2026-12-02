import React from 'react';
import { RegionalPerformanceData, Regional } from '../types';
import QePotretSection from './QePotretSection';
import StatusBastSection from './StatusBastSection';

interface QEDashboardProps {
  data: RegionalPerformanceData;
  allRegionsData: { [key: string]: RegionalPerformanceData };
  activeRegional: Regional;
  activeSubTab?: 'main' | 'detail';
  setActiveSubTab?: (tab: 'main' | 'detail') => void;
}

export default function QEDashboard({
  activeSubTab = 'main',
}: QEDashboardProps) {
  return (
    <div className="space-y-6" id="qe-dashboard">
      {activeSubTab === 'main' ? (
        <QePotretSection />
      ) : (
        <StatusBastSection />
      )}
    </div>
  );
}
