import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import DashboardPage from "@/pages/DashboardPage";
import InstructorsPage from "@/pages/InstructorsPage";
import RoomsPage from "@/pages/RoomsPage";
import SchedulesPage from "@/pages/SchedulesPage";
import { Toaster } from "@/components/ui/toaster";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="schedules" element={<SchedulesPage />} />
          <Route path="instructors" element={<InstructorsPage />} />
          <Route path="rooms" element={<RoomsPage />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  );
}
