"use client";

/* ============================================================
   A LISTA DAS LOJAS DO PERFORMANCE

   Uma linha por loja: nome e lead, os números dos últimos 7 dias, a
   situação da trava e os botões. A chave aparece UMA vez, logo depois
   de gerada, num bloco para copiar: o banco só guarda o hash, então
   fechar a página sem copiar significa gerar outra.
   ============================================================ */

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  apagarLojaPerformance,
  criarLojaPerformance,
  liberarPerformance,
  ligarLojaPerformance,
  novaChavePerformance,
  salvarGastoTurbinar,
} from "@/app/(pt)/crm/acoes-performance";
import type { LojaPerformance } from "@/lib/performance/dados";
import s from "@/app/(pt)/crm/crm.module.css";
import p from "@/app/(pt)/crm/performance.module.css";
import { Selo } from "@/components/performance/Selo";

type LeadCurto = { id: string; nome: string };

const DATA = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "2-digit" });

function haQuanto(iso: string | null): string {
  if (!iso) return "nenhum evento ainda";
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "agora mesmo";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `há ${h} h`;
  return `há ${Math.round(h / 24)} dias`;
}

const SITUACAO: Record<LojaPerformance["situacao"], { rotulo: string; classe: string }> = {
  para_sempre: { rotulo: "Liberada para sempre", classe: p.sitSempre },
  liberada: { rotulo: "Liberada", classe: p.sitLiberada },
  travada: { rotulo: "Só o básico", classe: p.sitTravada },
  sem_chave: { rotulo: "Sem chave", classe: p.sitSemChave },
};

export function ListaLojas({ lojas, leads, semTabela }: { lojas: LojaPerformance[]; leads: LeadCurto[]; semTabela: boolean }) {
  return (
    <>
      {lojas.length === 0 && !semTabela ? (
        <p className={p.vazio}>
          Crie a loja aqui, copie a chave para a Vercel dela (<code>PERF_CHAVE</code>, junto de <code>PERF_URL</code> e{" "}
          <code>PERF_ANON</code>) e a vitrine começa a contar no próximo deploy. Vale já na prévia.
        </p>
      ) : null}

      <ol className={p.lista}>
        {lojas.map((l) => (
          <Loja key={l.id} loja={l} />
        ))}
      </ol>

      {!semTabela ? <NovaLoja leads={leads} /> : null}
    </>
  );
}

/* O PRÓXIMO PASSO DA LOJA (30/11/2026). O cartão tinha oito botões do mesmo
   peso (+7 dias, +1 mês, Para sempre, Gerar a chave, Relatórios, Placa,
   Desligar, Apagar) e o Rafael, na Outlet: "tem muita coisa, não sei o que dá
   para fazer, não tem coisas em destaque". Agora a situação decide UMA ação
   em destaque, com a frase do porquê; o resto mora em "Mais ações". */
type Passo = { frase: string; botao: string | null; acao: "chave" | "teste" | "relatorio" | "religar" | null };

function proximoPasso(loja: LojaPerformance): Passo {
  if (!loja.ativa) return { frase: "A contagem está desligada: a vitrine não conta nada.", botao: "Religar", acao: "religar" };
  if (!loja.chave_prefixo)
    return {
      frase: "Falta ligar a contagem na vitrine. Sem a chave, a dona vê a Desempenho só com exemplo e o Suporte só pelo WhatsApp.",
      botao: "Ligar a contagem",
      acao: "chave",
    };
  if (!loja.resumo?.ultimo_evento_em)
    return {
      frase: "A chave existe, mas nenhum evento chegou. Confira se as três PERF_* estão na Vercel da loja e se houve deploy depois.",
      botao: null,
      acao: null,
    };
  if (loja.situacao === "travada") {
    const gancho = (loja.resumo?.buscas_30d ?? 0) + (loja.resumo?.esgotados_30d ?? 0);
    return {
      frase: gancho
        ? `Contando. ${gancho} pessoas procuraram o que a loja não tem ou tocaram num número que acabou: é o número para oferecer o Performance.`
        : "Contando, com só o básico liberado. Quando houver um número para mostrar, vale liberar 7 dias de teste.",
      botao: "Dar 7 dias de teste",
      acao: "teste",
    };
  }
  return { frase: "Liberada. O trabalho do mês é o relatório.", botao: "Relatórios do mês", acao: "relatorio" };
}

