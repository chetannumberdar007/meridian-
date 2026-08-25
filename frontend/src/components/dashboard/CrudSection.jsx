import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";

const emptyValues = (fields) => Object.fromEntries(fields.map((f) => [f.name, ""]));

export default function CrudSection({ title, emoji, emptyText, fields, resourceApi, renderItem }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [values, setValues] = useState(emptyValues(fields));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const data = await resourceApi.list(token);
      const key = Object.keys(data)[0];
      setItems(data[key] || []);
    } catch (err) {
      setError(err.message || "Couldn't load this section.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startAdd() {
    setEditingId(null);
    setValues(emptyValues(fields));
    setFieldErrors({});
    setShowForm(true);
  }

  function startEdit(item) {
    setEditingId(item.id);
    const next = {};
    for (const f of fields) {
      next[f.name] = Array.isArray(item[f.name]) ? item[f.name].join(", ") : item[f.name] ?? "";
    }
    setValues(next);
    setFieldErrors({});
    setShowForm(true);
  }

  function cancelForm() {
    setShowForm(false);
    setEditingId(null);
    setFieldErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    try {
      if (editingId) {
        await resourceApi.update(token, editingId, values);
      } else {
        await resourceApi.create(token, values);
      }
      await refresh();
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      if (err.fields) setFieldErrors(err.fields);
      else setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this entry? This can't be undone.")) return;
    try {
      await resourceApi.remove(token, id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err.message || "Couldn't delete this entry.");
    }
  }

  return (
    <div className="d-section">
      <div className="d-section-head">
        <h2>
          {emoji} {title}
        </h2>
        {!showForm && (
          <button className="d-btn-primary" onClick={startAdd}>
            + Add
          </button>
        )}
      </div>

      {error && <p className="d-error-banner">{error}</p>}

      {showForm && (
        <form className="d-form" onSubmit={handleSubmit}>
          {fields.map((f) => (
            <div className="d-field" key={f.name}>
              <label>{f.label}</label>
              {f.type === "textarea" ? (
                <textarea
                  rows={3}
                  value={values[f.name]}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                />
              ) : (
                <input
                  type={f.type || "text"}
                  placeholder={f.placeholder}
                  value={values[f.name]}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                />
              )}
              {fieldErrors[f.name] && <span className="d-field-error">{fieldErrors[f.name]}</span>}
            </div>
          ))}
          <div className="d-form-actions">
            <button className="d-btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : editingId ? "Save changes" : "Add"}
            </button>
            <button className="d-btn-ghost" type="button" onClick={cancelForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="d-muted">Loading…</p>
      ) : items.length === 0 && !showForm ? (
        <p className="d-muted">{emptyText}</p>
      ) : (
        <ul className="d-list">
          {items.map((item) => (
            <li className="d-list-item" key={item.id}>
              <div className="d-list-item-body">{renderItem(item)}</div>
              <div className="d-list-item-actions">
                <button className="d-link-btn" onClick={() => startEdit(item)}>
                  Edit
                </button>
                <button className="d-link-btn d-link-danger" onClick={() => handleDelete(item.id)}>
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