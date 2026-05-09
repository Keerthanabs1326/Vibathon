import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Events from "./pages/Events";
import AlumniDirectory from "./pages/AlumniDirectory";
import Mentorships from "./pages/Mentorships";
import Opportunities from "./pages/Opportunities";
import SuccessStories from "./pages/SuccessStories";
import Messages from "./pages/Messages";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import AdminOverview from "./pages/dashboards/admin/Overview";
import AdminDepartments from "./pages/dashboards/admin/Departments";
import AdminBatches from "./pages/dashboards/admin/Batches";
import AdminStudents from "./pages/dashboards/admin/StudentManagement";
import AdminStudentUpload from "./pages/dashboards/admin/StudentBulkUpload";
import AdminEngagementReports from "./pages/dashboards/admin/EngagementReports";
import AdminOutreach from "./pages/dashboards/admin/Outreach";
import { useState, useEffect } from "react";

function AppContent() {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="animate-spin rounded-xl h-12 w-12 border-t-2 border-r-2 border-blue-500 bg-white/5 backdrop-blur-xl shadow-xl shadow-blue-500/20 mb-4" />
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] animate-pulse">Loading Alumni Network</p>
        </div>
      </div>
    );
  }

  const isAdmin = user?.role?.toLowerCase() === "admin";

  return (
    <Router>
      <div className="flex h-screen bg-[#020617] text-slate-100 overflow-hidden relative font-sans">
        <div className="bg-noise" />
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]" />
        </div>

        {user && <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
          {user && <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />}
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <Routes>
              <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
              <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />

              {/* Shared routes */}
              <Route path="/" element={user ? (isAdmin ? <Navigate to="/admin" /> : <Dashboard />) : <Navigate to="/login" />} />
              <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
              <Route path="/events" element={user ? <Events /> : <Navigate to="/login" />} />
              <Route path="/alumni" element={user ? <AlumniDirectory /> : <Navigate to="/login" />} />
              <Route path="/mentorships" element={user ? <Mentorships /> : <Navigate to="/login" />} />
              <Route path="/opportunities" element={user ? <Opportunities /> : <Navigate to="/login" />} />
              <Route path="/success-stories" element={user ? <SuccessStories /> : <Navigate to="/login" />} />
              <Route path="/messages" element={user ? <Messages /> : <Navigate to="/login" />} />

              {/* Admin routes */}
              <Route path="/admin" element={isAdmin ? <AdminOverview /> : <Navigate to="/" />} />
              <Route path="/admin/departments" element={isAdmin ? <AdminDepartments /> : <Navigate to="/" />} />
              <Route path="/admin/batches" element={isAdmin ? <AdminBatches /> : <Navigate to="/" />} />
              <Route path="/admin/students" element={isAdmin ? <AdminStudents /> : <Navigate to="/" />} />
              <Route path="/admin/students/upload" element={isAdmin ? <AdminStudentUpload /> : <Navigate to="/" />} />
              <Route path="/admin/reports" element={isAdmin ? <AdminEngagementReports /> : <Navigate to="/" />} />
              <Route path="/admin/outreach" element={isAdmin ? <AdminOutreach /> : <Navigate to="/" />} />

              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
