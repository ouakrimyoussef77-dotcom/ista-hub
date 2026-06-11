"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { notificationsService, DbNotification } from "@/services/notificationsService";
import { Bell, Check, CheckSquare, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

interface NotificationsClientProps {
  initialNotifications: DbNotification[];
}

export default function NotificationsClient({ initialNotifications }: NotificationsClientProps) {
  const { user } = useAuth();
  const supabase = createClient();
  const [notifications, setNotifications] = useState<DbNotification[]>(initialNotifications);

  // Real-time subscribe to new user notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`user-notifications-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newNotif = payload.new as DbNotification;
          setNotifications((prev) => [newNotif, ...prev]);
          toast.success(`Nouvelle notification : ${newNotif.title}`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, user]);

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationsService.markAsRead(supabase, id);
      setNotifications(
        notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      toast.success("Notification marquée comme lue.");
    } catch (err: unknown) {
      toast.error("Erreur: " + (err as Error).message);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!user) return;
    try {
      await notificationsService.markAllAsRead(supabase, user.id);
      setNotifications(notifications.map((n) => ({ ...n, is_read: true })));
      toast.success("Toutes les notifications ont été marquées comme lues.");
    } catch (err: unknown) {
      toast.error("Erreur: " + (err as Error).message);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Centre de Notifications"
        description="Restez informé des activités, inscriptions et opportunités publiées sur la plateforme."
        actions={
          unreadCount > 0 && (
            <Button onClick={handleMarkAllAsRead} variant="outline" size="sm" className="font-bold cursor-pointer border-border">
              <CheckSquare size={16} className="mr-1.5 text-sky-500" /> Tout marquer comme lu
            </Button>
          )
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-surface/90 border border-border rounded-[28px] p-6 shadow-sm backdrop-blur-md max-w-4xl"
      >
        {notifications.length === 0 ? (
          <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
            Vous n{`'`}avez aucune notification pour le moment.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "py-4 flex gap-4 items-start justify-between group transition-colors first:pt-0 last:pb-0",
                  !n.is_read && "bg-sky-500/5 px-3 rounded-2xl -mx-3 border-l-4 border-l-sky-500"
                )}
              >
                <div className="flex gap-3">
                  <div
                    className={cn(
                      "p-2.5 rounded-xl border shrink-0",
                      n.is_read
                        ? "bg-surface text-text-muted border-border"
                        : "bg-sky-500/10 text-sky-500 border-sky-400/20 shadow-sm shadow-sky-400/5"
                    )}
                  >
                    <Bell size={16} />
                  </div>
                  <div>
                    <p
                      className={cn(
                        "text-sm font-semibold text-foreground leading-relaxed",
                        !n.is_read && "font-black"
                      )}
                    >
                      {n.title}
                    </p>
                    <span className="text-[10px] text-text-muted font-bold flex items-center gap-1 mt-1.5 select-none">
                      <Calendar size={12} />
                      {new Date(n.created_at).toLocaleString("fr-FR")}
                    </span>
                  </div>
                </div>

                {!n.is_read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-xs font-semibold cursor-pointer text-sky-500 hover:bg-sky-500/10 rounded-lg"
                    onClick={() => handleMarkAsRead(n.id)}
                  >
                    <Check size={14} className="mr-1" /> Lire
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
