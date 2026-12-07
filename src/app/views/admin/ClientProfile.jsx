 import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Cake,
  MapPin,
  UserRound,
  FileHeart,
  Pill,
  Heart,
  CalendarClock,
  ShieldAlert,
  FolderOpen,
  Users,
  ClipboardList,
  Utensils,
  Clock,
  FileText,
  Download,
  ShieldCheck,
  UserPlus,
  Search,
  Stethoscope
} from "lucide-react";
import { useData } from "../../../context/DataContext.jsx";
import "./ClientProfile.css";
import { CLIENT_TABS, CATEGORY_CONFIG } from "../../../config/clientTabs";

// Map each key to an icon. Keys not listed here use the fallback.
const TAB_ICONS = {
  personal: UserRound,
  medical: FileHeart,
  foodIntake: Utensils,
  medications: Pill,
  activities: Heart,
  daily: CalendarClock,
  allergies: ShieldAlert,
  documents: FolderOpen,
  family: Users,
  professionals: Stethoscope,
  reports: ClipboardList,
};
const TABS = [
  { key: "personal", label: "Personal Info", icon: UserRound },
  { key: "medical", label: "Medical History", icon: FileHeart },
  { key: "foodIntake", label: "Food Intake", icon: Utensils },
  { key: "medications", label: "Medications", icon: Pill },
  { key: "activities", label: "Favorite Activities", icon: Heart },
  { key: "daily", label: "Daily Care", icon: CalendarClock },
  { key: "allergies", label: "Allergies", icon: ShieldAlert },
  { key: "documents", label: "Document", icon: FolderOpen },
  { key: "family", label: "Family & Emergency Contact", icon: Users },
  { key: "professionals", label: "Professionals", icon: Stethoscope },
  { key: "reports", label: "View Report", icon: ClipboardList },
];

function formatTime(value) {
  if (!value) return null;
  const [h, m] = value.split(":");
  const hour = Number(h);
  if (Number.isNaN(hour)) return value;
  const period = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(twelveHour).padStart(2, "0")}:${m} ${period}`;
}

// Formats a Date, ISO string, or date-only string as "17 September 2026"
// without shifting a day due to timezone conversion.
function formatDate(value) {
  if (!value) return null;
  const isoDateOnly = typeof value === "string" ? value.slice(0, 10) : null;
  const date = isoDateOnly ? new Date(`${isoDateOnly}T00:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const diff = Date.now() - birth.getTime();
  const age = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  return age >= 0 ? age : null; // guard against a future DOB
}

