import { useState, useEffect, useCallback } from "react";
import { useApp } from "../../context/AppContext";

const API = "http://localhost:8081/workout";

export default function CreateWorkoutPage() {
  const { currentUser, getTrainerAssignments, members } = useApp();

  // Only members assigned to this trainer by admin
  const myAssignments = getTrainerAssignments(currentUser?.id);
  const assignedMembers = myAssignments.map(a => members.find(m => m.id === a.memberId)).filter(Boolean);

  const [allPlans, setAllPlans]         = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [fetchError, setFetchError]     = useState("");

  const [form, setForm]               = useState({ memberId: "", title: "", description: "", difficulty: "Medium" });
  const [submitting, setSubmitting]   = useState(false);
  const [success, setSuccess]         = useState("");
  const [submitError, setSubmitError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm]   = useState({});
  const [saving, setSaving]       = useState(false);
  const [editMsg, setEditMsg]     = useState("");

  // GET /workout/all → filter by trainerId
  const fetchPlans = useCallback(async () => {
    setLoadingPlans(true); setFetchError("");
    try {
      const res  = await fetch(`${API}/all`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      setAllPlans(data.filter(p => parseInt(p.trainerId) === parseInt(currentUser?.id)));
    } catch {
      setFetchError("Could not load plans from backend.");
    } finally {
      setLoadingPlans(false);
    }
  }, [currentUser?.id]);

  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  // POST /workout/add
  const handleSubmit = async () => {
    if (!form.memberId || !form.title || !form.description) return;
    setSubmitting(true); setSubmitError("");
    try {
      const res = await fetch(`${API}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:       form.title,
          description: form.description,
          difficulty:  form.difficulty,
          memberId:    parseInt(form.memberId),
          trainerId:   parseInt(currentUser.id),
        }),
      });
      if (!res.ok) throw new Error(`Create failed ${res.status}`);
      const created = await res.json();
      setAllPlans(prev => [...prev, created]);
      setSuccess(`Workout plan "${form.title}" created!`);
      setForm({ memberId: "", title: "", description: "", difficulty: "Medium" });
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setSubmitError("❌ " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (plan) => {
    setEditingId(plan.id);
    setEditForm({ title: plan.title, description: plan.description, difficulty: plan.difficulty });
    setEditMsg("");
  };

  // PUT /workout/update/{id}
  const handleUpdate = async (plan) => {
    setSaving(true); setEditMsg("");
    try {
      const res = await fetch(`${API}/update/${plan.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...plan, ...editForm }),
      });
      if (!res.ok) throw new Error(`Update failed ${res.status}`);
      const updated = await res.json();
      setAllPlans(prev => prev.map(p => p.id === updated.id ? updated : p));
      setEditingId(null);
      setEditMsg("✅ Plan updated!");
      setTimeout(() => setEditMsg(""), 3000);
    } catch (err) {
      setEditMsg("❌ " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const myPlans   = allPlans;
  const canSubmit = !submitting && form.memberId && form.title && form.description;

  return (
    <div>
      <div className="page-header">
        <h1>Create Workout Plan</h1>
        <p>Build a personalised plan for an assigned member.</p>
      </div>

      {success     && <div className="alert alert-success">✅ {success}</div>}
      {submitError && <div className="alert alert-error">{submitError}</div>}
      {editMsg     && <div className={`alert ${editMsg.startsWith("❌") ? "alert-error" : "alert-success"}`}>{editMsg}</div>}
      {fetchError  && <div className="alert alert-error">⚠️ {fetchError}</div>}

      {/* No assigned members */}
      {assignedMembers.length === 0 && (
        <div className="card cw-empty-card">
          <div className="cw-empty-icon">👥</div>
          <p className="cw-empty-text">Admin nundi members assign avvadam ledu. Admin members assign chesina tarvata workout plan create cheyyavacchu.</p>
        </div>
      )}

      {assignedMembers.length > 0 && (
        <div className="cw-grid">
          {/* ── Create form ── */}
          <div className="card">
            <h3 className="cw-form-heading">New Workout Plan</h3>

            <div className="input-group">
              <label>Member</label>
              <select name="memberId" value={form.memberId} onChange={handleChange}>
                <option value="">Select a member...</option>
                {assignedMembers.map(member => {
                  const hasPlan = myPlans.find(p => parseInt(p.memberId) === parseInt(member.id));
                  return (
                    <option key={member.id} value={member.id}>
                      {member.username} {hasPlan ? "(has plan)" : ""}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="input-group">
              <label>Plan Title</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. 8-Week Strength Builder" />
            </div>

            <div className="input-group">
              <label>Plan Description</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                placeholder="Describe the exercises, schedule, sets, reps, and goals..."
                rows={5} className="cw-textarea" />
            </div>

            <div className="input-group">
              <label>Difficulty Level</label>
              <select name="difficulty" value={form.difficulty} onChange={handleChange}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <button onClick={handleSubmit} disabled={!canSubmit}
              className={`cw-submit-btn ${canSubmit ? "cw-submit-btn--active" : "cw-submit-btn--disabled"}`}>
              {submitting ? "Creating…" : "✏️ Create & Send Plan"}
            </button>
          </div>

          {/* ── Plans from backend ── */}
          <div className="card">
            <div className="cw-plans-header">
              <h3>Plans Created</h3>
              <button onClick={fetchPlans} className="cw-refresh-btn">🔄 Refresh</button>
            </div>

            {loadingPlans ? (
              <div className="cw-status-box"><div className="cw-status-icon">⏳</div>Loading…</div>
            ) : myPlans.length === 0 ? (
              <div className="cw-status-box"><div className="cw-status-icon">📋</div>No plans yet.</div>
            ) : (
              <div className="cw-plan-list">
                {myPlans.map(plan => {
                  const member    = assignedMembers.find(m => parseInt(m.id) === parseInt(plan.memberId));
                  const isEditing = editingId === plan.id;
                  return (
                    <div key={plan.id} className="cw-plan-item">
                      {!isEditing ? (
                        <>
                          <div className="cw-plan-item-header">
                            <div>
                              <div className="cw-plan-title">{plan.title}</div>
                              <div className="cw-plan-member">For: {member?.username || `Member #${plan.memberId}`}</div>
                            </div>
                            <button onClick={() => openEdit(plan)} className="cw-inline-edit-btn">✏️ Edit</button>
                          </div>
                          <span className={`badge badge-${plan.difficulty === "Easy" ? "green" : plan.difficulty === "Medium" ? "yellow" : "gray"}`}>
                            {plan.difficulty}
                          </span>
                        </>
                      ) : (
                        <div>
                          <div className="input-group cw-edit-field">
                            <label>Title</label>
                            <input value={editForm.title} onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} />
                          </div>
                          <div className="input-group cw-edit-field">
                            <label>Description</label>
                            <textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} rows={3} className="cw-edit-textarea" />
                          </div>
                          <div className="input-group cw-edit-field">
                            <label>Difficulty</label>
                            <select value={editForm.difficulty} onChange={e => setEditForm(p => ({ ...p, difficulty: e.target.value }))}>
                              <option value="Easy">Easy</option>
                              <option value="Medium">Medium</option>
                              <option value="Hard">Hard</option>
                            </select>
                          </div>
                          <div className="cw-edit-btn-row">
                            <button onClick={() => handleUpdate(plan)} disabled={saving}
                              className={`cw-save-btn ${saving ? "cw-save-btn--disabled" : ""}`}>
                              {saving ? "Saving…" : "💾 Save"}
                            </button>
                            <button onClick={() => setEditingId(null)} className="cw-cancel-btn">Cancel</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}