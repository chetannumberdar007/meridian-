import CrudSection from "../../components/dashboard/CrudSection.jsx";
import { api } from "../../api.js";

const fields = [
  { name: "name", label: "Skill name", placeholder: "e.g. Python" },
  { name: "category", label: "Category", placeholder: "Programming, Web Development, Database…" },
  { name: "level", label: "Level (1–5, optional)", type: "number" },
];

export default function SkillsSection() {
  return (
    <CrudSection
      title="Skills"
      emoji="🛠️"
      emptyText="No skills added yet — add your first one below."
      fields={fields}
      resourceApi={api.skills}
      renderItem={(s) => (
        <>
          <h3 className="d-item-title">{s.name}</h3>
          <p className="d-item-sub">
            {s.category}
            {s.level ? ` · Level ${s.level}/5` : ""}
          </p>
        </>
      )}
    />
  );
}