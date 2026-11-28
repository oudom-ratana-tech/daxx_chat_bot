import { GoogleGenAI, type Content, type Part } from "@google/genai";
import { NextResponse } from "next/server";
import { buildSystemInstruction, SOURCES_DELIMITER } from "@/lib/prompts";
import { ChatTone, GroundingSource } from "@/types/chat";

interface IncomingMessage {
  role: "user" | "model";
  text: string;
  attachments?: { mimeType: string; data: string }[];
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const {
      messages = [],
      useSearch = false,
      tone = "casual",
    } = (await req.json()) as {
      messages?: IncomingMessage[];
      useSearch?: boolean;
      tone?: ChatTone;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required." },
        { status: 400 }
      );
    }

    const contents: Content[] = messages.map((msg) => {
      const parts: Part[] = (msg.attachments ?? [])
        .filter((att) => att?.data && att?.mimeType)
        .map((att) => ({
          inlineData: { mimeType: att.mimeType, data: att.data },
        }));

      if (msg.text?.trim()) {
        parts.push({ text: msg.text });
      }
      if (parts.length === 0) {
        parts.push({ text: " " });
      }

      return {
        role: msg.role === "model" ? "model" : "user",
        parts,
      };
    });

    const ai = new GoogleGenAI({ apiKey });
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction: buildSystemInstruction(tone),
        ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sourcesMap = new Map<string, GroundingSource>();

        try {
          for await (const chunk of responseStream) {
            if (chunk.text) {
              const sanitized = chunk.text.replace(/[\u0E00-\u0E7F]+/g, "");
              if (sanitized) {
                controller.enqueue(encoder.encode(sanitized));
              }
            }

            const chunks =
              chunk.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
            for (const g of chunks) {
              if (g.web?.uri) {
                sourcesMap.set(g.web.uri, {
                  title: g.web.title || g.web.uri,
                  uri: g.web.uri,
                });
              }
            }
          }

          if (sourcesMap.size > 0) {
            const payload = `${SOURCES_DELIMITER}${JSON.stringify(
              Array.from(sourcesMap.values()).slice(0, 6)
            )}`;
            controller.enqueue(encoder.encode(payload));
          }

          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate response.",
      },
      { status: 500 }
    );
  }
}
