import { notFound } from "next/navigation"
import { defaultSiteContent, loadSiteContent, type SiteContent } from "@/lib/site-content"
import { ButtonLabel } from "../preview/home/LinkText"
import StudyShell from "./StudyShell"
import { PortfolioContact, PortfolioHeader } from "../preview/home/PortfolioLayout"
import StudyList from "./StudyList"

import Contents from "./Contents"
import Luisa, { sections } from "./Luisa"
import "../preview/home/design.css"
import "../preview/home/home.css"
import "../preview/home/contact.css"
import "../preview/home/mobile.css"
import "../about/about.css"
import "./studies.css"

type Study = SiteContent["caseStudies"][number]

function description(item: Study) {
  return item.description?.trim() || ({
    luisa: "A complete redesign of Butik Luisa, a premium fashion boutique. From the first collection video to checkout, each step helps shoppers find a look and choose a piece.",
    corporate: "A corporate site showcasing packaging machinery and production lines.",
  } as Record<string, string>)[item.id] || item.category
}

function Meta({ item }: { item: Study }) {
  const date = item.addedOn && new Date(item.addedOn)
  return <div className="study-meta">
    <span><img src="/studies/clock.svg" alt="" />{item.readMinutes ?? 1} min read</span>
    {date && <time dateTime={item.addedOn}><img src="/studies/calendar.svg" alt="" />
      {date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
    </time>}
  </div>
}

function Card({ item }: { item: Study }) {
  const href = item.href === "/case-studies" ? "/case-studies/" + encodeURIComponent(item.id) : item.href
  return <article className="study-row bio-card media-frame study-reveal">
    <div>
      <h2>{item.title}</h2>
      <Meta item={item} />
      <p>{description(item)}</p>
      <a className="home-pill home-grid-cta" href={href} aria-label={"Read more about " + item.title}><ButtonLabel>Read more</ButtonLabel></a>
    </div>
    <img src={item.image} alt="" />
  </article>
}

export async function StudyLayout({ children }: { children: React.ReactNode }) {
  const local = process.env.NODE_ENV === "development" && process.env.DEMIGOD_LOCAL_PREVIEW === "1"
  const { caseStudies, contact } = local ? defaultSiteContent : await loadSiteContent()
  return <StudyShell header={<PortfolioHeader studies />} footer={<PortfolioContact contact={contact} />}
    listing={<>
      <div className="bio-body">
        <nav aria-label="Breadcrumb" className="bio-crumb">
          <a href="/preview/home#top"><img src="/about/HeroiconsOutlineHome.svg" width="24" height="24" alt="Home" /></a>
          <span>/</span> Case Studies
        </nav>
        <header className="bio-title"><p>Portfolio</p><h1>Case <em>Studies</em></h1></header>
        <StudyList types={caseStudies.map(project => project.projectType || project.category)}>
          {caseStudies.map(project => <Card key={project.id} item={project} />)}
        </StudyList>
      </div>
    </>}>{children}</StudyShell>
}

export default async function Studies({ slug }: { slug: string }) {
  const local = process.env.NODE_ENV === "development" && process.env.DEMIGOD_LOCAL_PREVIEW === "1"
  const { caseStudies } = local ? defaultSiteContent : await loadSiteContent()
  const item = caseStudies.find(project => project.id === slug)
  if (!item) notFound()
  const luisa = item.id === "luisa"
  return (
    <div className="bio-body">
      <nav aria-label="Breadcrumb" className="bio-crumb">
        <a href="/preview/home#top"><img src="/about/HeroiconsOutlineHome.svg" width="24" height="24" alt="Home" /></a>
        <span>/</span>
        <a href="/case-studies">Case Studies</a><span>/</span>{item.title}
      </nav>

        <header className="bio-title study-cover study-reveal">
          <img src={luisa ? "/studies/0.png" : item.image} alt="" />
          <Meta item={item} />
          <h1>{luisa ? "Butik Luisa" : item.title}<em>{luisa ? "E-commerce" : item.category}</em></h1>
        </header>
        <div className={luisa ? "study-layout" : undefined}>
          {luisa && <Contents sections={sections} />}
          <article className="study-copy">
          {luisa ? <Luisa /> : <>
            <p className="study-lead">{description(item)}</p>
            <img src={item.image} alt={item.title + " design preview"} />
          </>}
          <a className="home-pill home-grid-cta" href="/case-studies"><span><strong>Back to</strong> listing</span></a>
          </article>
        </div>
    </div>
  )
}
