import { loadGallery } from "@/lib/r2"
import { isPolish, localize, projectLabel } from "@/lib/portfolio-language"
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
  const pl = await isPolish()
  const projects = gallery?.items.filter(item => item.published).sort((a,b) => a.order - b.order)
  return <main className="demigod-home bio folio" id="top">
    <PortfolioHeader portfolio />
    <AboutScene portfolio />
    <div className="bio-body">
      <nav className="bio-crumb" aria-label="Breadcrumb">
        <a href="/preview/home#top"><img src="/about/HeroiconsOutlineHome.svg" width="24" height="24" alt="Home" /></a>
        <span>/</span> Portfolio
      </nav>
      <header className="bio-title"><p>Portfolio</p><h1>{pl ? "Moje" : "Best"} <em>{pl ? "Prace" : "Works"}</em></h1></header>
      {projects?.length ? <Gallery pl={pl} projects={projects.map(item => ({...item, title:projectLabel(item.title || item.client, pl)}))} /> :
        <p role="status">{gallery ? (pl ? "Brak opublikowanych prac." : "No published projects yet.") : <>{pl ? "Galeria niedostępna." : "Gallery unavailable."} <a href="/portfolio">{pl ? "Spróbuj ponownie" : "Try again"}</a></>}</p>}
    </div>
    <PortfolioContact contact={localize(content,pl).contact} />
  </main>
}
