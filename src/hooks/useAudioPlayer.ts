"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChatMessage, VoiceName } from "@/types/chat";

export function useAudioPlayer() {
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [previewingVoice, setPreviewingVoice] = useState<VoiceName | null>(null);
  const [loadingPreviewVoice, setLoadingPreviewVoice] =
    useState<VoiceName | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingMessageId(null);
    setPreviewingVoice(null);
  }, []);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      stopAudio();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, [stopAudio]);

  const fetchAndCache = async (
    cacheKey: string,
    text: string,
    voiceName: VoiceName
  ): Promise<string> => {
    const existing = cacheRef.current.get(cacheKey);
    if (existing) return existing;

    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voiceName }),
    });

    if (!res.ok) {
      throw new Error("TTS request failed");
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    cacheRef.current.set(cacheKey, url);
    return url;
  };

  const playUrl = (url: string) => {
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = stopAudio;
    audio.onerror = stopAudio;
    return audio.play();
  };

  const toggleMessageAudio = async (
    message: ChatMessage,
    voiceName: VoiceName
  ) => {
    if (playingMessageId === message.id) {
      stopAudio();
      return;
    }

    stopAudio();
    const cacheKey = `${message.id}:${voiceName}`;

    if (cacheRef.current.has(cacheKey)) {
      try {
        setPlayingMessageId(message.id);
        await playUrl(cacheRef.current.get(cacheKey)!);
      } catch (err) {
        console.error("Audio playback error:", err);
        stopAudio();
      }
      return;
    }

    setLoadingAudioId(message.id);
    try {
      const url = await fetchAndCache(cacheKey, message.text, voiceName);
      setPlayingMessageId(message.id);
      await playUrl(url);
    } catch (err) {
      console.error("Audio playback error:", err);
      stopAudio();
    } finally {
      setLoadingAudioId(null);
    }
  };

  const toggleVoicePreview = async (
    voiceName: VoiceName,
    sampleText: string
  ) => {
    if (previewingVoice === voiceName) {
      stopAudio();
      return;
    }

    stopAudio();
    const cacheKey = `preview:${voiceName}:${sampleText}`;

    if (cacheRef.current.has(cacheKey)) {
      try {
        setPreviewingVoice(voiceName);
        await playUrl(cacheRef.current.get(cacheKey)!);
      } catch {
        stopAudio();
      }
      return;
    }

    setLoadingPreviewVoice(voiceName);
    try {
      const url = await fetchAndCache(cacheKey, sampleText, voiceName);
      setPreviewingVoice(voiceName);
      await playUrl(url);
    } catch (err) {
      console.error("Voice preview error:", err);
      stopAudio();
    } finally {
      setLoadingPreviewVoice(null);
    }
  };

  return {
    playingMessageId,
    loadingAudioId,
    previewingVoice,
    loadingPreviewVoice,
    toggleMessageAudio,
    toggleVoicePreview,
    stopAudio,
  };
}
