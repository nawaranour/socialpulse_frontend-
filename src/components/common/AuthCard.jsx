// Carte centrée avec le logo, utilisée par les pages de mot de passe et d'invitation
import { Link } from "react-router-dom";
import { GRADIENT } from "../../constants";

export const authInput =
  "w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface font-body-md text-body-md rounded-full px-5 py-3 outline-none transition-all placeholder:text-on-surface-variant/40 focus-visible:ring-2 focus-visible:ring-primary/40";
export const authLabel = "font-label-uppercase text-label-uppercase text-on-surface-variant pl-space-xs";
export const authButton =
  "w-full py-3 px-6 rounded-full font-label-inline text-label-inline tracking-wide font-medium text-white bg-gradient-to-r from-[#c9145a] via-[#e1306c] to-[#e8503a] shadow-md hover:shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2";

export default function AuthCard({ title, subtitle, children }) {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-gutter bg-surface-bright">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-space-lg">
          <Link to="/" className="flex items-center gap-space-sm">
            <div className={`w-9 h-9 rounded-full ${GRADIENT} flex items-center justify-center`}>
              <span className="material-symbols-outlined text-white text-[20px]">insights</span>
            </div>
            <span className="font-headline-md text-headline-md tracking-tight text-on-surface font-light">
              Social<span className={`font-medium ${GRADIENT} bg-clip-text text-transparent`}>Pulse</span>
            </span>
          </Link>
        </div>
        <div className="bg-surface-container-lowest rounded-lg p-space-lg sm:p-margin shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col gap-space-md">
          <div className="text-center">
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{title}</h1>
            {subtitle && <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
