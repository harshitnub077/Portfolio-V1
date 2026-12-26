import Link from "next/link";

export default function NotFound() {
  return (
    <section className="lost wrap">
      <h1>Nothing grows here.</h1>
      <p>This page doesn’t exist, or it moved in the redesign.</p>
      <Link href="/" className="btn btn-solid">
        Back to the field
      </Link>
    </section>
  );
}
