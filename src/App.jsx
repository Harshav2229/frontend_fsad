import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './router/PrivateRoute';
import Spinner from './components/common/Spinner';

// Eager-loaded pages
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

// Lazy-loaded pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProjectList = lazy(() => import('./pages/projects/ProjectList'));
const ProjectDetail = lazy(() => import('./pages/projects/ProjectDetail'));
const Documents = lazy(() => import('./pages/projects/Documents'));
const Chat = lazy(() => import('./pages/projects/Chat'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const Profile = lazy(() => import('./pages/users/Profile'));

function PageLoader() {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
            <Spinner size={48} />
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    {/* Public */}
                    <Route path="/" element={<Landing />} />
                    <Route path="/auth/login" element={<Login />} />
                    <Route path="/auth/signup" element={<Signup />} />

                    {/* Protected — any authenticated user */}
                    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/projects" element={<PrivateRoute><ProjectList /></PrivateRoute>} />
                    <Route path="/projects/:projectId" element={<PrivateRoute><ProjectDetail /></PrivateRoute>} />
                    <Route path="/projects/:projectId/documents" element={<PrivateRoute><Documents /></PrivateRoute>} />
                    <Route path="/projects/:projectId/chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
                    <Route path="/users/:userId/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

                    {/* Protected — admin only */}
                    <Route
                        path="/admin/users"
                        element={<PrivateRoute requiredRole="admin"><AdminUsers /></PrivateRoute>}
                    />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}