function ClientProfile() {
  const nav = useNavigate();

  const { data, setData, deleteClient } = useData();
  const [activeTab, setActiveTab] = useState("personal");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [staff, setStaff] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState("");
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [assigningStaff, setAssigningStaff] = useState(false);
  const [staffError, setStaffError] = useState("");
  const [assignSuccess, setAssignSuccess] = useState("");
  const { id } = useParams();

  const client =
    data.clients.find((c) => c.clientId === id) ||
    data.clients.find((c) => c._id === id);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        setLoadingStaff(true);
        setStaffError("");

        const token = localStorage.getItem("lanbeth-auth-token");

        if (!token) {
          setStaffError("You are not authenticated.");
          return;
        }

        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/staff`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.message || result?.error || "Failed to fetch staff.");
        }

        setStaff(result.staff || result.data || result || []);
      } catch (error) {
        console.error("Fetch staff error:", error);
        setStaffError(error.message || "Unable to load staff.");
      } finally {
        setLoadingStaff(false);
      }
    };

    fetchStaff();
  }, []);

  if (!client) {
    return (
      <div className="client-profile-page">
        <p>No client found.</p>
      </div>
    );
  }

  const age = getAge(client.dateOfBirth);

  const removeClient = async () => {
    try {
      await deleteClient(client._id || client.clientId);
      nav("/admin/clients");
    } catch (err) {
      console.error("Delete client error:", err);
    }
  };

  return (
    <div className="client-profile-page">
      <div className="page-head">
        <button className="icon-btn" onClick={() => nav("/admin/clients")} aria-label="Back to clients">
          <ArrowLeft size={18} />
        </button>
        <div>
          <div className="eyebrow">LANBETHCARE</div>
          <h1>Client Profile</h1>
          <p>View and manage client information.</p>
        </div>
      </div>

      <div className="client-hero">
        <div className="client-hero-main">
      <span className="client-avatar">
  {client.profilePhoto ? (
    <img src={client.profilePhoto} alt={client.fullName || client.name} />
  ) : (
    client.initials || getInitials(client.fullName || client.name)
  )}
</span>
          <div className="client-hero-id">
            <h2>{client.fullName}</h2>
            <span className="client-hero-code">Client ID: {client.clientId}</span>
             {client.localAuthorityNo && (
    <span className="client-hero-code">
      Local Authority No: {client.localAuthorityNo}
    </span>
  )}
            <div className="client-hero-meta">
              {age !== null && <span>{age} years old</span>}
              {client.gender && <span>{client.gender}</span>}
              {client.phone && (
                <span>
                  <Phone size={12} /> {client.phone}
                </span>
              )}
              {client.email && (
                <span>
                  <Mail size={12} /> {client.email}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="client-hero-actions">
          <button className="outline-light" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={14} />
            Delete
          </button>
          <button
            className="primary"
            onClick={() => nav(`/admin/edit-client/${client.clientId}`)}
          >
            <Pencil size={14} />
            Edit Profile
          </button>
        </div>
      </div>
      <AssignStaffSection
        client={client}
        staff={staff}
        loadingStaff={loadingStaff}
        selectedStaff={selectedStaff}
        setSelectedStaff={setSelectedStaff}
        assigningStaff={assigningStaff}
        setAssigningStaff={setAssigningStaff}
        staffError={staffError}
        setStaffError={setStaffError}
        assignSuccess={assignSuccess}
        setAssignSuccess={setAssignSuccess}
      />

      <div className="client-tabs" role="tablist">
  {CLIENT_TABS.map((tab) => {
         const Icon = TAB_ICONS[tab.key] || FolderOpen;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={active}
              className={`client-tab ${active ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* <div className="client-tab-panel">
        {activeTab === "personal" && <PersonalInfoTab client={client} />}
        {activeTab === "medical" && <MedicalHistoryTab client={client} />}
        {activeTab === "foodIntake" && <FoodIntakeTab client={client} />}
        {activeTab === "medications" && <MedicationsTab client={client} />}
        {activeTab === "activities" && <ActivitiesTab client={client} />}
        {activeTab === "daily" && <DailyCareTab client={client} />}
        {activeTab === "allergies" && <AllergiesTab client={client} />}
        {activeTab === "documents" && <DocumentsTab client={client} />}
        {activeTab === "family" && <FamilyTab client={client} />}
        {activeTab === "professionals" && <ProfessionalsTab client={client} />}
        {activeTab === "reports" && <ReportsTab client={client} />}
      </div> */}

      {/* {CLIENT_TABS.map((tab) => (
  <button
    key={tab.key}
    className={activeTab === tab.key ? "active" : ""}
    onClick={() => setActiveTab(tab.key)}
  >
    {tab.label}
  </button>
))} */}

      <div className="client-tab-panel">
  {activeTab === "personal" && <PersonalInfoTab client={client} />}
  {activeTab === "medical" && <MedicalHistoryTab client={client} />}
  {activeTab === "foodIntake" && <FoodIntakeTab client={client} />}
  {activeTab === "medications" && <MedicationsTab client={client} />}
  {activeTab === "activities" && <ActivitiesTab client={client} />}
  {activeTab === "daily" && <DailyCareTab client={client} />}
  {activeTab === "allergies" && <AllergiesTab client={client} />}

  {CATEGORY_CONFIG[activeTab] && (
    <CategoryDocumentsTab
      key={activeTab}
      client={client}
      category={activeTab}
      config={CATEGORY_CONFIG[activeTab]}
    />
  )}

  {activeTab === "documents" && <DocumentsTab client={client} />}
  {activeTab === "family" && <FamilyTab client={client} />}
  {activeTab === "professionals" && <ProfessionalsTab client={client} />}
  {activeTab === "reports" && <ReportsTab client={client} />}
</div>

      {confirmDelete && (
        <Modal title="Delete Client" onClose={() => setConfirmDelete(false)}>
          <ConfirmDelete
            name={client.fullName}
            onCancel={() => setConfirmDelete(false)}
            onConfirm={removeClient}
          />
        </Modal>
      )}
    </div>
  );
}

