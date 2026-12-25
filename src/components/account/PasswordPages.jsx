"use client";
import { useState } from "react";
import Link from "next/link";
import { useShop } from "@/lib/shop-context";
import { PASSWORD_MIN, emailError, passwordError } from "@/lib/validation";
import { site } from "@/data/site";

async function send(body) {
  const response = await fetch("/api/shop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Please try again.");
  return data;
}

/**
 * /forgot-password: no email is sent. The shopper asks on WhatsApp; the shop sends a reset link from
 * Admin › Customers (“Send password link”), and the shopper sets a new password on /reset-password.
 */
export function ForgotPassword() {
  const { open } = useShop();
  const [contact, setContact] = useState("");
  const [error, setError] = useState("");

  function ask(event) {
    event.preventDefault();
    const value = contact.trim();
    const isPhone = /^\+?[\d\s-]{10,15}$/.test(value);
    if (!value || (!isPhone && emailError(value))) return setError("Enter the email or mobile number you registered with.");
    setError("");
    const text = `Hello Kalpaman Fashion, I forgot my account password. My registered ${isPhone ? "mobile number" : "email"} is ${value}. Please send me a link to set a new password.`;
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  return (
    <main className="checkout coDone">
      <div className="coStep pwBox">
        <h1>Forgot your password?</h1>
        <form onSubmit={ask} noValidate>
          <p>No problem. Send us a WhatsApp message and we will send you a secure link. Open it, type your new password twice and you are done.</p>
          <ol className="pwSteps">
            <li>Enter your registered email or mobile number.</li>
            <li>Tap <b>Ask on WhatsApp</b> and send the message.</li>
            <li>Open the link we send you and choose a new password.</li>
          </ol>
          <label className={"acField" + (error ? " bad" : "")}>Email or mobile number
            <input value={contact} autoComplete="email" autoFocus onChange={(e) => setContact(e.target.value)} />
            {error && <small role="alert">{error}</small>}
          </label>
          <button className="coPrimary pwWhatsapp">Ask on WhatsApp</button>
        </form>
        <p className="coNote">Remember it now? <button type="button" className="coLink" onClick={() => open("Login")}>Log in</button>. Already logged in? Change it in <Link className="coLink" href="/account">My account</Link>.</p>
        <Link className="coLink" href="/">← Back to shopping</Link>
      </div>
    </main>
  );
}

/** /reset-password?token=…: the page the reset link opens, to choose a new password (typed twice). */
export function ResetPassword({ token }) {
  const { open } = useShop();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState({ busy: false, error: "", done: false });

  async function submit(event) {
    event.preventDefault();
    const bad = passwordError(password) || (password !== confirm ? "The two passwords do not match." : "");
    if (bad) return setState({ busy: false, error: bad, done: false });
    setState({ busy: true, error: "", done: false });
    try { await send({ action: "Reset", token, password }); setState({ busy: false, error: "", done: true }); }
    catch (e) { setState({ busy: false, error: e.message, done: false }); }
  }

  if (!token) return (
    <main className="checkout coDone"><div className="coStep pwBox">
      <h1>Reset link missing</h1>
      <p>Please open the link we sent you again, or ask for a new one.</p>
      <Link className="coPrimary" href="/forgot-password">Get a new link</Link>
    </div></main>
  );

  return (
    <main className="checkout coDone">
      <div className="coStep pwBox">
        <h1>Choose a new password</h1>
        {state.done ? <>
          <p className="acNotice" role="status">Your password has been changed. Log in with your new password.</p>
          <button type="button" className="coPrimary" onClick={() => open("Login")}>Log in</button>
        </> : (
          <form onSubmit={submit} noValidate>
            <label className="acField">New password
              <input type="password" value={password} autoComplete="new-password" autoFocus placeholder={`${PASSWORD_MIN}+ characters, letters and numbers`} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="acField">Confirm new password
              <input type="password" value={confirm} autoComplete="new-password" onChange={(e) => setConfirm(e.target.value)} />
            </label>
            {state.error && <p className="coError" role="alert">{state.error}{/expired|used|incomplete/.test(state.error) && <> <Link className="coLink" href="/forgot-password">Get a new link</Link></>}</p>}
            <button className="coPrimary" disabled={state.busy}>{state.busy ? "Saving…" : "Save new password"}</button>
          </form>
        )}
      </div>
    </main>
  );
}
