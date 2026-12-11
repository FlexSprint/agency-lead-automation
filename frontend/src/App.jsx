import { Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import FollowUps from "./pages/FollowUps";
import LeadDetails from "./pages/LeadDetails";
import Leads from "./pages/Leads";
import PublicIntake from "./pages/PublicIntake";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/capture" element={<PublicIntake />} />
      <Route path="/" element={<Dashboard />} />
      <Route path="/leads" element={<Leads />} />
      <Route path="/leads/:id" element={<LeadDetails />} />
      <Route path="/follow-ups" element={<FollowUps />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
