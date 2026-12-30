import { loadGallery } from "@/lib/r2"
import { defaultSiteContent, loadSiteContent } from "@/lib/site-content"
import { PortfolioContact, PortfolioHeader } from "../preview/home/PortfolioLayout"
import AboutScene from "../about/AboutScene"
import Gallery from "./Gallery"
import "../preview/home/design.css"
import "../preview/home/home.css"
import "../preview/home/portfolio.css"
import "../preview/home/contact.css"
import "../preview/home/mobile.css"
import "../about/about.css"
import "./folio.css"

export const dynamic = "force-dynamic"
export const metadata = { title: "Portfolio | DEMIGOD" }

export default async function Portfolio() {
  const local = process.env.NODE_ENV === "development" && process.env.DEMIGOD_LOCAL_PREVIEW === "1"
  const [content, gallery] = await Promise.all([
    local ? defaultSiteContent : loadSiteContent(),
    loadGallery().catch(() => null),
  ])
  const projects = gallery?.items.filter(item => item.published).sort((a,b) => a.order - b.order)
  return <main className="demigod-home bio folio" id="top" lang="en">
    <PortfolioHeader portfolio />
    <AboutScene portfolio />
    <div className="bio-body">
      <nav className="bio-crumb" aria-label="Breadcrumb">
        <a href="/preview/home#top"><img src="/about/HeroiconsOutlineHome.svg" width="24" height="24" alt="Home" /></a>
        <span>/</span> Portfolio
      </nav>
      <header className="bio-title"><p>Portfolio</p><h1>Best <em>Works</em></h1></header>
      {projects?.length ? <Gallery projects={projects} /> :
        <p role="status">{gallery ? "No published projects yet." : <>Gallery unavailable. <a href="/portfolio">Try again</a></>}</p>}
    </div>
    <PortfolioContact contact={content.contact} />
  </main>
}
