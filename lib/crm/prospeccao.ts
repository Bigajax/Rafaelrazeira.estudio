/* ============================================================
   A TELA DA PROSPECÇÃO (14/12/2026)

   O Rafael: "no CRM tá difícil de eu entender um pouco as categorias e
   conseguir entrar em contato". A medição do dia, no banco e na tela:
   - a "Prospecção do dia" era o quinto grupo do Hoje, depois de 45 contatos;
   - o seletor de segmento tinha 18 opções, com o mesmo nicho escrito de dois
     jeitos ("tatuagem" e "estúdio de tatuagem", "streetwear" e "streetwear
     eua") e loja misturada com clínica e arquitetura;
   - o segmento que abria por padrão, "roupas femininas", tinha 40 de 67 sem
     WhatsApp nem Instagram; em streetwear os 67 tinham os dois;
   - a linha não dizia cidade nem canal, e a ficha não mostrava o telefone
     nem o gancho do dossiê.

   Ele escolheu, vendo o desenho, uma tela só para isso (/crm/prospeccao),
   no branco do CRM. As regras desta tela moram aqui, puras:
   - SÓ ENTRA NA VEZ QUEM TEM CANAL (WhatsApp ou Instagram). Quem não tem
     vai para "falta achar o contato" e não ocupa lugar na fila;
   - os segmentos repetidos são juntados e separados em dois blocos, lojas
     (o que a vitrine vende) e outros negócios;
   - dentro do segmento, o quente primeiro; o teto do dia é o mesmo do Hoje
     (PROSPECCAO_POR_DIA, 11/11): número pessoal não aguenta leva grande.

   ---------- a aba "Já chamei" (14/12/2026, à tarde) ----------
   No primeiro dia de uso o Rafael mandou sete mensagens e disse: "mandei
   mensagem para um e agora não sei para onde ele foi". Tinham ido para a
   coluna Contatado do Funil, e para lugar nenhum mais: a tela só mostrava
   quem nunca ouviu dele e o Hoje não tem grupo para garimpo em silêncio
   (39 outros estavam assim, com o retorno vencido). Agora quem recebeu a
   primeira mensagem e não respondeu fica na segunda aba desta tela, com o
   dia de voltar. Respondeu, sobe para "Responder agora" no Hoje.
   No mesmo pedido, o grupo "Prospecção do dia" saiu do Hoje: eram as mesmas
   lojas em duas telas.

   ---------- "Anunciam agora" (22/12/2026) ----------
   O Rafael pediu para mapear as lojas que já vendem e já investem,
   "principalmente quem investe em anúncio". É o primeiro botão e atravessa
   os segmentos: a loja continua contada no segmento dela. A ordem ali é a
   dos sinais, quem tem mais primeiro; no empate, quem tem mais anúncios. O mapa vem de fora (Biblioteca de
   Anúncios) e fica velho: a ficha diz o dia da leitura.

   Nunca: contar no segmento quem não dá para contatar; juntar segmento
   aqui sem mudar a lista SEGMENTOS (nicho novo aparece sozinho, em Outros
   negócios, com o próprio nome).
   ============================================================ */

import { nichoDe, PROSPECCAO_POR_DIA } from "./atendimento";
import { arrobaDe, diaEmSP, diasDesde, numeroWhatsapp } from "./regras";
import { ehNoPipeline, type LeadPainel } from "./tipos";

export type BlocoDoSegmento = "sinais" | "lojas" | "outros";
export type Segmento = { id: string; nome: string; bloco: BlocoDoSegmento; quantos: number };

/* O `id` é o nicho principal; `nichos` são todas as grafias que caem nele,
   em minúscula, como o `nichoDe` devolve. */
