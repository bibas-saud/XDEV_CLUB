import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { useTheme } from "@/hooks/useTheme";
import { MotionModeProvider } from "@/hooks/motionPreference";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute, PublicOnlyRoute } from "@/components/route-guards";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { SiteLayout } from "@/layouts/SiteLayout";

// Public site — the landing experience stays in the first bundle
import Home from "@/pages/site/Home";
import SiteNotFound from "@/pages/site/SiteNotFound";

// Secondary public routes and detail flows load on demand so the
// landing bundle stays focused on the carousel and its motion layer.
const Story = lazy(() => import("@/pages/site/Story"));
const Team = lazy(() => import("@/pages/site/Team"));
const EventsPage = lazy(() => import("@/pages/site/EventsPage"));
const EventShowcase = lazy(() => import("@/pages/site/EventShowcase"));
const Login = lazy(() => import("@/pages/Login"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Members = lazy(() => import("@/pages/Members"));
const MemberDetail = lazy(() => import("@/pages/MemberDetail"));
const Events = lazy(() => import("@/pages/Events"));
const EventDetail = lazy(() => import("@/pages/EventDetail"));
const EventAttendance = lazy(() => import("@/pages/EventAttendance"));
const Security = lazy(() => import("@/pages/Security"));
const Notifications = lazy(() => import("@/pages/Notifications"));
const TransferAccept = lazy(() => import("@/pages/TransferAccept"));
const PublicCheckIn = lazy(() => import("@/pages/PublicCheckIn"));
const PublicMember = lazy(() => import("@/pages/PublicMember"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 15_000,
    },
  },
});

function LegacyEventRedirect() {
  const { id } = useParams();
  return <Navigate to={`/events/${id}`} replace />;
}

function RouteFallback() {
  return (
    <div
      role="status"
      className="grid min-h-svh place-items-center bg-background"
    >
      <p className="animate-pulse font-mono text-[11px] tracking-[0.3em] text-muted-foreground uppercase">
        Loading
      </p>
    </div>
  );
}

export default function App() {
  const { theme } = useTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <MotionModeProvider>
        <BrowserRouter>
          <AuthProvider>
            <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* ── Public website ─────────────────────────────────── */}
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/story" element={<Story />} />
              <Route path="/team" element={<Team />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:id" element={<EventShowcase />} />
              <Route
                path="/index.html"
                element={<Navigate to="/" replace />}
              />
              <Route path="*" element={<SiteNotFound />} />
            </Route>

            {/* ── Standalone public flows ────────────────────────── */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/admin/login" element={<Login />} />
            </Route>
            <Route path="/transfer/accept" element={<TransferAccept />} />
            <Route path="/m/:id" element={<PublicMember />} />
            <Route path="/check-in/:token" element={<PublicCheckIn />} />

            {/* Legacy URLs → new homes */}
            <Route path="/login" element={<Navigate to="/admin/login" replace />} />
            <Route
              path="/public/events"
              element={<Navigate to="/events" replace />}
            />
            <Route
              path="/public/events/:id"
              element={<LegacyEventRedirect />}
            />

            {/* ── Admin console (protected) ──────────────────────── */}
            <Route path="/admin" element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="members" element={<Members />} />
                <Route path="members/:id" element={<MemberDetail />} />
                <Route path="events" element={<Events />} />
                <Route path="events/:id" element={<EventDetail />} />
                <Route path="events/:id/attendance" element={<EventAttendance />} />
                <Route path="security" element={<Security />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
              <Toaster position="top-right" richColors closeButton theme={theme} />
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </MotionModeProvider>
    </QueryClientProvider>
  );
}
