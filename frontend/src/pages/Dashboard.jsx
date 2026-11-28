import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", priority: "Medium", dueDate: "" });
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get("/api/tasks");
      setTasks(res.data);
    } catch {
      logout();
    }
  };

  useEffect(() => { load(); }, []);

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await api.post("/api/tasks", { ...form, dueDate: form.dueDate || undefined });
    setForm({ title: "", description: "", priority: "Medium", dueDate: "" });
    load();
  };

  const toggle = async (t) => {
    await api.put(`/api/tasks/${t._id}`, { status: t.status === "Done" ? "Pending" : "Done" });
    load();
  };

  // NEW: delete se pehle confirm
  const remove = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    await api.delete(`/api/tasks/${id}`);
    load();
  };

  // NEW: task counter + progress
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === "Done").length;
  const pendingCount = total - doneCount;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const shown = tasks
    .filter((t) => filter === "All" || t.status === filter)
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="dash">
      <div className="top">
        <h2>✨ TaskFlow - Hi {localStorage.getItem("name")} 👋</h2>
        <button onClick={logout}>Logout</button>
      </div>

      {/* NEW: Stats + Progress bar */}
      <div className="stats">
        <div className="stats-row">
          <div className="stat"><h3>{total}</h3><span>Total</span></div>
          <div className="stat"><h3>{pendingCount}</h3><span>Pending</span></div>
          <div className="stat"><h3>{doneCount}</h3><span>Done</span></div>
        </div>
        <div className="progress">
          <div className="progress-fill" style={{ width: `${percent}%` }}></div>
        </div>
        <small>{percent}% completed</small>
      </div>

      <form className="add" onSubmit={addTask}>
        <input placeholder="Task title" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input placeholder="Description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <select value={form.priority}
          onChange={(e) => setForm({ ...form, priority: e.target.value })}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <input type="date" value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        <button type="submit">+ Add</button>
      </form>

      <div className="filters">
        <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        {["All", "Pending", "Done"].map((f) => (
          <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {shown.length === 0 && <p className="empty">No tasks found. Add your first task! 🚀</p>}
      {shown.map((t) => (
        <div key={t._id} className={`task ${t.status === "Done" ? "done" : ""}`}>
          <div>
            <strong>{t.title}</strong>
            <span className={`tag ${t.priority}`}>{t.priority}</span>
            <p>{t.description}</p>
            {t.dueDate && <small>📅 Due: {t.dueDate.slice(0, 10)}</small>}
          </div>
          <div>
            <button onClick={() => toggle(t)}>{t.status === "Done" ? "Undo" : "✓ Done"}</button>
            <button className="delete-btn" onClick={() => remove(t._id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}