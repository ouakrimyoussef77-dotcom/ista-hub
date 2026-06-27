"use client";

import { useEffect, useRef, useCallback } from "react";
import { Trash2, Reply, Check, CheckCheck } from "lucide-react";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { MessageWithSender } from "@/services/messagingService";

interface MessageThreadProps {
  messages: MessageWithSender[];
  loading?: boolean;
  currentUserId: string;
  onDelete: (messageId: string) => void;
  onReply: (message: MessageWithSender) => void;
  onLoadMore: () => void;
  hasMore?: boolean;
  onMessagesVisible: (messageIds: string[]) => void;
}

export default function MessageThread({
  messages,
  loading,
  currentUserId,
  onDelete,
  onReply,
  onLoadMore,
  hasMore,
  onMessagesVisible,
}: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const scrollToBottom = useCallback((smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => {
    scrollToBottom(false);
  }, [messages.length, scrollToBottom]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleIds = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target.getAttribute("data-message-id"))
          .filter(Boolean) as string[];

        if (visibleIds.length > 0) {
          onMessagesVisible(visibleIds);
        }
      },
      { root: containerRef.current, threshold: 0.5 }
    );

    messageRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [messages, onMessagesVisible]);

  useEffect(() => {
    const el = topRef.current;
    if (!el || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, onLoadMore]);

  const handleDelete = (messageId: string) => {
    if (window.confirm("Supprimer ce message ?")) {
      onDelete(messageId);
    }
  };

  const groupByDate = (msgs: MessageWithSender[]) => {
    const groups: { date: string; messages: MessageWithSender[] }[] = [];
    for (const msg of msgs) {
      const dateKey = new Date(msg.created_at).toLocaleDateString("fr-FR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const last = groups[groups.length - 1];
      if (last && last.date === dateKey) {
        last.messages.push(msg);
      } else {
        groups.push({ date: dateKey, messages: [msg] });
      }
    }
    return groups;
  };

  const groupedMessages = groupByDate(messages);

  if (loading && messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-sm text-text-muted">Chargement des messages...</span>
        </div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center p-6">
          <p className="text-sm text-text-secondary">
            Aucun message. Commencez la conversation !
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-1"
    >
      {hasMore && (
        <div ref={topRef} className="flex justify-center py-2">
          <button
            onClick={onLoadMore}
            className="text-xs text-primary hover:underline cursor-pointer"
          >
            Charger plus
          </button>
        </div>
      )}

      {groupedMessages.map((group) => (
        <div key={group.date}>
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[10px] font-medium text-text-muted uppercase tracking-wider select-none">
              {group.date}
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {group.messages.map((msg, idx) => {
            const isOwn = msg.sender_id === currentUserId;
            const prevMsg = idx > 0 ? group.messages[idx - 1] : null;
            const isSameSender = prevMsg?.sender_id === msg.sender_id;
            const showAvatar = !isSameSender || isOwn;
            const timeDiff =
              prevMsg &&
              new Date(msg.created_at).getTime() - new Date(prevMsg.created_at).getTime() >
                5 * 60 * 1000;
            const showHeader = !isSameSender || !!timeDiff;

            return (
              <div
                key={msg.id}
                ref={(el) => {
                  if (el) messageRefs.current.set(msg.id, el);
                }}
                data-message-id={msg.id}
                className={cn(
                  "group flex gap-3 px-2 py-1 rounded-lg hover:bg-surface-elevated/50 transition-colors relative",
                  isOwn ? "flex-row-reverse" : "flex-row"
                )}
              >
                {showHeader && !isOwn && (
                  <div className="w-8 shrink-0">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-sm">
                      <span className="text-white font-bold text-xs select-none">
                        {(msg.sender?.full_name ?? "?").charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                )}
                {showHeader && isOwn && <div className="w-8 shrink-0" />}
                {!showHeader && <div className="w-8 shrink-0" />}

                <div className={cn("flex-1 min-w-0 max-w-[75%]", isOwn && "flex flex-col items-end")}>
                  {showHeader && (
                    <div className={cn("flex items-center gap-2 mb-0.5", isOwn && "flex-row-reverse")}>
                      <span className="text-xs font-semibold text-foreground">
                        {isOwn ? "Vous" : (msg.sender?.full_name ?? "Inconnu")}
                      </span>
                      <span className="text-[10px] text-text-muted">
                        {new Date(msg.created_at).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  )}

                  {msg.reply_to_message && (
                    <div
                      className={cn(
                        "flex items-center gap-1.5 mb-1 px-2 py-1 rounded bg-surface-elevated border-l-2 border-primary/40 text-xs text-text-muted max-w-full",
                        isOwn && "flex-row-reverse border-l-0 border-r-2"
                      )}
                    >
                      <Reply size={10} className="shrink-0" />
                      <span className="truncate">
                        {msg.reply_to_message.sender?.full_name ?? "Inconnu"}:{" "}
                        {msg.reply_to_message.content}
                      </span>
                    </div>
                  )}

                  <div
                    className={cn(
                      "px-3 py-2 text-sm leading-relaxed break-words",
                      msg.is_deleted && "italic text-text-muted text-xs",
                      isOwn
                        ? "bg-primary text-white rounded-2xl rounded-tr-md"
                        : "bg-surface-elevated text-foreground rounded-2xl rounded-tl-md border border-border/50"
                    )}
                  >
                    {msg.is_deleted ? "Message supprimé" : msg.content}
                  </div>

                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className={cn("flex flex-wrap gap-1.5 mt-1", isOwn && "justify-end")}>
                      {msg.attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-surface-elevated border border-border text-[11px] text-text-secondary hover:text-foreground hover:border-primary/30 transition-colors"
                        >
                          <span className="truncate max-w-[120px]">{att.file_name}</span>
                          <span className="text-text-muted">
                            ({Math.round(att.file_size / 1024)}Ko)
                          </span>
                        </a>
                      ))}
                    </div>
                  )}

                  <div className={cn("flex items-center gap-2 mt-0.5", isOwn && "flex-row-reverse")}>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!msg.is_deleted && (
                        <>
                          <button
                            onClick={() => onReply(msg)}
                            className="p-1 rounded text-text-muted hover:text-text-secondary hover:bg-surface-elevated transition-colors cursor-pointer"
                            aria-label="Répondre"
                          >
                            <Reply size={12} />
                          </button>
                          {isOwn && (
                            <button
                              onClick={() => handleDelete(msg.id)}
                              className="p-1 rounded text-text-muted hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                              aria-label="Supprimer"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    {isOwn && !msg.is_deleted && (
                      <span className="text-[10px] text-text-muted">
                        {msg.read_by && msg.read_by.length > 0 ? (
                          <CheckCheck size={12} className="text-primary" />
                        ) : (
                          <Check size={12} />
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {loading && (
        <div className="flex justify-center py-3">
          <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
