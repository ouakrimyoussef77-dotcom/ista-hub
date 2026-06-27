"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Sparkles, Send, Plus, Trash2, MessageSquare, Loader2, Bot, User, ChevronLeft, Search, Edit2, Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface StoredMessage {
  id: string;
  role: string;
  content: string;
}

interface Conversation {
  id: string;
  title: string;
  created_at: string;
  message_count: number;
}

const SUGGESTED_PROMPTS_BY_ROLE: Record<string, string[]> = {
  student: [
    "Quand est mon prochain cours ?",
    "Quel est mon taux de présence ?",
    "Affiche mes notes.",
    "Quels sont mes événements à venir ?",
    "Montre mes clubs.",
    "Quelles sont les opportunités disponibles ?",
  ],
  trainer: [
    "Quel est mon prochain cours ?",
    "Analyse les performances de ma classe.",
    "Quels étudiants ont une faible assiduité ?",
    "Quels événements arrivent cette semaine ?",
    "Affiche les statistiques de présence.",
  ],
  admin: [
    "Quelles sont les métriques de la plateforme ?",
    "Analyse l'engagement des utilisateurs.",
    "Détecte les anomalies de présence.",
    "Quels étudiants sont à risque ?",
    "Affiche les performances globales.",
    "Quels événements arrivent cette semaine ?",
  ],
};

