import { Github } from "lucide-react";
import { FooterNav } from "./FooterNav";
import { ScanCounter } from "./ScanCounter";

/**
 * Footer shared by every public page (rendered by app/(site)/layout.tsx).
 * On the home page it also shows the scan counter, in the same row so the
 * page doesn't grow.
 */
export function SiteFooter() {
  return (
    <footer className="w-full shrink-0 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom,1.5rem))] pt-2 sm:px-6 md:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-x-4 gap-y-2 text-xs text-white/75 dark:text-white/60 sm:flex-row">
        <p className="hidden sm:block">
          Unofficial fan project. Web-based Genshin Impact inventory scanner &amp; Kamera alternative. Not affiliated with HoYoverse.
        </p>
        <ScanCounter />
        <div className="flex items-center gap-2">
          <FooterNav />
          <a
            href="https://github.com/hisham-pp/gi-helper"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub Repository"
            aria-label="GI Helper on GitHub"
            className="glass-chip flex h-8 w-8 items-center justify-center rounded-xl text-white/70 hover:text-white transition-colors"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
