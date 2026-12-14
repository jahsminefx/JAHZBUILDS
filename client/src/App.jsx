import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './hooks/useAuth.jsx';
import { LoadingSpinner } from './components/common/LoadingState.jsx';

// Layouts
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';

// Public Pages (Eagerly loaded for fast instant first paint)
import { HomePage } from './pages/public/HomePage.jsx';
import { WorkPage } from './pages/public/WorkPage.jsx';
import { CaseStudyPage } from './pages/public/CaseStudyPage.jsx';
import { ServicesPage } from './pages/public/ServicesPage.jsx';
import { AboutPage } from './pages/public/AboutPage.jsx';
import { TrainingPage } from './pages/public/TrainingPage.jsx';
import { ContactPage } from './pages/public/ContactPage.jsx';
import { PrivacyPage } from './pages/public/PrivacyPage.jsx';
import { NotFoundPage } from './pages/public/NotFoundPage.jsx';

// Admin Pages (Lazy loaded so public visitors do not download Recharts & admin logic)
const AdminLoginPage = React.lazy(() => import('./pages/admin/AdminLoginPage.jsx').then(m => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = React.lazy(() => import('./pages/admin/AdminDashboardPage.jsx').then(m => ({ default: m.AdminDashboardPage })));
const AdminProjectsPage = React.lazy(() => import('./pages/admin/AdminProjectsPage.jsx').then(m => ({ default: m.AdminProjectsPage })));
const AdminProjectEditPage = React.lazy(() => import('./pages/admin/AdminProjectEditPage.jsx').then(m => ({ default: m.AdminProjectEditPage })));
const AdminServicesPage = React.lazy(() => import('./pages/admin/AdminServicesPage.jsx').then(m => ({ default: m.AdminServicesPage })));
const AdminTestimonialsPage = React.lazy(() => import('./pages/admin/AdminTestimonialsPage.jsx').then(m => ({ default: m.AdminTestimonialsPage })));
const AdminInquiriesPage = React.lazy(() => import('./pages/admin/AdminInquiriesPage.jsx').then(m => ({ default: m.AdminInquiriesPage })));
const AdminInquiryDetailPage = React.lazy(() => import('./pages/admin/AdminInquiryDetailPage.jsx').then(m => ({ default: m.AdminInquiryDetailPage })));
const AdminSettingsPage = React.lazy(() => import('./pages/admin/AdminSettingsPage.jsx').then(m => ({ default: m.AdminSettingsPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
});

function SuspenseFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
}

export function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/work" element={<WorkPage />} />
                <Route path="/work/:slug" element={<CaseStudyPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/training" element={<TrainingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/404" element={<NotFoundPage />} />
              </Route>

              {/* Admin Auth Route */}
              <Route 
                path="/admin/login" 
                element={
                  <Suspense fallback={<SuspenseFallback />}>
                    <AdminLoginPage />
                  </Suspense>
                } 
              />

              {/* Protected Admin Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route 
                  path="dashboard" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminDashboardPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="projects" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminProjectsPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="projects/new" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminProjectEditPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="projects/:id/edit" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminProjectEditPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="services" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminServicesPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="testimonials" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminTestimonialsPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="inquiries" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminInquiriesPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="inquiries/:id" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminInquiryDetailPage />
                    </Suspense>
                  } 
                />
                <Route 
                  path="settings" 
                  element={
                    <Suspense fallback={<SuspenseFallback />}>
                      <AdminSettingsPage />
                    </Suspense>
                  } 
                />
              </Route>

              {/* Catch-all 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
