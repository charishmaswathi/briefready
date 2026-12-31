import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { TransformationVisual } from './landing/TransformationVisual.tsx';
import {
  DifferentiatorsSection,
  ProductPreviewSection,
  WorkflowSection,
} from './landing/LandingSections.tsx';

interface LandingPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLaunchWorkspace: (initialView?: 'overview' | 'new') => void;
}

const NAV_LINKS = [
  { href: '#product', label: 'Product' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#preview', label: 'Preview' },
];

export function LandingPage({
  theme,
  onToggleTheme,
  onLaunchWorkspace,
}: LandingPageProps) {
  const isDark = theme === 'dark';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-ivory dark:bg-charcoal text-navy dark:text-ivory overflow-x-clip">
      {/* Sticky Midnight Navy Navigation Bar — Accessible & overflow-safe across all widths */}
      <header className="sticky top-0 z-30 border-b border-ivory/10 bg-navy/95 backdrop-blur-md text-ivory">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="BRIEFREADY home"
            className="font-display text-[17px] sm:text-[19px] font-semibold tracking-[-0.02em] text-ivory whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
          >
            BRIEFREADY
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-[13px] lg:text-sm font-medium text-ivory/75 min-w-0"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-ivory hover:underline underline-offset-8 decoration-lime-accent decoration-2 transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-ivory/15 bg-ivory/[0.06] text-ivory/85 hover:text-ivory hover:bg-ivory/[0.12] transition-colors shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onLaunchWorkspace('overview')}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold bg-lime-accent text-navy hover:opacity-90 transition-opacity rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">Open Workspace</span>
              <span className="sm:hidden">Workspace</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-ivory/15 bg-ivory/[0.06] text-ivory/90 hover:bg-ivory/[0.12] transition-colors shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Clean mobile dropdown menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-ivory/10 bg-navy px-4 py-3 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-ivory/85 hover:text-ivory hover:bg-ivory/[0.06] rounded-md transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onLaunchWorkspace('overview');
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-lime-accent text-navy rounded-md cursor-pointer"
            >
              <span>Enter BriefReady Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </nav>
        )}
      </header>

      <main className="overflow-x-clip">
        {/* IMMERSIVE FULL-SCREEN MIDNIGHT NAVY HERO */}
        <section
          id="product"
          className="relative bg-navy text-ivory studio-grid-dark min-h-[calc(100vh-4rem)] flex flex-col justify-center border-b border-ivory/10 overflow-x-clip"
        >
          <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
            {/* Editorial Hero Copy Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-end mb-10 sm:mb-12">
              <div className="lg:col-span-7 min-w-0">
                <p className="text-[11px] sm:text-xs font-mono tracking-[0.1em] sm:tracking-[0.12em] text-ivory/65 mb-4 sm:mb-5">
                  <span className="text-lime-accent font-medium">BRIEFREADY</span>
                  <span className="mx-2 text-ivory/35">/</span>
                  <span>THE CLARITY STUDIO</span>
                </p>

                <h1 className="font-display text-[clamp(2.35rem,5.2vw,4.95rem)] font-medium leading-[1.03] tracking-[-0.03em] text-ivory">
                  Before you build,
                  <br />
                  <em className="italic font-normal text-ivory">get </em>
                  <em className="italic font-normal underline decoration-lime-accent decoration-[3px] sm:decoration-[4px] underline-offset-[6px] sm:underline-offset-[9px]">
                    clear.
                  </em>
                </h1>
              </div>

              <div className="lg:col-span-5 lg:pb-1.5 min-w-0">
                <p className="text-[15px] sm:text-[16.5px] leading-[1.65] text-ivory/78 max-w-lg">
                  Every great project starts with the right questions. Transform
                  scattered client requests into structured, actionable project
                  intelligence.
                </p>

                <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onLaunchWorkspace('overview')}
                    className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 text-[13px] sm:text-sm font-semibold bg-lime-accent text-navy hover:opacity-92 transition-opacity rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Enter BriefReady Workspace</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 text-[13px] sm:text-sm font-medium border border-ivory/25 bg-ivory/[0.04] text-ivory hover:bg-ivory/[0.1] transition-colors rounded-md whitespace-nowrap shrink-0"
                  >
                    Explore How It Works
                  </a>
                </div>
              </div>
            </div>

            {/* Dominant Interactive 3-Panel Transformation Visual */}
            <TransformationVisual
              onAnalyseOwn={() => onLaunchWorkspace('new')}
            />
          </div>
        </section>

        {/* How BriefReady Works: Capture → Analyse → Clarify → Create */}
        <WorkflowSection />

        {/* Three Feature Showcases: Requirement Intelligence, Scope Radar, Client Question Builder */}
        <DifferentiatorsSection onOpenWorkspace={onLaunchWorkspace} />

        {/* Elegant Product Interface Preview */}
        <ProductPreviewSection onOpenWorkspace={onLaunchWorkspace} />

        {/* Strong Final CTA */}
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 lg:pb-24">
          <div className="rounded-2xl bg-navy text-ivory studio-grid-dark border border-ivory/10 px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 studio-paper overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 lg:gap-10">
              <div className="max-w-2xl min-w-0">
                <p className="text-[11px] sm:text-xs font-mono tracking-[0.1em] text-lime-accent mb-4">
                  BRIEFREADY / LESS GUESSING. MORE BUILDING.
                </p>
                <h2 className="font-display text-[clamp(1.9rem,3.8vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.025em] text-ivory">
                  Bring your next client message. Leave with a brief worth signing.
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-ivory/75 max-w-xl">
                  Paste any raw request into BriefReady to map confirmed scope,
                  flag vague timelines, draft client questions, and export a
                  clean PDF brief.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onLaunchWorkspace('overview')}
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 text-[13px] sm:text-sm font-semibold bg-lime-accent text-navy hover:opacity-90 transition-opacity rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Enter BriefReady Workspace</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchWorkspace('new')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-3 sm:py-3.5 text-[13px] sm:text-sm font-medium border border-ivory/25 text-ivory hover:bg-ivory/10 transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Analyse a Request</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-navy/10 dark:border-ivory/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-grey dark:text-ivory/55">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="font-display text-base font-semibold tracking-[-0.02em] text-navy dark:text-ivory cursor-pointer"
            >
              BRIEFREADY
            </button>
            <span aria-hidden="true">·</span>
            <span>Less guessing. More building.</span>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-navy/65 dark:text-ivory/65"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-navy dark:hover:text-ivory hover:underline underline-offset-4 whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => onLaunchWorkspace('overview')}
              className="font-medium text-navy dark:text-lime-accent hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              Open Workspace
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
