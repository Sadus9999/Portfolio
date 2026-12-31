"use client"

import { currentVisit } from "../preview/home/scrollHistory"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

const pageSize = 6

export default function StudyList({ pl, types, children }: { pl:boolean, types: string[], children: ReactNode[] }) {
  const [filter, setFilter] = useState("")
  const [page, setPage] = useState(0)
  useLayoutEffect(() => {
    const {study} = currentVisit().visit
    if (study) {
      setFilter(study.filter)
      setPage(study.page)
    }
  }, [])
  const controls = useRef<HTMLDivElement>(null)
  const categories = [...new Set(types)]
  const matches = types.flatMap((type, i) => !filter || type === filter ? [i] : [])
  const total = Math.ceil(matches.length / pageSize)
  const visible = new Set(matches.slice(page * pageSize, (page + 1) * pageSize))

  function changePage(next: number) {
    currentVisit().visit.study = {filter, page:next}
    setPage(next)
    controls.current?.focus({ preventScroll: true })
    controls.current?.scrollIntoView({ block: "start" })
  }

  return <>
    <div ref={controls} className="study-filters" role="group" aria-label={pl ? "Typ projektu" : "Project type"} tabIndex={-1}>
      {categories.length > 1 && ["", ...categories].map(type =>
        <button key={type} aria-pressed={type === filter} onClick={() => {
          currentVisit().visit.study = {filter:type, page:0}
          setFilter(type)
          setPage(0)
        }}>{type || (pl ? "Wszystkie" : "All")}</button>
      )}
    </div>
    <div className="study-list" aria-live="polite">
      {children.map((card, i) => <div key={i} hidden={!visible.has(i)}>{card}</div>)}
    </div>
    {total > 1 && <nav className="study-pages" aria-label="Case studies pages">
      <button disabled={!page} onClick={() => changePage(page - 1)}>{pl ? "Poprzednia" : "Previous"}</button>
      <span>{page + 1} / {total}</span>
      <button disabled={page + 1 === total} onClick={() => changePage(page + 1)}>{pl ? "Następna" : "Next"}</button>
    </nav>}
  </>
}
