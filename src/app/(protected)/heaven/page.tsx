import { redirect } from "next/navigation";

// Heaven is now accessed only through the PIN gate on the root page.
// This route still exists for deep-link hygiene but redirects home.
export default function HeavenPage() {
  redirect("/");
}
