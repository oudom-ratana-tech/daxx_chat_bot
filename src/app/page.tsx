"use client";

import React, { useEffect, useRef, useState } from "react";
import { Globe, Menu, PanelLeftOpen, Sparkles } from "lucide-react";
import {
  ChatMessage as ChatMessageType,
  Conversation,
  GroundingSource,
  ImageAttachment,
} from "@/types/chat";
import { DICTIONARY } from "@/lib/i18n";
import { SOURCES_DELIMITER } from "@/lib/prompts";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import {
  createId,
  createMessage,
  useConversations,
} from "@/hooks/useConversations";
import { KbachPattern } from "@/components/KbachPattern";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { ToneSelector } from "@/components/ToneSelector";
import { Composer } from "@/components/Composer";
import { SettingsModal } from "@/components/SettingsModal";
import ChatIndicator from "@/components/IsOnlineComponent";

export default function HomePage() {
  const {
    conversations,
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
  } = useConversations();

  const {
    playingMessageId,
    loadingAudioId,
    previewingVoice,
    loadingPreviewVoice,
    toggleMessageAudio,
    toggleVoicePreview,
    stopAudio,
  } = useAudioPlayer();

  const [isStreaming, setIsStreaming] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = DICTIONARY[settings.language];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, isStreaming]);

  const streamAssistantReply = async (
    convId: string,
    botMessageId: string,
    historyForApi: ChatMessageType[]
  ) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: historyForApi.map((m) => ({
            role: m.role,
            text: m.text,
            attachments: m.attachments,
          })),
          useSearch: settings.useSearch,
          tone: settings.tone,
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
        if (!value) continue;

        accumulated += decoder.decode(value, { stream: true });

        const delimiterIdx = accumulated.indexOf(SOURCES_DELIMITER);
        let displayText = accumulated;
        let parsedSources: GroundingSource[] | undefined;

        if (delimiterIdx !== -1) {
          displayText = accumulated.slice(0, delimiterIdx);
          const rawJson = accumulated.slice(
            delimiterIdx + SOURCES_DELIMITER.length
          );
          try {
            parsedSources = JSON.parse(rawJson) as GroundingSource[];
          } catch {
            // wait for remaining chunks if JSON is incomplete
          }
        }

        updateConversationMessages(convId, (msgs) =>
          msgs.map((m) =>
            m.id === botMessageId
              ? {
                  ...m,
                  text: displayText,
                  ...(parsedSources ? { sources: parsedSources } : {}),
                }
              : m
          )
        );
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        console.error("Streaming chat error:", err);
        updateConversationMessages(convId, (msgs) =>
          msgs.map((m) =>
            m.id === botMessageId && !m.text
              ? { ...m, text: t.errorGeneric }
              : m
          )
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleStopGenerating = () => {
    abortRef.current?.abort();
  };

  const handleSend = async (text: string, attachments: ImageAttachment[]) => {
    if (isStreaming) return;

    const userMessage = createMessage("user", text, attachments);
    const botPlaceholder = createMessage("model");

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
        updatedAt: userMessage.createdAt,
      };
      historyForApi = [userMessage];
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(targetConvId);
    } else {
      const existing = conversations.find((c) => c.id === targetConvId);
      historyForApi = [...(existing?.messages ?? []), userMessage];
      updateConversationMessages(targetConvId, (msgs) => [
        ...msgs,
        userMessage,
        botPlaceholder,
      ]);
    }

    await streamAssistantReply(targetConvId, botPlaceholder.id, historyForApi);
  };

  const handleRegenerate = async () => {
    if (isStreaming || !activeConversation) return;
    const msgs = activeConversation.messages;
    if (msgs.length === 0) return;

    const lastMsg = msgs[msgs.length - 1];
    if (lastMsg.role !== "model") return;

    const historyWithoutLast = msgs.slice(0, -1);
    const botPlaceholder = createMessage("model");

    updateConversationMessages(activeConversation.id, () => [
      ...historyWithoutLast,
      botPlaceholder,
    ]);

    await streamAssistantReply(
      activeConversation.id,
      botPlaceholder.id,
      historyWithoutLast
    );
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
        onNewChat={() => {
          stopAudio();
          setActiveId(null);
        }}
        onSelectChat={(id) => {
          stopAudio();
          setActiveId(id);
        }}
        onRenameChat={renameConversation}
        onTogglePin={togglePinConversation}
        onDeleteChat={deleteConversation}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#1E1411]">
        <KbachPattern idSuffix="canvas" />

        {/* Header */}
        <header className="relative z-10 flex items-center justify-between border-b border-[#C89B62]/15 bg-[#1E1411]/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <ChatIndicator/>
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
              <div className="flex min-h-[58vh] flex-col items-center justify-center text-center px-2">
                <div className="mb-5 h-20 w-20 overflow-hidden rounded-3xl border border-[#C89B62]/40 bg-[#281B16] shadow-xl">
                  <img
                    src="/avatar.png"
                    alt="Daxx Avatar"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#F5EBE0]">
                  {t.emptyGreeting}
                </h3>
                <p className="mt-2 max-w-lg text-sm text-[#A89588]">
                  {t.emptySubtitle}
                </p>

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
                    fontSize={settings.fontSize}
                    isStreaming={isStreaming && isLast && msg.role === "model"}
                    isLastBot={isLast && msg.role === "model"}
                    isPlayingAudio={playingMessageId === msg.id}
                    isLoadingAudio={loadingAudioId === msg.id}
                    t={t}
                    onToggleAudio={(m) =>
                      toggleMessageAudio(m, settings.voiceName)
                    }
                    onRegenerate={handleRegenerate}
                  />
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Tone Selector & Composer */}
        <div className="relative z-10 bg-gradient-to-t from-[#1E1411] via-[#1E1411]/95 to-transparent">
          <ToneSelector
            activeTone={settings.tone}
            disabled={isStreaming}
            t={t}
            onSelect={(tone) => setSettings((prev) => ({ ...prev, tone }))}
          />
          <Composer
            isStreaming={isStreaming}
            language={settings.language}
            t={t}
            onSend={handleSend}
            onStop={handleStopGenerating}
          />
        </div>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        previewingVoice={previewingVoice}
        loadingPreviewVoice={loadingPreviewVoice}
        t={t}
        onClose={() => setIsSettingsOpen(false)}
        onUpdate={setSettings}
        onPreviewVoice={(voice) =>
          toggleVoicePreview(voice, t.previewVoiceSample)
        }
      />
    </div>
  );
}
