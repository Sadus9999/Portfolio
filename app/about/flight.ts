import { createMeteors } from "../preview/home/Meteors"
import { landscape } from "./landscape"

export type VoyageFactory = (
  gl: WebGLRenderingContext, compile: (type: number, src: string) => WebGLShader,
  program: WebGLProgram, portrait: boolean
) => {
  render(w: number, h: number, focus: number, galaxy: number, time: number, buffer: WebGLBuffer, homePull?: number, offset?: number, shift?: number, dx?: number, dy?: number, descent?: number, target?: number, destination?: number, arrival?: number, arrivalShift?: number): void
  sky(time: number): void
  loaded: Promise<unknown>
  glass(): void
  dispose(): void
}

// Periodic, seeded ridged noise. Bake once so terrain intersection needs
// one filtered height sample per step, even for the fine erosion layers.
let cachedRelief: Uint8Array | undefined
function relief() {
  if (cachedRelief) return cachedRelief
  const size = 512
  const map = new Float32Array(size * size)
  let seed = 7463
  for (let cells = 8; cells <= size; cells *= 2) {
    const grid = Float32Array.from({ length: cells * cells }, () => {
      seed ^= seed << 13
      seed ^= seed >>> 17
      seed ^= seed << 5
      return (seed >>> 0) / 4294967296
    })
    const weight = Math.pow(8 / cells, .82)
    for (let y = 0; y < size; y++) {
      const v = y * cells / size
      const row = Math.floor(v) * cells
      const next = (row + cells) % grid.length
      const fy = v % 1
      const t = fy * fy * (3 - 2 * fy)
      for (let x = 0; x < size; x++) {
        const u = x * cells / size
        const j = Math.floor(u), k = (j + 1) % cells
        const fx = u % 1
        const s = fx * fx * (3 - 2 * fx)
        const a = grid[row+j] * (1-s) + grid[row+k] * s
        const b = grid[next+j] * (1-s) + grid[next+k] * s
        map[y*size+x] += weight * (1 - Math.abs(2 * (a + (b-a)*t) - 1))
      }
    }
  }
  cachedRelief = Uint8Array.from(map, h => Math.min(255, 110*h))
  return cachedRelief
}

type Pose = {
  destination?: number, arrival?: number, arrivalShift?: number,
  target: number,
  pull: number, far: number, offset: number, focus: number, shift: number,
  dx: number, dy: number, down: number, progress: number, exit: number
}
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const earth: Pose = { target:0, pull:0, far:0, offset:0, focus:0, shift:0, dx:0, dy:0, down:0, progress:0, exit:0 }
function aboutPose(p: number): Pose {
  const exit = clamp((p-.72)/.28)
  return {
    ...earth, target:6, pull:1, offset:1, progress:p, exit,
    down:ease(p/.63)*(1-ease(exit/.39)),
    shift:1-ease((exit-.15)/.24),
    focus:1-ease((exit-.48)/.24),
    far:ease((exit-.75)/.25)
  }
}

