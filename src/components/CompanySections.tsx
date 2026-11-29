"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { type CSSProperties, useEffect, useRef } from "react";
import { easeOut } from "@/lib/motion";

export function CompanySections() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(sectionRef);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 88%",
          once: true,
        },
      });
      tl.fromTo(
        "[data-nat-lead]",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, ease: easeOut, clearProps: "transform" },
        0
      ).fromTo(
        "[data-nat-cta]",
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.3, ease: easeOut, clearProps: "transform" },
        0.065
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="nacional"
      ref={sectionRef}
      aria-label="Cobertura Nacional"
      className="bg-[#161B26] px-5 py-14 sm:px-8 lg:px-12"
      style={{
        borderTop: "1px solid var(--border-blue)",
        borderBottom: "1px solid var(--border-blue)",
        boxShadow:
          "inset 0 1px 0 rgba(0,72,214,0.18), inset 0 -1px 0 rgba(0,72,214,0.08)",
      }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div data-nat-lead>
          <p className="eyebrow-mono text-[#FCFC04]">COBERTURA INTEGRAL</p>
          <h2
            className="mt-3 font-extrabold tracking-tight text-white"
            style={
              {
                fontSize: "clamp(1.5rem,3vw,2.25rem)",
                fontOpticalSizing: "auto",
              } as CSSProperties
            }
          >
            Sua operação não tem fronteiras.{" "}
            <span className="text-[#FCFC04]">A nossa também não.</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-[1.75] text-slate-400">
            Atendimento corporativo e mobilização de frota para indústrias e
            construtoras em todo o território nacional.
          </p>
        </div>

        <a
          data-nat-cta
          href="https://wa.me/5524988148421"
          target="_blank"
          rel="noreferrer"
          className="btn-primary inline-flex min-h-12 shrink-0 items-center justify-center gap-2 bg-[#FCFC04] px-6 text-xs font-extrabold text-[#10131A] sm:w-auto"
        >
          <span>Fale com um especialista</span>
          <ArrowUpRight size={15} className="btn-arrow-diag" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
