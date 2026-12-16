// submission.jsx - React Submission Page for PSU Academic Tickets
// Uses fetch() to POST JSON data to the Node.js REST API.

const { useState } = React;

const API_BASE = "http://localhost:3000";

function SubmissionApp() {
  const emptyForm = {
    title: "",
    description: "",
    speaker: "",
    category: "",
    date: "",
    location: "",
  };

  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState("info");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function validate(values) {
    const newErrors = {};

    if (!values.title.trim()) newErrors.title = "Title is required.";
    if (!values.description.trim())
      newErrors.description = "Short description / abstract is required.";
    if (!values.speaker.trim())
      newErrors.speaker = "Speaker / host name is required.";
    if (!values.category.trim())
      newErrors.category = "Category (e.g., Lecture, Concert) is required.";

    if (values.date && !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      newErrors.date = "Date must be in YYYY-MM-DD format.";
    }

    return newErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage("");
    setStatusType("info");

    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/api/submissions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw new Error(problem.error || `Request failed with ${response.status}`);
      }

      const created = await response.json();
      setStatusMessage(
        `Submitted for approval! Ticket ID: ${created.id}, status: ${created.status}.`
      );
      setStatusType("success");
      setFormData(emptyForm);
    } catch (err) {
      console.error("Submission error:", err);
      setStatusMessage(
        "Could not submit event. Make sure the Node.js server is running on port 3000, then try again."
      );
      setStatusType("danger");
    } finally {
      setIsSubmitting(false);
    }
  }

  function fieldClass(name) {
    return "form-control" + (errors[name] ? " is-invalid" : "");
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="card shadow-sm">
          <div className="card-header">
            <h2 className="h5 mb-0">Event Submission Form</h2>
          </div>
          <div className="card-body">
            {statusMessage && (
              <div className={`alert alert-${statusType}`} role="alert">
                {statusMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="title" className="form-label">
                  Session / Event Title <span className="text-danger">*</span>
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className={fieldClass("title")}
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., IST 256 Project Showcase"
                />
                {errors.title && (
                  <div className="invalid-feedback">{errors.title}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">
                  Description / Abstract <span className="text-danger">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  className={fieldClass("description")}
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Brief explanation of what this event is about."
                />
                {errors.description && (
                  <div className="invalid-feedback">{errors.description}</div>
                )}
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="speaker" className="form-label">
                    Speaker / Host <span className="text-danger">*</span>
                  </label>
                  <input
                    id="speaker"
                    name="speaker"
                    type="text"
                    className={fieldClass("speaker")}
                    value={formData.speaker}
                    onChange={handleChange}
                    placeholder="Name of the presenter or organization"
                  />
                  {errors.speaker && (
                    <div className="invalid-feedback">{errors.speaker}</div>
                  )}
                </div>

                <div className="col-md-6">
                  <label htmlFor="category" className="form-label">
                    Category <span className="text-danger">*</span>
                  </label>
                  <select
                    id="category"
                    name="category"
                    className={fieldClass("category")}
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="">Select a category</option>
                    <option value="Lecture">Lecture</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Concert">Concert</option>
                    <option value="Sports">Sports</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.category && (
                    <div className="invalid-feedback">{errors.category}</div>
                  )}
                </div>
              </div>

              <div className="row g-3 mt-1">
                <div className="col-md-6">
                  <label htmlFor="date" className="form-label">
                    Date
                  </label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    className={fieldClass("date")}
                    value={formData.date}
                    onChange={handleChange}
                  />
                  {errors.date && (
                    <div className="invalid-feedback">{errors.date}</div>
                  )}
                </div>

                <div className="col-md-6">
                  <label htmlFor="location" className="form-label">
                    Location / Room
                  </label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    className={fieldClass("location")}
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g., Westgate E202"
                  />
                </div>
              </div>

              <div className="mt-4 d-flex gap-2">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit for Approval"}
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => {
                    setFormData(emptyForm);
                    setErrors({});
                    setStatusMessage("");
                  }}
                >
                  Reset
                </button>
              </div>
            </form>

            <hr className="my-4" />

            <h3 className="h6">JSON Preview (for screenshot)</h3>
            <p className="text-muted small mb-1">
              This shows the JSON payload that is sent to the Node.js REST API
              when you submit.
            </p>
            <pre className="bg-light border rounded p-3 small">
{JSON.stringify(formData, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

// Mount only if the element exists on the page
const submissionRoot = document.getElementById("submission-root");
if (submissionRoot) {
  const root = ReactDOM.createRoot(submissionRoot);
  root.render(<SubmissionApp />);
}