function createScene(canvas: HTMLCanvasElement, makeVoyage: VoyageFactory, stormShader: string) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false })
  if (!gl) return
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) ?? "")
    return shader
  }
  const program = gl.createProgram()!
  const vertex = compile(gl.VERTEX_SHADER, "attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}")
  const fragment = compile(gl.FRAGMENT_SHADER, landscape(stormShader))
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) ?? "")
  gl.useProgram(program)
  const triangle = gl.createBuffer()!
  const attr = gl.getAttribLocation(program, "a")
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 512, 512, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, relief())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const view = gl.getUniformLocation(program, "view")
  const flight = gl.getUniformLocation(program, "flight")
  const galaxy = makeVoyage(gl, compile, program, canvas.clientWidth <= 760)
  const meteors = createMeteors()
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  let pose = {...earth}
  let flying: Pose | undefined
  let frame = 0, scale = 1, sample = 0, frames = 0
  let loaded = false, disposed = false
  let slot: HTMLElement | undefined
  const measure = () => {
    if (!slot?.classList.contains("bio-flight") || slot.closest("[hidden]")) return
    const contact = document.getElementById("contact")
    if (!contact) return
    const top = contact.getBoundingClientRect().top + scrollY
    const end = Math.max(1, Math.min(top, document.documentElement.scrollHeight - innerHeight))
    if (slot.dataset.planet === "desert" || slot.dataset.planet === "wetlands") {
      const travel = motion.matches ? 0 : clamp(scrollY/end)
      const departure = motion.matches ? 0 : clamp(1-(end-scrollY)/(innerHeight*1.35))
      pose = {
        ...earth, target:slot.dataset.planet === "wetlands" ? 7 : 5, pull:1, offset:1,
        focus:(1-.009*travel)*(1-ease(departure/.72)),
        shift:1-ease(departure/.55), far:ease((departure-.6)/.4)
      }
      return
    }
    const lift = Math.max(end*.48, end-canvas.clientHeight*2.65)
    const p = scrollY < lift ? .72*clamp(scrollY/lift) : .72+.28*clamp((scrollY-lift)/(end-lift))
    pose = aboutPose(motion.matches ? 0 : p)
  }
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(2200000/Math.max(1,w*h)))*scale
    const width = Math.max(1, Math.round(w*ratio)), height = Math.max(1, Math.round(h*ratio))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    gl.viewport(0,0,width,height)
    measure()
  }
  let resizePending = true
  const draw = (now: number) => {
    frame = 0
    if (!flying && !canvas.clientWidth) return
    if (!loaded || disposed || document.hidden || gl.isContextLost()) return
    // Resizing clears WebGL. Repaint in the same frame, including adaptive DPR changes.
    if (resizePending) {
      resizePending = false
      resize()
    }
    const time = motion.matches ? 0 : now/1000
    const camera = flying ?? pose
    const { pull, far, offset, focus, shift, dx, dy, down, progress, exit } = camera
    const { width, height } = canvas
    // Only the descent through the atmosphere needs the terrain renderer.
    const blend = 1-ease((down-.18)/.06)
    if (blend > 0) galaxy.render(width,height,focus,far,time,triangle,pull,offset,shift,dx,dy,down,camera.target || 6,
      camera.destination,camera.arrival,camera.arrivalShift)
    if (blend < 1) {
      galaxy.sky(time)
      gl.bindBuffer(gl.ARRAY_BUFFER, triangle)
      gl.enableVertexAttribArray(attr)
      gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
      gl.uniform4f(view,width,height,time,progress)
      gl.uniform3f(flight,down,exit,blend)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
    gl.disable(gl.BLEND)
    if (!flying && (pull > 0 || down > 0)) galaxy.glass()
    if (slot && !slot.hasAttribute("data-ready")) slot.dataset.ready = ""
    if (!motion.matches) {
      if (!sample) sample = now
      frames++
      if (now-sample > 1200) {
        if (!flying && frames*1000/(now-sample)<43 && scale>.8) {
          scale *= .83
          resizePending = true
        }
        sample = now
        frames = 0
      }
      frame = requestAnimationFrame(draw)
    }
  }
  const restart = () => {
    cancelAnimationFrame(frame)
    resizePending = true
    frame = requestAnimationFrame(draw)
  }
  const lost = () => {
    loaded = false
    cancelAnimationFrame(frame)
    if (slot) {
      delete slot.dataset.ready
      slot.dataset.failed = ""
    }
  }
  canvas.addEventListener("webglcontextlost", lost)
  const observer = new ResizeObserver(restart)
  observer.observe(canvas)
  galaxy.loaded.then(() => {
    if (disposed || gl.isContextLost()) return
    loaded = true
    restart()
  })
  window.addEventListener("scroll",measure,{passive:true})
  document.addEventListener("visibilitychange",restart)
  motion.addEventListener("change",restart)
  function attach() {
    if (!slot) return
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"
    slot.prepend(canvas)
    meteors.follow(canvas)
    restart()
  }
  return {
    canvas,
    get host() { return slot },
    get ready() { return loaded && !!slot },
    get flying() { return !!flying },
    connect(host: HTMLElement) {
      slot = host
      pose = host.classList.contains("bio-flight") ? aboutPose(0) : {...earth}
      measure()
      if (!flying) attach()
      return {
        resize() {},
        draw(_t:number,_r:number,offset:number,_m:number,_test=0,dx=0,dy=0,pull=0,far=0) {
          if (slot === host) pose = {...earth,offset,dx,dy,pull,far}
        },
        dispose() {
          if (slot !== host) return
          slot = undefined
          if (!flying) releaseScene()
        }
      }
    },
    begin(fromArticle = false) {
      // The hidden list may have been left at its footer.
      const start = fromArticle
        ? {...earth, target:5, pull:1, offset:1, focus:1, shift:1}
        : {...pose}
      flying = start
      canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100lvh;z-index:2147483646;background:black"
      document.body.appendChild(canvas)
      meteors.follow(canvas)
      if (fromArticle) restart()
      return start
    },
    measure,
    move(start:Pose,t:number) {
      const end = pose
      const mix = (a:number,b:number,k=t) => a+(b-a)*k
      // Returning to the list keeps the same planet and renderer.
      if (start.target === 5 && end.target === 5) {
        flying = {...end, focus:mix(start.focus,end.focus), shift:mix(start.shift,end.shift), far:mix(start.far,end.far)}
        return
      }
      // One quadratic Bézier through the system. The route clock already
      // eases the endpoints, so keep a nonzero tangent at the midpoint.
      if (start.target && end.target) {
        const down = start.down*ease(1-t/.24) + end.down*ease(1-(1-t)/.24)
        // Keep the ground camera attached until it clears the atmosphere.
        const u = start.down ? t*ease(t/.24) : end.down ? 1-(1-t)*ease((1-t)/.24) : t
        const from = (1-u)**2
        const to = u**2
        flying = {
          ...start, far:mix(start.far,end.far),
          focus:from*start.focus, shift:from*start.shift,
          destination:end.target, arrival:to*end.focus, arrivalShift:to*end.shift,
          down, progress:mix(start.progress,end.progress), exit:mix(start.exit,end.exit)
        }
        return
      }
      const towardRings = slot?.classList.contains("bio-flight")
      const u = towardRings ? t : 1-t
      const track = ease((u-.24)/.76)
      const home = towardRings ? start : end
      const rings = towardRings ? end : start
      const leaveSurface = ease((u-.6)/.4)
      const orbit = rings.down > 0 ? ease((u-.18)/.42) : track
      flying = {
        target:rings.target, pull:mix(home.pull,1,1-(1-u)**1.65),
        offset:mix(home.offset,1,ease(u/.62)),
        dx:mix(start.dx,end.dx),dy:mix(start.dy,end.dy),
        far:mix(start.far,end.far),focus:orbit*rings.focus,
        shift:orbit*rings.shift,down:leaveSurface*rings.down,
        exit:rings.exit,progress:rings.progress
      }
    },
    finish() {
      flying = undefined
      if (slot) attach()
      else releaseScene()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("webglcontextlost", lost)
      window.removeEventListener("scroll",measure)
      document.removeEventListener("visibilitychange",restart)
      motion.removeEventListener("change",restart)
      meteors.dispose()
      galaxy.dispose()
      gl.deleteBuffer(triangle)
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
      canvas.remove()
    }
  }
}

let scene: ReturnType<typeof createScene>
function releaseScene() {
  scene?.dispose()
  scene = undefined
}
export function currentScene() { return scene }
export function connectScene(host: HTMLElement) {
  const api = window.DemigodHero!
  if (!scene) {
    const canvas = document.createElement("canvas")
    canvas.className = "planet-world"
    scene = createScene(canvas,api.makeVoyage,api.stormShader)
  }
  if (!scene) throw Error("WebGL unavailable")
  return scene.connect(host)
}
export function connectHome(placeholder: HTMLCanvasElement) {
  const host = placeholder.parentElement!
  const renderer = connectScene(host)
  placeholder.remove()
  return renderer
}
