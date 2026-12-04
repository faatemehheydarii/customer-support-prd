import type { getSettings } from "@/server/store/settings";

export type SettingsData = Awaited<ReturnType<typeof getSettings>>;
export type SettingsSection = "threshold" | "hours" | "response" | "contact" | "capabilities" | "tone";
export type SaveSettingsResult = { ok: true } | { ok: false; error: string };
export type SaveSettings = (section: SettingsSection, patch: unknown) => Promise<SaveSettingsResult>;
