import CrudSection from "../../components/dashboard/CrudSection.jsx";
import { api } from "../../api.js";

const fields = [
  { name: "institution", label: "School / College" },
  { name: "degree", label: "Degree", placeholder: "e.g. B.Tech" },
  { name: "branch", label: "Branch", placeholder: "e.g. Computer Science" },
  { name: "startYear", label: "Start year", type: "number" },
  { name: "endYear", label: "End year (optional)", type: "number" },
  { name: "score", label: "Marks / CGPA", placeholder: "e.g. 8.7 CGPA" },
];

export default function EducationSection() {
  return (
    <CrudSection
      title="Education"
      emoji="🎓"
      emptyText="No education added yet — add your first one below."
      fields={fields}
      resourceApi={api.education}
      renderItem={(e) => (
        <>
          <h3 className="d-item-title">{e.institution}</h3>
          <p className="d-item-sub">
            {e.degree}
            {e.branch ? ` in ${e.branch}` : ""} · {e.startYear}–{e.endYear || "present"}
            {e.score ? ` · ${e.score}` : ""}
          </p>
        </>
      )}
    />
  );
}