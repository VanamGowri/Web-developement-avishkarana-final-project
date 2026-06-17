import { useEffect, useState, useCallback } from "react";
import { useApp } from "../../context/AppContext";

const API = "http://localhost:8081/workout";

export default function WorkoutPlansPage() {
  const { currentUser, getTrainer } = useApp();
  const [plan, setPlan]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [editing, setEditing]   = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving]     = useState(false);
  const [saveMsg, setSaveMsg]   = useState("");

  const fetchPlan = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch(`${API}/all`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const all = await res.json();
      setPlan(all.find(p => parseInt(p.memberId) === parseInt(currentUser?.id)) || null);
    } catch {
      setError("Could not load workout plan. Make sure the backend is running on port 8086.");
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id]);

  useEffect(() => { fetchPlan(); }, [fetchPlan]);

  const handleSave = async () => {
    if (!editForm.title || !editForm.description) return;
    setSaving(true); setSaveMsg("");
    try {
      const res = await fetch(`${API}/update/${plan.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...plan, ...editForm }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const updated = await res.json();
      setPlan(updated); setEditing(false);
      setSaveMsg("Plan updated successfully!");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (e) {
      setSaveMsg("❌ " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const trainer = plan ? getTrainer(plan.trainerId) : null;
  const dc = d => d === "Easy" ? "#10b981" : d === "Medium" ? "#f59e0b" : "#ef4444";
  const db = d => d === "Easy" ? "#d1fae5" : d === "Medium" ? "#fef3c7" : "#fee2e2";

  if (loading) return (
    <div>
      <div className="page-header"><h1>My Workout Plan</h1><p>Your personalised training programme.</p></div>
      <div className="card wp-empty-card"><div className="wp-empty-icon">⏳</div><p className="wp-empty-text">Loading from backend…</p></div>
    </div>
  );

  if (error) return (
    <div>
      <div className="page-header"><h1>My Workout Plan</h1></div>
      <div className="alert alert-error">⚠️ {error}</div>
    </div>
  );

  if (!plan) return (
    <div>
      <div className="page-header"><h1>My Workout Plan</h1><p>Your personalised training programme.</p></div>
      <div className="card wp-empty-card">
        <div className="wp-empty-icon">📋</div>
        <h3 className="wp-empty-title">No Workout Plan Yet</h3>
        <p className="wp-empty-text">Once an admin assigns a trainer to you and your trainer creates a workout plan, it will appear here.</p>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header"><h1>My Workout Plan</h1><p>Personalised by your trainer.</p></div>

      {saveMsg && <div className={`alert ${saveMsg.startsWith("❌") ? "alert-error" : "alert-success"}`}>{saveMsg.startsWith("❌") ? saveMsg : `✅ ${saveMsg}`}</div>}

      <div className="wp-grid">
        <div className="card">
          {!editing ? (
            <>
              <div className="wp-plan-header">
                <div>
                  <h2 className="wp-plan-title">{plan.title}</h2>
                  <p className="wp-plan-date">Created on {plan.createdAt}</p>
                </div>
                <div className="wp-plan-header-right">
                  <span className="wp-difficulty-badge" style={{ background: db(plan.difficulty), color: dc(plan.difficulty) }}>{plan.difficulty}</span>
                  <button className="wp-edit-btn" onClick={() => { setEditForm({ title: plan.title, description: plan.description, difficulty: plan.difficulty }); setEditing(true); }}>✏️ Edit</button>
                </div>
              </div>
              <div className="wp-description-box">
                <h4 className="wp-description-label">Plan Description</h4>
                <p className="wp-description-text">{plan.description}</p>
              </div>
            </>
          ) : (
            <>
              <h3 className="wp-edit-heading">Edit Workout Plan</h3>
              <div className="input-group"><label>Plan Title</label><input value={editForm.title} onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div className="input-group"><label>Plan Description</label><textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} rows={5} className="wp-textarea" /></div>
              <div className="input-group">
                <label>Difficulty</label>
                <select value={editForm.difficulty} onChange={e => setEditForm(p => ({ ...p, difficulty: e.target.value }))}>
                  <option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option>
                </select>
              </div>
              <div className="wp-btn-row">
                <button onClick={handleSave} disabled={saving} className={`wp-save-btn ${saving ? "wp-save-btn--disabled" : ""}`}>{saving ? "Saving…" : "💾 Save Changes"}</button>
                <button onClick={() => setEditing(false)} className="wp-cancel-btn">Cancel</button>
              </div>
            </>
          )}
        </div>

        <div className="wp-side">
          <div className="card">
            <h4 className="wp-side-label">Your Trainer</h4>
            {trainer ? (
              <div className="wp-trainer-row">
                <div className="wp-trainer-avatar">{trainer.photo}</div>
                <div><div className="wp-trainer-name">{trainer.username}</div><div className="wp-trainer-specialty">{trainer.specialty}</div></div>
              </div>
            ) : <p className="wp-none">—</p>}
          </div>
          <div className="card">
            <h4 className="wp-side-label">Plan Stats</h4>
            <div className="wp-stats">
              <div className="wp-stat-row"><span className="wp-stat-key">Plan ID</span><span className="wp-stat-val">#{plan.id}</span></div>
              <div className="wp-stat-row"><span className="wp-stat-key">Difficulty</span><span className="wp-stat-val" style={{ color: dc(plan.difficulty) }}>{plan.difficulty}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
