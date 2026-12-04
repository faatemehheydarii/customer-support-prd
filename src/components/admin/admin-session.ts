"use client";

import { useSyncExternalStore } from "react";

export const ADMIN_SESSION_MARKER = "admin-session-active";

let sessionExpiredSnapshot = false;
const subscribers = new Set<() => void>();

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const wasActive = window.sessionStorage.getItem(ADMIN_SESSION_MARKER) === "true";
  if (wasActive) {
    window.sessionStorage.removeItem(ADMIN_SESSION_MARKER);
    sessionExpiredSnapshot = true;
  }
  subscribers.add(callback);
  if (wasActive) callback();
  return () => subscribers.delete(callback);
}

function getSnapshot() {
  return sessionExpiredSnapshot;
}

function getServerSnapshot() {
  return false;
}

export function useAdminSessionExpired() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function markAdminSessionActive() {
  window.sessionStorage.setItem(ADMIN_SESSION_MARKER, "true");
}

export function resetAdminSessionExpired() {
  if (!sessionExpiredSnapshot) return;
  sessionExpiredSnapshot = false;
  subscribers.forEach((callback) => callback());
}

export function clearAdminSessionMarker() {
  window.sessionStorage.removeItem(ADMIN_SESSION_MARKER);
}
