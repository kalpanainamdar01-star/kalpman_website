"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { navLinks, WHOLESALE_MESSAGE } from "@/data/site";
import Img from "@/components/ui/ProductImage";
import CategoryCarousel from "@/components/sections/CategoryCarousel";
import { categoriesInUse } from "@/lib/categories";
import { matchesOccasion, occasionByKey } from "@/lib/occasions";
import { batchEnter, EASE, enter, gsap, motionOK, useGSAP } from "@/lib/motion";
import { canOptimize } from "@/lib/images";
import { pickPhotos } from "@/lib/product-photos";
import { Shop, useShop } from "@/lib/shop-context";
import ProductCard from "@/components/shop/ProductCard";
import QuickView from "@/components/shop/QuickView";
import SearchBox from "@/components/shop/SearchBox";
import MegaMenu from "@/components/shop/MegaMenu";
import { EMPTY_FILTERS, FilterPanel, SORTS, activeChips, applyFilters, removeChip, sortProducts } from "@/components/shop/Filters";
import BrandName from "@/components/ui/BrandName";
import { toast } from "@/lib/toast";
import { PASSWORD_MIN, cleanInput, emailError, nameError, passwordError, phoneError, toPhone } from "@/lib/validation";

export { useShop, ProductCard };

const ALL = "all";
/**
 * Address of a category page (/collections/sarees, from the category's name), or of all styles (/collections),
 * optionally with a search or occasion. `path` is the category's `path`, or "all".
 */
export function collectionHref(path = ALL, search = "", occasionKey = "") {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (occasionKey) params.set("occasion", occasionKey);
  return "/collections" + (path && path !== ALL ? "/" + path : "") + (params.size ? "?" + params : "");
}
const NEW_ARRIVALS = 8;
const EMPTY_CART = { items: [], itemCount: 0, subtotalPaise: 0 };
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const paths = {
  Login:"M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 8 0 0 1 16 0",
  Wishlist:"M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z",
  Cart:"M4 8h16l1 13H3L4 8ZM8 9V6a4 4 0 0 1 8 0v3",
  Enquiry:"M3 4h18v13H9l-6 4Z M7 9h10M7 13h6",
  Search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
  Orders:"M3 7.5 12 3l9 4.5v9L12 21l-9-4.5Z M3 7.5l9 4.5 9-4.5 M12 12v9",
  Account:"M4 5h16v14H4Z M8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M6.5 16a3.5 3.5 0 0 1 7 0 M15 9h3M15 12h3",
  Logout:"M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4 M10 16l-4-4 4-4 M6 12h10",
  Chevron:"M9 6l6 6-6 6"
};
/** Account, wishlist and cart slide in from the side; login and enquiry stay centred forms. */
const DRAWERS = ["Account","Wishlist","Cart"];
const firstNameOf = user => (user?.name || "").trim().split(/\s+/)[0] || (user?.email || "").split("@")[0];
function Icon({name,filled}) {
  return <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill={filled?"currentColor":"none"}><path d={paths[name]}/></svg>;
}

/** Headline on the photo beside the login, register and enquiry forms. */
const PORTRAIT = {
  Login: { eyebrow: "Welcome back to Kalpaman Fashion", title: "Your wardrobe of", accent: "timeless elegance",
    perks: ["Your bag and wishlist, saved", "Track every order easily", "Early access to new arrivals"] },
  Register: { eyebrow: "Join the Kalpaman Fashion family", title: "Drape yourself in", accent: "handpicked luxury",
    perks: ["Save the styles you love", "Faster, secure checkout", "First look at festive edits"] },
  Enquiry: { eyebrow: "Personal styling help", title: "Let us find your", accent: "perfect outfit",
    perks: ["Prices and sizes on request", "Custom colours and fittings", "Quick reply from our team"] },
};

/** Checks the login, register and enquiry forms; returns { field: message } for each problem. */
function validateForm(panel, data) {
  const errors = {};
  if (panel === "Register" || panel === "Enquiry") {
    errors.name = nameError(data.name);
    errors.phone = phoneError(data.phone);
  }
  if (panel === "Login" || panel === "Register") {
    errors.email = emailError(data.email);
    if (!data.password) errors.password = "Enter your password.";
    else if (panel === "Register" && passwordError(data.password)) errors.password = passwordError(data.password);
  }
  if (panel === "Enquiry" && !data.message.trim()) errors.message = "Tell us what you are looking for.";
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

function Field({ name, label, error, ...props }) {
  return (
    <div className={"authField" + (error ? " invalid" : "")}>
      <label htmlFor={"shop-" + name}>{label}</label>
      <input id={"shop-" + name} name={name} aria-invalid={!!error} aria-describedby={error ? "shop-" + name + "-error" : undefined} {...props} />
      {error && <span className="fieldError" id={"shop-" + name + "-error"}>{error}</span>}
    </div>
  );
}

function PasswordField({ registering, error }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={"authField shopPassword" + (error ? " invalid" : "")}>
      <label htmlFor="shop-password">Password</label>
      <div>
        <input id="shop-password" type={visible ? "text" : "password"} maxLength={128}
          placeholder={registering ? `${PASSWORD_MIN}+ characters, letters and numbers` : "Enter your password"}
          aria-invalid={!!error} aria-describedby={error ? "shop-password-error" : undefined}
          name="password" autoComplete={registering ? "new-password" : "current-password"} />
        <button type="button" aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(value => !value)}>
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3L21 21" />}
          </svg>
        </button>
      </div>
      {error ? <span className="fieldError" id="shop-password-error">{error}</span>
        : registering && <span className="authHint">Use {PASSWORD_MIN} or more characters with a letter and a number.</span>}
    </div>
  );
}

