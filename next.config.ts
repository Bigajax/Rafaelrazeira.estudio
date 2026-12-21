import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* O build de conferência sem derrubar o dev (01/10): `next build` por
     cima de um dev de pé na 3000 apaga o CSS do dev, porque os dois usam a
     mesma .next. Com NEXT_DIST_DIR=.next-build o build vai para outra
     pasta e o dev nem percebe. Sem a variável (a Vercel, o dev), é a .next
     de sempre. */
  distDir: process.env.NEXT_DIST_DIR || ".next",
  /* O molde privado é lido pelo servidor; acompanha a função no deploy. */
  outputFileTracingIncludes: {
    "/crm/performance/placas": ["./docs/placas/molde.html"],
  },
  /* O balão de dev do Next (<nextjs-portal>) nascia por cima do "RAFAEL
     RAZEIRA" do header e passava por bug de layout em todo teste de celular
     em localhost. Ele não existe no build de produção (verificado com
     `next start`: nenhum nextjs-portal no DOM, logo limpo em 320/360/390px),
     então o problema era só de bancada. Mandado para o canto oposto do
     cabeçalho, em vez de desligado: o indicador de rota e de build é útil. */
  devIndicators: { position: "bottom-right" },
  /* AVIF na frente do WebP. O padrão do Next é só WebP, e o que decide aqui
     é o quadro estático do hero (/assets/demo/xavier-hero-still.jpg): ele é a
     primeira imagem grande da /vitrine-digital e a maioria do tráfego chega
     por 4G, no navegador interno do Instagram. Em AVIF ele cai por volta de
     um terço do WebP no mesmo tamanho de tela. Quem não suporta AVIF recebe
     WebP, e quem não suporta nenhum dos dois recebe o JPEG original: a lista
     é uma negociação por Accept, não uma troca de formato.
     Custo: a primeira requisição de cada tamanho paga a conversão no servidor;
     da segunda em diante sai do cache da Vercel. */
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      {
        source: "/evento/qr-raspadinha-monograma-preto-branco.png",
        headers: [
          {
            key: "Content-Disposition",
            value: 'attachment; filename="qr-raspadinha-monograma-preto-branco.png"',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/", destination: "/estudio", permanent: false },
      { source: "/termos", destination: "/termos.html", permanent: false },
      { source: "/privacidade", destination: "/privacidade.html", permanent: false },
      /* a /e-commerce de julho virou a /loja-online (07/11/2026): o nome do
         produto é "Loja online" e a página antiga dizia R$ 3.499 */
      { source: "/e-commerce", destination: "/loja-online", permanent: true },
      /* o Atendimento virou o Hoje (10/11/2026): era a mesma tela em dois
         endereços. Temporário, para o favorito antigo não quebrar. */
      { source: "/crm/atendimento", destination: "/crm", permanent: false },
    ];
  },
  // A home (/estudio) é página do Next desde 10/12/2026 (app/(pt)/estudio). O
  // index.html estático de public/estudio saiu junto: a Vercel resolve
  // index.html de subpasta sozinha, e os dois disputariam o mesmo endereço.
  // A pasta public/estudio continua: as páginas estáticas abaixo usam o CSS e
  // os módulos dela, e os caminhos relativos (css/…, js/…) resolvem na raiz,
  // daí os dois mapas.
  // Briefing e propostas viviam com URLs sem .html (cleanUrls do deploy
  // estático antigo); os rewrites mantêm esses links compartilhados vivos.
  async rewrites() {
    return [
      /* /landing-page é a segunda página estática: o destino do tráfego
         pago da Meta. Ela mora em public/landing-page/index.html mas usa
         o CSS e os módulos da /estudio pelos dois mapas abaixo, então a
         página nova não duplica uma linha de layout. */
      { source: "/landing-page", destination: "/landing-page/index.html" },
      /* A Black (04/11/2026): só o topo, com o pagamento ("black-799" em
         lib/propostas.ts). O link do botão da transmissão do WhatsApp. */
      { source: "/black", destination: "/black/index.html" },
      /* A versão em inglês da mesma página (11/09/2026): outro index.html
         em public/en/landing-page, os mesmos /css e /js dos mapas abaixo. */
      { source: "/en/landing-page", destination: "/en/landing-page/index.html" },
      { source: "/css/:path*", destination: "/estudio/css/:path*" },
      { source: "/js/:path*", destination: "/estudio/js/:path*" },
      { source: "/briefing", destination: "/briefing.html" },
      { source: "/proposta/:slug", destination: "/proposta/:slug.html" },
      /* O onboarding de cliente que não é loja (NEAM, 29/10): as
         perguntas antes da proposta, salvas pela /api/material. */
      { source: "/onboarding/:slug", destination: "/onboarding/:slug.html" },
      /* O checklist do cliente (aba Projetos do CRM): uma página só para
         todas as lojas, que lê a chave do próprio endereço. */
      { source: "/checklist/:loja", destination: "/entrega/checklist.html" },
    ];
  },
};

export default nextConfig;
