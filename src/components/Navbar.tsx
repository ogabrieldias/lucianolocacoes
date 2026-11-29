"use client";

import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";

const links = [
  { label: "Frota", href: "#frota" },
  { label: "Diferenciais", href: "#diferenciais" },
  { label: "Atendimento Nacional", href: "#nacional" },
  { label: "Solicitar Contrato", href: "#contato" },
];

const WHATSAPP = "https://wa.me/5524988148421";
const PHONE_DISPLAY = "(24) 98814-8421";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  // Fecha menu mobile com Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#10131A]/85 backdrop-blur-xl">
      <nav
        aria-label="Navegação principal"
        className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        {/* Logo */}
        <a
          href="#inicio"
          className="logo-link flex items-center gap-3"
          aria-label="Luciano Locações — início"
        >
          <span className="relative flex h-11 w-14 items-center justify-center overflow-hidden border border-white/10 bg-[#161B26]">
            <img
              src="/logo/logo.png"
              alt=""
              className="logo-img h-full w-full object-cover object-[34%_center]"
            />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-extrabold tracking-[0.04em] text-white">
              LUCIANO
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.25em] text-slate-400">
              LOCAÇÕES
            </span>
          </span>
        </a>

        {/* Links desktop */}
        <div className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link text-[12px] font-medium text-slate-300"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Ações desktop */}
        <div className="hidden items-center gap-5 sm:flex">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-[11px] font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            <Phone size={13} className="text-[#FCFC04]" aria-hidden="true" />
            <span className="tabular-nums">{PHONE_DISPLAY}</span>
          </a>
          <a
            href="#contato"
            className="btn-primary inline-flex h-10 items-center gap-2 bg-[#FCFC04] px-4 text-[11px] font-extrabold text-[#10131A]"
          >
            <span>Solicitar Proposta</span>
            <ArrowUpRight size={14} className="btn-arrow-diag" aria-hidden="true" />
          </a>
        </div>

        {/* Botão Menu mobile — icon swap + press feedback */}
        <button
          type="button"
          className="btn-icon-outline flex h-11 w-11 items-center justify-center border border-transparent text-white lg:hidden"
          aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="t-icon-swap" data-state={isOpen ? "b" : "a"}>
            <span className="t-icon" data-icon="a">
              <Menu size={21} aria-hidden="true" />
            </span>
            <span className="t-icon" data-icon="b">
              <X size={21} aria-hidden="true" />
            </span>
          </span>
        </button>
      </nav>

      {/* Menu mobile — montado e interruptível (abre 220ms, fecha 160ms) */}
      <div
        id="mobile-nav-drawer"
        data-open={isOpen}
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
        className="mobile-drawer absolute inset-x-0 top-full border-t border-white/10 bg-[#10131A] px-5 pb-6 pt-5 shadow-2xl lg:hidden"
      >
        <a
          href={WHATSAPP}
          target="_blank"
          rel="noreferrer"
          onClick={() => setIsOpen(false)}
          className="press-subtle mb-5 flex items-center gap-3 border border-white/10 bg-[#161B26] px-4 py-3 transition-colors duration-150"
        >
          <Phone size={15} className="shrink-0 text-[#FCFC04]" aria-hidden="true" />
          <span className="flex flex-col">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Telefone / WhatsApp
            </span>
            <span className="tabular-nums mt-0.5 text-sm font-bold text-white">
              {PHONE_DISPLAY}
            </span>
          </span>
        </a>

        <div className="flex flex-col gap-1">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="py-2.5 text-sm font-medium text-slate-200 transition-colors duration-150 hover:text-white active:text-[#FCFC04]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <a
          href="#contato"
          onClick={() => setIsOpen(false)}
          className="btn-primary mt-5 inline-flex h-12 w-full items-center justify-center gap-2 bg-[#FCFC04] font-extrabold text-[#10131A]"
        >
          <span>Solicitar Proposta</span>
          <ArrowUpRight size={15} className="btn-arrow-diag" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
