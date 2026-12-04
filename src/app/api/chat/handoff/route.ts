import { browserToken } from "@/server/chat/token";
import { requestHuman } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";

export async function POST() {
  const token = await browserToken(true);
  return viewAfter(await requestHuman(token!.id));
}
