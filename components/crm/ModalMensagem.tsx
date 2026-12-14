"use client";

/* ============================================================
   MANDAR A MENSAGEM

   Escolher o texto, ajustar se precisar, e sair para a conversa. Uma tela
   só, e ela some depois.

   ---------- o rework de 22/10 ----------
   O modal tinha virado um painel de decisões: troca WhatsApp x Direct no
   topo, um seletor comprido de templates em grupos, cinco avisos diferentes
   e uma fileira "me cobre de novo" antes do botão. O Rafael achou confuso
   na hora de mandar, que é a hora em que não se quer pensar. Agora:

     1. o CANAL não se escolhe: WhatsApp quando há número, direct quando não
        há (ou quando quem abriu pediu o direct, como a carta do Hoje);
     2. os templates são uma LISTA À VISTA, a sugerida no topo com o porquê;
     3. o texto é EDITÁVEL, então colchete e lacuna se trocam aqui mesmo, e
        sobra um aviso só: "tem colchete";
     4. o retorno se marca SOZINHO: +3 dias (o Retorno 1 da escada) quando
        não há data no futuro, e a data que existe fica quando há. A linha
        do pé diz qual, antes do clique.

   ---------- por que o botão de saída é um <a> e não um <button> ----------
   Abrir o WhatsApp precisa ser o efeito DIRETO de um clique. Se a saída
   viesse depois de um `await`, o navegador já teria perdido o vínculo com o
   gesto e o bloqueador de pop-up engoliria a janela em silêncio. Com um
   link de verdade, a navegação é do navegador; o toque é registrado em
   paralelo, no mesmo clique. Se o registro falhar, a conversa acontece do
   mesmo jeito: a mensagem é o que importa, o registro é a contabilidade.

   ---------- as lacunas ----------
   Um template que usa {empresa} num lead sem empresa vira "a [empresa] de
   vocês". Nunca substituir por vazio: "Oi, !" já foi mandado por CRM demais.
   ============================================================ */

import { useEffect, useState } from "react";
import { registrarToque } from "@/app/(pt)/crm/acoes";
import { lerHistoricoAtendimento } from "@/app/(pt)/crm/acoes-atendimento";
import { escreverComAConversa } from "@/app/(pt)/crm/acoes-conversa";
import { ehToqueDeBlack, ehToqueDePreco, ehVoltaDoPreco, IMAGEM_BLACK, type HistoricoAtendimento } from "@/lib/crm/atendimento";
import { dadosDaOficina } from "@/app/(pt)/crm/acoes-producao";
import {
  aplicarSaudacao,
  type DadosOficina,
  degrauDoSilencio,
  ehAtacado,
  ehAtacadoTitulo,
  ehLojaDeCelular,
  ehLojaDeCelularTitulo,
  hojeSP,
  limparFala,
  somarDias,
  linkDirectInstagram,
  linkWhatsapp,
  renderTemplate,
  templateDaEtapa,
} from "@/lib/crm/regras";
import {
  CATEGORIAS_TEMPLATE,
  NOME_CANAL,
  NOME_CATEGORIA,
  type Canal,
  type CategoriaTemplate,
  type LeadPainel,
  type Template,
} from "@/lib/crm/tipos";
import s from "@/app/(pt)/crm/crm.module.css";

/* As duas mensagens da pesquisa entram na lista como se fossem templates,
   com estes ids reservados. Elas já vêm escritas para ESTE lead, então não
   passam pelo render de variáveis; só pela saudação, que é do relógio. */
const ID_ABERTURA = "__abertura";
const ID_PESQUISA = "__pesquisa";
/* A resposta escrita pela IA lendo a conversa (07/12/2026). O título é o
   que vai para o resumo do toque. */
const ID_CONVERSA = "__conversa";
const TITULO_CONVERSA = "Resposta escrita com a conversa";
/* Quanto do texto enviado entra no resumo do toque (07/12/2026): o bastante
   para a IA e a ficha lerem depois o que foi dito. */
const TEXTO_NO_RESUMO = 600;

/* O retorno de quem não tem data no futuro: o "Retorno 1" da escada. */
const DIAS_DE_RETORNO = 3;

type Item = { id: string; titulo: string };

