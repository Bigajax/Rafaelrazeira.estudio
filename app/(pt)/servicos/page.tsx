import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { ServicosNoite } from "@/components/servicos/ServicosNoite";
import { OFERTA } from "@/lib/oferta";
import { DEGRAUS } from "@/lib/oferta-performance";

/* Desde 10/12/2026 a /servicos é o ServicosNoite: o desenho da /vitrine-digital e só os dois
   serviços que o estúdio vende agora (vitrine digital e loja online). A "prancheta" de 21/07,
   com oito serviços, fica em components/servicos/sections.tsx, sem uso. */
const titulo = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-titulo" });

const R = OFERTA.pt.preco;
const description = `Os dois serviços do Razeira Studio para quem vende pelo Instagram: a vitrine digital, com o pedido pronto no WhatsApp, por ${R(OFERTA.pt.vitrine.total)}, e a loja online, com Pix e cartão, por ${R(DEGRAUS.loja.cheio)}.`;
export const metadata: Metadata = {
  title: { absolute: "Vitrine digital e loja online | Razeira Studio" },
  description,
};

export default function Servicos() {
  return <div className={titulo.variable}><ServicosNoite /></div>;
}
