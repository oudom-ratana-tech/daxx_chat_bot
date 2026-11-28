import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_VOICES = ["Aoede", "Kore", "Puck", "Charon"] as const;
type AllowedVoice = (typeof ALLOWED_VOICES)[number];

/**
 * Wraps raw 16-bit mono PCM bytes with a standard 44-byte RIFF/WAVE header.
 */
function createWavBuffer(pcmData: Buffer, sampleRate = 24000): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmData.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmData]);
}

function parseSampleRate(mimeType?: string): number {
  if (!mimeType) return 24000;
  const match = mimeType.match(/rate=(\d+)/i);
  if (match && match[1]) {
    const parsed = Number.parseInt(match[1], 10);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return 24000;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  try {
    const body = (await req.json()) as {
      text?: string;
      voiceName?: string;
    };

    const rawText = body.text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: "Text is required for TTS." },
        { status: 400 },
      );
    }

    const voiceName: AllowedVoice = ALLOWED_VOICES.includes(
      body.voiceName as AllowedVoice,
    )
      ? (body.voiceName as AllowedVoice)
      : "Aoede";

    // Strip markdown symbols so TTS reads clean natural prose
    const cleanText = rawText
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[#*_~>\[\]]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 4000);

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      // model: "gemini-3.8-flash-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: cleanText,
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const audioPart = parts.find((p) => p.inlineData?.data);

    if (!audioPart?.inlineData?.data) {
      return NextResponse.json(
        { error: "No audio data returned from Gemini TTS." },
        { status: 502 },
      );
    }

    const rawBytes = Buffer.from(audioPart.inlineData.data, "base64");
    const mimeType = audioPart.inlineData.mimeType || "audio/pcm";

    const isAlreadyWav =
      mimeType.includes("wav") ||
      (rawBytes.length >= 4 &&
        rawBytes.subarray(0, 4).toString("ascii") === "RIFF");

    const wavBytes = isAlreadyWav
      ? rawBytes
      : createWavBuffer(rawBytes, parseSampleRate(mimeType));

    return new NextResponse(new Uint8Array(wavBytes), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": String(wavBytes.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("TTS API error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to synthesize speech.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
