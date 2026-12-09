"use client";

import { useEffect, useRef } from "react";

const CELULA = 56;
const RASTRO_MS = 900;
const ONDA_MS = 1600;
type Ponto = { x: number; y: number; inicio: number };

/* ---------- a grade do hero noite (09/12/2026) ----------
   Trazida da abertura da Vitria (~/Desktop/vitria/plataforma/components/
   vitria/GradeHero.tsx) a pedido do Rafael: "pegue o fundo com esses
   quadradinhos e aplica na vitrine-digital". A lógica é a de lá, sem mudança;
   só a classe do canvas passou a vir de fora, porque aqui o CSS é em módulo.
   A CÉLULA (56px) tem de bater com o background-size da grade em
   .heroNoite, no vitrine.module.css: são duas grades sobrepostas. */

/** Luz sobre a grade: acompanha o ponteiro, deixa rastro e propaga ondas.
 * O canvas não recebe eventos: links e campos continuam funcionando acima dele.
 * A grade de CSS também funciona sem JavaScript e com movimento reduzido. */
export function GradeHero({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    const contexto = canvas?.getContext("2d");
    if (!canvas || !hero || !contexto) return;

    const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let largura = 0;
    let altura = 0;
    let quadro = 0;
    let pausa: ReturnType<typeof setTimeout> | undefined;
    let visivel = true;
    let ponteiro: Ponto | null = null;
    let rastros: Ponto[] = [];
    let ondas: Ponto[] = [];
    let ultimaOnda = -Infinity;
    let ultimoQuadro = -Infinity;

    function desenhar(agora: number) {
      quadro = 0;
      contexto!.clearRect(0, 0, largura, altura);
      if (movimentoReduzido.matches || !visivel) return;
      rastros = rastros.filter(p => agora - p.inicio < RASTRO_MS);
      ondas = ondas.filter(p => agora - p.inicio < ONDA_MS);

      for (let y = 0; y < altura; y += CELULA) {
        for (let x = 0; x < largura; x += CELULA) {
          const centroX = x + CELULA / 2;
          const centroY = y + CELULA / 2;
          let luz = 0;
          if (ponteiro) {
            const distancia = Math.abs(centroX - ponteiro.x) + Math.abs(centroY - ponteiro.y);
            luz = Math.pow(Math.max(0, 1 - distancia / 200), 2) * 0.8;
          }
          for (const ponto of rastros) {
            const alcance = Math.max(0, 1 - Math.hypot(centroX - ponto.x, centroY - ponto.y) / 80);
            luz = Math.max(luz, alcance * (1 - (agora - ponto.inicio) / RASTRO_MS));
          }
          for (const onda of ondas) {
            const idade = agora - onda.inicio;
            const raio = idade * 0.56;
            const distancia = Math.hypot(centroX - onda.x, centroY - onda.y);
            const faixa = Math.max(0, 1 - Math.abs(distancia - raio) / 72);
            luz = Math.min(1, luz + faixa * (1 - idade / ONDA_MS));
          }
          if (luz < 0.01) continue;
          contexto!.fillStyle = `rgba(255, 255, 255, ${luz * 0.06})`;
          contexto!.fillRect(x + 1, y + 1, CELULA - 2, CELULA - 2);
          contexto!.strokeStyle = `rgba(255, 255, 255, ${luz * 0.6})`;
          contexto!.lineWidth = 1;
          contexto!.strokeRect(x + 0.5, y + 0.5, CELULA - 1, CELULA - 1);
        }
      }
      if (rastros.length || ondas.length) agendar();
    }

    // Limita a 60 fps em monitores rápidos e dorme quando a luz fica parada.
    function agendar() {
      if (quadro || !visivel || movimentoReduzido.matches) return;
      quadro = requestAnimationFrame(agora => {
        if (agora - ultimoQuadro < 16) {
          quadro = 0;
          agendar();
          return;
        }
        ultimoQuadro = agora;
        desenhar(agora);
      });
    }

    function redimensionar() {
      const escala = Math.min(window.devicePixelRatio || 1, 2);
      largura = hero!.clientWidth;
      altura = hero!.clientHeight;
      canvas!.width = Math.round(largura * escala);
      canvas!.height = Math.round(altura * escala);
      contexto!.setTransform(escala, 0, 0, escala, 0, 0);
      agendar();
    }

    function criarOnda(x: number, y: number) {
      const agora = performance.now();
      if (movimentoReduzido.matches || agora - ultimaOnda < 600) return;
      ultimaOnda = agora;
      ondas.push({ x, y, inicio: agora });
      agendar();
    }

    function mover(evento: PointerEvent) {
      if (evento.pointerType === "touch" || movimentoReduzido.matches) return;
      const limites = hero!.getBoundingClientRect();
      const ponto = { x: evento.clientX - limites.left, y: evento.clientY - limites.top, inicio: performance.now() };
      ponteiro = ponto;
      const anterior = rastros.at(-1);
      if (!anterior || Math.hypot(ponto.x - anterior.x, ponto.y - anterior.y) > 8) {
        rastros.push(ponto);
        if (rastros.length > 28) rastros.shift();
      }
      clearTimeout(pausa);
      pausa = setTimeout(() => criarOnda(ponto.x, ponto.y), 320);
      agendar();
    }

    function sair() {
      ponteiro = null;
      clearTimeout(pausa);
      agendar();
    }

    function clicar(evento: MouseEvent) {
      // Tocar no formulário ou navegar não deve disparar uma animação.
      if ((evento.target as Element).closest("a, button, input, label")) return;
      const limites = hero!.getBoundingClientRect();
      criarOnda(evento.clientX - limites.left, evento.clientY - limites.top);
    }

    function alterarPreferencia() {
      if (!movimentoReduzido.matches) {
        agendar();
        return;
      }
      clearTimeout(pausa);
      cancelAnimationFrame(quadro);
      quadro = 0;
      ponteiro = null;
      rastros = [];
      ondas = [];
      contexto!.clearRect(0, 0, largura, altura);
    }

    const tamanho = new ResizeObserver(redimensionar);
    const intersecao = new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      if (visivel) agendar();
      else {
        clearTimeout(pausa);
        cancelAnimationFrame(quadro);
        quadro = 0;
        ponteiro = null;
      }
    });
    tamanho.observe(hero);
    intersecao.observe(hero);
    hero.addEventListener("pointermove", mover, { passive: true });
    hero.addEventListener("pointerleave", sair);
    hero.addEventListener("click", clicar);
    movimentoReduzido.addEventListener("change", alterarPreferencia);
    redimensionar();

    return () => {
      clearTimeout(pausa);
      cancelAnimationFrame(quadro);
      tamanho.disconnect();
      intersecao.disconnect();
      hero.removeEventListener("pointermove", mover);
      hero.removeEventListener("pointerleave", sair);
      hero.removeEventListener("click", clicar);
      movimentoReduzido.removeEventListener("change", alterarPreferencia);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
