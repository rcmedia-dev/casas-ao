/* /imoveis (página antiga) — redirect para a nova Descobrir */
import { redirect } from "next/navigation";

export default function ImoveisPage() {
  redirect("/app");
}
