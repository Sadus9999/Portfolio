import { isPolish, localize } from "@/lib/portfolio-language"
import { defaultSiteContent, loadSiteContent } from "@/lib/site-content"
import { Heading, HighlightedStatement, PortfolioContact, PortfolioHeader } from "../preview/home/PortfolioLayout"
import AboutScene from "./AboutScene"
import "../preview/home/design.css"
import "../preview/home/home.css"
import "../preview/home/contact.css"
import "../preview/home/mobile.css"
import "./about.css"

export const dynamic = "force-dynamic"
export async function generateMetadata() {
  return await isPolish() ? {title:"Michał Okoń — o mnie | DEMIGOD", description:"Doświadczenie, umiejętności i kwalifikacje Michała Okonia w projektowaniu produktów cyfrowych i UX/UI."} : {
  title: "About Michał Okoń | DEMIGOD",
  description: "Product design, UX/UI and digital design experience, skills and qualifications of Michał Okoń.",
  }
}

const tools = [
  ["FigmaLogo", "Figma"], ["AdobeXdCcIcon", "Adobe XD"], ["AdobePhotoshopCcIcon", "Photoshop"],
  ["AdobeAfterEffectsCcIcon", "After Effects"], ["AdobeIllustratorCcIcon", "Illustrator"],
]
function profileData(pl:boolean) {
const skills = [pl ? "Audyt UX i analiza heurystyczna" : "UX audit and heuristic analysis", pl ? "Projektowanie interakcji" : "Interaction design", pl ? "Architektura informacji" : "Information architecture", pl ? "Projektowanie z myślą o konwersji" : "Conversion-oriented design", pl ? "Systemy projektowe" : "Design systems"]
const tags = ["Figma", "Photoshop", "After Effects", "Illustrator", pl ? "Komunikacja" : "Communications", pl ? "Rozwiązywanie problemów" : "Problem solving", "DTP", pl ? "Zarządzanie projektami" : "Project management"]
const jobs = [
  {
    company: "Grupa Aleinvest sp. z o.o.", role: pl ? "Projektant produktów" : "Product Designer", since: pl ? "październik 2023" : "October 2023", location: pl ? "Praca hybrydowa" : "Hybrid work",
    tasks: [
      pl ? "Projektowanie interfejsów internetowych i mobilnych dla produktów i usług komercyjnych" : "Designing web and mobile interfaces for commercial products and services",
      pl ? "Tworzenie stron docelowych i sklepów internetowych z myślą o konwersji" : "Creating conversion-oriented landing pages and e-commerce solutions",
      pl ? "Poprawa użyteczności i architektury informacji w istniejących produktach cyfrowych" : "Improving the usability and information architecture of existing digital products",
      pl ? "Przekładanie wymagań biznesowych na funkcjonalne interfejsy" : "Translating business requirements into functional UI solutions",
      pl ? "Współpraca z programistami i interesariuszami" : "Collaborating with developers and stakeholders",
    ],
  },
  {
    company: "N42 Creative Solutions sp. z o.o.", role: pl ? "Projektant produktów" : "Product Designer", since: pl ? "styczeń 2020" : "January 2020", location: pl ? "Praca zdalna" : "Home office",
    tasks: [
      pl ? "Projektowanie aplikacji, serwisów internetowych, stron docelowych i interfejsów" : "Designing applications, websites, landing pages, and digital interfaces",
      pl ? "Wsparcie zespołów produktowych i marketingowych w projektowaniu interfejsów" : "Supporting product and marketing projects in the area of UI",
      pl ? "Tworzenie spójnych systemów wizualnych i komponentów" : "Creating consistent visual systems and components",
      pl ? "Współpraca z zespołami projektowymi i programistycznymi" : "Collaborating with design and development teams",
    ],
  },
  {
    company: "epaka.pl", role: pl ? "Grafik" : "Graphic Designer", since: "2024", location: pl ? "Praca zdalna" : "Home office",
    tasks: [pl ? "Przygotowywanie materiałów marketingowych, grafik do mediów społecznościowych i krótkich filmów promocyjnych" : "Preparing marketing materials and graphics for social media and creating short videos and promotional materials"],
  },
]

return {skills,tags,jobs}
}

