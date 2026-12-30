import { defaultSiteContent, loadSiteContent } from "@/lib/site-content"
import { Heading, HighlightedStatement, PortfolioContact, PortfolioHeader } from "../preview/home/PortfolioLayout"
import AboutScene from "./AboutScene"
import "../preview/home/design.css"
import "../preview/home/home.css"
import "../preview/home/contact.css"
import "../preview/home/mobile.css"
import "./about.css"

export const dynamic = "force-dynamic"
export const metadata = {
  title: "About Michał Okoń | DEMIGOD",
  description: "Product design, UX/UI and digital design experience, skills and qualifications of Michał Okoń.",
}

const tools = [
  ["FigmaLogo", "Figma"], ["AdobeXdCcIcon", "Adobe XD"], ["AdobePhotoshopCcIcon", "Photoshop"],
  ["AdobeAfterEffectsCcIcon", "After Effects"], ["AdobeIllustratorCcIcon", "Illustrator"],
]
const skills = ["UX audit and heuristic analysis", "Interaction design", "Information architecture", "Conversion-oriented design", "Design systems"]
const tags = ["Figma", "Photoshop", "After Effects", "Illustrator", "Communications", "Problem solving", "DTP", "Project management"]
const jobs = [
  {
    company: "Grupa Aleinvest sp. z o.o.", role: "Product Designer", since: "October 2023", location: "Hybrid work",
    tasks: [
      "Designing web and mobile interfaces for commercial products and services",
      "Creating conversion-oriented landing pages and e-commerce solutions",
      "Improving the usability and information architecture of existing digital products",
      "Translating business requirements into functional UI solutions",
      "Collaborating with developers and stakeholders",
    ],
  },
  {
    company: "N42 Creative Solutions sp. z o.o.", role: "Product Designer", since: "January 2020", location: "Home office",
    tasks: [
      "Designing applications, websites, landing pages, and digital interfaces",
      "Supporting product and marketing projects in the area of UI",
      "Creating consistent visual systems and components",
      "Collaborating with design and development teams",
    ],
  },
  {
    company: "epaka.pl", role: "Graphic Designer", since: "2024", location: "Home office",
    tasks: ["Preparing marketing materials and graphics for social media and creating short videos and promotional materials"],
  },
]

function Profile({ email }: { email: string }) {
  const details = [
    ["HeroiconsOutlineEnvelope", email, "mailto:" + email],
    ["HeroiconsSolidDevicePhoneMobile", "+48 660 447 105", "tel:+48660447105"],
    ["MapPoint", "Warsaw", ""],
    ["HeroiconsSomeLinkedin", "LinkedIn", "https://www.linkedin.com/in/michal-okon/"],
    ["HeroiconsSomeDribbble", "Dribbble", "https://dribbble.com/Michal_Okon"],
    ["HeroiconsSomeBehance", "Behance", "https://www.behance.net/michalokon"],
  ]
  return <aside className="bio-card bio-profile media-frame">
    <div>
      <img className="bio-photo" src="/about/Frame3591.png" alt="Michał Okoń" width="352" height="381" />
      <h2>Michał Okoń</h2>
      <p className="bio-role">Product Designer | UX/UI</p>
      <h3>Contact Details</h3>
      <ul>{details.map(([icon, label, href]) => <li key={icon}>
        <img src={"/about/" + icon + ".svg"} alt="" width="24" height="24" />
        {href ? <a href={href}>{label}</a> : label}
      </li>)}</ul>
    </div>
    <div>
      <h3>Skills</h3>
      <h4>Basic skills</h4>
      <ul>{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
      <h4>Tools</h4>
      <p>Figma (advanced), FigJam<br />Adobe CC (Photoshop, Illustrator, InDesign, After Effects)</p>
      <p>Analytics and testing tools<br />Google Analytics, Hotjar, Maze</p>
      <h4>Native language</h4><p>Polish</p>
      <h4>Foreign languages</h4><p>English B2</p>
    </div>
  </aside>
}

export default async function AboutPage() {
  const local = process.env.NODE_ENV === "development" && process.env.DEMIGOD_LOCAL_PREVIEW === "1"
  const { contact } = local ? defaultSiteContent : await loadSiteContent()
  return <main className="demigod-home bio" id="top" lang="en">
    <PortfolioHeader about />
    <AboutScene />
    <div className="bio-body">
      <nav aria-label="Breadcrumb" className="bio-crumb">
        <a href="/preview/home#top"><img src="/about/HeroiconsOutlineHome.svg" width="24" height="24" alt="Home" /></a>
        <span>/</span> About me
      </nav>
      <div className="bio-title">
        <p>Get to know me</p>
        <h1>About <em>me</em></h1>
      </div>
      <div className="bio-columns">
        <Profile email={contact.email} />
        <div className="bio-history">
          <Heading>A bit about me</Heading>
          <p className="home-statement"><HighlightedStatement value={defaultSiteContent.about.statement + " Has experience in e-commerce, web applications, and design systems, delivering practical solutions based on proven UX principles and real business realities."} /></p>
          <div className="bio-tools">{tools.map(([file, label]) =>
            <span className="bio-tool media-frame" key={file}>
              <img src={"/about/" + file + ".png"} alt={label} width="56" height="56" />
            </span>)}</div>
          <Heading>Latest experience</Heading>
          {jobs.map(job => <article className="bio-card media-frame" key={job.company}>
            <h3>{job.company}</h3>
            <strong className="bio-badge">{job.role}</strong>
            <p>{job.since} – present</p>
            <small><img src="/about/Pin.svg" alt="" width="20" height="20" />Warsaw, Woj. Mazowieckie, Poland · {job.location}</small>
            <ul>{job.tasks.map(task => <li key={task}>{task}</li>)}</ul>
            <div className="bio-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          </article>)}
          <p>and more...</p>
          <Heading>Certificates</Heading>
          <article className="bio-card media-frame">
            <h3>infoShare Academy — UX/UI Design Bootcamp (280h)</h3>
            <p>02.2023 – 10.2023</p>
            <p>Fundamentals of UX research, information architecture, prototyping, and interface design.</p>
            <p><strong>Final project</strong> · A mobile application for task management for people with ADHD.</p>
          </article>
        </div>
      </div>
    </div>
    <PortfolioContact contact={contact} />
  </main>
}
