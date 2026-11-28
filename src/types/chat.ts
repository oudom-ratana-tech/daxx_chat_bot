export type VoiceName = "Aoede" | "Kore" | "Puck" | "Charon";

export type UILanguage = "km" | "en";

export interface ImageAttachment {
  mimeType: string;
  data: string; // base64 without data URL prefix
  name?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  attachments?: ImageAttachment[];
  createdAt: number;
  usedSearch?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}

export interface AppSettings {
  voiceName: VoiceName;
  useSearch: boolean;
  language: UILanguage;
}
