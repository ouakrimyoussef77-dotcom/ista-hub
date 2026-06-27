"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { messagingService } from "@/services/messagingService";
import type { ConversationWithLastMessage, MessageWithSender, Message } from "@/services/messagingService";
import ConversationList from "@/components/messaging/ConversationList";
import MessageThread from "@/components/messaging/MessageThread";
import MessageInput from "@/components/messaging/MessageInput";
import NewConversationModal from "@/components/messaging/NewConversationModal";
import { toast } from "sonner";
import { MessageCircle, ChevronLeft, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { logger } from "@/lib/logger";

export default function MessagesClient() {
  const { user, profile } = useAuth();
  const supabase = createClient();
  const router = useRouter();

  const [conversations, setConversations] = useState<ConversationWithLastMessage[]>([]);
  const [selectedConv, setSelectedConv] = useState<ConversationWithLastMessage | null>(null);
  const [messages, setMessages] = useState<MessageWithSender[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [replyTo, setReplyTo] = useState<{ id: string; content: string; senderName: string } | null>(null);
  const [newConvOpen, setNewConvOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MessageWithSender[]>([]);
  const [searching, setSearching] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingTime = useRef<number>(0);

  const userId = user?.id ?? "";
  const isAdmin = profile?.role === "admin";

  const loadConversations = useCallback(async () => {
    if (!userId) return;
    setLoadingConvs(true);
    const convs = await messagingService.getConversations(supabase, userId);
    setConversations(convs);
    setLoadingConvs(false);
  }, [supabase, userId]);

  const loadMessages = useCallback(async (convId: string, before?: string) => {
    setLoadingMsgs(true);
    const msgs = await messagingService.getMessages(supabase, convId, {
      before,
      limit: 50,
    });
    if (before) {
      setMessages((prev) => [...msgs, ...prev]);
    } else {
      setMessages(msgs);
    }
    setHasMore(msgs.length >= 50);
    setLoadingMsgs(false);
    return msgs;
  }, [supabase]);

  const handleSelectConversation = useCallback(
    async (conv: ConversationWithLastMessage) => {
      setSelectedConv(conv);
      setMobileView("chat");
      setMessages([]);
      setHasMore(true);
      setReplyTo(null);
      const msgs = await loadMessages(conv.id);

      const messageIds = msgs
        .filter((m) => !m.read_by?.some((r) => r.user_id === userId))
        .map((m) => m.id);
      if (messageIds.length > 0) {
        await messagingService.markAsRead(supabase, conv.id, userId, messageIds);
      }
      await messagingService.markAsRead(supabase, conv.id, userId);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv.id ? { ...c, unread_count: 0 } : c
        )
      );
    },
    [supabase, userId, loadMessages]
  );

  const handleSend = async (content: string) => {
    if (!selectedConv) return;
    try {
      const msg = await messagingService.sendMessage(supabase, {
        conversation_id: selectedConv.id,
        sender_id: userId,
        content,
        reply_to: replyTo?.id ?? null,
      });
      if (msg) {
        const newMsg = { ...msg, sender: null, attachments: [], read_by: [], reply_to_message: null } as unknown as MessageWithSender;
        if (profile) {
          (newMsg as any).sender = { id: profile.id, full_name: profile.full_name, avatar_url: profile.avatar_url, role: profile.role };
        }
        setMessages((prev) => [...prev, newMsg]);
        setReplyTo(null);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === selectedConv.id
              ? { ...c, last_message: { id: msg.id, content, created_at: msg.created_at, sender_id: userId }, last_message_at: msg.created_at }
              : c
          )
        );
      }
    } catch {
      toast.error("Erreur lors de l'envoi du message");
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    const success = await messagingService.deleteMessage(supabase, messageId, userId);
    if (success) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, is_deleted: true, content: "" } : m
        )
      );
      toast.success("Message supprimé");
    } else {
      toast.error("Impossible de supprimer le message");
    }
  };

  const handleCreateConversation = async (memberIds: string[], title?: string) => {
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_ids: [userId, ...memberIds],
          title: title ?? null,
          is_group: memberIds.length > 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await loadConversations();
      const fullConv = await messagingService.getConversations(supabase, userId);
      const found = fullConv.find((c) => c.id === data.conversation.id);
      if (found) handleSelectConversation(found);
      toast.success("Conversation créée !");
    } catch (err: unknown) {
      toast.error("Erreur: " + (err as Error).message);
    }
  };

  const handleMessagesVisible = useCallback(
    async (messageIds: string[]) => {
      if (!selectedConv || messageIds.length === 0) return;
      await messagingService.markAsRead(supabase, selectedConv.id, userId, messageIds);
    },
    [selectedConv, supabase, userId]
  );

  const handleSearch = useCallback(async () => {
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/messages/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.results ?? []);
    } catch {
      toast.error("Erreur de recherche");
    } finally {
      setSearching(false);
    }
  }, [searchQuery]);

  const loadMore = useCallback(() => {
    if (!selectedConv || !hasMore || loadingMsgs) return;
    const oldest = messages[0];
    if (oldest) {
      loadMessages(selectedConv.id, oldest.created_at);
    }
  }, [selectedConv, hasMore, loadingMsgs, messages, loadMessages]);

  const handleTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastTypingTime.current < 2000) return; // Throttle to every 2s
    lastTypingTime.current = now;

    if (!selectedConv?.id || !channelRef.current || !profile) return;
    channelRef.current.send({
      type: "broadcast",
      event: "typing",
      payload: { user_id: userId, full_name: profile.full_name },
    });
  }, [selectedConv, profile, userId]);

  useEffect(() => {
    loadConversations();
    return () => {
      // Cleanup on unmount
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [loadConversations]);

  useEffect(() => {
    const saved = localStorage.getItem("ista_msg_conv");
    if (saved && !selectedConv) {
      const found = conversations.find(c => c.id === saved);
      if (found) {
        handleSelectConversation(found);
      } else if (!loadingConvs && conversations.length > 0) {
        localStorage.removeItem("ista_msg_conv");
      }
    }
  }, [conversations, selectedConv, loadingConvs, handleSelectConversation]);

  useEffect(() => {
    if (selectedConv) {
      localStorage.setItem("ista_msg_conv", selectedConv.id);
    } else {
      localStorage.removeItem("ista_msg_conv");
    }
  }, [selectedConv]);

  useEffect(() => {
    if (!selectedConv?.id) return;
    if (typeof window === "undefined" || typeof WebSocket === "undefined") return;
    if (!user) return;

    // Clean up any previous channel
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    setTypingUsers([]);

    const channelName = `messages:${selectedConv.id}`;

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${selectedConv.id}`,
        },
        async (payload) => {
          const newMsg = payload.new as any;
          if (newMsg.sender_id === userId) return;

          const { data: fullMsg } = await supabase
            .from("messages")
            .select(`
              *,
              sender:profiles!sender_id(id, full_name, avatar_url, role),
              attachments(id, file_name, file_size, file_type, file_url),
              reply_to_message:messages!reply_to(id, content, sender_id, sender:profiles!sender_id(full_name)),
              read_by:message_reads(user_id, read_at)
            `)
            .eq("id", newMsg.id)
            .single();

          if (fullMsg) {
            setMessages((prev: MessageWithSender[]) => {
              if ((prev as any[]).some((m: any) => m.id === (fullMsg as any).id)) return prev;
              return [...prev, fullMsg as unknown as MessageWithSender];
            });
            // Mark as read immediately if the conversation is open
            messagingService.markAsRead(supabase, selectedConv.id, userId, [newMsg.id]);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "message_reads",
        },
        (payload) => {
          const newRead = payload.new as any;
          if (newRead.user_id === userId) return;
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id === newRead.message_id) {
                const exists = m.read_by?.find((r) => r.user_id === newRead.user_id);
                if (!exists) {
                  return {
                    ...m,
                    read_by: [...(m.read_by || []), { user_id: newRead.user_id, read_at: newRead.read_at }],
                  };
                }
              }
              return m;
            })
          );
        }
      )
      .on(
        "broadcast",
        { event: "typing" },
        (payload) => {
          if (payload.payload.user_id !== userId) {
            setTypingUsers((prev) => {
              if (!prev.includes(payload.payload.full_name)) {
                return [...prev, payload.payload.full_name];
              }
              return prev;
            });
            // Clear existing timeout and set new one
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
              setTypingUsers((prev) => prev.filter((name) => name !== payload.payload.full_name));
              typingTimeoutRef.current = null;
            }, 3000);
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          logger.info(`Realtime subscribed to ${channelName}`);
        } else if (status === "CHANNEL_ERROR") {
          logger.error(`Realtime channel error on ${channelName}`);
          // Retry subscription after 3s on error
          setTimeout(() => {
            channel.subscribe();
          }, 3000);
        } else if (status === "TIMED_OUT") {
          logger.warn(`Realtime channel timed out on ${channelName}`);
          // Retry on timeout
          setTimeout(() => {
            channel.subscribe();
          }, 3000);
        }
      });

    channelRef.current = channel;

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      supabase.removeChannel(channel);
      if (channelRef.current === channel) {
        channelRef.current = null;
      }
    };
  }, [selectedConv?.id, supabase, user, userId]);

  const searchResultsGrouped = searchResults.reduce(
    (acc, msg) => {
      const conv = conversations.find((c) => c.id === msg.conversation_id);
      const key = conv?.title ?? conv?.other_member?.full_name ?? "Inconnu";
      if (!acc[key]) acc[key] = [];
      acc[key].push(msg);
      return acc;
    },
    {} as Record<string, MessageWithSender[]>
  );

  if (!user) return null;

  return (
    <div className="flex h-[calc(100vh-3.5rem-2rem)] rounded-2xl overflow-hidden border border-border bg-surface shadow-sm">
      {/* Left panel - Conversation list */}
      <div className={`w-full sm:w-[340px] border-r border-border flex flex-col ${mobileView === "chat" ? "hidden sm:flex" : "flex"}`}>
        <ConversationList
          conversations={conversations}
          selectedId={selectedConv?.id ?? null}
          onSelect={handleSelectConversation}
          onNewConversation={() => setNewConvOpen(true)}
          currentUserId={userId}
          loading={loadingConvs}
        />
      </div>

      {/* Center panel - Messages */}
      <div className={`flex-1 flex flex-col ${mobileView === "list" ? "hidden sm:flex" : "flex"}`}>
        {selectedConv ? (
          <>
            {/* Chat header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface/50">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileView("list")}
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
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {selectedConv.is_group
                      ? selectedConv.title
                      : selectedConv.other_member?.full_name ?? "Discussion"}
                  </h3>
                  <p className="text-[10px] text-text-muted">
                    {selectedConv.is_group
                      ? `${selectedConv.members.length} participants`
                      : selectedConv.other_member?.role === "admin"
                        ? "Administrateur"
                        : selectedConv.other_member?.role === "trainer"
                          ? "Formateur"
                          : selectedConv.other_member?.role === "club_leader"
                            ? "Club Leader"
                            : "Stagiaire"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {selectedConv.is_group && (
                  <button className="p-2 text-text-muted hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors cursor-pointer" aria-label="Membres">
                    <Users size={16} />
                  </button>
                )}
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2 text-text-muted hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors cursor-pointer"
                  aria-label="Rechercher"
                >
                  <Search size={16} />
                </button>
              </div>
            </div>

            {/* Search panel */}
            {searchOpen && (
              <div className="px-4 py-3 border-b border-border bg-surface-elevated/50">
                <div className="flex gap-2">
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="Rechercher dans la conversation..."
                    className="flex-1 h-8 px-3 text-xs rounded-lg bg-surface border border-input text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30"
                  />
                  <button
                    onClick={handleSearch}
                    disabled={searching}
                    className="px-3 h-8 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {searching ? "..." : "Chercher"}
                  </button>
                </div>
                {searchResults.length > 0 && (
                  <div className="mt-2 max-h-[200px] overflow-y-auto space-y-1">
                    {Object.entries(searchResultsGrouped).map(([convName, msgs]) => (
                      <div key={convName}>
                        <p className="text-[10px] font-semibold text-text-muted uppercase px-1 py-1">
                          {convName}
                        </p>
                        {msgs.map((msg) => (
                          <button
                            key={msg.id}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchResults([]);
                              setSearchQuery("");
                            }}
                            className="w-full flex items-start gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-elevated text-left transition-colors cursor-pointer"
                          >
                            <span className="text-xs text-text-secondary truncate flex-1">
                              {msg.sender?.full_name ?? "Inconnu"}: {msg.content}
                            </span>
                            <span className="text-[10px] text-text-muted shrink-0">
                              {new Date(msg.created_at).toLocaleDateString("fr-FR")}
                            </span>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <MessageThread
              messages={messages}
              loading={loadingMsgs}
              currentUserId={userId}
              onDelete={handleDeleteMessage}
              onReply={(msg) =>
                setReplyTo({
                  id: msg.id,
                  content: msg.content,
                  senderName: msg.sender?.full_name ?? "Inconnu",
                })
              }
              onLoadMore={loadMore}
              hasMore={hasMore}
              onMessagesVisible={handleMessagesVisible}
            />

            {typingUsers.length > 0 && (
              <div className="px-4 py-2 text-xs text-text-muted italic bg-surface-elevated/50 border-t border-border">
                {typingUsers.join(", ")} {typingUsers.length === 1 ? "est en train d'écrire..." : "sont en train d'écrire..."}
              </div>
            )}

            {/* Input */}
            <MessageInput
              onSend={handleSend}
              replyTo={replyTo}
              onCancelReply={() => setReplyTo(null)}
              onTyping={handleTyping}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <MessageCircle size={28} className="text-primary" />
            </div>
            <h3 className="text-base font-bold text-foreground mb-1">
              Vos Messages
            </h3>
            <p className="text-sm text-text-secondary max-w-xs mb-4">
              Sélectionnez une conversation ou commencez une nouvelle discussion
            </p>
            <button
              onClick={() => setNewConvOpen(true)}
              className="px-4 h-9 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-all cursor-pointer"
            >
              Nouveau message
            </button>
          </div>
        )}
      </div>

      <NewConversationModal
        open={newConvOpen}
        onClose={() => setNewConvOpen(false)}
        onCreate={handleCreateConversation}
        currentUserId={userId}
      />
    </div>
  );
}
