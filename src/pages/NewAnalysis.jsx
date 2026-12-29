import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Papa from "papaparse";
import { analysesApi, errorCode, errorDetails, errorMessage } from "../api/client";
import { rememberAnalysis } from "../hooks/useCurrentAnalysis";

const MAX_SIZE = 10 * 1024 * 1024; // 10 Mo
const PREVIEW_ROWS = 5;

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export default function NewAnalysis() {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null); // le fichier accepté
  const [preview, setPreview] = useState(null); // { headers, rows, total }
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading
  const [uploadPct, setUploadPct] = useState(0);

  function reset() {
    setFile(null);
    setPreview(null);
    setError("");
  }

  function handleFile(f) {
    if (!f) return;
    reset();

    const name = f.name.toLowerCase();
    const isCsv = name.endsWith(".csv");
    const isXlsx = name.endsWith(".xlsx");

    // Vérifications : un message clair au lieu d'un plantage
    if (!isCsv && !isXlsx) {
      setError("Format non pris en charge. Choisissez un fichier .csv ou .xlsx.");
      return;
    }
    if (f.size === 0) {
      setError("Ce fichier est vide. Choisissez un fichier contenant vos publications.");
      return;
    }
    if (f.size > MAX_SIZE) {
      setError(`Ce fichier est trop volumineux (${formatSize(f.size)}). La taille maximale est de 10 Mo.`);
      return;
    }

    // Excel : pas d'aperçu côté navigateur, la vérification se fera avec le serveur
    if (isXlsx) {
      setFile(f);
      return;
    }

    // CSV : on lit le fichier pour afficher un aperçu
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const headers = res.meta.fields ?? [];
        if (headers.length < 2 || res.data.length === 0) {
          setError("Aucune publication détectée. Vérifiez que la première ligne contient les noms des colonnes.");
          return;
        }
        setFile(f);
        setPreview({ headers, rows: res.data.slice(0, PREVIEW_ROWS), total: res.data.length });
      },
      error: () => setError("Impossible de lire ce fichier. Vérifiez qu'il s'agit d'un CSV valide."),
    });
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }

  // Envoi réel du fichier. Le serveur contrôle aussitôt la structure :
  // colonnes manquantes -> page Erreurs avec la liste exacte ; sinon -> suivi du traitement.
  async function launch() {
    setStatus("loading");
    setError("");
    setUploadPct(0);
    try {
      const analysis = await analysesApi.upload(file, setUploadPct);
      rememberAnalysis(analysis.id);
      navigate(`/analyses/suivi?analyse=${analysis.id}`);
    } catch (err) {
      setStatus("idle");
      if (errorCode(err) === "INVALID_STRUCTURE") {
        navigate("/erreurs", { state: { fileName: file.name, ...errorDetails(err) } });
        return;
      }
      setError(errorMessage(err, "L'envoi du fichier a échoué."));
    }
  }
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-space-xl py-space-xl">
      <div className="flex flex-col gap-space-xs">
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-light">Nouvelle analyse</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Importez l'historique de vos publications pour lancer l'analyse.
        </p>
      </div>

      {/* ============ ZONE DE DÉPÔT ============ */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Choisir un fichier CSV ou Excel"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`group cursor-pointer rounded-xl border-2 border-dashed p-space-xl transition-all duration-300 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
          dragging
            ? "border-primary bg-primary-fixed/20"
            : "border-outline-variant bg-surface-container-lowest hover:border-primary hover:shadow-md"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files[0]);
            e.target.value = ""; // permet de re-choisir le même fichier
          }}
        />
        <div className="flex flex-col items-center justify-center py-space-lg">
          <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center mb-space-md group-hover:scale-105 transition-transform motion-reduce:transform-none">
            <span className="material-symbols-outlined text-[32px] text-on-surface-variant group-hover:text-primary transition-colors">
              upload_file
            </span>
          </div>
          <p className="font-headline-md text-headline-md text-on-surface font-normal mb-space-xs">
            Glissez votre fichier ici ou{" "}
            <span className="text-primary font-medium underline decoration-1 underline-offset-4">parcourez vos dossiers</span>
          </p>
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            Formats acceptés : CSV ou Excel (.xlsx), 10 Mo maximum
          </span>
        </div>
      </div>

      {/* ============ MESSAGE D'ERREUR ============ */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-space-sm p-space-md rounded bg-error-container/40 text-on-error-container font-body-md text-body-md"
        >
          <span className="material-symbols-outlined text-[20px] text-error">error</span>
          <span>{error}</span>
        </div>
      )}

      {/* ============ APERÇU DU FICHIER ============ */}
      {file && (
        <div className="flex flex-col bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-space-md pb-space-md">
            <div className="flex items-center gap-space-md">
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[20px]">description</span>
              </div>
              <div className="flex flex-col">
                <span className="font-body-md text-body-md font-semibold text-on-surface break-all">{file.name}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {formatSize(file.size)}
                  {preview && ` · ${preview.total.toLocaleString("fr-FR")} lignes`}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">
                  Fichier prêt à être traité
                </span>
              </div>
              <button
                type="button"
                onClick={reset}
                className="font-label-inline text-label-inline text-secondary hover:text-on-secondary-fixed-variant transition-colors"
              >
                Changer de fichier
              </button>
            </div>
          </div>

          {preview ? (
            <>
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-surface-container-low/60">
                      {preview.headers.map((h) => (
                        <th key={h} scope="col" className="py-3 px-4 font-label-uppercase text-label-uppercase text-on-surface-variant whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container-low">
                    {preview.rows.map((row, i) => (
                      <tr key={i} className="hover:bg-surface-container-low/40 transition-colors">
                        {preview.headers.map((h) => (
                          <td key={h} className="py-3.5 px-4 font-body-sm text-body-sm text-on-surface max-w-xs truncate">
                            {String(row[h] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant pt-space-md">
                Aperçu des {preview.rows.length} premières lignes.
              </p>
            </>
          ) : (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              L'aperçu n'est pas disponible pour les fichiers Excel. Le fichier sera vérifié au lancement de l'analyse.
            </p>
          )}
        </div>
      )}

      {/* ============ ACTION PRINCIPALE ============ */}
      <div className="flex justify-center items-center pb-space-xl">
        <button
          type="button"
          onClick={launch}
          disabled={!file || status === "loading"}
          className="group px-8 py-3.5 rounded-full bg-gradient-to-r from-[#e1306c] via-[#e8503a] to-[#ee6a22] text-white font-body-md text-body-md font-medium shadow-[0_10px_25px_-5px_rgba(225,48,108,0.3)] hover:shadow-[0_15px_30px_-5px_rgba(225,48,108,0.4)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 flex items-center gap-space-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none"
        >
          {status === "loading" ? (
            <>
              <span className="material-symbols-outlined text-[18px] animate-spin motion-reduce:animate-none">progress_activity</span>
              <span>{uploadPct < 100 ? `Envoi du fichier… ${uploadPct} %` : "Vérification de la structure…"}</span>
            </>
          ) : (
            <>
              <span>Lancer l'analyse</span>
              <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5">arrow_forward</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}