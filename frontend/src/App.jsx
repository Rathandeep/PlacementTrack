
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Plus,
  Search,
  Trash2,
  MapPin,
  CalendarDays,
  GraduationCap,
  TrendingUp,
  ClipboardList,
  Users,
  X,
  RefreshCw,
  Pencil,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Target
} from "lucide-react";
import "./App.css";

const API_URL = "http://localhost:5000/api/applications";

const STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Selected",
  "Rejected"
];

const initialForm = {
  company: "",
  role: "",
  location: "",
  package: "",
  status: "Applied",
  deadline: "",
  notes: ""
};

function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Load applications from the backend
  const fetchApplications = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);

    try {
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load applications.");
      }

      setApplications(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Dashboard analytics
  const stats = useMemo(() => {
    const count = (status) =>
      applications.filter((app) => app.status === status).length;

    const total = applications.length;
    const selected = count("Selected");

    return {
      total,
      applied: count("Applied"),
      assessments: count("Assessment"),
      interviews: count("Interview"),
      selected,
      rejected: count("Rejected"),
      selectionRate: total
        ? ((selected / total) * 100).toFixed(1)
        : "0.0"
    };
  }, [applications]);

  // Search and status filtering
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const company = (app.company || "").toLowerCase();
      const role = (app.role || "").toLowerCase();
      const query = search.toLowerCase();

      const matchesSearch =
        company.includes(query) || role.includes(query);

      const matchesFilter =
        filter === "All" || app.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [applications, search, filter]);

  // Upcoming deadlines
  const upcomingDeadlines = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return applications
      .filter((app) => {
        if (!app.deadline) return false;

        const deadline = new Date(app.deadline);
        deadline.setHours(0, 0, 0, 0);

        return (
          !Number.isNaN(deadline.getTime()) &&
          deadline >= today &&
          app.status !== "Selected" &&
          app.status !== "Rejected"
        );
      })
      .sort(
        (a, b) =>
          new Date(a.deadline) - new Date(b.deadline)
      )
      .slice(0, 5);
  }, [applications]);

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Not specified";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // Convert a date to a value suitable for an HTML date input
  const dateInputValue = (date) => {
    if (!date) return "";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "";

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Form validation
  const validateForm = () => {
    const errors = {};

    if (!form.company.trim()) {
      errors.company = "Company name is required.";
    } else if (form.company.trim().length < 2) {
      errors.company = "Company name must have at least 2 characters.";
    }

    if (!form.role.trim()) {
      errors.role = "Job role is required.";
    } else if (form.role.trim().length < 2) {
      errors.role = "Job role must have at least 2 characters.";
    }

    if (form.package !== "") {
      const packageValue = Number(form.package);

      if (!Number.isFinite(packageValue) || packageValue < 0) {
        errors.package = "Enter a valid non-negative package.";
      }
    }

    if (form.deadline) {
      const deadline = new Date(`${form.deadline}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (Number.isNaN(deadline.getTime())) {
        errors.deadline = "Enter a valid deadline.";
      }
    }

    if (form.notes.length > 500) {
      errors.notes = "Notes cannot exceed 500 characters.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open form for a new application
  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setFormErrors({});
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open form with existing application information
  const handleEdit = (app) => {
    setEditingId(app._id);

    setForm({
      company: app.company || "",
      role: app.role || "",
      location: app.location || "",
      package: app.package ?? "",
      status: app.status || "Applied",
      deadline: dateInputValue(app.deadline),
      notes: app.notes || ""
    });

    setFormErrors({});
    setError("");
    setSuccess("");
    setShowForm(true);
    setShowDetails(false);
  };

  // Add or update an application
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const isEditing = Boolean(editingId);

      const payload = {
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim(),
        package:
          form.package === "" ? undefined : Number(form.package),
        status: form.status,
        deadline: form.deadline || undefined,
        notes: form.notes.trim()
      };

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save application.");
      }

      if (isEditing) {
        setApplications((previous) =>
          previous.map((app) =>
            app._id === editingId ? result.data : app
          )
        );
        setSuccess("Application updated successfully.");
      } else {
        setApplications((previous) => [
          result.data,
          ...previous
        ]);
        setSuccess("Application added successfully.");
      }

      setForm(initialForm);
      setEditingId(null);
      setFormErrors({});
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Update application status
  const handleStatusChange = async (id, status) => {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update failed.");
      }

      setApplications((previous) =>
        previous.map((app) =>
          app._id === id ? result.data : app
        )
      );

      setSuccess("Application status updated.");
    } catch (err) {
      setError(err.message);
      fetchApplications();
    }
  };

  // Delete an application
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application? This cannot be undone."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete application.");
      }

      setApplications((previous) =>
        previous.filter((app) => app._id !== id)
      );

      setShowDetails(false);
      setSelectedApp(null);
      setSuccess("Application deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  // Open application details
  const handleViewDetails = (app) => {
    setSelectedApp(app);
    setShowDetails(true);
  };

  // Close add/edit form
  const handleCloseForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setFormErrors({});
  };

  // Update form fields
  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));

    setFormErrors((previous) => ({
      ...previous,
      [field]: ""
    }));
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <div>
            <h2>PlacementTrack</h2>
            <span>STUDENT CAREER HUB</span>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <div className="nav-item active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <button
          className="nav-item nav-button"
          onClick={() => {
            setSearch("");
            setFilter("All");
            document
              .querySelector(".applications-section")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <BriefcaseBusiness size={19} />
          Applications
        </button>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Student</strong>
              <span>Placement aspirant</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h1>Placement Dashboard</h1>
            <p>Track your career opportunities in one place.</p>
          </div>

          <button className="primary-button" onClick={handleAdd}>
            <Plus size={18} />
            Add Application
          </button>
        </header>

        {error && (
          <div className="alert-message alert-error" role="alert">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Close error">
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="alert-message alert-success" role="status">
            <CheckCircle size={17} />
            <span>{success}</span>
            <button onClick={() => setSuccess("")} aria-label="Close message">
              <X size={16} />
            </button>
          </div>
        )}

        <section className="stats-grid">
          <StatCard
            title="Total Applications"
            value={stats.total}
            icon={<ClipboardList />}
            color="blue"
          />
          <StatCard
            title="Assessments"
            value={stats.assessments}
            icon={<FileText />}
            color="orange"
          />
          <StatCard
            title="Interviews"
            value={stats.interviews}
            icon={<Users />}
            color="purple"
          />
          <StatCard
            title="Selected"
            value={stats.selected}
            icon={<TrendingUp />}
            color="green"
          />
          <StatCard
            title="Rejected"
            value={stats.rejected}
            icon={<BriefcaseBusiness />}
            color="red"
          />
          <StatCard
            title="Selection Rate"
            value={`${stats.selectionRate}%`}
            icon={<Target />}
            color="teal"
          />
        </section>

        <section className="applications-section deadlines-section">
          <div className="section-heading">
            <div>
              <h2>Upcoming Deadlines</h2>
              <p>Keep track of your upcoming placement activities.</p>
            </div>
            <CalendarDays size={20} className="heading-icon" />
          </div>

          {loading ? (
            <div className="deadline-empty">
              Loading upcoming deadlines...
            </div>
          ) : upcomingDeadlines.length === 0 ? (
            <div className="deadline-empty">
              <Clock size={20} />
              <span>No upcoming deadlines. Add a deadline to an application.</span>
            </div>
          ) : (
            upcomingDeadlines.map((app) => (
              <div className="deadline-item" key={app._id}>
                <div>
                  <strong>{app.company}</strong>
                  <span>{app.role}</span>
                </div>
                <div className="deadline-date">
                  {formatDate(app.deadline)}
                </div>
              </div>
            ))
          )}
        </section>

        <section className="applications-section">
          <div className="section-heading">
            <div>
              <h2>My Applications</h2>
              <p>Manage and monitor your placement progress.</p>
            </div>

            <button
              className="refresh-button"
              onClick={() => fetchApplications(true)}
              disabled={refreshing}
              title="Refresh applications"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "spin-icon" : ""}
              />
            </button>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search company or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search applications"
              />
              {search && (
                <button
                  className="clear-search"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
              aria-label="Filter by status"
            >
              <option value="All">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>COMPANY & ROLE</th>
                  <th>PACKAGE</th>
                  <th>APPLIED DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5">
                      <div className="loading-state">
                        <span className="spinner"></span>
                        Loading your applications...
                      </div>
                    </td>
                  </tr>
                ) : filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      <div className="empty-state">
                        <div className="empty-icon">
                          <BriefcaseBusiness size={27} />
                        </div>
                        <h3>
                          {applications.length === 0
                            ? "No applications yet"
                            : "No matching applications"}
                        </h3>
                        <p>
                          {applications.length === 0
                            ? "Start tracking your placement journey by adding your first application."
                            : "Try changing your search or status filter."}
                        </p>
                        {applications.length === 0 ? (
                          <button
                            className="primary-button"
                            onClick={handleAdd}
                          >
                            <Plus size={17} />
                            Add your first application
                          </button>
                        ) : (
                          <button
                            className="cancel-button"
                            onClick={() => {
                              setSearch("");
                              setFilter("All");
                            }}
                          >
                            Clear filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <div className="company-cell">
                          <div className="company-avatar">
                            {(app.company || "?").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{app.company}</strong>
                            <span>{app.role}</span>
                            <small>
                              <MapPin size={12} />
                              {app.location || "Not specified"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        {app.package != null
                          ? `${app.package} LPA`
                          : "Not specified"}
                      </td>

                      <td>
                        <span className="date-cell">
                          <CalendarDays size={14} />
                          {formatDate(app.appliedDate)}
                        </span>
                      </td>

                      <td>
                        <select
                          className={`status-select status-${(app.status || "applied").toLowerCase()}`}
                          value={app.status || "Applied"}
                          onChange={(e) =>
                            handleStatusChange(app._id, e.target.value)
                          }
                          aria-label={`Change ${app.company} application status`}
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="view-button"
                            onClick={() => handleViewDetails(app)}
                            title="View details"
                            aria-label="View application details"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            className="edit-button"
                            onClick={() => handleEdit(app)}
                            title="Edit application"
                            aria-label="Edit application"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => handleDelete(app._id)}
                            title="Delete application"
                            aria-label="Delete application"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            Showing {filteredApplications.length} of{" "}
            {applications.length} applications
          </div>
        </section>

        <footer className="footer">
          PlacementTrack © 2026 · Stay organised. Get placed.
        </footer>
      </main>

      {/* Add and edit application modal */}
      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) handleCloseForm();
          }}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Application" : "Add Application"}
                </h2>
                <p>Enter your company and job details.</p>
              </div>

              <button
                className="close-button"
                onClick={handleCloseForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <label>
                Company Name *
                <input
                  required
                  maxLength="100"
                  placeholder="e.g. Infosys"
                  value={form.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  className={formErrors.company ? "input-error" : ""}
                />
                {formErrors.company && (
                  <span className="field-error">{formErrors.company}</span>
                )}
              </label>

              <label>
                Job Role *
                <input
                  required
                  maxLength="100"
                  placeholder="e.g. Software Engineer"
                  value={form.role}
                  onChange={(e) => updateField("role", e.target.value)}
                  className={formErrors.role ? "input-error" : ""}
                />
                {formErrors.role && (
                  <span className="field-error">{formErrors.role}</span>
                )}
              </label>

              <div className="form-row">
                <label>
                  Location
                  <input
                    maxLength="100"
                    placeholder="Bangalore"
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                  />
                </label>

                <label>
                  Package (LPA)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="4.5"
                    value={form.package}
                    onChange={(e) => updateField("package", e.target.value)}
                    className={formErrors.package ? "input-error" : ""}
                  />
                  {formErrors.package && (
                    <span className="field-error">{formErrors.package}</span>
                  )}
                </label>
              </div>

              <div className="form-row">
                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Application Deadline
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => updateField("deadline", e.target.value)}
                    className={formErrors.deadline ? "input-error" : ""}
                  />
                  {formErrors.deadline && (
                    <span className="field-error">{formErrors.deadline}</span>
                  )}
                </label>
              </div>

              <label>
                Notes
                <textarea
                  maxLength="500"
                  placeholder="Add interview details, assessment information, contact details..."
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  className={formErrors.notes ? "input-error" : ""}
                />
                <span className="character-count">
                  {form.notes.length}/500 characters
                </span>
                {formErrors.notes && (
                  <span className="field-error">{formErrors.notes}</span>
                )}
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCloseForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Application"
                      : "Save Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Application details modal */}
      {showDetails && selectedApp && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowDetails(false);
          }}
        >
          <div className="modal details-modal" role="dialog" aria-modal="true">
            <div className="modal-heading">
              <div>
                <h2>Application Details</h2>
                <p>Complete information about this opportunity.</p>
              </div>
              <button
                className="close-button"
                onClick={() => setShowDetails(false)}
                aria-label="Close details"
              >
                <X />
              </button>
            </div>

            <div className="details-company">
              <div className="company-avatar large-avatar">
                {(selectedApp.company || "?").charAt(0).toUpperCase()}
              </div>
              <div>
                <h3>{selectedApp.company}</h3>
                <p>{selectedApp.role}</p>
                <StatusBadge status={selectedApp.status} />
              </div>
            </div>

            <div className="details-grid">
              <DetailItem
                label="Location"
                value={selectedApp.location || "Not specified"}
                icon={<MapPin size={17} />}
              />
              <DetailItem
                label="Package"
                value={
                  selectedApp.package != null
                    ? `${selectedApp.package} LPA`
                    : "Not specified"
                }
                icon={<TrendingUp size={17} />}
              />
              <DetailItem
                label="Applied date"
                value={formatDate(selectedApp.appliedDate)}
                icon={<CalendarDays size={17} />}
              />
              <DetailItem
                label="Deadline"
                value={formatDate(selectedApp.deadline)}
                icon={<Clock size={17} />}
              />
            </div>

            <div className="notes-panel">
              <h4>
                <FileText size={16} />
                Notes
              </h4>
              <p>
                {selectedApp.notes?.trim() ||
                  "No additional notes have been added."}
              </p>
            </div>

            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => setShowDetails(false)}
              >
                Close
              </button>
              <button
                className="primary-button"
                onClick={() => handleEdit(selectedApp)}
              >
                <Pencil size={16} />
                Edit Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable dashboard statistic card
function StatCard({ title, value, icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

// Reusable application detail row
function DetailItem({ label, value, icon }) {
  return (
    <div className="detail-item">
      <div className="detail-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

// Reusable status badge
function StatusBadge({ status }) {
  const safeStatus = status || "Applied";

  return (
    <span className={`detail-status status-${safeStatus.toLowerCase()}`}>
      {safeStatus}
    </span>
  );
}

export default App;
