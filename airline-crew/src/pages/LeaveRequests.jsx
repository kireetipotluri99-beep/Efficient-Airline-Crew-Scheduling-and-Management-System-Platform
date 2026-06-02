import { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import Navbar from "../components/Navbar";

function LeaveRequests() {
  const { leaveRequests, setLeaveRequests, crewMembers } = useContext(AppContext);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", from: "", to: "", reason: "" });
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  function handleSubmitLeave(e) {
    e.preventDefault();

    if (!formData.name || !formData.from || !formData.to || !formData.reason) {
      setError("Please fill in all fields.");
      return;
    }

    // Find role of selected crew member
    const member = crewMembers.find((c) => c.name === formData.name);

    const newRequest = {
      id: leaveRequests.length + 1,
      name: formData.name,
      role: member ? member.role : "Crew",
      from: formData.from,
      to: formData.to,
      reason: formData.reason,
      status: "Pending",
    };

    setLeaveRequests([...leaveRequests, newRequest]);
    setFormData({ name: "", from: "", to: "", reason: "" });
    setError("");
    setShowForm(false);
  }

  // Approve or reject a leave request
  function updateStatus(id, newStatus) {
    setLeaveRequests(leaveRequests.map((l) =>
      l.id === id ? { ...l, status: newStatus } : l
    ));
  }

  // Filter by status
  const filtered = filterStatus === "All"
    ? leaveRequests
    : leaveRequests.filter((l) => l.status === filterStatus);

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <h3>Leave Requests</h3>
            <p className="page-subtitle">Manage crew leave applications</p>
          </div>
          <button className="btn-primary" style={{ width: "auto", padding: "8px 18px" }} onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ New Request"}
          </button>
        </div>

        {/* Add leave form */}
        {showForm && (
          <div className="form-card" style={{ marginBottom: "20px" }}>
            <h4 style={{ marginBottom: "16px" }}>Submit Leave Request</h4>
            <form onSubmit={handleSubmitLeave}>
              <div className="form-row">
                <div className="form-group">
                  <label>Crew Member</label>
                  <select name="name" value={formData.name} onChange={handleChange} className="form-select">
                    <option value="">Select member</option>
                    {crewMembers.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>From Date</label>
                  <input type="date" name="from" value={formData.from} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>To Date</label>
                  <input type="date" name="to" value={formData.to} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label>Reason</label>
                <input type="text" name="reason" placeholder="Reason for leave" value={formData.reason} onChange={handleChange} />
              </div>
              {error && <p className="error-msg">{error}</p>}
              <button type="submit" className="btn-primary" style={{ width: "auto", padding: "8px 20px" }}>Submit Request</button>
            </form>
          </div>
        )}

        {/* Filter */}
        <div className="filter-row">
          <span>Filter:</span>
          {["All", "Pending", "Approved", "Rejected"].map((s) => (
            <button
              key={s}
              className={filterStatus === s ? "filter-btn active" : "filter-btn"}
              onClick={() => setFilterStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Leave requests table */}
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Role</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td>{l.id}</td>
                  <td>{l.name}</td>
                  <td>{l.role}</td>
                  <td>{l.from}</td>
                  <td>{l.to}</td>
                  <td>{l.reason}</td>
                  <td>
                    <span className={
                      "status-badge " +
                      (l.status === "Approved" ? "status-green" :
                        l.status === "Rejected" ? "status-red" : "status-orange")
                    }>
                      {l.status}
                    </span>
                  </td>
                  <td>
                    {/* Only show action buttons if status is Pending */}
                    {l.status === "Pending" ? (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button className="action-btn approve" onClick={() => updateStatus(l.id, "Approved")}>Approve</button>
                        <button className="action-btn reject" onClick={() => updateStatus(l.id, "Rejected")}>Reject</button>
                      </div>
                    ) : (
                      <span style={{ fontSize: "12px", color: "#999" }}>Done</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default LeaveRequests;