export default function Navbar({children, categories = [], products = [], catalogError = ""}) {
  const [user,setUser] = useState(null);
  const [wishlist,setWishlist] = useState([]);
  const [cart,setCart] = useState(EMPTY_CART);
  const [panel,setPanel] = useState("");
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [fieldErrors,setFieldErrors] = useState({});
  const [busy,setBusy] = useState(false);
  const [pending,setPending] = useState("");
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState(ALL);
  const [occasion,setOccasion] = useState("");
  const [quick,setQuick] = useState(null);
  const [sessionReady,setSessionReady] = useState(false);
  const [mega,setMega] = useState("");
  const dialog = useRef(null);
  const router = useRouter();
  const pathname = usePathname();

  const topCategories = categoriesInUse(categories, products);
  const categoryName = slug => categories.find(c => c.slug === slug)?.name || "All styles";
  /** A category's own slug plus its sub-categories, so "Saree" also lists "Regular Sarees". */
  const scope = slug => [slug, ...categories.filter(c => categories.find(p => p.slug === slug)?.id === c.parentId).map(c => c.slug)];

  function open(name, text="") {
    setError("");
    setFieldErrors({});
    setMessage(text);
    // Wishlist and cart belong to an account, so a signed-out shopper is asked to log in first.
    setPanel((name==="Wishlist" || name==="Cart") && !user ? "Login" : name);
  }
  function applySession(data) {
    setUser(data.user || null);
    setWishlist(data.wishlist || []);
    setCart(data.cart || EMPTY_CART);
  }
  async function loadSession() {
    let data = null;
    try {
      const response = await fetch("/api/shop", { cache: "no-store" });
      if (response.ok) applySession(data = await response.json());
    } catch {}
    setSessionReady(true);
    return data;
  }
  // Coming back to the tab: if the login ended meanwhile, show the login window straight away.
  const userRef = useRef(null);
  userRef.current = user;
  useEffect(()=>{
    const check = async () => {
      if(document.visibilityState!=="visible" || !userRef.current) return;
      const data = await loadSession();
      if(data && !data.user) { setPanel("Login"); toast("Your login has ended. Please log in again.", "info"); }
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  },[]);
  useEffect(()=>{
    try {
      // First visit: offer the login, but only after the opening screen has gone.
      const welcome = () => {
        if(localStorage.getItem("kalpamanVisited")) return;
        open("Login");
        localStorage.setItem("kalpamanVisited","1");
      };
      const introShowing = document.querySelector(".intro") && !sessionStorage.getItem("kalpamanIntroSeen");
      if(introShowing) window.addEventListener("kalpaman:intro-done", welcome, {once:true});
      else welcome();
      localStorage.removeItem("allurelLists"); // replaced by the account wishlist and cart
    } catch {}
    loadSession();
  },[]);
  useEffect(()=>{
    if(panel) dialog.current.showModal();
    else dialog.current.close();
  },[panel]);
  useGSAP(()=>{
    if(!panel || !motionOK()) return;
    if(DRAWERS.includes(panel)) gsap.fromTo(dialog.current, {xPercent:100}, {xPercent:0, duration:.45, ease:EASE, clearProps:"transform"});
    else gsap.fromTo(dialog.current, {autoAlpha:0, y:28, scale:.97}, {autoAlpha:1, y:0, scale:1, duration:.5, ease:EASE, clearProps:"opacity,visibility,transform"});
    gsap.fromTo(dialog.current.querySelectorAll(".shopContent > *"), {autoAlpha:0, y:14}, {autoAlpha:1, y:0, duration:.45, stagger:.04, delay:.12, ease:EASE, clearProps:"opacity,visibility,transform"});
  },{dependencies:[panel]});

  /** Calls a wishlist/cart endpoint; sends the shopper to log in when their session has ended. */
  async function call(path, method="GET", body) {
    // A FormData body (profile photo) is sent as a file upload; anything else as JSON.
    const isForm = body instanceof FormData;
    const response = await fetch("/api/shop/"+path, {
      method,
      headers: body && !isForm ? {"Content-Type":"application/json"} : undefined,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
    const data = await response.json().catch(()=>({}));
    // 401 means the session ended, except for a wrong current password when changing it.
    if(response.status===401 && data.code!=="INVALID_CURRENT_PASSWORD") {
      applySession({});
      setPanel("Login");
      toast("Your login has ended. Please log in again.", "info");
      throw new Error("");
    }
    if(!response.ok) throw new Error(data.error || "Please try again.");
    return data.data;
  }
  /** Runs one wishlist/cart change at a time; a failure is shown in that panel. */
  async function run(key, list, task, done) {
    if(pending) return;
    setPending(key);
    try { await task(); if(done) toast(done); }
    catch(e) { if(e.message) { setMessage(""); setPanel(list); setError(e.message); toast(e.message, "error"); } }
    finally { setPending(""); }
  }

  const wishlistEntry = productId => wishlist.find(w => w.product.id === productId);
  const cartEntry = productId => cart.items.find(c => c.product.id === productId);
  function toggleWishlist(item, variantId) {
    if(!user) return open("Login");
    const saved = wishlistEntry(item.id);
    run("wish:"+item.id, "Wishlist", async ()=>setWishlist(saved
      ? await call("wishlist/items/"+saved.id, "DELETE")
      : await call("wishlist/items", "POST", { variantId })), saved ? "Removed from your wishlist" : "Added to your wishlist");
  }
  function addToCart(variantId) {
    if(!user) return open("Login");
    run("cart:"+variantId, "Cart", async ()=>setCart(await call("cart/items", "POST", { variantId, quantity: 1 })), "Added to your bag");
  }
  /** Buy now: puts this size in the cart (if it is not there yet) and goes straight to checkout. */
  function buyNow(variantId) {
    if(!user) return open("Login");
    if(cart.items.some(c=>c.variantId===variantId)) return router.push("/checkout");
    run("cart:"+variantId, "Cart", async ()=>{
      setCart(await call("cart/items", "POST", { variantId, quantity: 1 }));
      router.push("/checkout");
    });
  }
  function removeFromCart(line) {
    run("cart:"+line.id, "Cart", async ()=>setCart(await call("cart/items/"+line.id, "DELETE")), "Removed from your bag");
  }
  /** Wishlist "Add to cart": puts the size in the bag, takes it off the wishlist and shows the bag. */
  function moveToCart(line) {
    run("cart:"+line.variantId, "Wishlist", async ()=>{
      if(!cart.items.some(c=>c.variantId===line.variantId))
        setCart(await call("cart/items", "POST", { variantId: line.variantId, quantity: 1 }));
      setWishlist(await call("wishlist/items/"+line.id, "DELETE"));
      open("Cart");
    }, "Moved to your bag");
  }
  function removeFromWishlist(line) {
    run("wish:"+line.id, "Wishlist", async ()=>setWishlist(await call("wishlist/items/"+line.id, "DELETE")), "Removed from your wishlist");
  }

  function setFilter(slug, search, occasionKey) {
    setCategory(categories.some(c=>c.slug===slug) ? slug : ALL);
    setQuery(search || "");
    setOccasion(occasionByKey(occasionKey)?.key || "");
  }
  /** Page address for a category given by its admin slug: /collections/sarees, or /collections for "all". */
  const categoryHref = (slug=ALL, search="", occasionKey="") =>
    collectionHref(categories.find(c=>c.slug===slug)?.path || ALL, search, occasionKey);
  /** Opens the page for a category, all styles or a search. */
  function browse(slug=ALL, search="", occasionKey="") {
    router.push(categoryHref(slug, search, occasionKey));
  }
  const openQuickView = (product, colour) => setQuick({product, colour: colour || ""});
  async function submit(event) {
    event.preventDefault();
    const action = panel==="Account"?"Logout":panel;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if(data.email!==undefined) data.email = data.email.trim();
    if(data.phone!==undefined) data.phone = toPhone(data.phone);
    if(action!=="Logout") {
      const problems = validateForm(action, {name:"",email:"",phone:"",password:"",message:"",...data});
      setFieldErrors(problems);
      setError("");
      const first = Object.keys(problems)[0];
      if(first) return event.currentTarget.elements[first]?.focus();
    }
    setBusy(true);
    try {
      const response = await fetch("/api/shop",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action,...data})});
      const result = await response.json().catch(()=>({}));
      if(!response.ok) return setError(result.error || "Please try again.");
      if(result.saved) { open("Enquiry received"); toast("Your enquiry is sent"); }
      else if(action==="Logout") { applySession({}); setPanel(""); toast("You are logged out", "info"); }
      else { await loadSession(); setPanel(""); toast(action==="Register" ? "Your account is created. Welcome!" : "Welcome back! You are logged in"); }
    } catch {setError("Connection failed. Please try again.");}
    finally {setBusy(false);}
  }

  const hrefFor = product => products.find(p => p.id === product.id)?.href || "/collections/all/"+product.slug;
  const lists = { Wishlist: wishlist, Cart: cart.items };
  const auth = ["Login","Register"].includes(panel);
  const split = auth || panel==="Enquiry";
  // The photo beside the login, register and enquiry forms: a real saree from the catalogue.
  const portraitPick = pickPhotos(products, 1, ["saree"])[0]?.img;
  const portrait = portraitPick && getImageProps({ src: portraitPick, alt: "", width: 800, height: 1100, unoptimized: !canOptimize(portraitPick) }).props.src;
  const drawer = DRAWERS.includes(panel);
  /** Typing fixes: strips digits from names and letters from phone numbers, and clears the field's error. */
  const onFieldInput = e => {
    const el = e.target;
    if(!el.name) return;
    const warning = cleanInput(el);
    setFieldErrors(all => {
      if(!warning && !all[el.name]) return all;
      const next = {...all};
      if(warning) next[el.name] = warning; else delete next[el.name];
      return next;
    });
  };
  /** Ends the session on this device; optionally opens the login window straight after. */
  async function signOut(openLogin=false) {
    try { await fetch("/api/shop",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"Logout"})}); } catch {}
    applySession({});
    if(openLogin) open("Login"); else setPanel("");
  }
  const firstName = firstNameOf(user);
  const shop = { products, categories, topCategories, categoryName, scope, catalogError, user,
    wishlistEntry, cartEntry, toggleWishlist, addToCart, buyNow, pending, open, cart, setCart, call, sessionReady, loadSession, signOut, removeFromCart, query, setQuery, category, occasion, browse, categoryHref, setFilter, openQuickView };

  return <Shop.Provider value={shop}>
    <header className="shopTop" onMouseLeave={()=>setMega("")}>
      <div className="shopRow">
        <Link href="/" className="shopLogo" onClick={()=>{setQuery("");setCategory(ALL);setOccasion("")}}><Image src="/images/kalpaman-logo.png" alt="" width={136} height={136} priority /><BrandName/></Link>
        <SearchBox/>
        <div className="shopIcons">{Object.keys(paths).slice(0,4).map(key=>{
          if(key==="Login" && user) return <button key={key} className="shopMe" onClick={()=>open("Account")} aria-label={"Account: "+user.email}>
            <span className={"shopAvatar"+(user?.avatarUrl?" hasPhoto":"")} aria-hidden>{user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : firstName[0]}</span><span className="shopHi"><small>Hello,</small>{firstName}</span></button>;
          return <button key={key} className={key==="Login" && !sessionReady ? "shopWaiting" : undefined} onClick={()=>open(key)}><Icon name={key}/>{key}{!!lists[key]?.length && <b>{lists[key].length}</b>}</button>
        })}</div>
      </div>
      <div className="shopLinks">
        <div className="shopCats">
          {[{slug:ALL,name:"All styles"},...topCategories].map(c=>{
            const href = categoryHref(c.slug);
            return <Link key={c.slug} href={href} data-open={mega===c.slug || undefined} aria-current={pathname===href ? "page" : undefined}
              onMouseEnter={()=>setMega(c.slug)} onClick={()=>setMega("")}>{c.name}</Link>;
          })}
        </div>
        {navLinks.slice(2).map(l=><Link key={l.href} href={l.href} onMouseEnter={()=>setMega("")}>{l.label}</Link>)}
        <details onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open=false;}}
          onKeyDown={e=>{if(e.key==="Escape") e.currentTarget.open=false;}}>
          <summary>More ⌄</summary>
          <div>{navLinks.slice(2).map(l=><Link onClick={e=>{e.currentTarget.closest("details").open=false;}} key={l.href} href={l.href}>{l.label}</Link>)}</div>
        </details>
      </div>
      <MegaMenu slug={mega} onClose={()=>setMega("")}/>
    </header>
    {children}
    <dialog key={panel} className={"shopDialog"+(drawer?" shopDrawer":"")+(split?" shopSplit":"")} data-panel={panel} ref={dialog} aria-labelledby="shopHeading" onCancel={()=>open("")}
      onClick={e=>{ if(drawer && e.target===e.currentTarget) open(""); }}>
      <button className="shopClose" aria-label="Close" onClick={()=>open("")}>×</button>
      <div className="shopPanel">
        {split && <div className="shopPortrait" aria-hidden style={portrait ? {"--portrait": `url("${portrait}")`} : undefined}>
          <div className="portraitCopy">
            <span className="portraitEyebrow">{PORTRAIT[panel].eyebrow}</span>
            <strong>{PORTRAIT[panel].title}<em>{PORTRAIT[panel].accent}</em></strong>
            <ul>{PORTRAIT[panel].perks.map(perk=><li key={perk}>{perk}</li>)}</ul>
          </div>
        </div>}
        <div className="shopContent">
          <div className="shopBrand"><Image src="/images/kalpaman-logo.png" alt="" width={108} height={108} /><BrandName/></div>
          <h2 id="shopHeading">{panel==="Login"?"Welcome back":panel==="Register"?"Create account":panel==="Account"?"My account":panel==="Cart"?"Shopping bag":panel}
            {drawer && panel!=="Account" && !!lists[panel]?.length && <span className="drCount">{lists[panel].length} {lists[panel].length===1?"item":"items"}</span>}</h2>
          {split && <p className="authLead">{panel==="Login" ? "Log in to see your bag, wishlist and orders."
            : panel==="Register" ? "Save the styles you love and check out faster."
            : "Tell us what you need and we will get back to you."}</p>}
          {lists[panel] ? <>
            {!lists[panel].length && <p>Your {panel.toLowerCase()} is empty.</p>}
            {lists[panel].map(line=><div className="shopLine" key={line.id}>
              <Img width={48} height={64} src={line.product.image?.url || "/images/kalpaman-logo.png"} alt=""/>
              <div><Link href={hrefFor(line.product)} onClick={()=>open("")}>{line.product.name}{line.size ? " ("+line.size+")" : ""}</Link><br/>
              {panel==="Cart" && line.unitPricePaise>0 && <span className="drPrice">{rupees.format(line.unitPricePaise/100)}{line.quantity>1 ? " × "+line.quantity : ""}{!line.isAvailable && " · Out of stock"}</span>}
              {panel==="Wishlist" && (line.isAvailable
                ? <button className="drMove" disabled={pending==="cart:"+line.variantId} onClick={()=>moveToCart(line)}>{pending==="cart:"+line.variantId?"Adding…":"Add to cart"}</button>
                : <span className="drPrice">Out of stock</span>)}</div>
              <button aria-label={"Remove "+line.product.name} onClick={()=>panel==="Cart"?removeFromCart(line):removeFromWishlist(line)}>×</button>
            </div>)}
            {error && <p role="alert">{error}</p>}
            {panel==="Cart" && cart.subtotalPaise>0 && <p className="drSubtotal"><span>Subtotal</span><b>{rupees.format(cart.subtotalPaise/100)}</b></p>}
            {panel==="Cart" && cart.items.some(l=>l.isAvailable) && <Link className="shopPrimary shopCheckout" href="/checkout" onClick={()=>open("")}>Checkout →</Link>}
            {!!lists[panel].length && <button className={panel==="Cart"?"shopSecondary":"shopPrimary"} onClick={()=>open("Enquiry","Please share prices and availability for "+lists[panel].map(l=>l.product.name+(l.size?" ("+l.size+")":"")).join(", "))}>Request prices</button>}
          </> : panel==="Enquiry received" ? <p>Thank you. Your request has been saved.</p> :
          panel==="Enquiry" ? (
            <form className="authForm" onSubmit={submit} onInput={onFieldInput} noValidate>
              <Field name="name" label="Name" error={fieldErrors.name} autoComplete="name" maxLength={60} placeholder="Your full name" defaultValue={user?.name}/>
              <Field name="phone" label="Mobile number" error={fieldErrors.phone} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" defaultValue={toPhone(user?.phone)}/>
              {user?.email && <input type="hidden" name="email" value={user.email}/>}
              <div className={"authField"+(fieldErrors.message?" invalid":"")}>
                <label htmlFor="shop-message">What are you looking for?</label>
                <textarea id="shop-message" name="message" rows={3} maxLength={2000} defaultValue={message} aria-invalid={!!fieldErrors.message}
                  placeholder="Style, colour, size or occasion"/>
                {fieldErrors.message && <span className="fieldError">{fieldErrors.message}</span>}
              </div>
              {error && <p className="authAlert" role="alert">{error}</p>}
              <button className="shopPrimary" disabled={busy}>{busy?"Sending…":"Send enquiry"}</button>
            </form>
          ) : auth ? (
            <form className="authForm" onSubmit={submit} onInput={onFieldInput} noValidate>
              {panel==="Register" && <Field name="name" label="Full name" error={fieldErrors.name} autoComplete="name" maxLength={60} placeholder="e.g. Priya Sharma"/>}
              <Field name="email" label="Email address" error={fieldErrors.email} type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder="name@example.com"/>
              {panel==="Register" && <Field name="phone" label="Mobile number" error={fieldErrors.phone} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number"/>}
              <PasswordField registering={panel==="Register"} error={fieldErrors.password} />
              {panel==="Login" && <Link className="authForgot" href="/forgot-password" onClick={()=>open("")}>Forgot password?</Link>}
              {error && <p className="authAlert" role="alert">{error}</p>}
              <button className="shopPrimary" disabled={busy}>{busy?"Please wait…":panel==="Login"?"Log in":"Create account"}</button>
              <p className="authSwitch">{panel==="Login"?"New to Kalpaman Fashion? ":"Already have an account? "}
                <button type="button" disabled={busy} onClick={()=>open(panel==="Login"?"Register":"Login")}>{panel==="Login"?"Create an account":"Log in"}</button></p>
            </form>
          ) : panel==="Account" && (
            <div className="drAccount">
              <div className="drUser">
                <span className={"shopAvatar"+(user?.avatarUrl?" hasPhoto":"")} aria-hidden>{user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : firstName[0]}</span>
                <div><strong>Hello, {firstName}</strong><span>{user?.email}</span>{user?.phone && <span>{user.phone}</span>}</div>
              </div>
              <div className="drMenu" role="navigation" aria-label="Account">
                <Link href="/account" onClick={()=>open("")}><Icon name="Account"/><span>My account<small>Profile, password and saved addresses</small></span><Icon name="Chevron"/></Link>
                <Link href="/account/orders" onClick={()=>open("")}><Icon name="Orders"/><span>My orders<small>Track, pay, cancel, return and invoices</small></span><Icon name="Chevron"/></Link>
                <button onClick={()=>open("Wishlist")}><Icon name="Wishlist"/><span>My wishlist<small>{wishlist.length ? wishlist.length+" saved" : "Save styles you love"}</small></span><Icon name="Chevron"/></button>
                <button onClick={()=>open("Cart")}><Icon name="Cart"/><span>Shopping bag<small>{cart.items.length ? cart.items.length+" in bag" : "Your bag is empty"}</small></span><Icon name="Chevron"/></button>
                <button onClick={()=>open("Enquiry")}><Icon name="Enquiry"/><span>Help &amp; enquiry<small>Questions about sizes, prices or an order</small></span><Icon name="Chevron"/></button>
              </div>
              <form onSubmit={submit}>
                {error && <p role="alert">{error}</p>}
                <button className="drLogout" disabled={busy}><Icon name="Logout"/>{busy?"Logging out…":"Log out"}</button>
              </form>
            </div>
          )}
          {!drawer && <button className="shopSkip" onClick={()=>open("")}>Continue shopping →</button>}
        </div>
      </div>
    </dialog>
    <QuickView product={quick?.product} colour={quick?.colour} onClose={()=>setQuick(null)}/>
  </Shop.Provider>;
}

