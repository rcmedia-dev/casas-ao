export function truncatechars(value, limit) {
  const text = value == null ? "" : String(value);
  return text.length > limit ? text.slice(0, limit - 1) + "…" : text;
}

export function truncatewords(value, count) {
  const text = value == null ? "" : String(value);
  const words = text.trim().split(/\s+/);
  return words.length > count ? words.slice(0, count).join(" ") + "…" : text;
}

export function intcomma(value) {
  return (Number(value) || 0).toLocaleString("de-DE");
}

export function intcommaDecimal(value) {
  return (Number(value) || 0).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function nota(value) {
  return (Number(value) || 0).toLocaleString("pt-PT", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function toUtcDate(value) {
  if (!value) return null;
  const raw = String(value).replace(" ", "T");
  const iso = /Z$|[+-]\d\d:?\d\d$/.test(raw) ? raw : `${raw}Z`;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

const pad = (n) => String(n).padStart(2, "0");

export function dataCurta(value) {
  const d = toUtcDate(value);
  if (!d) return "";
  return `${pad(d.getUTCDate())} ${MESES[d.getUTCMonth()]} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

export function dataLonga(value) {
  const d = toUtcDate(value);
  if (!d) return "";
  return `${pad(d.getUTCDate())} ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}
