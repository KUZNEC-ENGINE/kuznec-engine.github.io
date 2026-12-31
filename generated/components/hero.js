// The camera passes one repeating strip of terrain. Only the row offset changes per frame.
const sky = document.querySelector('.sky')
const surface = sky.querySelector('canvas')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// Multiple of both the six-row highlights and the four-row dots.
const period = 96
const rowsPerSecond = 1.2
const frameInterval = 1000/30

function terrain(gl) {
  const columns = 151, depth = 108
  const heights = new Float32Array(columns * (period + depth + 1))
  const indices = new Uint16Array((period + depth) * (columns - 1) * 6)
  const hill = x => Math.exp(-x*x)
  const angle = 2*Math.PI/period
  let seed = 984576
  for (let i=0; i<heights.length; i++) {
    const row = Math.floor(i/columns), x = i%columns - 106
    if (row >= period) {
      heights[i] = heights[i-period*columns]
      continue
    }
    const a = angle*row
    const left = hill((x+21+2*Math.cos(a*2))/10)
    const right = hill((x-19+2*Math.sin(a*2))/9)
    const peaks = left*(228-55*Math.cos(2*a+.9)) + right*(249-63*Math.cos(2*a+.1))
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    const rock = .94 + .09*Math.sin(.63*x+5*a) + .07*Math.cos(.92*x-3*a)
      + .04*Math.cos(1.7*x+7*a) + .09*(seed/4294967296-.5)
    heights[i] = (peaks+26)*rock + 11*Math.cos(.32*x+4*a) + 20*Math.sin(2*a-.22*x)
  }
  for (let i=0,k=0; i<heights.length-columns; i++) {
    if ((i+1)%columns===0) continue
    indices[k++]=i; indices[k++]=i+1; indices[k++]=i+columns+1
    indices[k++]=i; indices[k++]=i+columns+1; indices[k++]=i+columns
  }

  const program = gl.createProgram()
  function shader(type, source) {
    const stage = gl.createShader(type)
    gl.shaderSource(stage, '#version 300 es\n'+source)
    gl.compileShader(stage)
    if (!gl.getShaderParameter(stage,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage))
    gl.attachShader(program,stage)
    gl.deleteShader(stage)
  }
  shader(gl.VERTEX_SHADER, `
    layout(location=0) in float height;
    uniform float camera;
    out vec2 grid;
    out float depth;
    out float light;
    void main() {
      grid = vec2(gl_VertexID % ${columns} - 106, gl_VertexID / ${columns});
      float z = max(0.,(grid.y-camera)/83.);
      float x = 1910. + grid.x * (19. + 39.*z*z);
      float y = 580. + 477.*z*z - height*smoothstep(0.,.52,z)*(.64+.82*z);
      gl_Position = vec4(x/1350.-1.,1.-y/450.,0.,1.);
      depth = z;
      light = smoothstep(.20,.64,x/2700.);
    }`)
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    in vec2 grid;
    in float depth;
    in float light;
    out vec4 color;
    void main() {
      vec3 uv = vec3(grid,grid.x-grid.y);
      // Measure spacing perpendicular to each line, independent of its angle.
      vec3 dx = dFdx(uv), dy = dFdy(uv);
      vec3 px = max(sqrt(dx*dx+dy*dy),vec3(.001));
      vec3 d = abs(fract(uv+.5)-.5)/px;
      // Smooth thin wires over neighbouring pixels. When the spacing falls
      // below two pixels, blend into a low-contrast wash instead of aliasing.
      vec3 lines = 1.-smoothstep(vec3(0.),vec3(1.20,1.35,1.12),d);
      lines = mix(lines,vec3(.45),smoothstep(vec3(.24),vec3(.50),px));
      float orange = abs(mod(grid.y+3.,6.)-3.)/px.y;
      float dotDist = length((mod(grid,4.)-2.)/px.xy);
      vec3 ink = mix(vec3(1.,.40,.29),vec3(.45,.30,.75),min(depth*1.1,1.));
      vec3 fill = mix(vec3(.23,.105,.25),vec3(.027,.039,.102),min(depth*1.6,1.));
      float wire = max(max(lines.x*.34,lines.y*.63),lines.z*.25);
      vec3 rgb = mix(fill,ink,wire);
      float stripe = .70*(1.-smoothstep(.05,1.48,orange))*(1.-smoothstep(.8,2.5,px.y));
      float dotGlow = (1.-smoothstep(.35,1.64,dotDist))*(1.-smoothstep(.35,1.,max(px.x,px.y)));
      float accent = max(stripe,dotGlow);
      rgb = mix(rgb,vec3(1.,.53,.39),accent*smoothstep(.04,.3,depth));
      color = vec4(mix(vec3(.03,.046,.10),rgb,light),1.);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,heights,gl.STATIC_DRAW)
  gl.vertexAttribPointer(0,1,gl.FLOAT,false,0,0)
  gl.enableVertexAttribArray(0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
  const camera = gl.getUniformLocation(program,'camera')
  const stride = (columns-1)*6
  return phase => {
    // Both ends of the buffer have identical rows. Shift the draw range only
    // when a full row has passed, leaving fractional travel to the vertex shader.
    const start = period-phase
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(camera,start)
    gl.drawElements(gl.TRIANGLES,depth*stride,gl.UNSIGNED_SHORT,Math.floor(start)*stride*2)
  }
}

let visible = false, draw, frame, last, nextFrame, phase = 0
function animate(now) {
  frame = requestAnimationFrame(animate)
  if (last !== undefined) {
    if (now < nextFrame-1) return
    phase = (phase + (now-last)*rowsPerSecond/1000)%period
    nextFrame += frameInterval
    if (nextFrame <= now) nextFrame = now+frameInterval
  } else {
    nextFrame = now+frameInterval
  }
  last = now
  draw(phase)
  if (surface.hidden) surface.hidden = false
}
function updateFlight() {
  cancelAnimationFrame(frame)
  last = undefined
  if (reduced.matches) surface.hidden = true
  if (!visible || document.hidden || reduced.matches || !surface.width) return
  if (!draw) {
    const gl = surface.getContext('webgl2',{depth:false,antialias:true,powerPreference:'low-power'})
    if (!gl || gl.isContextLost()) return
    draw = terrain(gl)
  }
  frame = requestAnimationFrame(animate)
}
surface.addEventListener('webglcontextlost', event => {
  event.preventDefault()
  cancelAnimationFrame(frame)
  surface.hidden = true
  draw = undefined
})
surface.addEventListener('webglcontextrestored', updateFlight)
document.addEventListener('visibilitychange', updateFlight)
reduced.addEventListener('change', updateFlight)
new ResizeObserver(([entry]) => {
  const {width,height} = entry.contentRect
  const resolution = Math.min(900,Math.ceil(Math.max(width/3,height)*devicePixelRatio))
  if (surface.height === resolution && surface.width === resolution*3) return
  surface.height = resolution
  surface.width = surface.height*3
  if (draw) {
    const gl = surface.getContext('webgl2')
    gl.viewport(0,0,surface.width,surface.height)
  }
  updateFlight()
}).observe(sky)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  updateFlight()
}).observe(sky)
