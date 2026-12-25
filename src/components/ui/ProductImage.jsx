import Image from "next/image";
import { canOptimize } from "@/lib/images";

/** next/image for local and Cloudinary files; images on other hosts are shown without the optimiser. */
export default function ProductImage(props) {
  return <Image {...props} unoptimized={!canOptimize(props.src)} />;
}
