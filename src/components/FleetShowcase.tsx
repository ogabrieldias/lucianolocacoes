"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { easeOut, waveDelay } from "@/lib/motion";

const gallery = [
  {
    src: "/images/truck-sunset-side.jpg",
    alt: "Volkswagen 6.170 da Luciano Locações em operação na estrada",
    label: "Perfil em operação",
    tag: "VW / 6.170 · RODOVIA",
    caption: "Feito para o trabalho.",
  },
  {
    src: "/images/truck-sunset-front.jpg",
    alt: "Vista frontal do caminhão Volkswagen 6.170 da Luciano Locações",
    label: "Presença em campo",
    tag: "VW / 6.170 · FROTA 2022",
    caption: "Disponibilidade dedicada por contrato.",
  },
];

const stats = [
  { value: "2022", label: "Ano de fabricação", slideIndex: 0 },
  { value: "Novo", label: "Veículo novo", slideIndex: 1 },
  { value: "S/M", label: "Sem motorista", slideIndex: 1 },
  { value: "Brasil", label: "Cobertura nacional", slideIndex: 0 },
];

export function FleetShowcase() {
  const [activeImage, setActiveImage] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const currentImage = gallery[activeImage];

  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Estado imperativo do gesto 1:1 (zero re-render por frame no pointermove)
  const activeIndexRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const gestureRef = useRef({
    pointerId: null as number | null,
    startX: 0,
    startY: 0,
    prevX: 0,
    prevTime: 0,
    lastX: 0,
    lastTime: 0,
    startOffset: 0,
    stageWidth: 1,
    axis: null as "x" | "y" | null,
  });

  // Coreografia de scroll (GSAP 3.14 + ScrollTrigger + prefers-reduced-motion)
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onMqChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onMqChange);

    const mm = gsap.matchMedia(sectionRef);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Cabeçalho: entrada coordenada
      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });
      headerTl
        .fromTo(
          "[data-fleet-eyebrow]",
          { opacity: 0 },
          { opacity: 1, duration: 0.24, ease: easeOut },
          0
        )
        .fromTo(
          "[data-fleet-title]",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.34, ease: easeOut, clearProps: "transform" },
          0
        );

      // Grade principal: caixa externa fica ancorada; conteúdo interno entra numa única onda
      const gridTl = gsap.timeline({
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 84%",
          once: true,
        },
      });

      gridTl.fromTo(
        "[data-fleet-spec-lead]",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, ease: easeOut, clearProps: "transform" },
        0
      );

      gsap.utils.toArray<HTMLElement>("[data-fleet-stat]").forEach((cell, i) => {
        gridTl.fromTo(
          cell,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.28, ease: easeOut, clearProps: "transform" },
          0.04 + waveDelay(i)
        );
      });

      gridTl.fromTo(
        "[data-fleet-gallery]",
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.36, ease: easeOut, clearProps: "transform" },
        0.05
      );
    });

    return () => {
      mq.removeEventListener("change", onMqChange);
      mm.revert();
    };
  }, []);

  /** Desliza a trilha da galeria até `targetIndex` via GSAP e normaliza em `xPercent` */
  function slideTo(targetIndex: number, velocityPxPerMs = 0) {
    const track = trackRef.current;
    const stage = stageRef.current;
    activeIndexRef.current = targetIndex;
    setActiveImage(targetIndex);

    if (!track || !stage) return;

    if (reducedMotionRef.current) {
      gsap.killTweensOf(track);
      gsap.set(track, { x: 0, xPercent: -targetIndex * 100 });
      return;
    }

    const width = stage.clientWidth || 1;
    const currentOffset =
      track.getBoundingClientRect().left - stage.getBoundingClientRect().left;
    const targetOffset = -targetIndex * width;
    const distance = Math.abs(targetOffset - currentOffset);

    // Converte em pixel antes do tween caso esteja em xPercent
    gsap.killTweensOf(track);
    gsap.set(track, { x: currentOffset, xPercent: 0 });

    // Duração proporcional à distância + velocidade do flick (190ms–340ms)
    const speedFactor = Math.min(0.08, Math.abs(velocityPxPerMs) * 0.04);
    const duration = Math.max(
      0.19,
      Math.min(0.34, 0.2 + (distance / width) * 0.14 - speedFactor)
    );

    gsap.to(track, {
      x: targetOffset,
      duration,
      ease: easeOut,
      overwrite: "auto",
      onComplete: () => {
        gsap.set(track, { x: 0, xPercent: -targetIndex * 100 });
      },
    });
  }

  function selectImage(index: number) {
    if (index === activeIndexRef.current) return;
    slideTo(index);
  }

  function moveImage(direction: -1 | 1) {
    const next = (activeIndexRef.current + direction + gallery.length) % gallery.length;
    slideTo(next);
  }

  // ── Pointer Gesture Tracking (1:1 durante arrasto, física GSAP no soltar) ──
  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    if (gestureRef.current.pointerId !== null) return; // proteção multi-toque

    const now = performance.now();
    gestureRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      prevX: e.clientX,
      prevTime: now,
      lastX: e.clientX,
      lastTime: now,
      startOffset: 0,
      stageWidth: stageRef.current?.clientWidth || 1,
      axis: null,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const g = gestureRef.current;
    if (e.pointerId !== g.pointerId || g.axis === "y") return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    if (g.axis === null) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        g.axis = "y";
        g.pointerId = null;
        return;
      }

      // Comprometido com swipe horizontal: lê posição ao vivo (suporta pegar animação no voo)
      g.axis = "x";
      g.stageWidth = stage.clientWidth || 1;
      const liveOffset =
        track.getBoundingClientRect().left - stage.getBoundingClientRect().left;
      gsap.killTweensOf(track);
      gsap.set(track, { x: liveOffset, xPercent: 0 });
      g.startOffset = liveOffset;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // fallback silencioso se navegador rejeitar capture
      }
    }

    const now = performance.now();
    if (now - g.lastTime > 12) {
      g.prevX = g.lastX;
      g.prevTime = g.lastTime;
      g.lastX = e.clientX;
      g.lastTime = now;
    }

    const rawX = g.startOffset + dx;
    const minX = -(gallery.length - 1) * g.stageWidth;
    const maxX = 0;

    // Resistência elástica (rubber-banding) nas bordas
    let displayX = rawX;
    if (rawX > maxX) {
      displayX = maxX + (rawX - maxX) * 0.22;
    } else if (rawX < minX) {
      displayX = minX + (rawX - minX) * 0.22;
    }

    track.style.transform = `translate3d(${displayX}px, 0, 0)`;
  }

  function handlePointerRelease(e: React.PointerEvent<HTMLDivElement>) {
    const g = gestureRef.current;
    if (e.pointerId !== g.pointerId) return;

    const wasHorizontal = g.axis === "x";
    const stage = stageRef.current;
    if (wasHorizontal && stage) {
      try {
        if (stage.hasPointerCapture(e.pointerId)) {
          stage.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
    }

    g.pointerId = null;
    g.axis = null;

    if (!wasHorizontal || !stage) return;

    const now = performance.now();
    const dt = Math.max(1, now - g.prevTime);
    const vx = (e.clientX - g.prevX) / dt; // px/ms
    const totalDx = e.clientX - g.startX;
    const threshold = Math.min(84, g.stageWidth * 0.2);

    let nextIndex = activeIndexRef.current;
    if (vx < -0.25 || totalDx < -threshold) {
      nextIndex = Math.min(gallery.length - 1, activeIndexRef.current + 1);
    } else if (vx > 0.25 || totalDx > threshold) {
      nextIndex = Math.max(0, activeIndexRef.current - 1);
    }

    slideTo(nextIndex, vx);
  }

  function handleStageKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      moveImage(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveImage(-1);
    }
  }

  return (
    <section
      id="frota"
      ref={sectionRef}
      aria-labelledby="fleet-title"
      className="border-t bg-[#0B0F17] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
      style={{ borderColor: "var(--border-base)" }}
    >
      <div className="mx-auto max-w-[1440px]">
        {/* ── Cabeçalho da seção ── */}
        <div className="mb-12 sm:mb-16">
          <p data-fleet-eyebrow className="eyebrow">
            01 / NOSSA FROTA
          </p>
          <h2
            id="fleet-title"
            data-fleet-title
            className="section-title mt-5 max-w-3xl"
          >
            Um caminhão.{" "}
            <span className="text-[#FCFC04]">Pronto para grandes operações.</span>
          </h2>
        </div>

        {/* ── Grade editorial dividida ── */}
        <div
          ref={gridRef}
          className="grid items-stretch gap-0 lg:grid-cols-[400px_1fr] xl:grid-cols-[440px_1fr]"
        >
          {/* PAINEL ESQUERDO — especificações e métricas interligadas às fotos */}
          <div
            className="flex flex-col border bg-[#10131A] p-8 sm:p-10 lg:p-12"
            style={{
              borderColor: "var(--border-mid)",
              boxShadow: "var(--surface-highlight), var(--surface-shadow)",
            }}
          >
            <div data-fleet-spec-lead>
              <p className="eyebrow-mono text-[#0048D6]">
                FROTA / VW-6.170 · ANO 2022
              </p>

              <p
                aria-hidden="true"
                className="tabular-nums mt-4 font-extrabold leading-none text-[#FCFC04]"
                style={
                  {
                    fontSize: "clamp(4.5rem,9vw,7rem)",
                    letterSpacing: "-0.09em",
                    fontOpticalSizing: "auto",
                  } as CSSProperties
                }
              >
                6.170
              </p>

              <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
                Volkswagen
              </h3>
              <p className="mt-3 text-sm leading-[1.75] text-slate-400">
                Ano 2022. Locação por contrato, sem motorista — solução confiável
                para indústrias e construtoras que precisam manter equipes e
                operações em movimento.
              </p>
            </div>

            {/* Matriz 2×2 de especificações — sincroniza com o ângulo da frota */}
            <div
              className="mt-8 grid grid-cols-2 gap-px border"
              style={{
                borderColor: "var(--border-mid)",
                background: "rgba(255,255,255,0.05)",
              }}
            >
              {stats.map(({ value, label, slideIndex }) => {
                const isLinked = activeImage === slideIndex;
                return (
                  <button
                    key={label}
                    type="button"
                    data-fleet-stat
                    onClick={() => selectImage(slideIndex)}
                    aria-label={`${label}: ${value} — visualizar foto relacionada`}
                    aria-pressed={isLinked}
                    className="stat-cell flex flex-col bg-[#10131A] p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FCFC04]"
                    style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}
                  >
                    <span
                      className="tabular-nums border-b-2 pb-2.5 text-2xl font-extrabold text-white transition-colors duration-200 sm:text-3xl"
                      style={{
                        borderColor: isLinked
                          ? "#FCFC04"
                          : "rgba(255, 255, 255, 0.14)",
                      }}
                    >
                      {value}
                    </span>
                    <span
                      className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.22em] transition-colors duration-200"
                      style={{
                        color: isLinked ? "rgb(203 213 225)" : "rgb(100 116 139)",
                      }}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* CTA */}
            <a
              href="#contato"
              className="btn-primary mt-8 inline-flex min-h-14 w-full items-center justify-between gap-4 bg-[#FCFC04] px-5 text-xs font-extrabold text-[#10131A]"
            >
              <span>Cotar Contrato VW 6.170</span>
              <ArrowUpRight size={17} className="btn-arrow-diag" aria-hidden="true" />
            </a>
            <p className="mt-3 text-center text-[10px] text-slate-500">
              Condições comerciais personalizadas para sua operação.
            </p>
          </div>

          {/* PAINEL DIREITO — galeria gestual 1:1 + miniaturas com indicador deslizante */}
          <div
            data-fleet-gallery
            className="flex flex-col border border-t-0 lg:border-l-0 lg:border-t"
            style={{ borderColor: "var(--border-mid)" }}
          >
            {/* Stage interativo — touch-action: pan-y permite scroll vertical e captura swipe horizontal */}
            <div
              ref={stageRef}
              tabIndex={0}
              role="region"
              aria-roledescription="carrossel"
              aria-label="Galeria de fotos do caminhão Volkswagen 6.170"
              onKeyDown={handleStageKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className="relative min-h-[320px] flex-1 select-none overflow-hidden bg-[#0B0F17] outline-none cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FCFC04] sm:min-h-[480px]"
              style={{ touchAction: "pan-y" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_45%,rgba(0,72,214,0.28),transparent_58%),linear-gradient(135deg,#1a2231,#0b0f17_70%)]"
              />

              {/* Trilha horizontal contínua (todas as imagens permanecem montadas) */}
              <div
                ref={trackRef}
                className="absolute inset-0 flex will-change-transform"
              >
                {gallery.map((image, idx) => (
                  <div
                    key={image.src}
                    className="relative h-full w-full shrink-0"
                  >
                    {!failedImages[idx] && (
                      <img
                        src={image.src}
                        alt={image.alt}
                        draggable={false}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [idx]: true }))
                        }
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10131A]/90 via-transparent to-[#10131A]/20" />

              {/* Chip de estado superior — re-anima suavemente a legenda */}
              <div
                key={`chip-${activeImage}`}
                className="caption-swap pointer-events-none absolute left-5 top-5 flex items-center gap-2 bg-[#10131A]/80 px-3 py-2 backdrop-blur-sm sm:left-7 sm:top-7"
                style={{ border: "1px solid var(--border-mid)" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#FCFC04]" />
                <span className="text-[9px] font-bold tracking-[0.2em] text-white">
                  {currentImage.label.toUpperCase()}
                </span>
              </div>

              {/* Contador discreto no topo direito (guia visual de swipe) */}
              <div
                className="pointer-events-none absolute right-5 top-5 bg-[#10131A]/80 px-2.5 py-1.5 backdrop-blur-sm sm:right-7 sm:top-7"
                style={{ border: "1px solid var(--border-base)" }}
              >
                <span className="tabular-nums font-mono text-[9px] font-bold tracking-[0.18em] text-slate-300">
                  0{activeImage + 1} / 0{gallery.length}
                </span>
              </div>

              {/* Overlay inferior — legenda técnica sincronizada + setas */}
              <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-end justify-between sm:bottom-7 sm:left-7 sm:right-7">
                <div key={`cap-${activeImage}`} className="caption-swap">
                  <p className="font-mono text-[9px] tracking-[0.25em] text-[#FCFC04]">
                    {currentImage.tag}
                  </p>
                  <p
                    className="mt-2 font-bold tracking-tight text-white"
                    style={
                      {
                        fontSize: "clamp(1.1rem,2.5vw,1.5rem)",
                        fontOpticalSizing: "auto",
                      } as CSSProperties
                    }
                  >
                    {currentImage.caption}
                  </p>
                </div>

                <div className="pointer-events-auto flex gap-2">
                  <button
                    type="button"
                    onClick={() => moveImage(-1)}
                    aria-label="Foto anterior"
                    className="btn-icon-outline flex h-11 w-11 items-center justify-center border border-white/25 bg-[#10131A]/75 text-white"
                  >
                    <ArrowLeft size={17} className="btn-arrow-left" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(1)}
                    aria-label="Próxima foto"
                    className="btn-icon-outline flex h-11 w-11 items-center justify-center border border-white/25 bg-[#10131A]/75 text-white"
                  >
                    <ArrowRight size={17} className="btn-arrow-right" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Faixa de miniaturas + indicador deslizante */}
            <div
              aria-label="Selecionar foto da frota"
              className="flex items-center gap-1 bg-[#161B26] p-2 sm:p-3"
              style={{ borderTop: "1px solid var(--border-base)" }}
            >
              <div className="relative grid flex-[2] grid-cols-2 gap-1 sm:flex-initial sm:w-[68%]">
                {/* Barra indicadora deslizante sob o botão ativo */}
                <span
                  aria-hidden="true"
                  className="gallery-indicator pointer-events-none absolute -bottom-2 left-0 z-10 h-[2px] w-1/2 bg-[#FCFC04] sm:-bottom-3"
                  style={{
                    transform: `translate3d(${activeImage * 100}%, 0, 0)`,
                  }}
                />
                {gallery.map((image, index) => (
                  <button
                    key={image.src}
                    type="button"
                    onClick={() => selectImage(index)}
                    aria-label={`Exibir foto: ${image.label}`}
                    aria-pressed={activeImage === index}
                    className="gallery-thumb group relative h-[80px] overflow-hidden border sm:h-[90px]"
                    style={{
                      borderColor:
                        activeImage === index ? "#FCFC04" : "var(--border-base)",
                    }}
                  >
                    <img
                      src={image.src}
                      alt=""
                      aria-hidden="true"
                      className={`gallery-thumb-img h-full w-full object-cover ${
                        activeImage === index ? "opacity-100" : "opacity-65"
                      }`}
                    />
                    <span className="absolute inset-0 bg-[#10131A]/20" />
                    <span className="tabular-nums absolute bottom-2 left-2 font-mono text-[9px] font-bold tracking-wider text-white">
                      0{index + 1}
                    </span>
                  </button>
                ))}
              </div>
              <div className="hidden flex-1 items-center justify-end pr-3 font-mono text-[9px] font-bold tracking-[0.22em] text-slate-500 sm:flex">
                GALERIA DE FROTA
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
