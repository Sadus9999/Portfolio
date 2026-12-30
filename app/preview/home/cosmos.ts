function ease(value: number) {
  const x = Math.max(0, Math.min(1, value))
  return x * x * (3 - 2 * x)
}

// The renderer samples these camera targets on its own frame clock.
// Use the same stable viewport and measurements as the sticky panels.
export function createCosmos(planet: HTMLElement) {
  return function update(aboutTop: number, aboutBottom: number, contactTop: number, end: number, vh: number, worksExit?: number) {
    const travel = Math.max(0, vh - aboutBottom)
    const span = Math.max(vh, contactTop - aboutBottom + vh)
    // On desktop, keep the planets close until the completed grid starts leaving.
    // The mobile layout has no pinned grid and retains its continuous zoom.
    const departure = worksExit === undefined ? 1 : ease(-worksExit / vh)
    const pull = ease(travel / (1.14 * vh)) * (.94 + .06 * departure)
    const progress = worksExit === undefined
      ? Math.max(0, (travel - 1.14 * vh) / Math.max(vh, span - 1.14 * vh - end))
      : ease(-worksExit / Math.max(vh, contactTop - worksExit - end))
    const finale = ease((vh * 1.55 - contactTop) / Math.max(1, vh * 1.55 - end))
    planet.dataset.heroOffset = String(Math.max(0, (vh - aboutTop) / vh))
    planet.dataset.pull = String(pull)
    planet.dataset.voyage = String(.68 * Math.min(1, progress) + .32 * finale)
  }
}
