import {
  BoxGeometry, DataArrayTexture, FloatType, InstancedBufferGeometry, Mesh, MeshDepthMaterial,
  MeshStandardMaterial, NearestFilter, RGBADepthPacking, RGBAFormat, Vector2, Vector4, Quaternion,
} from 'three'
import { FACE } from './shapes'
import { GROUPS } from './lab'

const COLUMNS = 128

// Shared by the visible pass and the shadow pass. All positions are CSS pixels.
const vertexHead = /* glsl */`
  precision highp sampler2DArray;
  uniform sampler2DArray uBlocks;
  uniform sampler2D uRelief;
  uniform float uFrom, uTo, uMix;
  uniform vec4 uSeatA, uSeatB;          // center xyz, size
  uniform vec4 uTurnA, uTurnB;          // quaternions
  uniform vec2 uFace;                   // is A / B the face
  uniform vec2 uTile, uHead;            // tile size in photo units, head yaw / pitch
  uniform vec3 uPush;                   // pointer xy, strength
  uniform vec4 uRipple[3];              // xy, age, strength
  uniform float uLift[${GROUPS}], uLight[${GROUPS}];
  uniform float uDepthRange;
  varying vec2 vPhoto;
  varying vec3 vCube, vInk;
  varying float vFace, vLight, vFlight;

  vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  vec3 hash(float n) { return fract(sin(vec3(n, n + 17.13, n + 41.7)) * vec3(43758.5453, 22578.1459, 19642.3490)); }
  float relief(vec2 uv) { return texture2D(uRelief, uv).r * uDepthRange; }

  // A point of the portrait: the photo pushed out by its relief, with the head
  // turning on the neck while the shoulders stay put.
  vec3 facePoint(vec2 uv) {
    vec3 p = vec3((uv - .5) * vec2(${(FACE.width / FACE.height).toFixed(5)}, 1.), relief(uv) - uDepthRange * .45);
    float head = smoothstep(.27, .46, uv.y);
    vec2 a = uHead * head;
    vec3 pivot = vec3(-.1, -.12, -.12);
    p -= pivot;
    p.xz = mat2(cos(a.x), -sin(a.x), sin(a.x), cos(a.x)) * p.xz;
    p.yz = mat2(cos(a.y), -sin(a.y), sin(a.y), cos(a.y)) * p.yz;
    return p + pivot;
  }
  vec3 spin(vec3 v, vec3 axis, float angle) {
    return mix(axis * dot(axis, v), v, cos(angle)) + cross(axis, v) * sin(angle);
  }

  void placeBlock(inout vec3 place, inout vec3 facing) {
    ivec2 cell = ivec2(gl_InstanceID % ${COLUMNS}, gl_InstanceID / ${COLUMNS});
    vec4 a = texelFetch(uBlocks, ivec3(cell, int(uFrom) * 2), 0);
    vec4 b = texelFetch(uBlocks, ivec3(cell, int(uTo) * 2), 0);
    vec4 inkA = texelFetch(uBlocks, ivec3(cell, int(uFrom) * 2 + 1), 0);
    vec4 inkB = texelFetch(uBlocks, ivec3(cell, int(uTo) * 2 + 1), 0);
    vec3 roll = hash(float(gl_InstanceID));

    // Every block leaves and lands on its own schedule
    float k = clamp((uMix - roll.x * .42) / .58, 0., 1.);
    k = k * k * (3. - 2. * k);
    float flight = sin(k * 3.14159);

    float isFace = mix(uFace.x, uFace.y, step(.5, k)) * smoothstep(.0, 1., abs(k * 2. - 1.));
    if (uFace.x * uFace.y > .5) isFace = 1.;
    vec4 tile = uFace.x > .5 && (uFace.y < .5 || k < .5) ? a : b;
    vec2 photo = tile.xy / vec2(${(FACE.width / FACE.height).toFixed(5)}, 1.) + .5;

    int groupA = int(inkA.a + .5), groupB = int(inkB.a + .5);
    vec3 homeA = a.xyz, homeB = b.xyz;
    if (uFace.x > .5) homeA = facePoint(photo);
    if (uFace.y > .5) homeB = facePoint(photo);
    homeA.y += uLift[groupA] * (1. - k);
    homeB.y += uLift[groupB] * k;
    vec3 center = mix(uSeatA.xyz + turn(uTurnA, homeA) * uSeatA.w, uSeatB.xyz + turn(uTurnB, homeB) * uSeatB.w, k);
    float scale = mix(uSeatA.w, uSeatB.w, k);
    vec4 q = normalize(mix(uTurnA, dot(uTurnA, uTurnB) < 0. ? -uTurnB : uTurnB, k));

    // In flight: a loose curl toward the viewer
    float swirl = roll.y * 6.2831 + k * 3.4 + uMix * 1.6;
    center += flight * scale * vec3(cos(swirl) * .2, sin(swirl * 1.3) * .2 + (roll.z - .5) * .22, .16 + roll.z * .34);

    // Pointer and click waves
    vec2 away = center.xy - uPush.xy;
    float push = uPush.z * exp(-dot(away, away) / (scale * scale * .011));
    center.xy += normalize(away + .001) * push * scale * .03;
    float loose = push;
    center.z += push * scale * (.07 + roll.y * .09);
    for (int i = 0; i < 3; i++) {
      vec4 r = uRipple[i];
      if (r.w < .001) continue;
      float d = distance(center.xy, r.xy) / scale;
      float wave = exp(-pow((d - r.z * .95) / .075, 2.)) * r.w * exp(-r.z * 1.5);
      center.z += wave * scale * (.12 + roll.x * .16);
      loose += wave * 1.6;
    }
    loose = clamp(loose, 0., 1.);
    float solidFace = isFace * (1. - loose);

    // The block itself. Loose tiles thicken into cubes, settled tiles bend to the relief.
    float size = mix(a.w, b.w, k) * (1. - flight * .3);
    vec3 cube = position * size;
    vec3 axis = normalize(roll - .5);
    float tumble = flight * (3. + roll.x * 6.) + loose * isFace * (roll.y - .5) * 1.4;
    cube = spin(cube, axis, tumble);
    vec3 outward = spin(normal, axis, tumble);
    // A hair wider than the tile, so no gap can open between neighbors
    vec2 corner = photo + position.xy * uTile * 1.03;
    if (isFace > .001) {
      vec3 bent = facePoint(corner) - facePoint(photo);
      bent.z += (position.z - .5) * size * .02;
      cube = mix(cube, bent, solidFace);
      vec2 e = vec2(.012, 0.);
      vec3 slope = normalize(vec3(relief(photo - e.xy) - relief(photo + e.xy), relief(photo - e.yx) - relief(photo + e.yx), .03));
      outward = normalize(mix(outward, slope, solidFace));
    }
    place = center + turn(q, cube) * scale;
    facing = turn(q, outward);

    vPhoto = corner;
    vCube = position;
    vFace = solidFace * step(.2, position.z + normal.z);
    vInk = mix(inkA.rgb, inkB.rgb, smoothstep(.25, .75, k));
    vFlight = flight;
    vLight = mix(uLight[groupA], uLight[groupB], k);
  }
`

