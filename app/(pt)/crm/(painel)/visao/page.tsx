/* A VISÃO GERAL, o lugar do CEO (30/11/2026). Era a "Visão do estúdio"
   escondida em /crm?modo=visao (10/11); agora tem endereço próprio, abre
   pela marca RR do menu, e ganhou um cartão por área e a semana da agenda.
   Ver components/sistema/Inicio.tsx. */
import type { Metadata } from "next";
import { Inicio } from "@/components/sistema/Inicio";

export const metadata: Metadata = { title: "Visão geral" };

export default function PaginaVisao() {
  return <Inicio />;
}
