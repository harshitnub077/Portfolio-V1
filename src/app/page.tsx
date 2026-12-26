import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, FileText, Mail } from "lucide-react";
import { Contact } from "@/components/contact";
import { FlowerField } from "@/components/flower-field";
import { OverfitLab } from "@/components/overfit-lab";
import { ProjectPicture } from "@/components/pictures";
import { PullRequests } from "@/components/pull-requests";
import { education, experience, foundations, links, moreRepos, profile, projects, recognition, skills, worldquant } from "@/content/site";
import { getGithub } from "@/lib/github";

export const revalidate = 3600;

const PETALS = Array.from({ length: 11 }, (_, i) => i);
const number = (n: number) => n.toLocaleString("en-US");

export default async function Home() {
  const github = await getGithub();
  const upstream = github.merged.filter((pr) => !pr.repo.startsWith("harshitnub077/"));
  const busiest = github.days.reduce((a, b) => (b.count > a.count ? b : a));
  const active = github.days.filter((d) => d.count > 0).length;

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "AI/ML engineer",
    url: profile.url,
    email: `mailto:${profile.email}`,
    affiliation: { "@type": "CollegeOrUniversity", name: education.school },
    sameAs: links.map((l) => l.href),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      <section className="hero">
        <div className="art art-back" aria-hidden="true" />
        <h1>
          <span>Harshit</span> <span>Kudhial</span>
        </h1>
        <div className="art art-front" aria-hidden="true" />
        <div className="petals-air" aria-hidden="true">
          {PETALS.map((i) => (
            <i key={i} />
          ))}
        </div>
        <div className="hero-copy">
          <p>{profile.intro}</p>
          <div className="row">
            <a className="btn btn-solid" href={`mailto:${profile.email}`}>
              <Mail aria-hidden="true" /> Email me
            </a>
            <a className="btn btn-line" href={profile.resume} target="_blank">
              <FileText aria-hidden="true" /> Résumé
            </a>
          </div>
        </div>
      </section>

      <section id="worldquant" className="quant">
        <div className="wrap">
          <div className="quant-copy">
            <h2>At WorldQuant, I look for signals that survive data they’ve never seen.</h2>
            <p className="when">{worldquant.dates}</p>
            <p>
              An alpha is a rule that tries to predict which stocks will do better than others. Finding one that worked in the past is easy. I
              lock away the last two years of data, automate the backtests in Python, and only submit what still works when the lock comes off.
            </p>
            <ul className="facts">
              {worldquant.facts.map((f) => (
                <li key={f.figure}>
                  <strong>{f.figure}</strong>
                  <span>
                    {f.text}
                    {f.href && (
                      <>
                        {". "}
                        <a href={f.href} target="_blank">
                          {f.link}
                        </a>
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <OverfitLab />
        </div>
      </section>

      <section id="projects" className="wrap work">
        <h2>Projects</h2>
        <div className="projects">
          {projects.map((p) => (
            <article key={p.slug} className={`project project-${p.slug}`}>
              <div className="project-picture">
                <ProjectPicture slug={p.slug} />
              </div>
              <div className="project-copy">
                <h3>
                  <Link href={`/projects/${p.slug}`}>{p.name}</Link>
                </h3>
                <p>{p.line}</p>
                <p className="when">{p.stack.slice(0, 4).join(", ")}</p>
                <span className="more" aria-hidden="true">
                  How it works <ArrowRight />
                </span>
              </div>
            </article>
          ))}
          <div className="repos">
            <h3>Also on GitHub</h3>
            <ul>
              {moreRepos.map((r) => (
                <li key={r.name}>
                  <a href={r.href} target="_blank" rel="noopener noreferrer">
                    <strong>{r.name}</strong>
                    <span>{r.text}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="open-source" className="oss">
        <div className="wrap">
          <h2>{upstream.length} pull requests merged into other people’s projects.</h2>
          <div className="foundations">
            {foundations.map((f) => (
              <div key={f.name}>
                <h3>
                  {f.name}
                  <a href={f.all} target="_blank" rel="noopener noreferrer">
                    {upstream.filter((pr) => pr.repo.startsWith(`${f.org}/`)).length} merged
                  </a>
                </h3>
                <p>{f.text}</p>
                <ul>
                  {f.picks.map((p) => (
                    <li key={p.href}>
                      <a href={p.href} target="_blank" rel="noopener noreferrer">
                        {p.text}
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <PullRequests prs={upstream} />
        </div>
      </section>

      <section className="year">
        <div className="wrap">
          <h2>My year on GitHub, one flower a day.</h2>
          <p>
            {number(github.total)} contributions over the last twelve months, on {active} different days. The bigger the bloom, the busier the
            day; the biggest had {busiest.count}.
          </p>
        </div>
        <FlowerField days={github.days} />
      </section>

      <section id="experience" className="wrap path">
        <div>
          <h2>Experience</h2>
          <ol className="jobs">
            {experience.map((job) => (
              <li key={job.org}>
                <p className="when">{job.dates}</p>
                <div>
                  <h3>{job.org}</h3>
                  <p className="role">{job.role}</p>
                  <ul>
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <aside>
          <Image src="/work/harshit.webp" alt="Harshit, arms folded, looking across a conference hall" width={378} height={470} />
          <h3>Education</h3>
          <p>
            <strong>{education.school}</strong>
            <br />
            {education.degree}
          </p>
          <p className="when">{education.courses}</p>
          <h3>Recognition</h3>
          <ul className="awards">
            {recognition.map((r) => (
              <li key={r.what}>
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer">
                    {r.what}
                  </a>
                ) : (
                  <strong>{r.what}</strong>
                )}
                <span>{r.detail}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="wrap tools">
        <h2>What I work with</h2>
        <dl>
          {skills.map((s) => (
            <div key={s.group}>
              <dt>{s.group}</dt>
              <dd>{s.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Contact />
    </>
  );
}
