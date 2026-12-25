import { site } from "@/data/site";

/**
 * The words of the logo, set beside the logo picture the way the logo sets them:
 * KALPAMAN (tall K and N) / — FASHION — / PRIVATE LIMITED / crimson band with what the company does.
 */
export default function BrandName({ className = "", name = site.logoName }) {
  return (
    <span className={"brandName " + className}>
      <span className="brandWord">{name.slice(0, -1)}<span className="brandTall">{name.slice(-1)}</span></span>{" "}
      <small className="brandLine">{site.logoLine}</small>{" "}
      <small className="brandLegal">{site.logoLegal}</small>{" "}
      <small className="brandTag">{site.logoTagline.map((line) => <span key={line}>{line} </span>)}</small>
    </span>
  );
}
