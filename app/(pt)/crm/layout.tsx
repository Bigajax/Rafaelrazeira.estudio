import type { Metadata } from "next";
import {
  Anton,
  Archivo,
  Bebas_Neue,
  Big_Shoulders,
  Bodoni_Moda,
  DM_Serif_Display,
  Fraunces,
  Instrument_Serif,
  Inter,
  Instrument_Sans,
  JetBrains_Mono,
  Oswald,
  Playfair_Display,
  Schibsted_Grotesk,
} from "next/font/google";
import s from "./crm.module.css";

/* As mesmas três vozes da /vitrine-digital e do /portfolio, e é essa a razão
   de estarem aqui: o CRM é área interna do MESMO produto. Um painel em
   Helvetica ao lado de um site em Archivo condensada seriam duas empresas. */
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
/* os títulos da ferramenta na Instrument Sans desde 29/10/2026, a régua do
   estúdio (docs/design-estudio.md). A Archivo segue no --font-display porque
   os posts do Marketing desenham com ela. */
const titulo = Instrument_Sans({ subsets: ["latin"], variable: "--font-titulo" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
/* A serifa leve é a primeira voz do título dos posts do Marketing (a
   segunda é a Archivo condensada). Só os posts usam; a ferramenta não. */
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
/* As outras combinações do título dos posts (01/10: "a tipografia, eu poderia
   trocar quando quisesse, para testar"). Os pares estão em TIPOGRAFIAS
   (lib/marketing/tipos.ts). Sem preload: o navegador só baixa a fonte que
   um post na tela usa, e o resto do CRM não paga por elas. */
const anton = Anton({ subsets: ["latin"], preload: false, weight: "400", variable: "--font-anton" });
const dmserif = DM_Serif_Display({ subsets: ["latin"], preload: false, weight: "400", style: ["normal", "italic"], variable: "--font-dmserif" });
const oswald = Oswald({ subsets: ["latin"], preload: false, variable: "--font-oswald" });
const playfair = Playfair_Display({ subsets: ["latin"], preload: false, style: ["normal", "italic"], variable: "--font-playfair" });
const bebas = Bebas_Neue({ subsets: ["latin"], preload: false, weight: "400", variable: "--font-bebas" });
/* A letra da /vitrine-digital (11/12/2026), por enquanto só no Hoje e na barra
   preta dele (ver "A BARRA PRETA DO HOJE" no crm.module.css). Variável própria
   para não mexer no --font-titulo das outras telas; sem preload, então só baixa
   onde alguém a usa. */
const noite = Schibsted_Grotesk({ subsets: ["latin"], preload: false, variable: "--font-noite" });
const fraunces = Fraunces({ subsets: ["latin"], preload: false, style: ["normal", "italic"], variable: "--font-fraunces" });
const shoulders = Big_Shoulders({ subsets: ["latin"], preload: false, variable: "--font-shoulders" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], preload: false, style: ["normal", "italic"], variable: "--font-bodoni" });
const titulos = [anton, dmserif, oswald, playfair, bebas, fraunces, shoulders, bodoni].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: { default: "CRM", template: "%s · CRM" },
  /* Ferramenta interna: fora do índice, e sem seguir link nenhum daqui. O
     middleware já barra quem não tem sessão, mas um robô que descobre a URL
     e a publica no resultado de busca é constrangimento sem invasão. */
  robots: { index: false, follow: false, nocache: true },
};

/* A tela do CRM não rola atrás de conteúdo carregado: ela é uma ferramenta
   aberta o dia inteiro, e o valor de cada abertura é o dado do momento. */
export const dynamic = "force-dynamic";

export default function LayoutCRM({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${s.app} ${display.variable} ${titulo.variable} ${body.variable} ${mono.variable} ${serif.variable} ${noite.variable} ${titulos}`}>
      {/* o tema escolhido (24/11) entra ANTES da primeira pintura, senão a tela
          pisca clara e depois escurece. Só lê o localStorage e marca o <html>;
          quem troca é o BotaoTema (components/crm/TemaELuz). */}
      <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("crm_tema")==="escuro")document.documentElement.dataset.crmTema="escuro"}catch(e){}` }} />
      {children}
    </div>
  );
}