function Loja({ loja }: { loja: LojaPerformance }) {
  const [chave, setChave] = useState<{ chave: string; url: string; anon: string } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, comecar] = useTransition();
  const sit = SITUACAO[loja.situacao];
  const passo = proximoPasso(loja);

  const rodar = (acao: () => Promise<{ ok: boolean; erro?: string }>) => {
    setErro(null);
    comecar(async () => {
      const r = await acao();
      if (!r.ok) setErro(r.erro ?? "Não deu certo.");
    });
  };

  const gerarChave = () => {
    if (loja.chave_prefixo && !confirm(`Gerar uma chave nova para ${loja.nome}? A atual (${loja.chave_prefixo}…) para de valer na hora, e a Vercel precisa da nova.`)) return;
    setErro(null);
    comecar(async () => {
      const r = await novaChavePerformance(loja.id);
      if (r.ok) setChave({ chave: r.chave, url: r.url, anon: r.anon });
      else setErro(r.erro);
    });
  };

  const botaoDoPasso =
    passo.acao === "chave" ? (
      <button type="button" className={s.btnAcao} disabled={ocupado} onClick={gerarChave}>
        {ocupado ? "Gerando…" : passo.botao}
      </button>
    ) : passo.acao === "teste" ? (
      <button type="button" className={s.btnAcao} disabled={ocupado} onClick={() => rodar(() => liberarPerformance(loja.id, { dias: 7 }))}>
        {passo.botao}
      </button>
    ) : passo.acao === "religar" ? (
      <button type="button" className={s.btnAcao} disabled={ocupado} onClick={() => rodar(() => ligarLojaPerformance(loja.id, true))}>
        {passo.botao}
      </button>
    ) : passo.acao === "relatorio" ? (
      <Link className={s.btnAcao} href={`/crm/performance/${loja.id}`}>
        {passo.botao}
      </Link>
    ) : null;

  return (
    <li className={`${p.linha} ${loja.ativa ? "" : p.linhaInativa}`}>
      <div className={p.linhaTopo}>
        <div className={p.linhaNome}>
          <h2>{loja.nome}</h2>
          <span>
            {loja.slug}
            {loja.chave_prefixo ? ` · chave ${loja.chave_prefixo}…` : ""}
            {loja.lead_id ? (
              <>
                {" · "}
                <Link href={`/crm/lead/${loja.lead_id}`}>{loja.lead_nome ?? "ver o lead"}</Link>
              </>
            ) : null}
            {loja.dominio ? ` · ${loja.dominio}` : ""}
            {!loja.ativa ? " · DESLIGADA" : ""}
          </span>
        </div>

        <div className={p.numeros}>
          <div className={p.numero}>
            <b className={loja.resumo?.ultimo_evento_em ? "" : p.semEvento}>{haQuanto(loja.resumo?.ultimo_evento_em ?? null)}</b>
            <span>último evento</span>
          </div>
          <div className={p.numero}>
            <b>{loja.resumo?.pessoas_7d ?? 0}</b>
            <span>pessoas 7 d</span>
          </div>
          <div className={p.numero}>
            <b>{loja.resumo?.chamaram_7d ?? 0}</b>
            <span>chamaram 7 d</span>
          </div>
          {/* o gancho da venda: o número que só os dados da loja dizem, para a mensagem de WhatsApp */}
          <div className={p.numero} title="Pessoas que procuraram algo que a loja não tem, nos últimos 30 dias">
            <b>{loja.resumo?.buscas_30d ?? 0}</b>
            <span>não acharam 30 d</span>
          </div>
          <div className={p.numero} title="Pessoas que tocaram num número que acabou, nos últimos 30 dias">
            <b>{loja.resumo?.esgotados_30d ?? 0}</b>
            <span>número acabou 30 d</span>
          </div>
        </div>

        <span className={`${p.situacao} ${sit.classe}`}>
          <Selo tamanho={14} apagado={loja.situacao !== "liberada" && loja.situacao !== "para_sempre"} rotulo={sit.rotulo} />
          {sit.rotulo}
          {loja.situacao === "liberada" && loja.liberado_ate ? ` até ${DATA.format(new Date(loja.liberado_ate))}` : ""}
        </span>
        {/* (03/11/2026) o Turbinar, quando a loja já teve: até quando, e se renova sozinho */}
        {loja.turbinar_ate ? (
          <span className={p.situacao}>
            {new Date(loja.turbinar_ate).getTime() > Date.now()
              ? `Turbinar ${loja.turbinar_plano === "turbinar_cartao" && loja.turbinar_assinatura_status === "authorized" ? "no cartão, renova sozinho" : `até ${DATA.format(new Date(loja.turbinar_ate))}`}`
              : `Turbinar acabou em ${DATA.format(new Date(loja.turbinar_ate))}`}
          </span>
        ) : null}
        {/* (04/11/2026) a dona abriu o pagamento do Turbinar e não está com ele ligado: lead quente */}
        {loja.olhou_turbinar && !(loja.turbinar_ate && new Date(loja.turbinar_ate).getTime() > Date.now()) ? (
          <span className={p.situacao}>Abriu o pagamento do Turbinar em {DATA.format(new Date(loja.olhou_turbinar))}</span>
        ) : null}
      </div>

      <div className={`${p.passo} ${passo.acao === "chave" || passo.acao === null ? p.passoAlerta : ""}`}>
        <p>{passo.frase}</p>
        {botaoDoPasso}
      </div>

      {chave ? (
        <div className={p.chaveNova} role="status">
          <p>
            <b>Agora, na Vercel da loja</b> (Settings, Environment Variables, em Production), crie as três abaixo e faça um redeploy. A
            chave <b>não aparece de novo</b>: o banco guarda só a assinatura dela.
          </p>
          {(
            [
              ["PERF_URL", chave.url],
              ["PERF_ANON", chave.anon],
              ["PERF_CHAVE", chave.chave],
            ] as const
          ).map(([nome, valor]) => (
            <div key={nome} className={p.variavel}>
              <code>{nome}</code>
              <code className={p.chaveTexto}>{valor}</code>
              <button type="button" className={s.btnMini} onClick={() => navigator.clipboard?.writeText(valor)}>
                Copiar
              </button>
            </div>
          ))}
          <p className={p.novaNota}>
            Ou, no computador do estúdio, de uma vez: <code>node scripts/ligar-performance.mjs &lt;pasta&gt; {loja.slug} --trocar</code> grava
            as três na Vercel sozinho.
          </p>
          <div className={p.acoes}>
            <button type="button" className={s.btnMini} onClick={() => setChave(null)}>
              Já gravei na Vercel
            </button>
          </div>
        </div>
      ) : null}

      <details className={p.mais}>
        <summary>Mais ações</summary>
        <div className={p.acoes}>
          {passo.acao !== "teste" ? (
            <button type="button" className={s.btnMini} disabled={ocupado} onClick={() => rodar(() => liberarPerformance(loja.id, { dias: 7 }))}>
              +7 dias de teste
            </button>
          ) : null}
          <button type="button" className={s.btnMini} disabled={ocupado} onClick={() => rodar(() => liberarPerformance(loja.id, { dias: 30 }))}>
            +1 mês
          </button>
          {!loja.para_sempre ? (
            <button
              type="button"
              className={s.btnMini}
              disabled={ocupado}
              onClick={() => {
                if (!confirm(`Liberar ${loja.nome} para sempre? É o caso de quem comprou a aba de uma vez.`)) return;
                rodar(() => liberarPerformance(loja.id, { paraSempre: true }));
              }}
            >
              Para sempre
            </button>
          ) : null}
          {loja.situacao === "liberada" || loja.situacao === "para_sempre" ? (
            <button type="button" className={s.btnMini} disabled={ocupado} onClick={() => rodar(() => liberarPerformance(loja.id, { travar: true }))}>
              Travar
            </button>
          ) : null}
          {passo.acao !== "relatorio" ? (
            <Link className={s.btnMini} href={`/crm/performance/${loja.id}`}>
              Relatórios do mês
            </Link>
          ) : null}
          <Link className={s.btnMini} href={`/crm/performance/placas?loja=${loja.id}`}>
            Criar placa
          </Link>
          {passo.acao !== "chave" ? (
            <button type="button" className={s.btnMini} disabled={ocupado} onClick={gerarChave}>
              Gerar chave nova
            </button>
          ) : null}
          {passo.acao !== "religar" ? (
            <button type="button" className={s.btnMini} disabled={ocupado} onClick={() => rodar(() => ligarLojaPerformance(loja.id, false))}>
              Desligar
            </button>
          ) : null}
          {!loja.resumo?.eventos_total ? (
            <button
              type="button"
              className={s.btnMini}
              disabled={ocupado}
              onClick={() => {
                if (!confirm(`Apagar a loja ${loja.nome}? Ela ainda não tem contagem nenhuma.`)) return;
                rodar(() => apagarLojaPerformance(loja.id));
              }}
            >
              Apagar
            </button>
          ) : null}
        </div>
      </details>

      {erro ? (
        <p role="alert" className={p.erro}>
          {erro}
        </p>
      ) : null}
      {loja.turbinar_ate || loja.turbinar_contrato_id ? <GastoTurbinar loja={loja} /> : null}
    </li>
  );
}

