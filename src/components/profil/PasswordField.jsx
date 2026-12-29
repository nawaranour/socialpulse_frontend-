import { useId, useState } from 'react'

export default function PasswordField({ label, value, onChange, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false)
  const id = useId()

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-on-surface-variant">{label}</label>
      <div className="flex items-center px-4 py-2.5 rounded-xl bg-surface-container-low border border-transparent focus-within:border-outline-variant focus-within:bg-surface-container-lowest transition-all">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          maxLength={128}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-on-surface text-sm focus:outline-none placeholder:text-on-surface-variant/60"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          className="material-symbols-outlined text-[18px] text-on-surface-variant hover:text-on-surface transition-colors"
        >
          {visible ? 'visibility_off' : 'visibility'}
        </button>
      </div>
    </div>
  )
}
