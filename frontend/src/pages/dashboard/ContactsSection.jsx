import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../api.js";

export default function ContactsSection() {
  const { token } = useAuth();
  const [values, setValues] = useState({ phone: "", linkedin: "", github: "", location: "" });
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.profile
      .get(token)
      .then(({ profile }) => {
        setEmail(profile.email);
        setValues({
          phone: profile.phone || "",
          linkedin: profile.linkedin || "",
          github: profile.github || "",
          location: profile.location || "",
        });
      })
      .catch((err) => setError(err.message || "Couldn't load your contact info."))
      .finally(() => setLoading(false));
  }, [token]);

  function update(field, val) {
    setValues((v) => ({ ...v, [field]: val }));
    setSaved(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.profile.update(token, values);
      setSaved(true);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="d-muted">Loading…</p>;

  return (
    <div className="d-section">
      <div className="d-section-head">
        <h2>📞 Contacts</h2>
      </div>

      <p className="d-muted" style={{ marginBottom: 20 }}>
        This is how people reading your public portfolio can reach you. Email and name come from
        your profile — everything else you can set here.
      </p>

      {error && <p className="d-error-banner">{error}</p>}

      <form className="d-form" onSubmit={handleSubmit}>
        <div className="d-field">
          <label>Email</label>
          <input type="email" value={email} disabled />
        </div>

        <div className="d-field">
          <label>Phone</label>
          <input type="tel" value={values.phone} onChange={(e) => update("phone", e.target.value)} />
        </div>

        <div className="d-field">
          <label>LinkedIn</label>
          <input type="url" placeholder="https://linkedin.com/in/…" value={values.linkedin} onChange={(e) => update("linkedin", e.target.value)} />
        </div>

        <div className="d-field">
          <label>GitHub</label>
          <input type="url" placeholder="https://github.com/…" value={values.github} onChange={(e) => update("github", e.target.value)} />
        </div>

        <div className="d-field">
          <label>Location</label>
          <input type="text" placeholder="City, Country" value={values.location} onChange={(e) => update("location", e.target.value)} />
        </div>

        <div className="d-form-actions">
          <button className="d-btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save changes"}
          </button>
          {saved && <span className="d-saved-note">Saved.</span>}
        </div>
      </form>
    </div>
  );
}