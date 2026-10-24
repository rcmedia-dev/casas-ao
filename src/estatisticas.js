/* Estatísticas por anúncio (determinísticas — em demo, será métrica real no backend) */
function hashId(s) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/* visita/contacto/favorito + posição média na procura */
export function estatisticasPorAnuncio(a) {
  const h = hashId(a.id || "x");
  const visitas = 35 + (h % 460);
  const contactos = Math.max(1, Math.round(visitas * 0.06));
  const favoritos = Math.round(visitas * 0.04);
  const posicaoMedia = 2 + (h % 16);
  return { visitas, contactos, favoritos, posicaoMedia };
}
