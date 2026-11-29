"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Building2, MessageCircle, Truck, Users } from "lucide-react";
import { type CSSProperties, useEffect, useRef } from "react";
import { easeOut, waveDelay } from "@/lib/motion";

const values = [
  {
    icon: Truck,
    number: "01",
    title: "Frota Padronizada e Nova",
    description:
      "Veículos Volkswagen 6.170 ano 2022 com rigoroso padrão de conservação.",
  },
  {
    icon: Building2,
    number: "02",
    title: "Foco em Contratos Corporativos",
    description:
      "Previsibilidade financeira e disponibilidade dedicada para obras e plantas industriais.",
  },
  {
    icon: Users,
    number: "03",
    title: "Operação Sem Motorista",
    description:
      "Liberdade total para sua equipe, conduzida por profissionais próprios da sua empresa.",
  },
  {
    icon: MessageCircle,
    number: "04",
    title: "Atendimento Direto e Transparente",
    description:
      "Relacionamento próximo, sem burocracia desnecessária, das 06:00 às 18:00.",
  },
];

export { CorporateValueSection };

function CorporateValueSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(sectionRef);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Cabeçalho
      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });
      headerTl
        .fromTo(
          "[data-val-eyebrow]",
          { opacity: 0 },
          { opacity: 1, duration: 0.24, ease: easeOut },
          0
        )
        .fromTo(
          "[data-val-title]",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.34, ease: easeOut, clearProps: "transform" },
          0
        )
        .fromTo(
          "[data-val-subtitle]",
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.3, ease: easeOut, clearProps: "transform" },
          0.055
        );

      // Linhas editoriais: contêiner estático, itens em onda não-uniforme (55ms -> 40ms -> 30ms)
      const rows = gsap.utils.toArray<HTMLElement>("[data-val-row]");
      const rowsTl = gsap.timeline({
        scrollTrigger: {
          trigger: listRef.current,
          start: "top 86%",
          once: true,
        },
      });
      rows.forEach((row, i) => {
        rowsTl.fromTo(
          row,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.32, ease: easeOut, clearProps: "transform" },
          waveDelay(i)
        );
      });

      // Barra CTA inferior
      gsap.fromTo(
        ctaRef.current,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          ease: easeOut,
          clearProps: "transform",
          scrollTrigger: {
            trigger: ctaRef.current,
            start: "top 90%",
            once: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="diferenciais"
      ref={sectionRef}
      aria-labelledby="corporate-value-title"
      className="border-t bg-[#161B26] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
      style={{
        borderColor: "var(--border-base)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
      }}
    >
      <div className="mx-auto max-w-[1440px]">
        {/* ── Cabeçalho da seção ── */}
        <div className="mb-12 max-w-3xl sm:mb-16">
          <p data-val-eyebrow className="eyebrow">
            02 / PARCERIA CORPORATIVA
          </p>
          <h2
            id="corporate-value-title"
            data-val-title
            className="section-title mt-5 leading-[0.95]"
          >
            Seriedade para manter{" "}
            <span className="text-[#FCFC04]">sua operação em movimento.</span>
          </h2>
          <p
            data-val-subtitle
            className="mt-7 max-w-2xl text-base leading-[1.75] text-slate-300"
          >
            Parceria direta e transparente para indústrias e empresas de
            construção. Locação por contrato, sem motorista, com atendimento
            nacional a partir de Três Rios&nbsp;- RJ.
          </p>
        </div>

        {/* ── Linhas numeradas editoriais ── */}
        <ol
          ref={listRef}
          className="border-t"
          style={{ borderColor: "var(--border-base)" }}
        >
          {values.map(({ icon: Icon, number, title, description }) => (
            <li
              key={title}
              data-val-row
              className="value-row grid grid-cols-[auto_1fr] items-start gap-6 border-b py-7 sm:grid-cols-[auto_1fr_auto] sm:gap-10 sm:py-9 lg:py-10"
              style={{ borderColor: "var(--border-base)" }}
            >
              <span
                aria-hidden="true"
                className="value-num tabular-nums w-16 font-extrabold leading-none text-[#FCFC04] sm:w-20 lg:w-28"
                style={
                  {
                    fontSize: "clamp(2.5rem,5vw,4rem)",
                    letterSpacing: "-0.07em",
                    fontOpticalSizing: "auto",
                  } as CSSProperties
                }
              >
                {number}
              </span>

              <div className="min-w-0 pt-1 sm:pt-2">
                <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl lg:text-2xl">
                  {title}
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-[1.75] text-slate-400 sm:text-base">
                  {description}
                </p>
              </div>

              <Icon
                size={20}
                strokeWidth={1.5}
                className="value-icon hidden shrink-0 text-[#0048D6] opacity-60 sm:mt-2 sm:block"
                aria-hidden="true"
              />
            </li>
          ))}
        </ol>

        {/* ── Barra CTA ── */}
        <div
          ref={ctaRef}
          className="mt-10 flex flex-col gap-5 border bg-[#10131A] p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-8"
          style={{
            borderColor: "var(--border-accent)",
            boxShadow: "inset 0 1px 0 rgba(252,252,4,0.05), var(--surface-shadow)",
          }}
        >
          <div>
            <p className="eyebrow-mono text-[#FCFC04]">COMPROMISSO CORPORATIVO</p>
            <p className="mt-2 text-lg font-extrabold tracking-tight text-white sm:text-xl">
              Compromisso claro. Relação de longo prazo.
            </p>
          </div>
          <a
            href="#contato"
            className="btn-primary inline-flex min-h-12 shrink-0 items-center justify-center gap-2 bg-[#FCFC04] px-6 text-xs font-extrabold text-[#10131A]"
          >
            <span>Solicitar proposta corporativa</span>
            <ArrowUpRight size={15} className="btn-arrow-diag" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
