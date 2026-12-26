import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { CaseMotion } from "@/components/case-motion";
import { Contact } from "@/components/contact";
import { ProjectPicture } from "@/components/pictures";
import { Stretch } from "@/components/stretch";
import { projects } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return { title: project.name, description: project.line, alternates: { canonical: `/projects/${slug}` } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <article className="case">
        <header>
          <Link href="/#projects" className="back">
            <ArrowLeft aria-hidden="true" /> All projects
          </Link>
          <h1>
            <Stretch text={project.name} />
          </h1>
          <p>{project.line}</p>
          <div className="case-links">
            {project.demo && (
              <a className="btn" href={project.demo} target="_blank" rel="noopener noreferrer">
                Open the demo <ArrowUpRight aria-hidden="true" />
              </a>
            )}
            <a className="btn" href={project.repo} target="_blank" rel="noopener noreferrer">
              Read the code <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </header>
        <div className="case-picture">
          <ProjectPicture slug={project.slug} />
        </div>
        <div className="case-body">
          <div className="case-text">
            <h2>The problem</h2>
            <p>{project.problem}</p>
            <h2>What I built</h2>
            <ul>
              {project.built.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <h2>What it taught me</h2>
            <p>{project.learned}</p>
          </div>
          <dl>
            <div>
              <dt>When</dt>
              <dd>{project.when}</dd>
            </div>
            <div>
              <dt>Made with</dt>
              <dd>{project.team}</dd>
            </div>
            <div>
              <dt>Built on</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
          </dl>
        </div>
        <Link href={`/projects/${next.slug}`} className="next" data-cursor="Next">
          <span>{next.name}</span>
          <ArrowRight aria-hidden="true" />
        </Link>
      </article>
      <Contact />
      <CaseMotion />
    </>
  );
}
