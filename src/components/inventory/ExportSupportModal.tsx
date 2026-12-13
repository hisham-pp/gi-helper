"use client";

import { createPortal } from "react-dom";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  Check,
  CircleCheck,
  Coffee,
  Copy,
  ExternalLink,
  Heart,
  MessageSquareHeart,
  Share2,
  TriangleAlert,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useModalMotion, usePauseBackground } from "@/lib/hooks";
import { SITE } from "@/lib/seo/site";

export const BUY_ME_A_COFFEE_URL = "https://buymeacoffee.com/hishammuhar";

const SHARE_TEXT =
  "Scan your Genshin Impact inventory in your browser and export to GOOD format — free, no download needed!";

interface ExportSupportModalProps {
  skippedArtifacts: number;
  showFeedbackPrompt: boolean;
  onClose: () => void;
  onFeedback: () => void;
}

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted clipboard contexts
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Shown right after a GOOD export completes: confirms the download and politely
 * asks travelers to support the solo developer on Buy Me a Coffee or share the
 * page with friends. Load through LazyExportSupportModal; it mounts only while open.
 */
export function ExportSupportModal({
  skippedArtifacts,
  showFeedbackPrompt,
  onClose,
  onFeedback,
}: ExportSupportModalProps) {
  usePauseBackground();
  const { dialogRef, backdropRef, close, closeThen } = useModalMotion(onClose);
  const id = useId();
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [close]);

  const handleCopyLink = useCallback(async () => {
    const ok = await copyText(SITE.url);
    if (!ok) {
      toast.error(`Couldn't copy automatically — share ${SITE.url}`);
      return;
    }
    setCopied(true);
    if (copyTimeoutRef.current !== null) {
      window.clearTimeout(copyTimeoutRef.current);
    }
    copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 2500);
    toast.success("Link copied! Thanks for sharing GI Helper.");
  }, []);

  const handleShare = useCallback(async () => {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: `${SITE.name} — ${SITE.title}`,
          text: SHARE_TEXT,
          url: SITE.url,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    await handleCopyLink();
  }, [handleCopyLink]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        ref={backdropRef}
        className="fixed inset-0 bg-black/55 backdrop-blur-sm"
        onClick={close}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-message`}
        className="glass-card glass-card--lg glass-card--raised relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden text-white"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3.5">
            <span className="glass-chip h-10 w-10 shrink-0 justify-center rounded-xl text-emerald-300">
              <CircleCheck className="h-5 w-5" />
            </span>
            <div className="space-y-0.5 pt-0.5">
              <h2
                id={`${id}-title`}
                className="text-base font-bold tracking-tight text-white"
              >
                Exported to GOOD format!
              </h2>
              <p className="text-xs leading-relaxed text-white/65">
                Your{" "}
                <span className="font-mono text-white/85">inventory.json</span>{" "}
                download has started.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="glass-icon-btn h-8 w-8 rounded-lg"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {skippedArtifacts > 0 && (
            <p className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>
                {skippedArtifacts} scanned artifact
                {skippedArtifacts > 1 ? "s" : ""} without a main stat{" "}
                {skippedArtifacts > 1 ? "were" : "was"} left out.
              </span>
            </p>
          )}

          <div
            style={{ "--glass-accent": "251, 191, 36" } as React.CSSProperties}
            className="glass-well space-y-3 rounded-2xl p-4 sm:p-5"
          >
            <div className="flex items-center gap-2.5">
              <span className="glass-chip h-8 w-8 shrink-0 justify-center rounded-xl text-amber-300">
                <Coffee className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-white">
                Please help support GI Helper
              </h3>
            </div>

            <div
              id={`${id}-message`}
              className="space-y-2.5 text-xs leading-relaxed text-white/80 sm:text-[13px]"
            >
              <p>
                I built and maintain GI Helper on my own and keep it 100% free
                with no ads or paywalls.
              </p>
              <p>
                To be completely honest, I&apos;m in a tough spot financially
                right now and really need the money to get by, cover hosting
                costs, and keep working on GI Helper. If this saved you time,
                please consider supporting me — even a small coffee truly means
                the world to me and helps more than you know.
              </p>
              <p className="text-white/70">
                Can&apos;t donate right now? Sharing this page with a friend or
                your Genshin community helps keep it going just as much!
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn flex w-full items-center justify-center gap-2 border border-amber-400/40 bg-amber-400/20 px-4 py-2.5 text-sm font-bold text-amber-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_22px_-8px_rgba(251,191,36,0.4)] hover:bg-amber-400/30"
            >
              <Coffee className="h-4 w-4 shrink-0" />
              <span>Support on Buy Me a Coffee</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
            </a>

            <div
              className={`grid gap-2.5 ${canNativeShare ? "grid-cols-2" : "grid-cols-1"}`}
            >
              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleShare}
                  className="glass-btn glass-btn--primary w-full justify-center px-4 py-2 text-xs font-bold sm:text-sm"
                >
                  <Share2 className="h-4 w-4 shrink-0" />
                  <span>Share page</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className={`glass-btn w-full justify-center px-4 py-2 text-xs font-semibold sm:text-sm ${
                  canNativeShare ? "" : "glass-btn--primary font-bold"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-emerald-300" />
                    <span>Link copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" />
                    <span>
                      {canNativeShare ? "Copy link" : "Share / Copy link"}
                    </span>
                  </>
                )}
              </button>
            </div>

            <p className="text-center text-[11px] text-white/45">
              buymeacoffee.com/hishammuhar
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 sm:px-6">
          {showFeedbackPrompt ? (
            <button
              type="button"
              onClick={() => closeThen(onFeedback)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:underline"
            >
              <MessageSquareHeart className="h-3.5 w-3.5" />
              <span>Give feedback</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-white/50">
              <Heart className="h-3 w-3 shrink-0 text-rose-300" />
              <span>Thank you for using GI Helper</span>
            </span>
          )}
          <button
            type="button"
            onClick={close}
            className="glass-btn ml-auto px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
