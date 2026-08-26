import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import AuthModal from "../components/AuthModal.jsx";
import "./Portfolio.css";

// --- Edit these to make the page yours -------------------------------
const NAME = "Chetan Numberdar";
const TAGLINE = "Computer Science student, building small things and learning in public.";

const ABOUT = "I'm a Student Studying At Indira Gandhi University Meerpur. I'm Interested In Full Stack Web Development And Currently Learning [Some New Tools And Technologies Due To Which I Can Create Some Professional Websites].";

const SKILLS = ["JavaScript", "React", "Python", "SQL", "Git"];
const CONTACT_EMAIL = "chetannumberdar8@gmail.com";
// -----------------------------------------------------------------------

export default function Portfolio() {
  const { user, loading, logout } = useAuth();
  const [modalMode, setModalMode] = useState(null); // null | "login" | "register"

  return (
    <div className="portfolio">
      <main>
        <section className="p-hero">
          <p className="p-eyebrow mono">MY PORTFOLIO</p>
          <h1 className="p-hero-title">{NAME}</h1>
          <p className="p-hero-sub">{TAGLINE}</p>

          {!user && (
            <div className="p-hero-actions">
              <button className="p-cta" onClick={() => setModalMode("register")}>
                Create an account
              </button>
              <button className="p-cta-secondary" onClick={() => setModalMode("login")}>
                Sign in
              </button>
            </div>
          )}
        </section>

        <section id="about" className="p-section">
          <h2 className="p-section-title">About</h2>
          <p className="p-about-text">{ABOUT}</p>
          <div className="p-skills">
            {SKILLS.map((s) => (
              <span className="p-skill-pill" key={s}>
                {s}
              </span>
            ))}
          </div>
        </section>

        <section id="contact" className="p-section p-contact">
          <h2 className="p-section-title">Contact</h2>
          <p>
            Reach me at <a className="p-contact-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </section>
      </main>

      <footer className="p-footer">
        <span>{NAME}</span>
        <span className="p-footer-dim">Built with React, Express, Prisma &amp; Supabase.</span>
      </footer>

      {modalMode && <AuthModal initialMode={modalMode} onClose={() => setModalMode(null)} />}
    </div>
  );
}