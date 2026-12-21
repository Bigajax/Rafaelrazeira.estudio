import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { EstudioNoite } from "@/components/estudio/EstudioNoite";
import { SITE } from "@/lib/idiomas";

/* A home do estúdio, para onde "/" redireciona (next.config.ts). Desde 10/12/2026 é esta página
   do Next, no desenho da /vitrine-digital; até aí era o HTML estático de public/estudio/index.html.
   O título, a descrição e o JSON-LD vieram de lá (19/10/2026), com o nome novo da marca: o
   "alternateName" guarda o antigo, para a busca ligar os dois. Perfil novo entra em sameAs. */
const titulo = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-titulo" });

const title = "Razeira Studio: vitrine digital e loja online para lojas";
const description = "Vitrines digitais e lojas online (e-commerce) para quem vende pelo Instagram: catálogo com foto, preço e tamanho, pedido pronto no WhatsApp ou pagamento na própria loja. Estúdio em Maringá, mais de 100 lojas criadas.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE}/estudio` },
  openGraph: { title: "Razeira Studio: vitrine digital e e-commerce para lojas", description, url: `${SITE}/`, siteName: "Razeira Studio", locale: "pt_BR", type: "website", images: [{ url: "/assets/og-razeira.png", width: 1200, height: 630, alt: "Razeira Studio" }] },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE}/#estudio`,
  name: "Razeira Studio",
  alternateName: "Rafael Razeira Estúdio",
  description: "Estúdio de design que faz vitrines digitais e lojas online para lojas pequenas: catálogo com foto, preço e tamanho, e o pedido pronto no WhatsApp ou o pagamento na própria loja.",
  url: `${SITE}/`,
  logo: `${SITE}/assets/favicon.png`,
  image: `${SITE}/assets/og-razeira.png`,
  telephone: "+55 44 99124-6187",
  email: "rafaelrazeira.estudio@gmail.com",
  address: { "@type": "PostalAddress", addressLocality: "Maringá", addressRegion: "PR", addressCountry: "BR" },
  areaServed: { "@type": "Country", name: "Brasil" },
  founder: { "@type": "Person", name: "Rafael Razeira" },
  sameAs: ["https://www.instagram.com/razeira.studio/", "https://www.linkedin.com/in/razeirarafa", "https://www.facebook.com/profile.php?id=61591963821667"],
  hasOfferCatalog: {
    "@type": "OfferCatalog", name: "Serviços",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Vitrine digital", url: `${SITE}/vitrine-digital` } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Loja online", url: `${SITE}/loja-online` } },
    ],
  },
};

export default function Estudio() {
  return <div className={titulo.variable}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <EstudioNoite />
  </div>;
}
