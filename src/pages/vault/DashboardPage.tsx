import React, { Suspense, lazy } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { VaultTab } from '../../types';
import { useApp } from '../../store';
import { VaultLayout } from '../../components/layout/VaultLayout';
import { ViewSkeleton } from '../../components/ui/Skeleton';

const CockpitView = lazy(() =>
  import('./CockpitView').then((m) => ({ default: m.CockpitView }))
);
const LecturesView = lazy(() =>
  import('./LecturesView').then((m) => ({ default: m.LecturesView }))
);
const DppsView = lazy(() =>
  import('./DppsView').then((m) => ({ default: m.DppsView }))
);
const RevisionView = lazy(() =>
  import('./RevisionView').then((m) => ({ default: m.RevisionView }))
);
const TestsView = lazy(() =>
  import('./TestsView').then((m) => ({ default: m.TestsView }))
);
const PlannerView = lazy(() =>
  import('./PlannerView').then((m) => ({ default: m.PlannerView }))
);
const FlashCardsView = lazy(() =>
  import('./FlashCardsView').then((m) => ({ default: m.FlashCardsView }))
);
const MindMapsView = lazy(() =>
  import('./MindMapsView').then((m) => ({ default: m.MindMapsView }))
);
const FocusLoungeView = lazy(() =>
  import('./FocusLoungeView').then((m) => ({ default: m.FocusLoungeView }))
);
const LeaderboardView = lazy(() =>
  import('./LeaderboardView').then((m) => ({ default: m.LeaderboardView }))
);
const LibraryView = lazy(() =>
  import('./LibraryView').then((m) => ({ default: m.LibraryView }))
);
const CopilotView = lazy(() =>
  import('./CopilotView').then((m) => ({ default: m.CopilotView }))
);
const ProfileView = lazy(() =>
  import('./ProfileView').then((m) => ({ default: m.ProfileView }))
);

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
      <Suspense fallback={<ViewSkeleton label={`Loading ${activeTab}…`} />}>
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
      </Suspense>
    </VaultLayout>
  );
};
