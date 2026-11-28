"use client";

import React from "react";
import { Code2, Languages, ShieldCheck, Smile } from "lucide-react";
import { ChatTone } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";

interface ToneSelectorProps {
  activeTone: ChatTone;
  disabled?: boolean;
  t: Dictionary;
  onSelect: (tone: ChatTone) => void;
}

const TONE_ITEMS: { id: ChatTone; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "casual", icon: Smile },
  { id: "formal", icon: ShieldCheck },
  { id: "translator", icon: Languages },
  { id: "coder", icon: Code2 },
];

export function ToneSelector({
  activeTone,
  disabled = false,
  t,
  onSelect,
}: ToneSelectorProps) {
  return (
    <div className="mx-auto flex w-full max-w-4xl items-center gap-1.5 overflow-x-auto px-3 pt-1.5 sm:px-6">
      {TONE_ITEMS.map(({ id, icon: Icon }) => {
        const active = activeTone === id;
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
              active
                ? "border-[#C89B62]/65 bg-[#3D2822] text-[#D4A373] shadow-xs"
                : "border-[#C89B62]/15 bg-[#281B16]/75 text-[#A89588] hover:border-[#C89B62]/35 hover:text-[#F5EBE0]"
            } disabled:opacity-50`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{t.tones[id]}</span>
          </button>
        );
      })}
    </div>
  );
}
