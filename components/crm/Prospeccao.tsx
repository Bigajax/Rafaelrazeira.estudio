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
   - O teto do dia é o do Hoje (10): batido o teto, o botão desliga.
   - "Não é loja", "Já tem site" e "Número errado" tiram o contato da vez
     num clique, com Desfazer (app/(pt)/crm/acoes-prospeccao.ts).

   Nunca: registrar a saída por outro caminho que não o ModalMensagem ou o
   ModalToque (são eles que marcam o toque e a data juntos, regra de 01/10).
   ============================================================ */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { descartarDaProspeccao, desfazerDescarte, type AntesDoDescarte, type MotivoDoDescarte } from "@/app/(pt)/crm/acoes-prospeccao";
import { canaisDe, estudoDe, notaDoMaps, prospeccaoDaVez, segmentoDe, telefoneLegivel, temInstagram, temWhatsapp, type Segmento } from "@/lib/crm/prospeccao";
import { arrobaDe, linkInstagram } from "@/lib/crm/regras";
import type { LeadPainel, Template } from "@/lib/crm/tipos";
import { ModalMensagem } from "./ModalMensagem";
import { ModalToque } from "./ModalToque";
import p from "./prospeccao.module.css";

const CHAVE_DO_SEGMENTO = "crm_segmento_prospeccao";
const DESCARTES: { motivo: MotivoDoDescarte; rotulo: string; feito: string }[] = [
  { motivo: "nao_e_loja", rotulo: "Não é loja", feito: "saiu da prospecção: não é loja" },
  { motivo: "ja_tem_site", rotulo: "Já tem site", feito: "saiu da prospecção: já tem site" },
  { motivo: "numero_errado", rotulo: "Número errado", feito: "ficou sem o WhatsApp no cadastro" },
];

export function Prospeccao({ leads, templates, hoje }: { leads: LeadPainel[]; templates: Template[]; hoje: string }) {
  const router = useRouter();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [verSemCanal, setVerSemCanal] = useState(false);
  const [mensagem, setMensagem] = useState<LeadPainel | null>(null);
  const [registro, setRegistro] = useState<LeadPainel | null>(null);
  const [desfazer, setDesfazer] = useState<{ antes: AntesDoDescarte; texto: string } | null>(null);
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
  const tetoBatido = vez.restam === 0;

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
    if (!desfazer) return;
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
          <p>Quem o garimpo achou e ainda não ouviu de você.</p>
        </div>
        <dl className={p.numeros}>
          <div>
            <dt>enviadas hoje</dt>
            <dd>
              {vez.feitosHoje} de {vez.limite}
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

      <section className={p.segmentos} aria-label="Segmentos">
        {(["lojas", "outros"] as const).map((bloco) =>
          doBloco(bloco).length ? (
            <div className={p.bloco} key={bloco}>
              <h2>{bloco === "lojas" ? "Lojas" : "Outros negócios"}</h2>
              <div className={p.chips}>
                {doBloco(bloco).map((s) => (
                  <button type="button" key={s.id} className={p.chip} aria-pressed={!verSemCanal && s.id === vez.segmento} onClick={() => escolherSegmento(s.id)}>
                    {s.nome} <span>{s.quantos}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null,
        )}
        <div className={p.segmentosPe}>
          <p>O número é quem tem WhatsApp ou Instagram no cadastro.</p>
          {vez.semCanal.length > 0 && (
            <button type="button" className={p.chip} aria-pressed={verSemCanal} onClick={() => setVerSemCanal((v) => !v)}>
              Falta achar o contato <span>{vez.semCanal.length}</span>
            </button>
          )}
        </div>
      </section>

      {(erro || desfazer) && (
        <div className={p.aviso} role="status">
          {erro ? <span>{erro}</span> : <span>{desfazer!.texto}</span>}
          {desfazer && !erro && (
            <button type="button" onClick={voltarAtras} disabled={salvando}>
              Desfazer
            </button>
          )}
        </div>
      )}

      {verSemCanal ? (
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
              <span>{segmentoAtual ? `${segmentoAtual.nome}, os quentes primeiro` : "Nenhum segmento"}</span>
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
                        <small>{[l.cidade, canaisDe(l)].filter(Boolean).join(" · ")}</small>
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
                  <p>{[segmentoAtual?.nome, atual.cidade, notaDoMaps(atual.notas)].filter(Boolean).join(" · ")}</p>
                </div>

                <div className={p.canais}>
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

                <div className={p.destaque}>
                  <small>{atual.dossie?.gancho ? "O gancho do dossiê" : "Sem dossiê ainda"}</small>
                  <p>{atual.dossie?.gancho ?? "A mensagem sai dos seus templates. Olhe o Instagram antes de enviar."}</p>
                  <div className={p.acoes}>
                    <button type="button" className={p.enviar} disabled={tetoBatido} onClick={() => setMensagem(atual)}>
                      Enviar primeira mensagem
                    </button>
                    <button type="button" className={p.leve} onClick={() => setRegistro(atual)}>
                      Registrar contato
                    </button>
                    <Link className={p.leve} href={`/crm/lead/${atual.id}`}>
                      Ver ficha completa
                    </Link>
                  </div>
                  <small className={p.ajuda}>
                    {tetoBatido
                      ? `As ${vez.limite} de hoje já saíram. Amanhã tem mais.`
                      : temWhatsapp(atual)
                        ? "Ao enviar, o próximo deste segmento abre em seguida."
                        : "Sem WhatsApp: a mensagem sai pelo direct do Instagram."}
                  </small>
                </div>

                <div className={p.descarte}>
                  <span>Não serve?</span>
                  {DESCARTES.filter((d) => d.motivo !== "numero_errado" || temWhatsapp(atual)).map((d) => (
                    <button type="button" key={d.motivo} className={p.chip} disabled={salvando} onClick={() => descartar(atual, d)}>
                      {d.rotulo}
                    </button>
                  ))}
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
            const proximo = proximoDe(mensagem.id);
            setSelecionado(proximo?.id ?? null);
            /* o que acabou de sair ainda não conta em `restam`: precisa sobrar mais um */
            seguinte.current = proximo && vez.restam > 1 ? proximo : null;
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
