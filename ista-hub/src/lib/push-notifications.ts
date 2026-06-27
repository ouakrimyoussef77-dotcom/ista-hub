import { logger } from "./logger";

const PUBLIC_VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_KEY || "";

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return new Uint8Array([...rawData].map((char) => char.charCodeAt(0)));
}

export async function requestNotificationPermission(): Promise<NotificationPermission | null> {
  if (!("Notification" in window)) {
    logger.warn("This browser does not support notifications");
    return null;
  }

  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    logger.error("Error requesting notification permission:", err);
    return null;
  }
}

export async function subscribeToPushNotifications(): Promise<PushSubscription | null> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    logger.warn("Push notifications not supported");
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    const existingSubscription = await registration.pushManager.getSubscription();
    if (existingSubscription) {
      return existingSubscription;
    }

    if (!PUBLIC_VAPID_KEY) {
      logger.warn("VAPID key not configured");
      return null;
    }

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY) as unknown as BufferSource,
    });

    await saveSubscriptionToServer(subscription);

    return subscription;
  } catch (err) {
    logger.error("Error subscribing to push notifications:", err);
    return null;
  }
}

export async function unsubscribeFromPushNotifications(): Promise<boolean> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (!subscription) return true;

    await subscription.unsubscribe();

    await removeSubscriptionFromServer(subscription.endpoint);

    return true;
  } catch (err) {
    logger.error("Error unsubscribing from push notifications:", err);
    return false;
  }
}

async function saveSubscriptionToServer(subscription: PushSubscription): Promise<void> {
  try {
    await fetch("/api/notifications/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(subscription),
    });
  } catch (err) {
    logger.error("Error saving subscription to server:", err);
  }
}

async function removeSubscriptionFromServer(endpoint: string): Promise<void> {
  try {
    await fetch("/api/notifications/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint }),
    });
  } catch (err) {
    logger.error("Error removing subscription from server:", err);
  }
}

export function isInstalledAsPwa(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches;
}
