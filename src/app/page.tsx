import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Contact } from "@/components/contact";
import { HomeMotion } from "@/components/home-motion";
import { OverfitLab } from "@/components/overfit-lab";
import { ProjectPicture, ToxgraphChart } from "@/components/pictures";
import { PullRequests } from "@/components/pull-requests";
import { Stage } from "@/components/stage";
import { Stretch } from "@/components/stretch";
import { education, experience, foundations, links, moreRepos, profile, projects, recognition, skills, worldquant } from "@/content/site";
import { getGithub } from "@/lib/github";

export const revalidate = 3600;

const number = (n: number) => n.toLocaleString("en-US");
const date = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(iso));

export default async function Home() {
  const github = await getGithub();
  const upstream = github.merged.filter((pr) => !pr.repo.startsWith("harshitnub077/"));
  const busiest = github.days.reduce((a, b) => (b.count > a.count ? b : a));
  const active = github.days.filter((d) => d.count > 0).length;
  const [tox, ...rest] = projects;
  const belts = [upstream.slice(0, 14), upstream.slice(14, 28)];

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
      <Stage days={github.days} />

      <section className="hero">
        <div className="hero-copy">
          <p>{profile.intro}</p>
          <p>
            <a href={`mailto:${profile.email}`}>Email me</a>
            <a href={profile.resume} target="_blank">
              Résumé
            </a>
          </p>
        </div>
        <h1>
          <Stretch text="Harshit" /> <Stretch text="Kudhial" />
        </h1>
      </section>

      {/* GSAP re-parents what it pins, so pinned sections sit in wrappers that React can safely remove */}
      <div className="pin">
        <section className="statement">
          <p>{profile.statement}</p>
        </section>
      </div>

      <div className="pin">
        <section id="worldquant" className="quant">
          <div className="quant-step">
            <h2>At WorldQuant, I look for signals that predict which stocks will do better.</h2>
            <p>Every line here is an idea. Almost all of them look promising on data they’ve already seen.</p>
          </div>
          <div className="quant-step">
            <h2>Then I open two years of data they’ve never seen.</h2>
            <p>I automated that test in Python. Only what still works gets submitted.</p>
          </div>
          <ul className="quant-step facts">
            {worldquant.facts.map((f) => (
              <li key={f.figure} className="fact">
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
        </section>
      </div>

      <section className="testing">
        <OverfitLab />
      </section>

      <section id="projects" className="tox">
        <div className="tox-copy">
          <h2 data-rise>{tox.name}</h2>
          <p data-fade>{tox.line} It was built by a team of five, and the plain random forest beat every neural network on its own.</p>
          <p data-fade>
            <Link href={`/projects/${tox.slug}`} className="go">
              How it works
            </Link>
          </p>
        </div>
        <ToxgraphChart />
        <p className="tox-note">Bisphenol A, a hormone disruptor</p>
      </section>

      <div className="pin">
        <section className="gallery" aria-label="More projects">
          <div className="gallery-track">
            {rest.map((p) => (
              <Link key={p.slug} href={`/projects/${p.slug}`} className={`card card-${p.slug}`} data-cursor="Open">
                <div className="card-picture">
                  <div className="card-inner">
                    <ProjectPicture slug={p.slug} />
                  </div>
                </div>
                <div className="card-copy">
                  <h3>{p.name}</h3>
                  <p>{p.line}</p>
                </div>
              </Link>
            ))}
            <div className="card-more">
              <h3>Also on GitHub</h3>
              <ul>
                {moreRepos.map((r) => (
                  <li key={r.name}>
                    <a href={r.href} target="_blank" rel="noopener noreferrer">
                      <strong>{r.name}</strong>
                      <span>{r.text}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section id="open-source" className="oss">
        <h2>
          <span className="count">
            <Stretch text={String(upstream.length)} />
          </span>
          <span className="count-text">pull requests merged into other people’s projects</span>
        </h2>
        <div className="belts" aria-hidden="true">
          {belts.map((belt, i) => (
            <div key={i} className="belt">
              <div>
                {[...belt, ...belt].map((pr, k) => (
                  <span key={k}>{pr.title}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="foundations">
          {foundations.map((f) => (
            <div key={f.name}>
              <h3 data-rise>{f.name}</h3>
              <p data-fade>
                {f.text}{" "}
                <a href={f.all} target="_blank" rel="noopener noreferrer">
                  {upstream.filter((pr) => pr.repo.startsWith(`${f.org}/`)).length} merged
                </a>
              </p>
              <ul>
                {f.picks.map((p) => (
                  <li key={p.href} data-fade>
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
      </section>

      <div className="pin">
        <section className="year">
          <h2 data-rise>A year of work, as a landscape.</h2>
          <p data-fade>
            {number(github.total)} GitHub contributions on {active} days. Each ridge is a weekday. The red peak is {date(busiest.date)}, with{" "}
            {busiest.count}.
          </p>
        </section>
      </div>

      <section id="experience" className="path">
        {experience.map((job) => (
          <article key={job.org} className="job">
            <hr />
            <h3>{job.org}</h3>
            <div>
              <p className="role">
                {job.role}
                <span>{job.dates}</span>
              </p>
              <ul>
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <section className="about">
        <div className="portrait">
          <Image src="/work/harshit.webp" alt="Harshit, arms folded, looking across a conference hall" width={378} height={470} />
        </div>
        <div>
          <h2 data-rise>{education.school}</h2>
          <p data-fade>{education.degree}</p>
          <dl>
            {skills.map((s) => (
              <div key={s.group} data-fade>
                <dt>{s.group}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="awards">
          {recognition.map((r) => (
            <li key={r.what} data-fade>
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
      </section>

      <Contact />
      <HomeMotion />
    </>
  );
}
