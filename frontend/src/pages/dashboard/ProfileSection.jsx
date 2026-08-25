import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../api.js";

export default function ProfileSection() {
  const { token } = useAuth();
  const [values, setValues] = useState({ name: "", bio: "", photoUrl: "", phone: "", linkedin: "", github: "", location: "" });
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.profile
      .get(token)
      .then(({ profile }) => {
        setEmail(profile.email);
        setValues({
          name: profile.name || "",
          bio: profile.bio || "",
          photoUrl: profile.photoUrl || "",
          phone: profile.phone || "",
          linkedin: profile.linkedin || "",
          github: profile.github || "",
          location: profile.location || "",
        });
      })
      .catch((err) => setError(err.message || "Couldn't load your profile."))
      .finally(() => setLoading(false));
  }, [token]);

  function update(field, val) {
    setValues((v) => ({ ...v, [field]: val }));
    setSaved(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setError("");
    try {
      await api.profile.update(token, values);
      setSaved(true);
    } catch (err) {
      if (err.fields) setFieldErrors(err.fields);
      else setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="d-muted">Loading…</p>;

  return (
    <div className="d-section">
      <div className="d-section-head">
        <h2>👤 My Profile</h2>
      </div>

      {error && <p className="d-error-banner">{error}</p>}

      <form className="d-form" onSubmit={handleSubmit}>
        <div className="d-field">
          <label>Photo URL</label>
          <input type="url" placeholder="https://…" value={values.photoUrl} onChange={(e) => update("photoUrl", e.target.value)} />
          {values.photoUrl && <img src={values.photoUrl} alt="Preview" className="d-photo-preview" />}
        </div>

        <div className="d-field">
          <label>Name</label>
          <input type="text" value={values.name} onChange={(e) => update("name", e.target.value)} />
          {fieldErrors.name && <span className="d-field-error">{fieldErrors.name}</span>}
        </div>

        <div className="d-field">
          <label>Email</label>
          <input type="email" value={email} disabled />
          <span className="d-field-hint">Email can't be changed here.</span>
        </div>

        <div className="d-field">
          <label>Bio</label>
          <textarea rows={4} value={values.bio} onChange={(e) => update("bio", e.target.value)} />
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