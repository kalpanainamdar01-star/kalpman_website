"use client";
import { useState } from "react";
import { useShop } from "@/lib/shop-context";

const date = (value) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function Stars({ rating }) {
  const r = Math.round(rating);
  return <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>{"★★★★★".slice(0, r)}<i>{"★★★★★".slice(r)}</i></span>;
}

/**
 * Ratings and reviews on the product page: the average, how the stars are spread, and each review.
 * Shoppers whose order has been delivered can write one; it appears once the shop approves it.
 */
export default function ProductReviews({ productId, reviews }) {
  const { user, open, call } = useShop();
  const [writing, setWriting] = useState(false);
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState({ busy: false, error: "", done: "" });
  const { items, average, count } = reviews;
  const spread = [5, 4, 3, 2, 1].map((star) => [star, items.filter((r) => r.rating === star).length]);

  function startWriting() {
    if (!user) return open("Login");
    setWriting((w) => !w);
    setStatus({ busy: false, error: "", done: "" });
  }

  async function submit(event) {
    event.preventDefault();
    if (!rating) return setStatus({ busy: false, error: "Please choose a star rating.", done: "" });
    const form = new FormData(event.currentTarget);
    setStatus({ busy: true, error: "", done: "" });
    try {
      await call(`products/${productId}/reviews`, "POST", {
        rating, title: String(form.get("title") || "").trim() || undefined, body: String(form.get("body") || "").trim() || undefined,
      });
      setWriting(false);
      setRating(0);
      setStatus({ busy: false, error: "", done: "Thank you! Your review will appear here once it is approved." });
    } catch (e) {
      setStatus({ busy: false, error: e.message, done: "" });
    }
  }

  return (
    <section className="pdReviews" id="reviews" aria-labelledby="reviews-title">
      <div className="pdReviewsHead">
        <h2 id="reviews-title">Ratings &amp; reviews</h2>
        <button type="button" className="pdWrite" onClick={startWriting}>{writing ? "Cancel" : "Write a review"}</button>
      </div>
      <div className="pdReviewsGrid">
        <div className="pdScore">
          {count > 0 ? <>
            <p className="pdAverage"><b>{average.toFixed(1)}</b><span>out of 5</span></p>
            <Stars rating={average} />
            <p className="pdCount">Based on {count} {count === 1 ? "review" : "reviews"}</p>
            <ul className="pdBars">
              {spread.map(([star, n]) => (
                <li key={star}><span>{star} ★</span><i><em style={{ width: items.length ? `${(n / items.length) * 100}%` : 0 }} /></i><span>{n}</span></li>
              ))}
            </ul>
          </> : <>
            <p className="pdAverage empty"><b>No reviews yet</b></p>
            <p className="pdCount">Bought this style? Share how it looked and fitted to help other shoppers.</p>
          </>}
          <p className="pdVerified">✓ Reviews come only from customers whose order was delivered.</p>
        </div>

        <div className="pdReviewList">
          {status.done && <p className="pdDone" role="status">{status.done}</p>}
          {writing && (
            <form className="pdForm" onSubmit={submit} noValidate>
              <fieldset>
                <legend>Your rating</legend>
                <div className="pdStarPick">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button type="button" key={n} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating >= n} onClick={() => setRating(n)}>★</button>
                  ))}
                  <span>{LABELS[rating]}</span>
                </div>
              </fieldset>
              <label>Headline <input name="title" maxLength={200} placeholder="e.g. Beautiful colour, soft fabric" /></label>
              <label>Your review <textarea name="body" rows={4} maxLength={5000} placeholder="How was the fabric, fit and finish?" /></label>
              {status.error && <p className="coError" role="alert">{status.error}</p>}
              <button type="submit" className="pdCart" disabled={status.busy}>{status.busy ? "Sending…" : "Submit review"}</button>
            </form>
          )}
          {items.length > 0 ? (
            <ul className="pdReviewItems">
              {items.map((r) => (
                <li key={r.id}>
                  <p className="pdReviewTop"><span className="pdChip">{r.rating} ★</span>{r.title && <b>{r.title}</b>}</p>
                  {r.body && <p>{r.body}</p>}
                  <p className="pdReviewBy">{r.author} · <span>✓ Verified buyer</span> · {date(r.date)}</p>
                </li>
              ))}
            </ul>
          ) : !writing && <p className="pdNoReviews">Be the first to review this style.</p>}
        </div>
      </div>
    </section>
  );
}
