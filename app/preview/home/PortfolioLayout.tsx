import LanguageSwitch from "./LanguageSwitch"
import { isPolish } from "@/lib/portfolio-language"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import ContactScene from "./ContactScene"
import HomeLogo from "./HomeLogo"
import SmoothScroll from "./SmoothScroll"
import MobileMenu from "./MobileMenu"
import { Shine, ButtonLabel } from "./LinkText"
import type { SiteContent } from "@/lib/site-content"

// Use the same geometry as the header, with individually drawable paths in the footer.
const wordmark = readFileSync(join(process.cwd(), "public/home/demigod-wordmark.svg"), "utf8")
const paths = Array.from(wordmark.matchAll(/<path d="([^"]+)"/g), match => match[1])

const highlightPattern = /(6 lat doświadczenia|15 lat w projektowaniu cyfrowym|ograniczonym czasie i budżecie|systemów projektowych|zasady UX|6 years of experience|15 years in digital design|limited time and budget|e-commerce|design systems|UX principles)/gi
export function HighlightedStatement({ value }: { value: string }) {
  return <>{value.split(highlightPattern).map((part, i) =>
    /^(6 lat doświadczenia|15 lat w projektowaniu cyfrowym|ograniczonym czasie i budżecie|systemów projektowych|zasady UX|6 years of experience|15 years in digital design|limited time and budget|e-commerce|design systems|UX principles)$/i.test(part)
      ? <strong key={i} className="home-accent">{part}</strong>
      : <span key={i}>{part}</span>
  )}</>
}

export function Heading({ children }: { children: React.ReactNode }) {
  return <div className="home-section-heading"><h2 data-reveal="text">{children}</h2><div className="home-divider" data-reveal="line" data-reveal-order={1} /></div>
}

export async function PortfolioHeader({ about = false, studies = false, portfolio = false }: { about?: boolean, studies?: boolean, portfolio?: boolean }) {
  const pl = await isPolish()
  const home = about || studies || portfolio ? "/preview/home" : ""
  return (
      <header className="home-header">
        <SmoothScroll />
        <HomeLogo href={home + "#top"} />
        <nav className="home-nav" aria-label={pl ? "Nawigacja główna" : "Main navigation"}>
          <a href={home + "#top"}><Shine>{pl ? "Start" : "Home"}</Shine></a><a href={about ? "#top" : "/about"} aria-current={about ? "page" : undefined}><Shine>{pl ? "O mnie" : "About me"}</Shine></a>
          <a href="/case-studies" aria-current={studies ? "page" : undefined}><Shine>{pl ? "Realizacje" : "Case Studies"}</Shine></a><a href={portfolio ? "#top" : "/portfolio"} aria-current={portfolio ? "page" : undefined}><Shine>Portfolio</Shine></a>
          <a href="#contact"><Shine>{pl ? "Kontakt" : "Contact"}</Shine></a>
        </nav>
        <a className="home-pill header-cta" href="#contact"><ButtonLabel>{pl ? "Porozmawiajmy" : "Let’s talk"}</ButtonLabel></a>
        <LanguageSwitch pl={pl} />
        <MobileMenu pl={pl} about={about} studies={studies} portfolio={portfolio} />
      </header>
  )
}

export async function PortfolioContact({ contact }: { contact: SiteContent["contact"] }) {
  const pl = await isPolish()
  return (
      <ContactScene pl={pl} email={contact.email} eyebrow={contact.eyebrow}
        heading={<Heading>{pl ? "Kontakt" : "Contact me"}</Heading>}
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
            <p>© {new Date().getFullYear()} DEMIGOD. {pl ? "Wszelkie prawa zastrzeżone." : "All rights reserved."}</p>
          </div>
      </ContactScene>
  )
}
