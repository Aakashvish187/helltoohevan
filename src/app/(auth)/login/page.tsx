import { redirect } from "next/navigation";

// Login page removed — app uses PIN-only access.
export default function LoginPage() {
  redirect("/");
}
