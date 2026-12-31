import { Suspense } from "react";
import AuthForm from "../_components/auth-form";

export const metadata = { title: "Log in | Phrase" };

export default function LoginPage() {
  return <Suspense fallback={<p className="p-6">Loading…</p>}><AuthForm mode="login" /></Suspense>;
}
