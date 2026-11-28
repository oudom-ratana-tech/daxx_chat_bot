"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy, Loader2, Square, Volume2 } from "lucide-react";
import { ChatMessage as ChatMessageType } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";

interface ChatMessageProps {
  message: ChatMessageType;
  isStreaming?: boolean;
  isPlayingAudio: boolean;
  isLoadingAudio: boolean;
  t: Dictionary;
  onToggleAudio: (message: ChatMessageType) => void;
}

function CodeBlock({
  className,
  children,
  t,
}: {
  className?: string;
  children: React.ReactNode;
  t: Dictionary;
}) {
  const [copied, setCopied] = useState(false);
  const codeText = String(children).replace(/\n$/, "");
  const match = /language-(\w+)/.exec(className || "");
  const lang = match ? match[1] : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#C89B62]/20 bg-[#1E1411]">
      <div className="flex items-center justify-between border-b border-[#C89B62]/15 bg-[#281B16] px-3.5 py-1.5 text-xs text-[#A89588]">
        <span className="font-mono uppercase">{lang || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs text-[#D4A373] transition hover:bg-[#3D2822] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>{t.copied}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{t.copyCode}</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-xs sm:text-sm leading-relaxed text-[#F5EBE0]">
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

export function ChatMessage({
  message,
  isStreaming = false,
  isPlayingAudio,
  isLoadingAudio,
  t,
  onToggleAudio,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-sm bg-[#2A1C17] border border-[#C89B62]/30 px-4 py-3 text-sm sm:text-[15px] leading-relaxed text-[#F5EBE0] shadow-sm">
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
      {/* Bot Avatar */}
      <div className="relative h-10 w-10 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-2xl border border-[#C89B62]/35 bg-[#281B16] shadow-md">
        <img
          src="/avatar.png"
          alt="Gemini Khmer Avatar"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Bot Message Bubble */}
      <div className="min-w-0 max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-tl-sm bg-[#3D2822] border border-[#C89B62]/20 px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#F5EBE0] shadow-md">
        {message.text ? (
          <div className="prose prose-invert max-w-none break-words text-[#F5EBE0]">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => (
                  <p className="mb-2.5 last:mb-0 leading-relaxed">{children}</p>
                ),
                h1: ({ children }) => (
                  <h1 className="mb-2 mt-3 text-lg font-semibold text-[#F5EBE0]">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="mb-2 mt-3 text-base font-semibold text-[#F5EBE0]">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mb-1.5 mt-2.5 text-sm font-semibold text-[#D4A373]">
                    {children}
                  </h3>
                ),
                ul: ({ children }) => (
                  <ul className="mb-2.5 list-disc pl-5 space-y-1">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-2.5 list-decimal pl-5 space-y-1">
                    {children}
                  </ol>
                ),
                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D4A373] underline decoration-[#C89B62]/50 underline-offset-2 hover:text-[#E6BE8A]"
                  >
                    {children}
                  </a>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-2.5 border-l-2 border-[#C89B62] pl-3 text-[#A89588] italic">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="my-3 overflow-x-auto rounded-lg border border-[#C89B62]/25">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead className="bg-[#281B16] text-[#D4A373]">{children}</thead>
                ),
                th: ({ children }) => (
                  <th className="border-b border-[#C89B62]/20 px-3 py-2 font-medium">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border-b border-[#C89B62]/10 px-3 py-2">
                    {children}
                  </td>
                ),
                code: ({ className, children, ...props }) => {
                  const isInline = !className && !String(children).includes("\n");
                  if (isInline) {
                    return (
                      <code
                        className="rounded bg-[#1E1411]/80 px-1.5 py-0.5 font-mono text-xs text-[#D4A373]"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }
                  return (
                    <CodeBlock className={className} t={t}>
                      {children}
                    </CodeBlock>
                  );
                },
              }}
            >
              {message.text}
            </ReactMarkdown>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 py-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#C89B62] [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#C89B62] [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#C89B62]" />
          </div>
        )}

        {/* Listen (ស្តាប់) TTS Pill Button */}
        {!isStreaming && message.text.trim().length > 0 && (
          <div className="mt-3 flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onToggleAudio(message)}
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
          </div>
        )}
      </div>
    </div>
  );
}
