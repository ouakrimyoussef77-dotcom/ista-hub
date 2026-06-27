"use client";

import { useState } from "react";
import { Search, Plus, MessageCircle, Users, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import type { ConversationWithLastMessage } from "@/services/messagingService";

interface ConversationListProps {
  conversations: ConversationWithLastMessage[];
  selectedId: string | null;
  onSelect: (conv: ConversationWithLastMessage) => void;
  onNewConversation: () => void;
  currentUserId: string;
  loading?: boolean;
}

export default function ConversationList({
  conversations,
  selectedId,
  onSelect,
  onNewConversation,
  currentUserId,
  loading,
}: ConversationListProps) {
  const [search, setSearch] = useState("");

  const filtered = conversations.filter((conv) => {
    const q = search.toLowerCase();
    if (!q) return true;
    if (conv.title?.toLowerCase().includes(q)) return true;
    if (conv.other_member?.full_name?.toLowerCase().includes(q)) return true;
    return false;
  });

  const directMessages = filtered.filter((c) => !c.is_group);
  const groups = filtered.filter((c) => c.is_group && !c.club_id);
  const clubs = filtered.filter((c) => c.club_id);

  return (
    <div className="flex flex-col h-full bg-surface/50">
      <div className="p-3 border-b border-border space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">Messages</h2>
          <button
            onClick={onNewConversation}
            className="p-1.5 rounded-lg hover:bg-surface-elevated text-text-secondary hover:text-foreground transition-colors cursor-pointer"
            aria-label="Nouvelle conversation"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher..."
            className="w-full h-8 pl-8 pr-3 text-xs rounded-lg bg-surface-elevated border border-input text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-surface-elevated shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-24 bg-surface-elevated rounded" />
                  <div className="h-2.5 w-32 bg-surface-elevated/60 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <MessageCircle size={32} className="text-text-muted mb-3" />
            <p className="text-sm text-text-secondary">Aucune conversation</p>
            <button
              onClick={onNewConversation}
              className="mt-2 text-xs text-primary hover:underline cursor-pointer"
            >
              Commencer une discussion
            </button>
          </div>
        ) : (
          <>
            {directMessages.length > 0 && (
              <Section label="Messages directs">
                {directMessages.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isSelected={conv.id === selectedId}
                    onSelect={() => onSelect(conv)}
                    currentUserId={currentUserId}
                  />
                ))}
              </Section>
            )}
            {groups.length > 0 && (
              <Section label="Groupes">
                {groups.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isSelected={conv.id === selectedId}
                    onSelect={() => onSelect(conv)}
                    currentUserId={currentUserId}
                  />
                ))}
              </Section>
            )}
            {clubs.length > 0 && (
              <Section label="Clubs">
                {clubs.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isSelected={conv.id === selectedId}
                    onSelect={() => onSelect(conv)}
                    currentUserId={currentUserId}
                  />
                ))}
              </Section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="pt-2">
      <span className="px-3 text-[10px] font-semibold text-text-muted uppercase tracking-widest select-none">
        {label}
      </span>
      {children}
    </div>
  );
}

function ConversationItem({
  conversation,
  isSelected,
  onSelect,
  currentUserId,
}: {
  conversation: ConversationWithLastMessage;
  isSelected: boolean;
  onSelect: () => void;
  currentUserId: string;
}) {
  const hasUnread = conversation.unread_count > 0;
  const lastMsg = conversation.last_message;
  const isOwnLastMsg = lastMsg?.sender_id === currentUserId;

  let avatar: React.ReactNode;
  if (conversation.is_group || conversation.club_id) {
    avatar = (
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
        {conversation.club_id ? (
          <Hash size={16} className="text-primary" />
        ) : (
          <Users size={16} className="text-primary" />
        )}
      </div>
    );
  } else if (conversation.other_member?.avatar_url) {
    avatar = (
      <img
        src={conversation.other_member.avatar_url}
        alt=""
        className="w-10 h-10 rounded-xl object-cover shrink-0"
      />
    );
  } else {
    const name = conversation.other_member?.full_name ?? conversation.title ?? "?";
    avatar = (
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
        <span className="text-white font-bold text-sm select-none">
          {name.charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }

  const displayName = conversation.is_group
    ? conversation.title
    : conversation.other_member?.full_name ?? conversation.title ?? "Utilisateur";

  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all duration-150 cursor-pointer",
        isSelected
          ? "bg-primary/10 border-l-2 border-primary"
          : "hover:bg-surface-elevated border-l-2 border-transparent"
      )}
    >
      {avatar}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "text-sm truncate",
              hasUnread ? "font-bold text-foreground" : "font-medium text-text-secondary"
            )}
          >
            {displayName}
          </span>
          {lastMsg && (
            <span className="text-[10px] text-text-muted shrink-0">
              {formatRelativeTime(lastMsg.created_at)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <span className="text-xs text-text-muted truncate">
            {lastMsg
              ? `${isOwnLastMsg ? "Vous: " : ""}${lastMsg.content}`
              : "Aucun message"}
          </span>
          {hasUnread && (
            <span className="shrink-0 w-4 h-4 rounded-full bg-primary text-[9px] font-bold text-white flex items-center justify-center shadow-sm shadow-primary/30">
              {conversation.unread_count > 9 ? "9+" : conversation.unread_count}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
