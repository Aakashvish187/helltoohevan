import { redirect } from "next/navigation";

// Pin gate is now embedded in the root page via AppContext state machine.
export default function PinGatePage() {
  redirect("/");
}
