/* A AGENDA DO CEO (30/11/2026): a semana do Rafael, com o que as áreas já
   marcam e os compromissos que ele anota. A semana vem da URL
   (?semana=AAAA-MM-DD, puxada para a segunda). Ver lib/crm/agenda.ts. */
import type { Metadata } from "next";
import { Agenda } from "@/components/crm/Agenda";
import { agendaDaSemana, segundaDaSemana } from "@/lib/crm/agenda";
import s from "@/components/sistema/sistema.module.css";

export const metadata: Metadata = { title: "Agenda" };

export default async function PaginaAgenda({ searchParams }: { searchParams: Promise<{ semana?: string }> }) {
  const { semana } = await searchParams;
  const agenda = await agendaDaSemana(segundaDaSemana(semana));
  return (
    <div className={s.tela}>
      <Agenda agenda={agenda} />
    </div>
  );
}
