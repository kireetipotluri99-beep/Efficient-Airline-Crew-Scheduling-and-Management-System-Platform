import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppContext } from "./context/AppContext";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Dashboard from "./pages/Dashboard";
import CrewMembers from "./pages/CrewMembers";
import Schedule from "./pages/Schedule";
import LeaveRequests from "./pages/LeaveRequests";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);

  // Crew members mock data
  const [crewMembers, setCrewMembers] = useState([
    { id: 1, name: "Ravi Kumar", role: "Pilot", status: "Available", flights: 42, experience: "8 yrs" },
    { id: 2, name: "Priya Sharma", role: "Co-Pilot", status: "On Duty", flights: 28, experience: "4 yrs" },
    { id: 3, name: "Anita Rao", role: "Flight Attendant", status: "Available", flights: 65, experience: "6 yrs" },
    { id: 4, name: "Suresh Nair", role: "Flight Attendant", status: "On Leave", flights: 53, experience: "5 yrs" },
    { id: 5, name: "Deepa Menon", role: "Pilot", status: "Available", flights: 91, experience: "12 yrs" },
    { id: 6, name: "Karan Singh", role: "Co-Pilot", status: "On Duty", flights: 19, experience: "2 yrs" },
  ]);

  // Flight schedule mock data
  const [schedules, setSchedules] = useState([
    { id: 1, flight: "AI-202", from: "Hyderabad", to: "Delhi", date: "30 May 2026", time: "06:00 AM", crew: "Ravi Kumar, Priya Sharma", status: "Scheduled" },
    { id: 2, flight: "AI-315", from: "Delhi", to: "Mumbai", date: "30 May 2026", time: "09:30 AM", crew: "Deepa Menon, Karan Singh", status: "Boarding" },
    { id: 3, flight: "AI-118", from: "Mumbai", to: "Bangalore", date: "30 May 2026", time: "01:00 PM", crew: "Ravi Kumar, Anita Rao", status: "Scheduled" },
    { id: 4, flight: "AI-447", from: "Bangalore", to: "Chennai", date: "31 May 2026", time: "07:15 AM", crew: "Deepa Menon, Anita Rao", status: "Scheduled" },
    { id: 5, flight: "AI-509", from: "Chennai", to: "Hyderabad", date: "31 May 2026", time: "11:45 AM", crew: "Karan Singh, Priya Sharma", status: "Scheduled" },
  ]);

  // Leave requests mock data
  const [leaveRequests, setLeaveRequests] = useState([
    { id: 1, name: "Suresh Nair", role: "Flight Attendant", from: "28 May 2026", to: "05 Jun 2026", reason: "Medical leave", status: "Approved" },
    { id: 2, name: "Priya Sharma", role: "Co-Pilot", from: "10 Jun 2026", to: "14 Jun 2026", reason: "Personal", status: "Pending" },
    { id: 3, name: "Anita Rao", role: "Flight Attendant", from: "20 Jun 2026", to: "22 Jun 2026", reason: "Family function", status: "Pending" },
  ]);

  return (
    <AppContext.Provider value={{ user, setUser, crewMembers, setCrewMembers, schedules, setSchedules, leaveRequests, setLeaveRequests }}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/" />} />
          <Route path="/crew" element={user ? <CrewMembers /> : <Navigate to="/" />} />
          <Route path="/schedule" element={user ? <Schedule /> : <Navigate to="/" />} />
          <Route path="/leave" element={user ? <LeaveRequests /> : <Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  );
}

export default App;
