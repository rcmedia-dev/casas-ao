"use client";
import { useEffect, useState, use } from "react";

export default function ArtigoPage({ params }) {
  const { id } = use(params);
  const [post, setPost] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let activo = true;
    fetch(`/api/blog/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!activo) return;
        if (data && !data.error) {
          setPost(data);
          document.title = `${data.titulo} — Blog Casas.ao`;
        }
      })
      .catch(() => {})
      .finally(() => {
        if (activo) setCarregando(false);
      });
    return () => {
      activo = false;
    };
  }, [id]);

  if (carregando) {
    return (
      <div className="max-w-page mx-auto px-6 py-20 text-center text-muted">
        <i className="ph ph-spinner-gap text-3xl animate-spin mb-2"></i>
        <p>A carregar artigo...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-page mx-auto px-6 py-20 text-center">
        <h1 className="text-xl font-bold mb-2">Artigo não encontrado</h1>
        <a href="/blog" className="btn btn-primary">Ver todos os artigos</a>
      </div>
    );
  }

  return (
    <div className="max-w-page mx-auto px-6">
      <div className="max-w-[760px] mx-auto py-10 pb-20">
        <div className="flex items-center gap-2 text-[13px] text-muted mb-5">
          <a href="/" className="text-primary hover:underline">Início</a>
          <i className="ph ph-caret-right text-xs opacity-60"></i>
          <a href="/blog" className="text-primary hover:underline">Blog</a>
          <i className="ph ph-caret-right text-xs opacity-60"></i>
          <span>{post.cat}</span>
        </div>

        <div className="aspect-[16/8] rounded-md overflow-hidden bg-slate-200 mb-8">
          {post.img && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={post.img} alt={post.titulo} className="w-full h-full object-cover" />
          )}
        </div>
        <h1 className="text-3xl md:text-[42px] font-extrabold tracking-tight mb-4 leading-tight">{post.titulo}</h1>
        <div className="flex gap-5 text-muted text-sm flex-wrap pb-6 ">
          <span className="inline-flex items-center gap-1.5"><i className="ph ph-user"></i> {post.autor}</span>
          <span className="inline-flex items-center gap-1.5"><i className="ph ph-calendar"></i> {post.data}</span>
          <span className="inline-flex items-center gap-1.5"><i className="ph ph-clock"></i> {post.leitura} de leitura</span>
        </div>
        <div className="text-base text-slate-700 leading-[1.8]">
          <p className="mb-4">{post.excerpt}</p>
          <h2 className="text-2xl font-bold text-ink my-8 mb-4">Introdução</h2>
          <p className="mb-4">
            Este artigo explora os pontos essenciais a considerar no contexto atual do mercado imobiliário
            angolano. Se está a pensar comprar, vender ou arrendar, estas dicas vão ajudá-lo a tomar decisões
            mais informadas.
          </p>
          <h2 className="text-2xl font-bold text-ink my-8 mb-4">O que precisa de saber</h2>
          <ul className="list-disc ml-6 text-slate-700 space-y-2">
            <li>Conheça bem o mercado local antes de avançar;</li>
            <li>Consulte um especialista em crédito habitação;</li>
            <li>Verifique toda a documentação do imóvel;</li>
            <li>Negocie com base em dados reais de mercado.</li>
          </ul>
          <h2 className="text-2xl font-bold text-ink my-8 mb-4">Conclusão</h2>
          <p className="mb-4">
            Tomar decisões informadas é o primeiro passo para um processo imobiliário bem-sucedido. Conte com a
            Casas.ao para o acompanhar em cada etapa.
          </p>
        </div>
      </div>
    </div>
  );
}
