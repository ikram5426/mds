"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="center">
      <form action={action} className="box">
        <h1>🐐 MDS Meat Admin</h1>
        <label className="field">
          Password
          <input name="password" type="password" autoComplete="current-password" required autoFocus />
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={pending}>{pending ? "Checking…" : "Log in"}</button>
      </form>
    </main>
  );
}
