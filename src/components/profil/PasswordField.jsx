import { useState } from 'react'

export default function PasswordField({ label, value, onChange, placeholder }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-on-surface-variant">{label}</label>
      <div className="flex items-center px-4 py-2.5 rounded-xl bg-surface-container-low border border-transparent focus-within:border-[#e2bec3] focus-within:bg-white transition-all">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm focus:outline-none placeholder:text-[#8e6f74]/60"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="material-symbols-outlined text-[18px] text-[#8e6f74] hover:text-on-surface transition-colors"
        >
          {visible ? 'visibility_off' : 'visibility'}
        </button>
      </div>
    </div>
  )
}