/** Wishlist, cart and enquiry buttons for one product. On the product page it also lets the shopper pick a size. */
export function Actions({item,detail}) {
  const {wishlistEntry,cartEntry,toggleWishlist,addToCart,buyNow,pending,open} = useShop();
  const choices = item.variants || [];
  const firstInStock = choices.find(v=>v.inStock) || choices[0];
  const [variantId,setVariantId] = useState(firstInStock?.id || "");
  const variant = choices.find(v=>v.id===variantId) || firstInStock;
  const enquire = () => open("Enquiry","Please share pricing and sizes for "+item.title);
  const liked = !!wishlistEntry(item.id);
  const added = !!cartEntry(item.id);
  const label = v => [v.size, v.colour].filter(Boolean).join(" · ") || "One size";
  return <>
    {detail && choices.length>1 && <label className="shopSize">Size
      <select value={variant.id} onChange={e=>setVariantId(e.target.value)}>
        {choices.map(v=><option key={v.id} value={v.id} disabled={!v.inStock}>{label(v)} — {rupees.format(v.price)}{v.inStock?"":" (sold out)"}</option>)}
      </select>
    </label>}
    <div className={"shopActions"+(detail?" detail":"")}>
      <button aria-label={"Wishlist "+item.title} aria-pressed={liked} disabled={pending==="wish:"+item.id}
        onClick={()=>variant ? toggleWishlist(item, variant.id) : enquire()}><Icon name="Wishlist" filled={liked}/></button>
      {/* Styles with no sizes yet ("Price on request") can only be enquired about. */}
      {!variant ? <button className="shopPrimary" onClick={enquire}><Icon name="Cart"/>Enquire now</button>
        : !variant.inStock && !added ? <button className="shopPrimary" disabled><Icon name="Cart"/>Sold out</button>
        : <button className="shopPrimary" disabled={pending==="cart:"+variant.id} onClick={()=>added?open("Cart"):addToCart(variant.id)}><Icon name="Cart"/>{added?"View cart →":"Add to cart"}</button>}
      {detail && variant?.inStock && <button className="shopBuy" disabled={pending==="cart:"+variant.id} onClick={()=>buyNow(variant.id)}>Buy now</button>}
      {detail && <button onClick={enquire}>Enquire now</button>}
    </div>
  </>;
}

