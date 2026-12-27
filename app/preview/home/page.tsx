import { readFileSync } from "node:fs"
import { join } from "node:path"
import ContactScene from "./ContactScene"
import { cookies } from "next/headers"
import { INTRO_SESSION_COOKIE, INTRO_SESSION_VALUE } from "./intro-session"
import type { Metadata } from "next"
import Link from "next/link"
import { loadGallery } from "@/lib/r2"
import { defaultSiteContent, loadSiteContent } from "@/lib/site-content"
import Meteors from "./Meteors"
import WebGLHero from "./WebGLHero"
import { Shine, ButtonLabel } from "./LinkText"
import HomeLogo from "./HomeLogo"
import MobileRail from "./MobileRail"
import MobileMenu from "./MobileMenu"
import MediaCard from "./MediaCard"
import HomeExperience from "./HomeExperience"
import "./design.css"
import "./home.css"
import "./story.css"
import "./contact.css"
import "./mobile.css"
import "./cosmos.css"

export const dynamic = "force-dynamic"

// Only the development homepage can opt into repository fixtures.
const localPreview = process.env.NODE_ENV === "development" && process.env.DEMIGOD_LOCAL_PREVIEW === "1"
const homeContent = () => localPreview ? Promise.resolve(defaultSiteContent) : loadSiteContent()

// Use the same geometry as the header, with individually drawable paths in the footer.
const wordmark = readFileSync(join(process.cwd(), "public/home/demigod-wordmark.svg"), "utf8")
const paths = Array.from(wordmark.matchAll(/<path d="([^"]+)"/g), match => match[1])

export async function generateMetadata(): Promise<Metadata> {
  const c = await homeContent()
  return { title: c.seo.title, description: c.seo.description }
}

const highlightPattern = /(6 years of experience|15 years in digital design|limited time and budget|e-commerce|design systems|UX principles)/gi
function HighlightedStatement({ value }: { value: string }) {
  return <>{value.split(highlightPattern).map((part, i) =>
    /^(6 years of experience|15 years in digital design|limited time and budget|e-commerce|design systems|UX principles)$/i.test(part)
      ? <strong key={i} className="home-accent">{part}</strong>
      : <span key={i}>{part}</span>
  )}</>
}

function Heading({ children }: { children: React.ReactNode }) {
  return <div className="home-section-heading"><h2 data-reveal="text">{children}</h2><div className="home-divider" data-reveal="line" data-reveal-order={1} /></div>
}

const caseDescriptions: Record<string, string> = {
  luisa: "An online boutique for exploring collections and shopping by look.",
  corporate: "A corporate site showcasing packaging machinery and production lines.",
}

