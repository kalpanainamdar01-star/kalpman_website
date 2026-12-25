// ===== SAREE SHORTS ON THE HOMEPAGE =====
// The Instagram posts above them come live from the account set in src/data/site.js (social.instagram).

/** Set to true once the video files below are in /public/videos: the "Watch the drape" section then shows. */
export const showShorts = false;

/**
 * Short saree videos. Put the video files in /public/videos (MP4, portrait 9:16, under ~8 MB each).
 * Until a video file is there, its card shows the poster photo and opens Instagram instead.
 */
export const sareeShorts = [
  { video: "/videos/saree-drape.mp4", poster: "/images/img23.jpg", title: "How to drape a silk saree", tag: "Styling tip" },
  { video: "/videos/saree-zari.mp4", poster: "/images/img30.jpg", title: "Zari border, up close", tag: "Craft" },
  { video: "/videos/saree-ivory.mp4", poster: "/img1.jpg", title: "Ivory silk for festive mornings", tag: "New in" },
  { video: "/videos/saree-handwork.mp4", poster: "/images/img31.jpg", title: "Handwork in the making", tag: "Behind the scenes" },
];
