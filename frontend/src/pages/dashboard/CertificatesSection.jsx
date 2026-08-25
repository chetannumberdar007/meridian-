import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../api.js";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "/api").replace(/\/api$/, "");

const emptyValues = { name: "", organization: "", issuedOn: "", credentialUrl: "" };

export default function CertificatesSection() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [values, setValues] = useState(emptyValues);
  const [file, setFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const data = await api.certificates.list(token);
      setItems(data.certificates || []);
    } catch (err) {
      setError(err.message || "Couldn't load certificates.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startAdd() {
    setValues(emptyValues);
    setFile(null);
    setFieldErrors({});
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([k, v]) => formData.append(k, v));
      if (file) formData.append("file", file);

      await api.certificates.create(token, formData);
      await refresh();
      setShowForm(false);
    } catch (err) {
      if (err.fields) setFieldErrors(err.fields);
      else setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this certificate? This can't be undone.")) return;
    try {
      await api.certificates.remove(token, id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err.message || "Couldn't delete this certificate.");
    }
  }

  return (
    <div className="d-section">
      <div className="d-section-head">
        <h2>🏆 Certificates</h2>
        {!showForm && (
          <button className="d-btn-primary" onClick={startAdd}>
            + Add
          </button>
        )}
      </div>

      {error && <p className="d-error-banner">{error}</p>}

      {showForm && (
        <form className="d-form" onSubmit={handleSubmit}>
          <div className="d-field">
            <label>Certificate name</label>
            <input
              type="text"
              value={values.name}
              onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            />
            {fieldErrors.name && <span className="d-field-error">{fieldErrors.name}</span>}
          </div>

          <div className="d-field">
            <label>Issuing organization</label>
            <input
              type="text"
              value={values.organization}
              onChange={(e) => setValues((v) => ({ ...v, organization: e.target.value }))}
            />
            {fieldErrors.organization && <span className="d-field-error">{fieldErrors.organization}</span>}
          </div>

          <div className="d-field">
            <label>Date issued</label>
            <input
              type="date"
              value={values.issuedOn}
              onChange={(e) => setValues((v) => ({ ...v, issuedOn: e.target.value }))}
            />
          </div>

          <div className="d-field">
            <label>Credential link (optional)</label>
            <input
              type="url"
              placeholder="https://…"
              value={values.credentialUrl}
              onChange={(e) => setValues((v) => ({ ...v, credentialUrl: e.target.value }))}
            />
          </div>

          <div className="d-field">
            <label>Certificate file (PDF, PNG, or JPG — optional, max 5MB)</label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="d-form-actions">
            <button className="d-btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Add"}
            </button>
            <button className="d-btn-ghost" type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="d-muted">Loading…</p>
      ) : items.length === 0 && !showForm ? (
        <p className="d-muted">No certificates added yet — add your first one below.</p>
      ) : (
        <ul className="d-list">
          {items.map((c) => (
            <li className="d-list-item" key={c.id}>
              <div className="d-list-item-body">
                <h3 className="d-item-title">{c.name}</h3>
                <p className="d-item-sub">
                  {c.organization}
                  {c.issuedOn ? ` · ${new Date(c.issuedOn).toLocaleDateString()}` : ""}
                </p>
                <div className="d-pill-row">
                  {c.credentialUrl && (
                    <a className="d-item-link" href={c.credentialUrl} target="_blank" rel="noreferrer">
                      Credential link
                    </a>
                  )}
                  {c.fileUrl && (
                    <a className="d-item-link" href={`${API_ORIGIN}${c.fileUrl}`} target="_blank" rel="noreferrer">
                      View file
                    </a>
                  )}
                </div>
              </div>
              <div className="d-list-item-actions">
                <button className="d-link-btn d-link-danger" onClick={() => handleDelete(c.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}