import { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { apiFetch } from "../api.js";
import Navbar from "../components/Navbar";

function Schedule() {
  const { schedules, setSchedules, crewMembers } = useContext(AppContext);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ flight: "", from: "", to: "", date: "", time: "", crew: "" });
  const [error, setError] = useState("");

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleAddSchedule(e) {
    e.preventDefault();

    if (!formData.flight || !formData.from || !formData.to || !formData.date || !formData.time || !formData.crew) {
      setError("Please fill in all fields.");
      return;
    }

    const payload = {
      flight: formData.flight,
      from: formData.from,
      to: formData.to,
      date: formData.date,
      time: formData.time,
      crew: formData.crew,
    };

    try {
      const response = await apiFetch("/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const newSchedule = await response.json();
      if (!response.ok) {
        setError(newSchedule.error || "Unable to add schedule.");
        return;
      }

      setSchedules([...schedules, newSchedule]);
      setFormData({ flight: "", from: "", to: "", date: "", time: "", crew: "" });
      setError("");
      setShowForm(false);
    } catch (err) {
      setError("Server error. Try again later.");
      console.error(err);
    }
  }

  // Available crew names for dropdown
  const availableCrew = crewMembers.filter((c) => c.status === "Available").map((c) => c.name);

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <h3>Flight Schedule</h3>
            <p className="page-subtitle">View and assign crew to flights</p>
          </div>
          <button className="btn-primary" style={{ width: "auto", padding: "8px 18px" }} onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ Add Flight"}
          </button>
        </div>

        {/* Add schedule form */}
        {showForm && (
          <div className="form-card" style={{ marginBottom: "20px" }}>
            <h4 style={{ marginBottom: "16px" }}>Assign New Flight</h4>
            <form onSubmit={handleAddSchedule}>
              <div className="form-row">
                <div className="form-group">
                  <label>Flight Number</label>
                  <input type="text" name="flight" placeholder="e.g. AI-201" value={formData.flight} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>From</label>
                  <input type="text" name="from" placeholder="Departure city" value={formData.from} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>To</label>
                  <input type="text" name="to" placeholder="Arrival city" value={formData.to} onChange={handleChange} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" name="date" value={formData.date} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input type="time" name="time" value={formData.time} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Assign Crew</label>
                  <select name="crew" value={formData.crew} onChange={handleChange} className="form-select">
                    <option value="">Select crew member</option>
                    {availableCrew.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>
              {error && <p className="error-msg">{error}</p>}
              <button type="submit" className="btn-primary" style={{ width: "auto", padding: "8px 20px" }}>Assign Flight</button>
            </form>
          </div>
        )}

        {/* Schedule table */}
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Flight</th>
                <th>From</th>
                <th>To</th>
                <th>Date</th>
                <th>Time</th>
                <th>Assigned Crew</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.flight}</strong></td>
                  <td>{s.from}</td>
                  <td>{s.to}</td>
                  <td>{s.date}</td>
                  <td>{s.time}</td>
                  <td>{s.crew}</td>
                  <td>
                    <span className={"status-badge " + (s.status === "Boarding" ? "status-blue" : "status-green")}>
                      {s.status}
                    </span>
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

export default Schedule;
