"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { Dictionary } from "@/lib/i18n";

interface MessageActionsProps {
  text: string;
  isPlayingAudio: boolean;
  isLoadingAudio: boolean;
  canRegenerate: boolean;
  t: Dictionary;
  onToggleAudio: () => void;
  onRegenerate?: () => void;
}

export function MessageActions({
  text,
  isPlayingAudio,
  isLoadingAudio,
  canRegenerate,
  t,
  onToggleAudio,
  onRegenerate,
}: MessageActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
      {/* Listen (ស្តាប់) */}
      <button
        type="button"
        onClick={onToggleAudio}
        disabled={isLoadingAudio}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
          isPlayingAudio
            ? "border-[#D4A373] bg-[#C89B62]/20 text-[#F5EBE0]"
            : "border-[#C89B62]/30 bg-[#281B16]/70 text-[#D4A373] hover:border-[#C89B62]/60 hover:bg-[#281B16]"
        } disabled:opacity-60`}
      >
        {isLoadingAudio ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>{t.loadingAudio}</span>
          </>
        ) : isPlayingAudio ? (
          <>
            <Square className="h-3 w-3 fill-current" />
            <span>{t.stopAudio}</span>
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5" />
            <span>{t.listen}</span>
          </>
        )}
      </button>

      {/* Copy full message */}
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#C89B62]/20 bg-[#281B16]/50 px-2.5 py-1 text-xs text-[#A89588] transition hover:border-[#C89B62]/45 hover:text-[#F5EBE0] cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#D4A373]" />
            <span className="text-[#D4A373]">{t.copied}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>{t.copyMessage}</span>
          </>
        )}
      </button>

      {/* Regenerate (shown on latest bot message) */}
      {canRegenerate && onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C89B62]/20 bg-[#281B16]/50 px-2.5 py-1 text-xs text-[#A89588] transition hover:border-[#C89B62]/45 hover:text-[#F5EBE0] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t.regenerate}</span>
        </button>
      )}
    </div>
  );
}