const placed = 'vec3 placedAt, placedFacing;\nplaceBlock(placedAt, placedFacing);\n'

const fragmentHead = /* glsl */`
  uniform sampler2D uPhoto, uRelief;
  uniform vec2 uGaze;
  uniform float uBlink;
  uniform vec3 uLamp;
  uniform vec4 uHush;                   // ground color, strength
  varying vec2 vPhoto;
  varying vec3 vCube, vInk;
  varying float vFace, vLight, vFlight;

  // The irises slide toward the pointer and the lids close for a blink. The
  // relief texture's green and blue channels hold the distance to each lid.
  vec4 portrait(vec2 uv) {
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    vec2 lids = texture2D(uRelief, uv).bg * 64.;
    float open = lids.x + lids.y;
    vec2 px = vec2(1. / ${FACE.width}., 1. / ${FACE.height}.);
    if (open > 3.) {
      float covered = uBlink * (open + 3.);
      if (lids.x < covered) uv.y += (lids.x + (1. - lids.x / covered) * 13.) * px.y;
      else uv -= uGaze * smoothstep(0., 13., min(lids.x, lids.y)) * px;
    }
    return textureGrad(uPhoto, uv, dx, dy);
  }
`

export function createBlocks(count, layers) {
  const rows = Math.ceil(count / COLUMNS)
  const data = new Float32Array(COLUMNS * rows * 4 * layers * 2)
  const texture = new DataArrayTexture(data, COLUMNS, rows, layers * 2)
  texture.format = RGBAFormat
  texture.type = FloatType
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true

  const uniforms = {
    uBlocks: { value: texture }, uRelief: { value: null }, uPhoto: { value: null },
    uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 0 },
    uSeatA: { value: new Vector4(0, 0, 0, 1) }, uSeatB: { value: new Vector4(0, 0, 0, 1) },
    uTurnA: { value: new Quaternion() }, uTurnB: { value: new Quaternion() },
    uFace: { value: new Vector2(1, 1) }, uTile: { value: new Vector2() }, uHead: { value: new Vector2() },
    uPush: { value: { x: 0, y: 0, z: 0 } },
    uRipple: { value: [new Vector4(), new Vector4(), new Vector4()] },
    uLift: { value: new Float32Array(GROUPS) }, uLight: { value: new Float32Array(GROUPS).fill(1) },
    uDepthRange: { value: .287 }, uGaze: { value: new Vector2() }, uBlink: { value: 0 },
    uHush: { value: new Vector4() },
    uLamp: { value: { x: 0, y: 0, z: 1 } },
  }

  const patch = (shader, lit) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + vertexHead)
    if (!lit) {
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', placed + 'vec3 transformed = placedAt;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uPhoto;\nvarying vec2 vPhoto;\nvarying float vFace;')
        .replace('#include <map_fragment>', 'if (vFace > .6 && texture2D(uPhoto, vPhoto).a < .5) discard;')
      return
    }
    shader.vertexShader = shader.vertexShader
      .replace('#include <beginnormal_vertex>', placed + 'vec3 objectNormal = placedFacing;')
      .replace('#include <begin_vertex>', 'vec3 transformed = placedAt;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + fragmentHead)
      .replace('#include <color_fragment>', /* glsl */`
        vec4 photo = portrait(vPhoto);
        // Unlit blocks fall back to a dark violet with a trace of their color
        diffuseColor.rgb = mix(vec3(.035, .028, .12) + vInk * .06, vInk, vLight);
        // Where a flight crosses a full-width heading, it sinks into the ground color
        diffuseColor.rgb = mix(diffuseColor.rgb, uHush.rgb, uHush.a * smoothstep(.1, .6, vFlight));
        diffuseColor.a = mix(1., photo.a, smoothstep(.55, 1., vFace));
        if (diffuseColor.a < .01) discard;`)
      // Soften the cube edges so each block catches a highlight
      .replace('#include <normal_fragment_maps>', /* glsl */`
        vec3 bevel = pow(abs(vCube) * 2., vec3(9.)) * sign(vCube);
        normal = normalize(normal + (viewMatrix * vec4(bevel, 0.)).xyz * .45 * (1. - vFace));`)
      .replace('#include <opaque_fragment>', /* glsl */`
        float relight = dot(normalize(vNormal), normalize(uLamp));
        vec3 shown = photo.rgb * (.84 + .34 * relight) + photo.rgb * pow(max(relight, 0.), 14.) * .3;
        outgoingLight = mix(outgoingLight, shown, vFace);
        #include <opaque_fragment>`)
  }

  const material = new MeshStandardMaterial({ roughness: .5, metalness: 0, transparent: true, envMapIntensity: .2 })
  material.onBeforeCompile = shader => patch(shader, true)
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
  depth.onBeforeCompile = shader => patch(shader, false)

  const geometry = new InstancedBufferGeometry()
  const box = new BoxGeometry(1, 1, 1)
  for (const name of ['position', 'normal', 'uv']) geometry.setAttribute(name, box.getAttribute(name))
  geometry.setIndex(box.index)
  geometry.instanceCount = count
  const mesh = new Mesh(geometry, material)
  mesh.customDepthMaterial = depth
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true

  function load(layer, blocks) {
    const place = layer * 2 * COLUMNS * rows * 4
    const ink = place + COLUMNS * rows * 4
    blocks.forEach(({ p, s, c, g }, i) => {
      data.set([p[0], p[1], p[2], s], place + i * 4)
      data.set([c[0], c[1], c[2], g], ink + i * 4)
    })
    texture.addLayerUpdate(layer * 2)
    texture.addLayerUpdate(layer * 2 + 1)
    texture.needsUpdate = true
  }

  return {
    mesh, uniforms, load,
    dispose() { geometry.dispose(); box.dispose(); material.dispose(); depth.dispose(); texture.dispose() },
  }
}
