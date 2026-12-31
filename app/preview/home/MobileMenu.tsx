"use client"

import { Shine } from "./LinkText"
import { Bars3Icon, XMarkIcon, HomeIcon, UserIcon, MagnifyingGlassIcon, PhotoIcon, EnvelopeIcon } from "@heroicons/react/24/outline"
import { useEffect, useRef } from "react"

const links = [
  { href: "#top", label: "Home", Icon: HomeIcon },
  { href: "/about", label: "About me", Icon: UserIcon },
  { href: "/case-studies", label: "Case Studies", Icon: MagnifyingGlassIcon },
  { href: "/portfolio", label: "Portfolio", Icon: PhotoIcon },
  { href: "#contact", label: "Contact", Icon: EnvelopeIcon },
]

export default function MobileMenu({ pl, about = false, studies = false, portfolio = false }: { pl:boolean, about?: boolean, studies?: boolean, portfolio?: boolean }) {
  const details = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const menu = details.current!
    function outside(event: PointerEvent) {
      if (!menu.contains(event.target as Node)) menu.open = false
    }
    function escape(event: KeyboardEvent) {
      if (menu.open && event.key === "Escape") {
        menu.open = false
        menu.querySelector("summary")?.focus()
      }
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [])

  return (
    <details className="home-mobile-nav" ref={details}>
      <summary aria-label={pl ? "Menu" : "Toggle navigation"}><Bars3Icon width={32} /><XMarkIcon width={32} /></summary>
      <nav aria-label={pl ? "Menu mobilne" : "Mobile navigation"}>
        {links.map(({ href, label, Icon }, i) => (
          <a key={href} href={(portfolio && href === "/portfolio") || about && href === "/about" ? "#top" : (about || studies || portfolio) && href.startsWith("#") && href !== "#contact" ? "/preview/home" + href : href}
            aria-current={(portfolio && href === "/portfolio") || (about && href === "/about") || (studies && href === "/case-studies") ? "page" : undefined} onClick={() => { if (details.current) details.current.open = false }}>
            <Shine>{pl ? ["Start","O mnie","Realizacje","Portfolio","Kontakt"][i] : label}</Shine><Icon width={28} aria-hidden="true" />
          </a>
        ))}
      </nav>
    </details>
  )
}
