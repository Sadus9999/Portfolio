import { orbits } from "./System"

function ease(value: number) {
  const x = Math.max(0, Math.min(1, value))
  return x * x * (3 - 2 * x)
}

export function createCosmos(hero: HTMLElement, planet: HTMLElement) {
  const sky = hero.querySelector<HTMLElement>(".cosmic-depth")!
  const stars = sky.querySelector<HTMLElement>(".deep-stars")!
  const disk = sky.querySelector<HTMLElement>(".spiral-disk")!
  const plane = sky.querySelector<HTMLElement>(".solar-plane")!
  const bodies = Array.from(plane.querySelectorAll<HTMLElement>(".orbit-body"))
  const portrait = matchMedia("(max-aspect-ratio: 1/1)")
  let previous = ""

  // All distances come from the same layout pass as sticky sections. No second clock.
  return function update(aboutTop: number, aboutBottom: number, contactTop: number, end: number, vh: number) {
    const travel = Math.max(0, vh - aboutBottom)
    const span = Math.max(vh, contactTop - aboutBottom + vh)
    const pull = ease(travel / (1.14 * vh))
    const progress = Math.min(1, travel / span)
    const far = ease((progress - .43) / .57)
    const finale = ease((vh * 1.55 - contactTop) / Math.max(1, vh * 1.55 - end))
    const galaxy = .45 * far + .55 * finale
    const light = 1 - ease((pull - .78) / .22)
    const hold = light > 0 ? Math.max(0, -aboutTop) : 0
    const key = [hold, pull, progress, finale, portrait.matches].join("/")
    if (previous === key) return
    previous = key

    // Keep the live WebGL sphere through the initial zoom. Release its observer
    // when it is small enough to hand off to the third planet.
    planet.style.setProperty("--planet-hold", hold + "px")
    planet.style.setProperty("--planet-light", String(light))
    planet.style.setProperty("--planet-scale", String(Math.exp(-3.15 * pull)))
    sky.style.visibility = travel > 0 ? "visible" : "hidden"
    if (!travel) {
      planet.style.removeProperty("--planet-path")
      return
    }

    stars.style.opacity = String(.68 * ease(pull * 3))
    stars.style.transform = `scale(${1.32 - .32 * progress})`
    disk.style.opacity = String(.83 * galaxy)
    disk.style.transform = `scale(${3.5 - 2.5 * galaxy}) rotate(${(1 - galaxy) * 21}deg)`

    const visible = ease(pull * 1.8) * (1 - ease(galaxy * 1.5))
    plane.style.opacity = String(visible * (.49 + .45 * (1 - ease((travel / vh - 1.18) / .72))))
    if (!visible) return
    const zoom = Math.exp(1.05 * (1 - pull) - .4 * progress - 3.8 * galaxy)
    plane.style.transform = `scale(${zoom})`
    bodies.forEach((body, i) => {
      const { angle, radius } = orbits[i]
      const theta = angle + (progress - .18) * 1.9 * Math.pow(224 / radius, 1.5)
      const x = radius * Math.cos(theta)
      const y = radius * .46 * Math.sin(theta)
      const scale = 1 + .21 * Math.sin(theta)
      body.style.left = 50 + x / 10 + "%"
      body.style.top = 50 + y / 10 + "%"
      body.style.transform = `rotate(${Math.atan2(y, x)}rad) scale(${scale})`
      if (i === 2) {
        body.style.opacity = String(1 - light)
        if (!light) return
        // Map the live canvas centre onto its orbit in the tilted plane.
        const tilt = (portrait.matches ? -47 : -22) * Math.PI / 180
        const follow = ease(pull / .92)
        const unit = portrait.matches ? "112vw" : "min(104vw, 178lvh)"
        const dx = (x * Math.cos(tilt) - y * Math.sin(tilt)) * zoom * follow / 1000
        const dy = (y * Math.cos(tilt) + x * Math.sin(tilt)) * zoom * follow / 1000
        const left = portrait.matches ? 0 : -4 * follow
        planet.style.setProperty("--planet-path",
          `calc(${left}% + ${unit} * ${dx}) calc(${2 * follow}% + ${unit} * ${dy})`)
      }
    })
  }
}
