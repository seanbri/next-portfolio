/*
 * A reduced version of the "Silk" shader from the 21st.dev Shader Builder that renders the same
 * picture as the full export.
 */
const VERTEX_SHADER = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;

const float SEED = 1581.0;
const float GRAIN = 0.22;
const float CONTRAST = 1.113;

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 palette(float x) {
  float f = clamp(x, 0.0, 1.0) * 3.0;
  vec3 c = vec3(0.03922, 0.05882, 0.0);
  c = mix(c, vec3(0.07451, 0.20784, 0.05098), smoothstep(0.0, 1.0, f));
  c = mix(c, vec3(0.85098, 0.99608, 0.60392), smoothstep(0.0, 1.0, f - 1.0));
  return mix(c, vec3(0.07451, 0.09412, 0.00392), smoothstep(0.0, 1.0, f - 2.0));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  vec2 q = (p * 1.26 + vec2(-0.23, 0.0)) * 1.6;
  for (float i = 1.0; i < 5.0; i += 1.0) {
    q.x += 0.3265 / i * cos(i * 2.4 * q.y + u_time * 0.8 + SEED);
    q.y += 0.3265 / i * cos(i * 1.7 * q.x + u_time * 0.6);
  }
  vec3 col = palette(0.5 + 0.5 * sin(q.x + q.y));
  col = (col - 0.5) * CONTRAST + 0.5;
  col += (grainHash(gl_FragCoord.xy + SEED * vec2(17.0, 31.0)) - 0.5) * GRAIN;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

const TIME_SCALE = 0.309
/** The movement is slow, and the browser blurs the glass above it again for each frame. */
const FRAME_MS = 1000 / 30
const MAX_PIXEL_RATIO = 2
const MAX_PIXELS = 2_000_000

export type SilkAnimation = {
  /** Holds the current frame. */
  pause: () => void
  resume: () => void
  destroy: () => void
}

/**
 * Draws the silk into `host` until destroyed, resting while the tab is hidden. `onDrawn` reports
 * whether there is a picture: true after the first frame, false if the graphics context is lost.
 * Returns undefined, and never calls `onDrawn`, when WebGL is not available.
 */
export function startSilk(
  host: HTMLElement,
  onDrawn: (drawn: boolean) => void,
): SilkAnimation | undefined {
  // A canvas of its own per start: a context that was given up can't be used again.
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  const gl = canvas.getContext('webgl', {
    antialias: false,
    powerPreference: 'low-power',
  })
  const program = gl && createProgram(gl)
  if (!gl || !program) return undefined

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  // One triangle that covers the whole screen.
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  const position = gl.getAttribLocation(program, 'a_position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const resolution = gl.getUniformLocation(program, 'u_resolution')
  const time = gl.getUniformLocation(program, 'u_time')

  let frame = 0
  let elapsed = 0
  let lastDraw = 0
  let paused = false
  let lost = false
  let drawn = false

  function draw() {
    gl!.uniform2f(resolution, canvas.width, canvas.height)
    gl!.uniform1f(time, (elapsed / 1000) * TIME_SCALE)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    if (!drawn) onDrawn((drawn = true))
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const passed = now - lastDraw
    // Half a display frame of tolerance, so 60 Hz screens draw every second frame.
    if (passed < FRAME_MS - 8) return
    // A long gap means the loop was resting: carry on from the same picture.
    elapsed += Math.min(passed, 100)
    lastDraw = now
    draw()
  }

  function update() {
    cancelAnimationFrame(frame)
    if (!paused && !lost && document.visibilityState === 'visible')
      frame = requestAnimationFrame(tick)
  }

  const resizeObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (!width || !height || lost) return
    const scale = Math.min(
      window.devicePixelRatio || 1,
      MAX_PIXEL_RATIO,
      Math.sqrt(MAX_PIXELS / (width * height)),
    )
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    // Resizing clears the canvas, also while paused.
    draw()
  })

  canvas.addEventListener('webglcontextlost', () => {
    lost = true
    update()
    onDrawn(false)
  })
  document.addEventListener('visibilitychange', update)
  host.append(canvas)
  resizeObserver.observe(host)
  update()

  return {
    pause() {
      paused = true
      update()
    },
    resume() {
      paused = false
      update()
    },
    destroy() {
      lost = true
      update()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', update)
      canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}
