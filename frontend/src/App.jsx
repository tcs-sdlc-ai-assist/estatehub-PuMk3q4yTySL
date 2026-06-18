import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/common/Toast';
import Layout from './components/layout/Layout';

import SearchPage from './pages/SearchPage';
import ListingDetailPage from './pages/ListingDetailPage';
import AgentDashboard from './pages/AgentDashboard';
import ListingFormPage from './pages/ListingFormPage';
import MediaManagementPage from './pages/MediaManagementPage';
import LeadListPage from './pages/LeadListPage';
import LeadDetailPage from './pages/LeadDetailPage';
import ViewingListPage from './pages/ViewingListPage';
import CalendarPage from './pages/CalendarPage';
import SavedSearchPage from './pages/SavedSearchPage';
import UnsubscribePage from './pages/UnsubscribePage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Wraps the Layout around the active route's element via <Outlet />.
 */
function AppShell() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

/**
 * Redirects unauthenticated users to /login.
 * Must be rendered inside AuthProvider.
 * @param {{ children: React.ReactNode }} props
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <SearchPage /> },
      { path: '/listings/:id', element: <ListingDetailPage /> },
      { path: '/saved-searches', element: <SavedSearchPage /> },
      { path: '/unsubscribe/:id', element: <UnsubscribePage /> },
      { path: '/login', element: <LoginPage /> },
      {
        path: '/dashboard',
        element: (
          <ProtectedRoute>
            <AgentDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/listings/new',
        element: (
          <ProtectedRoute>
            <ListingFormPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/listings/:id/edit',
        element: (
          <ProtectedRoute>
            <ListingFormPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/listings/:id/media',
        element: (
          <ProtectedRoute>
            <MediaManagementPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/leads',
        element: (
          <ProtectedRoute>
            <LeadListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/leads/:id',
        element: (
          <ProtectedRoute>
            <LeadDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/viewings',
        element: (
          <ProtectedRoute>
            <ViewingListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/calendar',
        element: (
          <ProtectedRoute>
            <CalendarPage />
          </ProtectedRoute>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>
  );
}
