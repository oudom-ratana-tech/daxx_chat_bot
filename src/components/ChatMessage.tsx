"use client";

import React from "react";
import { ChatMessage as ChatMessageType, FONT_SIZE_CLASSES, FontSize } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { SourceChips } from "./SourceChips";
import { MessageActions } from "./MessageActions";

interface ChatMessageProps {
  message: ChatMessageType;
  fontSize: FontSize;
  isStreaming?: boolean;
  isLastBot?: boolean;
  isPlayingAudio: boolean;
  isLoadingAudio: boolean;
  t: Dictionary;
  onToggleAudio: (message: ChatMessageType) => void;
  onRegenerate?: () => void;
}

export function ChatMessage({
  message,
  fontSize,
  isStreaming = false,
  isLastBot = false,
  isPlayingAudio,
  isLoadingAudio,
  t,
  onToggleAudio,
  onRegenerate,
}: ChatMessageProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div
          className={`max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-sm bg-[#2A1C17] border border-[#C89B62]/30 px-4 py-3 text-[#F5EBE0] shadow-sm ${FONT_SIZE_CLASSES[fontSize]}`}
        >
          {message.attachments && message.attachments.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-2">
              {message.attachments.map((att, idx) => (
                <img
                  key={idx}
                  src={`data:${att.mimeType};base64,${att.data}`}
                  alt={att.name || "Uploaded attachment"}
                  className="max-h-48 rounded-lg border border-[#C89B62]/25 object-cover"
                />
              ))}
            </div>
          )}
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 sm:gap-4">
      {/* Bot Avatar with subtle gold glow while streaming */}
      <div
        className={`relative h-10 w-10 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-2xl border bg-[#281B16] shadow-md transition ${
          isStreaming
            ? "border-[#D4A373] ring-2 ring-[#C89B62]/50 animate-pulse"
            : "border-[#C89B62]/35"
        }`}
      >
        <img
          src="/avatar.png"
          alt="Daxx Avatar"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Bot Message Bubble */}
      <div className="min-w-0 max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-tl-sm bg-[#3D2822] border border-[#C89B62]/20 px-4 py-3.5 text-[#F5EBE0] shadow-md">
        {message.text ? (
          <MarkdownRenderer content={message.text} fontSize={fontSize} t={t} />
        ) : (
          <div className="flex items-center gap-1.5 py-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#C89B62] [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#C89B62] [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#C89B62]" />
          </div>
        )}

        {!isStreaming && message.sources && (
          <SourceChips sources={message.sources} t={t} />
        )}

        {!isStreaming && message.text.trim().length > 0 && (
          <MessageActions
            text={message.text}
            isPlayingAudio={isPlayingAudio}
            isLoadingAudio={isLoadingAudio}
            canRegenerate={isLastBot}
            t={t}
            onToggleAudio={() => onToggleAudio(message)}
            onRegenerate={onRegenerate}
          />
        )}
      </div>
    </div>
  );
}
