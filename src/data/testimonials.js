/**
 * Real customer reviews collected outside the website (Google, WhatsApp, Instagram, in store), shown on the
 * homepage until enough approved website reviews come in. Only add reviews customers actually gave, with
 * their permission. Leave the list empty to hide them.
 *
 * Each review:
 *   { name: "Priya", city: "Jammu", rating: 5, title: "Lovely fabric", text: "What the customer said", source: "Google" }
 * name   - the customer's name as they gave it (or first name / initials)
 * city   - optional
 * rating - 1 to 5 stars
 * title  - optional short heading, e.g. the title of their Google review
 * text   - their words, as they wrote them
 * source - where the review came from, e.g. "Google", "WhatsApp", "Instagram", "In store"
 */
export const testimonials = [];
