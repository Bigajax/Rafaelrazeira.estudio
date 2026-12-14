import type { Metadata } from "next";
import { Prospeccao } from "@/components/crm/Prospeccao";
import { leadsDaProspeccao, listarTemplates } from "@/lib/crm/dados";
import { hojeSP } from "@/lib/crm/regras";

export const metadata: Metadata = { title: "Prospecção" };

/* A tela da prospecção (14/12/2026): o garimpo que nunca ouviu do Rafael,
   por segmento, só com quem tem canal. As regras estão em
   lib/crm/prospeccao.ts e o desenho em components/crm/Prospeccao.tsx.
   Os templates viajam junto pelo mesmo motivo do Hoje: o "Enviar primeira
   mensagem" precisa deles na hora do clique. */
export default async function PaginaProspeccao() {
  const [leads, templates] = await Promise.all([leadsDaProspeccao(), listarTemplates()]);
  return <Prospeccao leads={leads} templates={templates} hoje={hojeSP()} />;
}
