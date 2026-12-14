import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { LojaOnline } from "@/components/loja-online/LojaOnline";
import n from "@/components/loja-online/noite.module.css";
import { SemAncoraDoAnuncio } from "@/components/vitrine/SemAncoraDoAnuncio";
import { DEGRAUS, MENSALIDADE_ECOMMERCE } from "@/lib/oferta-performance";
import { SITE } from "@/lib/idiomas";

/* ---------- a /loja-online (07/11/2026) ----------
   A página de anúncio da Loja online, no design oficial do estúdio. Ela
   substitui a /e-commerce de julho (design antigo, "a partir de R$ 3.499"
   e o WhatsApp errado), que agora redireciona para cá (next.config.ts).
   A comunicação de e-commerce para moda e calçados mantém a URL e a
   identificação loja-online para preservar a atribuição das campanhas. */
/* 10/12/2026: a letra da /vitrine-digital (Schibsted Grotesk) na página toda, título e corpo: a
   classe .letra aponta --font-body para a mesma família. Saíram a Instrument Sans e a Inter. */
const titulo = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-titulo" });

const loja = DEGRAUS.loja;
const mensal = MENSALIDADE_ECOMMERCE.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
const title = "E-commerce para marcas de moda e calçados | Razeira Studio";
const description = `Aumente suas vendas com seu próprio e-commerce. Montagem por R$ ${loja.cheio.toLocaleString("pt-BR")} e R$ ${mensal} por mês após a entrega. Solicite a proposta pelo WhatsApp.`;

export const metadata: Metadata = {
  /* absolute: o modelo do layout acrescentaria o nome do estúdio,
     repetindo o nome e pondo travessão na aba */
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE}/loja-online` },
  openGraph: { title, description, url: `${SITE}/loja-online`, locale: "pt_BR", type: "website", images: [{ url: "/assets/og-razeira.png", width: 1200, height: 630, alt: "Monograma RR do estúdio" }] },
};

export default function LojaOnlinePage() {
  const schema = {
    "@context": "https://schema.org", "@type": "Service", name: "E-commerce para moda e calçados",
    description, url: `${SITE}/loja-online`, serviceType: "Criação de e-commerce",
    provider: { "@type": "ProfessionalService", name: "Razeira Studio", url: SITE },
    offers: { "@type": "Offer", price: loja.cheio, priceCurrency: "BRL", url: `${SITE}/loja-online` },
  };
  return <div className={`${titulo.variable} ${n.letra}`}>
    <SemAncoraDoAnuncio />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <LojaOnline />
  </div>;
}
