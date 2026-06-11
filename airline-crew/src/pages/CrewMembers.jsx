import { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { apiFetch } from "../api.js";
import Navbar from "../components/Navbar";

function CrewMembers() {
  const { crewMembers, setCrewMembers } = useContext(AppContext);

  // State for the add crew form
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", role: "", experience: "" });
  const [error, setError] = useState("");
  const [filterRole, setFilterRole] = useState("All");

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleAddCrew(e) {
    e.preventDefault();

    if (!formData.name || !formData.role || !formData.experience) {
      setError("Please fill in all fields.");
      return;
    }

    const payload = {
      name: formData.name,
      role: formData.role,
      experience: formData.experience,
    };

    try {
      const response = await apiFetch("/crew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const newMember = await response.json();
      if (!response.ok) {
        setError(newMember.error || "Unable to add crew member.");
        return;
      }

      setCrewMembers([...crewMembers, newMember]);
      setFormData({ name: "", role: "", experience: "" });
      setError("");
      setShowForm(false);
    } catch (err) {
      setError("Server error. Try again later.");
      console.error(err);
    }
  }

  // Filter crew by role
  const filtered = filterRole === "All"
    ? crewMembers
    : crewMembers.filter((c) => c.role === filterRole);

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <h3>Crew Members</h3>
            <p className="page-subtitle">Manage all airline crew members</p>
          </div>
          <button className="btn-primary" style={{ width: "auto", padding: "8px 18px" }} onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ Add Crew"}
          </button>
        </div>

        {/* Add crew form */}
        {showForm && (
          <div className="form-card" style={{ marginBottom: "20px" }}>
            <h4 style={{ marginBottom: "16px" }}>Add New Crew Member</h4>
            <form onSubmit={handleAddCrew}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" name="name" placeholder="Enter name" value={formData.name} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select name="role" value={formData.role} onChange={handleChange} className="form-select">
                    <option value="">Select role</option>
                    <option value="Pilot">Pilot</option>
                    <option value="Co-Pilot">Co-Pilot</option>
                    <option value="Flight Attendant">Flight Attendant</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Experience</label>
                  <input type="text" name="experience" placeholder="e.g. 3 yrs" value={formData.experience} onChange={handleChange} />
                </div>
              </div>
              {error && <p className="error-msg">{error}</p>}
              <button type="submit" className="btn-primary" style={{ width: "auto", padding: "8px 20px" }}>Add Member</button>
            </form>
          </div>
        )}

        {/* Filter */}
        <div className="filter-row">
          <span>Filter by role:</span>
          {["All", "Pilot", "Co-Pilot", "Flight Attendant"].map((r) => (
            <button
              key={r}
              className={filterRole === r ? "filter-btn active" : "filter-btn"}
              onClick={() => setFilterRole(r)}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Crew table */}
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Flights Done</th>
                <th>Experience</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.role}</td>
                  <td>
                    <span className={
                      "status-badge " +
                      (c.status === "Available" ? "status-green" :
                        c.status === "On Duty" ? "status-blue" : "status-orange")
                    }>
                      {c.status}
                    </span>
                  </td>
                  <td>{c.flights}</td>
                  <td>{c.experience}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CrewMembers;