/** Wording of the built-in banners; their photos are real products, picked when the page is drawn. */
const fallbackHero = [
  { id: "occasion", match: ["gown", "anarkali", "lehenga"], subtitle: "The occasion edit", title: "Festive", accent: "favourites", ctaLabel: "Shop festive wear", ctaLink: "/collections?occasion=festive" },
  { id: "saree", match: ["saree"], subtitle: "The saree edit", title: "Timeless", accent: "drapes", ctaLabel: "Shop sarees" },
];
const SLIDE_SECONDS = 6;
/** The four promises printed on the logo. */
const PILLARS = [
  // Icons: a roll of cloth, a quality seal with a tick, a clothes hanger, a globe with a location pin.
  { label: "Premium fabrics", note: "Silks, georgettes & more", d: "M5 3.5a2 3 0 1 0 0 6a2 3 0 1 0 0-6ZM5 3.5h12a2 3 0 0 1 0 6H5M7 9.5v8.5c1.7 1.3 3.3-1.3 5 0s3.3-1.3 5 0V9.5" },
  { label: "Quality manufacturing", note: "Checked piece by piece", d: "M12 2.5l2.3 1.6 2.8-.1.9 2.6 2.2 1.7-.8 2.7.8 2.7-2.2 1.7-.9 2.6-2.8-.1L12 19.5l-2.3-1.6-2.8.1-.9-2.6-2.2-1.7.8-2.7-.8-2.7 2.2-1.7.9-2.6 2.8.1ZM8.6 11.2l2.3 2.3 4.5-4.6M8 19.2 7 22l2.5-1 1 1.6M16 19.2l1 2.8-2.5-1-1 1.6" },
  { label: "Trendy designs", note: "New styles every season", d: "M12 6.5a1.8 1.8 0 1 1 1.8 1.8c-.9 0-1.8.6-1.8 1.4V10.5M12 10.5 3.4 17.2a1 1 0 0 0 .6 1.8h16a1 1 0 0 0 .6-1.8Z" },
  { label: "Pan India & global reach", note: "Retail & wholesale", d: "M9.5 7a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13ZM3 13.5h13M9.5 7c3 3 3 10 0 13M9.5 7c-3 3-3 10 0 13M18 11s-3-3.2-3-5.3a3 3 0 0 1 6 0c0 2.1-3 5.3-3 5.3ZM18 5.7h.01" },
];

