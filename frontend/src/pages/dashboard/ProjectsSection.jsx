import CrudSection from "../../components/dashboard/CrudSection.jsx";
import { api } from "../../api.js";

const fields = [
  { name: "title", label: "Title" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "techStack", label: "Tech stack (comma separated)", placeholder: "React, Node.js, PostgreSQL" },
  { name: "link", label: "Link", type: "url", placeholder: "https://github.com/you/project" },
];

export default function ProjectsSection() {
  return (
    <CrudSection
      title="My Projects"
      emoji="💻"
      emptyText="No projects yet — add your first one below."
      fields={fields}
      resourceApi={api.projects}
      renderItem={(p) => (
        <>
          <h3 className="d-item-title">{p.title}</h3>
          {p.description && <p className="d-item-sub">{p.description}</p>}
          {p.techStack?.length > 0 && (
            <div className="d-pill-row">
              {p.techStack.map((t) => (
                <span className="d-pill" key={t}>
                  {t}
                </span>
              ))}
            </div>
          )}
          {p.link && (
            <a className="d-item-link" href={p.link} target="_blank" rel="noreferrer">
              {p.link}
            </a>
          )}
        </>
      )}
    />
  );
}