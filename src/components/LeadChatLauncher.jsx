"use client";

import { useState } from "react";
import { LeadChatDialog } from "./LeadContactosList";

export default function LeadChatLauncher({ lead, currentUser }) {
  const [aberta, setAberta] = useState(false);

  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAberta(true)}>
        <i className="ph ph-chat-circle-text" aria-hidden="true"></i> Abrir conversa
      </button>
      {aberta && (
        <LeadChatDialog
          lead={lead}
          currentUser={currentUser}
          peerName="Anunciante"
          peerSubtitle="Conversa sobre o seu pedido"
          onClose={() => setAberta(false)}
        />
      )}
    </>
  );
}