function Profile({ email, pl, skills }: { email: string, pl:boolean, skills:string[] }) {
  const details = [
    ["HeroiconsOutlineEnvelope", email, "mailto:" + email],
    ["HeroiconsSolidDevicePhoneMobile", "+48 660 447 105", "tel:+48660447105"],
    ["MapPoint", pl ? "Warszawa" : "Warsaw", ""],
    ["HeroiconsSomeLinkedin", "LinkedIn", "https://www.linkedin.com/in/michal-okon/"],
    ["HeroiconsSomeDribbble", "Dribbble", "https://dribbble.com/Michal_Okon"],
    ["HeroiconsSomeBehance", "Behance", "https://www.behance.net/michalokon"],
  ]
  return <aside className="bio-card bio-profile media-frame">
    <div>
      <img className="bio-photo" src="/about/Frame3591.png" alt="Michał Okoń" width="352" height="381" />
      <h2>Michał Okoń</h2>
      <p className="bio-role">{pl ? "Projektant produktów | UX/UI" : "Product Designer | UX/UI"}</p>
      <h3>{pl ? "Dane kontaktowe" : "Contact Details"}</h3>
      <ul>{details.map(([icon, label, href]) => <li key={icon}>
        <img src={"/about/" + icon + ".svg"} alt="" width="24" height="24" />
        {href ? <a href={href}>{label}</a> : label}
      </li>)}</ul>
    </div>
    <div>
      <h3>{pl ? "Umiejętności" : "Skills"}</h3>
      <h4>{pl ? "Główne kompetencje" : "Basic skills"}</h4>
      <ul>{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
      <h4>{pl ? "Narzędzia" : "Tools"}</h4>
      <p>Figma ({pl ? "poziom zaawansowany" : "advanced"}), FigJam<br />Adobe CC (Photoshop, Illustrator, InDesign, After Effects)</p>
      <p>{pl ? "Narzędzia do analizy i testów" : "Analytics and testing tools"}<br />Google Analytics, Hotjar, Maze</p>
      <h4>{pl ? "Język ojczysty" : "Native language"}</h4><p>{pl ? "Polski" : "Polish"}</p>
      <h4>{pl ? "Języki obce" : "Foreign languages"}</h4><p>{pl ? "Angielski B2" : "English B2"}</p>
    </div>
  </aside>
}

export default async function AboutPage() {
  const local = process.env.NODE_ENV === "development" && process.env.DEMIGOD_LOCAL_PREVIEW === "1"
  const pl = await isPolish()
  const {jobs,skills,tags} = profileData(pl)
  const { contact } = localize(local ? defaultSiteContent : await loadSiteContent(), pl)
  const content = localize(defaultSiteContent, pl)
  return <main className="demigod-home bio" id="top">
    <PortfolioHeader about />
    <AboutScene />
    <div className="bio-body">
      <nav aria-label="Breadcrumb" className="bio-crumb">
        <a href="/preview/home#top"><img src="/about/HeroiconsOutlineHome.svg" width="24" height="24" alt="Home" /></a>
        <span>/</span> {pl ? "O mnie" : "About me"}
      </nav>
      <div className="bio-title">
        <p>{pl ? "Poznaj mnie" : "Get to know me"}</p>
        <h1>{pl ? "O" : "About"} <em>{pl ? "mnie" : "me"}</em></h1>
      </div>
      <div className="bio-columns">
        <Profile pl={pl} skills={skills} email={contact.email} />
        <div className="bio-history">
          <Heading>{pl ? "Kilka słów o mnie" : "A bit about me"}</Heading>
          <p className="home-statement"><HighlightedStatement value={content.about.statement + " " + content.capabilities.statement} /></p>
          <div className="bio-tools">{tools.map(([file, label]) =>
            <span className="bio-tool media-frame" key={file}>
              <img src={"/about/" + file + ".png"} alt={label} width="56" height="56" />
            </span>)}</div>
          <Heading>{pl ? "Doświadczenie" : "Latest experience"}</Heading>
          {jobs.map(job => <article className="bio-card media-frame" key={job.company}>
            <h3>{job.company}</h3>
            <strong className="bio-badge">{job.role}</strong>
            <p>{job.since} – {pl ? "obecnie" : "present"}</p>
            <small><img src="/about/Pin.svg" alt="" width="20" height="20" />{pl ? "Warszawa, woj. mazowieckie, Polska" : "Warsaw, Woj. Mazowieckie, Poland"} · {job.location}</small>
            <ul>{job.tasks.map(task => <li key={task}>{task}</li>)}</ul>
            <div className="bio-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          </article>)}
          <p>{pl ? "i wiele innych…" : "and more..."}</p>
          <Heading>{pl ? "Certyfikaty" : "Certificates"}</Heading>
          <article className="bio-card media-frame">
            <h3>infoShare Academy — UX/UI Design Bootcamp (280h)</h3>
            <p>02.2023 – 10.2023</p>
            <p>{pl ? "Podstawy badań UX, architektury informacji, prototypowania i projektowania interfejsów." : "Fundamentals of UX research, information architecture, prototyping, and interface design."}</p>
            <p><strong>{pl ? "Projekt końcowy" : "Final project"}</strong> · {pl ? "Aplikacja mobilna do zarządzania zadaniami dla osób z ADHD." : "A mobile application for task management for people with ADHD."}</p>
          </article>
        </div>
      </div>
    </div>
    <PortfolioContact contact={contact} />
  </main>
}
