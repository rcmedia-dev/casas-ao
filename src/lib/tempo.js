const CHUNKS = [
  [60 * 60 * 24 * 365, "ano", "anos"],
  [60 * 60 * 24 * 30, "mês", "meses"],
  [60 * 60 * 24 * 7, "semana", "semanas"],
  [60 * 60 * 24, "dia", "dias"],
  [60 * 60, "hora", "horas"],
  [60, "minuto", "minutos"],
];

export function timesince(value, now = new Date()) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "";
  let seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds <= 0) return "0\u00a0minutos";

  const parts = [];
  for (const [unit, singular, plural] of CHUNKS) {
    const count = Math.floor(seconds / unit);
    if (count) {
      parts.push(`${count}\u00a0${count === 1 ? singular : plural}`);
      seconds -= count * unit;
      if (parts.length === 2) break;
    }
  }
  return parts.join(", ");
}
