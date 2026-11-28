export const VOICE_NAMES = ["Aoede", "Kore", "Puck", "Charon"] as const;
export type VoiceName = (typeof VOICE_NAMES)[number];
export type UILanguage = "km" | "en";
export type ChatTone = "casual" | "formal" | "translator" | "coder";
export type FontSize = "sm" | "md" | "lg";

export const FONT_SIZE_CLASSES: Record<FontSize, string> = {
  sm: "text-xs sm:text-sm leading-[1.75]",
  md: "text-sm sm:text-[15px] leading-[1.8]",
  lg: "text-base sm:text-[17px] leading-[1.85]",
};

export interface ImageAttachment {
  mimeType: string;
  data: string; // base64 without data URL prefix
  name?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  attachments?: ImageAttachment[];
  sources?: GroundingSource[];
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
  pinned?: boolean;
}

export interface AppSettings {
  voiceName: VoiceName;
  useSearch: boolean;
  language: UILanguage;
  tone: ChatTone;
  fontSize: FontSize;
}
