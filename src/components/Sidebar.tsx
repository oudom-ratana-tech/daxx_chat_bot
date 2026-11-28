"use client";

import React, { useState } from "react";
import {
  Check,
  History,
  MessageSquarePlus,
  PanelLeftClose,
  Pencil,
  Pin,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { Conversation } from "@/types/chat";
import { Dictionary } from "@/lib/i18n";
import { KbachPattern } from "./KbachPattern";
import { Logo } from "./Logo";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  isOpenMobile: boolean;
  isCollapsedDesktop: boolean;
  t: Dictionary;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onOpenSettings: () => void;
}

export function Sidebar({
  conversations,
  activeId,
  isOpenMobile,
  isCollapsedDesktop,
  t,
  onCloseMobile,
  onToggleDesktop,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onTogglePin,
  onDeleteChat,
  onOpenSettings,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const commitRename = (id: string) => {
    onRenameChat(id, draftTitle);
    setEditingId(null);
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#281B16] border-r border-[#C89B62]/15 transition-all duration-300 ease-in-out md:static md:z-auto ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${
          isCollapsedDesktop
            ? "md:w-0 md:overflow-hidden md:border-r-0"
            : "w-72"
        }`}
      >
        <div className="relative flex h-full w-72 flex-col overflow-hidden">
          <KbachPattern idSuffix="sidebar" />

          {/* Top Branding */}
          <div className="relative z-10 flex items-center justify-between px-4 pt-5 pb-4 border-b border-[#C89B62]/10">
            <div className="flex items-center gap-3">
              <Logo className="h-10 w-10 shrink-0" />
              <div className="leading-tight">
                <h1 className="text-base font-semibold text-[#F5EBE0] tracking-tight">
                  {t.appName}
                </h1>
                <p className="text-xs text-[#A89588]">{t.appSubtitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-[#A89588] hover:bg-[#3D2822] hover:text-[#F5EBE0] md:hidden"
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onToggleDesktop}
              className="hidden rounded-lg p-1.5 text-[#A89588] hover:bg-[#3D2822] hover:text-[#F5EBE0] md:inline-flex cursor-pointer"
              title={t.collapseSidebar}
              aria-label={t.collapseSidebar}
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="relative z-10 px-3 pt-4 pb-2">
            <button
              type="button"
              onClick={() => {
                onNewChat();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl bg-[#3D2822] px-3.5 py-2.5 text-sm font-medium text-[#F5EBE0] border border-[#C89B62]/30 shadow-sm transition hover:bg-[#4A312A] hover:border-[#C89B62]/60 cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4 text-[#D4A373]" />
              <span>{t.newChat}</span>
            </button>
          </div>

          {/* History Section */}
          <div className="relative z-10 flex items-center gap-2 px-4 pt-4 pb-2 text-xs font-medium uppercase tracking-wider text-[#A89588]">
            <History className="h-3.5 w-3.5 text-[#C89B62]" />
            <span>{t.history}</span>
          </div>

          <nav className="relative z-10 flex-1 overflow-y-auto px-3 pb-3 space-y-1">
            {conversations.length === 0 ? (
              <p className="px-3 py-4 text-xs text-[#A89588]/70 italic">
                {t.noHistory}
              </p>
            ) : (
              conversations.map((conv) => {
                const isActive = conv.id === activeId;
                const isEditing = editingId === conv.id;

                return (
                  <div
                    key={conv.id}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2 text-sm transition cursor-pointer ${
                      isActive
                        ? "bg-[#3D2822] text-[#F5EBE0] border border-[#C89B62]/35"
                        : "text-[#A89588] hover:bg-[#3D2822]/50 hover:text-[#F5EBE0] border border-transparent"
                    }`}
                    onClick={() => {
                      if (!isEditing) {
                        onSelectChat(conv.id);
                        onCloseMobile();
                      }
                    }}
                  >
                    {isEditing ? (
                      <div
                        className="flex flex-1 items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          autoFocus
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRename(conv.id);
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          onBlur={() => commitRename(conv.id)}
                          className="w-full rounded bg-[#1E1411] px-2 py-0.5 text-xs text-[#F5EBE0] focus:outline-none focus:ring-1 focus:ring-[#C89B62]"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(conv.id)}
                          className="rounded p-1 text-[#D4A373] hover:bg-[#1E1411]/60"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex min-w-0 flex-1 items-center gap-1.5 pr-1">
                          {conv.pinned && (
                            <Pin className="h-3 w-3 shrink-0 text-[#D4A373]" />
                          )}
                          <span className="truncate">{conv.title}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePin(conv.id);
                            }}
                            className={`rounded-md p-1 transition hover:bg-[#1E1411]/60 ${
                              conv.pinned
                                ? "text-[#D4A373]"
                                : "text-[#A89588] hover:text-[#D4A373]"
                            }`}
                            title={conv.pinned ? t.unpinChat : t.pinChat}
                            aria-label={conv.pinned ? t.unpinChat : t.pinChat}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(conv.id);
                              setDraftTitle(conv.title);
                            }}
                            className="rounded-md p-1 text-[#A89588] transition hover:bg-[#1E1411]/60 hover:text-[#D4A373]"
                            title={t.renameChat}
                            aria-label={t.renameChat}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteChat(conv.id);
                            }}
                            className="rounded-md p-1 text-[#A89588] transition hover:bg-[#1E1411]/60 hover:text-[#D4A373]"
                            title={t.deleteChat}
                            aria-label={t.deleteChat}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </nav>

          {/* Bottom Settings */}
          <div className="relative z-10 border-t border-[#C89B62]/15 p-3">
            <button
              type="button"
              onClick={() => {
                onOpenSettings();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#A89588] transition hover:bg-[#3D2822]/70 hover:text-[#F5EBE0] cursor-pointer"
            >
              <Settings className="h-4 w-4 text-[#C89B62]" />
              <span>{t.settings}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
