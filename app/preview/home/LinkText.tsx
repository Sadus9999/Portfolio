export function Shine({ children }: { children: string }) {
  return <span className="home-shine">{Array.from(children, (letter, i) => (
    <span key={i} style={{ animationDelay: i * 26 + "ms" }}>{letter === " " ? "\u00a0" : letter}</span>
  ))}</span>
}

export function ButtonLabel({ children }: { children: string }) {
  const [first, ...rest] = children.trim().split(/\s+/)
  return <span><strong>{first}</strong>{rest.length ? " " + rest.join(" ") : ""}</span>
}
