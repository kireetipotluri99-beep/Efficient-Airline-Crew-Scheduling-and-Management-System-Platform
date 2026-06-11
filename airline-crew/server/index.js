import express from "express";
import cors from "cors";

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const users = [
  { id: 1, name: "Admin", email: "admin@airline.com", password: "admin123", role: "Admin" },
];

const crewMembers = [
  { id: 1, name: "Ravi Kumar", role: "Pilot", status: "Available", flights: 42, experience: "8 yrs" },
  { id: 2, name: "Priya Sharma", role: "Co-Pilot", status: "On Duty", flights: 28, experience: "4 yrs" },
  { id: 3, name: "Anita Rao", role: "Flight Attendant", status: "Available", flights: 65, experience: "6 yrs" },
  { id: 4, name: "Suresh Nair", role: "Flight Attendant", status: "On Leave", flights: 53, experience: "5 yrs" },
  { id: 5, name: "Deepa Menon", role: "Pilot", status: "Available", flights: 91, experience: "12 yrs" },
  { id: 6, name: "Karan Singh", role: "Co-Pilot", status: "On Duty", flights: 19, experience: "2 yrs" },
];

const formatDate = (offset = 0) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + offset);
  return dt.toISOString().slice(0, 10);
};

const schedules = [
  { id: 1, flight: "AI-202", from: "Hyderabad", to: "Delhi", date: formatDate(0), time: "06:00", crew: "Ravi Kumar, Priya Sharma", status: "Scheduled" },
  { id: 2, flight: "AI-315", from: "Delhi", to: "Mumbai", date: formatDate(0), time: "09:30", crew: "Deepa Menon, Karan Singh", status: "Boarding" },
  { id: 3, flight: "AI-118", from: "Mumbai", to: "Bangalore", date: formatDate(0), time: "13:00", crew: "Ravi Kumar, Anita Rao", status: "Scheduled" },
  { id: 4, flight: "AI-447", from: "Bangalore", to: "Chennai", date: formatDate(1), time: "07:15", crew: "Deepa Menon, Anita Rao", status: "Scheduled" },
  { id: 5, flight: "AI-509", from: "Chennai", to: "Hyderabad", date: formatDate(1), time: "11:45", crew: "Karan Singh, Priya Sharma", status: "Scheduled" },
];

const leaveRequests = [
  { id: 1, name: "Suresh Nair", role: "Flight Attendant", from: "2026-05-28", to: "2026-06-05", reason: "Medical leave", status: "Approved" },
  { id: 2, name: "Priya Sharma", role: "Co-Pilot", from: "2026-06-10", to: "2026-06-14", reason: "Personal", status: "Pending" },
  { id: 3, name: "Anita Rao", role: "Flight Attendant", from: "2026-06-20", to: "2026-06-22", reason: "Family function", status: "Pending" },
];

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = users.find((item) => item.email === email && item.password === password);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  return res.json({ user: { name: user.name, email: user.email, role: user.role } });
});

app.post("/api/auth/signup", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }

  const existing = users.find((item) => item.email === email);
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const newUser = { id: users.length + 1, name, email, password, role: "Admin" };
  users.push(newUser);
  return res.status(201).json({ user: { name: newUser.name, email: newUser.email, role: newUser.role } });
});

app.get("/api/crew", (req, res) => {
  res.json(crewMembers);
});

app.post("/api/crew", (req, res) => {
  const { name, role, experience } = req.body;
  if (!name || !role || !experience) {
    return res.status(400).json({ error: "Name, role and experience are required." });
  }

  const newCrew = {
    id: crewMembers.length + 1,
    name,
    role,
    status: "Available",
    flights: 0,
    experience,
  };

  crewMembers.push(newCrew);
  res.status(201).json(newCrew);
});

app.get("/api/schedules", (req, res) => {
  res.json(schedules);
});

app.post("/api/schedules", (req, res) => {
  const { flight, from, to, date, time, crew } = req.body;
  if (!flight || !from || !to || !date || !time || !crew) {
    return res.status(400).json({ error: "All schedule details are required." });
  }

  const newSchedule = {
    id: schedules.length + 1,
    flight,
    from,
    to,
    date,
    time,
    crew,
    status: "Scheduled",
  };

  schedules.push(newSchedule);
  res.status(201).json(newSchedule);
});

app.get("/api/leave", (req, res) => {
  res.json(leaveRequests);
});

app.post("/api/leave", (req, res) => {
  const { name, role, from, to, reason } = req.body;
  if (!name || !from || !to || !reason) {
    return res.status(400).json({ error: "Leave request must include name, dates, and reason." });
  }

  const newRequest = {
    id: leaveRequests.length + 1,
    name,
    role: role || "Crew",
    from,
    to,
    reason,
    status: "Pending",
  };

  leaveRequests.push(newRequest);
  res.status(201).json(newRequest);
});

app.patch("/api/leave/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const request = leaveRequests.find((item) => item.id === id);
  if (!request) {
    return res.status(404).json({ error: "Leave request not found." });
  }

  if (!status || !["Approved", "Rejected", "Pending"].includes(status)) {
    return res.status(400).json({ error: "Invalid leave status." });
  }

  request.status = status;
  res.json(request);
});

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
