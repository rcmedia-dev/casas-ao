// imovel/[id] (antiga pagina de detalhes) - redirect para a nova Descobrir com o imovel selecionado
import { redirect } from 'next/navigation';

export default async function ImovelPage({ params }) {
  const { id } = await params;
  redirect('/app?imovel=' + id);
}

