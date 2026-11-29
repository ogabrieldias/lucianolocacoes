"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  ChevronDown,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { easeOut } from "@/lib/motion";

const phoneNumber = "5524988148421";
const emailAddress = "lucianolocacoes@gmail.com";

const baseInputClass =
  "field-input mt-2 min-h-12 w-full border bg-[#10131A] px-4 text-sm text-white outline-none placeholder:text-slate-500";

const fieldOrder = [
  "name",
  "company",
  "segment",
  "phone",
  "location",
  "vehicles",
  "term",
] as const;

type FieldName = (typeof fieldOrder)[number];

export function ProposalSection() {
  const [submitted, setSubmitted] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  // Key apenas para replay limpo da entrada ao retornar ao formulário
  const [formCycle, setFormCycle] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fieldWrapRefs = useRef<Partial<Record<FieldName, HTMLDivElement | null>>>({});
  const shakeTimersRef = useRef<number[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(sectionRef);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });
      headerTl
        .fromTo(
          "[data-prop-eyebrow]",
          { opacity: 0 },
          { opacity: 1, duration: 0.24, ease: easeOut },
          0
        )
        .fromTo(
          "[data-prop-title]",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.34, ease: easeOut, clearProps: "transform" },
          0
        );

      const panelsTl = gsap.timeline({
        scrollTrigger: {
          trigger: panelsRef.current,
          start: "top 85%",
          once: true,
        },
      });
      panelsTl
        .fromTo(
          "[data-prop-left]",
          { opacity: 0, y: 10, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            ease: easeOut,
            clearProps: "transform",
          },
          0
        )
        .fromTo(
          "[data-prop-right]",
          { opacity: 0, y: 10, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            ease: easeOut,
            clearProps: "transform",
          },
          0.06
        );
    });

    return () => {
      mm.revert();
      shakeTimersRef.current.forEach((id) => window.clearTimeout(id));
      shakeTimersRef.current = [];
    };
  }, []);

  function clearFieldError(name: FieldName) {
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function triggerShake(invalidFields: FieldName[]) {
    shakeTimersRef.current.forEach((id) => window.clearTimeout(id));
    shakeTimersRef.current = [];

    invalidFields.forEach((field) => {
      const wrap = fieldWrapRefs.current[field];
      if (!wrap) return;
      wrap.classList.remove("is-shaking");
      void wrap.offsetWidth; // força reflow para reiniciar em submissões seguidas
      wrap.classList.add("is-shaking");
      const timer = window.setTimeout(() => {
        wrap.classList.remove("is-shaking");
      }, 300);
      shakeTimersRef.current.push(timer);
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const newErrors: Partial<Record<FieldName, string>> = {};
    const name = (formData.get("name") as string)?.trim();
    const company = (formData.get("company") as string)?.trim();
    const segment = formData.get("segment") as string;
    const phone = (formData.get("phone") as string)?.trim();
    const location = (formData.get("location") as string)?.trim();
    const vehicles = formData.get("vehicles") as string;
    const term = formData.get("term") as string;

    if (!name) newErrors.name = "Informe o nome do responsável.";
    if (!company) newErrors.company = "Informe o nome da empresa.";
    if (!segment) newErrors.segment = "Selecione o perfil da empresa.";
    if (!phone) newErrors.phone = "Informe o telefone para contato.";
    if (!location) newErrors.location = "Informe a cidade/UF da operação.";
    if (!vehicles || Number(vehicles) < 1) {
      newErrors.vehicles = "Informe a quantidade de veículos.";
    }
    if (!term) newErrors.term = "Selecione o prazo previsto do contrato.";

    const invalidList = fieldOrder.filter((f) => Boolean(newErrors[f]));
    if (invalidList.length > 0) {
      setErrors(newErrors);
      triggerShake(invalidList);
      const firstEl = form.querySelector<HTMLElement>(`[name="${invalidList[0]}"]`);
      firstEl?.focus();
      return;
    }

    setErrors({});

    const details = [
      "Olá, gostaria de solicitar uma proposta corporativa da Luciano Locações.",
      "",
      `Responsável: ${name}`,
      `Empresa: ${company}`,
      `Perfil: ${segment}`,
      `Telefone / WhatsApp: ${phone}`,
      `Cidade/UF da operação: ${location}`,
      `Quantidade estimada de veículos: ${vehicles}`,
      `Prazo do contrato: ${term}`,
    ].join("\n");

    setWhatsAppUrl(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(details)}`);
    setSubmitted(true);
  }

  function resetForm() {
    setSubmitted(false);
    setWhatsAppUrl("");
    setErrors({});
    setFormCycle((c) => c + 1);
  }

  const bindWrap = (name: FieldName) => (el: HTMLDivElement | null) => {
    fieldWrapRefs.current[name] = el;
  };

  return (
    <section
      id="contato"
      ref={sectionRef}
      aria-labelledby="proposal-title"
      className="border-t bg-[#10131A] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
      style={{ borderColor: "var(--border-base)" }}
    >
      <div className="mx-auto max-w-[1440px]">
        {/* ── Cabeçalho da seção ── */}
        <div className="mb-10 sm:mb-14">
          <p data-prop-eyebrow className="eyebrow">
            03 / FALE COM NOSSA EQUIPE
          </p>
          <h2
            id="proposal-title"
            data-prop-title
            className="section-title mt-5 max-w-3xl"
          >
            Uma proposta alinhada à{" "}
            <span className="text-[#FCFC04]">sua operação.</span>
          </h2>
        </div>

        {/* ── Grade de dois painéis ── */}
        <div ref={panelsRef} className="grid gap-0 lg:grid-cols-[1fr_1.5fr]">
          {/* PAINEL ESQUERDO — azul corporativo */}
          <div
            data-prop-left
            className="relative flex flex-col overflow-hidden bg-[#0048D6] p-8 sm:p-10 lg:p-12"
            style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18)" }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at 30% 0%, rgba(255,255,255,0.10), transparent 60%)",
              }}
            />

            <p className="eyebrow-mono text-white/60">CANAIS DIRETOS</p>
            <h3
              className="mt-5 font-extrabold leading-[1.1] tracking-tight text-white"
              style={
                {
                  fontSize: "clamp(1.6rem,3vw,2.4rem)",
                  fontOpticalSizing: "auto",
                } as CSSProperties
              }
            >
              Fale diretamente com quem decide.
            </h3>
            <p className="mt-4 text-sm leading-[1.75] text-white/75">
              Fale com a nossa equipe comercial para estruturar o contrato ideal
              para sua empresa ou obra.
            </p>

            {/* Canais diretos — micro-interação 100% GPU via CSS */}
            <div
              className="mt-8"
              style={{ borderTop: "1px solid rgba(255,255,255,0.20)" }}
            >
              <a
                href={`https://wa.me/${phoneNumber}`}
                target="_blank"
                rel="noreferrer"
                className="contact-channel group flex items-center gap-4 px-2 py-5 sm:gap-5"
              >
                <span className="contact-channel-body flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
                  <span className="flex size-11 shrink-0 items-center justify-center bg-white/15 text-white">
                    <MessageCircle size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">
                      Telefone / WhatsApp
                    </span>
                    <span className="tabular-nums mt-1 block text-sm font-bold text-white">
                      (24) 98814-8421
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  size={16}
                  className="btn-arrow-diag text-white/70"
                  aria-hidden="true"
                />
              </a>

              <a
                href={`mailto:${emailAddress}`}
                className="contact-channel group flex items-center gap-4 px-2 py-5 sm:gap-5"
                style={{ borderTop: "1px solid rgba(255,255,255,0.20)" }}
              >
                <span className="contact-channel-body flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
                  <span
                    className="flex size-11 shrink-0 items-center justify-center text-white"
                    style={{ border: "1px solid rgba(255,255,255,0.30)" }}
                  >
                    <Mail size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">
                      E-mail comercial
                    </span>
                    <span className="mt-1 block break-all text-sm font-semibold text-white">
                      {emailAddress}
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  size={16}
                  className="btn-arrow-diag text-white/60"
                  aria-hidden="true"
                />
              </a>
            </div>

            {/* Horário e base */}
            <div
              className="grid grid-cols-2 gap-0"
              style={{
                borderTop: "1px solid rgba(255,255,255,0.20)",
                borderBottom: "1px solid rgba(255,255,255,0.20)",
              }}
            >
              <div className="flex items-center gap-3 py-4 pr-4">
                <Clock3 size={17} className="shrink-0 text-white/70" aria-hidden="true" />
                <span>
                  <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-white/50">
                    Atendimento
                  </span>
                  <span className="tabular-nums mt-1 block text-xs font-semibold text-white">
                    06:00 às 18:00
                  </span>
                </span>
              </div>
              <div
                className="flex items-center gap-3 py-4 pl-4"
                style={{ borderLeft: "1px solid rgba(255,255,255,0.20)" }}
              >
                <MapPin size={17} className="shrink-0 text-white/70" aria-hidden="true" />
                <span>
                  <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-white/50">
                    Base e cobertura
                  </span>
                  <span className="mt-1 block text-xs font-semibold leading-5 text-white">
                    Três Rios - RJ · Brasil
                  </span>
                </span>
              </div>
            </div>

            <p className="mt-auto pt-10 font-mono text-[9px] tracking-[0.22em] text-white/40">
              PARCERIA DIRETA · ATENDIMENTO NACIONAL
            </p>
          </div>

          {/* PAINEL DIREITO — formulário escuro */}
          <div
            data-prop-right
            id="formulario-proposta"
            className="border border-t-0 bg-[#161B26] p-8 sm:p-10 lg:border-l-0 lg:border-t lg:p-12"
            style={{
              borderColor: "var(--border-mid)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
          >
            {submitted ? (
              /* Estado de confirmação — ícone desenhado por SVG + entrada coesa */
              <div
                key="proposal-success"
                className="panel-swap-enter flex min-h-full flex-col justify-center"
                role="status"
                aria-live="polite"
              >
                <span className="t-success-badge flex h-14 w-14 items-center justify-center border border-[#FCFC04]/40 bg-[#FCFC04]/10 text-[#FCFC04]">
                  <svg
                    viewBox="0 0 28 28"
                    fill="none"
                    className="h-7 w-7 overflow-visible"
                    aria-hidden="true"
                  >
                    <circle
                      cx="14"
                      cy="14"
                      r="10"
                      pathLength="64"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      className="t-success-circle"
                    />
                    <path
                      d="M9.5 14.3L12.7 17.5L18.8 11.2"
                      pathLength="24"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="t-success-tick"
                    />
                  </svg>
                </span>

                <p className="eyebrow-mono confirm-stagger-1 mt-7 text-[#FCFC04]">
                  SOLICITAÇÃO PREPARADA
                </p>
                <h3 className="confirm-stagger-2 mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Sua proposta está pronta para envio.
                </h3>
                <div className="confirm-stagger-3">
                  <p className="mt-4 max-w-lg text-sm leading-[1.75] text-slate-400">
                    Os dados foram estruturados na mensagem. Clique abaixo para
                    prosseguir com o envio direto no WhatsApp da nossa equipe.
                  </p>
                  <div className="mt-7 flex flex-col items-start gap-5">
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary inline-flex min-h-14 w-full items-center justify-between gap-4 bg-[#FCFC04] px-5 text-sm font-extrabold text-[#10131A] sm:max-w-sm sm:px-6"
                    >
                      <span>Continuar no WhatsApp</span>
                      <ArrowUpRight size={18} className="btn-arrow-diag" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="press-subtle w-fit text-xs font-semibold text-slate-400 underline decoration-white/20 underline-offset-4 hover:text-white"
                    >
                      Voltar e alterar dados
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                key={`form-${formCycle}`}
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                className={`flex flex-col gap-5 ${formCycle > 0 ? "panel-swap-enter" : ""}`}
              >
                <div className="mb-4">
                  <p className="eyebrow-mono text-[#FCFC04]">FORMULÁRIO DE CONTRATO</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Conte um pouco sobre a operação que sua empresa precisa atender.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="group flex flex-col">
                    <label
                      htmlFor="prop-name"
                      className="text-xs font-semibold text-slate-300 transition-colors duration-150 group-focus-within:text-white"
                    >
                      Nome do Responsável <span className="text-[#FCFC04]">*</span>
                    </label>
                    <div ref={bindWrap("name")}>
                      <input
                        id="prop-name"
                        className={`${baseInputClass} ${errors.name ? "is-error" : "border-white/20"}`}
                        name="name"
                        autoComplete="name"
                        placeholder="Seu nome completo"
                        maxLength={100}
                        aria-invalid={Boolean(errors.name)}
                        onChange={() => clearFieldError("name")}
                      />
                    </div>
                    {errors.name && (
                      <span className="error-msg-enter mt-1.5 block text-[11px] font-medium text-red-400">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className="group flex flex-col">
                    <label
                      htmlFor="prop-company"
                      className="text-xs font-semibold text-slate-300 transition-colors duration-150 group-focus-within:text-white"
                    >
                      Empresa <span className="text-[#FCFC04]">*</span>
                    </label>
                    <div ref={bindWrap("company")}>
                      <input
                        id="prop-company"
                        className={`${baseInputClass} ${errors.company ? "is-error" : "border-white/20"}`}
                        name="company"
                        autoComplete="organization"
                        placeholder="Nome da empresa"
                        maxLength={120}
                        aria-invalid={Boolean(errors.company)}
                        onChange={() => clearFieldError("company")}
                      />
                    </div>
                    {errors.company && (
                      <span className="error-msg-enter mt-1.5 block text-[11px] font-medium text-red-400">
                        {errors.company}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="group flex flex-col">
                    <label
                      htmlFor="prop-segment"
                      className="text-xs font-semibold text-slate-300 transition-colors duration-150 group-focus-within:text-white"
                    >
                      Perfil da empresa <span className="text-[#FCFC04]">*</span>
                    </label>
                    <div ref={bindWrap("segment")} className="relative">
                      <select
                        id="prop-segment"
                        className={`${baseInputClass} cursor-pointer appearance-none pr-10 ${errors.segment ? "is-error" : "border-white/20"}`}
                        name="segment"
                        defaultValue=""
                        aria-invalid={Boolean(errors.segment)}
                        onChange={() => clearFieldError("segment")}
                      >
                        <option value="" disabled>
                          Selecione uma opção
                        </option>
                        <option value="Indústria">Indústria</option>
                        <option value="Construtora">Construtora</option>
                        <option value="Outro">Outro segmento</option>
                      </select>
                      <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-4 top-[58%] -translate-y-1/2 text-slate-400 transition-colors duration-150 group-focus-within:text-[#FCFC04]"
                        aria-hidden="true"
                      />
                    </div>
                    {errors.segment && (
                      <span className="error-msg-enter mt-1.5 block text-[11px] font-medium text-red-400">
                        {errors.segment}
                      </span>
                    )}
                  </div>

                  <div className="group flex flex-col">
                    <label
                      htmlFor="prop-phone"
                      className="text-xs font-semibold text-slate-300 transition-colors duration-150 group-focus-within:text-white"
                    >
                      Telefone / WhatsApp <span className="text-[#FCFC04]">*</span>
                    </label>
                    <div ref={bindWrap("phone")}>
                      <input
                        id="prop-phone"
                        className={`${baseInputClass} tabular-nums ${errors.phone ? "is-error" : "border-white/20"}`}
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="(00) 00000-0000"
                        maxLength={30}
                        aria-invalid={Boolean(errors.phone)}
                        onChange={() => clearFieldError("phone")}
                      />
                    </div>
                    {errors.phone && (
                      <span className="error-msg-enter mt-1.5 block text-[11px] font-medium text-red-400">
                        {errors.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="group flex flex-col">
                    <label
                      htmlFor="prop-location"
                      className="text-xs font-semibold text-slate-300 transition-colors duration-150 group-focus-within:text-white"
                    >
                      Cidade/UF da Operação <span className="text-[#FCFC04]">*</span>
                    </label>
                    <div ref={bindWrap("location")}>
                      <input
                        id="prop-location"
                        className={`${baseInputClass} ${errors.location ? "is-error" : "border-white/20"}`}
                        name="location"
                        autoComplete="address-level2"
                        placeholder="Ex.: Três Rios/RJ"
                        maxLength={100}
                        aria-invalid={Boolean(errors.location)}
                        onChange={() => clearFieldError("location")}
                      />
                    </div>
                    {errors.location && (
                      <span className="error-msg-enter mt-1.5 block text-[11px] font-medium text-red-400">
                        {errors.location}
                      </span>
                    )}
                  </div>

                  <div className="group flex flex-col">
                    <label
                      htmlFor="prop-vehicles"
                      className="text-xs font-semibold text-slate-300 transition-colors duration-150 group-focus-within:text-white"
                    >
                      Quantidade estimada de veículos{" "}
                      <span className="text-[#FCFC04]">*</span>
                    </label>
                    <div ref={bindWrap("vehicles")}>
                      <input
                        id="prop-vehicles"
                        className={`${baseInputClass} tabular-nums ${errors.vehicles ? "is-error" : "border-white/20"}`}
                        name="vehicles"
                        type="number"
                        min="1"
                        max="999"
                        step="1"
                        placeholder="Ex.: 2"
                        aria-invalid={Boolean(errors.vehicles)}
                        onChange={() => clearFieldError("vehicles")}
                      />
                    </div>
                    {errors.vehicles && (
                      <span className="error-msg-enter mt-1.5 block text-[11px] font-medium text-red-400">
                        {errors.vehicles}
                      </span>
                    )}
                  </div>
                </div>

                <div className="group flex flex-col">
                  <label
                    htmlFor="prop-term"
                    className="text-xs font-semibold text-slate-300 transition-colors duration-150 group-focus-within:text-white"
                  >
                    Prazo do contrato <span className="text-[#FCFC04]">*</span>
                  </label>
                  <div ref={bindWrap("term")} className="relative">
                    <select
                      id="prop-term"
                      className={`${baseInputClass} cursor-pointer appearance-none pr-10 ${errors.term ? "is-error" : "border-white/20"}`}
                      name="term"
                      defaultValue=""
                      aria-invalid={Boolean(errors.term)}
                      onChange={() => clearFieldError("term")}
                    >
                      <option value="" disabled>
                        Selecione uma opção
                      </option>
                      <option value="Até 3 meses">Até 3 meses</option>
                      <option value="De 3 a 6 meses">De 3 a 6 meses</option>
                      <option value="De 6 a 12 meses">De 6 a 12 meses</option>
                      <option value="Mais de 12 meses">Mais de 12 meses</option>
                      <option value="A definir">A definir</option>
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-4 top-[58%] -translate-y-1/2 text-slate-400 transition-colors duration-150 group-focus-within:text-[#FCFC04]"
                      aria-hidden="true"
                    />
                  </div>
                  {errors.term && (
                    <span className="error-msg-enter mt-1.5 block text-[11px] font-medium text-red-400">
                      {errors.term}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn-primary mt-3 inline-flex min-h-14 w-full items-center justify-between gap-4 bg-[#FCFC04] px-5 text-sm font-extrabold text-[#10131A] sm:px-6"
                >
                  <span>Montar proposta no WhatsApp</span>
                  <ArrowUpRight size={18} className="btn-arrow-diag" aria-hidden="true" />
                </button>
                <p className="text-center text-[10px] leading-5 text-slate-500">
                  Seus dados serão organizados em uma mensagem pré-formatada
                  para você revisar antes do envio.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