function AssignStaffSection({
  client,
  staff,
  loadingStaff,
  selectedStaff,
  setSelectedStaff,
  assigningStaff,
  setAssigningStaff,
  staffError,
  setStaffError,
  assignSuccess,
  setAssignSuccess,
}) {
  const currentStaff = client.assignedStaff || [];

  const assignStaff = async () => {
    if (!selectedStaff) {
      setStaffError("Please select a staff member.");
      return;
    }

    try {
      setAssigningStaff(true);
      setStaffError("");
      setAssignSuccess("");

      const token = localStorage.getItem("lanbeth-auth-token");

      if (!token) {
        setStaffError("You are not authenticated.");
        return;
      }

      const currentStaffIds = (client.assignedStaff || []).map(
        (member) => member._id || member.id || member.staffId || member
      );

      if (currentStaffIds.some((staffId) => staffId.toString() === selectedStaff.toString())) {
        setStaffError("This staff member is already assigned to this client.");
        return;
      }

      const updatedStaffIds = [...currentStaffIds, selectedStaff];

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/clients/${client._id}/assign-staff`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ staffIds: updatedStaffIds }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || result?.error || "Failed to assign staff.");
      }

      setAssignSuccess("Staff member assigned successfully.");
      setSelectedStaff("");

      if (result.client) {
        client.assignedStaff = result.client.assignedStaff;
      }

      window.dispatchEvent(new Event("client-updated"));
    } catch (error) {
      console.error("Assign staff error:", error);
      setStaffError(error.message || "Unable to assign staff member.");
    } finally {
      setAssigningStaff(false);
    }
  };

  return (
    <div className="assign-staff-card">
      <div className="assign-staff-header">
        <div className="assign-staff-title">
          <span className="assign-staff-icon">
            <UserPlus size={18} />
          </span>

          <div>
            <h3>Assign Staff</h3>
            <p>Assign care staff members who will be responsible for this client.</p>
          </div>
        </div>
      </div>

      <div className="assign-staff-body">
        <div className="assign-staff-form">
          <label>
            <span>Select Staff Member</span>

            <select
              value={selectedStaff}
              onChange={(e) => {
                setSelectedStaff(e.target.value);
                setStaffError("");
                setAssignSuccess("");
              }}
              disabled={loadingStaff || assigningStaff}
            >
              <option value="">{loadingStaff ? "Loading staff..." : "Select a staff member"}</option>

              {staff.map((member) => (
                <option key={member._id || member.id} value={member._id || member.id}>
                  {member.fullName || member.name || member.username}
                  {member.jobTitle ? ` — ${member.jobTitle}` : ""}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="primary"
            onClick={assignStaff}
            disabled={!selectedStaff || assigningStaff || loadingStaff}
          >
            <UserPlus size={15} />
            {assigningStaff ? "Assigning..." : "Assign Staff"}
          </button>
        </div>

        {staffError && <div className="assign-staff-error">{staffError}</div>}
        {assignSuccess && <div className="assign-staff-success">{assignSuccess}</div>}

        <div className="assigned-staff-list">
          <div className="assigned-staff-heading">
            <span>Currently Assigned Staff</span>
            <strong>{currentStaff.length}</strong>
          </div>

          {currentStaff.length === 0 ? (
            <div className="no-assigned-staff">
              <Users size={18} />
              <div>
                <strong>No staff assigned</strong>
                <p>Select a staff member above to assign them to this client.</p>
              </div>
            </div>
          ) : (
            <div className="assigned-staff-grid">
              {currentStaff.map((member, index) => (
                <div className="assigned-staff-item" key={member._id || member.id || member.staffId || index}>
                  <span className="assigned-staff-avatar">
                    {getInitials(member.fullName || member.name || member.username || "Staff")}
                  </span>

                  
                  <div>
                    <strong>{member.fullName || member.name || member.username}</strong>
                    <small>{member.jobTitle || member.role || "Staff"}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PersonalInfoTab({ client }) {
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Contact Details</h3>
        <div className="info-grid">
          <Info icon={<Mail size={13} />} label="Email" value={client.email} />
          <Info icon={<Phone size={13} />} label="Phone" value={client.phone} />
          <Info icon={<Cake size={13} />} label="Date of Birth" value={formatDate(client.dateOfBirth)} />
          <Info icon={<MapPin size={13} />} label="Address" value={client.address} />
          <Info label="Post Code" value={client.postCode} />
          <Info label="Region" value={client.region} />
        </div>
      </div>

      <div className="info-panel-section">
        <h3>Background</h3>
        <div className="info-grid">
          <Info label="Gender" value={client.gender} />
          <Info label="Marital Status" value={client.maritalStatus} />
          <Info label="Religion" value={client.religion} />
          <Info label="Ethnicity" value={client.ethnicity} />
          <Info label="Key Safe Code" value={client.keySafeCode} />
          <Info label="Communication Preference" value={client.communicationPreference} wide />
        </div>
      </div>
    </div>
  );
}

// function Info({ icon, label, value, wide }) {
//   return (
//     <div className={`info-item ${wide ? "wide" : ""}`}>
//       <small>
//         {icon} {label}
//       </small>
//       <b>{value?.trim ? value.trim() || "—" : value || "—"}</b>
//     </div>
//   );
// }


function formatInfoValue(value) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "string") {
    return value.trim() || "—";
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return "—";

    return value
      .map((item) => formatInfoValue(item))
      .join(", ");
  }

  if (typeof value === "object") {
    const parts = [];

    Object.entries(value).forEach(([key, item]) => {
      if (
        item === null ||
        item === undefined ||
        item === ""
      ) {
        return;
      }

      // Don't show internal MongoDB fields
      if (key === "_id" || key === "__v") {
        return;
      }

      const label = key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (char) => char.toUpperCase());

      parts.push(`${label}: ${formatInfoValue(item)}`);
    });

    return parts.length > 0 ? parts.join(" • ") : "—";
  }

  return String(value);
}

function Info({ icon, label, value, wide }) {
  return (
    <div className={`info-item ${wide ? "wide" : ""}`}>
      <small>
        {icon} {label}
      </small>

      <b>{formatInfoValue(value)}</b>
    </div>
  );
}
function MedicalHistoryTab({ client }) {
  const hasHistory = client.medicalHistory && client.medicalHistory.trim();
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Medical History</h3>
        {hasHistory ? (
          <p className="note-block">{client.medicalHistory}</p>
        ) : (
          <EmptyState
            icon={<FileHeart size={20} />}
            title="No medical history recorded"
            desc="Conditions, past procedures, or notes for the care team will appear here."
          />
        )}
      </div>
    </div>
  );
}

function FoodIntakeTab({ client }) {
  const meals = client.foodIntake || [];
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Current Food Intake Plan</h3>
        {meals.length === 0 ? (
          <EmptyState
            icon={<Utensils size={20} />}
            title="No food intake plan recorded"
            desc="Meal type, timing, and dietary notes will appear here."
          />
        ) : (
          <div className="medication-list">
            {meals.map((meal, i) => (
              <div className="medication-card" key={meal._id || i}>
                <span className="medication-icon">
                  <Utensils size={15} />
                </span>
                <div className="medication-details">
                  <div className="medication-top">
                    <b>{meal.mealType || "Meal"}</b>
                    {meal.mealDay && <span className="medication-badge">{meal.mealDay}</span>}
                  </div>
                  <div className="medication-meta">
                    {meal.mealTime && (
                      <span>
                        <Clock size={12} /> {formatTime(meal.mealTime)}
                      </span>
                    )}
                  </div>
                  {meal.mealDescription && (
                    <p className="medication-instructions">{meal.mealDescription}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MedicationsTab({ client }) {
  const medications = client.medications || [];
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Medication Schedule</h3>
        {medications.length === 0 ? (
          <EmptyState
            icon={<Pill size={20} />}
            title="No medications recorded"
            desc="Medications added for this client will be listed here."
          />
        ) : (
          <div className="medication-list">
            {medications.map((med, i) => (
              <div className="medication-card" key={med._id || i}>
                <span className="medication-icon">
                  <Pill size={15} />
                </span>
                <div className="medication-details">
                  <div className="medication-top">
                    <b>{med.name || "Untitled medication"}</b>
                    {med.dosage && <span className="medication-badge">{med.dosage}</span>}
                  </div>
                  <div className="medication-meta">
                    {med.time && (
                      <span>
                        <Clock size={12} /> {formatTime(med.time)}
                      </span>
                    )}
                    {med.date && <span>{formatDate(med.date)}</span>}
                  </div>
                  {med.instructions && <p className="medication-instructions">{med.instructions}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ActivitiesTab({ client }) {
  const activities = client.favoriteActivities && client.favoriteActivities.trim();
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Favourite Activities</h3>
        {activities ? (
          <p className="note-block">{client.favoriteActivities}</p>
        ) : (
          <EmptyState
            icon={<Heart size={20} />}
            title="No favourite activities recorded"
            desc="Hobbies and preferences that support wellbeing will appear here."
          />
        )}
      </div>
    </div>
  );
}

function DailyCareTab({ client }) {
  const dailyCare = client.dailyCare || {};
  const hasSchedule = dailyCare.bedtime || dailyCare.bathTime;
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Daily Care Schedule</h3>
        {hasSchedule ? (
          <div className="info-grid">
            <Info icon={<Clock size={13} />} label="Bedtime" value={formatTime(dailyCare.bedtime)} />
            <Info icon={<Clock size={13} />} label="Bath Time" value={formatTime(dailyCare.bathTime)} />
          </div>
        ) : (
          <EmptyState
            icon={<CalendarClock size={20} />}
            title="No daily care schedule recorded"
            desc="Bedtime and bath time routines will appear here."
          />
        )}
      </div>
    </div>
  );
}

function AllergiesTab({ client }) {
  const list = (client.allergies || "")
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Allergies</h3>
        {list.length === 0 ? (
          <EmptyState
            icon={<ShieldAlert size={20} />}
            title="No allergies recorded"
            desc="Known allergies and sensitivities will appear here."
          />
        ) : (
          <div className="allergy-chips">
            {list.map((a) => (
              <span className="allergy-chip" key={a}>
                <ShieldAlert size={12} />
                {a}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DocumentsTab({ client }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [documentType, setDocumentType] = useState("");
  const [file, setFile] = useState(null);
const [title, setTitle] = useState("");
const [assessmentDate, setAssessmentDate] = useState("");
const [expiryDate, setExpiryDate] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("lanbeth-auth-token");

  const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5001"
  ).replace(/\/$/, "");

  const clientId = client?._id;

  const documentTypes = [
    "Care Plan",
    "Identity Document",
    "Medical Record",
    "Medication Record",
    "Assessment",
    "Support Plan",
    "Consent Form",
    "Risk Assessment",
    "Training Record",
    "Other",
  ];

  const loadDocuments = async () => {
    if (!clientId || !token) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/clients/${clientId}/documents`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.error ||
            "Failed to load client documents."
        );
      }

      setDocuments(result.documents || []);
    } catch (err) {
      console.error("Load client documents error:", err);
      setError(err.message || "Unable to load documents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [clientId]);

  const handleUpload = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!documentType) {
      setError("Please select a document type.");
      return;
    }

   if (!title.trim()) {
  setError("Please enter a document title.");
  return;
}
if (!assessmentDate) {
  setError("Please enter the document date.");
  return;
}
if (expiryDate && expiryDate < assessmentDate) {
  setError("The expiry date cannot be before the document date.");
  return;
}
if (!file) {
  setError("Please select a file.");
  return;
}
const allowed = file.type === "application/pdf" || file.type.startsWith("image/");
if (!allowed) {
  setError("Only PDF or image files are allowed.");
  return;
}

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("documentType", documentType);
      formData.append("title", title.trim());
formData.append("dateOfAssessment", assessmentDate);
if (expiryDate) formData.append("expiryDate", expiryDate);
      formData.append("file", file);

      const response = await fetch(
        `${API_BASE_URL}/api/clients/${clientId}/documents`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.error ||
            "Failed to upload document."
        );
      }

      setSuccess("Document uploaded successfully.");

      setDocumentType("");
      setTitle("");
