import Link from "next/link";
import { financeiro } from "@/lib/financeiro/dados";
import { caixa } from "@/lib/crm/dados";
import { clienteServidor } from "@/lib/crm/supabase";
import { projetos } from "@/lib/projetos/dados";
import { proximoItem, etapaAtual } from "@/lib/projetos/tipos";
import { hojeSP, somarDias } from "@/lib/crm/regras";
import { dinheiroExato } from "@/lib/crm/financeiro";
import { lerTodos } from "@/lib/sistema/consultas";
import { apurarMes } from "@/lib/sistema/indicadores";
import { percentual, formatar, type Meta } from "@/lib/plano/tipos";
import { valoresDaMeta } from "@/lib/sistema/metas";
import { Barras } from "./Barras";
import { leitura } from "@/lib/marketing/resultados";
import type { Peca } from "@/lib/marketing/tipos";
import { Cabecalho, Indicador, Aviso } from "./Painel";
import { contagens as lerContagens } from "@/lib/crm/dados";
import { agendaDaSemana, segundaDaSemana } from "@/lib/crm/agenda";
import { AREAS, type AreaId } from "@/lib/crm/areas";
import { Agenda } from "@/components/crm/Agenda";
import { IconePainel } from "@/components/crm/IconePainel";
import s from "./sistema.module.css";

