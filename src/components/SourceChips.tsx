"use client";

import React from "react";
import { ExternalLink, Globe } from "lucide-react";
import { GroundingSource } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";

interface SourceChipsProps {
  sources: GroundingSource[];
  t: Dictionary;
}

export function SourceChips({ sources, t }: SourceChipsProps) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 border-t border-[#C89B62]/15 pt-2.5">
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#A89588]">
        <Globe className="h-3 w-3 text-[#C89B62]" />
        <span>{t.sourcesLabel}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {sources.map((src, idx) => (
          <a
            key={idx}
            href={src.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-[220px] items-center gap-1 rounded-lg border border-[#C89B62]/25 bg-[#281B16]/75 px-2.5 py-1 text-[11px] text-[#D4A373] transition hover:border-[#C89B62]/60 hover:bg-[#281B16]"
          >
            <span className="truncate">{src.title}</span>
            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}
