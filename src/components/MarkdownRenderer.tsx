"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";
import { FONT_SIZE_CLASSES, FontSize } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";

interface MarkdownRendererProps {
  content: string;
  fontSize: FontSize;
  t: Dictionary;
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

export function MarkdownRenderer({
  content,
  fontSize,
  t,
}: MarkdownRendererProps) {
  return (
    <div
      className={`max-w-none break-words text-[#F5EBE0] ${FONT_SIZE_CLASSES[fontSize]}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mb-2.5 last:mb-0">{children}</p>,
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
            <ol className="mb-2.5 list-decimal pl-5 space-y-1">{children}</ol>
          ),
          li: ({ children }) => <li>{children}</li>,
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
        {content}
      </ReactMarkdown>
    </div>
  );
}
