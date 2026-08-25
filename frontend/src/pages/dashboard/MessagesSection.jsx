import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../api.js";

export default function MessagesSection() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const data = await api.messages.list(token);
      setItems(data.messages || []);
    } catch (err) {
      setError(err.message || "Couldn't load messages.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleMarkRead(id) {
    try {
      await api.messages.markRead(token, id);
      setItems((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
    } catch (err) {
      setError(err.message || "Couldn't update this message.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this message?")) return;
    try {
      await api.messages.remove(token, id);
      setItems((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err.message || "Couldn't delete this message.");
    }
  }

  return (
    <div className="d-section">
      <div className="d-section-head">
        <h2>✉️ Messages</h2>
      </div>

      <p className="d-muted" style={{ marginBottom: 20 }}>
        Messages sent to you through your public portfolio's contact form will show up here.
      </p>

      {error && <p className="d-error-banner">{error}</p>}

      {loading ? (
        <p className="d-muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="d-muted">No messages yet.</p>
      ) : (
        <ul className="d-list">
          {items.map((m) => (
            <li className="d-list-item" key={m.id}>
              <div className="d-list-item-body">
                <h3 className="d-item-title">
                  {m.name} {!m.read && <span className="d-unread-dot" title="Unread" />}
                </h3>
                <p className="d-item-sub">{m.email}</p>
                <p className="d-item-sub">{m.message}</p>
                <p className="d-item-sub" style={{ opacity: 0.6 }}>
                  {new Date(m.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="d-list-item-actions">
                {!m.read && (
                  <button className="d-link-btn" onClick={() => handleMarkRead(m.id)}>
                    Mark read
                  </button>
                )}
                <button className="d-link-btn d-link-danger" onClick={() => handleDelete(m.id)}>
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