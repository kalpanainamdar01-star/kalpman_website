import Link from "next/link";

export const metadata = { title: "Page not found | Kalpaman Fashion" };

/** Shown for any address that does not exist, with the site header and footer around it. */
export default function NotFound() {
  return (
    <main className="notFound">
      <p className="notFoundCode">404</p>
      <h1>This page has <em>wandered off</em></h1>
      <p>The link may be old or mistyped. Our sarees, kurtis and festive wear are just a click away.</p>
      <div className="notFoundActions">
        <Link className="homeButton" href="/collections">Shop all styles</Link>
        <Link className="notFoundLink" href="/">Back to home</Link>
      </div>
    </main>
  );
}