export default function AssistantPage() {
  const { user, profile } = useAuth();
  const supabase = createClient();
  const router = useRouter();
  const role = profile?.role ?? "student";

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<string | null>(null);
  const [messages, setMessages] = useState<StoredMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamContent, setStreamContent] = useState("");
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const idCounter = useRef(0);

  const loadConversations = useCallback(async () => {
    if (!user) return;
    setLoadingConvs(true);
    try {
      const res = await fetch("/api/ai/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations ?? []);
      }
    } catch {
      // fallback
    } finally {
      setLoadingConvs(false);
    }
  }, [user]);

  const loadMessages = useCallback(async (convId: string) => {
    if (!user) return;
    setLoadingMsgs(true);
    setSelectedConv(convId);
    setMessages([]);
    try {
      const res = await fetch(`/api/ai/conversations/${convId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages ?? []);
      }
    } catch {
      // fallback
    } finally {
      setLoadingMsgs(false);
    }
  }, [user]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    const saved = localStorage.getItem("ista_ai_conv");
    if (saved && !selectedConv) {
      if (conversations.some(c => c.id === saved)) {
        loadMessages(saved);
        setShowSidebar(false);
      } else if (!loadingConvs && conversations.length > 0) {
        localStorage.removeItem("ista_ai_conv");
      }
    }
  }, [conversations, selectedConv, loadingConvs, loadMessages]);

  useEffect(() => {
    if (selectedConv) {
      localStorage.setItem("ista_ai_conv", selectedConv);
    } else {
      localStorage.removeItem("ista_ai_conv");
    }
  }, [selectedConv]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamContent]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || streaming || !user) return;

    setInput("");
    setStreaming(true);
    setStreamContent("");

    const userMsg: StoredMessage = {
      id: `user-${idCounter.current++}`,
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);

    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          conversation_id: selectedConv,
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erreur");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("Pas de flux");

      const decoder = new TextDecoder();
      let fullResponse = "";
      let newConvId = selectedConv;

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
              newConvId = parsed.content;
            } else if (parsed.type === "done") {
              // finished
            } else if (parsed.type === "error") {
              toast.error(parsed.content);
            }
          } catch {
            fullResponse += line;
            setStreamContent(fullResponse);
          }
        }
      }

      if (fullResponse) {
        const assistantMsg: StoredMessage = {
          id: `ai-${idCounter.current++}`,
          role: "assistant",
          content: fullResponse,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setStreamContent("");

        if (!selectedConv && newConvId) {
          setSelectedConv(newConvId);
          loadConversations();
        }
        if (newConvId && !selectedConv) {
          setSelectedConv(newConvId);
        }
        if (selectedConv) {
          loadConversations();
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        toast.error("Erreur de communication avec l'assistant");
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  };

  const handleNewConversation = () => {
    setSelectedConv(null);
    setMessages([]);
    setShowSidebar(false);
  };

  const handleSelectConversation = (convId: string) => {
    loadMessages(convId);
    setShowSidebar(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm("Supprimer cette conversation ?")) return;
    try {
      const res = await fetch(`/api/ai/conversations/${id}`, { method: "DELETE" });
      if (res.ok) {
        setConversations(prev => prev.filter(c => c.id !== id));
        if (selectedConv === id) handleNewConversation();
        toast.success("Conversation supprimée");
      }
    } catch {
      toast.error("Erreur de suppression");
    }
  };

  const handleRenameSubmit = async (e: React.MouseEvent | React.KeyboardEvent, id: string) => {
    e.stopPropagation();
    if (!editTitle.trim()) {
      setEditingConvId(null);
      return;
    }
    try {
      const res = await fetch(`/api/ai/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle }),
      });
      if (res.ok) {
        setConversations(prev => prev.map(c => c.id === id ? { ...c, title: editTitle } : c));
        toast.success("Conversation renommée");
      }
    } catch {
      toast.error("Erreur lors du renommage");
    } finally {
      setEditingConvId(null);
    }
  };

  const filteredConvs = conversations.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const suggestedPrompts = SUGGESTED_PROMPTS_BY_ROLE[role] ?? SUGGESTED_PROMPTS_BY_ROLE.student;

  return (
    <div className="flex h-[calc(100vh-3.5rem-2rem)] rounded-2xl overflow-hidden border border-border bg-surface shadow-sm">
      {/* Sidebar */}
      <div className={`w-[280px] border-r border-border flex flex-col bg-surface/50 ${showSidebar ? "flex" : "hidden sm:flex"}`}>
        <div className="p-3 border-b border-border space-y-3">
          <button
            onClick={handleNewConversation}
            className="w-full flex items-center justify-center gap-2 h-9 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-all cursor-pointer"
          >
            <Plus size={16} />
            Nouvelle discussion
          </button>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8 pl-9 pr-3 rounded-lg bg-surface-elevated border border-border text-xs text-foreground placeholder:text-text-muted focus:outline-none focus:border-primary/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {loadingConvs ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 bg-surface-elevated rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredConvs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <MessageSquare size={28} className="text-text-muted mb-2" />
              <p className="text-sm text-text-secondary">{conversations.length === 0 ? "Aucune conversation" : "Aucun résultat"}</p>
            </div>
          ) : (
            filteredConvs.map((conv) => (
              <div
                key={conv.id}
                onClick={() => {
                  if (editingConvId !== conv.id) handleSelectConversation(conv.id);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2.5 text-left transition-colors cursor-pointer border-l-2 group",
                  selectedConv === conv.id
                    ? "bg-primary/5 border-l-primary"
                    : "border-l-transparent hover:bg-surface-elevated"
                )}
              >
                <Bot size={14} className="shrink-0 text-text-muted" />
                <div className="min-w-0 flex-1">
                  {editingConvId === conv.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit(e, conv.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full h-6 px-1.5 text-sm bg-surface border border-primary/50 rounded outline-none"
                      />
                      <button onClick={(e) => handleRenameSubmit(e, conv.id)} className="p-1 text-success hover:bg-success/10 rounded">
                        <Check size={12} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setEditingConvId(null); }} className="p-1 text-text-muted hover:bg-surface rounded">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-foreground truncate">{conv.title}</p>
                      <p className="text-[10px] text-text-muted">
                        {conv.message_count} message{conv.message_count !== 1 ? "s" : ""}
                      </p>
                    </>
                  )}
                </div>
                {editingConvId !== conv.id && (
                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingConvId(conv.id); setEditTitle(conv.title); }}
                      className="p-1.5 text-text-muted hover:text-foreground rounded-md hover:bg-surface"
                      title="Renommer"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, conv.id)}
                      className="p-1.5 text-text-muted hover:text-destructive rounded-md hover:bg-destructive/10"
                      title="Supprimer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {selectedConv || messages.length > 0 ? (
          <>
            {/* Header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <button
                onClick={() => setShowSidebar(true)}
                className="sm:hidden p-1 text-text-muted hover:text-foreground cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => {
                  if (window.history.length > 2) {
                    router.back();
                  } else {
                    router.push('/dashboard');
                  }
                }}
                className="hidden sm:flex p-1 text-text-muted hover:text-foreground cursor-pointer"
                title="Retour"
              >
                <ChevronLeft size={20} />
              </button>
              <Bot size={16} className="text-primary" />
              <span className="text-sm font-semibold text-foreground">ISTA Assistant</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-4">
              {loadingMsgs ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className={cn("flex gap-3", i % 2 !== 0 ? "flex-row-reverse" : "flex-row")}>
                      <div className="w-8 h-8 rounded-lg bg-surface-elevated animate-pulse shrink-0" />
                      <div className={cn("h-16 rounded-2xl bg-surface-elevated animate-pulse", i % 2 !== 0 ? "w-3/4 rounded-tr-md" : "w-1/2 rounded-tl-md")} />
                    </div>
                  ))}
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex gap-3",
                      msg.role === "user" ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div
                      className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
                        msg.role === "user"
                          ? "bg-gradient-to-br from-primary to-primary/70"
                          : "bg-gradient-to-br from-sky-500 to-cyan-500"
                      )}
                    >
                      {msg.role === "user" ? (
                        <User size={14} className="text-white" />
                      ) : (
                        <Bot size={14} className="text-white" />
                      )}
                    </div>
                    <div
                      className={cn(
                        "max-w-[75%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words",
                        msg.role === "user"
                          ? "bg-primary text-white rounded-2xl rounded-tr-md"
                          : "bg-surface-elevated text-foreground rounded-2xl rounded-tl-md border border-border/50"
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))
              )}

              {streaming && streamContent && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm">
                    <Bot size={14} className="text-white" />
                  </div>
                  <div className="max-w-[75%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words bg-surface-elevated text-foreground rounded-2xl rounded-tl-md border border-border/50">
                    {streamContent}
                    <span className="inline-block w-1.5 h-4 bg-primary ml-0.5 animate-pulse" />
                  </div>
                </div>
              )}

              {streaming && !streamContent && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm">
                    <Bot size={14} className="text-white" />
                  </div>
                  <div className="flex items-center gap-1 px-4 py-3 bg-surface-elevated rounded-2xl rounded-tl-md border border-border/50">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border">
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Posez une question à l'assistant..."
                    rows={1}
                    disabled={streaming}
                    className="w-full resize-none rounded-xl bg-surface-elevated border border-input px-4 py-2.5 text-sm text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30 transition-all min-h-[40px] max-h-[120px] disabled:opacity-50"
                    onInput={(e) => {
                      const el = e.currentTarget;
                      el.style.height = "auto";
                      el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
                    }}
                  />
                </div>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || streaming}
                  className="p-2.5 rounded-xl bg-primary text-white hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-95"
                  aria-label="Envoyer"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Empty state */}
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500 flex items-center justify-center mb-4 shadow-lg shadow-sky-500/20">
                <Sparkles size={28} className="text-white" />
              </div>
              <h2 className="text-xl font-extrabold text-foreground mb-2">
                ISTA Assistant
              </h2>
              <p className="text-sm text-text-secondary max-w-md mb-6">
                Votre assistant académique intelligent. Posez des questions sur vos cours,
                notes, présence, clubs, et plus encore.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => {
                      setInput(prompt);
                      inputRef.current?.focus();
                    }}
                    className="text-left px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border text-sm text-text-secondary hover:text-foreground hover:border-primary/30 hover:bg-primary/[0.02] transition-all cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border">
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Posez une question à l'assistant..."
                    rows={1}
                    disabled={streaming}
                    className="w-full resize-none rounded-xl bg-surface-elevated border border-input px-4 py-2.5 text-sm text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30 transition-all min-h-[40px] max-h-[120px] disabled:opacity-50"
                    onInput={(e) => {
                      const el = e.currentTarget;
                      el.style.height = "auto";
                      el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
                    }}
                  />
                </div>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || streaming}
                  className="p-2.5 rounded-xl bg-primary text-white hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-95"
                  aria-label="Envoyer"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
