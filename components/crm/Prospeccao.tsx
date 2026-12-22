"use client";

/* ============================================================
   A TELA DA PROSPECÇÃO (14/12/2026)

   O garimpo que nunca ouviu do Rafael, numa tela só dele. As regras e o
   caso que a causou estão em lib/crm/prospeccao.ts. O desenho foi escolhido
   por ele em três rodadas de print: a opção A (uma tela só, e não uma aba
   do Hoje nem uma carta por vez) e a cor 1 (o branco do CRM, sem bloco
   preto no alto).

   - Os segmentos são botões à vista, em dois blocos, e o número de cada um
     é quem dá para contatar. O escolhido fica guardado neste navegador.
   - A linha diz a cidade e o canal; a ficha mostra o telefone, o @ e o
     gancho do dossiê ANTES do botão.
   - O rosa é um só: "Enviar primeira mensagem". Ele abre o mesmo modal do
     Hoje, e ao enviar o próximo do segmento abre em seguida (o lote de
     10/11). Fechar sem enviar para a sequência.
   - "Ver o Instagram" fica ao lado do rosa, nas duas abas (22/12/2026): o
     Rafael sempre abre o perfil antes de escrever, e o @ sublinhado lá em
     cima não lia como botão.
   - Sem teto por dia desde 22/12/2026, a pedido do Rafael: o de 10 desligava
     o botão. O cabeçalho só conta quantas saíram hoje.
   - "Não é loja", "Já tem site" e "Número errado" tiram o contato da vez
     num clique, com Desfazer (app/(pt)/crm/acoes-prospeccao.ts).

   ---------- as duas abas (14/12/2026, à tarde) ----------
   "Para chamar" é a tela de cima. "Já chamei" guarda quem recebeu a
   primeira mensagem e ficou em silêncio: o Rafael mandou sete e não sabia
   para onde tinham ido. Ali cada contato diz quando foi chamado e quando é
   a volta; "Respondeu" num clique o leva para o Hoje (Responder agora), e
   "Enviar retorno" abre o mesmo modal, que escolhe o texto pela escada do
   silêncio. Ao enviar a primeira mensagem, o aviso diz para onde o contato
   foi.

   ---------- "Anunciam agora" e os sinais (22/12/2026) ----------
   O primeiro botão junta quem tem anúncio no ar, de qualquer segmento, e a
   ficha lista os sinais de loja que já vende, com o link para ver os
   anúncios dela na Biblioteca da Meta.

   Nunca: registrar a saída por outro caminho que não o ModalMensagem ou o
   ModalToque (são eles que marcam o toque e a data juntos, regra de 01/10).
   ============================================================ */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition } from "react";
import { registrarToque } from "@/app/(pt)/crm/acoes";
import { descartarDaProspeccao, desfazerDescarte, type AntesDoDescarte, type MotivoDoDescarte } from "@/app/(pt)/crm/acoes-prospeccao";
import { RESUMO_RESPONDEU } from "@/lib/crm/atendimento";
import { ANUNCIANTES, canaisDe, estudoDe, horaDeVoltar, notaDoMaps, prospeccaoDaVez, quandoChamei, segmentoDe, telefoneLegivel, temInstagram, temWhatsapp, type Segmento } from "@/lib/crm/prospeccao";
import { arrobaDe, linkInstagram, linkWhatsapp } from "@/lib/crm/regras";
import type { LeadPainel, MapaDaLoja, Template } from "@/lib/crm/tipos";
import { ModalMensagem } from "./ModalMensagem";
import { ModalToque } from "./ModalToque";
import p from "./prospeccao.module.css";

const CHAVE_DO_SEGMENTO = "crm_segmento_prospeccao";
/* "17/12" a partir de "2026-12-17" */
const diaMes = (iso: string | null) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "");
const DESCARTES: { motivo: MotivoDoDescarte; rotulo: string; feito: string }[] = [
  { motivo: "nao_e_loja", rotulo: "Não é loja", feito: "saiu da prospecção: não é loja" },
  { motivo: "ja_tem_site", rotulo: "Já tem site", feito: "saiu da prospecção: já tem site" },
  { motivo: "numero_errado", rotulo: "Número errado", feito: "ficou sem o WhatsApp no cadastro" },
];