/* ── o gasto do Turbinar na Meta (03/11/2026): o custo por conversa na opção
   simples. O Rafael lança o que a loja gastou no mês; o painel dela divide
   pelas conversas que vieram das campanhas "anuncio-...". ── */
const MES_NOME = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
const BRL = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function mesesParaLancar(): string[] {
  const agora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const mes = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return [mes(new Date(agora.getFullYear(), agora.getMonth() - 1, 1)), mes(agora)];
}
const nomeDoMes = (m: string) => MES_NOME.format(new Date(`${m}-01T12:00:00Z`));

function GastoTurbinar({ loja }: { loja: LojaPerformance }) {
  const meses = mesesParaLancar();
  const [mes, setMes] = useState(meses[0]);
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState<string | null>(null);
  const [ocupado, comecar] = useTransition();
  const lancado = new Map(loja.gastos.map((g) => [g.mes, g.valor]));

  return (
    <div className={p.acoes}>
      <span className={s.campoRot}>Gasto do Turbinar na Meta</span>
      {loja.gastos.slice(0, 3).map((g) => (
        <span key={g.mes} className={p.situacao}>
          {nomeDoMes(g.mes)}: {BRL(g.valor)}
        </span>
      ))}
      <form
        className={p.acoes}
        onSubmit={(e) => {
          e.preventDefault();
          setErro(null);
          setSalvo(null);
          const numero = Number(valor.replace(/\./g, "").replace(",", "."));
          comecar(async () => {
            const r = await salvarGastoTurbinar(loja.id, mes, numero);
            if (!r.ok) return setErro(r.erro);
            setSalvo(`${nomeDoMes(mes)}: ${BRL(numero)} lançado.`);
            setValor("");
          });
        }}
      >
        <select value={mes} onChange={(e) => setMes(e.target.value)} aria-label="Mês do gasto">
          {meses.map((m) => (
            <option key={m} value={m}>
              {nomeDoMes(m)}
              {lancado.has(m) ? " (trocar)" : ""}
            </option>
          ))}
        </select>
        <input inputMode="decimal" placeholder="R$ gastos na Meta" value={valor} onChange={(e) => setValor(e.target.value)} aria-label="Valor gasto na Meta" size={12} />
        <button type="submit" className={s.btnMini} disabled={ocupado || !valor.trim()}>
          {ocupado ? "Lançando…" : "Lançar"}
        </button>
      </form>
      {salvo ? <span className={p.situacao}>{salvo}</span> : null}
      {erro ? (
        <span role="alert" className={p.erro}>
          {erro}
        </span>
      ) : null}
    </div>
  );
}

