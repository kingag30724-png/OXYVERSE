import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './store';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastStack } from './components/ui/Primitives';
import { HomePage } from './pages/public/HomePage';
import { FeaturesPage } from './pages/public/FeaturesPage';
import { FreeSignupPage } from './pages/public/FreeSignupPage';
import { ProgramsPage } from './pages/public/ProgramsPage';
import { FormulaSheetsPage } from './pages/public/FormulaSheetsPage';
import { DoubtsPage } from './pages/public/DoubtsPage';
import { ApplyPage } from './pages/public/ApplyPage';
import { ChannelsPage } from './pages/public/ChannelsPage';
import { PrivacyPage } from './pages/public/PrivacyPage';
import { LoginPage } from './pages/public/LoginPage';
import { DashboardPage } from './pages/vault/DashboardPage';
import { CbtExamEngine } from './components/exam/CbtExamEngine';

export const App: React.FC = () => (
  <ErrorBoundary>
    <AppProvider>
      <HashRouter>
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
        <ToastStack />
      </HashRouter>
    </AppProvider>
  </ErrorBoundary>
);

export default App;