const SEGMENTOS: { id: string; nome: string; bloco: BlocoDoSegmento; nichos: string[] }[] = [
  { id: "streetwear", nome: "Streetwear", bloco: "lojas", nichos: ["streetwear", "streetwear eua", "surfwear", "skate shop"] },
  /* 14/12/2026: 9 dos 10 fechamentos do estúdio vieram de street, tênis e esporte, e o garimpo do dia
     trouxe lojas de esporte e de camisa de time; sem esta linha elas caíam em Outros negócios. */
  { id: "artigos esportivos", nome: "Esporte e futebol", bloco: "lojas", nichos: ["artigos esportivos", "camisas de futebol"] },
  { id: "roupas femininas", nome: "Roupas femininas", bloco: "lojas", nichos: ["roupas femininas", "moda feminina", "moda e vestuário"] },
  { id: "moda masculina", nome: "Moda masculina", bloco: "lojas", nichos: ["moda masculina"] },
  { id: "semijoias", nome: "Semijoias", bloco: "lojas", nichos: ["semijoias"] },
  { id: "loja de celulares", nome: "Celulares", bloco: "lojas", nichos: ["loja de celulares"] },
  { id: "bolos e doces", nome: "Bolos e doces", bloco: "lojas", nichos: ["bolos e doces"] },
  { id: "decoração e presentes", nome: "Decoração e presentes", bloco: "lojas", nichos: ["decoração e presentes"] },
  { id: "tatuagem", nome: "Tatuagem", bloco: "outros", nichos: ["tatuagem", "estúdio de tatuagem"] },
  { id: "pet shop", nome: "Pet shop", bloco: "outros", nichos: ["pet shop"] },
  { id: "móveis planejados", nome: "Móveis planejados", bloco: "outros", nichos: ["móveis planejados"] },
  { id: "clínica de estética", nome: "Estética", bloco: "outros", nichos: ["clínica de estética"] },
  { id: "arquitetura e interiores", nome: "Arquitetura", bloco: "outros", nichos: ["arquitetura e interiores"] },
  { id: "clínica odontológica", nome: "Odontologia", bloco: "outros", nichos: ["clínica odontológica"] },
  { id: "barbearia", nome: "Barbearia", bloco: "outros", nichos: ["barbearia"] },
];
const POR_NICHO = new Map(SEGMENTOS.flatMap((s) => s.nichos.map((n) => [n, s] as const)));

/* Streetwear abre a tela: é o segmento com os dois canais em todos os
   contatos e o único do garimpo que chegou à prévia (medição de 14/12). */
export const SEGMENTO_PADRAO = "streetwear";
export const SEM_SEGMENTO = "sem segmento";
/* Não é um nicho: é quem tinha anúncio no ar na última leitura. */
export const ANUNCIANTES = "anunciam agora";
export const anuncia = (l: Pick<LeadPainel, "dossie">) => (l.dossie?.mapa?.anuncios ?? 0) > 0;
const forca = (l: LeadPainel) => l.dossie?.mapa?.sinais.length ?? 0;

const comMaiuscula = (t: string) => t.charAt(0).toLocaleUpperCase("pt-BR") + t.slice(1);

/** O segmento de um contato: o da lista, ou o próprio nicho em Outros negócios. */
export function segmentoDe(l: Pick<LeadPainel, "nicho">): Omit<Segmento, "quantos"> {
  const nicho = nichoDe(l);
  const conhecido = POR_NICHO.get(nicho);
  if (conhecido) return { id: conhecido.id, nome: conhecido.nome, bloco: conhecido.bloco };
  if (!nicho) return { id: SEM_SEGMENTO, nome: "Sem segmento", bloco: "outros" };
  return { id: nicho, nome: comMaiuscula(nicho), bloco: "outros" };
}

type ComCanal = Pick<LeadPainel, "whatsapp" | "instagram">;
export const temWhatsapp = (l: ComCanal) => Boolean(numeroWhatsapp(l.whatsapp));
export const temInstagram = (l: ComCanal) => Boolean(arrobaDe(l.instagram));
export const temCanal = (l: ComCanal) => temWhatsapp(l) || temInstagram(l);
/** "WhatsApp e Instagram", "WhatsApp", "Instagram" ou vazio. */
export const canaisDe = (l: ComCanal) => [temWhatsapp(l) ? "WhatsApp" : "", temInstagram(l) ? "Instagram" : ""].filter(Boolean).join(" e ");

/** "(42) 99860-8088" a partir do que estiver no cadastro. */
export function telefoneLegivel(bruto: string | null): string | null {
  const n = numeroWhatsapp(bruto);
  if (!n) return null;
  const d = n.slice(2);
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
}

