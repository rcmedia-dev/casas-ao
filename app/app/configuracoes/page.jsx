/* /app/configuracoes (antiga tela de settings) — mesmo ecrã Conta do painel */
import { redirect } from 'next/navigation';

export default function ConfiguracoesPage() {
  redirect('/dashboard?tab=conta');
}
