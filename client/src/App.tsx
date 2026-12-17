import { useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { MobileNav } from "@/components/layout/mobileNav";
import { Sidebar } from "@/components/layout/sidebar";
import AiInput from "@/pages/AiInput";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Profile from "@/pages/Profile";
import Review from "@/pages/Review";
import Settings from "@/pages/Settings";
import Tracker from "@/pages/Tracker";
import TrackerDetail from "@/pages/TrackerDetail";

// Client-side guard for navigation. The real protection is requireAuth on the server.
function ProtectedLayout() {
  const [state, setState] = useState<"checking" | "ok" | "denied" | "offline">("checking");

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => setState(res.ok ? "ok" : res.status === 401 ? "denied" : "offline"))
      .catch(() => setState("offline"));
  }, []);

  if (state === "checking") return <p className="p-8 text-sm text-slate-400">Loading...</p>;
  if (state === "denied") return <Navigate to="/login" replace />;
  if (state === "offline")
    return <p className="p-8 text-sm text-red-600">Cannot reach the server. Check that it is running.</p>;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
          <Outlet />
        </main>
        <MobileNav />
      </div>
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ai-input" element={<AiInput />} />
        <Route path="/ai-input/review" element={<Review />} />
        <Route path="/tracker" element={<Tracker />} />
        <Route path="/tracker/:id" element={<TrackerDetail />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
