// The orbit plane is tilted towards the viewer. Positions are projected in system.ts.
export const orbits = [
  { radius: 87, angle: -2.52, size: 14, color: "#dbbbff" },
  { radius: 162, angle: 1.96, size: 26, color: "#bf85ec" },
  { radius: 224, angle: -.22, size: 30, color: "#8276ed" },
  { radius: 298, angle: -1.92, size: 20, color: "#ed95b1" },
  { radius: 392, angle: .74, size: 222, color: "" },
  { radius: 480, angle: 2.88, size: 59, color: "#797aff" },
]

export default function System() {
  return (
    <div className="cosmic-depth" aria-hidden="true">
      <div className="deep-stars" />
      <div className="spiral-disk" />
      <div className="solar-plane">
        <svg viewBox="-500 -500 1000 1000" fill="none" stroke="#ad97ff" strokeOpacity=".36" strokeWidth=".7">
          {orbits.map(({ radius }) => (
            <ellipse key={radius} rx={radius} ry={radius * .46} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <div className="solar-core" />
        {orbits.map(({ radius, size, color }) => (
          <div key={radius} className={color ? "orbit-body" : "orbit-body ring-world"}
            style={{ width: size / 10 + "%", color }} />
        ))}
      </div>
    </div>
  )
}
