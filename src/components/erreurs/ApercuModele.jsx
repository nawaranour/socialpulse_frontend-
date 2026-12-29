import { useState } from 'react'
import { errorMessage, templatesApi } from '../../api/client'

// Liste de toutes les colonnes reconnues (obligatoires et facultatives) + téléchargement du modèle
export default function ApercuModele({ colonnes }) {
  const [erreur, setErreur] = useState('')
  const nbRequises = colonnes.filter((c) => c.required).length

  const telecharger = async () => {
    setErreur('')
    try {
      await templatesApi.downloadSample()
    } catch (err) {
      setErreur(errorMessage(err))
    }
  }

  return (
    <div className="w-full bg-surface-container-low rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-medium text-on-surface-variant">Colonnes reconnues</span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#c35110] bg-[#ffdbcd] px-2.5 py-1 rounded-full">
          {nbRequises} requises
        </span>
      </div>

      <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm divide-y divide-surface-container-low">
        {colonnes.map((c) => (
          <div key={c.key} className="grid grid-cols-12 px-4 py-2.5 text-xs items-center gap-2">
            <div className="col-span-5 font-medium text-on-surface flex items-center gap-1.5">
              <span className={`material-symbols-outlined text-[15px] ${c.required ? 'text-primary' : 'text-on-surface-variant/50'}`}>
                {c.required ? 'check_circle' : 'radio_button_unchecked'}
              </span>
              {c.label}
            </div>
            <div className="col-span-7 font-mono text-on-surface-variant truncate" title={c.accepted_names.join(', ')}>
              {c.accepted_names.slice(0, 3).join(', ')}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={telecharger}
        className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-secondary hover:underline"
      >
        <span className="material-symbols-outlined text-[18px]">download</span>
        Télécharger le fichier modèle (CSV)
      </button>
      {erreur && <p className="mt-2 text-xs text-error">{erreur}</p>}

      <div className="mt-4 flex items-center gap-2 text-xs text-on-surface-variant">
        <span className="material-symbols-outlined text-secondary text-[18px]">verified</span>
        Formats compatibles : .CSV, .XLSX, exports Meta Business Suite (FR / EN)
      </div>
    </div>
  )
}
