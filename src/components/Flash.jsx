"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function Flash() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const msg = searchParams.get("msg");
  const tipo = searchParams.get("tipo");
  const [flash, setFlash] = useState(null);
  const ultimoPath = useRef(pathname);

  useEffect(() => {
    if (ultimoPath.current !== pathname) {
      ultimoPath.current = pathname;
      setFlash(null);
    }
    if (!msg) return;
    setFlash({ msg, tipo });
    const params = new URLSearchParams(window.location.search);
    params.delete("msg");
    params.delete("tipo");
    const qs = params.toString();
    window.history.replaceState(null, "", `${pathname}${qs ? `?${qs}` : ""}`);
  }, [msg, tipo, pathname]);

  if (!flash) return null;
  const cor =
    flash.tipo === "success" ? "text-primary" : flash.tipo === "error" ? "text-red-600" : "text-ink";
  return (
    <div className="max-w-page mx-auto px-6 mt-4 space-y-2">
      <div
        className={`flex items-center gap-2 bg-white border border-line rounded-md shadow-card px-4 py-3 text-sm ${cor}`}
      >
        <i className="ph ph-check-circle text-lg"></i> {flash.msg}
      </div>
    </div>
  );
}
