import Link from "next/link";

export default function NotFound() {
  return (
    <section className="lost">
      <h1>Nothing survived here.</h1>
      <p>This page doesn’t exist, or it moved in the redesign.</p>
      <Link href="/" className="btn">
        Back to the start
      </Link>
    </section>
  );
}
