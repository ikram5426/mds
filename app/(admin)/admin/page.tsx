import { Suspense } from "react";
import { connection } from "next/server";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { readStore } from "@/lib/store";
import { AdminPanel } from "./panel";
import { LoginForm } from "./login-form";

export default function AdminPage() {
  return (
    <Suspense fallback={<main className="center"><p className="muted">Loading…</p></main>}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  // Always render the admin page per request (the login check reads the current time).
  await connection();
  if (!adminConfigured()) {
    return (
      <main className="center">
        <div className="box">
          <h1>Admin is not set up</h1>
          <p className="muted">
            Add a line <code>ADMIN_PASSWORD=your-password</code> (at least 8 characters) to the
            <code>.env.local</code> file, then restart the server.
          </p>
        </div>
      </main>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;
  return <AdminPanel initial={await readStore()} />;
}