/** The band under the homepage banner: the logo's four promises, each with a short line under it. */
function Pillars() {
  return <ul className="pillars">
    {PILLARS.map(p=><li key={p.label}>
      <span className="pillarIcon"><svg aria-hidden width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={p.d}/></svg></span>
      <span className="pillarText"><strong>{p.label}</strong><small>{p.note}</small></span>
    </li>)}
  </ul>;
}
/**
 * Homepage banner wording, matched to the admin banner by its title. The admin photo and button are kept;
 * a banner with any other title shows its own admin text.
 */
const heroCopy = {
  "timeless elegance": { eyebrow: "The celebration edit", title: "Grace in", accent: "every drape",
    lead: "Handpicked sarees, gowns and suit sets that make every celebration unforgettable." },
  "the saree edit": { eyebrow: "The saree story", title: "Silks woven", accent: "with heritage",
    lead: "Rich silks with woven zari borders, draped to make every festive day shine." },
};

/** A banner photo with its own mobile version: the browser downloads only the one it shows. */
function BannerPicture({slide, priority}) {
  const common = { alt: slide.alt || slide.title || "", fill: true, priority, unoptimized: !canOptimize(slide.image) };
  const desktop = getImageProps({ ...common, src: slide.image, sizes: "(max-width:740px) 100vw, 75vw" }).props;
  if(!slide.mobileImage) return <Img data-anim="" src={slide.image} alt={common.alt} fill sizes="(max-width:740px) 100vw, 75vw" priority={priority}/>;
  const mobile = getImageProps({ ...common, src: slide.mobileImage, sizes: "100vw", unoptimized: !canOptimize(slide.mobileImage) }).props;
  return <picture className="heroPicture" data-anim="">
    <source media="(max-width:740px)" srcSet={mobile.srcSet || mobile.src} sizes={mobile.sizes}/>
    <img {...desktop} alt={common.alt}/>
  </picture>;
}

