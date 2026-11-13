"use client";
import { useEffect, useState } from "react";

export default function FaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [aberta, setAberta] = useState(null);

  useEffect(() => {
    fetch("/api/faqs")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.faqs) setFaqs(data.faqs);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <section className="py-14 text-white" style={{ background: "linear-gradient(135deg, var(--color-footer), var(--color-primary-deep))" }}>
        <div className="max-w-page mx-auto px-6 text-center">
          <h1 className="text-3xl md:text-[42px] font-extrabold text-white mb-2 tracking-tight">
            Perguntas frequentes
          </h1>
          <p className="opacity-80">Respostas às dúvidas mais comuns.</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-page mx-auto px-6">
          <div className="max-w-[800px] mx-auto">
            {faqs.map((f, idx) => {
              const open = aberta === idx;
              return (
                <div key={f.id} className="bg-white border border-line rounded-md mb-3 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setAberta(open ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-[15px] cursor-pointer hover:bg-body transition"
                  >
                    {f.pergunta}
                    <i
                      className={`ph ph-plus text-primary text-xl transition-transform duration-200 ${
                        open ? "rotate-45" : ""
                      }`}
                    ></i>
                  </button>
                  <div
                    className={`grid transition-all duration-200 ${
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden px-6 text-muted text-sm leading-[1.7]">
                      <p className="pb-5">{f.resposta}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