function slugar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function NovaLoja({ leads }: { leads: LeadCurto[] }) {
  const [nome, setNome] = useState("");
  const [slug, setSlug] = useState("");
  const [slugMexido, setSlugMexido] = useState(false);
  const [leadId, setLeadId] = useState("");
  const [dominio, setDominio] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, comecar] = useTransition();

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    setErro(null);
    comecar(async () => {
      const r = await criarLojaPerformance({ nome, slug, lead_id: leadId || null, dominio: dominio || null });
      if (r.ok) {
        setNome("");
        setSlug("");
        setSlugMexido(false);
        setLeadId("");
        setDominio("");
      } else setErro(r.erro);
    });
  };

  return (
    <form className={p.nova} onSubmit={enviar}>
      <h2>Criar loja</h2>
      <div className={p.novaCampos}>
        <label className={s.campo}>
          <span className={s.campoRot}>Nome da loja</span>
          <input
            type="text"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              if (!slugMexido) setSlug(slugar(e.target.value));
            }}
            placeholder="Japa Modas"
            required
          />
        </label>
        <label className={s.campo}>
          <span className={s.campoRot}>Nome curto (a pasta)</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugMexido(true);
              setSlug(e.target.value);
            }}
            placeholder="japa-modas"
            pattern="[a-z0-9-]{1,40}"
            required
          />
        </label>
        <label className={s.campo}>
          <span className={s.campoRot}>Lead</span>
          <select value={leadId} onChange={(e) => setLeadId(e.target.value)}>
            <option value="">Sem lead (prévia solta)</option>
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>
        </label>
        <label className={s.campo}>
          <span className={s.campoRot}>Domínio (opcional)</span>
          <input type="text" value={dominio} onChange={(e) => setDominio(e.target.value)} placeholder="japamodasurf.com.br" />
        </label>
      </div>
      <p className={p.novaNota}>
        Depois de criar, gere a chave na linha da loja e cole na Vercel dela. A chave vale na prévia e continua a mesma quando a loja
        contratar: o histórico não começa do zero.
      </p>
      {erro ? (
        <p role="alert" className={p.erro}>
          {erro}
        </p>
      ) : null}
      <div>
        <button type="submit" className={s.btnAcao} disabled={ocupado || !nome || !slug}>
          {ocupado ? "Criando…" : "Criar loja"}
        </button>
      </div>
    </form>
  );
}