/**
 * Homepage hero. Banners published in the admin are finished designs with their own words and button,
 * so they are shown whole (see DesignBanners); with none, the built-in photo edits are shown with the
 * site's own headline beside them (EditorialHero).
 */
export function HomeHero({banners}) {
  return banners?.length ? <DesignBanners banners={banners}/> : <EditorialHero/>;
}

/**
 * Admin banners shown edge to edge and uncropped, one at a time, fading from one to the next.
 * The frame takes the shape of the tallest banner, so the page never jumps as they change; a shorter
 * banner sits in the middle over a soft, blurred copy of itself. A mobile photo, when set, is used on phones.
 */
function DesignBanners({banners}) {
  const [index, setIndex] = useState(0);
  const [ratio, setRatio] = useState(null);
  const sizes = useRef({});
  const paused = useRef(false);
  const start = useRef(null);
  const count = banners.length;

  // The frame's shape: the tallest banner loaded so far, for the picture this screen shows.
  function measured(i, img) {
    if(!img.naturalWidth) return;
    sizes.current[i] = img.naturalWidth / img.naturalHeight;
    setRatio(Math.min(...Object.values(sizes.current)));
  }
  useEffect(()=>{
    if(count<2) return;
    const timer = setInterval(()=>{ if(!paused.current) setIndex(i=>(i+1)%count); }, SLIDE_SECONDS*1000);
    return () => clearInterval(timer);
  },[count, index]);

  // Every banner leads to the homepage's "New arrivals", scrolled to just below the sticky header.
  // If that section is not on the page (hidden in the admin), the banner opens the full collection instead.
  function toNewArrivals(e) {
    const target = document.getElementById("collections");
    if(!target) return void (e.currentTarget.href = "/collections");
    e.preventDefault();
    const header = document.querySelector(".shopTop")?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - header - 16;
    window.scrollTo({ top, behavior: motionOK() ? "smooth" : "auto" });
    history.replaceState(null, "", "#collections");
  }

  return <div className="shop homeTop">
    <div className="designHero" role="region" aria-roledescription="carousel" aria-label="Featured collections"
      style={ratio ? {"--ratio": ratio} : undefined}
      onMouseEnter={()=>{paused.current=true;}} onMouseLeave={()=>{paused.current=false;}}
      onFocusCapture={()=>{paused.current=true;}} onBlurCapture={()=>{paused.current=false;}}
      onTouchStart={e=>{start.current=e.touches[0].clientX;}}
      onTouchEnd={e=>{
        const moved = start.current===null ? 0 : e.changedTouches[0].clientX-start.current;
        if(Math.abs(moved)>60) setIndex(i=>(i+(moved<0?1:-1)+count)%count);
        start.current=null;
      }}>
      {banners.map((b,i)=>{
        const label = "See new arrivals";
        const picture = <picture>
          {b.mobileImage && <source media="(max-width:740px)" srcSet={b.mobileImage}/>}
          <img src={b.image} alt={b.alt || b.title || ""} loading={i===0?"eager":"lazy"} fetchPriority={i===0?"high":"auto"}
            ref={img=>{ if(img?.complete) measured(i, img); }} onLoad={e=>measured(i, e.currentTarget)}/>
        </picture>;
        const props = { className:"designSlide", "aria-hidden":i!==index, tabIndex:i===index?0:-1, "aria-label":label,
          style:{"--blur":`url("${b.image}")`} };
        return <a key={b.id||i} href="#collections" onClick={toNewArrivals} {...props}>{picture}</a>;
      })}
      {count>1 && <>
        <button type="button" className="designArrow prev" aria-label="Previous banner" onClick={()=>setIndex(i=>(i-1+count)%count)}>‹</button>
        <button type="button" className="designArrow next" aria-label="Next banner" onClick={()=>setIndex(i=>(i+1)%count)}>›</button>
        <div className="designDots">
          {banners.map((b,i)=><button type="button" key={b.id||i} aria-label={b.title || "Banner "+(i+1)} aria-pressed={i===index} onClick={()=>setIndex(i)}/>)}
        </div>
      </>}
    </div>
    <Pillars/>
  </div>;
}

