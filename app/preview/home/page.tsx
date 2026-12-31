import { isPolish, localize, projectLabel } from "@/lib/portfolio-language"
import { PortfolioHeader, PortfolioContact, Heading, HighlightedStatement } from "./PortfolioLayout"
import { cookies } from "next/headers"
import { INTRO_SESSION_COOKIE, INTRO_SESSION_VALUE } from "./intro-session"
import type { Metadata, Viewport } from "next"
import Link from "next/link"
import { loadGallery } from "@/lib/r2"
import { defaultSiteContent, loadSiteContent } from "@/lib/site-content"
import WebGLHero from "./WebGLHero"
import { Shine, ButtonLabel } from "./LinkText"
import MobileRail from "./MobileRail"
import MediaCard from "./MediaCard"
import HomeExperience from "./HomeExperience"
import PreviewFps from "./PreviewFps"
import "./design.css"
import "./home.css"
import "./story.css"
import "./contact.css"
import "./mobile.css"
import "./cosmos.css"

export const dynamic = "force-dynamic"
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" }

// Only the development homepage can opt into repository fixtures.
const localPreview = process.env.NODE_ENV === "development" && process.env.DEMIGOD_LOCAL_PREVIEW === "1"
const homeContent = () => localPreview ? Promise.resolve(defaultSiteContent) : loadSiteContent()

export async function generateMetadata(): Promise<Metadata> {
  const c = localize(await homeContent(), await isPolish())
  return { title: c.seo.title, description: c.seo.description }
}

const caseDescriptions: Record<string, string> = {
  luisa: "An online boutique for exploring collections and shopping by look.",
  corporate: "A corporate site showcasing packaging machinery and production lines.",
}

