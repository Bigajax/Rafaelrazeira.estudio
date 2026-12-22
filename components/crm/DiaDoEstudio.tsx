/* A linha do dia no alto do Hoje, no lugar da barra de baixo (22/12/2026): lá a
   barra tapava as respostas da ficha. Só no computador, como a barra.
   Mora fora do BarraEstado.tsx para o estilo do Hoje não carregar em todas as telas. */
import { haQuanto, lerODia, reais } from "./BarraEstado";
import c from "./atendimento.module.css";

export async function DiaDoEstudio() {
  const { meta, leadsHoje, ultimoLead, parada } = await lerODia();
  return (
    <p className={c.dia} data-alerta={parada || undefined} aria-label="Como está o dia do estúdio">
      <span title={meta ? (meta.fonte === "ao vivo" ? "Lido direto da Meta" : `Meta ${meta.fonte}`) : undefined}>
        {parada ? "Meta parada hoje" : meta ? <>Meta hoje <b>{reais(meta.gasto)}</b></> : "Meta: sem leitura hoje"}
      </span>
      <span>
        <b>{leadsHoje}</b> {leadsHoje === 1 ? "lead" : "leads"} hoje{ultimoLead ? `, o último ${haQuanto(ultimoLead)}` : ""}
      </span>
    </p>
  );
}
