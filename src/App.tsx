import React, { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './store';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastStack } from './components/ui/Primitives';
import { FullPageSkeleton } from './components/ui/Skeleton';
import { HomePage } from './pages/public/HomePage';

const FeaturesPage = lazy(() =>
  import('./pages/public/FeaturesPage').then((m) => ({ default: m.FeaturesPage }))
);
const FreeSignupPage = lazy(() =>
  import('./pages/public/FreeSignupPage').then((m) => ({ default: m.FreeSignupPage }))
);
const ProgramsPage = lazy(() =>
  import('./pages/public/ProgramsPage').then((m) => ({ default: m.ProgramsPage }))
);
const FormulaSheetsPage = lazy(() =>
  import('./pages/public/FormulaSheetsPage').then((m) => ({ default: m.FormulaSheetsPage }))
);
const DoubtsPage = lazy(() =>
  import('./pages/public/DoubtsPage').then((m) => ({ default: m.DoubtsPage }))
);
const ApplyPage = lazy(() =>
  import('./pages/public/ApplyPage').then((m) => ({ default: m.ApplyPage }))
);
const ChannelsPage = lazy(() =>
  import('./pages/public/ChannelsPage').then((m) => ({ default: m.ChannelsPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/public/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const LoginPage = lazy(() =>
  import('./pages/public/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/vault/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const CbtExamEngine = lazy(() =>
  import('./components/exam/CbtExamEngine').then((m) => ({ default: m.CbtExamEngine }))
);

export const App: React.FC = () => (
  <ErrorBoundary>
    <AppProvider>
      <HashRouter>
        <Suspense fallback={<FullPageSkeleton />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/free-madhyamik" element={<FreeSignupPage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/formula-sheets" element={<FormulaSheetsPage />} />
            <Route path="/doubts" element={<DoubtsPage />} />
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/channels" element={<ChannelsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/cbt/:id" element={<CbtExamEngine />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <ToastStack />
      </HashRouter>
    </AppProvider>
  </ErrorBoundary>
);

export default App;