export default async function PreviewHomePage() {
  const pl = await isPolish()
  const content = localize(await homeContent(), pl)
  const gallery = localPreview ? { items: [] } : await loadGallery().catch(() => ({ items: [] }))
  const published = gallery.items.filter(x => x.published).sort((a,b) => a.order - b.order)
  const selected = content.featuredWorkIds.map(id => published.find(item => item.id === id)).filter((x): x is (typeof published)[number] => !!x)
  const originalFigmaWorks = [
    { id: "orla", title: "Logo Orla Technologies", client: "Orla Technologies", thumbnail: "/home/work-orla.png", full: "/home/work-orla.png" },
    { id: "pebblify", title: "Pebblify Mobile App", client: "Pebblify", thumbnail: "/home/work-pebblify.png", full: "/home/work-pebblify.png" },
    { id: "outdoor", title: "Advertising on buses", client: "Outdoor", thumbnail: "/home/work-bus.png", full: "/home/work-bus.png" },
    { id: "web", title: "Web Design", client: "Digital Design", thumbnail: "/home/work-feature-05.png", full: "/home/work-feature-05.png" },
    { id: "visual", title: "Digital visual", client: "Digital Design", thumbnail: "/home/work-feature-04.png", full: "/home/work-feature-04.png" },
  ]
  const works = content.featuredWorkIds.length ? selected : originalFigmaWorks
  const h = content.hero
  const introEnabled = h.introEnabled && (await cookies()).get(INTRO_SESSION_COOKIE)?.value !== INTRO_SESSION_VALUE
  return <>
    {localPreview && <PreviewFps />}
    <HomeExperience introEnabled={introEnabled}>
    <main className="demigod-home">
      <PortfolioHeader />

      <section className="home-hero" id="top">
        <WebGLHero introEnabled={introEnabled} />
        <div className="hero-content">
          <p className="hero-note hero-note-left">{h.leftNote}</p>
          <p className="hero-note hero-note-right">{h.rightNote}</p>
          <div className="hero-headline">
            <p className="hero-eyebrow">{h.eyebrow}</p>
            <h1><span>{h.headlineTop}</span><em>{h.headlineBottom}</em></h1>
            <a className="home-pill home-grid-cta hero-cta" href="/case-studies"><ButtonLabel>{h.cta}</ButtonLabel></a>
          </div>
        </div>
      </section>

      <div className="home-track" id="about">
        <section className="home-section home-about">
          <Heading>{pl ? "O mnie" : "About me"}</Heading>
          <p className="home-statement" data-reveal="text"><HighlightedStatement value={content.about.statement}/></p>
          <Link href="/about" className="home-pill home-grid-cta home-center-cta" data-reveal="text" data-reveal-order={1}><ButtonLabel>{content.about.cta}</ButtonLabel></Link>
        </section>
      </div>

      <div className="home-track">
        <section className="home-section home-services">
          <Heading>{pl ? "Co robię?" : "What I do?"}</Heading>
          <div className="service-grid">
            <MobileRail labels={content.services.map(item => item.title)}>
              {content.services.map((service, i) => (
                <article className="service-card media-frame" key={service.id} data-reveal="frame" data-reveal-from={(["left", "bottom", "right"] as const)[i % 3]} data-reveal-order={i % 3}>
                  {service.image && <img src={service.image} alt="" />}
                  <div className="service-info">
                    <h3>{service.title}</h3><p>{service.description}</p>
                  </div>
                </article>
              ))}
            </MobileRail>
          </div>
        </section>
      </div>

      <div className="home-track" id="case-studies">
        <section className="home-section home-cases">
          <div className="home-heading-row"><Heading>{pl ? "Realizacje" : "Case Studies"}</Heading><Link href="/case-studies" data-reveal="text" data-reveal-order={1}><span className="case-link-wide"><Shine>{pl ? "Zobacz więcej ›" : "See more ›"}</Shine></span><span className="case-link-small">{pl ? "Wszystkie" : "see all cases"} &nbsp; &#8250;</span></Link></div>
          <div className="case-grid">
            {content.caseStudies.map((item, i) => (
              <MediaCard
                key={item.id}
                variant="case"
                className={"case-card case-card-" + i}
                href={item.href === "/case-studies" ? "/case-studies/" + encodeURIComponent(item.id) : item.href}
                image={item.image}
                title={item.title}
                description={item.description?.trim() || caseDescriptions[item.id] || item.category}
                reveal={{ from: (["left", "top", "right"] as const)[i % 3], order: i % 3 }}
              />
            ))}
          </div>
        </section>
      </div>

      <div className="home-track" id="portfolio">
        <section className="home-section home-works">
          <Heading>Portfolio</Heading>
          <h2 className="home-works-title"><span data-reveal="text">{pl ? "MOJE" : "BEST"}</span><span data-reveal="text" data-reveal-order={1}>{pl ? "PRACE" : "WORKS"}</span></h2>
          <div className="works-grid">
            <MobileRail labels={works.slice(0, 5).map(item => projectLabel(item.title || item.client, pl))}>
              {works.slice(0,5).map((item, i) => (
                <MediaCard
                  key={item.id}
                  variant="portfolio"
                  className={"work-tile work-tile-" + i}
                  href={item.full}
                  image={item.thumbnail || item.full}
                  title={projectLabel(item.title || item.client, pl)}
                  description={projectLabel(item.client, pl)}
                  reveal={{ from: (["left", "bottom", "right", "right", "left"] as const)[i], order: i % 3 }}
                  video={"mediaType" in item && item.mediaType === "video"}
                />
              ))}
            </MobileRail>
            <Link href="/portfolio" className="home-pill home-grid-cta works-cta" data-reveal="text" data-reveal-order={2}><ButtonLabel>{pl ? "Wszystkie prace" : "SEE ALL WORKS"}</ButtonLabel></Link>
          </div>
        </section>
      </div>

      <div className="home-track">
        <section className="home-section home-capabilities">
          <p className="home-statement" data-reveal="text"><HighlightedStatement value={content.capabilities.statement}/></p>
          <div className="capabilities-content">
            <div className="capabilities-grid">
              {content.capabilities.columns.map((col, i) => (
                <div key={col.title} data-reveal="text" data-reveal-order={i}><h3>{col.title}</h3>
                  {col.items.map(item => <p key={item}>{item}</p>)}
                </div>
              ))}
            </div>
            {content.capabilities.cvUrl && <a className="home-pill home-grid-cta" href={content.capabilities.cvUrl} data-reveal="text"><ButtonLabel>{pl ? "Pobierz CV" : "Download CV"}</ButtonLabel></a>}
          </div>
        </section>
      </div>

      <PortfolioContact contact={content.contact} />
    </main>
    </HomeExperience>
  </>
}
