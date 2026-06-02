import { useContext } from "react";
import { AppContext } from "../context/AppContext";
import Navbar from "../components/Navbar";

function Dashboard() {
  const { user, crewMembers, schedules, leaveRequests } = useContext(AppContext);

  // Calculate stats from data
  const totalCrew = crewMembers.length;
  const onDuty = crewMembers.filter((c) => c.status === "On Duty").length;
  const available = crewMembers.filter((c) => c.status === "Available").length;
  const onLeave = crewMembers.filter((c) => c.status === "On Leave").length;
  const todayFlights = schedules.filter((s) => s.date === "30 May 2026").length;
  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending").length;

  // Today's flights for quick view
  const todaySchedule = schedules.filter((s) => s.date === "30 May 2026");

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <h3>Dashboard</h3>
        <p className="page-subtitle">Welcome back, {user?.name}. Here is today's overview.</p>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-box">
            <p className="stat-value">{totalCrew}</p>
            <p className="stat-label">Total Crew</p>
          </div>
          <div className="stat-box">
            <p className="stat-value" style={{ color: "#1565c0" }}>{onDuty}</p>
            <p className="stat-label">On Duty</p>
          </div>
          <div className="stat-box">
            <p className="stat-value" style={{ color: "#2e7d32" }}>{available}</p>
            <p className="stat-label">Available</p>
          </div>
          <div className="stat-box">
            <p className="stat-value" style={{ color: "#f57c00" }}>{onLeave}</p>
            <p className="stat-label">On Leave</p>
          </div>
          <div className="stat-box">
            <p className="stat-value">{todayFlights}</p>
            <p className="stat-label">Today's Flights</p>
          </div>
          <div className="stat-box">
            <p className="stat-value" style={{ color: "#c62828" }}>{pendingLeaves}</p>
            <p className="stat-label">Pending Leaves</p>
          </div>
        </div>

        <div className="two-col">
          {/* Today's schedule */}
          <div className="card">
            <h4>Today's Flights</h4>
            {todaySchedule.map((s) => (
              <div key={s.id} className="mini-item">
                <div>
                  <p className="mini-title">{s.flight} — {s.from} → {s.to}</p>
                  <p className="mini-sub">{s.time} &nbsp;|&nbsp; {s.crew}</p>
                </div>
                <span className={"status-badge " + (s.status === "Boarding" ? "status-blue" : "status-green")}>
                  {s.status}
                </span>
              </div>
            ))}
          </div>

          {/* Crew availability */}
          <div className="card">
            <h4>Crew Status</h4>
            {crewMembers.map((c) => (
              <div key={c.id} className="mini-item">
                <div>
                  <p className="mini-title">{c.name}</p>
                  <p className="mini-sub">{c.role}</p>
                </div>
                <span className={
                  "status-badge " +
                  (c.status === "Available" ? "status-green" :
                    c.status === "On Duty" ? "status-blue" : "status-orange")
                }>
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
