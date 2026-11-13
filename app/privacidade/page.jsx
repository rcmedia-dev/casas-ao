export default function PrivacidadePage() {
  return (
    <div className="max-w-page mx-auto px-6">
      <div className="max-w-[800px] mx-auto py-10 pb-20">
        <h1 className="text-[34px] font-extrabold tracking-tight mb-2">Política de Privacidade</h1>
        <p className="text-muted text-sm mb-10">Última atualização: 1 de Janeiro de 2025</p>
        <h2 className="text-xl font-bold my-8 mb-3">1. Recolha de dados</h2>
        <p className="text-slate-700 text-[15px] leading-[1.75] mb-3">
          A Casas.ao recolhe apenas os dados necessários para prestar os seus serviços: nome, email, telefone
          e informações do imóvel.
        </p>
        <h2 className="text-xl font-bold my-8 mb-3">2. Finalidade do tratamento</h2>
        <ul className="list-disc ml-6 text-slate-700 text-[15px] leading-[1.75] space-y-3">
          <li>Prestação dos serviços solicitados;</li>
          <li>Comunicação com o utilizador;</li>
          <li>Melhoria da plataforma;</li>
          <li>Cumprimento de obrigações legais.</li>
        </ul>
        <h2 className="text-xl font-bold my-8 mb-3">3. Partilha de dados</h2>
        <p className="text-slate-700 text-[15px] leading-[1.75] mb-3">
          Os dados não são partilhados com terceiros, exceto quando necessário para prestação do serviço ou por
          obrigação legal.
        </p>
        <h2 className="text-xl font-bold my-8 mb-3">4. Direitos do utilizador</h2>
        <p className="text-slate-700 text-[15px] leading-[1.75] mb-3">
          Nos termos do RGPD, o utilizador tem direito de acesso, retificação, eliminação, limitação,
          portabilidade e oposição ao tratamento dos seus dados. Pode exercer estes direitos através do email{" "}
          <strong>privacidade@casaviva.pt</strong>.
        </p>
        <h2 className="text-xl font-bold my-8 mb-3">5. Cookies</h2>
        <p className="text-slate-700 text-[15px] leading-[1.75] mb-3">
          Utilizamos cookies para melhorar a experiência de navegação. Pode gerir as preferências no seu browser.
        </p>
        <h2 className="text-xl font-bold my-8 mb-3">6. Segurança</h2>
        <p className="text-slate-700 text-[15px] leading-[1.75] mb-3">
          Implementamos medidas técnicas e organizacionais adequadas para proteger os dados pessoais contra
          acessos não autorizados.
        </p>
      </div>
    </div>
  );
}
