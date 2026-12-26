import { links, profile } from "@/content/site";
import { CopyEmail } from "./copy-email";
import { Stretch } from "./stretch";

export function Contact() {
  return (
    <section id="contact" className="contact">
      <h2>
        <Stretch text="Write to me" />
      </h2>
      <div className="contact-row">
        <a className="mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <CopyEmail email={profile.email} />
      </div>
      <footer>
        <span>© 2026 {profile.name}</span>
        <ul>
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
      </footer>
    </section>
  );
}
