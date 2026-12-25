"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useShop } from "@/lib/shop-context";
import { nameError, passwordError, phoneError, toPhone } from "@/lib/validation";
import { lookupPin, matchState } from "@/lib/pincode";
import { toast } from "@/lib/toast";

export const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
  "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
const PIN_RE = /^[1-9]\d{5}$/;
const EMPTY = { name: "", phone: "", line1: "", line2: "", city: "", state: "Jammu and Kashmir", postalCode: "", isDefault: false };

function addressErrors(a) {
  const e = {};
  if (nameError(a.name)) e.name = nameError(a.name);
  if (phoneError(toPhone(a.phone))) e.phone = phoneError(toPhone(a.phone));
  if (!a.line1.trim()) e.line1 = "Enter house number and street.";
  if (!/^[A-Za-z][A-Za-z .'-]*$/.test(a.city.trim())) e.city = "Enter your city (letters only).";
  if (!a.state) e.state = "Choose your state.";
  if (!PIN_RE.test(a.postalCode)) e.postalCode = "Enter a valid 6-digit PIN code.";
  return e;
}

const Field = ({ label, error, children }) => (
  <label className={"acField" + (error ? " bad" : "")}>{label}{children}{error && <small role="alert">{error}</small>}</label>
);

/** My account: orders, wishlist, saved addresses, profile details and password, each in its own section. */
export default function AccountHome() {
  const { user, sessionReady, open, call, loadSession, signOut } = useShop();
  const [tab, setTab] = useState("profile");
  if (!sessionReady) return <main className="checkout account"><p className="coNote">Loading your account…</p></main>;
  if (!user) return (
    <main className="checkout coDone"><div className="coStep">
      <h1>Log in to your account</h1>
      <p>See your orders, saved addresses and profile.</p>
      <button type="button" className="coPrimary" onClick={() => open("Login")}>Log in</button>
    </div></main>
  );
  const first = (user.name || user.email || "").trim().split(/\s+/)[0];
  const tile = (key, title, text) => (
    <button type="button" className="acTile" aria-pressed={tab === key} onClick={() => setTab(key)}><b>{title}</b><span>{text}</span></button>
  );
  return (
    <main className="checkout account acHome">
      <div className="acHello">
        <ProfilePhoto user={user} letter={first[0]} call={call} onSaved={loadSession} />
        <div><h1 className="coTitle">Hello, {first}</h1><p>{user.email}</p></div>
        <button type="button" className="acEditBtn" onClick={() => setTab("profile")}>Edit profile</button>
      </div>
      <div className="acTiles">
        <Link href="/account/orders" className="acTile"><b>My orders</b><span>Track, cancel, return, invoices</span></Link>
        <button type="button" className="acTile" onClick={() => open("Wishlist")}><b>My wishlist</b><span>Styles you saved</span></button>
        {tile("addresses", "Saved addresses", "For faster checkout")}
        {tile("profile", "Edit profile", "Name and mobile number")}
        {tile("password", "Change password", "Old password, then new one twice")}
      </div>
      {tab === "profile" && <Profile user={user} call={call} onSaved={loadSession} />}
      {tab === "password" && <ChangePassword call={call} signOut={signOut} />}
      {tab === "addresses" && <Addresses call={call} />}
    </main>
  );
}

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Profile photo: "Edit photo" opens the file picker; the chosen image is uploaded to Cloudinary through the backend. */
function ProfilePhoto({ user, letter, call, onSaved }) {
  const input = useRef(null);
  const [busy, setBusy] = useState("");
  const [preview, setPreview] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function picked(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return toast("Please choose a JPG, PNG or WebP photo", "error");
    if (file.size > 5 * 1024 * 1024) return toast("The photo must be 5 MB or smaller", "error");
    setPreview(URL.createObjectURL(file));
    setBusy("upload");
    try {
      const form = new FormData();
      form.append("image", file);
      await call("account/avatar", "POST", form);
      await onSaved();
      toast("Your profile photo is updated");
    } catch (e) { if (e.message) toast(e.message, "error"); }
    finally { setBusy(""); setPreview(""); }
  }

  async function remove() {
    if (!window.confirm("Remove your profile photo?")) return;
    setBusy("remove");
    try {
      await call("account/avatar", "DELETE");
      await onSaved();
      toast("Your profile photo is removed", "info");
    } catch (e) { if (e.message) toast(e.message, "error"); }
    finally { setBusy(""); }
  }

  const photo = preview || user.avatarUrl;
  return (
    <div className="acPhoto">
      <button type="button" className={"acPhotoPic" + (busy ? " isBusy" : "")} onClick={() => input.current?.click()} disabled={!!busy} aria-label={photo ? "Change profile photo" : "Add profile photo"}>
        {photo ? <img src={photo} alt="" /> : <span aria-hidden>{letter}</span>}
        <i aria-hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg></i>
      </button>
      <div className="acPhotoActions">
        <button type="button" onClick={() => input.current?.click()} disabled={!!busy}>{busy === "upload" ? "Uploading…" : user.avatarUrl ? "Edit photo" : "Add photo"}</button>
        {user.avatarUrl && !busy && <button type="button" className="isRemove" onClick={remove}>Remove</button>}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={picked} />
    </div>
  );
}

/** Edit profile: shows the saved details; "Edit" opens the form, "Save changes" updates them. */
function Profile({ user, call, onSaved }) {
  const blank = () => ({ name: user.name || "", phone: user.phone ? toPhone(user.phone) : "" });
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function save(event) {
    event.preventDefault();
    const found = {};
    if (nameError(form.name)) found.name = nameError(form.name);
    if (form.phone && phoneError(toPhone(form.phone))) found.phone = phoneError(toPhone(form.phone));
    setErrors(found);
    if (Object.keys(found).length) return toast("Please check the highlighted fields", "error");
    if (form.name.trim() === (user.name || "") && toPhone(form.phone) === toPhone(user.phone || "")) {
      setEditing(false);
      return toast("No changes to save", "info");
    }
    setBusy(true);
    try {
      await call("account/profile", "PATCH", { name: form.name.trim(), ...(form.phone ? { phone: toPhone(form.phone) } : {}) });
      await onSaved();
      setEditing(false);
      toast("Your profile is updated");
    } catch (e) { if (e.message) toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  if (!editing) return (
    <section className="coStep acForm acProfileView" aria-labelledby="profile-title">
      <div className="acSectionHead">
        <h2 id="profile-title">My profile</h2>
        <button type="button" className="coSecondary" onClick={() => { setForm(blank()); setErrors({}); setEditing(true); }}>Edit</button>
      </div>
      <dl className="acDetails">
        <div><dt>Full name</dt><dd>{user.name || "Not added"}</dd></div>
        <div><dt>Mobile number</dt><dd>{user.phone ? toPhone(user.phone) : "Not added"}</dd></div>
        <div><dt>Email</dt><dd>{user.email}</dd></div>
      </dl>
    </section>
  );

  return (
    <form className="coStep acForm" onSubmit={save} noValidate>
      <h2>Edit profile</h2>
      <Field label="Full name" error={errors.name}><input value={form.name} maxLength={60} autoComplete="name" autoFocus onChange={(e) => setForm({ ...form, name: e.target.value.replace(/[^A-Za-z .'-]/g, "") })} /></Field>
      <Field label="Mobile number" error={errors.phone}><input value={form.phone} inputMode="numeric" maxLength={10} autoComplete="tel-national" onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} /></Field>
      <Field label="Email (used to log in, cannot be changed)"><input value={user.email} disabled /></Field>
      <div className="acActions">
        <button className="coPrimary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
        <button type="button" className="coSecondary" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
      </div>
    </form>
  );
}

/** Change password: current password, new password twice. Success signs out every device and opens the login window. */
function ChangePassword({ call, signOut }) {
  const [pw, setPw] = useState({ currentPassword: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function save(event) {
    event.preventDefault();
    const found = {};
    if (!pw.currentPassword) found.currentPassword = "Enter your current password.";
    if (passwordError(pw.password)) found.password = passwordError(pw.password);
    else if (pw.password === pw.currentPassword) found.password = "Choose a password different from your current one.";
    if (!found.password && pw.confirm !== pw.password) found.confirm = "The two new passwords do not match.";
    setErrors(found);
    if (Object.keys(found).length) return toast("Please check the highlighted fields", "error");
    setBusy(true);
    try {
      await call("account/profile", "PATCH", { currentPassword: pw.currentPassword, password: pw.password });
      setPw({ currentPassword: "", password: "", confirm: "" });
      // The backend has already ended every session; clear this one, show the login window, then the message on top.
      await signOut(true);
      toast("Password changed. Please log in with your new password.");
    } catch (e) {
      if (e.message) {
        const wrong = /current password/i.test(e.message);
        if (wrong) setErrors({ currentPassword: "Your current password is not correct." });
        toast(wrong ? "Your current password is not correct" : e.message, "error");
      }
    } finally { setBusy(false); }
  }

  const type = show ? "text" : "password";
  return (
    <form className="coStep acForm" onSubmit={save} noValidate>
      <h2>Change password</h2>
      <p className="acHint">Enter your current password, then your new password twice. You will be logged out and can log in again with the new one.</p>
      <Field label="Current password" error={errors.currentPassword}><input type={type} value={pw.currentPassword} autoComplete="current-password" autoFocus onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
      <Field label="New password" error={errors.password}><input type={type} value={pw.password} autoComplete="new-password" placeholder="5+ characters, letters and numbers" onChange={(e) => setPw({ ...pw, password: e.target.value })} /></Field>
      <Field label="Confirm new password" error={errors.confirm}><input type={type} value={pw.confirm} autoComplete="new-password" onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
      <label className="acShow"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords</label>
      <button className="coPrimary" disabled={busy}>{busy ? "Saving…" : "Change password"}</button>
    </form>
  );
}

function Addresses({ call }) {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null); // null, "new" or an address id
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: "", error: "", ok: "" });

  const load = () => call("addresses").then((a) => setList(a || [])).catch((e) => setState({ busy: "", ok: "", error: e.message }));
  useEffect(() => { load(); }, []);

  function edit(address) {
    setErrors({});
    setPinNote(null);
    setState({ busy: "", ok: "", error: "" });
    if (!address) { setEditing("new"); setForm({ ...EMPTY, isDefault: !list?.length }); return; }
    setEditing(address.id);
    setForm({ name: address.name, phone: toPhone(address.phone), line1: address.line1, line2: address.line2 || "", city: address.city,
      state: address.state, postalCode: address.postalCode, isDefault: address.isDefault });
  }

  async function save(event) {
    event.preventDefault();
    const e = addressErrors(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    setState({ busy: "save", ok: "", error: "" });
    const body = { ...form, phone: toPhone(form.phone), line2: form.line2.trim() || undefined };
    try {
      if (editing === "new") await call("addresses", "POST", body);
      else await call(`addresses/${editing}`, "PATCH", body);
      const added = editing === "new";
      setEditing(null);
      await load();
      setState({ busy: "", ok: "", error: "" });
      toast(added ? "New address added" : "Address updated");
    } catch (err) { setState({ busy: "", ok: "", error: err.message }); if (err.message) toast(err.message, "error"); }
  }

  async function act(id, kind) {
    if (kind === "delete" && !window.confirm("Delete this address?")) return;
    setState({ busy: id, ok: "", error: "" });
    try {
      if (kind === "delete") await call(`addresses/${id}`, "DELETE");
      else await call(`addresses/${id}/default`, "PATCH", {});
      await load();
      setState({ busy: "", ok: "", error: "" });
      toast(kind === "delete" ? "Address deleted" : "Default address updated");
    } catch (err) { setState({ busy: "", ok: "", error: err.message }); if (err.message) toast(err.message, "error"); }
  }

  const set = (key, clean) => (e) => setForm({ ...form, [key]: clean ? clean(e.target.value) : e.target.value });
  const [pinNote, setPinNote] = useState(null);

  /** Typing a 6-digit PIN code fills in the city and state (they can still be changed). */
  async function pinChanged(value) {
    const pin = value.replace(/\D/g, "").slice(0, 6);
    setForm((f) => ({ ...f, postalCode: pin }));
    if (pin.length < 6) return setPinNote(null);
    const found = await lookupPin(pin);
    if (found.error) return setPinNote({ error: found.error });
    setPinNote(found);
    setForm((f) => f.postalCode !== pin ? f : { ...f, city: found.city.replace(/[^A-Za-z .'-]/g, ""), state: matchState(found.state, STATES) || f.state });
  }
  return (
    <div className="acPanels">
      {state.ok && <p className="acNotice" role="status">{state.ok}</p>}
      {state.error && <p className="coError" role="alert">{state.error}</p>}
      {!list && !state.error && <p className="coNote">Loading your addresses…</p>}
      {list && !editing && (
        <div className="acAddrGrid">
          {list.map((a) => (
            <article key={a.id} className="coStep acAddr">
              {a.isDefault && <span className="acBadge ok">Default</span>}
              <b>{a.name}</b>
              <p className="acAddress">{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} – {a.postalCode}<br />Mobile: {a.phone}</p>
              <div className="acAddrActions">
                <button type="button" className="coLink" onClick={() => edit(a)}>Edit</button>
                {!a.isDefault && <button type="button" className="coLink" disabled={state.busy === a.id} onClick={() => act(a.id, "default")}>Make default</button>}
                <button type="button" className="coLink acCancel" disabled={state.busy === a.id} onClick={() => act(a.id, "delete")}>Delete</button>
              </div>
            </article>
          ))}
          <button type="button" className="acAddNew" onClick={() => edit(null)}><span aria-hidden>+</span>Add a new address</button>
        </div>
      )}
      {editing && (
        <form className="coStep acForm acAddrForm" onSubmit={save} noValidate>
          <h2>{editing === "new" ? "Add a new address" : "Edit address"}</h2>
          <Field label="Full name" error={errors.name}><input value={form.name} maxLength={60} autoComplete="name" onChange={set("name", (v) => v.replace(/[^A-Za-z .'-]/g, ""))} /></Field>
          <Field label="Mobile number" error={errors.phone}><input value={form.phone} inputMode="numeric" maxLength={10} autoComplete="tel-national" onChange={set("phone", (v) => v.replace(/\D/g, ""))} /></Field>
          <Field label="House no., building, street" error={errors.line1}><input value={form.line1} maxLength={300} autoComplete="address-line1" onChange={set("line1")} /></Field>
          <Field label="Area, landmark (optional)"><input value={form.line2} maxLength={300} autoComplete="address-line2" onChange={set("line2")} /></Field>
          <Field label="PIN code" error={errors.postalCode || pinNote?.error}>
            <input value={form.postalCode} inputMode="numeric" maxLength={6} autoComplete="postal-code" onChange={(e) => pinChanged(e.target.value)} />
            {pinNote?.city && <small className="pinNote">📍 {pinNote.city}, {pinNote.state}</small>}
          </Field>
          <Field label="City" error={errors.city}><input value={form.city} maxLength={120} autoComplete="address-level2" onChange={set("city", (v) => v.replace(/[^A-Za-z .'-]/g, ""))} /></Field>
          <Field label="State" error={errors.state}><select value={form.state} onChange={set("state")}>{STATES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <label className="acCheck"><input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />Make this my default address</label>
          <div className="coFormActions">
            <button className="coPrimary" disabled={state.busy === "save"}>{state.busy === "save" ? "Saving…" : "Save address"}</button>
            <button type="button" className="coLink" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
