"use client";
import { useRef, useState } from "react";
import { getImageProps } from "next/image";
import Img from "@/components/ui/ProductImage";
import { canOptimize } from "@/lib/images";

const ZOOM = 2.5;

/** A sharp, large copy of a photo for the close-up panel. */
function largeSrc(url) {
  return getImageProps({ src: url, alt: "", width: 1600, height: 2000, quality: 85, unoptimized: !canOptimize(url) }).props.src;
}

/**
 * Product photos: thumbnails beside the main photo (below it on phones), swipe and dots on phones.
 * On desktop, the pointer carries a lens over the photo and a close-up of that spot opens beside it,
 * over the details column, like the big fashion stores.
 */
export default function ProductGallery({ images, title, badge }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(null);
  const touchX = useRef(null);
  const photo = useRef(null);
  const pane = useRef(null);
  const count = images.length;
  const go = (i) => { setIndex((i + count) % count); setZoom(null); };
  const shown = images[index] || images[0];

  function move(event) {
    if (!matchMedia("(hover:hover) and (pointer:fine) and (min-width:901px)").matches) return;
    const img = photo.current?.querySelector("img");
    if (!img?.naturalWidth || !pane.current) return;
    const box = photo.current.getBoundingClientRect();
    const x = event.clientX - box.left, y = event.clientY - box.top;
    // Where the photo actually sits in its frame (object-fit: cover, object-position: 50% 15%).
    const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    const left = (box.width - w) * 0.5, top = (box.height - h) * 0.15;
    // The close-up panel shows the part of the photo under the lens, ZOOM times larger.
    const paneW = pane.current.offsetWidth || box.width, paneH = pane.current.offsetHeight || box.height;
    const lensW = Math.min(box.width, paneW / ZOOM), lensH = Math.min(box.height, paneH / ZOOM);
    const lensX = Math.max(0, Math.min(box.width - lensW, x - lensW / 2));
    const lensY = Math.max(0, Math.min(box.height - lensH, y - lensH / 2));
    setZoom({
      lens: { left: lensX, top: lensY, width: lensW, height: lensH },
      size: `${w * ZOOM}px ${h * ZOOM}px`,
      position: `${-(lensX - left) * ZOOM}px ${-(lensY - top) * ZOOM}px`,
    });
  }

  return (
    <div className={"pdGallery" + (count > 1 ? " many" : "")}>
      {count > 1 && (
        <div className="pdThumbs" aria-label="Product photos">
          {images.map((image, i) => (
            <button key={image.url + i} type="button" aria-label={`Photo ${i + 1} of ${count}`} aria-pressed={i === index}
              onClick={() => go(i)} onMouseEnter={() => go(i)}>
              <Img src={image.url} alt="" width={76} height={95} />
            </button>
          ))}
        </div>
      )}
      <div className="pdStage">
        <div ref={photo} className={"pdPhoto" + (zoom ? " zoomed" : "")}
          onMouseMove={move} onMouseLeave={() => setZoom(null)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
            if (count > 1 && Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
            touchX.current = null;
          }}>
          <Img key={shown.url} src={shown.url} alt={shown.alt || title} fill priority={index === 0}
            sizes="(max-width: 760px) 92vw, 46vw" />
          {zoom && <span className="pdLens" aria-hidden style={zoom.lens} />}
          {badge && <span className="cardTag">{badge}</span>}
          {count > 1 && <>
            <button type="button" className="pdArrow prev" aria-label="Previous photo" onClick={() => go(index - 1)}>‹</button>
            <button type="button" className="pdArrow next" aria-label="Next photo" onClick={() => go(index + 1)}>›</button>
            <span className="pdDots" aria-hidden>{images.map((_, i) => <i key={i} className={i === index ? "on" : ""} />)}</span>
          </>}
          <span className="pdZoomHint" aria-hidden>Hover to zoom</span>
        </div>
        {/* Always in the page (hidden) so its size is known and the large photo is loading before the first hover. */}
        <div ref={pane} className={"pdZoomPane" + (zoom ? " on" : "")} aria-hidden
          style={{ backgroundImage: `url("${largeSrc(shown.url)}")`, backgroundSize: zoom?.size, backgroundPosition: zoom?.position }} />
      </div>
    </div>
  );
}
