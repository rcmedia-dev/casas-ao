import Link from "next/link";

export default function Brand({ light = false, className = "" }) {
  return (
    <Link
      href="/"
      className={`brand-lockup ${light ? "is-light" : ""} ${className}`}
      aria-label="Casas.ao — página inicial"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/Casas_ao_Fivicon1.png" alt="" width="34" height="34" />
      <span>Casas<span className="brand-dot">.</span>ao</span>
    </Link>
  );
}
