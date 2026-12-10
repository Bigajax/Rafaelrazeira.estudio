import type { Metadata } from "next";
import { Schibsted_Grotesk, Space_Mono } from "next/font/google";
import s from "./servicos.module.css";
import { Cabecalho, Hero, Corpo, Diferenciais, Processo, Duvidas, ChamadaFinal } from "@/components/servicos/sections";

/* 10/12/2026 (pedido do Rafael: "coloque em todas a mesma tipologia da /vitrine-digital"): a
   Schibsted Grotesk no título e no texto, no lugar da Archivo e da Inter. Uma instância só, na
   variável do título; a do corpo aponta para ela pelo style. A Archivo tinha eixo de largura: os
   font-stretch do CSS agora não fazem nada, e saem quando a página for refeita no desenho novo. */
const display = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { absolute: "Serviços de design e desenvolvimento digital | Rafael Razeira Estúdio" },
  description:
    "Landing pages, websites, vitrines digitais, e-commerces, painéis e integrações desenvolvidos de acordo com os objetivos e a operação de cada negócio.",
};

export default function Servicos() {
  return (
    <div className={`${s.page} ${display.variable} ${mono.variable}`} style={{ "--font-body": "var(--font-display)" } as React.CSSProperties}>
      <Cabecalho />
      <main>
        <Hero />
        <Corpo />
        <Diferenciais />
        <Processo />
        <Duvidas />
      </main>
      <ChamadaFinal />
    </div>
  );
}
