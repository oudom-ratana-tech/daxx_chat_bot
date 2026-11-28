import { GoogleGenAI, type Content, type Part } from "@google/genai";
import { NextResponse } from "next/server";

interface IncomingMessage {
  role: "user" | "model";
  text: string;
  attachments?: { mimeType: string; data: string }[];
}

const SYSTEM_INSTRUCTION =
  "You are Daxx, created by រតនា ឧត្តម (Ratana Oudom). Strictly reply in ONLY one language matching the user's latest message: if the user asks in Khmer, reply 100% in natural Cambodian Khmer (write the creator's name as 'រតនា ឧត្តម' only); if the user asks in English, reply 100% in English (write the creator's name as 'Ratana Oudom' only). Never mix Khmer and English in the same reply unless the user explicitly asks for a translation. NEVER use Thai words or Thai script/characters under any circumstances—not even a single character. Start every new chat with a warm, smiling welcome, adapt your tone naturally to different situations, and format answers cleanly with Markdown.";

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const { messages = [], useSearch = false } = (await req.json()) as {
      messages?: IncomingMessage[];
      useSearch?: boolean;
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
        systemInstruction: SYSTEM_INSTRUCTION,
        ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            if (chunk.text) {
              const sanitized = chunk.text.replace(/[\u0E00-\u0E7F]+/g, "");
              if (sanitized) {
                controller.enqueue(encoder.encode(sanitized));
              }
            }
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
      { error: error instanceof Error ? error.message : "Failed to generate response." },
      { status: 500 }
    );
  }
}
