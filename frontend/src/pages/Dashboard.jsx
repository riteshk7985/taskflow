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

  const remove = async (id) => {
    await api.delete(`/api/tasks/${id}`);
    load();
  };

  const shown = tasks
    .filter((t) => filter === "All" || t.status === filter)
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="dash">
      <div className="top">
        <h2>TaskFlow - Hi {localStorage.getItem("name")}</h2>
        <button onClick={logout}>Logout</button>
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
        <button type="submit">Add</button>
      </form>

      <div className="filters">
        <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        {["All", "Pending", "Done"].map((f) => (
          <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {shown.length === 0 && <p>No tasks found.</p>}
      {shown.map((t) => (
        <div key={t._id} className={`task ${t.status === "Done" ? "done" : ""}`}>
          <div>
            <strong>{t.title}</strong>
            <span className={`tag ${t.priority}`}>{t.priority}</span>
            <p>{t.description}</p>
            {t.dueDate && <small>Due: {t.dueDate.slice(0, 10)}</small>}
          </div>
          <div>
            <button onClick={() => toggle(t)}>{t.status === "Done" ? "Undo" : "Done"}</button>
            <button onClick={() => remove(t._id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}