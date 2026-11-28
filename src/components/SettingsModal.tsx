"use client";

import React from "react";
import {
  Globe,
  Languages,
  Loader2,
  Play,
  Square,
  Type,
  Volume2,
  X,
} from "lucide-react";
import { AppSettings, FontSize, UILanguage, VOICE_NAMES, VoiceName } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  previewingVoice: VoiceName | null;
  loadingPreviewVoice: VoiceName | null;
  t: Dictionary;
  onClose: () => void;
  onUpdate: (next: AppSettings) => void;
  onPreviewVoice: (voice: VoiceName) => void;
}

const FONT_SIZES: FontSize[] = ["sm", "md", "lg"];

export function SettingsModal({
  isOpen,
  settings,
  previewingVoice,
  loadingPreviewVoice,
  t,
  onClose,
  onUpdate,
  onPreviewVoice,
}: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#C89B62]/30 bg-[#281B16] p-5 text-[#F5EBE0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-[#C89B62]/15 pb-3">
          <h2 className="text-lg font-semibold text-[#F5EBE0]">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A89588] hover:bg-[#3D2822] hover:text-[#F5EBE0] cursor-pointer"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          {/* UI Language */}
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#F5EBE0]">
              <Languages className="h-4 w-4 text-[#C89B62]" />
              <span>{t.settingsLangLabel}</span>
            </div>
            <p className="mb-2.5 text-xs text-[#A89588]">{t.settingsLangDesc}</p>
            <div className="grid grid-cols-2 gap-2">
              {(["km", "en"] as UILanguage[]).map((lang) => {
                const active = settings.language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onUpdate({ ...settings, language: lang })}
                    className={`rounded-xl border px-3 py-2 text-sm font-medium transition cursor-pointer ${
                      active
                        ? "border-[#C89B62] bg-[#3D2822] text-[#F5EBE0]"
                        : "border-[#C89B62]/20 bg-[#1E1411]/60 text-[#A89588] hover:text-[#F5EBE0]"
                    }`}
                  >
                    {lang === "km" ? "ភាសាខ្មែរ (Khmer)" : "English"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#F5EBE0]">
              <Type className="h-4 w-4 text-[#C89B62]" />
              <span>{t.settingsFontSizeLabel}</span>
            </div>
            <p className="mb-2.5 text-xs text-[#A89588]">
              {t.settingsFontSizeDesc}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {FONT_SIZES.map((sz) => {
                const active = settings.fontSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => onUpdate({ ...settings, fontSize: sz })}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      active
                        ? "border-[#C89B62] bg-[#3D2822] text-[#F5EBE0]"
                        : "border-[#C89B62]/20 bg-[#1E1411]/60 text-[#A89588] hover:text-[#F5EBE0]"
                    }`}
                  >
                    {t.fontSizes[sz]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Google Search Grounding */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#C89B62]/20 bg-[#1E1411]/50 p-3.5">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#F5EBE0]">
                <Globe className="h-4 w-4 text-[#C89B62]" />
                <span>{t.settingsSearchLabel}</span>
              </div>
              <p className="mt-0.5 text-xs text-[#A89588]">
                {t.settingsSearchDesc}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.useSearch}
              onClick={() =>
                onUpdate({ ...settings, useSearch: !settings.useSearch })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer ${
                settings.useSearch ? "bg-[#C89B62]" : "bg-[#3D2822]"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-[#1E1411] transition ${
                  settings.useSearch ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* TTS Voice Selection with Preview */}
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#F5EBE0]">
              <Volume2 className="h-4 w-4 text-[#C89B62]" />
              <span>{t.settingsVoiceLabel}</span>
            </div>
            <p className="mb-2.5 text-xs text-[#A89588]">
              {t.settingsVoiceDesc}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {VOICE_NAMES.map((voice) => {
                const active = settings.voiceName === voice;
                const isPreviewing = previewingVoice === voice;
                const isLoading = loadingPreviewVoice === voice;

                return (
                  <div
                    key={voice}
                    onClick={() => onUpdate({ ...settings, voiceName: voice })}
                    className={`flex items-center justify-between rounded-xl border p-2.5 transition cursor-pointer ${
                      active
                        ? "border-[#C89B62] bg-[#3D2822] text-[#F5EBE0]"
                        : "border-[#C89B62]/20 bg-[#1E1411]/60 text-[#A89588] hover:text-[#F5EBE0]"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-sm font-medium text-[#F5EBE0]">
                        {t.voices[voice].label}
                      </div>
                      <div className="truncate text-[11px] text-[#A89588]">
                        {t.voices[voice].desc}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPreviewVoice(voice);
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C89B62]/30 bg-[#281B16] text-[#D4A373] transition hover:border-[#C89B62] cursor-pointer"
                      aria-label={`Preview ${voice}`}
                    >
                      {isLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isPreviewing ? (
                        <Square className="h-3 w-3 fill-current" />
                      ) : (
                        <Play className="h-3 w-3 fill-current" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-br from-[#D4A373] to-[#C89B62] px-5 py-2 text-sm font-medium text-[#1E1411] transition hover:brightness-110 cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
