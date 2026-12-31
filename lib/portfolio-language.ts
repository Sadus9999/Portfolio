import { cache } from "react"
import { cookies, headers } from "next/headers"
import type { SiteContent } from "./site-content"

export const isPolish = cache(async () => {
  const saved = (await cookies()).get("dg-language")?.value
  if (saved === "pl" || saved === "en") return saved === "pl"
  const languages = (await headers()).get("accept-language") || ""
  const preferred = languages.split(",").map(entry => {
    const [tag, q = "1"] = entry.trim().split(/;\s*q=/i)
    return { tag, weight: Number(q) }
  }).filter(item => item.weight > 0).sort((a,b) => b.weight - a.weight)[0]
  return /^pl(?:-|$)/i.test(preferred?.tag || "")
})

const cases: Record<string, [string,string]> = {
  luisa: ["Sklep internetowy premium", "Nowy sklep Butiku Luisa. Od filmu z kolekcją po kasę każdy etap pomaga klientkom wybrać stylizację i kupić ubrania."],
  "auto-parts": ["Sklep z częściami samochodowymi", "Sklep, w którym łatwo znaleźć i kupić części samochodowe."],
  corporate: ["Strona firmowa", "Strona prezentująca maszyny pakujące i linie produkcyjne."],
}
const services: Record<string,[string,string]> = {
  graphic: ["Projektowanie graficzne","Od ponad 15 lat zajmuję się komunikacją wizualną i tworzeniem marek. Jestem grafikiem z wykształcenia i z pasji."],
  uiux: ["Projektowanie UX/UI","Projektuję przejrzyste interfejsy, które ułatwiają korzystanie z produktu i pomagają zwiększyć konwersję."],
  motion: ["Animacja","Tworzę filmy instruktażowe, animacje produktowe i historie opowiedziane ruchem."],
}
export function localize(content: SiteContent, pl: boolean): SiteContent {
  if (!pl) return content
  return {
    ...content,
    hero: {...content.hero, eyebrow:"Zmieniam pomysły w", headlineTop:"Skuteczne", headlineBottom:"produkty",
      leftNote:"Dobry wygląd to\ndopiero początek.\nProjektuję po to,\nby wszystko działało\nlepiej.",
      rightNote:"Mniej przeszkód.\nWięcej jasności.\nLepsze doświadczenia.", cta:"Zobacz realizacje"},
    about: { statement:"Jestem projektantem produktów. Mam ponad 6 lat doświadczenia w UX/UI i ponad 15 lat w projektowaniu cyfrowym. Pomagam zwiększać użyteczność, przejrzystość i konwersję w serwisach internetowych i aplikacjach mobilnych, zwłaszcza przy ograniczonym czasie i budżecie.", cta:"Więcej o mnie" },
    services: content.services.map(s => services[s.id] ? {...s,title:services[s.id][0],description:services[s.id][1]} : s),
    caseStudies: content.caseStudies.map(s => cases[s.id] ? {...s,title:cases[s.id][0],description:cases[s.id][1],
      category:s.category === "UX/UI Design" ? "Projektowanie UX/UI" : s.category,
      projectType:s.projectType === "Corporate" ? "Strony firmowe" : s.projectType} : s),
    capabilities: {...content.capabilities,
      statement:"Mam doświadczenie w e-commerce, aplikacjach internetowych i tworzeniu systemów projektowych. Łączę sprawdzone zasady UX z realnymi potrzebami biznesu.",
      columns:[
        {title:"Marka",items:["Logo i znaki","Identyfikacja wizualna","Nazewnictwo","Księga marki"]},
        {title:"Produkt",items:["Opakowania","Etykiety","Ilustracja","Druk"]},
        {title:"Ekran",items:["UI / WWW","Animacja","Grafika telewizyjna"]},
        {title:"AI",items:["Prototypowanie","Automatyzacja pracy","Grafika generatywna","Własne narzędzia"]},
      ]},
    contact:{...content.contact,eyebrow:"Porozmawiajmy"},
    seo:{title:"DEMIGOD — projektowanie produktów cyfrowych",description:"UX/UI, grafika, animacja i wybrane realizacje."},
  }
}

const projectLabels = new Map(Object.entries({
  "mobile app":"Aplikacja mobilna", "online store":"Sklep internetowy", website:"Strona internetowa",
  "linkedin posts":"Posty na LinkedIn", label:"Etykieta", labels:"Etykiety",
  "social media posts":"Posty w mediach społecznościowych", billboards:"Billboardy",
  "promotional animation":"Animacja promocyjna", "film intro":"Czołówka filmu",
  "advertisement on a bus":"Reklama na autobusie", "advertising on buses":"Reklama na autobusach",
  "advertisement on a fence":"Reklama na ogrodzeniu", advertisement:"Reklama",
  "advertisement on a building":"Reklama na budynku", "explainer video":"Film instruktażowy",
  posters:"Plakaty", "kv poster":"Plakat z motywem przewodnim", "exhibition at the store":"Ekspozycja w sklepie",
  battle:"Bitwa", catalog:"Katalog", "battlefiled i inspired":"Inspiracja grą Battlefield I",
  "web design":"Projekt strony", "digital visual":"Grafika cyfrowa", "digital design":"Grafika cyfrowa",
  "pebblify mobile app":"Aplikacja mobilna Pebblify", ulotka:"Ulotka",
}))
export function projectLabel(label:string, pl:boolean) {
  if (!pl) return label === "Ulotka" ? "Flyer" : label
  return projectLabels.get(label.trim().toLowerCase()) ?? label.replace(/^Inspired by /i,"Inspiracja grą ")
}