export function ModalMensagem({
  lead,
  templates,
  aoFechar,
  saida: saidaPedida,
  sugestao,
  aoEnviar,
}: {
  lead: LeadPainel;
  templates: Template[];
  aoFechar: () => void;
  /* Por onde a mensagem sai. Sem pedido, o WhatsApp quando há número; a
     carta do Hoje pode pedir o direct. */
  saida?: Canal;
  /* Quem abre o modal pode pedir o template da vez pelo começo do título,
     e o pedido passa na frente da etapa e da escada. É o monte "Amostra
     no ar" do Hoje (09/10) pedindo a condição única. */
  sugestao?: { titulo: string; porque: string };
  /* Chamado só quando a mensagem SAI (fechar sem enviar não chama), com a
     promessa do registro: o Atendimento espera ela para atualizar a fila e
     passar ao próximo contato (01/11). */
  aoEnviar?: (registro: Promise<unknown>) => void;
}) {
  const pesquisaOk = lead.dossie?.status === "ok";
  const aAbertura = pesquisaOk ? (lead.dossie?.abertura ?? null) : null;
  const daPesquisa = pesquisaOk ? (lead.dossie?.mensagem ?? null) : null;

  /* A SUGERIDA, na ordem de sempre: o pedido de quem abriu, depois o
     template da etapa (de Prévia em diante), depois o degrau da escada do
     silêncio. As regras moram em regras.ts; o modal só as lê. */
  const degrau = degrauDoSilencio(lead);
  const daEtapa = templateDaEtapa(lead);
  const naCategoria = daEtapa ? templates.filter((t) => t.categoria === daEtapa.categoria) : [];
  const sugeridoEtapa =
    (daEtapa?.titulo ? naCategoria.find((t) => t.titulo.startsWith(daEtapa.titulo!)) : null) ??
    naCategoria[Math.min(daEtapa?.indice ?? 0, naCategoria.length - 1)] ??
    null;
  const naEscada = degrau ? templates.filter((t) => t.categoria === degrau.categoria) : [];
  const sugeridoEscada = degrau
    ? ((degrau.titulo ? naEscada.find((t) => t.titulo.startsWith(degrau.titulo!)) : null) ??
      naEscada[degrau.indice] ??
      null)
    : null;
  const sugeridoPedido = sugestao ? (templates.find((t) => t.titulo.startsWith(sugestao.titulo)) ?? null) : null;

  /* O ponto de partida, do mais específico para o mais genérico. Quem já
     respondeu abre na mensagem 2 da pesquisa; quem nunca foi tocado, na
     abertura sob medida. */
  const partida: { id: string; porque?: string } | null = (() => {
    if (sugeridoPedido) return { id: sugeridoPedido.id, porque: sugestao?.porque };
    if (sugeridoEtapa) return { id: sugeridoEtapa.id, porque: daEtapa?.porque };
    if (lead.toques_entrada > 0 && daPesquisa) return { id: ID_PESQUISA, porque: "Já respondeu: segue a conversa" };
    /* Até 06/11 a abertura da pesquisa passava na frente da escada no
       primeiro toque. Ela fingia ser cliente ("queria ver as peças antes",
       Silvana Pelegrini e Néia Modas), e o Rafael escolheu a da Loja online
       como a sugerida. A da pesquisa segue na lista do momento. */
    if (sugeridoEscada) return { id: sugeridoEscada.id, porque: degrau?.porque };
    if (aAbertura) return { id: ID_ABERTURA, porque: "Primeiro toque" };
    if (daPesquisa) return { id: ID_PESQUISA };
    return templates[0] ? { id: templates[0].id } : null;
  })();

  /* O QUE A OFICINA SABE: link, peças e estreladas da loja vinculada
     ({link}, {pecas}, {destaques}, {topo}). Chega numa chamada só quando o
     modal abre; até lá o texto mostra as lacunas. */
  const [oficina, setOficina] = useState<DadosOficina | null>(null);
  useEffect(() => {
    let vivo = true;
    void dadosDaOficina(lead.id).then((d) => vivo && setOficina(d));
    return () => {
      vivo = false;
    };
  }, [lead.id]);

  /* ---------- ESCREVER COM A CONVERSA (07/12/2026) ----------
     O Rafael: os templates "não validam o momento da história que a pessoa
     estava falando comigo". Quando a pessoa falou por último, a IA já
     começa a escrever ao abrir; nos outros casos, é um clique. */
  const falouPorUltimo = lead.toques_entrada > 0 && lead.saidas_seguidas === 0;
  const [conversa, setConversa] = useState<{ estado: "nada" | "escrevendo" | "pronta" | "erro"; texto: string; erro?: string }>({
    estado: "nada",
    texto: "",
  });
  const escreverComConversa = () => {
    setConversa({ estado: "escrevendo", texto: "" });
    void escreverComAConversa(lead.id)
      .then((r) => {
        if (!r.ok) return setConversa({ estado: "erro", texto: "", erro: r.erro });
        setConversa({ estado: "pronta", texto: r.mensagem });
        setEscolhido(ID_CONVERSA);
        setEditado(null);
      })
      .catch(() => setConversa({ estado: "erro", texto: "", erro: "A IA não respondeu. Os modelos de mensagem continuam abaixo." }));
  };
  useEffect(() => {
    if (falouPorUltimo) escreverComConversa();
    // só ao abrir: escrever de novo é o botão
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead.id]);

  const textoDe = (id: string) => {
    if (id === ID_CONVERSA) return aplicarSaudacao(conversa.texto);
    if (id === ID_ABERTURA && aAbertura) return aplicarSaudacao(aAbertura);
    if (id === ID_PESQUISA && daPesquisa) return aplicarSaudacao(daPesquisa);
    const t = templates.find((x) => x.id === id);
    return t ? renderTemplate(t.conteudo, { ...lead, oficina }) : "";
  };
  const tituloDe = (id: string) =>
    id === ID_CONVERSA
      ? TITULO_CONVERSA
      : id === ID_ABERTURA
      ? "Abertura da pesquisa"
      : id === ID_PESQUISA
        ? aAbertura
          ? "Mensagem 2 da pesquisa"
          : "Mensagem da pesquisa"
        : (templates.find((t) => t.id === id)?.titulo ?? "");

  const [escolhido, setEscolhido] = useState(partida?.id ?? "");
  /* O texto é do Rafael depois que ele mexe: trocar de template reescreve,
     e a oficina chegando só reescreve o que ele ainda não tocou. */
  const [editado, setEditado] = useState<string | null>(null);
  const texto = editado ?? textoDe(escolhido);
  const escolher = (id: string) => {
    setEscolhido(id);
    setEditado(null);
  };

  /* ---------- a lista em duas camadas (06/11/2026) ----------
     O Rafael achou o seletor confuso: todos os templates de todas as
     etapas numa caixa de cinco linhas, só o título à vista, e a mensagem 2
     da pesquisa num primeiro contato. Agora a lista mostra só o MOMENTO
     (a sugerida e as irmãs da mesma categoria, mais a da pesquisa que
     serve agora), cada uma com o começo do texto. O resto fica atrás de
     "Ver todas as mensagens". */
  const categoriaDoMomento: string | null =
    partida?.id === ID_ABERTURA
      ? "abertura_fria"
      : partida?.id === ID_PESQUISA
        ? "segundo_toque"
        : (templates.find((t) => t.id === partida?.id)?.categoria ?? null);
  const jaRespondeu = lead.toques_entrada > 0;
  const celular = ehLojaDeCelular(lead);
  const atacado = ehAtacado(lead);
  const doMomento: Item[] = [
    ...templates
      .filter((t) => categoriaDoMomento && t.categoria === categoriaDoMomento && t.id !== partida?.id)
      /* a abertura de celular só aparece agora para loja de celular */
      .filter((t) => celular || !ehLojaDeCelularTitulo(t.titulo))
      /* e os textos de atacado só para atacado e distribuidora (14/12/2026) */
      .filter((t) => atacado || !ehAtacadoTitulo(t.titulo))
      .map((t) => ({ id: t.id, titulo: t.titulo })),
    ...(aAbertura && !jaRespondeu && partida?.id !== ID_ABERTURA
      ? [{ id: ID_ABERTURA, titulo: "Escrita pela pesquisa para esta loja" }]
      : []),
    ...(daPesquisa && jaRespondeu && partida?.id !== ID_PESQUISA
      ? [{ id: ID_PESQUISA, titulo: "Escrita pela pesquisa para esta loja" }]
      : []),
  ];
  const noTopo = new Set([partida?.id, ...doMomento.map((i) => i.id)]);
  const fora = (id: string) => !noTopo.has(id);
  const grupos: { rotulo: string; itens: Item[] }[] = [];
  const daLoja = [aAbertura ? ID_ABERTURA : null, daPesquisa ? ID_PESQUISA : null]
    .filter((id): id is string => Boolean(id) && fora(id!))
    .map((id) => ({ id, titulo: tituloDe(id) }));
  if (daLoja.length) grupos.push({ rotulo: "Escritas para esta loja", itens: daLoja });
  for (const c of CATEGORIAS_TEMPLATE) {
    const itens = templates.filter((t) => t.categoria === c && fora(t.id));
    if (itens.length) grupos.push({ rotulo: NOME_CATEGORIA[c as CategoriaTemplate], itens });
  }
  const semCategoria = templates.filter((t) => !t.categoria && fora(t.id));
  if (semCategoria.length) grupos.push({ rotulo: "Outras", itens: semCategoria });
  const totalOutras = grupos.reduce((n, g) => n + g.itens.length, 0);
  const [verTodas, setVerTodas] = useState(false);

  /* ---------- o texto abre DENTRO da opção (06/11/2026, segunda volta) ----------
     A primeira versão mostrava o começo do texto debaixo de cada título E a
     caixa de texto embaixo da lista: o Rafael leu a mesma mensagem duas
     vezes. Agora cada opção é uma linha com o nome, e a escolhida se abre
     ali mesmo na caixa editável. O texto existe num lugar só. */
  const opcao = (id: string, titulo: string, selo?: boolean) => {
    const aberta = escolhido === id;
    return (
      <div key={id} className={`${s.msgOpcao} ${aberta ? s.msgOpcaoAberta : ""}`}>
        <button type="button" className={s.msgItem} aria-expanded={aberta} onClick={() => escolher(id)}>
          <span className={s.msgBolinha} aria-hidden="true" />
          <b>{titulo}</b>
          {selo ? <span className={s.msgSelo}>Sugerida</span> : null}
        </button>
        {aberta ? (
          <>
            <textarea
              className={s.msgTexto}
              value={texto}
              onChange={(e) => setEditado(e.target.value)}
              aria-label="Texto da mensagem"
              rows={6}
            />
            {avisos}
          </>
        ) : null}
      </div>
    );
  };

  /* O CANAL, sem pergunta. */
  const zap = linkWhatsapp(lead.whatsapp, texto);
  const direct = linkDirectInstagram(lead.instagram);
  const saida: Canal | null =
    saidaPedida === "instagram" && direct ? "instagram" : zap ? "whatsapp" : direct ? "instagram" : null;

  /* O RETORNO, sem pergunta. */
  const hoje = hojeSP();
  const temFuturo = Boolean(lead.proxima_acao_em && lead.proxima_acao_em > hoje);
  const retorno = temFuturo ? lead.proxima_acao_em! : somarDias(hoje, DIAS_DE_RETORNO);

  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* Sem permissão de área de transferência: selecionar o texto à mão
         funciona sempre. */
    }
  };

  /* A IMAGEM DA BLACK (03/11): o wa.me não leva anexo, então o banner vai
     para a área de transferência e o Rafael cola na conversa (Ctrl+V). O
     Blob entra como promessa para o clique continuar valendo como gesto. */
  const ehBlack = ehToqueDeBlack(tituloDe(escolhido));
  const [imagemCopiada, setImagemCopiada] = useState<"sim" | "erro" | null>(null);
  const copiarImagem = async () => {
    try {
      const blob = fetch(IMAGEM_BLACK).then((r) => r.blob());
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setImagemCopiada("sim");
    } catch {
      setImagemCopiada("erro");
    }
  };

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aoFechar]);

  /* Registra e fecha, sem esperar: o link já levou a pessoa para a conversa. */
  /* O resumo leva o TEXTO que saiu, depois do título (07/12/2026). Até aqui
     só o título ficava, e a linha do tempo não sabia o que tinha sido dito
     (nem a IA, nem o Rafael lendo a ficha). O título continua na frente:
     a fila reconhece o preço e as voltas pelo começo do resumo. */
  const registrar = (canal: Canal) => {
    const titulo = tituloDe(escolhido) || `Mensagem no ${NOME_CANAL[canal]}`;
    const enviado = texto.replace(/\s+/g, " ").trim();
    const corte = enviado.length > TEXTO_NO_RESUMO ? `${enviado.slice(0, TEXTO_NO_RESUMO - 1)}…` : enviado;
    const registro = registrarToque(lead.id, {
      canal,
      direcao: "saida",
      proxima_acao_em: temFuturo ? undefined : retorno,
      resumo: corte ? `${titulo} · "${corte}"` : titulo,
    });
    aoEnviar?.(registro);
    aoFechar();
  };

  /* O AVISO DE REPETIDA (01/11): a mesma abertura saiu duas vezes para
     quatro lojas, e a entrega da Joy também; mensagem repetida lê como robô.
     E três bolhas em minutos depois do preço (Passo Marcante, Sublime) leem
     como pressão. O modal lê as últimas interações ao abrir e avisa; não
     bloqueia, porque às vezes repetir é de propósito. */
  const [historico, setHistorico] = useState<HistoricoAtendimento[]>([]);
  useEffect(() => {
    let vivo = true;
    void lerHistoricoAtendimento(lead.id).then((r) => vivo && r.ok && setHistorico(r.interacoes)).catch(() => {});
    return () => {
      vivo = false;
    };
  }, [lead.id]);
  const jaEnviada =
    escolhido === ID_CONVERSA
      ? undefined
      : historico.find(
          (i) => i.direcao === "saida" && (i.resumo === tituloDe(escolhido) || i.resumo?.startsWith(`${tituloDe(escolhido)} · `)),
        );
  const ultima = historico[0];
  const minutosDaUltima = ultima?.direcao === "saida" ? Math.floor((Date.now() - Date.parse(ultima.created_at)) / 60000) : null;
  const quandoFoi = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit" });

  const temColchete = /\[[^\]]+\]/.test(texto);
  const semNada = templates.length === 0 && !aAbertura && !daPesquisa;
  /* Os avisos moram junto do texto aberto, não soltos no pé. */
  const avisos = (
    <>
      {temColchete ? <p className={s.erro}>Troque o que está entre colchetes antes de enviar.</p> : null}
      {/* O preço seco em texto morreu (leituras de 18/09 e 01/11: ~40
          receberam o valor, nenhuma fechou pela conversa; onde houve áudio
          e proposta, a conversa viveu). Lembra, não bloqueia. */}
      {ehToqueDePreco(tituloDe(escolhido)) && !ehVoltaDoPreco(tituloDe(escolhido)) && !ehBlack ? <p className={s.msgCanal}>Preço só em texto costuma morrer: mande junto o áudio de 30 segundos e, se der, o link da proposta.</p> : null}
      {jaEnviada ? <p className={s.erro}>Esta mensagem já foi enviada para {lead.nome} em {quandoFoi(jaEnviada.created_at)}. Repetida, ela lê como robô.</p> : null}
      {!jaEnviada && minutosDaUltima !== null && minutosDaUltima < 24 * 60 ? <p className={s.erro}>Sua última mensagem saiu há {minutosDaUltima < 60 ? `${Math.max(1, minutosDaUltima)} min` : `${Math.floor(minutosDaUltima / 60)} h`} e não tem resposta registrada. Se a pessoa não respondeu, mais uma agora lê como pressão.</p> : null}
    </>
  );

  return (
    <div className={s.fundo} onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className={`${s.modal} ${s.msgModal}`} role="dialog" aria-modal="true" aria-labelledby="msg-titulo">
        <p className={s.modalRot}>Mandar mensagem</p>
        <h2 id="msg-titulo">{lead.nome}</h2>
        {saida ? (
          <p className={s.msgCanal}>
            {saida === "whatsapp" ? "Pelo WhatsApp" : "Pelo direct do Instagram: o texto vai copiado, é só colar"}
          </p>
        ) : (
          <p className={s.erro}>
            {lead.whatsapp
              ? "O WhatsApp cadastrado não tem número suficiente."
              : "Sem WhatsApp nem Instagram no cadastro. Preencha um dos dois em Ver todos os dados."}
          </p>
        )}

        {/* A CONVERSA, à vista antes de escrever (07/12/2026): sem abrir a
            ficha para lembrar o que a pessoa disse. */}
        {historico.length > 0 ? (
          <div className={s.msgConversa} aria-label="A conversa até agora">
            {[...historico]
              .slice(0, 6)
              .reverse()
              .map((i) => (
                <p key={i.id} data-de={i.direcao === "entrada" ? "lead" : "voce"}>
                  <b>{i.direcao === "entrada" ? "Cliente" : "Você"}</b>
                  <span>{quandoFoi(i.created_at)}</span>
                  {limparFala(i.resumo) || "(sem texto)"}
                </p>
              ))}
          </div>
        ) : null}

        <div className={s.msgLista}>
          {conversa.estado === "pronta" ? (
            opcao(ID_CONVERSA, TITULO_CONVERSA, true)
          ) : (
            <button
              type="button"
              className={s.msgEscrever}
              onClick={escreverComConversa}
              disabled={conversa.estado === "escrevendo"}
            >
              {conversa.estado === "escrevendo" ? "Lendo a conversa e escrevendo…" : "Escrever com a conversa"}
            </button>
          )}
          {conversa.estado === "erro" ? <p className={s.erro}>{conversa.erro}</p> : null}
          {conversa.estado === "pronta" ? (
            <button type="button" className={s.msgVerTodas} onClick={escreverComConversa}>
              Escrever outra
            </button>
          ) : null}
        </div>

        {semNada ? (
          <p>Você ainda não tem template nenhum. Crie o primeiro em Templates e ele aparece aqui.</p>
        ) : (
          <>
            <p className={s.msgGrupoRot}>Ou usar um modelo</p>
            <div className={s.msgLista}>
              {partida ? opcao(partida.id, tituloDe(partida.id), conversa.estado !== "pronta") : null}
              {doMomento.map((i) => opcao(i.id, i.titulo))}
              {verTodas
                ? grupos.map((g) => (
                    <div key={g.rotulo} className={s.msgGrupo}>
                      <span className={s.msgGrupoRot}>{g.rotulo}</span>
                      {g.itens.map((t) => opcao(t.id, t.titulo))}
                    </div>
                  ))
                : null}
            </div>
            {totalOutras > 0 ? (
              <button type="button" className={s.msgVerTodas} onClick={() => {
                  /* Fechar a lista com uma das escondidas aberta voltaria a
                     esconder o texto que vai sair: volta para a sugerida. */
                  if (verTodas && !noTopo.has(escolhido) && partida) escolher(partida.id);
                  setVerTodas((v) => !v);
                }} aria-expanded={verTodas}>
                {verTodas ? "Mostrar menos" : `Ver todas as mensagens (${totalOutras})`}
              </button>
            ) : null}
          </>
        )}

        <div className={s.modalPe}>
          <button type="button" className={s.btn} onClick={aoFechar}>
            Fechar
          </button>
          <button type="button" className={s.btn} onClick={copiar} disabled={!texto}>
            {copiado ? "Copiado" : "Copiar texto"}
          </button>
          {ehBlack ? (
            <button type="button" className={s.btn} onClick={() => void copiarImagem()}>
              {imagemCopiada === "sim" ? "Imagem copiada" : "Copiar a imagem da Black"}
            </button>
          ) : null}
          {saida === "whatsapp" && zap ? (
            <a
              className={s.btnAcao}
              href={zap}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (ehBlack) void copiarImagem();
                registrar("whatsapp");
              }}
            >
              Abrir no WhatsApp
            </a>
          ) : null}
          {saida === "instagram" && direct ? (
            /* O Instagram não aceita texto na URL: o MESMO clique copia antes
               de sair, e continua sendo <a> pelo motivo do pop-up. */
            <a
              className={s.btnAcao}
              href={direct}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void navigator.clipboard.writeText(texto).catch(() => {});
                registrar("instagram");
              }}
            >
              Copiar e abrir no direct
            </a>
          ) : null}
        </div>

        {ehBlack ? (
          <p className={s.nota}>
            {imagemCopiada === "erro"
              ? <>O navegador não deixou copiar a imagem. <a href={IMAGEM_BLACK} target="_blank" rel="noopener noreferrer">Abra o banner</a> e arraste para a conversa.</>
              : "O banner da Black vai copiado junto: na conversa, cole com Ctrl+V e o texto vira a legenda."}
          </p>
        ) : null}
        {/* Dito antes de acontecer: o botão também grava e marca a data. */}
        {saida ? (
          <p className={s.nota}>
            Ao enviar, fica registrado na linha do tempo e o lead volta para a fila em {retorno.split("-").reverse().slice(0, 2).join("/")}.
          </p>
        ) : null}
      </div>
    </div>
  );
}