setAssessmentDate("");
setExpiryDate("");
      setFile(null);

      const fileInput = document.getElementById(
        "client-document-file"
      );

      if (fileInput) {
        fileInput.value = "";
      }

      await loadDocuments();
    } catch (err) {
      console.error("Upload client document error:", err);
      setError(err.message || "Unable to upload document.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(documentId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/api/clients/${clientId}/documents/${documentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.error ||
            "Failed to delete document."
        );
      }

      setSuccess("Document deleted successfully.");

      await loadDocuments();
    } catch (err) {
      console.error("Delete client document error:", err);
      setError(err.message || "Unable to delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="info-panel">
      {/* Upload */}
      <div className="info-panel-section">
        <h3>Upload Client Document</h3>

        <form
          onSubmit={handleUpload}
          className="client-document-upload-form"
        >
          <div className="info-grid">
            <label className="document-form-field">
  <span>
    Document Title {documentType === "Other" ? "(specify the document)" : ""}
  </span>
  <input
    value={title}
    onChange={(e) => { setTitle(e.target.value); setError(""); }}
    placeholder="e.g. MRI Scan, Blood Test, Care Plan 2026"
    disabled={uploading}
  />
</label>

<label className="document-form-field">
  <span>Document / Assessment Date</span>
  <input
    type="date"
    value={assessmentDate}
    onChange={(e) => { setAssessmentDate(e.target.value); setError(""); }}
    disabled={uploading}
  />
</label>

<label className="document-form-field">
  <span>Expiry Date (optional)</span>
  <input
    type="date"
    value={expiryDate}
    onChange={(e) => setExpiryDate(e.target.value)}
    disabled={uploading}
  />
</label>
            <label className="document-form-field">
              <span>Document Type</span>
              

              <select
                value={documentType}
                onChange={(e) => {
                  setDocumentType(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                disabled={uploading}
              >
                <option value="">
                  Select document type
                </option>

                {documentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label className="document-form-field">
              <span>PDF Document</span>

              <input
                id="client-document-file"
                type="file"
               accept="application/pdf,image/*"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                  setError("");
                  setSuccess("");
                }}
                disabled={uploading}
              />
            </label>
          </div>

          {file && (
            <div className="selected-document-file">
              <FileText size={15} />
              <span>{file.name}</span>
            </div>
          )}

          {error && (
            <div className="assign-staff-error">
              {error}
            </div>
          )}

          {success && (
            <div className="assign-staff-success">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="primary"
          disabled={uploading || !documentType || !title.trim() || !assessmentDate || !file}
          >
            <FolderOpen size={15} />

            {uploading
              ? "Uploading..."
              : "Upload Document"}
          </button>
        </form>
      </div>

      {/* Documents */}
      <div className="info-panel-section">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <h3>Uploaded Documents</h3>

          {!loading && (
            <span className="medication-badge">
              {documents.length}{" "}
              {documents.length === 1
                ? "document"
                : "documents"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="coming-soon">
            <span className="coming-soon-icon">
              <FolderOpen size={20} />
            </span>

            <h3>Loading documents...</h3>
            <p>Please wait while the documents are loaded.</p>
          </div>
        ) : documents.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={20} />}
            title="No documents uploaded"
            desc="Care plans, identity documents, medical records, and other client files will appear here."
          />
        ) : (
          <div className="doc-list">
            {documents.map((doc) => (
              <div
                className="doc-row"
                key={doc._id}
              >
                <FileText size={15} />

                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <span className="doc-name">
                    {doc.fileName}
                  </span>
{(doc.title || doc.documentType) && (
  <small style={{ display: "block", marginTop: "3px", opacity: 0.8 }}>
    {doc.title ? `${doc.title} · ` : ""}{doc.documentType}
  </small>
)}
{doc.dateOfAssessment && (
  <small style={{ display: "block", marginTop: "2px", opacity: 0.7 }}>
    Assessed: {formatDate(doc.dateOfAssessment)}
  </small>
)}
{doc.expiryDate && (
  <small
    style={{
      display: "block",
      marginTop: "2px",
      opacity: 0.8,
      color: new Date(doc.expiryDate) < new Date() ? "#c0392b" : "inherit",
    }}
  >
    {new Date(doc.expiryDate) < new Date() ? "Expired: " : "Expires: "}
    {formatDate(doc.expiryDate)}
  </small>
)}
                  {doc.uploadedAt && (
                    <small
                      style={{
                        display: "block",
                        marginTop: "2px",
                        opacity: 0.6,
                      }}
                    >
                      Uploaded{" "}
                      {formatDate(doc.uploadedAt)}
                    </small>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  {doc.fileUrl && (
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="primary-light"
                    >
                      <Download size={13} />
                      View
                    </a>
                  )}

                  <button
                    type="button"
                    className="icon-btn"
                    title="Delete document"
                    onClick={() =>
                      handleDelete(doc._id)
                    }
                    disabled={
                      deletingId === doc._id
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function ProfessionalsTab({ client }) {
  const professionals = client.professionals || [];
  return (
    <div className="info-panel">
      {professionals.length === 0 ? (
        <div className="info-panel-section">
          <EmptyState
            icon={<Stethoscope size={20} />}
            title="No professionals recorded"
            desc="Dentist, GP, social worker and other professionals will appear here."
          />
        </div>
      ) : (
        professionals.map((pro, i) => (
          <div className="info-panel-section" key={pro._id || i}>
            <h3>{pro.role}</h3>
            <div className="info-grid">
              <Info label="Name" value={pro.name} />
              <Info icon={<Phone size={13} />} label="Phone" value={pro.phone} />
              <Info icon={<Mail size={13} />} label="Email" value={pro.email} />
              <Info label="Post Code" value={pro.postCode} />
              <Info icon={<MapPin size={13} />} label="Address" value={pro.address} wide />
              {pro.surgeryAddress && (
                <Info label="Surgery Address" value={pro.surgeryAddress} wide />
              )}
              {pro.registeredDate && (
                <Info label="Registered Date" value={formatDate(pro.registeredDate)} />
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
function FamilyTab({ client }) {
  const contact = client.emergencyContact || {};
  const hasContact = contact.familyMemberName || contact.nextOfKinName || contact.nextOfKinPhone;
  return (
    <div className="info-panel">
      <div className="info-panel-section">
        <h3>Family & Emergency Contact</h3>
        {hasContact ? (
          <div className="info-grid">
            <Info icon={<Users size={13} />} label="Family Member Name" value={contact.familyMemberName} />
            <Info label="Relationship" value={contact.relationship} />
            <Info icon={<UserPlus size={13} />} label="Next of Kin Name" value={contact.nextOfKinName} />
            <Info icon={<Phone size={13} />} label="Next of Kin Phone" value={contact.nextOfKinPhone} />
          </div>
        ) : (
          <EmptyState
            icon={<Users size={20} />}
            title="No emergency contact recorded"
            desc="Family and next-of-kin details will appear here."
          />
        )}
      </div>
    </div>
  );
}

// function ReportsTab({ client }) {
//   const [filterDate, setFilterDate] = useState("");
//   const reports = client.reports || [];
//   const matched = filterDate ? reports.filter((r) => r.date === filterDate) : reports;
//   const report = matched[0];

//   return (
//     <div className="info-panel">
//       <div className="report-filter">
//         <label>
//           <span>Filter by Date</span>
//           <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
//         </label>
//         <button className="primary-light apply-btn" type="button">
//           <Search size={14} />
//           Apply Filters
//         </button>
//       </div>

//       {report ? (
//         <div className="report-card">
//           <div className="info-grid">
//             <Info icon={<ShieldCheck size={13} />} label="Staff" value={report.staff} />
//             <Info label="Report File" value={report.reportFile} />
//             <Info label="Medication Given" value={report.medicationGiven} />
//             <Info label="Meal Given" value={report.mealGiven} />
//             <Info icon={<Clock size={13} />} label="Bath Time" value={formatTime(report.bathTime)} />
//             <Info icon={<Clock size={13} />} label="Bedtime" value={formatTime(report.bedtime)} />
//             <Info label="Incident" value={report.incident} wide />
//             <Info label="Comments" value={report.comments} wide />
//           </div>
//           <div className="report-links">
//             {report.uploadUrl && (
//               <a href={report.uploadUrl} target="_blank" rel="noreferrer">
//                 View manual upload report
//               </a>
//             )}
//             {report.downloadUrl && (
//               <a href={report.downloadUrl} download>
//                 <Download size={13} />
//                 Download report
//               </a>
//             )}
//           </div>
//         </div>
//       ) : (
//         <EmptyState
//           icon={<ClipboardList size={20} />}
//           title={filterDate ? "No report for this date" : "No reports submitted yet"}
//           desc={
//             filterDate
//               ? "Try a different date, or clear the filter to see all reports."
//               : "Daily care reports submitted by staff will appear here."
//           }
//         />
//       )}
//     </div>
//   );
// }

function localToday() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDateValue(value) {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function formatReportDate(value) {
  if (!value) return "—";
  const ymd = typeof value === "string" ? value.slice(0, 10) : "";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(ymd)
    ? new Date(`${ymd}T12:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
function getReportDate(report) {
  return report?.reportDate || report?.date || report?.createdAt || report?.submittedAt || "";
}

function getReportAuthor(report) {
  const name =
    report?.staffName ||
    report?.staff?.fullName ||
    report?.staff?.name ||
    report?.staff?.email ||
    "Staff";
  return report?.submittedByRole === "admin" ? `${name} (Admin)` : name;
}

function ReportsTab({ client }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [reportFile, setReportFile] = useState(null);
  const [draft, setDraft] = useState({
    reportDate: localToday(),
    generalNotes: "",
  });

  const clientId = client?._id || client?.clientId;
  const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5001"
  ).replace(/\/$/, "");
  const token = localStorage.getItem("lanbeth-auth-token");

  const loadReports = async () => {
    if (!clientId || !token) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/clients/${clientId}/reports`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || result?.error || "Failed to load client reports.");
      }

      const loaded = Array.isArray(result)
        ? result
        : Array.isArray(result?.reports)
        ? result.reports
        : Array.isArray(result?.data)
        ? result.data
        : [];
      setReports(loaded);
    } catch (err) {
      console.error("Load client reports error:", err);
      setError(err.message || "Unable to load client reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [clientId]);

  const closeForm = () => {
    setShowForm(false);
    setReportFile(null);
    setFormError("");
  };

  const submitReport = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!draft.generalNotes.trim() && !reportFile) {
      setFormError("Write the report or attach a file before saving.");
      return;
    }

    if (reportFile) {
      const ok = reportFile.type === "application/pdf" || reportFile.type.startsWith("image/");
      if (!ok) {
        setFormError("Only PDF or image files are allowed.");
        return;
      }
      if (reportFile.size > 10 * 1024 * 1024) {
        setFormError("File must be under 10 MB.");
        return;
      }
    }

    try {
      setSaving(true);

      const fd = new FormData();
      fd.append("reportDate", draft.reportDate);
      fd.append("generalNotes", draft.generalNotes.trim());
      if (reportFile) fd.append("file", reportFile);

      console.log("SUBMIT REPORT", { clientId, date: draft.reportDate, file: reportFile?.name });

      const response = await fetch(`${API_BASE_URL}/api/clients/${clientId}/reports`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const result = await response.json();
      console.log("SUBMIT RESULT", { status: response.status, result });

      if (!response.ok) {
        throw new Error(result?.message || result?.error || "Failed to save report.");
      }

      setDraft({ reportDate: localToday(), generalNotes: "" });
      setReportFile(null);
      setFilterDate("");
      setShowForm(false);
      await loadReports();
    }
    
    catch (err) {
      setFormError(err.message || "Unable to save report.");
    } finally {
      setSaving(false);
    }
  };

  const filteredReports = filterDate
    ? reports.filter((r) => getDateValue(getReportDate(r)) === filterDate)
    : reports;

  return (
    <div className="info-panel">
      {/* HEADER */}
      <div className="info-panel-section">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h3>Client Care Reports</h3>
            <p style={{ margin: "5px 0 0", opacity: 0.65, fontSize: "13px" }}>
              Daily care reports for {client.fullName}.
            </p>
          </div>
          {!loading && (
            <span className="medication-badge">
              {filteredReports.length} {filteredReports.length === 1 ? "report" : "reports"}
            </span>
          )}
        </div>
      </div>

      {/* WRITE REPORT */}
      <div className="info-panel-section">
        {!showForm ? (
          <button
            type="button"
            className="primary"
            onClick={() => {
              setDraft((d) => ({ ...d, reportDate: localToday() }));
              setShowForm(true);
            }}
          >
            <FileText size={14} />
            Write Report
          </button>
        ) : (
          <form onSubmit={submitReport} className="client-document-upload-form">
            <h3>New Report for {client.fullName}</h3>

            <label className="document-form-field">
              <span>Report Date</span>
              <input
                type="date"
                value={draft.reportDate}
                onChange={(e) => setDraft((d) => ({ ...d, reportDate: e.target.value }))}
                disabled={saving}
              />
            </label>

            <label className="document-form-field">
              <span>Report</span>
              <textarea
                rows={6}
                value={draft.generalNotes}
                onChange={(e) => setDraft((d) => ({ ...d, generalNotes: e.target.value }))}
                placeholder="Write the report here..."
                disabled={saving}
              />
            </label>

            <label className="document-form-field">
              <span>Attach PDF or image (optional)</span>
              <input
                type="file"
                accept="application/pdf,image/*"
                onChange={(e) => setReportFile(e.target.files?.[0] || null)}
                disabled={saving}
              />
            </label>

            {reportFile && (
              <div className="selected-document-file">
                <FileText size={15} />
                <span>{reportFile.name}</span>
              </div>
            )}

            {formError && <div className="assign-staff-error">{formError}</div>}

            <div className="confirm-actions">
              <button type="button" className="outline" onClick={closeForm} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="primary" disabled={saving}>
                {saving ? "Saving…" : "Save Report"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* FILTER */}
      <div className="info-panel-section">
        <div
          className="report-filter"
          style={{ display: "flex", alignItems: "flex-end", gap: "12px", flexWrap: "wrap" }}
        >
          <label>
            <span>Filter by Date</span>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </label>
          {filterDate && (
            <button
              type="button"
              className="primary-light apply-btn"
              onClick={() => setFilterDate("")}
            >
              Clear Filter
            </button>
          )}
        </div>
      </div>

      {error && <div className="assign-staff-error">{error}</div>}

      {/* LIST */}
      {loading ? (
        <div className="coming-soon">
          <span className="coming-soon-icon">
            <ClipboardList size={20} />
          </span>
          <h3>Loading reports...</h3>
          <p>Please wait while the client's care reports are loaded.</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={20} />}
          title={filterDate ? "No report for this date" : "No reports submitted yet"}
          desc={
            filterDate
              ? "Try another date or clear the date filter to see all reports."
              : "Daily care reports for this client will appear here."
          }
        />
      ) : (
        <div className="info-panel-section">
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {filteredReports.map((report, index) => {
              const reportDate = getReportDate(report);
              const reportId = report._id || report.id || `report-${index}`;
              const status = report.status || "Submitted";

              return (
                <div
                  key={reportId}
                  className="report-card"
                  style={{
                    padding: "18px",
                    borderRadius: "12px",
                    border: "1px solid var(--border, #e5e7eb)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "15px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span className="report-file-icon">
                        <FileText size={17} />
                      </span>
                      <div>
                        <strong>Client Care Report</strong>
                        <small style={{ display: "block", marginTop: "3px", opacity: 0.65 }}>
                          {formatReportDate(reportDate)}
                        </small>
                      </div>
                    </div>

                    <span
                      className={`report-status ${
                        status.toLowerCase() === "reviewed"
                          ? "reviewed"
                          : status.toLowerCase() === "needs attention"
                          ? "danger"
                          : "submitted"
                      }`}
                    >
                      <i />
                      {status}
                    </span>
                  </div>

                  <div className="info-grid" style={{ marginTop: "18px" }}>
                    <Info
                      icon={<ShieldCheck size={13} />}
                      label="Submitted By"
                      value={getReportAuthor(report)}
                    />
                    <Info
                      icon={<CalendarClock size={13} />}
                      label="Report Date"
                      value={formatReportDate(reportDate)}
                    />
                    <Info label="Notes" value={report.generalNotes} wide />
                  </div>

                  <div
                    style={{
                      marginTop: "16px",
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "8px",
                    }}
                  >
                    {report.uploadedReportFile?.fileUrl && (
                      <a
                        href={report.uploadedReportFile.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="primary-light"
                      >
                        <Download size={13} />
                        Attachment
                      </a>
                    )}
                    <button
                      type="button"
                      className="primary-light"
                      onClick={() => setSelectedReport(report)}
                    >
                      <FileText size={13} />
                      View Full Report
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selectedReport && (
        <ClientReportModal
          report={selectedReport}
          client={client}
          onClose={() => setSelectedReport(null)}
        />
      )}
    </div>
  );
}

function ClientReportModal({ report, client, onClose }) {
  const reportDate = getReportDate(report);
  const status = report?.status || "Submitted";

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        style={{ maxWidth: "900px", width: "95%", maxHeight: "90vh", overflow: "auto" }}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">CLIENT CARE REPORT</span>
            <h2>{client.fullName}</h2>
            <p style={{ margin: "4px 0 0", opacity: 0.65 }}>{formatReportDate(reportDate)}</p>
          </div>
          <button className="icon-btn" onClick={onClose} type="button">
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="info-panel-section">
            <h3>Report Information</h3>
            <div className="info-grid">
              <Info label="Client" value={client.fullName} />
              <Info label="Client ID" value={client.clientId} />
              <Info label="Report Date" value={formatReportDate(reportDate)} />
              <Info
                icon={<ShieldCheck size={13} />}
                label="Submitted By"
                value={getReportAuthor(report)}
              />
              <Info label="Status" value={status} />
              <Info label="Report ID" value={report._id || report.id} />
            </div>
          </div>

          <div className="info-panel-section">
            <h3>Daily Care</h3>
            <div className="info-grid">
              <Info label="Medication" value={report.medication} />
              <Info label="Meal" value={report.meal} />
              <Info icon={<Clock size={13} />} label="Bath Time" value={formatTime(report.bathTime)} />
              <Info icon={<Clock size={13} />} label="Bedtime" value={formatTime(report.bedtime)} />
              <Info label="Temperature" value={report.temperature} />
              <Info label="Blood Pressure" value={report.bloodPressure} />
              <Info label="Cleaning Done" value={report.cleaningDone} />
              <Info label="Bedroom Check" value={report.bedroomCheck} />
              <Info label="Finances" value={report.finances} />
              <Info label="Keywork Session" value={report.keyworkSession} />
              <Info label="Case Note" value={report.caseNote} />
              <Info label="Fridge / Freezer Temperature" value={report.fridgeFreezerTemp} />
            </div>
          </div>

          <div className="info-panel-section">
            <h3>Notes & Observations</h3>
            <div className="info-grid">
              <Info label="Incident" value={report.incident} wide />
              <Info label="Behaviour" value={report.behaviour} wide />
              <Info label="Comfort Check" value={report.comfort} wide />
              <Info label="Blood Test" value={report.bloodTest} wide />
              <Info label="General Notes" value={report.generalNotes} wide />
            </div>
          </div>

          {report.uploadedReportFile?.fileUrl && (
            <div className="info-panel-section">
              <h3>Attached Document</h3>
              <a
                href={report.uploadedReportFile.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="primary-light"
              >
                <FileText size={13} />
                {report.uploadedReportFile.fileName || "View attachment"}
              </a>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
            <button type="button" className="outline" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, desc }) {
  return (
    <div className="coming-soon">
      <span className="coming-soon-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <div>
            <span className="eyebrow">CLIENT MANAGEMENT</span>
            <h2>{title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function ConfirmDelete({ name, onCancel, onConfirm }) {
  return (
    <div className="confirm-delete">
      <div className="delete-icon">
        <Trash2 />
      </div>
      <h3>Delete this client?</h3>
      <p>
        You are about to permanently delete <b>{name}</b>. This action cannot be undone.
      </p>
      <div className="confirm-actions">
        <button className="outline" onClick={onCancel}>
          Cancel
        </button>
        <button className="danger-solid" onClick={onConfirm}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default ClientProfile;