import { useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import Navbar from "../components/Navbar";

function Dashboard() {
  const { user, crewMembers, schedules, leaveRequests } = useContext(AppContext);
  const navigate = useNavigate();
  const todayDate = new Date().toISOString().slice(0, 10);
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const totalCrew = crewMembers.length;
  const onDuty = crewMembers.filter((c) => c.status === "On Duty").length;
  const available = crewMembers.filter((c) => c.status === "Available").length;
  const onLeave = crewMembers.filter((c) => c.status === "On Leave").length;
  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending").length;

  const todaySchedule = schedules.filter((s) => s.date === todayDate);
  const upcomingFlights = schedules
    .filter((s) => s.date >= todayDate)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .slice(0, 5);

  const nextFlight = todaySchedule
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time))[0];

  const todayCrewCount = todaySchedule.reduce((set, flight) => {
    flight.crew.split(",").forEach((member) => set.add(member.trim()));
    return set;
  }, new Set()).size;

  const roleCounts = useMemo(() => {
    return crewMembers.reduce((counts, crew) => {
      counts[crew.role] = (counts[crew.role] || 0) + 1;
      return counts;
    }, {});
  }, [crewMembers]);

  const crewLeaders = useMemo(() => {
    return [...crewMembers]
      .sort((a, b) => b.flights - a.flights)
      .slice(0, 3);
  }, [crewMembers]);

  const approvedLeaves = leaveRequests.filter((l) => l.status === "Approved").length;
  const rejectedLeaves = leaveRequests.filter((l) => l.status === "Rejected").length;
  const pendingApproval = leaveRequests.filter((l) => l.status === "Pending");
  const scheduledFlights = schedules.filter((s) => s.date >= todayDate).length;

  const statusSummary = useMemo(() => {
    return schedules.reduce((summary, flight) => {
      summary[flight.status] = (summary[flight.status] || 0) + 1;
      return summary;
    }, {});
  }, [schedules]);

  const statIcons = {
    totalCrew: "👨‍✈️",
    onDuty: "🛫",
    available: "🛬",
    onLeave: "🌙",
    todayFlights: "✈️",
    pendingLeaves: "📝",
  };

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <div className="page-tag">🛫 Flight Control Center</div>
            <h3>Dashboard</h3>
            <p className="page-subtitle">Welcome back, {user?.name}. Here's your flight operations summary for {todayLabel}.</p>
          </div>
        </div>

        <div className="stats-row">
          <div className="stat-box">
            <p className="stat-icon">{statIcons.totalCrew}</p>
            <p className="stat-value">{totalCrew}</p>
            <p className="stat-label">Total Crew</p>
          </div>
          <div className="stat-box">
            <p className="stat-icon">{statIcons.onDuty}</p>
            <p className="stat-value">{onDuty}</p>
            <p className="stat-label">On Duty</p>
          </div>
          <div className="stat-box">
            <p className="stat-icon">{statIcons.available}</p>
            <p className="stat-value">{available}</p>
            <p className="stat-label">Available</p>
          </div>
          <div className="stat-box">
            <p className="stat-icon">{statIcons.onLeave}</p>
            <p className="stat-value">{onLeave}</p>
            <p className="stat-label">On Leave</p>
          </div>
          <div className="stat-box">
            <p className="stat-icon">{statIcons.todayFlights}</p>
            <p className="stat-value">{todaySchedule.length}</p>
            <p className="stat-label">Today's Flights</p>
          </div>
          <div className="stat-box">
            <p className="stat-icon">{statIcons.pendingLeaves}</p>
            <p className="stat-value">{pendingLeaves}</p>
            <p className="stat-label">Pending Leaves</p>
          </div>
        </div>

        <div className="two-col">
          <div className="card">
            <h4>Today's Flights <span className="card-emoji">🛫</span></h4>
            <div className="mini-item" style={{ padding: "16px 0", gap: "24px" }}>
              <div>
                <p className="mini-title">Total Flights</p>
                <p className="mini-sub">{todaySchedule.length} flight{todaySchedule.length !== 1 ? "s" : ""} scheduled today</p>
              </div>
              <div>
                <p className="mini-title">Crew Assigned</p>
                <p className="mini-sub">{todayCrewCount} crew member{todayCrewCount !== 1 ? "s" : ""}</p>
              </div>
              <div>
                <p className="mini-title">Next Flight</p>
                <p className="mini-sub">{nextFlight ? `${nextFlight.flight} at ${nextFlight.time}` : "Not scheduled yet"}</p>
              </div>
            </div>

            {todaySchedule.length === 0 ? (
              <div style={{ paddingTop: "16px" }}>
                <p className="mini-sub">No flights are scheduled for today yet.</p>
                <p className="mini-sub">Use the schedule page to assign flights and crew.</p>
              </div>
            ) : (
              <>
                <div style={{ borderTop: "1px solid rgba(148, 163, 184, 0.12)", marginTop: "16px" }} />
                {todaySchedule.map((flight) => (
                  <div key={flight.id} className="mini-item">
                    <div>
                      <p className="mini-title">{flight.flight}: {flight.from} → {flight.to}</p>
                      <p className="mini-sub">{flight.time} • {flight.crew}</p>
                    </div>
                    <span className={"status-badge " + (flight.status === "Boarding" ? "status-blue" : "status-green")}>{flight.status}</span>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="card">
            <h4>Leave Approval Requests</h4>
            <div className="mini-item">
              <div>
                <p className="mini-title">Pending</p>
                <p className="mini-sub">Awaiting manager action</p>
              </div>
              <span className="status-badge status-orange">{pendingApproval.length}</span>
            </div>
            <div className="mini-item">
              <div>
                <p className="mini-title">Approved</p>
                <p className="mini-sub">Accepted requests</p>
              </div>
              <span className="status-badge status-green">{approvedLeaves}</span>
            </div>
            <div className="mini-item">
              <div>
                <p className="mini-title">Rejected</p>
                <p className="mini-sub">Denied requests</p>
              </div>
              <span className="status-badge status-red">{rejectedLeaves}</span>
            </div>
            {pendingApproval.length > 0 && (
              <>
                <div style={{ borderTop: "1px solid rgba(148, 163, 184, 0.12)", margin: "16px 0" }} />
                {pendingApproval.slice(0, 3).map((request) => (
                  <div key={request.id} className="mini-item">
                    <div>
                      <p className="mini-title">{request.name}</p>
                      <p className="mini-sub">{request.from} → {request.to} • {request.role}</p>
                    </div>
                    <span className="status-badge status-orange">Pending</span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className="two-col">
          <div className="card">
            <h4>Crew By Role</h4>
            {Object.entries(roleCounts).map(([role, count]) => (
              <div key={role} className="mini-item">
                <div>
                  <p className="mini-title">{role}</p>
                  <p className="mini-sub">Team members assigned</p>
                </div>
                <span className="status-badge status-green">{count}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <h4>Top Crew Members</h4>
            {crewLeaders.map((crew) => (
              <div key={crew.id} className="mini-item">
                <div>
                  <p className="mini-title">{crew.name}</p>
                  <p className="mini-sub">{crew.role} • {crew.flights} flights completed</p>
                </div>
                <span className="status-badge status-green">{crew.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="two-col" style={{ marginTop: "18px" }}>
          <div className="card">
            <h4>Scheduled Flights</h4>
            <div className="mini-item">
              <div>
                <p className="mini-title">Upcoming</p>
                <p className="mini-sub">Flights scheduled from today onward</p>
              </div>
              <span className="status-badge status-blue">{scheduledFlights}</span>
            </div>
            {upcomingFlights.length === 0 ? (
              <p className="mini-sub">No upcoming flights scheduled. Add a flight from the schedule page.</p>
            ) : (
              upcomingFlights.map((flight) => (
                <div key={flight.id} className="mini-item">
                  <div>
                    <p className="mini-title">{flight.flight} • {flight.date}</p>
                    <p className="mini-sub">{flight.from} → {flight.to} at {flight.time}</p>
                  </div>
                  <span className={"status-badge " + (flight.status === "Boarding" ? "status-blue" : "status-green")}>{flight.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