/** A nota do Maps que o garimpo deixou nas anotações: "nota 5 (10 avaliações)". */
export function notaDoMaps(notas: string | null | undefined): string | null {
  const achado = /nota (\d(?:[.,]\d)?) \((\d+) avalia/.exec(notas ?? "");
  if (!achado) return null;
  const quantas = Number(achado[2]);
  return `nota ${achado[1].replace(".", ",")} no Maps, ${quantas} ${quantas === 1 ? "avaliação" : "avaliações"}`;
}

const ORDEM_DO_VEREDITO: Record<string, number> = { quente: 0, morno: 1, frio: 3 };
const lugarDoVeredito = (l: Pick<LeadPainel, "dossie">) => ORDEM_DO_VEREDITO[l.dossie?.veredito ?? ""] ?? 2;
/** O que a linha diz no canto: o veredito do dossiê, ou que ainda não há estudo. */
export const estudoDe = (l: Pick<LeadPainel, "dossie">) => l.dossie?.veredito ?? "sem estudo";

/** Nunca ouviu de mim: garimpo, no funil, sem nenhuma saída e sem data no futuro. */
const naVez = (l: LeadPainel, hoje: string) =>
  l.origem === "prospeccao" && ehNoPipeline(l.estagio) && l.toques === l.toques_entrada && !(l.proxima_acao_em && l.proxima_acao_em > hoje);

/* Quem eu já chamei e ficou em silêncio: garimpo em Contatado ou Follow-up,
   com a última palavra minha. De Conversa em diante o contato já é do Hoje
   e do Funil. */
const jaChamado = (l: LeadPainel) =>
  l.origem === "prospeccao" && (l.estagio === "contatado" || l.estagio === "follow_up") && l.toques > l.toques_entrada && l.saidas_seguidas > 0;
/** A data marcada chegou (ou não há data): é hora da volta. */
export const horaDeVoltar = (l: Pick<LeadPainel, "proxima_acao_em">, hoje: string) => !l.proxima_acao_em || l.proxima_acao_em <= hoje;
/** "hoje", "ontem" ou "há N dias", pela última mensagem. */
export function quandoChamei(l: Pick<LeadPainel, "ultimo_toque_em">, hoje: string): string {
  const dias = diasDesde(l.ultimo_toque_em, hoje);
  return dias <= 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`;
}

export function prospeccaoDaVez(leads: LeadPainel[], hoje: string, segmentoEscolhido: string | null = null) {
  const todos = [...new Map(leads.map((l) => [l.id, l])).values()];
  const elegiveis = todos.filter((l) => naVez(l, hoje));
  const contataveis = elegiveis.filter(temCanal);
  const semCanal = elegiveis.filter((l) => !temCanal(l)).sort((a, b) => segmentoDe(a).nome.localeCompare(segmentoDe(b).nome, "pt-BR") || a.nome.localeCompare(b.nome, "pt-BR"));

  const contagem = new Map<string, Segmento>();
  for (const l of contataveis) {
    const s = segmentoDe(l);
    const atual = contagem.get(s.id);
    if (atual) atual.quantos += 1;
    else contagem.set(s.id, { ...s, quantos: 1 });
  }
  const anunciantes = contataveis.filter(anuncia);
  const segmentos = [...contagem.values()].sort((a, b) => b.quantos - a.quantos || a.nome.localeCompare(b.nome, "pt-BR"));
  if (anunciantes.length) segmentos.unshift({ id: ANUNCIANTES, nome: "Anunciam agora", bloco: "sinais", quantos: anunciantes.length });
  const existe = (id: string | null) => Boolean(id) && segmentos.some((s) => s.id === id);
  const segmento = existe(segmentoEscolhido) ? segmentoEscolhido! : anunciantes.length ? ANUNCIANTES : existe(SEGMENTO_PADRAO) ? SEGMENTO_PADRAO : (segmentos[0]?.id ?? null);

  /* O quente primeiro; no empate, quem tem WhatsApp (é por onde a mensagem
     sai com o texto pronto) e depois o garimpo mais recente. */
  const fila = (segmento === ANUNCIANTES ? anunciantes : contataveis.filter((l) => segmentoDe(l).id === segmento))
    .sort((a, b) => (segmento === ANUNCIANTES ? forca(b) - forca(a) || b.dossie!.mapa!.anuncios - a.dossie!.mapa!.anuncios : 0) || lugarDoVeredito(a) - lugarDoVeredito(b) || Number(temWhatsapp(b)) - Number(temWhatsapp(a)) || b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id));

  /* A mesma conta do Hoje: primeira saída registrada hoje num garimpo. */
  const feitosHoje = todos.filter((l) => l.origem === "prospeccao" && l.toques - l.toques_entrada === 1 && Boolean(l.ultimo_toque_em) && diaEmSP(l.ultimo_toque_em!) === hoje).length;

  /* Já chamei: primeiro quem está na hora da volta (a espera mais antiga no
     alto), depois quem ainda está no prazo, pela data marcada. */
  const chamados = todos.filter(jaChamado);
  const pelaData = (a: LeadPainel, b: LeadPainel) => (a.proxima_acao_em ?? "").localeCompare(b.proxima_acao_em ?? "") || (a.ultimo_toque_em ?? "").localeCompare(b.ultimo_toque_em ?? "") || a.id.localeCompare(b.id);
  const paraVoltar = chamados.filter((l) => horaDeVoltar(l, hoje)).sort(pelaData);
  const noPrazo = chamados.filter((l) => !horaDeVoltar(l, hoje)).sort(pelaData);

  return {
    paraVoltar,
    noPrazo,
    segmentos,
    segmento,
    fila,
    semCanal,
    contataveis: contataveis.length,
    feitosHoje,
    limite: PROSPECCAO_POR_DIA,
    restam: Math.max(0, PROSPECCAO_POR_DIA - feitosHoje),
  };
}