export async function Inicio() {
  const hoje = hojeSP();
  const mes = hoje.slice(0, 7);
  const ano = Number(hoje.slice(0, 4));
  const b = await clienteServidor();
  let falhaMarketing = false;
  const [fin, contas, entregas, leads, metas, posts, lojas, numeros, agenda] = await Promise.all(
    [
      financeiro(ano),
      caixa(ano),
      projetos(),
      lerTodos<{
        id: string;
        nome: string;
        empresa: string | null;
        estagio: string;
        proxima_acao_em: string | null;
        proximo_passo: string | null;
      }>(
        b,
        "crm_leads",
        "id,nome,empresa,estagio,proxima_acao_em,proximo_passo",
      ),
      lerTodos<Meta>(b, "plano_metas"),
      /* só as colunas que esta tela usa (30/11/2026): o "*" trazia os slides
         e as legendas de todos os posts */
      lerTodos<Peca>(b, "mkt_pecas", "id,gancho,status,posta_em,metricas").catch(() => {
        falhaMarketing = true;
        return [] as Peca[];
      }),
      lerTodos<{
        id: string;
        nome: string;
        ativa: boolean;
        para_sempre: boolean;
        liberado_ate: string | null;
      }>(b, "perf_lojas", "id,nome,ativa,para_sempre,liberado_ate"),
      lerContagens(),
      agendaDaSemana(segundaDaSemana(undefined, hoje)),
    ],
  );
  if (fin.semTabela)
    throw new Error("Não foi possível carregar o resumo financeiro.");
  const r = apurarMes(
    mes,
    fin.recebimentos,
    fin.despesas,
    fin.devolucoes,
    fin.vendas,
  );
  const meta = metas
    .filter((m) => m.ano === ano && m.fonte === "recebido")
    .sort((a, b) => a.ordem - b.ordem)[0];
  const valores: Record<number, number> = {};
  for (let n = 1; n <= Number(mes.slice(5)); n++) {
    const a = apurarMes(
      ano + "-" + String(n).padStart(2, "0"),
      fin.recebimentos,
      fin.despesas,
      fin.devolucoes,
    );
    valores[n] = a.bruto - a.devolvido;
  }
  const progresso = meta
    ? percentual(
        meta,
        valoresDaMeta(meta, valores, Number(mes.slice(5))),
        Number(mes.slice(5)),
      )
    : null;
  type Acao = {
    chave: string;
    nome: string;
    motivo: string;
    acao: string;
    href: string;
    prioridade: number;
    data: string;
  };
  const fila: Acao[] = [
    ...contas.devendo.map((x) => ({
      chave: "p:" + x.parcela.id,
      nome: x.parcela.lead_nome,
      motivo:
        "Cobrança · " +
        dinheiroExato(x.s.saldo) +
        " · vence " +
        x.parcela.vence_em,
      acao: "Ver parcela",
      href: "/crm/lead/" + x.parcela.lead_id,
      prioridade: x.parcela.vence_em < hoje ? 0 : 1,
      data: x.parcela.vence_em,
    })),
    ...leads
      .filter(
        (l) =>
          !["ganho", "perdido", "geladeira"].includes(l.estagio) &&
          l.proxima_acao_em &&
          l.proxima_acao_em <= hoje,
      )
      .map((l) => ({
        chave: "l:" + l.id,
        nome: l.empresa || l.nome,
        motivo: "Vendas · " + (l.proximo_passo ?? "Definir próximo passo"),
        acao: "Abrir negócio",
        href: "/crm/lead/" + l.id,
        prioridade: l.proxima_acao_em! < hoje ? 0 : 1,
        data: l.proxima_acao_em!,
      })),
    ...entregas.projetos
      .filter((p) => !p.entregue_em && p.status_contrato !== "cancelado")
      .map((p) => ({
        chave: "e:" + (p.contrato_id ?? p.lead_id),
        nome: p.nome,
        motivo:
          "Entrega · " +
          (p.bloqueio
            ? "Bloqueado: " + p.bloqueio
            : p.proxima_acao || proximoItem(p) || "Conferir entrega"),
        acao: "Abrir entrega",
        href:
          "/crm/projetos/" +
          p.lead_id +
          (p.contrato_id ? "?contrato=" + p.contrato_id : ""),
        prioridade: p.bloqueio || (p.prazo && p.prazo < hoje) ? 0 : 2,
        data: p.prazo ?? hoje,
      })),
    ...leitura(
      posts.filter((p) => p.status === "postada"),
      hoje,
    ).faltam.map((p) => ({
      chave: "m:" + p.id,
      nome: p.gancho || "Conteúdo publicado",
      motivo: "Marketing · registrar métricas após 7 dias",
      acao: "Medir post",
      href: "/crm/marketing/" + p.id,
      prioridade: 3,
      data: p.posta_em ?? hoje,
    })),
    ...lojas
      .filter(
        (l) =>
          l.ativa &&
          !l.para_sempre &&
          l.liberado_ate &&
          l.liberado_ate <= somarDias(hoje, 7),
      )
      .map((l) => ({
        chave: "s:" + l.id,
        nome: l.nome,
        motivo: "Performance · acesso até " + l.liberado_ate,
        acao: "Acompanhar",
        href: "/crm/performance/" + l.id,
        prioridade: l.liberado_ate! < hoje ? 1 : 3,
        data: l.liberado_ate!,
      })),
  ].sort(
    (a, b) =>
      a.prioridade - b.prioridade ||
      a.data.localeCompare(b.data) ||
      a.chave.localeCompare(b.chave),
  );
  /* os números de cada área, todos de fontes que esta tela já lê */
  const segunda = agenda.segunda;
  const domingo = somarDias(segunda, 6);
  const abertas = entregas.projetos.filter((p) => !p.entregue_em && p.status_contrato !== "cancelado");
  const area = (id: AreaId) => AREAS.find((x) => x.id === id)!;
  const cartoes: { id: AreaId; area: (typeof AREAS)[number]; numeros: { nome: string; valor: string; nota: string; href: string }[] }[] = [
    {
      id: "vendas",
      area: area("vendas"),
      numeros: [
        { nome: "Esperam você", valor: String(numeros.fila), nota: "Escreveram por último ou acabaram de chegar", href: "/crm" },
        /* os retornos DA SEMANA, não os vencidos: em 30/11 eram 455 vencidos,
           número que não pede nada (a fila do Hoje cuida deles) */
        {
          nome: "Retornos da semana",
          valor: String(agenda.dias.reduce((n, d) => n + d.itens.filter((i) => i.tipo === "retorno").length, 0)),
          nota: "Marcados de hoje até domingo",
          href: "/crm/agenda",
        },
      ],
    },
    {
      id: "marketing",
      area: area("marketing"),
      numeros: [
        { nome: "Posts na semana", valor: String(posts.filter((p) => p.posta_em && p.posta_em >= segunda && p.posta_em <= domingo).length), nota: "Com data de segunda a domingo", href: "/crm/marketing" },
        { nome: "Posts sem números", valor: String(leitura(posts.filter((p) => p.status === "postada"), hoje).faltam.length), nota: "Passaram 7 dias e falta o Insights", href: "/crm/marketing/resultados" },
      ],
    },
    {
      id: "entregas",
      area: area("entregas"),
      numeros: [
        { nome: "Entregas abertas", valor: String(abertas.length), nota: abertas.some((p) => p.prazo && p.prazo < hoje) ? `${abertas.filter((p) => p.prazo && p.prazo < hoje).length} com prazo vencido` : "Nenhuma com prazo vencido", href: "/crm/projetos" },
        { nome: "Suporte esperando", valor: String(numeros.suporte), nota: "Lojas esperando resposta", href: "/crm/suporte" },
      ],
    },
    {
      id: "financeiro",
      area: area("financeiro"),
      numeros: [
        { nome: "Entradas do mês", valor: dinheiroExato(r.bruto - r.devolvido), nota: "Depois das devoluções, antes das taxas", href: "/crm/financeiro?mes=" + mes + "&aba=extrato" },
        { nome: "Saldo vencido", valor: dinheiroExato(contas.vencidoContratual), nota: `${numeros.cobrar} ${numeros.cobrar === 1 ? "cliente" : "clientes"} para cobrar hoje`, href: "/crm/caixa" },
      ],
    },
  ];
  const estagios = new Map<string, number>();
  for (const p of entregas.projetos.filter(
    (p) => !p.entregue_em && p.status_contrato !== "cancelado",
  )) {
    const etapa = etapaAtual(p) ?? "revisao";
    estagios.set(etapa, (estagios.get(etapa) ?? 0) + 1);
  }
  return (
    <div className={s.tela}>
      <Cabecalho
        titulo="Visão geral"
        descricao={
          "As quatro áreas, a sua semana e o que pede você · " +
          new Date(hoje + "T12:00:00Z").toLocaleDateString("pt-BR", {
            day: "numeric",
            month: "long",
            timeZone: "America/Sao_Paulo",
          })
        }
      >
        <Link className={s.botao + " " + s.primario} href="/crm">
          Abrir o Hoje
        </Link>
        <Link className={s.botao} href="/crm/agenda">
          Agenda
        </Link>
      </Cabecalho>
      {/* UM CARTÃO POR ÁREA (30/11/2026): eram quatro números soltos. Cada
          área mostra dois números que o CRM já calcula e leva para dentro
          dela; a meta do ano fica na linha de baixo. */}
      <div className={s.areas}>
        {cartoes.map((c) => (
          <section key={c.id} className={s.area} data-area={c.id}>
            <Link href={c.area.inicio} className={s.areaCab}>
              <IconePainel nome={c.area.icone} />
              <span>
                <b>{c.area.nome}</b>
                <small>{c.area.nota}</small>
              </span>
            </Link>
            <div className={s.areaNumeros}>
              {c.numeros.map((n) => (
                <Indicador key={n.nome} {...n} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className={s.metaDoAno}>
        <Link href={"/crm/plano?ano=" + ano + "#metas"}>
          {meta
            ? `Meta de recebimentos: ${progresso === null ? "sem leitura" : Math.round(progresso * 100) + "%"} de ${formatar(meta.alvo, "R$")}${meta.periodo === "mes" ? " por mês" : " no ano"}`
            : "Sem meta de recebimentos: organize o alvo no Plano"}
        </Link>
      </p>
      <div className={s.semana}>
        <Agenda agenda={agenda} compacta />
      </div>
      <div className={s.grade}>
        {falhaMarketing ? (
          <Aviso erro>
            Não foi possível carregar as pendências de Marketing. As demais
            fontes carregadas continuam disponíveis.
          </Aviso>
        ) : null}
        <section className={s.painel}>
          <h2>Próximas ações</h2>
          <p className={s.descricao}>
            Atrasos primeiro, depois os prazos e as tarefas em andamento.
          </p>
          {fila.length ? (
            <>
              <ul className={s.fila}>
                {fila.slice(0, 12).map((a) => (
                  <li key={a.chave}>
                    <div>
                      <b>{a.nome}</b>
                      <small>{a.motivo}</small>
                    </div>
                    <Link className={s.botao} href={a.href}>
                      {a.acao}
                    </Link>
                  </li>
                ))}
              </ul>
              {fila.length > 12 ? (
                <p className={s.meta}>
                  {fila.length} ações no total. Continue nas áreas de origem.
                </p>
              ) : null}
            </>
          ) : (
            <p className={s.vazio}>
              Nenhuma pendência encontrada. A fila comercial continua disponível
              para iniciar novos contatos.
            </p>
          )}
        </section>
        <div>
          <section className={s.painel}>
            <h2>Atenção aos dados</h2>
            <ul className={s.fila}>
              {r.taxasPendentes ? (
                <li>
                  <div>
                    <b>{r.taxasPendentes} recebimentos sem líquido</b>
                    <small>
                      Confirme as taxas para apurar o saldo operacional.
                    </small>
                  </div>
                  <Link
                    className={s.botao}
                    href={"/crm/financeiro?mes=" + mes + "&aba=extrato"}
                  >
                    Conferir
                  </Link>
                </li>
              ) : null}
              {contas.semDono.length ? (
                <li>
                  <div>
                    <b>{contas.semDono.length} pagamentos sem parcela</b>
                    <small>Confira a origem e o vínculo do recebimento.</small>
                  </div>
                  <Link className={s.botao} href="/crm/caixa">
                    Conferir
                  </Link>
                </li>
              ) : null}
              {contas.desencontros.length ? (
                <li>
                  <div>
                    <b>
                      {contas.desencontros.length} contratos sem distribuição
                      completa
                    </b>
                  </div>
                  <Link className={s.botao} href="/crm/caixa">
                    Revisar
                  </Link>
                </li>
              ) : null}
              {!fin.movimentosDisponiveis ? (
                <li>
                  <small>
                    Registro de despesas e devoluções aguardando instalação do
                    módulo.
                  </small>
                </li>
              ) : null}
              {!r.taxasPendentes &&
              !contas.semDono.length &&
              !contas.desencontros.length &&
              fin.movimentosDisponiveis ? (
                <li>
                  <small>
                    Nenhuma inconsistência detectada nestas verificações.
                  </small>
                </li>
              ) : null}
            </ul>
          </section>
          <section className={s.painel}>
            <h2>Entregas por etapa</h2>
            <Barras
              rotulo="Entregas abertas por etapa"
              linhas={[...estagios].map(([etapa, n]) => ({
                nome: etapa,
                valor: n,
                texto: String(n),
                href: "/crm/projetos?etapa=" + etapa + "&estado=aberto",
              }))}
            />
            <div className={s.links}>
              <Link href="/crm/projetos">Ver entregas</Link>
              <Link href="/crm/producao">Abrir oficina</Link>
            </div>
          </section>
          <section className={s.painel}>
            <h2>Do resultado à decisão</h2>
            <p className={s.descricao}>
              Revise os números do mês e ajuste as iniciativas do próximo
              período.
            </p>
            <div className={s.links}>
              <Link href="/crm/metricas">Indicadores comerciais</Link>
              <Link href="/crm/marketing/resultados">Conteúdo</Link>
              <Link href={"/crm/plano?ano=" + ano}>Plano e metas</Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
