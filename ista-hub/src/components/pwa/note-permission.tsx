"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { requestNotificationPermission, subscribeToPushNotifications, unsubscribeFromPushNotifications } from "@/lib/push-notifications";
import { toast } from "sonner";

export default function NotificationPermission() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if ("Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const handleEnable = useCallback(async () => {
    setLoading(true);
    try {
      const result = await requestNotificationPermission();
      if (result === "granted") {
        const subscription = await subscribeToPushNotifications();
        if (subscription) {
          setPermission("granted");
          toast.success("Notifications activées");
        }
      } else if (result === "denied") {
        setPermission("denied");
        toast.error("Les notifications ont été bloquées par votre navigateur");
      }
    } catch (err) {
      toast.error("Erreur lors de l'activation des notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDisable = useCallback(async () => {
    setLoading(true);
    try {
      await unsubscribeFromPushNotifications();
      setPermission("default");
      toast.success("Notifications désactivées");
    } catch {
      toast.error("Erreur lors de la désactivation des notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  if (permission === "denied") {
    return (
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/20 text-xs text-amber-400">
        <BellOff className="w-4 h-4 shrink-0" />
        <span>Notifications bloquées. Modifiez vos paramètres navigateur.</span>
      </div>
    );
  }

  return (
    <button
      onClick={permission === "granted" ? handleDisable : handleEnable}
      disabled={loading}
      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border hover:border-sky-400/30 text-xs font-semibold text-text-secondary hover:text-sky-400 transition-all cursor-pointer disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : permission === "granted" ? (
        <Bell className="w-4 h-4 text-sky-400" />
      ) : (
        <Bell className="w-4 h-4" />
      )}
      {permission === "granted" ? "Notifications activées" : "Activer les notifications"}
    </button>
  );
}
