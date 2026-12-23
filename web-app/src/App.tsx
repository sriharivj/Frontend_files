import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';
import { Skeleton } from './components/ui/Skeleton';

const OnboardingPage = lazy(() => import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const VerifyOtpPage = lazy(() => import('./pages/VerifyOtpPage').then((m) => ({ default: m.VerifyOtpPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ForgotOtpPage = lazy(() => import('./pages/ForgotOtpPage').then((m) => ({ default: m.ForgotOtpPage })));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const UploadFirPage = lazy(() => import('./pages/UploadFirPage').then((m) => ({ default: m.UploadFirPage })));
const ManualFirPage = lazy(() => import('./pages/ManualFirPage').then((m) => ({ default: m.ManualFirPage })));
const AnalyzingFirPage = lazy(() => import('./pages/AnalyzingFirPage').then((m) => ({ default: m.AnalyzingFirPage })));
const FirSummaryPage = lazy(() => import('./pages/FirSummaryPage').then((m) => ({ default: m.FirSummaryPage })));
const UserUnderstandingPage = lazy(() =>
  import('./pages/UserUnderstandingPage').then((m) => ({ default: m.UserUnderstandingPage }))
);
const HistoryPage = lazy(() => import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage })));
const YourRightsPage = lazy(() => import('./pages/YourRightsPage').then((m) => ({ default: m.YourRightsPage })));
const WhatNextPage = lazy(() => import('./pages/WhatNextPage').then((m) => ({ default: m.WhatNextPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const PremiumPage = lazy(() => import('./pages/PremiumPage').then((m) => ({ default: m.PremiumPage })));

const PageFallback = () => (
  <div className="p-6 max-w-4xl mx-auto space-y-4">
    <Skeleton className="h-10 w-64" />
    <Skeleton className="h-40 w-full" />
  </div>
);

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<OnboardingPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-otp" element={<VerifyOtpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/forgot-otp" element={<ForgotOtpPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/upload-fir" element={<UploadFirPage />} />
                  <Route path="/manual-fir" element={<ManualFirPage />} />
                  <Route path="/analyzing" element={<AnalyzingFirPage />} />
                  <Route path="/fir-summary" element={<FirSummaryPage />} />
                  <Route path="/user-understanding" element={<UserUnderstandingPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/your-rights" element={<YourRightsPage />} />
                  <Route path="/what-next" element={<WhatNextPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/premium" element={<PremiumPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
