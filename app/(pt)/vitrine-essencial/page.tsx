import type { Metadata } from "next";
import { Schibsted_Grotesk, Inter } from "next/font/google";
import { Analytics, FAQ, Header, Hero, MobileBar } from "@/components/vitrine/sections";
import { Depoimentos, Etapas, FimNovo, LojasNoAr, Placar, Preco, QuemFazCurto, Rodape } from "@/components/vitrine/mobbin";
import { SemAncoraDoAnuncio } from "@/components/vitrine/SemAncoraDoAnuncio";
import { LangProvider } from "@/components/i18n";
import { SITE } from "@/lib/idiomas";
import { ptEssencial } from "@/messages/vitrine.essencial.pt";
import styles from "../vitrine-digital/vitrine.module.css";

/* ---------- a /vitrine-essencial (19/12/2026) ----------
   A Vitrine Essencial, R$ 499: a prévia vai ao ar como está. Decisão do
   Rafael em 19/12, com o fechamento travado no preço. É a /vitrine-digital
   inteira (mesmas seções, mesmo CSS, mesmo formulário e quiz) com o
   dicionário messages/vitrine.essencial.pt.tsx por cima: quem mexer numa
   mexe na outra. O `pagina.id` do dicionário ("vitrine-digital-essencial")
   é o que separa as duas no CRM, na rota do lead e na Mixpanel.
   Sem tela de carregamento, como a irmã: tráfego pago frio. */
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const titulo = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-titulo" });

const title = `${ptEssencial.meta.title} | Razeira Studio`;

export const metadata: Metadata = {
  /* absolute: o modelo do layout poria travessão na aba */
  title: { absolute: title },
  description: ptEssencial.meta.description,
  alternates: { canonical: `${SITE}/vitrine-essencial` },
  openGraph: { title, description: ptEssencial.meta.description, url: `${SITE}/vitrine-essencial`, locale: "pt_BR", type: "website", images: [{ url: "/assets/og-razeira.png", width: 1200, height: 630, alt: "razeira.studio" }] },
};

export default function VitrineEssencialPage() {
  return <LangProvider lang="pt" messages={ptEssencial}><div className={`${styles.site} ${styles.botoesApple} ${styles.tipoTitulo} ${styles.estruturaCentro} ${styles.semFontesExtras} ${styles.letraDoHero} ${styles.essencial} ${titulo.variable} ${body.variable}`}>
    <SemAncoraDoAnuncio />
    <Header />
    <main>
      <Hero />
      <Placar />
      <LojasNoAr />
      <Depoimentos />
      <Etapas />
      <QuemFazCurto />
      <Preco />
      <FimNovo />
      <FAQ />
    </main>
    <Rodape noite />
    <MobileBar />
    <Analytics />
  </div></LangProvider>;
}
