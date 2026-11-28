"use client";

import React, { useEffect, useRef, useState } from "react";
import { Globe, Menu, PanelLeftOpen, Sparkles } from "lucide-react";
import {
  AppSettings,
  ChatMessage as ChatMessageType,
  Conversation,
  ImageAttachment,
} from "@/types/chat";
import { DICTIONARY } from "@/lib/i18n";
import { KbachPattern } from "@/components/KbachPattern";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { Composer } from "@/components/Composer";
import { SettingsModal } from "@/components/SettingsModal";

const STORAGE_CONVERSATIONS_KEY = "gemini_khmer_conversations_v1";
const STORAGE_SETTINGS_KEY = "gemini_khmer_settings_v1";

const DEFAULT_SETTINGS: AppSettings = {
  voiceName: "Aoede",
  useSearch: false,
  language: "km",
};

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function HomePage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Audio playback state
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = DICTIONARY[settings.language];
  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? null;

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const savedConvs = localStorage.getItem(STORAGE_CONVERSATIONS_KEY);
      if (savedConvs) {
        const parsed = JSON.parse(savedConvs) as Conversation[];
        if (Array.isArray(parsed)) {
          setConversations(parsed);
          if (parsed.length > 0) {
            setActiveId(parsed[0].id);
          }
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
  }, []);

  // Persist conversations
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

  // Persist settings
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings, hydrated]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, isStreaming]);

  const stopCurrentAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingMessageId(null);
  };

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      stopCurrentAudio();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  const playAudioUrl = async (messageId: string, url: string) => {
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onended = () => {
      stopCurrentAudio();
    };
    audio.onerror = () => {
      stopCurrentAudio();
    };

    setPlayingMessageId(messageId);
    await audio.play();
  };

  const handleToggleAudio = async (message: ChatMessageType) => {
    if (playingMessageId === message.id) {
      stopCurrentAudio();
      return;
    }

    stopCurrentAudio();

    const cacheKey = `${message.id}:${settings.voiceName}`;
    const cachedUrl = audioCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      try {
        await playAudioUrl(message.id, cachedUrl);
      } catch (err) {
        console.error("Audio playback error:", err);
        stopCurrentAudio();
      }
      return;
    }

    setLoadingAudioId(message.id);

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: message.text,
          voiceName: settings.voiceName,
        }),
      });

      if (!res.ok) {
        throw new Error("TTS request failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      audioCacheRef.current.set(cacheKey, url);

      await playAudioUrl(message.id, url);
    } catch (err) {
      console.error("Audio playback error:", err);
      stopCurrentAudio();
    } finally {
      setLoadingAudioId(null);
    }
  };

  const handleNewChat = () => {
    stopCurrentAudio();
    setActiveId(null);
  };

  const handleDeleteChat = (id: string) => {
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const handleSend = async (text: string, attachments: ImageAttachment[]) => {
    if (isStreaming) return;

    const userMessage: ChatMessageType = {
      id: createId(),
      role: "user",
      text,
      attachments: attachments.length > 0 ? attachments : undefined,
      createdAt: Date.now(),
    };

    const botMessageId = createId();
    const botPlaceholder: ChatMessageType = {
      id: botMessageId,
      role: "model",
      text: "",
      createdAt: Date.now(),
      usedSearch: settings.useSearch,
    };

    let targetConvId = activeId;
    let historyForApi: ChatMessageType[] = [];

    if (!targetConvId) {
      targetConvId = createId();
      const titleSource = text || "Image conversation";
      const title =
        titleSource.length > 36 ? `${titleSource.slice(0, 36)}...` : titleSource;

      const newConv: Conversation = {
        id: targetConvId,
        title,
        messages: [userMessage, botPlaceholder],
        updatedAt: Date.now(),
      };
      historyForApi = [userMessage];
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(targetConvId);
    } else {
      const existing = conversations.find((c) => c.id === targetConvId);
      historyForApi = [...(existing?.messages ?? []), userMessage];
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                messages: [...c.messages, userMessage, botPlaceholder],
                updatedAt: Date.now(),
              }
            : c
        )
      );
    }

    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyForApi.map((m) => ({
            role: m.role,
            text: m.text,
            attachments: m.attachments,
          })),
          useSearch: settings.useSearch,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          accumulated += decoder.decode(value, { stream: true });
          const currentText = accumulated;
          setConversations((prev) =>
            prev.map((c) =>
              c.id === targetConvId
                ? {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === botMessageId ? { ...m, text: currentText } : m
                    ),
                  }
                : c
            )
          );
        }
      }
    } catch (err) {
      console.error("Streaming chat error:", err);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === botMessageId ? { ...m, text: t.errorGeneric } : m
                ),
              }
            : c
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#1E1411] text-[#F5EBE0]">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        isOpenMobile={isMobileSidebarOpen}
        isCollapsedDesktop={isDesktopCollapsed}
        t={t}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onToggleDesktop={() => setIsDesktopCollapsed((v) => !v)}
        onNewChat={handleNewChat}
        onSelectChat={(id) => {
          stopCurrentAudio();
          setActiveId(id);
        }}
        onDeleteChat={handleDeleteChat}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Chat Workspace */}
      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#1E1411]">
        <KbachPattern idSuffix="canvas" />

        {/* Header */}
        <header className="relative z-10 flex items-center justify-between border-b border-[#C89B62]/15 bg-[#1E1411]/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="rounded-lg p-1.5 text-[#A89588] hover:bg-[#3D2822] hover:text-[#F5EBE0] md:hidden cursor-pointer"
              aria-label={t.expandSidebar}
            >
              <Menu className="h-5 w-5" />
            </button>

            {isDesktopCollapsed && (
              <button
                type="button"
                onClick={() => setIsDesktopCollapsed(false)}
                className="hidden rounded-lg p-1.5 text-[#A89588] hover:bg-[#3D2822] hover:text-[#F5EBE0] md:inline-flex cursor-pointer"
                title={t.expandSidebar}
                aria-label={t.expandSidebar}
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[#F5EBE0] leading-tight">
                {t.appName}
              </h2>
              <p className="text-[11px] sm:text-xs text-[#A89588]">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Active Search Indicator Pill */}
          <button
            type="button"
            onClick={() =>
              setSettings((prev) => ({ ...prev, useSearch: !prev.useSearch }))
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
              settings.useSearch
                ? "border-[#C89B62]/60 bg-[#3D2822] text-[#D4A373]"
                : "border-[#C89B62]/20 bg-[#281B16] text-[#A89588] hover:text-[#F5EBE0]"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {settings.useSearch ? t.searchActive : t.searchInactive}
            </span>
          </button>
        </header>

        {/* Messages or Empty State */}
        <div className="relative z-10 flex-1 overflow-y-auto px-3 py-6 sm:px-6">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center text-center px-2">
                <div className="mb-5 h-20 w-20 overflow-hidden rounded-3xl border border-[#C89B62]/40 bg-[#281B16] shadow-xl">
                  <img
                    src="/avatar.png"
                    alt="Gemini Khmer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#F5EBE0]">
                  {t.emptyGreeting}
                </h3>
                <p className="mt-2 max-w-lg text-sm text-[#A89588]">
                  {t.emptySubtitle}
                </p>

                {/* 3 Clickable Starter Prompt Cards */}
                <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
                  {t.starters.map((starter, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(starter.prompt, [])}
                      className="group flex flex-col items-start rounded-2xl border border-[#C89B62]/20 bg-[#281B16]/90 p-4 text-left transition hover:border-[#C89B62]/60 hover:bg-[#3D2822]/80 cursor-pointer"
                    >
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#D4A373]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{starter.title}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#F5EBE0]/90 group-hover:text-[#F5EBE0]">
                        {starter.subtitle}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConversation.messages.map((msg, idx) => {
                const isLast = idx === activeConversation.messages.length - 1;
                return (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    isStreaming={isStreaming && isLast && msg.role === "model"}
                    isPlayingAudio={playingMessageId === msg.id}
                    isLoadingAudio={loadingAudioId === msg.id}
                    t={t}
                    onToggleAudio={handleToggleAudio}
                  />
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Composer */}
        <div className="relative z-10 bg-gradient-to-t from-[#1E1411] via-[#1E1411]/95 to-transparent">
          <Composer
            disabled={isStreaming}
            language={settings.language}
            t={t}
            onSend={handleSend}
          />
        </div>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        t={t}
        onClose={() => setIsSettingsOpen(false)}
        onUpdate={setSettings}
      />
    </div>
  );
}
