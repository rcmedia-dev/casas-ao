/* Eye toggle — mostra/esconde a password nos formulários de autenticação */
export default function EyeIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.6 10.6 0 0 1 12 19C5 19 1 12 1 12a19.8 19.8 0 0 1 5.06-5.94" />
      <path d="M22 12s-1.5 2.63-4.06 4.94" />
      <path d="M9.9 5.24A10.6 10.6 0 0 1 12 5c7 0 11 7 11 7a19.9 19.9 0 0 1-2.16 3.06" />
      <path d="m2 2 20 20" />
    </svg>
  );
}
