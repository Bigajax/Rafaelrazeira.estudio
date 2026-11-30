/* Os tipos e os nomes da agenda (30/11/2026), num arquivo sem banco: o
   componente da tela roda no navegador e não pode importar lib/crm/agenda.ts,
   que lê com a sessão do servidor. */
import type { AreaId } from "./areas";

export type TipoNaAgenda = "compromisso" | "retorno" | "cobranca" | "entrega" | "despesa" | "post";

export type Compromisso = {
  id: string;
  titulo: string;
  dia: string;
  hora: string | null;
  notas: string | null;
};

export type ItemDaAgenda = {
  chave: string;
  dia: string;
  hora: string | null;
  tipo: TipoNaAgenda;
  area: AreaId;
  titulo: string;
  detalhe: string | null;
  href: string | null;
  /* só nos compromissos: o que o modal precisa para editar */
  compromisso?: Compromisso;
};

export type AgendaDaSemana = {
  hoje: string;
  segunda: string;
  dias: { dia: string; itens: ItemDaAgenda[] }[];
  atrasados: ItemDaAgenda[];
  /* os retornos com data vencida: só o número, a fila do Hoje cuida deles */
  retornosVencidos: number;
  compromissosNoBanco: boolean;
};

export const NOME_DO_TIPO: Record<TipoNaAgenda, string> = {
  compromisso: "Compromisso",
  retorno: "Retorno",
  cobranca: "Cobrança",
  entrega: "Entrega",
  despesa: "Pagar",
  post: "Post",
};
