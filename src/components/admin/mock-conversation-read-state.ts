export const MOCK_CONVERSATION_READ_EVENT = "admin-conversation-read";

function storageKey(adminId: string, routeKey: string) {
  return `admin-read:${adminId}:${routeKey}`;
}

export function isMockConversationRead(adminId: string, routeKey: string) {
  return window.localStorage.getItem(storageKey(adminId, routeKey)) === "true";
}

export function markMockConversationRead(adminId: string, routeKey: string) {
  window.localStorage.setItem(storageKey(adminId, routeKey), "true");
  window.dispatchEvent(new Event(MOCK_CONVERSATION_READ_EVENT));
}
