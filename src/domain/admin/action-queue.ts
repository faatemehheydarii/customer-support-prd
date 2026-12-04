import { normalizeFa } from "@/lib/format";
import type { MockAdminQueueItem } from "@/mocks/admin";

export type ActionQueueView = "all" | "needs-human" | "in-progress" | "closed";
export type ActionQueueAssigneeFilter = "all" | "unassigned" | "mine" | `admin:${string}`;

export type ActionQueueFilters = {
  view: ActionQueueView;
  assignee: ActionQueueAssigneeFilter;
  query: string;
};

function isClosedItem(item: MockAdminQueueItem): boolean {
  return (item.state === "S5" || item.state === "S6") && item.hasHumanHistory;
}

function matchesView(item: MockAdminQueueItem, view: ActionQueueView): boolean {
  if (view === "closed") return isClosedItem(item);
  if (view === "needs-human") return item.state === "S3";
  if (view === "in-progress") return item.state === "S4";
  return item.state === "S3" || item.state === "S4";
}

function matchesAssignee(item: MockAdminQueueItem, assignee: ActionQueueAssigneeFilter): boolean {
  if (assignee === "all") return true;
  if (assignee === "unassigned") return !item.assignee;
  if (assignee === "mine") return item.assignee?.isCurrentUser === true;
  return item.assignee?.id === assignee.slice("admin:".length);
}

function matchesQuery(item: MockAdminQueueItem, query: string): boolean {
  const normalizedQuery = normalizeFa(query);
  if (normalizedQuery.length < 2) return true;

  const searchableText = [
    item.conversationId,
    item.referralId,
    ...item.customerMessages,
    ...item.productNames,
    ...item.variantNames,
    ...item.sampleOrderIds,
  ]
    .map(normalizeFa)
    .join(" ");

  return searchableText.includes(normalizedQuery);
}

function compareQueueOrder(a: MockAdminQueueItem, b: MockAdminQueueItem, view: ActionQueueView): number {
  const aTime = new Date(view === "closed" ? a.closedAt ?? 0 : a.referralOpenedAt).getTime();
  const bTime = new Date(view === "closed" ? b.closedAt ?? 0 : b.referralOpenedAt).getTime();
  const timeOrder = view === "closed" ? bTime - aTime : aTime - bTime;
  return timeOrder || a.conversationId.localeCompare(b.conversationId);
}

export function filterActionQueue(items: MockAdminQueueItem[], filters: ActionQueueFilters): MockAdminQueueItem[] {
  return items
    .filter((item) => matchesView(item, filters.view))
    .filter((item) => matchesAssignee(item, filters.assignee))
    .filter((item) => matchesQuery(item, filters.query))
    .sort((a, b) => compareQueueOrder(a, b, filters.view));
}
