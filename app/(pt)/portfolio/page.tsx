import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { PortfolioNoite } from "@/components/portfolio/PortfolioNoite";
import { alternatesPara } from "@/lib/idiomas";

/* Página do link da bio: quase todo mundo chega do Instagram, pelo celular.
   Desde 10/12/2026 o pt é o PortfolioNoite (o desenho da /vitrine-digital, só
   com clientes que pagaram e estão no ar). O /en/portfolio segue no
   PortfolioPage, com o dicionário e a lista longa. */
const titulo = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-titulo" });

const description = "Lojas online e vitrines digitais de clientes do Razeira Studio, todas publicadas no endereço da marca. Abra qualquer uma no seu celular.";
export const metadata: Metadata = {
  title: "Portfólio",
  description,
  alternates: alternatesPara("/portfolio"),
};

export default function Page() {
  return <div className={titulo.variable}><PortfolioNoite /></div>;
}
