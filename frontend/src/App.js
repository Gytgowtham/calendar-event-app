import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:8000";

const MONTHS = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export default function App() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [events, setEvents] = useState([]);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit' | 'view'
  const [selected, setSelected] = useState(null); // event being edited/viewed
  const [selectedDate, setSelectedDate] = useState(""); // date clicked
  const [form, setForm] = useState({ title: "", description: "", date: "" });
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchEvents = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/events`);
      setEvents(data);
    } catch {
      showToast("Failed to load events", "error");
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  // Calendar grid
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const pad = (n) => String(n).padStart(2, "0");
  const dateStr = (d) => `${year}-${pad(month + 1)}-${pad(d)}`;
  const eventsOnDate = (d) => events.filter(e => e.date === dateStr(d));

  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const openCreate = (date = "") => {
    setForm({ title: "", description: "", date });
    setErrors({});
    setModal("create");
  };

  const openEdit = (e, ev) => {
    e.stopPropagation();
    setSelected(ev);
    setForm({ title: ev.title, description: ev.description || "", date: ev.date });
    setErrors({});
    setModal("edit");
  };

  const openView = (ev) => {
    setSelected(ev);
    setModal("view");
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.date) errs.date = "Date is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (modal === "create") {
        await axios.post(`${API}/events`, form);
        showToast("Event created!");
      } else {
        await axios.put(`${API}/events/${selected.id}`, form);
        showToast("Event updated!");
      }
      fetchEvents();
      setModal(null);
    } catch {
      showToast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm("Delete this event?")) return;
    try {
      await axios.delete(`${API}/events/${id}`);
      showToast("Event deleted");
      fetchEvents();
      setModal(null);
    } catch {
      showToast("Delete failed", "error");
    }
  };

  return (
    <div className="app">
      {/* Toast */}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">◈</span>
            <span className="logo-text">EventFlow</span>
          </div>
          <button className="btn-primary" onClick={() => openCreate("")}>
            <span>+</span> New Event
          </button>
        </div>
      </header>

      <main className="main">
        {/* Calendar Nav */}
        <div className="cal-nav">
          <button className="nav-btn" onClick={prevMonth}>‹</button>
          <h2 className="cal-title">
            <span className="month-name">{MONTHS[month]}</span>
            <span className="year-num">{year}</span>
          </h2>
          <button className="nav-btn" onClick={nextMonth}>›</button>
          <button className="today-btn" onClick={() => { setMonth(today.getMonth()); setYear(today.getFullYear()); }}>
            Today
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="calendar">
          <div className="day-labels">
            {DAYS.map(d => <div key={d} className="day-label">{d}</div>)}
          </div>
          <div className="grid">
            {cells.map((d, i) => (
              <div
                key={i}
                className={`cell ${d ? "cell-active" : "cell-empty"} ${d && isToday(d) ? "cell-today" : ""}`}
                onClick={() => d && openCreate(dateStr(d))}
              >
                {d && (
                  <>
                    <span className="cell-num">{d}</span>
                    <div className="event-chips">
                      {eventsOnDate(d).map(ev => (
                        <div
                          key={ev.id}
                          className="chip"
                          onClick={e => { e.stopPropagation(); openView(ev); }}
                          title={ev.title}
                        >
                          <span className="chip-dot"></span>
                          <span className="chip-text">{ev.title}</span>
                          <button className="chip-edit" onClick={e => openEdit(e, ev)} title="Edit">✎</button>
                          <button className="chip-del" onClick={e => handleDelete(ev.id, e)} title="Delete">×</button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Modal */}
      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>×</button>

            {modal === "view" && selected && (
              <div className="modal-view">
                <div className="view-badge">{selected.date}</div>
                <h2 className="view-title">{selected.title}</h2>
                <p className="view-desc">{selected.description || "No description provided."}</p>
                <div className="view-actions">
                  <button className="btn-secondary" onClick={e => openEdit(e, selected)}>Edit</button>
                  <button className="btn-danger" onClick={e => handleDelete(selected.id, e)}>Delete</button>
                </div>
              </div>
            )}

            {(modal === "create" || modal === "edit") && (
              <form className="modal-form" onSubmit={handleSubmit}>
                <h2 className="modal-heading">
                  {modal === "create" ? "Create Event" : "Edit Event"}
                </h2>

                <div className="field">
                  <label>Title <span className="req">*</span></label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Enter event title"
                    className={errors.title ? "input-err" : ""}
                  />
                  {errors.title && <span className="err-msg">{errors.title}</span>}
                </div>

                <div className="field">
                  <label>Date <span className="req">*</span></label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className={errors.date ? "input-err" : ""}
                  />
                  {errors.date && <span className="err-msg">{errors.date}</span>}
                </div>

                <div className="field">
                  <label>Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Optional description..."
                    rows={4}
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? "Saving..." : modal === "create" ? "Create Event" : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
