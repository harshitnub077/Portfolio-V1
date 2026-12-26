import { links, profile } from "@/content/site";
import { CopyEmail } from "./copy-email";

/** Closes on the opposite sky: a day visit ends at night, a night visit ends at dawn. */
export function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="wrap">
        <h2>Have something hard to test? Write to me.</h2>
        <a className="mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <div className="row">
          <CopyEmail email={profile.email} />
          <ul className="links">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resume} target="_blank">
                Résumé
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="art" aria-hidden="true" />
      <p className="colophon">© 2026 {profile.name}, Delhi</p>
    </section>
  );
}
