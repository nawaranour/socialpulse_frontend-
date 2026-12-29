// Liste déroulante pour changer d'analyse (tableau de bord, test, rapport)
import { date } from "../../utils/format";

export default function AnalysisPicker({ analyses, value, onChange }) {
  if (analyses.length < 2) return null;
  return (
    <label className="flex items-center gap-space-xs font-label-inline text-label-inline text-on-surface-variant">
      <span className="material-symbols-outlined text-[18px]">dataset</span>
      <span className="sr-only">Analyse affichée</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-surface-container-low text-on-surface px-3 py-1.5 rounded-full focus:outline-none cursor-pointer max-w-[260px]"
      >
        {analyses.map((a) => (
          <option key={a.id} value={a.id}>
            {a.file_name} · {date(a.created_at)}
          </option>
        ))}
      </select>
    </label>
  );
}
