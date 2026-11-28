import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";
import api from "../api";

// Feature 2: Smart priority keywords
const HIGH_WORDS = ["urgent", "exam", "today", "asap", "important", "deadline", "test"];
const smartPriority = (title, current) => {
  const t = title.toLowerCase();
  return HIGH_WORDS.some((w) => t.includes(w)) ? "High" : current;
};

// Feature 8: Time-wise greeting
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning ☀️";
  if (h < 17) return "Good Afternoon 🌤️";
  if (h < 21) return "Good Evening 🌇";
  return "Good Night 🌙";
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", priority: "Medium", dueDate: "" });
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [listening, setListening] = useState(false);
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

  // Feature 5: Confetti jab saare tasks Done ho jayein
  const toggle = async (t) => {
    const newStatus = t.status === "Done" ? "Pending" : "Done";
    await api.put(`/api/tasks/${t._id}`, { status: newStatus });
    const othersDone = tasks.filter((x) => x._id !== t._id).every((x) => x.status === "Done");
    if (newStatus === "Done" && othersDone) {
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
    }
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    await api.delete(`/api/tasks/${id}`);
    load();
  };

  // Feature 1: Voice se task add
  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-IN";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setForm((f) => ({ ...f, title: text, priority: smartPriority(text, f.priority) }));
    };
    rec.start();
  };

  // Feature 4: Export to Excel (CSV)
  const exportCSV = () => {
    if (tasks.length === 0) {
      alert("No tasks to export!");
      return;
    }
    const header = ["Title", "Description", "Priority", "Status", "Due Date"];
    const rows = tasks.map((t) => [
      t.title,
      t.description || "",
      t.priority,
      t.status,
      t.dueDate ? t.dueDate.slice(0, 10) : "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "taskflow-tasks.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === "Done").length;
  const pendingCount = total - doneCount;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const isSmartHigh = HIGH_WORDS.some((w) => form.title.toLowerCase().includes(w));

  const shown = tasks
    .filter((t) => filter === "All" || t.status === filter)
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="dash">
      <div className="top">
        <div>
          <h2>✨ TaskFlow</h2>
          <p className="greeting">{getGreeting()}, {localStorage.getItem("name")}!</p>
        </div>
        <div className="top-actions">
          <button className="export-btn" onClick={exportCSV}>📥 Export</button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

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
        <input placeholder="Task title (or use 🎤)" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value, priority: smartPriority(e.target.value, form.priority) })} />
        <button type="button" className={`mic-btn ${listening ? "listening" : ""}`} onClick={startVoice}>🎤</button>
        <input placeholder="Description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <select value={form.priority}
          onChange={(e) => setForm({ ...form, priority: e.target.value })}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <input type="date" value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        <button type="submit">+ Add</button>
        {isSmartHigh && <small className="smart-hint">🤖 Smart AI: important word detected, priority set to High</small>}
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