// The red and green channels bend the backdrop inward near each edge.
// Keep the displacement map static while the WebGL scene moves behind it.
const lensMap = "data:image/svg+xml," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
    <linearGradient id="x">
      <stop stop-color="#ff8000"/><stop offset=".12" stop-color="#948000"/>
      <stop offset=".88" stop-color="#6c8000"/><stop offset="1" stop-color="#008000"/>
    </linearGradient>
    <linearGradient id="y" x2="0" y2="1">
      <stop stop-color="#80ff00"/><stop offset=".12" stop-color="#809400"/>
      <stop offset=".88" stop-color="#806c00"/><stop offset="1" stop-color="#800000"/>
    </linearGradient>
    <rect width="256" height="256" fill="url(#x)"/>
    <rect width="256" height="256" fill="url(#y)" opacity=".5"/>
  </svg>`)

function CardGlass() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
      <defs>
        <filter id="dg-card-lens" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={lensMap} preserveAspectRatio="none" result="lens" />
          <feDisplacementMap in="SourceGraphic" in2="lens" scale="56" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  )
}

export default async function PreviewHomePage() {
  const content = await homeContent()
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
  return <HomeExperience introEnabled={introEnabled}>
    <main className="demigod-home">
      <CardGlass />
      <header className="home-header">
        <HomeLogo />
        <nav className="home-nav" aria-label="Main navigation">
          <a href="#top"><Shine>Home</Shine></a><a href="#about"><Shine>About me</Shine></a>
          <a href="#case-studies"><Shine>Case Studies</Shine></a><a href="#portfolio"><Shine>Portfolio</Shine></a>
          <a href="#contact"><Shine>Contact</Shine></a>
        </nav>
        <a className="home-pill header-cta" href="#contact"><ButtonLabel>Let&apos;s talk</ButtonLabel></a>
        <MobileMenu />
      </header>

      <section className="home-hero" id="top">
        <WebGLHero introEnabled={introEnabled} />
        <div className="hero-content">
          <p className="hero-note hero-note-left">{h.leftNote}</p>
          <p className="hero-note hero-note-right">{h.rightNote}</p>
          <div className="hero-headline">
            <p className="hero-eyebrow">{h.eyebrow}</p>
            <h1><span>{h.headlineTop}</span><em>{h.headlineBottom}</em></h1>
            <a className="home-pill home-grid-cta hero-cta" href="#case-studies"><ButtonLabel>{h.cta}</ButtonLabel></a>
          </div>
        </div>
      </section>

      <Meteors />
      <div className="home-track" id="about">
        <section className="home-section home-about">
          <Heading>About me</Heading>
          <p className="home-statement" data-reveal="text"><HighlightedStatement value={content.about.statement}/></p>
          <Link href="/about" className="home-pill home-grid-cta home-center-cta" data-reveal="text" data-reveal-order={1}><ButtonLabel>{content.about.cta}</ButtonLabel></Link>
        </section>
      </div>

      <div className="home-track">
        <section className="home-section home-services">
          <Heading>What I do?</Heading>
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
          <div className="home-heading-row"><Heading>Case Studies</Heading><Link href="/case-studies" data-reveal="text" data-reveal-order={1}><span className="case-link-wide"><Shine>{"See more ›"}</Shine></span><span className="case-link-small">see all cases &nbsp; &#8250;</span></Link></div>
          <div className="case-grid">
            {content.caseStudies.map((item, i) => (
              <MediaCard
                key={item.id}
                variant="case"
                className={"case-card case-card-" + i}
                href={item.href}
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
          <h2 className="home-works-title"><span data-reveal="text">BEST</span><span data-reveal="text" data-reveal-order={1}>WORKS</span></h2>
          <div className="works-grid">
            <MobileRail labels={works.slice(0, 5).map(item => item.title || item.client)}>
              {works.slice(0,5).map((item, i) => (
                <MediaCard
                  key={item.id}
                  variant="portfolio"
                  className={"work-tile work-tile-" + i}
                  href={item.full}
                  image={item.thumbnail || item.full}
                  title={item.title || item.client}
                  description={item.client}
                  reveal={{ from: (["left", "bottom", "right", "right", "left"] as const)[i], order: i % 3 }}
                  video={"mediaType" in item && item.mediaType === "video"}
                />
              ))}
            </MobileRail>
            <Link href="/portfolio" className="home-pill home-grid-cta works-cta" data-reveal="text" data-reveal-order={2}><ButtonLabel>SEE ALL WORKS</ButtonLabel></Link>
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
            {content.capabilities.cvUrl && <a className="home-pill home-grid-cta" href={content.capabilities.cvUrl} data-reveal="text"><ButtonLabel>Download CV</ButtonLabel></a>}
          </div>
        </section>
      </div>

      <ContactScene email={content.contact.email} eyebrow={content.contact.eyebrow}
        heading={<Heading>Contact me</Heading>}
        outline={<g id="contact-mark">{paths.map((d, i) => <path key={i} pathLength="1" d={d} />)}</g>}>
          <div className="footer-bottom" data-reveal="text" data-reveal-order={1}>
            <div className="footer-socials">
              <a href="https://www.linkedin.com/in/michal-okon/" target="_blank" rel="noopener noreferrer">in</a>
              <a href="https://dribbble.com/Michal_Okon" target="_blank" rel="noopener noreferrer" aria-label="Dribbble">
                <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.47838 2 2 6.47838 2 12C2 17.5216 6.47838 22 12 22C17.5216 22 22 17.5194 22 12C22 6.48061 17.5105 2 12 2ZM18.605 6.6099C19.7976 8.06331 20.5132 9.91797 20.5354 11.9242C20.2523 11.8707 17.4325 11.2956 14.5925 11.6523C14.5279 11.5118 14.4721 11.3602 14.4075 11.2064C14.2336 10.794 14.0397 10.3705 13.8435 9.96924C16.9889 8.6897 18.42 6.84619 18.605 6.60767V6.6099ZM12 3.4757C14.169 3.4757 16.1551 4.28934 17.6621 5.62238C17.5105 5.83861 16.2198 7.56398 13.1837 8.70308C11.7838 6.13286 10.2345 4.02853 9.99376 3.70308C10.6335 3.55149 11.3067 3.4757 12 3.4757ZM8.36647 4.2782C8.59385 4.58136 10.1119 6.69683 11.5341 9.21355C7.54169 10.2769 4.01739 10.2546 3.63843 10.2546C4.19126 7.60856 5.98128 5.40615 8.36647 4.2782ZM3.45341 12.0111V11.7503C3.82122 11.7615 7.96523 11.815 12.2274 10.5354C12.477 11.0125 12.7044 11.5007 12.9206 11.9889C12.8114 12.0223 12.6933 12.0535 12.584 12.0869C8.18145 13.5069 5.83861 17.3901 5.64244 17.7156C4.28712 16.2086 3.45118 14.2024 3.45118 12.0111H3.45341ZM12 20.5466C10.025 20.5466 8.20374 19.8734 6.76148 18.7454C6.91306 18.4311 8.64958 15.0896 13.4646 13.4088C13.4868 13.3977 13.498 13.3977 13.5181 13.3865C14.7218 16.4984 15.21 19.1132 15.3393 19.8622C14.3094 20.3081 13.1815 20.5466 11.9978 20.5466H12ZM16.7615 19.082C16.6745 18.5604 16.2198 16.066 15.103 12.9964C17.7824 12.5729 20.1253 13.2684 20.4173 13.3642C20.0495 15.7405 18.683 17.7891 16.7615 19.0798V19.082Z" fill="currentColor"/>
                </svg>
              </a>
              <a href="https://www.behance.net/michalokon" target="_blank" rel="noopener noreferrer">Bē</a>
            </div>
            <p>© {new Date().getFullYear()} DEMIGOD. All rights reserved.</p>
          </div>
      </ContactScene>
    </main>
  </HomeExperience>
}
