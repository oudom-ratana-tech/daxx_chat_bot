"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AppSettings,
  ChatMessage,
  Conversation,
  ImageAttachment,
} from "@/types/chat";

const STORAGE_CONVERSATIONS_KEY = "gemini_khmer_conversations_v1";
const STORAGE_SETTINGS_KEY = "gemini_khmer_settings_v1";

const DEFAULT_SETTINGS: AppSettings = {
  voiceName: "Aoede",
  useSearch: false,
  language: "km",
  tone: "casual",
  fontSize: "md",
};

export function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createMessage(
  role: "user" | "model",
  text = "",
  attachments?: ImageAttachment[]
): ChatMessage {
  return {
    id: createId(),
    role,
    text,
    ...(attachments && attachments.length > 0 ? { attachments } : {}),
    createdAt: Date.now(),
  };
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedConvs = localStorage.getItem(STORAGE_CONVERSATIONS_KEY);
        if (savedConvs) {
          const parsed = JSON.parse(savedConvs) as Conversation[];
          if (Array.isArray(parsed)) {
            setConversations(parsed);
            if (parsed.length > 0) setActiveId(parsed[0].id);
          }
        }
        const savedSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
        if (savedSettings) {
          const parsedSettings = JSON.parse(savedSettings) as Partial<AppSettings>;
          setSettings((prev) => ({ ...prev, ...parsedSettings }));
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_CONVERSATIONS_KEY,
        JSON.stringify(conversations)
      );
    } catch {
      // ignore quota errors
    }
  }, [conversations, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings, hydrated]);

  const sortedConversations = useMemo(() => {
    return [...conversations].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      return b.updatedAt - a.updatedAt;
    });
  }, [conversations]);

  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? null;

  const renameConversation = (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: trimmed } : c))
    );
  };

  const togglePinConversation = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  };

  const deleteConversation = (id: string) => {
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const updateConversationMessages = (
    convId: string,
    updater: (messages: ChatMessage[]) => ChatMessage[]
  ) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? { ...c, messages: updater(c.messages), updatedAt: Date.now() }
          : c
      )
    );
  };

  return {
    conversations: sortedConversations,
    activeConversation,
    activeId,
    setActiveId,
    setConversations,
    settings,
    setSettings,
    renameConversation,
    togglePinConversation,
    deleteConversation,
    updateConversationMessages,
  };
}
