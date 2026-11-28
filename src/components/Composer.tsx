"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Mic, MicOff, Send, Square, X } from "lucide-react";
import { ImageAttachment, UILanguage } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";

interface ComposerProps {
  isStreaming: boolean;
  language: UILanguage;
  t: Dictionary;
  onSend: (text: string, attachments: ImageAttachment[]) => void;
  onStop: () => void;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: { [index: number]: { transcript: string } };
    length: number;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function Composer({
  isStreaming,
  language,
  t,
  onSend,
  onStop,
}: ComposerProps) {
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<ImageAttachment[]>([]);
  const [isListening, setIsListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(",")[1];
        if (base64) {
          setAttachments((prev) => [
            ...prev,
            { mimeType: file.type, data: base64, name: file.name },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = () => {
    if (isStreaming) return;
    const trimmed = input.trim();
    if (!trimmed && attachments.length === 0) return;
    onSend(trimmed, attachments);
    setInput("");
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleToggleVoice = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    const recognition = new SpeechRec();
    recognition.lang = language === "km" ? "km-KH" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const last = event.results.length - 1;
      const transcript = event.results[last]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-3 pb-4 pt-2 sm:px-6">
      {attachments.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-2 px-1">
          {attachments.map((att, idx) => (
            <div
              key={idx}
              className="group relative h-16 w-16 overflow-hidden rounded-xl border border-[#C89B62]/40 bg-[#281B16]"
            >
              <img
                src={`data:${att.mimeType};base64,${att.data}`}
                alt={att.name || "Preview"}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setAttachments((prev) => prev.filter((_, i) => i !== idx))
                }
                className="absolute right-1 top-1 rounded-full bg-[#1E1411]/85 p-0.5 text-[#F5EBE0] hover:text-[#D4A373] cursor-pointer"
                aria-label="Remove attachment"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2 rounded-2xl border border-[#C89B62]/25 bg-[#281B16] px-3 py-2 shadow-lg transition focus-within:border-[#C89B62]/70 focus-within:ring-2 focus-within:ring-[#C89B62]/20">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          disabled={isStreaming}
          onChange={(e) => {
            setInput(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
          }}
          onKeyDown={handleKeyDown}
          onPaste={(e) => {
            const items = e.clipboardData?.files;
            if (items && items.length > 0) handleFiles(items);
          }}
          placeholder={isListening ? t.listeningMic : t.inputPlaceholder}
          className="max-h-40 min-h-[38px] flex-1 resize-none bg-transparent py-1.5 pl-1.5 text-sm sm:text-[15px] text-[#F5EBE0] placeholder-[#A89588]/70 focus:outline-none disabled:opacity-60"
        />

        <div className="flex shrink-0 items-center gap-1 pb-0.5">
          <button
            type="button"
            disabled={isStreaming}
            onClick={() => fileInputRef.current?.click()}
            title={t.uploadImage}
            aria-label={t.uploadImage}
            className="rounded-xl p-2 text-[#A89588] transition hover:bg-[#3D2822] hover:text-[#D4A373] disabled:opacity-50 cursor-pointer"
          >
            <ImagePlus className="h-5 w-5" />
          </button>

          <button
            type="button"
            disabled={isStreaming}
            onClick={handleToggleVoice}
            title={t.voiceInput}
            aria-label={t.voiceInput}
            className={`rounded-xl p-2 transition cursor-pointer ${
              isListening
                ? "animate-pulse bg-[#C89B62]/20 text-[#D4A373]"
                : "text-[#A89588] hover:bg-[#3D2822] hover:text-[#D4A373]"
            } disabled:opacity-50`}
          >
            {isListening ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </button>

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              title={t.stopGenerating}
              aria-label={t.stopGenerating}
              className="ml-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[#C89B62]/60 bg-[#3D2822] text-[#D4A373] shadow-sm transition hover:bg-[#4A312A] cursor-pointer"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!input.trim() && attachments.length === 0}
              onClick={handleSubmit}
              title={t.send}
              aria-label={t.send}
              className="ml-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4A373] to-[#C89B62] text-[#1E1411] shadow-sm transition hover:brightness-110 disabled:opacity-40 disabled:hover:brightness-100 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
