"use client"

import { useRef, useState, type ComponentProps } from "react"
import { XMarkIcon } from "@heroicons/react/24/outline"

type Props = ComponentProps<"a"> & { href: string; title: string; video: boolean }

export default function ProjectPreview({ href, title, video, children, ...props }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [active, setActive] = useState(false)
  const pl = typeof document !== "undefined" && document.documentElement.lang === "pl"
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading")
  const media = {
    className: status === "ready" ? "preview-ready" : "",
    onError: () => setStatus("failed"),
  }

  async function close() {
    const box = dialog.current
    if (!box || box.hasAttribute("data-closing")) return
    box.setAttribute("data-closing", "")
    await Promise.allSettled(box.getAnimations().map(anim => anim.finished))
    box.close()
    box.removeAttribute("data-closing")
  }

  return <>
    <a {...props} href={href} aria-haspopup="dialog" onClick={event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !dialog.current?.showModal) return
      event.preventDefault()
      setStatus("loading")
      setActive(true)
      dialog.current.showModal()
    }}>{children}</a>
    <dialog ref={dialog} aria-label={title} className="project-preview"
      onClose={() => setActive(false)}
      onCancel={event => { event.preventDefault(); void close() }}
      onClick={event => { if (event.target === event.currentTarget) void close() }}>
      <button type="button" aria-label={active && pl ? "Zamknij podgląd" : "Close preview"} onClick={close}><XMarkIcon width={24} /></button>
      {active && status === "loading" && <span className="preview-loading" role="status">{pl ? "Ładowanie…" : "Loading…"}</span>}
      {active && (status === "failed" ? <a href={href}>{pl ? "Otwórz oryginał" : "Open original"}</a> : video
        ? <video src={href} controls playsInline autoPlay {...media} onLoadedData={() => setStatus("ready")} />
        : <img src={href} alt={title} {...media} onLoad={() => setStatus("ready")} />)}
    </dialog>
  </>
}
