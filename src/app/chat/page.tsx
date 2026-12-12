import { redirect } from "next/navigation";

// v2 address → the v3 web app (DEC-354).
export default function ChatPage() {
  redirect("/app");
}
