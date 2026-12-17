import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import RouteHead from "@/components/seo/RouteHead";
import { ROUTE_META, type RouteKey } from "@/app/routeMeta";
import { ROUTE_JSONLD } from "@/app/routeStructuredData";
import { PROJECTS } from "@/content/projects";
import { PROJECT_DETAILS } from "@/content/projectDetails";
import ProjectRelationships from "./ProjectRelationships";
import IMAGE_VARIANTS from "@/content/imageVariants.json";

// The figure column is max-w-3xl (768px) less a 1px border each side; below
// 816px it is the viewport less the container's 1.5rem padding each side.
const SCREENSHOT_SIZES = "(min-width: 816px) 766px, calc(100vw - 3rem - 2px)";
const VARIANTS: Record<string, { width: number; height: number; widths: number[] }> = IMAGE_VARIANTS;

/**
 * A case-study screenshot as AVIF and WebP at the widths built by
 * scripts/build-image-variants.mjs, with the original file as the fallback.
 * It sits below the opening sections on every viewport, so it loads lazily.
 */
function Screenshot({ src, alt }: { src: string; alt?: string }) {
  const v = VARIANTS[src];
  const className = "h-auto w-full rounded-card border border-border";
  if (!v) return <img className={className} src={src} alt={alt} loading="lazy" decoding="async"/>;
  const srcSet = (ext: string) => v.widths.map(w => `${src.replace(/\.png$/, `-${w}.${ext}`)} ${w}w`).join(", ");
  return <picture>
    <source type="image/avif" srcSet={srcSet("avif")} sizes={SCREENSHOT_SIZES}/>
    <source type="image/webp" srcSet={srcSet("webp")} sizes={SCREENSHOT_SIZES}/>
    <img className={className} src={src} alt={alt} loading="lazy" decoding="async" width={v.width} height={v.height}/>
  </picture>;
}
export default function ProjectCaseStudy({ id, children }: { id: string; children?: ReactNode }) {
  const project=PROJECTS.find(p=>p.id===id)!;
  const detail=PROJECT_DETAILS[id]; const route=project.route as RouteKey; const meta=ROUTE_META[route];
  return <div className="min-h-screen"><RouteHead title={meta.title} description={meta.description} canonicalPath={meta.path} jsonLd={ROUTE_JSONLD[route]}/>
  <main className="pt-16"><article className="section-padding"><div className="container mx-auto"><Link to="/projects" className="text-sm underline underline-offset-4">All projects</Link><header className="mt-8 mb-10 max-w-3xl"><p className="eyebrow mb-3">{project.maturity}</p><h1 className="type-h1 mb-5">{project.title}</h1><p className="text-lg leading-8 text-muted-foreground">{project.tagline}</p><p className="mt-5 leading-7"><strong>My contribution: </strong>{project.role}</p><p className="mt-3 text-sm text-muted-foreground">{project.sourceVisibility === 'private' ? 'Source remains private. This case study contains curated demonstration material.' : project.sourceVisibility === 'mixed' ? 'Selected source is public. Private components are described without exposing their repositories.' : 'Public source is linked below.'}</p></header>
  <div className="max-w-3xl space-y-10">{([['The problem',detail.problem],['Architecture',detail.architecture],['Demonstration',detail.demonstration],['Evidence',detail.evidence],['Limitations',detail.limitations]] as const).map(([title,text])=><section key={title}><h2 className="type-h2 mb-4">{title}</h2><p className="leading-8 text-muted-foreground">{text}</p>{title==='Demonstration' && detail.image && <figure className="mt-6"><a href={detail.image} target="_blank" rel="noopener noreferrer"><Screenshot src={detail.image} alt={detail.imageAlt}/></a><figcaption className="mt-3 text-sm text-muted-foreground">{detail.imageAlt} Open image for full size.</figcaption></figure>}</section>)}</div>
  {children}
  <div className="mt-8 flex flex-wrap gap-5">{project.links.filter(l=>!l.url.startsWith('/projects/')).map(l=><a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">{l.label}</a>)}</div>
  <ProjectRelationships id={id}/>
  </div></article></main></div>;
}
