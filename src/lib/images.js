/** Local files and Cloudinary go through next/image's optimiser; any other host is shown as is. */
export const canOptimize = (url = "") => url.startsWith("/") || /^https:\/\/res\.cloudinary\.com\//.test(url);
