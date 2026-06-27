"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, X } from "lucide-react";

interface MessageInputProps {
  onSend: (content: string) => void;
  replyTo: { id: string; content: string; senderName: string } | null;
  onCancelReply: () => void;
  disabled?: boolean;
  onTyping?: () => void;
}

export default function MessageInput({
  onSend,
  replyTo,
  onCancelReply,
  disabled,
  onTyping,
}: MessageInputProps) {
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [replyTo]);

  const handleSubmit = () => {
    const trimmed = content.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setContent("");
    setAttachments([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setAttachments((prev) => [...prev, ...files].slice(0, 5));
    e.target.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="border-t border-border bg-surface/80 p-3">
      {replyTo && (
        <div className="flex items-center gap-2 mb-2 px-3 py-1.5 rounded-lg bg-surface-elevated border-l-2 border-primary">
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-primary">
              Réponse à {replyTo.senderName}
            </span>
            <p className="text-xs text-text-secondary truncate">{replyTo.content}</p>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 rounded text-text-muted hover:text-foreground hover:bg-surface/50 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {attachments.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-surface-elevated border border-border text-xs"
            >
              <span className="text-text-muted">{file.name}</span>
              <button
                onClick={() => removeAttachment(idx)}
                className="text-text-muted hover:text-danger transition-colors cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              onTyping?.();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Écrivez un message..."
            rows={1}
            disabled={disabled}
            className="w-full resize-none rounded-xl bg-surface-elevated border border-input px-4 py-2.5 text-sm text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30 transition-all min-h-[40px] max-h-[120px] disabled:opacity-50"
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
            }}
          />
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="p-2.5 rounded-xl text-text-muted hover:text-foreground hover:bg-surface-elevated transition-colors cursor-pointer disabled:opacity-50"
          aria-label="Joindre un fichier"
        >
          <Paperclip size={18} />
        </button>

        <button
          onClick={handleSubmit}
          disabled={!content.trim() || disabled}
          className="p-2.5 rounded-xl bg-primary text-white hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-95"
          aria-label="Envoyer"
        >
          <Send size={18} />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          multiple
          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip"
        />
      </div>
    </div>
  );
}
