import Link from "next/link";
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header cta />
      <main id="main" className="container" style={{ padding: "120px var(--gutter) 160px" }}>
        <p className="label muted">(404)</p>
        <h1 className="display" style={{ marginTop: 16 }}>
          This room doesn’t exist.
        </h1>
        <p className="body" style={{ marginTop: 16 }}>
          The page you’re looking for has moved or never existed.
        </p>
        <Link href="/" className="btn" style={{ marginTop: 32 }}>
          (Back home)
        </Link>
      </main>
    </>
  );
}
