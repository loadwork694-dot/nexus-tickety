import { lazy, Suspense, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Sidebar from './components/Sidebar.jsx';
import { useAuth } from './context/AuthContext.jsx';
const AgentInbox = lazy(() => import('./pages/AgentInbox.jsx'));
const CannedRepliesManager = lazy(() => import('./pages/CannedRepliesManager.jsx'));
const CreateTicket = lazy(() => import('./pages/CreateTicket.jsx'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard.jsx'));
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const ManagerDashboard = lazy(() => import('./pages/ManagerDashboard.jsx'));
const RoutingRules = lazy(() => import('./pages/RoutingRules.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const SlaSettings = lazy(() => import('./pages/SlaSettings.jsx'));
const TeamMembers = lazy(() => import('./pages/TeamMembers.jsx'));
const TicketDetail = lazy(() => import('./pages/TicketDetail.jsx'));

function PageLoading() {
  return <div className="grid min-h-64 place-items-center text-sm text-muted">Loading page…</div>;
}

function HomeRoute() {
  const { user } = useAuth();
  if (user.role === 'manager') return <Navigate to="/manager" replace />;
  if (user.role === 'agent') return <Navigate to="/inbox" replace />;
  return <CustomerDashboard />;
}

function WorkspaceLayout() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar role={user.role} />
      {mobileOpen && <div className="fixed inset-0 z-40 flex md:hidden">
        <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-ink/40" />
        <div className="relative z-10 h-full shadow-2xl"><Sidebar role={user.role} mobile /></div>
      </div>}
      <div className="min-w-0 flex-1">
        <Navbar onMenu={() => setMobileOpen(true)} />
        <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-9 lg:py-9">
          <div onClick={(event) => { if (event.target.closest('a')) setMobileOpen(false); }}>
            <Suspense fallback={<PageLoading />}><Outlet /></Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<WorkspaceLayout />}>
              <Route index element={<HomeRoute />} />
              <Route element={<ProtectedRoute roles={['customer']} />}>
                <Route path="tickets/new" element={<CreateTicket />} />
              </Route>
              <Route path="tickets/:id" element={<TicketDetail />} />
              <Route element={<ProtectedRoute roles={['agent', 'manager']} />}>
                <Route path="inbox" element={<AgentInbox />} />
              </Route>
              <Route element={<ProtectedRoute roles={['manager']} />}>
                <Route path="manager" element={<ManagerDashboard />} />
                <Route path="sla-settings" element={<SlaSettings />} />
                <Route path="users" element={<TeamMembers />} />
                <Route path="routing-rules" element={<RoutingRules />} />
              </Route>
              <Route element={<ProtectedRoute roles={['agent', 'manager']} />}>
                <Route path="canned-replies" element={<CannedRepliesManager />} />
              </Route>
              <Route path="knowledge-base" element={<KnowledgeBase />} />
              <Route path="*" element={<div className="rounded-2xl bg-white p-12 text-center"><h1 className="text-xl font-bold text-ink">Page not found</h1><p className="mt-2 text-sm text-muted">The page you’re looking for doesn’t exist.</p></div>} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
