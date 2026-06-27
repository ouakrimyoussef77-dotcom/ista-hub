"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Sparkles, Send, X, Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Quand est mon prochain cours ?",
  "Quel est mon taux de présence ?",
  "Affiche mes notes.",
  "Quels événements cette semaine ?",
];

export default function AssistantModal() {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<QuickMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamContent, setStreamContent] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const convIdRef = useRef<string | null>(null);
  const idCounter = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamContent]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  const handleSend = async (text?: string) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || streaming || !user) return;

    setInput("");
    setStreaming(true);
    setStreamContent("");

    const userMsg: QuickMessage = {
      id: `u-${idCounter.current++}`,
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          conversation_id: convIdRef.current,
        }),
      });

      if (!res.ok) throw new Error("Erreur");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("Pas de flux");
      const decoder = new TextDecoder();
      let fullResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter(Boolean);

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.type === "text") {
              fullResponse += parsed.content;
              setStreamContent(fullResponse);
            } else if (parsed.type === "conv_id") {
              convIdRef.current = parsed.content;
            }
          } catch {
            fullResponse += line;
            setStreamContent(fullResponse);
          }
        }
      }

      if (fullResponse) {
        setMessages((prev) => [
          ...prev,
          { id: `a-${idCounter.current++}`, role: "assistant", content: fullResponse },
        ]);
        setStreamContent("");
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `a-${idCounter.current++}`, role: "assistant", content: "Désolé, une erreur est survenue. Veuillez réessayer." },
      ]);
    } finally {
      setStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!user) return null;

  return (
    <>
      {/* FAB button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-xl shadow-sky-500/30 hover:shadow-sky-500/40 hover:scale-105 transition-all duration-200 flex items-center justify-center cursor-pointer animate-fade-in"
          aria-label="Ouvrir l'assistant IA"
        >
          <Sparkles size={24} />
        </button>
      )}

      {/* Modal */}
      {open && (
        <div className="fixed bottom-6 right-6 z-40 w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-8rem)] rounded-2xl border border-border bg-surface shadow-2xl flex flex-col overflow-hidden animate-scale-in">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gradient-to-r from-sky-500/10 to-cyan-500/10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 flex items-center justify-center shadow-sm">
                <Sparkles size={14} className="text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">ISTA Assistant</h3>
                <p className="text-[10px] text-text-muted">Assistant académique IA</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-text-muted hover:text-foreground hover:bg-surface-elevated transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto scrollbar-thin px-3 py-3 space-y-3">
            {messages.length === 0 && !streaming && (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 flex items-center justify-center mb-3 shadow-md shadow-sky-500/20">
                  <Sparkles size={20} className="text-white" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">
                  Posez votre question
                </p>
                <p className="text-xs text-text-secondary mb-4">
                  Notes, présence, cours, événements...
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {QUICK_PROMPTS.map((p) => (
                    <button
                      key={p}
                      onClick={() => handleSend(p)}
                      className="px-2.5 py-1.5 rounded-lg bg-surface-elevated border border-border text-[11px] text-text-secondary hover:text-foreground hover:border-primary/30 transition-colors cursor-pointer"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex gap-2",
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
                    msg.role === "user"
                      ? "bg-gradient-to-br from-primary to-primary/70"
                      : "bg-gradient-to-br from-sky-500 to-cyan-500"
                  )}
                >
                  {msg.role === "user" ? (
                    <User size={11} className="text-white" />
                  ) : (
                    <Bot size={11} className="text-white" />
                  )}
                </div>
                <div
                  className={cn(
                    "max-w-[85%] px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words",
                    msg.role === "user"
                      ? "bg-primary text-white rounded-xl rounded-tr-sm"
                      : "bg-surface-elevated text-foreground rounded-xl rounded-tl-sm border border-border/50"
                  )}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {streaming && (
              <div className="flex gap-2">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm">
                  <Bot size={11} className="text-white" />
                </div>
                <div className="max-w-[85%] px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words bg-surface-elevated text-foreground rounded-xl rounded-tl-sm border border-border/50">
                  {streamContent || (
                    <div className="flex items-center gap-1">
                      <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  )}
                  {streamContent && <span className="inline-block w-1 h-3 bg-primary ml-0.5 animate-pulse" />}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border">
            <div className="flex items-end gap-1.5">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Votre question..."
                rows={1}
                disabled={streaming}
                className="flex-1 resize-none rounded-xl bg-surface-elevated border border-input px-3 py-2 text-xs text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30 transition-all min-h-[34px] max-h-[80px] disabled:opacity-50"
                onInput={(e) => {
                  const el = e.currentTarget;
                  el.style.height = "auto";
                  el.style.height = `${Math.min(el.scrollHeight, 80)}px`;
                }}
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || streaming}
                className="p-2 rounded-xl bg-primary text-white hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-95"
              >
                <Send size={14} />
              </button>
            </div>
            <p className="text-[9px] text-text-muted text-center mt-1.5">
              L&apos;assistant peut faire des erreurs. Vérifiez les informations importantes.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