/** The built-in photo edits with the site's own headline, shown when the admin has no banners. */
function EditorialHero({banners}) {
  const {browse,open,products} = useShop();
  // Built-in banners: each takes a live product photo of its kind (a gown, a saree), never a fixed file.
  const used = new Set();
  const builtIn = fallbackHero.map((slide)=>{
    const photo = pickPhotos(products.filter(p=>!used.has(p.id)), 1, slide.match)[0];
    if(photo) used.add(photo.id);
    return photo ? { ...slide, image: photo.img, alt: photo.alt || photo.title } : null;
  }).filter(Boolean);
  const slides = banners?.length ? banners : builtIn;
  const [index, setIndex] = useState(0);
  const slide = slides[index % slides.length] || fallbackHero[0];
  const start = useRef(null);
  const hero = useRef(null);
  const paused = useRef(false);

  useGSAP(()=>{
    if(!motionOK()) return;
    gsap.timeline({defaults:{ease:EASE}})
      .fromTo(".shopHero > :is(img,picture)", {autoAlpha:0, scale:1.08}, {autoAlpha:1, scale:1, duration:1.6, ease:"expo.out", clearProps:"opacity,visibility,transform"})
      .fromTo(".editCopy > *", {autoAlpha:0, y:34}, {autoAlpha:1, y:0, duration:.9, stagger:.12, clearProps:"opacity,visibility,transform"}, "<0.2")
      .fromTo(".editSwitch", {autoAlpha:0}, {autoAlpha:1, duration:.6, clearProps:"opacity,visibility"}, "<0.3");
    // Autoplay: the progress bar on the active dot fills, then the next banner comes in.
    if(slides.length<2) return;
    const bar = gsap.fromTo(".editSwitch [aria-pressed=true] i", {scaleX:0}, {scaleX:1, duration:SLIDE_SECONDS, ease:"none",
      onComplete:()=>setIndex(i=>(i+1)%slides.length)});
    const hold = () => bar.pause(), go = () => { if(!paused.current) bar.resume(); };
    hero.current.addEventListener("mouseenter", hold);
    hero.current.addEventListener("mouseleave", go);
    return () => { hero.current?.removeEventListener("mouseenter", hold); hero.current?.removeEventListener("mouseleave", go); };
  },{scope:hero, dependencies:[index, slides.length]});

  // Admin banners have a title and a sentence-long subtitle: the sentence goes under the headline,
  // and the last word of the title is set apart in gold italics ("Timeless *Elegance*").
  const copy = heroCopy[(slide.title || "").trim().toLowerCase()];
  const longSubtitle = (slide.subtitle || "").split(/\s+/).length > 4;
  const eyebrow = copy?.eyebrow || (longSubtitle || !slide.subtitle ? "Kalpaman Fashion · New season" : slide.subtitle);
  const lead = copy?.lead || (longSubtitle ? slide.subtitle : "");
  const words = (slide.title || "").trim().split(/\s+/);
  const headline = copy ? copy : slide.accent || words.length < 2 ? { title: slide.title, accent: slide.accent }
    : { title: words.slice(0, -1).join(" "), accent: words.at(-1) };

  const cta = slide.ctaLink
    ? (slide.ctaLink.startsWith("/")
        ? <Link className="editCta" href={slide.ctaLink}>{slide.ctaLabel || "Shop now"} <span aria-hidden>→</span></Link>
        : <a className="editCta" href={slide.ctaLink} target="_blank" rel="noopener noreferrer">{slide.ctaLabel || "Shop now"} <span aria-hidden>→</span></a>)
    : <button onClick={()=>browse(ALL)}>{slide.ctaLabel || "Shop now"} <span aria-hidden>→</span></button>;

  return <div className="shop homeTop">
    <div className="shopHero" ref={hero} role="region" aria-roledescription="carousel" aria-label="Featured collections"
      onFocusCapture={()=>{paused.current=true;}} onBlurCapture={()=>{paused.current=false;}}
      onTouchStart={e=>{start.current=e.touches[0].clientX;}}
      onTouchEnd={e=>{
        const moved = start.current===null ? 0 : e.changedTouches[0].clientX-start.current;
        if(Math.abs(moved)>60) setIndex(i=>(i+(moved<0?1:-1)+slides.length)%slides.length);
        start.current=null;
      }}>
      {slide.image && <BannerPicture key={slide.id || slide.image} slide={slide} priority={index===0}/>}
      <div className="editCopy" data-anim="" aria-live="polite">
        <span className="heroScript">Wear your story</span>
        <small>{eyebrow}</small>
        <h1>{headline.title}{headline.accent && <> <em>{headline.accent}</em></>}</h1>
        {lead && <p className="editLead">{lead}</p>}
        <div className="heroActions">
          {cta}
          <button type="button" className="heroGhost" onClick={()=>open("Enquiry",WHOLESALE_MESSAGE)}>Wholesale enquiry</button>
        </div>
      </div>
      {slides.length>1 && <div className="editSwitch">
        {slides.map((item,i)=><button key={item.id || i} aria-label={item.title || "Banner "+(i+1)} aria-pressed={index%slides.length===i} onClick={()=>setIndex(i)}><i/></button>)}
      </div>}
    </div>
    <Pillars/>
  </div>;
}

