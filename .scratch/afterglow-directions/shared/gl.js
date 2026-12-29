// The small amount of WebGL2 the three previews share.
export function stage(canvas, frag, { alpha = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true })
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { const l = gl.getShaderInfoLog(x); const n = +(/0:(\d+)/.exec(l) || [])[1]; console.error(l, s.split('\n').slice(n - 2, n + 1).join('\n')) } return x }
  const p = gl.createProgram()
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0,1);}`))
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;precision highp int;in vec2 uv;out vec4 o;\n` + frag))
  gl.linkProgram(p); gl.useProgram(p)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0)
  const loc = {}, u = n => loc[n] ??= gl.getUniformLocation(p, n)
  let units = 0
  return {
    gl, canvas,
    set(o) { gl.useProgram(p); for (const k in o) { const v = o[k]; if (typeof v === 'number') gl.uniform1f(u(k), v); else if (v.length === 2) gl.uniform2fv(u(k), v); else if (v.length === 3) gl.uniform3fv(u(k), v); else gl.uniform4fv(u(k), v) } },
    int(k, v) { gl.uniform1i(u(k), v) },
    async tex(name, src, { mip = true, repeat = false } = {}) {
      const img = await load(src), t = units++
      gl.activeTexture(gl.TEXTURE0 + t); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w)
      if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.uniform1i(u(name), t); return img
    },
    size(scale = 1) { const r = canvas.getBoundingClientRect(), w = Math.round(r.width * scale), h = Math.round(r.height * scale); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } gl.viewport(0, 0, w, h); gl.useProgram(p); gl.uniform2f(u('res'), w, h) },
    draw() { gl.drawArrays(gl.TRIANGLES, 0, 3) },
  }
}
export const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x) }
export const span = (x, a, b) => ease((x - a) / (b - a))
export const lerp = (a, b, t) => a + (b - a) * t
