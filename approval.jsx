
const { useState, useEffect } = React;

const API_BASE = "";

function StatusBadge({ status }) {
  let className = "badge bg-secondary";
  if (status === "Approved") className = "badge bg-success";
  if (status === "Rejected") className = "badge bg-danger";
  if (status === "Pending") className = "badge bg-warning text-dark";

  return <span className={className}>{status}</span>;
}

function FilterPill({ label, value, active, onClick }) {
  const base = "btn btn-sm me-2 ";
  const variant = active ? "btn-primary" : "btn-outline-primary";
  return (
    <button
      type="button"
      className={base + variant}
      onClick={() => onClick(value)}
    >
      {label}
    </button>
  );
}

function ApprovalApp() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("Pending");

  async function loadSubmissions(filter) {
    setLoading(true);
    setError("");

    const status = filter && filter !== "All" ? filter : "";
    const query = status ? `?status=${encodeURIComponent(status)}` : "";

    try {
      const response = await fetch(`${API_BASE}/api/submissions${query}`);
      if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw new Error(problem.error || `Request failed with ${response.status}`);
      }
      const data = await response.json();
      setSubmissions(data);
    } catch (err) {
      console.error("Load error:", err);
      setError(
        "Unable to load submissions. Verify that the Node.js server is running, then refresh this page."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubmissions(activeFilter);
  }, [activeFilter]);

  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API_BASE}/api/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw new Error(problem.error || `Request failed with ${response.status}`);
      }

      const updated = await response.json();
      setSubmissions((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      console.error("Update error:", err);
      setError(
        "Could not update status. Check the API server connection and try again."
      );
    }
  }

  const counts = submissions.reduce(
    (acc, item) => {
      acc.total += 1;
      if (item.status === "Pending") acc.pending += 1;
      if (item.status === "Approved") acc.approved += 1;
      if (item.status === "Rejected") acc.rejected += 1;
      return acc;
    },
    { total: 0, pending: 0, approved: 0, rejected: 0 }
  );

  return (
    <div className="row justify-content-center">
      <div className="col-lg-10">
        <div className="card shadow-sm">
          <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h2 className="h5 mb-1">Submission Approval Queue</h2>
              <p className="small mb-0 text-muted">
                Approve or reject events that were submitted from the Submission
                page.
              </p>
            </div>
            <div className="text-end">
              <div className="small mb-1">
                <span className="me-2">
                  Total: <strong>{counts.total}</strong>
                </span>
                <span className="me-2 text-warning">
                  Pending: <strong>{counts.pending}</strong>
                </span>
                <span className="me-2 text-success">
                  Approved: <strong>{counts.approved}</strong>
                </span>
                <span className="text-danger">
                  Rejected: <strong>{counts.rejected}</strong>
                </span>
              </div>
              <div className="d-flex justify-content-end flex-wrap">
                <FilterPill
                  label="All"
                  value="All"
                  active={activeFilter === "All"}
                  onClick={setActiveFilter}
                />
                <FilterPill
                  label="Pending"
                  value="Pending"
                  active={activeFilter === "Pending"}
                  onClick={setActiveFilter}
                />
                <FilterPill
                  label="Approved"
                  value="Approved"
                  active={activeFilter === "Approved"}
                  onClick={setActiveFilter}
                />
                <FilterPill
                  label="Rejected"
                  value="Rejected"
                  active={activeFilter === "Rejected"}
                  onClick={setActiveFilter}
                />
              </div>
            </div>
          </div>

          <div className="card-body">
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {loading ? (
              <p className="text-muted mb-0">Loading submissions...</p>
            ) : submissions.length === 0 ? (
              <p className="text-muted mb-0">
                No submissions found for this filter yet.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead className="table-dark">
                    <tr>
                      <th scope="col">ID</th>
                      <th scope="col">Title</th>
                      <th scope="col">Speaker</th>
                      <th scope="col">Category</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-end">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((item) => (
                      <tr key={item.id}>
                        <td>{item.id}</td>
                        <td>
                          <div className="fw-semibold">{item.title}</div>
                          <div className="small text-muted">
                            {item.date || "Date TBD"} ·{" "}
                            {item.location || "Location TBD"}
                          </div>
                        </td>
                        <td>{item.speaker}</td>
                        <td>{item.category}</td>
                        <td>
                          <StatusBadge status={item.status || "Pending"} />
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-success"
                              onClick={() => updateStatus(item.id, "Approved")}
                              disabled={item.status === "Approved"}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => updateStatus(item.id, "Rejected")}
                              disabled={item.status === "Rejected"}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <hr className="my-4" />

            <h3 className="h6">JSON Data (for screenshot)</h3>
            <p className="text-muted small mb-1">
              This is the JSON returned from the Node.js REST API for the
              current filter.
            </p>
            <pre className="bg-light border rounded p-3 small">
{JSON.stringify(submissions, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

// Mount React into the root div
const approvalRoot = document.getElementById("approval-root");
if (approvalRoot) {
  const root = ReactDOM.createRoot(approvalRoot);
  root.render(<ApprovalApp />);
}
