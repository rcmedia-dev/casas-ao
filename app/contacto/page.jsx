"use client";
import { useRef, useState } from "react";

const INFOS = [
  { icon: "ph-map-pin", title: "Escritório", text: "Av. 4 de Fevereiro, 142<br>Ingombota · Luanda" },
  { icon: "ph-phone", title: "Telefone", text: "+244 226 400 000<br>Seg–Sex · 9h–18h" },
  { icon: "ph-envelope-simple", title: "Email", text: "geral@casaviva.ao<br>suporte@casaviva.ao" },
  { icon: "ph-whatsapp-logo", title: "WhatsApp", text: "+244 924 000 000" },
];

export default function ContactoPage() {
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const formRef = useRef(null);

  const submeter = async (event) => {
    event.preventDefault();
    if (enviando) return;
    setEnviando(true);
    const dados = new FormData(event.currentTarget);
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: dados.get("nome") || "",
          email: dados.get("email") || "",
          assunto: dados.get("assunto") || "",
          mensagem: dados.get("mensagem") || "",
        }),
      });
      if (res.ok) {
        setEnviado(true);
        formRef.current?.reset();
      }
    } catch {}
    setEnviando(false);
  };

  return (
    <>
      {enviado && (
        <div className="max-w-page mx-auto px-6 mt-4 space-y-2">
          <div className="flex items-center gap-2 bg-white border border-line rounded-md shadow-card px-4 py-3 text-sm text-primary">
            <i className="ph ph-check-circle text-lg"></i> Mensagem enviada! Responderemos em menos de 24h.
          </div>
        </div>
      )}

      <section
        className="text-white"
        style={{
          background:
            "linear-gradient(120deg, rgba(7,149,214,.92), rgba(6,120,175,.92)), url('https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1600') center/cover",
        }}
      >
        <div className="max-w-page mx-auto px-6 py-12">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Contacte-nos</h1>
          <p className="text-[15px] opacity-90 mt-2">
            Estamos aqui para ajudar. Respondemos em menos de <span className="font-bold">24h</span>.
          </p>
        </div>
      </section>

      <div className="max-w-page mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 py-10 pb-20">
          <div>
            <h2 className="text-2xl font-extrabold mb-6">Informações</h2>
            {INFOS.map((item) => (
              <div key={item.title} className="flex gap-4 mb-7">
                <div className="w-11 h-11 rounded-md bg-primary/10 text-primary grid place-items-center text-xl shrink-0">
                  <i className={`ph ${item.icon}`}></i>
                </div>
                <div>
                  <h4 className="text-[15px] font-bold mb-0.5">{item.title}</h4>
                  <p className="text-muted text-sm">{item.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="form-panel bg-white border border-line rounded-md p-10 shadow-card">
            <h2 className="text-[22px] font-extrabold mb-2 tracking-tight">Envie-nos uma mensagem</h2>
            <p className="text-muted text-sm mb-7">Responderemos em menos de 24h.</p>
            <form ref={formRef} onSubmit={submeter} className="space-y-4">
              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                <div>
                  <label className="form-label">Nome</label>
                  <input type="text" name="nome" required placeholder="O seu nome" className="form-input" />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input type="email" name="email" required placeholder="o.seu@email.com" className="form-input" />
                </div>
              </div>
              <div>
                <label className="form-label">Assunto</label>
                <select name="assunto" className="form-input">
                  <option>Informação geral</option>
                  <option>Quero comprar</option>
                  <option>Quero arrendar</option>
                  <option>Quero anunciar</option>
                  <option>Suporte técnico</option>
                </select>
              </div>
              <div>
                <label className="form-label">Mensagem</label>
                <textarea
                  name="mensagem"
                  required
                  placeholder="Como podemos ajudar?"
                  className="form-input min-h-[100px] resize-y"
                ></textarea>
              </div>
              <button className="btn btn-primary btn-block" type="submit">
                <i className="ph ph-paper-plane-tilt"></i> Enviar mensagem
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
