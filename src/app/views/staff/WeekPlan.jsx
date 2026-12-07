import { useMemo, useState } from "react";
import { CalendarDays, UploadCloud, FileText, Trash2, Eye, ListChecks } from "lucide-react";

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Returns the Monday of the week containing the given date, as "YYYY-MM-DD"
const getMondayISO = (date = new Date()) => {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
};

// Adds days to a "YYYY-MM-DD" string and returns a new "YYYY-MM-DD" string
const addDaysISO = (iso, days) => {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const formatDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatWeekRange = (weekStart) =>
  `${formatDate(weekStart)} – ${formatDate(addDaysISO(weekStart, 6))}`;

const BLOCKED_EXTENSIONS = [
  "exe", "msi", "msp", "bat", "cmd", "com", "scr", "pif", "cpl",
  "sh", "bash", "ps1", "vbs", "vbe", "wsf", "wsh", "hta",
  "jar", "dll", "app", "run", "bin", "reg", "lnk", "apk",
];

const getFileExtension = (name = "") => {
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
};

function WeekPlan() {
  const [weekStart, setWeekStart] = useState(getMondayISO());
  const [plans, setPlans] = useState([]);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Only the plans for the selected week are listed
  const weekPlans = useMemo(
    () => plans.filter((p) => p.weekStart === weekStart),
    [plans, weekStart]
  );

  const changeWeek = (days) => {
    setWeekStart((current) => addDaysISO(current, days));
    setSuccess("");
  };

  const handleFile = (selected) => {
    if (!selected) return;

    const extension = getFileExtension(selected.name);
    if (BLOCKED_EXTENSIONS.includes(extension)) {
      setError(`Files of type .${extension} are not allowed.`);
      setFile(null);
      return;
    }
    if (selected.size === 0) {
      setError("The selected file is empty.");
      setFile(null);
      return;
    }

    setError("");
    setSuccess("");
    setFile(selected);
    if (!title.trim()) {
      setTitle(selected.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const uploadPlan = (e) => {
    e.preventDefault();

    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    if (!title.trim()) {
      setError("Give the plan a title.");
      return;
    }

    // TODO: send to the backend here (see the note below) before adding it to the list
    setPlans((list) => [
      ...list,
      {
        id: makeId(),
        weekStart,
        title: title.trim(),
        notes: notes.trim(),
        fileName: file.name,
        url: URL.createObjectURL(file),
        uploadedAt: new Date().toISOString(),
      },
    ]);

    setTitle("");
    setNotes("");
    setFile(null);
    setError("");
    setSuccess("Weekly plan uploaded.");
  };

  const removePlan = (id) => {
    setPlans((list) => {
      const target = list.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return list.filter((p) => p.id !== id);
    });
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">LANBETHCARE</div>
          <h1>Weekly Activities Plan</h1>
          <p>Upload and view the activities plan for each week.</p>
        </div>
      </div>

      {/* Week selector */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          padding: 16,
          marginBottom: 16,
          borderRadius: 12,
          background: "#fff",
          border: "1px solid #e5e7eb",
        }}
      >
        <button type="button" className="outline small" onClick={() => changeWeek(-7)}>
          ← Previous week
        </button>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 600, display: "flex", gap: 6, alignItems: "center", justifyContent: "center" }}>
            <CalendarDays size={16} /> Week of {formatDate(weekStart)}
          </div>
          <small style={{ color: "#6b7280" }}>{formatWeekRange(weekStart)}</small>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="outline small" onClick={() => setWeekStart(getMondayISO())}>
            This week
          </button>
          <button type="button" className="outline small" onClick={() => changeWeek(7)}>
            Next week →
          </button>
        </div>
      </div>

      {/* Upload form */}
      <form
        onSubmit={uploadPlan}
        style={{ padding: 16, marginBottom: 16, borderRadius: 12, background: "#fff", border: "1px solid #e5e7eb" }}
      >
        <h3 style={{ margin: "0 0 12px", display: "flex", gap: 8, alignItems: "center" }}>
          <ListChecks size={18} /> Upload plan for this week
        </h3>

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Plan title *</span>
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
              placeholder="e.g. Activities plan, week 50"
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Notes (optional)</span>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Outing on Wednesday"
            />
          </label>
        </div>

        <label className="upload-drop" style={{ marginTop: 12 }}>
          <UploadCloud size={18} />
          <span>
            {file ? (
              <>
                <b>{file.name}</b> selected. Click to change
              </>
            ) : (
              <>
                <b>Click to browse</b> or drag a file in
              </>
            )}
          </span>
          <input type="file" onChange={(e) => handleFile(e.target.files[0])} />
        </label>

        {error && <small style={{ color: "#dc2626", display: "block", marginTop: 8 }}>{error}</small>}
        {success && <small style={{ color: "#059669", display: "block", marginTop: 8 }}>{success}</small>}

        <div style={{ marginTop: 12 }}>
          <button type="submit" className="primary">
            <UploadCloud size={14} /> Upload Plan
          </button>
        </div>
      </form>

      {/* Plans for the selected week */}
      <div style={{ padding: 16, borderRadius: 12, background: "#fff", border: "1px solid #e5e7eb" }}>
        <h3 style={{ margin: "0 0 12px" }}>
          Plans for this week{" "}
          <span style={{ color: "#6b7280", fontWeight: 400 }}>({weekPlans.length})</span>
        </h3>

        {weekPlans.length === 0 && (
          <p className="section-empty">No plan uploaded for this week yet.</p>
        )}

        {weekPlans.length > 0 && (
          <div className="upload-list">
            {weekPlans.map((plan) => (
              <div className="upload-card" key={plan.id}>
                <div className="upload-card-top">
                  <FileText size={15} />
                  <span className="upload-name">{plan.title}</span>
                  <a href={plan.url} target="_blank" rel="noreferrer" style={{ display: "flex", gap: 4, alignItems: "center" }}>
                    <Eye size={14} /> View
                  </a>
                  <button
                    type="button"
                    className="upload-remove"
                    onClick={() => removePlan(plan.id)}
                    aria-label={`Remove ${plan.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <small style={{ color: "#6b7280" }}>
                  {plan.fileName}
                  {plan.notes && ` · ${plan.notes}`}
                </small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default WeekPlan;