function SinaisDaLoja({ mapa }: { mapa: MapaDaLoja }) {
  return (
    <div className={p.sinais}>
      <small>O que já dá para ver, lido em {diaMes(mapa.conferido_em)}</small>
      <ul>
        {mapa.sinais.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </div>
  );
}

function VerAnuncios({ mapa }: { mapa?: MapaDaLoja | null }) {
  if (!mapa || mapa.anuncios <= 0) return null;
  return (
    <a className={p.seguir} href={mapa.biblioteca} target="_blank" rel="noreferrer">
      Ver os anúncios
    </a>
  );
}

export function Prospeccao({ leads, templates, hoje }: { leads: LeadPainel[]; templates: Template[]; hoje: string }) {
  const router = useRouter();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [verSemCanal, setVerSemCanal] = useState(false);
  const [listaAberta, setListaAberta] = useState(false);
  const botaoDaLista = useRef<HTMLButtonElement>(null);
  const [mensagem, setMensagem] = useState<LeadPainel | null>(null);
  const [registro, setRegistro] = useState<LeadPainel | null>(null);
  const [aba, setAba] = useState<"chamar" | "chamei">("chamar");
  const [chamado, setChamado] = useState<string | null>(null);
  const [desfazer, setDesfazer] = useState<{ antes?: AntesDoDescarte; texto: string; noHoje?: boolean } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, comecar] = useTransition();
  /* o próximo do lote espera aqui: o modal chama aoEnviar e logo aoFechar */
  const seguinte = useRef<LeadPainel | null>(null);
  const fichaRef = useRef<HTMLElement>(null);

  /* O segmento guardado é lido depois de montar: o servidor não o conhece. */
  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(CHAVE_DO_SEGMENTO);
      if (guardado) setEscolhido(guardado);
    } catch {
      /* navegador sem armazenamento: abre no padrão */
    }
  }, []);

  const vez = useMemo(() => prospeccaoDaVez(leads, hoje, escolhido), [leads, hoje, escolhido]);
  const atual = vez.fila.find((l) => l.id === selecionado) ?? vez.fila[0] ?? null;
  const doBloco = (bloco: Segmento["bloco"]) => vez.segmentos.filter((s) => s.bloco === bloco);
  const segmentoAtual = vez.segmentos.find((s) => s.id === vez.segmento) ?? null;
  /* A linha dos segmentos (22/12): quem anuncia, as cinco lojas com mais contatos e, se for outro, o escolhido.
     O resto mora em "Ver todos os segmentos": com os 19 à vista, eram cinco fileiras antes da fila. */
  const fixos = [...doBloco("sinais"), ...doBloco("lojas").slice(0, 5)];
  const naLinha = segmentoAtual && !fixos.includes(segmentoAtual) ? [...fixos, segmentoAtual] : fixos;
  const temMais = vez.segmentos.length > fixos.length || vez.semCanal.length > 0;
  /* UMA LINHA DE VERDADE (22/12): na janela do Rafael (1347, menos a barra de rolagem) o "Ver todos os
     segmentos" caía para a segunda. A linha se mede e esconde do fim para o começo o que não cabe, nunca
     o escolhido. No celular ela pode quebrar: lá quem corta é o CSS. */
  const linhaRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const linha = linhaRef.current;
    if (!linha) return;
    const ajustar = () => {
      const chips = [...linha.querySelectorAll<HTMLButtonElement>("[data-segmento]")];
      chips.forEach((b) => (b.hidden = false));
      if (window.matchMedia("(max-width: 860px)").matches) return;
      for (const b of chips.reverse()) {
        if (linha.scrollHeight <= linha.clientHeight + 1) return;
        if (b.getAttribute("aria-pressed") !== "true") b.hidden = true;
      }
    };
    ajustar();
    const vigia = new ResizeObserver(ajustar);
    vigia.observe(linha);
    /* a letra da casa chega depois e muda a largura dos nomes */
    void document.fonts?.ready.then(ajustar);
    return () => vigia.disconnect();
  });
  /* o botão tocado some junto com a lista; o foco volta para quem a abriu */
  const fecharLista = () => {
    if (!listaAberta) return;
    setListaAberta(false);
    botaoDaLista.current?.focus();
  };
  const botaoDoSegmento = (s: Segmento) => (
    <button
      type="button"
      key={s.id}
      className={p.chip}
      data-segmento={s.id}
      aria-pressed={!verSemCanal && s.id === vez.segmento}
      onClick={() => {
        escolherSegmento(s.id);
        fecharLista();
      }}
    >
      {s.nome} <span>{s.quantos}</span>
    </button>
  );
  const botaoDaFalta = (
    <button
      type="button"
      className={p.chip}
      aria-pressed={verSemCanal}
      onClick={() => {
        setVerSemCanal((v) => !v);
        fecharLista();
      }}
    >
      Falta achar o contato <span>{vez.semCanal.length}</span>
    </button>
  );
  const chamados = [...vez.noPrazo, ...vez.paraVoltar];
  const atualChamado = chamados.find((l) => l.id === chamado) ?? chamados[0] ?? null;

  const abrirChamado = (id: string) => {
    setChamado(id);
    if (window.matchMedia("(max-width: 860px)").matches) fichaRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  /* "Respondeu" num clique: a mesma entrada que o Hoje registra. O contato sai
     daqui e sobe para "Responder agora". */
  const marcarResposta = (lead: LeadPainel) => {
    setErro(null);
    comecar(async () => {
      const r = await registrarToque(lead.id, { canal: temWhatsapp(lead) ? "whatsapp" : "instagram", direcao: "entrada", resumo: RESUMO_RESPONDEU });
      if (r.ok) setDesfazer({ texto: `${lead.nome} respondeu: subiu para o Hoje, em Responder agora.`, noHoje: true });
      else setErro("erro" in r ? r.erro : "Não foi possível marcar a resposta.");
    });
  };

  const escolherSegmento = (id: string) => {
    setEscolhido(id);
    setSelecionado(null);
    setVerSemCanal(false);
    try {
      window.localStorage.setItem(CHAVE_DO_SEGMENTO, id);
    } catch {
      /* sem armazenamento, vale só para esta visita */
    }
  };

  const abrir = (id: string) => {
    setSelecionado(id);
    if (window.matchMedia("(max-width: 860px)").matches) fichaRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const proximoDe = (id: string) => {
    const i = vez.fila.findIndex((l) => l.id === id);
    return i < 0 ? null : (vez.fila[i + 1] ?? null);
  };

  const descartar = (lead: LeadPainel, d: (typeof DESCARTES)[number]) => {
    setErro(null);
    comecar(async () => {
      const r = await descartarDaProspeccao(lead.id, d.motivo);
      if (r.ok) setDesfazer({ antes: r.antes, texto: `${lead.nome} ${d.feito}.` });
      else setErro(r.erro);
    });
  };

  const voltarAtras = () => {
    if (!desfazer?.antes) return;
    const { antes } = desfazer;
    setErro(null);
    comecar(async () => {
      const r = await desfazerDescarte(antes);
      if (r.ok) {
        setDesfazer(null);
        setSelecionado(antes.id);
      } else setErro(r.erro);
    });
  };

  return (
    <div className={p.tela}>
      <header className={p.cab}>
        <div className={p.cabTitulo}>
          <h1>
            Prospecção<span className={p.ponto}>.</span>
          </h1>
        </div>
        <div className={p.abas} role="tablist" aria-label="Prospecção">
          <button type="button" role="tab" aria-selected={aba === "chamar"} onClick={() => setAba("chamar")}>
            Para chamar <span>{vez.contataveis}</span>
          </button>
          <button type="button" role="tab" aria-selected={aba === "chamei"} onClick={() => setAba("chamei")}>
            Já chamei <span>{chamados.length}</span>
          </button>
        </div>
        <dl className={p.numeros}>
          <div>
            <dt>enviadas hoje</dt>
            <dd>
              {vez.feitosHoje}
            </dd>
          </div>
          <div>
            <dt>dá para contatar</dt>
            <dd>{vez.contataveis}</dd>
          </div>
          <div>
            <dt>falta achar o contato</dt>
            <dd>{vez.semCanal.length}</dd>
          </div>
        </dl>
      </header>

      {aba === "chamar" && (
      <section className={p.segmentos} aria-label="Segmentos" onKeyDown={(e) => e.key === "Escape" && fecharLista()}>
        <div ref={linhaRef} className={p.umaLinha}>
          {naLinha.map(botaoDoSegmento)}
          {verSemCanal && botaoDaFalta}
          {temMais && (
            <button type="button" ref={botaoDaLista} className={`${p.leve} ${p.verTodos}`} aria-expanded={listaAberta} aria-controls="todos-os-segmentos" onClick={() => setListaAberta((v) => !v)}>
              {listaAberta ? "Fechar a lista" : "Ver todos os segmentos"}
            </button>
          )}
        </div>
        {listaAberta && (
          <div className={p.painel} id="todos-os-segmentos">
            {(["lojas", "outros"] as const).map((bloco) =>
              doBloco(bloco).length ? (
                <div key={bloco}>
                  <h2>{bloco === "lojas" ? "Lojas" : "Outros negócios"}</h2>
                  <div className={p.grade}>{doBloco(bloco).map(botaoDoSegmento)}</div>
                </div>
              ) : null,
            )}
            {vez.semCanal.length > 0 && <div className={p.painelPe}>{botaoDaFalta}</div>}
          </div>
        )}
      </section>
      )}

      {(erro || desfazer) && (
        <div className={p.aviso} role="status">
          {erro ? <span>{erro}</span> : <span>{desfazer!.texto}</span>}
          {desfazer?.antes && !erro && (
            <button type="button" onClick={voltarAtras} disabled={salvando}>
              Desfazer
            </button>
          )}
          {desfazer?.noHoje && !erro && <Link href="/crm">Abrir o Hoje</Link>}
        </div>
      )}

      {aba === "chamei" ? (
        <div className={p.colunas}>
          <nav className={p.fila} aria-label="Contatos já chamados">
            {chamados.length === 0 ? (
              <p className={p.vazio}>Ninguém aqui ainda. Quem receber a primeira mensagem aparece nesta aba.</p>
            ) : (
              <div className={p.filaRolagem}>
                {[
                  /* quem acabou de ser chamado vem primeiro: é quem o Rafael procura logo depois de enviar */
                  { titulo: "Aguardando, no prazo", lista: vez.noPrazo },
                  { titulo: "Hora de voltar", lista: vez.paraVoltar },
                ].map((g) =>
                  g.lista.length ? (
                    <div key={g.titulo}>
                      <div className={p.filaCab}>
                        <span>{g.titulo}</span>
                        <span>{g.lista.length}</span>
                      </div>
                      <ul>
                        {g.lista.map((l) => (
                          <li key={l.id}>
                            <button type="button" className={p.linha} aria-current={l.id === atualChamado?.id ? "true" : undefined} onClick={() => abrirChamado(l.id)}>
                              <span className={p.linhaTopo}>
                                <b>{l.nome}</b>
                                <i>{horaDeVoltar(l, hoje) ? "voltar" : `volta ${diaMes(l.proxima_acao_em)}`}</i>
                              </span>
                              <small>{[segmentoDe(l).nome, l.cidade, `chamei ${quandoChamei(l, hoje)}`].filter(Boolean).join(" · ")}</small>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null,
                )}
              </div>
            )}
          </nav>

          <article className={p.ficha} ref={fichaRef} aria-live="polite">
            {atualChamado ? (
              <>
                <div className={p.fichaCab}>
                  <h2>{atualChamado.nome}</h2>
                  <p>{[segmentoDe(atualChamado).nome, atualChamado.cidade, notaDoMaps(atualChamado.notas)].filter(Boolean).join(" · ")}</p>
                </div>

                <div className={p.contato}>
                  <div>
                    <small>WhatsApp</small>
                    {temWhatsapp(atualChamado) ? (
                      <a href={linkWhatsapp(atualChamado.whatsapp) ?? "#"} target="_blank" rel="noreferrer">
                        {telefoneLegivel(atualChamado.whatsapp)}
                      </a>
                    ) : (
                      <b>sem número</b>
                    )}
                  </div>
                  <div>
                    <small>Instagram</small>
                    {temInstagram(atualChamado) ? (
                      <a href={linkInstagram(atualChamado.instagram) ?? "#"} target="_blank" rel="noreferrer">
                        @{arrobaDe(atualChamado.instagram)}
                      </a>
                    ) : (
                      <b>sem @</b>
                    )}
                  </div>
                </div>

                {atualChamado.dossie?.mapa && <SinaisDaLoja mapa={atualChamado.dossie.mapa} />}

                <div className={p.destaque}>
                  <small>{horaDeVoltar(atualChamado, hoje) ? "Hora de voltar" : `Aguardando: a volta está marcada para ${diaMes(atualChamado.proxima_acao_em)}`}</small>
                  <p>
                    Você chamou {quandoChamei(atualChamado, hoje)} e ainda não houve resposta.
                    {atualChamado.dossie?.gancho ? ` O gancho: ${atualChamado.dossie.gancho}` : ""}
                  </p>
                  <div className={p.acoes}>
                    <button type="button" className={horaDeVoltar(atualChamado, hoje) ? p.enviar : p.seguir} onClick={() => setMensagem(atualChamado)}>
                      Enviar retorno
                    </button>
                    {temInstagram(atualChamado) && (
                      <a className={p.seguir} href={linkInstagram(atualChamado.instagram) ?? "#"} target="_blank" rel="noreferrer">
                        Ver o Instagram
                      </a>
                    )}
                    <VerAnuncios mapa={atualChamado.dossie?.mapa} />
                    <button type="button" className={p.seguir} disabled={salvando} onClick={() => marcarResposta(atualChamado)}>
                      Respondeu
                    </button>
                  </div>
                  <small className={p.ajuda}>Toque no número para abrir a conversa e ver se chegou resposta. Se chegou, marque &quot;Respondeu&quot; e o contato sobe para o Hoje.</small>
                </div>

                <div className={p.fichaPe}>
                  <div className={p.acoes}>
                    <button type="button" className={p.leve} onClick={() => setRegistro(atualChamado)}>
                      Registrar contato
                    </button>
                    <Link className={p.leve} href={`/crm/lead/${atualChamado.id}`}>
                      Ver ficha completa
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <p className={p.vazio}>Escolha um contato para ver quando voltar.</p>
            )}
          </article>
        </div>
      ) : verSemCanal ? (
        <section className={p.semCanal} aria-label="Falta achar o contato">
          <h2>Sem WhatsApp nem Instagram no cadastro</h2>
          <p>Estes não entram na vez. Abra a ficha, preencha o @ ou o WhatsApp, e o contato aparece no segmento dele.</p>
          <ul>
            {vez.semCanal.map((l) => (
              <li key={l.id}>
                <div>
                  <b>{l.nome}</b>
                  <small>{[segmentoDe(l).nome, l.cidade].filter(Boolean).join(" · ")}</small>
                </div>
                <Link href={`/crm/lead/${l.id}`}>Abrir a ficha</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div className={p.colunas}>
          <nav className={p.fila} aria-label="Contatos do segmento">
            <div className={p.filaCab}>
              <span>{segmentoAtual ? segmentoAtual.id === ANUNCIANTES ? "Anunciam agora, mais sinais primeiro" : `${segmentoAtual.nome}, os quentes primeiro` : "Nenhum segmento"}</span>
              <span>{vez.fila.length}</span>
            </div>
            {vez.fila.length === 0 ? (
              <p className={p.vazio}>Ninguém para contatar aqui. Garimpe mais no Funil, na coluna Lista.</p>
            ) : (
              <ul>
                {vez.fila.map((l) => {
                  const estudo = estudoDe(l);
                  return (
                    <li key={l.id}>
                      <button type="button" className={p.linha} aria-current={l.id === atual?.id ? "true" : undefined} onClick={() => abrir(l.id)}>
                        <span className={p.linhaTopo}>
                          <b>{l.nome}</b>
                          <i data-estudo={estudo}>{estudo}</i>
                        </span>
                        <small>{[segmentoAtual?.id === ANUNCIANTES ? segmentoDe(l).nome : "", l.cidade, canaisDe(l)].filter(Boolean).join(" · ")}</small>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </nav>

          <article className={p.ficha} ref={fichaRef} aria-live="polite">
            {atual ? (
              <>
                <div className={p.fichaCab}>
                  <h2>{atual.nome}</h2>
                  <p>{[segmentoDe(atual).nome, atual.cidade, notaDoMaps(atual.notas)].filter(Boolean).join(" · ")}</p>
                </div>

                <div className={p.contato}>
                  <div>
                    <small>WhatsApp</small>
                    <b>{telefoneLegivel(atual.whatsapp) ?? "sem número"}</b>
                  </div>
                  <div>
                    <small>Instagram</small>
                    {temInstagram(atual) ? (
                      <a href={linkInstagram(atual.instagram) ?? "#"} target="_blank" rel="noreferrer">
                        @{arrobaDe(atual.instagram)}
                      </a>
                    ) : (
                      <b>sem @</b>
                    )}
                  </div>
                </div>

                {atual.dossie?.mapa && <SinaisDaLoja mapa={atual.dossie.mapa} />}

                <div className={p.destaque}>
                  <small>{atual.dossie?.gancho ? "O gancho do dossiê" : "Sem dossiê ainda"}</small>
                  <p>{atual.dossie?.gancho ?? "A mensagem sai dos seus templates. Olhe o Instagram antes de enviar."}</p>
                  <div className={p.acoes}>
                    <button type="button" className={p.enviar} onClick={() => setMensagem(atual)}>
                      Enviar primeira mensagem
                    </button>
                    {temInstagram(atual) && (
                      <a className={p.seguir} href={linkInstagram(atual.instagram) ?? "#"} target="_blank" rel="noreferrer">
                        Ver o Instagram
                      </a>
                    )}
                    <VerAnuncios mapa={atual.dossie?.mapa} />
                  </div>
                  <small className={p.ajuda}>
                    {temWhatsapp(atual)
                      ? "Ao enviar, o próximo deste segmento abre em seguida."
                      : "Sem WhatsApp: a mensagem sai pelo direct do Instagram."}
                  </small>
                </div>

                <div className={p.fichaPe}>
                  <div className={p.descarte}>
                    <span>Não serve?</span>
                    {DESCARTES.filter((d) => d.motivo !== "numero_errado" || temWhatsapp(atual)).map((d) => (
                      <button type="button" key={d.motivo} className={p.leve} disabled={salvando} onClick={() => descartar(atual, d)}>
                        {d.rotulo}
                      </button>
                    ))}
                  </div>
                  <div className={p.acoes}>
                    <button type="button" className={p.leve} onClick={() => setRegistro(atual)}>
                      Registrar contato
                    </button>
                    <Link className={p.leve} href={`/crm/lead/${atual.id}`}>
                      Ver ficha completa
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <p className={p.vazio}>Escolha um segmento com contatos para começar.</p>
            )}
          </article>
        </div>
      )}

      {mensagem && (
        <ModalMensagem
          lead={mensagem}
          templates={templates}
          key={mensagem.id}
          aoFechar={() => {
            setMensagem(seguinte.current);
            seguinte.current = null;
          }}
          aoEnviar={(registroDoToque) => {
            /* o retorno da aba "Já chamei" não puxa o próximo: cada volta se decide olhando a conversa */
            if (aba === "chamar") {
              const proximo = proximoDe(mensagem.id);
              setSelecionado(proximo?.id ?? null);
              seguinte.current = proximo;
              setErro(null);
              setDesfazer({ texto: `${mensagem.nome} foi para a aba Já chamei.` });
            }
            void registroDoToque.finally(() => router.refresh());
          }}
        />
      )}
      {registro && (
        <ModalToque
          lead={registro}
          direcaoInicial="saida"
          exigirProximoPasso
          aoFechar={() => {
            setRegistro(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
