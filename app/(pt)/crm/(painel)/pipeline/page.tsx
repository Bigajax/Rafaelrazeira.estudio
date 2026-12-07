import type { Metadata } from "next";
import { Quadro } from "@/components/crm/Quadro";
import { listarTemplates, quadro } from "@/lib/crm/dados";

export const metadata: Metadata = { title: "Funil" };

/* Os templates viajam junto (07/12/2026) para o "Responder" do card abrir
   a mensagem na hora, como no Hoje. */
export default async function PaginaPipeline() {
  const [{ leads, nichos, anuncios, hoje }, templates] = await Promise.all([quadro(), listarTemplates()]);
  return <Quadro leads={leads} nichos={nichos} anuncios={anuncios} hoje={hoje} templates={templates} />;
}
