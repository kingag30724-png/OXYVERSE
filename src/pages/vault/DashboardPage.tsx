import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { VaultTab } from '../../types';
import { useApp } from '../../store';
import { VaultLayout } from '../../components/layout/VaultLayout';
import { CockpitView } from './CockpitView';
import { LecturesView } from './LecturesView';
import { DppsView } from './DppsView';
import { RevisionView } from './RevisionView';
import { TestsView } from './TestsView';
import { PlannerView } from './PlannerView';
import { FlashCardsView } from './FlashCardsView';
import { MindMapsView } from './MindMapsView';
import { FocusLoungeView } from './FocusLoungeView';
import { LeaderboardView } from './LeaderboardView';
import { LibraryView } from './LibraryView';
import { CopilotView } from './CopilotView';
import { ProfileView } from './ProfileView';

const VALID_TABS: VaultTab[] = [
  'cockpit',
  'lectures',
  'dpps',
  'revision',
  'tests',
  'planner',
  'flashcards',
  'mindmaps',
  'focus',
  'leaderboard',
  'library',
  'copilot',
  'profile',
];

export const DashboardPage: React.FC = () => {
  const { currentUser } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const rawHash = location.hash.replace(/^#/, '').toLowerCase() as VaultTab;
  const activeTab: VaultTab = VALID_TABS.includes(rawHash) ? rawHash : 'cockpit';

  if (!currentUser) {
    return <Navigate to={`/login#${activeTab}`} replace />;
  }

  const handleSelectTab = (tab: VaultTab) => {
    navigate(`/dashboard#${tab}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchCbt = (testId: string) => {
    navigate(`/cbt/${testId}`);
  };

  return (
    <VaultLayout activeTab={activeTab} onSelectTab={handleSelectTab} onLaunchCbt={handleLaunchCbt}>
      {activeTab === 'cockpit' && (
        <CockpitView onSelectTab={handleSelectTab} onLaunchCbt={handleLaunchCbt} />
      )}
      {activeTab === 'lectures' && <LecturesView />}
      {activeTab === 'dpps' && <DppsView onSelectTab={handleSelectTab} />}
      {activeTab === 'revision' && <RevisionView onSelectTab={handleSelectTab} />}
      {activeTab === 'tests' && <TestsView onLaunchCbt={handleLaunchCbt} />}
      {activeTab === 'planner' && <PlannerView onSelectTab={handleSelectTab} />}
      {activeTab === 'flashcards' && <FlashCardsView />}
      {activeTab === 'mindmaps' && <MindMapsView onSelectTab={handleSelectTab} />}
      {activeTab === 'focus' && <FocusLoungeView />}
      {activeTab === 'leaderboard' && <LeaderboardView />}
      {activeTab === 'library' && <LibraryView />}
      {activeTab === 'copilot' && <CopilotView />}
      {activeTab === 'profile' && <ProfileView onSelectTab={handleSelectTab} />}
    </VaultLayout>
  );
};
