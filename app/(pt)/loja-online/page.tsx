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
   O nome do produto é "Loja online" (cofre, entrada-199-regra, 04/11);
   "e-commerce" só aparece aqui, no título e na descrição do Google,
   porque é o termo que se busca. Sem tela de carregamento, pelo mesmo
   motivo da /vitrine-digital: é tráfego pago frio. */
/* 10/12/2026: a letra da /vitrine-digital (Schibsted Grotesk) na página toda, título e corpo: a
   classe .letra aponta --font-body para a mesma família. Saíram a Instrument Sans e a Inter. */
const titulo = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-titulo" });

const loja = DEGRAUS.loja;
const mensal = MENSALIDADE_ECOMMERCE.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
const title = "Loja online para loja de roupa e tênis | Razeira Studio";
const description = `Aumente suas vendas com uma loja online (e-commerce) em que o cliente escolhe o tamanho, vê o frete e paga no Pix ou no cartão, sem esperar você responder. Implantação R$ ${loja.cheio.toLocaleString("pt-BR")} e R$ ${mensal} por mês depois da entrega.`;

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
    "@context": "https://schema.org", "@type": "Service", name: "Loja online",
    description, url: `${SITE}/loja-online`, serviceType: "Criação de loja online",
    provider: { "@type": "ProfessionalService", name: "Razeira Studio", url: SITE },
    offers: { "@type": "Offer", price: loja.cheio, priceCurrency: "BRL", url: `${SITE}/loja-online` },
  };
  return <div className={`${titulo.variable} ${n.letra}`}>
    <SemAncoraDoAnuncio />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <LojaOnline />
  </div>;
}