/** "Shop by category": round photos in one sliding row. */
export function HomeCategories({heading}) {
  const {topCategories} = useShop();
  const root = useRef(null);
  useGSAP(()=>{
    if(!motionOK()) return;
    enter(".categoryTitle", {y:24, scrollTrigger:{trigger:".categoryTitle", start:"top 92%", once:true}});
  },{scope:root, dependencies:[topCategories.length]});
  if(!topCategories.length) return null;
  return <div className="shop homeCats" ref={root}>
    <h2 className="categoryTitle" data-anim="">{heading?.title || "Shop by category"}</h2>
    <CategoryCarousel/>
  </div>;
}

/**
 * The product grid. On /collections, ?category=slug, ?q=words and ?occasion=key pick the starting filter.
 * On the homepage it shows new arrivals: the newest styles, or `items` when the admin picked them by hand.
 */
export function Catalog({home, items, heading, initialCategory, initialQuery, initialOccasion}) {
  const {products,query,category,occasion,categoryName,scope,browse,setFilter,catalogError} = useShop();
  useEffect(()=>{
    if(initialCategory!==undefined || initialQuery!==undefined || initialOccasion!==undefined) setFilter(initialCategory, initialQuery, initialOccasion);
    else if(home) setFilter(ALL, "", ""); // coming back from a category page: the homepage shows new arrivals again
  },[initialCategory, initialQuery, initialOccasion]);
  const occasionInfo = occasionByKey(occasion);
  const inScope = category===ALL ? null : scope(category);
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = products.filter(p=>(!inScope || inScope.includes(p.categorySlug)) && (!occasion || matchesOccasion(p, occasion)) &&
    words.every(word=>[p.title,p.category,p.description,p.colours.join(" "),p.badge,p.details?.Fabric,p.details?.Occasion].join(" ").toLowerCase().includes(word)));
  // The homepage shows the newest styles until the shopper searches or picks a category.
  const showcase = home && !query && category===ALL && !occasion;
  // Collection pages: filters (price, size, colour, fabric…) and sorting on top of the category or search.
  const [filters,setFilters] = useState(EMPTY_FILTERS);
  const [sort,setSort] = useState("featured");
  const [panelOpen,setPanelOpen] = useState(false);
  useEffect(()=>{ setFilters(EMPTY_FILTERS); },[category, query, occasion]);
  const filtering = !home || !showcase;
  const filtered = filtering ? sortProducts(applyFilters(matches, filters), sort) : matches;
  const results = showcase ? (items?.length ? items : matches).slice(0, NEW_ARRIVALS) : filtered;
  const chips = filtering ? activeChips(filters) : [];
  const Wrapper = home ? "div" : "main";
  const grid = useRef(null);
  useGSAP(()=>{
    if(!motionOK()) return;
    gsap.fromTo(".shopTitle > *", {autoAlpha:0, y:14}, {autoAlpha:1, y:0, duration:.6, stagger:.06, ease:EASE, clearProps:"opacity,visibility,transform"});
    batchEnter(".shopGrid > article", {y:48, stagger:.07});
  },{scope:grid, dependencies:[category, query, occasion, results.length, sort], revertOnUpdate:true});
  const cards = <div className="shopGrid">{results.map((p,i)=><ProductCard key={p.id} item={p} priority={!home && i<4}/>)}</div>;
  const empty = !results.length && <div className="filterEmpty">
    <p>{catalogError && !products.length ? catalogError : chips.length ? "No styles match these filters." : "Try another colour, style or category."}</p>
    {chips.length>0 && <button type="button" onClick={()=>setFilters(EMPTY_FILTERS)}>Clear filters</button>}
  </div>;
  return <Wrapper className="shop">
    <div ref={grid}>
    <div id="collections" className={"shopTitle"+(showcase?" isShowcase":"")} data-anim="">
      <h2>{query?"Search results":showcase?(heading?.title || "New arrivals"):occasionInfo&&category===ALL?`${occasionInfo.name} edit`:categoryName(category)}</h2>
      <span>{showcase ? (heading?.subtitle || "Fresh from the studio") : results.length+" "+(results.length===1?"style":"styles")}</span>
      {(query || category!==ALL || occasion) && <button onClick={()=>browse(ALL)}>{home ? "Clear filters" : "All styles"}</button>}
    </div>
    {filtering ? <div className="catLayout">
      <FilterPanel list={matches} filters={filters} setFilters={setFilters} open={panelOpen} onClose={()=>setPanelOpen(false)} resultCount={results.length}/>
      <div className="catMain">
        <div className="catBar">
          <button type="button" className="catFilterBtn" onClick={()=>setPanelOpen(true)}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
            Filters{chips.length>0 && <span>{chips.length}</span>}
          </button>
          <div className="catChips">
            {chips.map(chip=><button type="button" key={chip.key+chip.value} onClick={()=>setFilters(f=>removeChip(f, chip))} aria-label={"Remove filter: "+chip.label}>{chip.label}<i aria-hidden>×</i></button>)}
            {chips.length>1 && <button type="button" className="catClear" onClick={()=>setFilters(EMPTY_FILTERS)}>Clear all</button>}
          </div>
          <label className="catSort"><span>Sort by</span>
            <select value={sort} onChange={e=>setSort(e.target.value)}>{SORTS.map(s=><option key={s.key} value={s.key}>{s.label}</option>)}</select>
          </label>
        </div>
        {empty}
        {cards}
      </div>
    </div> : <>{empty}{cards}</>}
    {showcase && products.length>results.length && <Link className="btn f section-action" href="/collections">View all {products.length} styles</Link>}
    </div>
  </Wrapper>;
}
