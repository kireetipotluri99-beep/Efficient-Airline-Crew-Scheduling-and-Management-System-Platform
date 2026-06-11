import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppContext } from "./context/AppContext";
import { apiFetch } from "./api.js";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Dashboard from "./pages/Dashboard";
import CrewMembers from "./pages/CrewMembers";
import Schedule from "./pages/Schedule";
import LeaveRequests from "./pages/LeaveRequests";
import "./App.css";

const initialCrewMembers = [
  { id: 1, name: "Ravi Kumar", role: "Pilot", status: "Available", flights: 42, experience: "8 yrs" },
  { id: 2, name: "Priya Sharma", role: "Co-Pilot", status: "On Duty", flights: 28, experience: "4 yrs" },
  { id: 3, name: "Anita Rao", role: "Flight Attendant", status: "Available", flights: 65, experience: "6 yrs" },
  { id: 4, name: "Suresh Nair", role: "Flight Attendant", status: "On Leave", flights: 53, experience: "5 yrs" },
  { id: 5, name: "Deepa Menon", role: "Pilot", status: "Available", flights: 91, experience: "12 yrs" },
  { id: 6, name: "Karan Singh", role: "Co-Pilot", status: "On Duty", flights: 19, experience: "2 yrs" },
];

const todayDate = new Date().toISOString().slice(0, 10);
const tomorrowDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const initialSchedules = [
  { id: 1, flight: "AI-202", from: "Hyderabad", to: "Delhi", date: todayDate, time: "06:00", crew: "Ravi Kumar, Priya Sharma", status: "Scheduled" },
  { id: 2, flight: "AI-315", from: "Delhi", to: "Mumbai", date: todayDate, time: "09:30", crew: "Deepa Menon, Karan Singh", status: "Boarding" },
  { id: 3, flight: "AI-118", from: "Mumbai", to: "Bangalore", date: todayDate, time: "13:00", crew: "Ravi Kumar, Anita Rao", status: "Scheduled" },
  { id: 4, flight: "AI-447", from: "Bangalore", to: "Chennai", date: tomorrowDate, time: "07:15", crew: "Deepa Menon, Anita Rao", status: "Scheduled" },
  { id: 5, flight: "AI-509", from: "Chennai", to: "Hyderabad", date: tomorrowDate, time: "11:45", crew: "Karan Singh, Priya Sharma", status: "Scheduled" },
];

const initialLeaveRequests = [
  { id: 1, name: "Suresh Nair", role: "Flight Attendant", from: "2026-05-28", to: "2026-06-05", reason: "Medical leave", status: "Approved" },
  { id: 2, name: "Priya Sharma", role: "Co-Pilot", from: "2026-06-10", to: "2026-06-14", reason: "Personal", status: "Pending" },
  { id: 3, name: "Anita Rao", role: "Flight Attendant", from: "2026-06-20", to: "2026-06-22", reason: "Family function", status: "Pending" },
];

const STORAGE_KEYS = {
  user: "aircrew-user",
  crewMembers: "aircrew-crewMembers",
  schedules: "aircrew-schedules",
  leaveRequests: "aircrew-leaveRequests",
};

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [user, setUser] = useState(() => loadStorage(STORAGE_KEYS.user, null));
  const [crewMembers, setCrewMembers] = useState(() => loadStorage(STORAGE_KEYS.crewMembers, initialCrewMembers));
  const [schedules, setSchedules] = useState(() => loadStorage(STORAGE_KEYS.schedules, initialSchedules));
  const [leaveRequests, setLeaveRequests] = useState(() => loadStorage(STORAGE_KEYS.leaveRequests, initialLeaveRequests));

  useEffect(() => {
    async function loadData() {
      try {
        const [crewRes, scheduleRes, leaveRes] = await Promise.all([
          apiFetch("/crew"),
          apiFetch("/schedules"),
          apiFetch("/leave"),
        ]);

        if (crewRes.ok) setCrewMembers(await crewRes.json());
        if (scheduleRes.ok) setSchedules(await scheduleRes.json());
        if (leaveRes.ok) setLeaveRequests(await leaveRes.json());
      } catch (err) {
        console.warn("Unable to reach backend; using sample data.", err);
      }
    }

    loadData();
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.user);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.crewMembers, JSON.stringify(crewMembers));
  }, [crewMembers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.schedules, JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.leaveRequests, JSON.stringify(leaveRequests));
  }, [leaveRequests]);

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
