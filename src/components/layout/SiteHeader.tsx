import { ShellLink } from "@/components/layout/ShellLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ScannerSettingsButton } from "@/components/scanner/ScannerSettingsButton";
import { Github } from "lucide-react";
import { BrandIcon } from "./BrandIcon";
import { HeaderNav, VersionChip } from "./HeaderNav";
import { HeaderScanCounter } from "./HeaderScanCounter";

interface SiteHeaderProps {
  /** Current release, shown as a chip linking to the release notes. */
  version?: string;
}

/**
 * Top bar shared by every public page (rendered by app/(site)/layout.tsx).
 * It lives in the layout, so it stays mounted and in place when switching
 * pages; only the nav thumb moves to the current page. On phones the page
 * links get their own full-width row under the logo; from `sm` it's one row.
 */
export function SiteHeader({ version }: SiteHeaderProps) {
  return (
    <header className="flex w-full shrink-0 flex-nowrap items-center gap-x-2 px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top,1rem))] sm:gap-x-3 sm:px-6 sm:pb-4 md:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
      <div className="flex min-w-0 items-center gap-2 sm:gap-2.5 lg:justify-self-start">
        <ShellLink href="/" className="flex items-center gap-2 sm:gap-2.5" aria-label="GI Helper – Genshin Inventory Scanner Home">
          <BrandIcon className="h-7 w-7 drop-shadow-[0_0_10px_rgba(45,212,191,0.35)] sm:h-8 sm:w-8" />
          <span className="whitespace-nowrap text-xs sm:text-sm font-bold tracking-tight text-white drop-shadow-sm">
            GI Helper
          </span>
        </ShellLink>
        {version && <VersionChip version={version} />}
      </div>

      {/* Center: minimal live scan counter */}
      <div className="flex min-w-0 flex-1 justify-center px-1 lg:justify-self-center">
        <HeaderScanCounter />
      </div>

      {/* Phones: nav hidden because mobile uses the fixed bottom navigation dock; from sm: right, beside the buttons */}
      <div className="flex items-center gap-2 sm:gap-3 lg:justify-self-end">
        <div className="hidden sm:block">
          <HeaderNav />
        </div>
        {/* Mobile users can open app settings from the More page in the bottom dock. */}
        <div className="hidden sm:block">
          <ScannerSettingsButton />
        </div>
        <ThemeToggle />
        <a
          href="https://github.com/hisham-pp/gi-helper"
          target="_blank"
          rel="noopener noreferrer"
          title="GitHub Repository"
          aria-label="GI Helper GitHub Repository"
          className="glass-chip flex h-8 w-8 items-center justify-center rounded-xl text-white/70 hover:text-white transition-colors"
        >
          <Github className="h-4 w-4" />
        </a>
      </div>
    </header>
  );
}
