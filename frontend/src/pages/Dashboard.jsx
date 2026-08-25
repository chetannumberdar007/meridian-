import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ProfileSection from "./dashboard/ProfileSection.jsx";
import ProjectsSection from "./dashboard/ProjectsSection.jsx";
import SkillsSection from "./dashboard/SkillsSection.jsx";
import CertificatesSection from "./dashboard/CertificatesSection.jsx";
import EducationSection from "./dashboard/EducationSection.jsx";
import MessagesSection from "./dashboard/MessagesSection.jsx";
import ContactsSection from "./dashboard/ContactsSection.jsx";
import "./Dashboard.css";

const NAV_ITEMS = [
  { key: "profile", label: "My Profile", emoji: "👤" },
  { key: "projects", label: "My Projects", emoji: "💻" },
  { key: "skills", label: "Skills", emoji: "🛠️" },
  { key: "certificates", label: "Certificates", emoji: "🏆" },
  { key: "education", label: "Education", emoji: "🎓" },
  { key: "messages", label: "Messages", emoji: "✉️" },
  { key: "contacts", label: "Contacts", emoji: "📞" },
];

const SECTION_COMPONENTS = {
  profile: ProfileSection,
  projects: ProjectsSection,
  skills: SkillsSection,
  certificates: CertificatesSection,
  education: EducationSection,
  messages: MessagesSection,
  contacts: ContactsSection,
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState(null); // null = show the tile grid

  function handleSignOut() {
    logout();
    navigate("/");
  }

  const ActiveSection = active ? SECTION_COMPONENTS[active] : null;

  return (
    <div className="dash">
      <header className="dash-topbar">
        <button className="dash-signout" onClick={handleSignOut}>
          Sign out
        </button>
      </header>

      <main className="dash-main">
        <div className="dash-welcome">
          <h1>Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
          <p>Hello Friends This is My Portfolio Dashboard 
            MySelf Chetan Numberdar Student Of Cse At IGU Meerpur.</p>
        </div>

        {!active ? (
          <div className="dash-tile-grid">
            {NAV_ITEMS.map((item) => (
              <button key={item.key} className="dash-tile" onClick={() => setActive(item.key)}>
                <span className="dash-tile-emoji">{item.emoji}</span>
                <span className="dash-tile-label">{item.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="dash-section-wrap">
            <button className="dash-back-btn" onClick={() => setActive(null)}>
              ← Back to Dashboard
            </button>
            {ActiveSection && <ActiveSection />}
          </div>
        )}
      </main>
    </div>
  );
}