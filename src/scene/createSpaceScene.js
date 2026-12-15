import * as THREE from 'three';
import { finePointer } from '../motion.js';

// Turns the About us artwork into a 3D scene. `team-page-depth.png` says how near each part of
// the image is (white = close). The shader uses it to shift near parts more than far ones, let
// them cover what is behind, and light them from the cursor. If the artwork changes, the depth
// map and sky must be redrawn to match it. 3D dust and shooting stars float in front.
const ARTWORK = '/team-page-background.jpg';
const DEPTH = '/team-page-depth.png';
const SKY = '/team-page-sky.jpg'; // the artwork with the astronaut and rocks painted out
const ZOOM = 1.15; // spare image around the edges, used up by the movement

const artworkFragment = /* glsl */`
  varying vec2 vUv;
  uniform sampler2D art, depthMap, sky;
  uniform vec2 size, center, view, cursor;
  uniform float time, presence, imageAspect;
  const float PIVOT = .55; // this depth (the astronaut) stays put while the rest moves around it
  float depthAt(vec2 p) { return texture2D(depthMap, p).r; }
  // True on the cliff between a near and a far part, where the image holds no usable surface.
  bool onEdge(vec2 p) {
    vec2 e = vec2(.0016, .0028);
    return abs(depthAt(p + vec2(e.x, 0.)) - depthAt(p - vec2(e.x, 0.))) + abs(depthAt(p + vec2(0., e.y)) - depthAt(p - vec2(0., e.y))) > .09;
  }
  float spot(vec2 p, vec2 at, float radius) { vec2 d = (p - at) * vec2(imageAspect, 1.); return exp(-dot(d, d) / (radius * radius)); }
  void main() {
    vec2 uv = center + (vUv - .5) * size;
    // Walk from near to far until the ray meets the image's surface. Landing well below the
    // surface means the ray slipped past an edge, so it carries on to whatever is behind.
    const float STEP = 1. / 32.;
    float layer = 1., previous = 0., gap = 0.;
    bool found = false;
    vec2 p = uv;
    for (int i = 0; i <= 32; i++) {
      p = uv + view * (layer - PIVOT);
      gap = depthAt(p) - layer;
      if (gap >= 0. && gap < .1 && !onEdge(p)) { found = true; break; }
      previous = gap;
      layer -= STEP;
    }
    vec3 color;
    float depth;
    if (found) {
      float refine = previous < 0. ? gap / max(gap - previous, .0001) : 0.;
      p = uv + view * (layer + STEP * clamp(refine, 0., 1.) - PIVOT);
      color = texture2D(art, p).rgb;
      depth = depthAt(p);
    } else {
      // Nothing but hidden sky (or planet) here, which the artwork itself doesn't show.
      p = uv + view * (.06 - PIVOT);
      float q = length((p - vec2(1.0159, .5542)) * vec2(imageAspect, 1.)) / .398;
      depth = q < 1. ? .16 + .24 * sqrt(1. - q * q) : .06;
      p = uv + view * (depth - PIVOT);
      color = texture2D(sky, p).rgb;
    }
    float light = max(color.b, color.r);

    // Cursor light, shaded by the shape of the depth map plus the texture's own relief.
    vec2 e = vec2(.004, 0.);
    vec2 slope = vec2(depthAt(p + e.xy) - depthAt(p - e.xy), depthAt(p + e.yx) - depthAt(p - e.yx));
    vec2 toCursor = (cursor - uv) * vec2(imageAspect, 1.);
    float facing = clamp(.75 - dot(slope, normalize(toCursor + .0001)) * 3., .2, 2.);
    float lamp = presence * exp(-dot(toCursor, toCursor) * 11.) * facing;
    color += color * lamp * vec3(1.1, 1.5, 1.7) + lamp * depth * vec3(.015, .035, .06);

    // Light travelling along the orbit lines, the sun breathing, and the backpack's glow.
    float wave = pow(.5 + .5 * sin(p.x * 13. - p.y * 7. - time * 1.5), 10.);
    color += color * smoothstep(.45, .9, light) * wave * step(depth, .45) * .9;
    color += vec3(.25, .6, 1.) * spot(p, vec2(.877, .846), .07) * (.22 + .22 * sin(time * 1.1));
    color += color * spot(p, vec2(.196, .457), .05) * (.8 + .8 * sin(time * 2.1));
    gl_FragColor = vec4(color, 1.);
  }`;

function loadTexture(url) {
  return new THREE.TextureLoader().loadAsync(url).then(texture => {
    // Colours are passed straight through, so no colour-space conversion.
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  });
}

function createDust(count, pixelRatio) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions.set([(Math.random() - .5) * 2.4, (Math.random() - .5) * 2.4, -6 + Math.random() * 13], i * 3);
    seeds[i] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, ratio: { value: pixelRatio }, reach: { value: new THREE.Vector2(1, 1) } },
    // x and y are fractions of the view at the dust's own distance, wrapped as it drifts.
    vertexShader: `attribute float seed; uniform float time, ratio; uniform vec2 reach; varying float vA; varying vec3 vC;
      void main() {
        vec3 p = position;
        p.x = mod(p.x + time * (.004 + seed * .01) + 1.2, 2.4) - 1.2;
        p.y = mod(p.y + time * (.006 + seed * .012) + 1.2, 2.4) - 1.2;
        p.xy *= reach * (12. - p.z);
        vA = (.25 + .75 * pow(.5 + .5 * sin(time * (.6 + seed * 1.5) + seed * 60.), 2.)) * .7;
        vC = mix(vec3(.5, .78, 1.), vec3(.78, .56, 1.), step(.6, fract(seed * 7.)));
        vec4 view = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = (.5 + seed * 1.1) * ratio * 24. / -view.z;
      }`,
    fragmentShader: 'varying float vA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, vA * smoothstep(.5, 0., length(gl_PointCoord - .5))); }'
  }));
  points.frustumCulled = false;
  return points;
}

// Builds the scene inside `host` (a fixed, full-screen element). Resolves to { sync, dispose }.
export async function createSpaceScene(host, { isPaused, onReadyChange }) {
  const [art, depthMap, sky] = await Promise.all([ARTWORK, DEPTH, SKY].map(loadTexture));
  const compact = matchMedia('(max-width: 700px)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !compact, powerPreference: 'low-power' });
  const pixelRatio = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(pixelRatio);
  renderer.autoClear = false;
  host.appendChild(renderer.domElement);

  const imageAspect = art.image.width / art.image.height;
  const uniforms = {
    art: { value: art },
    depthMap: { value: depthMap },
    sky: { value: sky },
    size: { value: new THREE.Vector2(1, 1) },
    center: { value: new THREE.Vector2(.5, .5) },
    view: { value: new THREE.Vector2() },
    cursor: { value: new THREE.Vector2(.5, .5) },
    time: { value: 0 },
    presence: { value: 0 },
    imageAspect: { value: imageAspect }
  };
  const artwork = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: artworkFragment
  }));
  artwork.frustumCulled = false;
  const backdrop = new THREE.Scene().add(artwork);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 60);
  camera.position.z = 12;
  const dust = createDust(compact ? 60 : 140, pixelRatio);
  scene.add(dust);

  // One shooting star, reused every few seconds.
  const comet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { opacity: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float opacity; void main() { float a = pow(vUv.x, 3.) * pow(1. - abs(vUv.y - .5) * 2., 2.); gl_FragColor = vec4(mix(vec3(.3, .5, 1.), vec3(1.), vUv.x), a * opacity); }'
  }));
  comet.scale.set(3.6, .055, 1);
  comet.visible = false;
  scene.add(comet);
  const flight = { age: 0, next: 2.5, life: 1.2, velocity: new THREE.Vector2() };

  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let lost = false;
  let scroll = null;
  let pageTravel = 1;
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const pointer = { x: 0, y: 0, active: 0, inside: false };
  const look = { x: 0, y: 0 };
  const clamp = THREE.MathUtils.clamp;

  function update(dt) {
    elapsed += dt;
    const ease = speed => 1 - Math.exp(-dt * speed);
    const progress = clamp(window.scrollY / pageTravel, 0, 1);
    scroll = scroll === null ? progress : scroll + (progress - scroll) * ease(5);
    pointer.active += ((pointer.inside ? 1 : 0) - pointer.active) * ease(4);
    look.x += (pointer.x - look.x) * ease(3);
    look.y += (pointer.y - look.y) * ease(3);

    // A slow sway keeps the depth visible on touch screens and while the cursor is still.
    const swayX = look.x + Math.sin(elapsed * .35) * .28;
    const swayY = look.y + Math.cos(elapsed * .27) * .22 + (scroll - .5) * .5;
    const { size, center, view, cursor } = uniforms;
    view.value.set(swayX * .044, -swayY * .036);
    // Narrow screens crop the sides, so scrolling pans from the astronaut across to the planet.
    const marginX = size.value.x / 2 + .02;
    const marginY = size.value.y / 2 + .02;
    const focus = size.value.x > .85 ? .5 : .27 + scroll * .6;
    center.value.set(
      marginX >= .5 ? .5 : clamp(focus, marginX, 1 - marginX),
      marginY >= .5 ? .5 : clamp(.5 - (scroll - .5) * .06, marginY, 1 - marginY)
    );
    cursor.value.set(center.value.x + pointer.x / 2 * size.value.x, center.value.y - pointer.y / 2 * size.value.y);
    uniforms.presence.value = pointer.active;
    uniforms.time.value = elapsed;
    dust.material.uniforms.time.value = elapsed;

    camera.position.x = swayX * 1.5;
    camera.position.y = -swayY * 1.1;
    camera.lookAt(0, 0, 0);
    flight.next -= dt;
    if (!comet.visible && flight.next <= 0) {
      const direction = Math.random() < .5 ? 1 : -1;
      comet.position.set(-direction * Math.random() * 6 * Math.min(camera.aspect, 1.6), 3 + Math.random() * 2.5, -3);
      flight.velocity.set(direction * (9 + Math.random() * 4), -(3.5 + Math.random() * 2.5));
      comet.rotation.z = Math.atan2(flight.velocity.y, flight.velocity.x);
      flight.age = 0;
      comet.visible = true;
    }
    if (comet.visible) {
      flight.age += dt;
      comet.position.x += flight.velocity.x * dt;
      comet.position.y += flight.velocity.y * dt;
      comet.material.uniforms.opacity.value = Math.sin(Math.min(flight.age / flight.life, 1) * Math.PI);
      if (flight.age >= flight.life) {
        comet.visible = false;
        flight.next = 3 + Math.random() * 5;
      }
    }
  }

  function render(time = 0) {
    frame = 0;
    if (lost) return;
    const paused = isPaused();
    const dt = lastTime && !paused ? Math.min((time - lastTime) / 1000, .05) : 0;
    lastTime = time;
    update(dt);
    renderer.clear();
    renderer.render(backdrop, camera);
    renderer.render(scene, camera);
    if (!paused && !document.hidden) frame = requestAnimationFrame(render);
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    if (!document.hidden && !lost) render();
  }

  const measurePage = () => { pageTravel = Math.max(document.documentElement.scrollHeight - innerHeight, 1); };
  const resizeObserver = new ResizeObserver(() => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height || lost) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Same framing as background-size: cover, slightly zoomed in.
    uniforms.size.value.set(Math.min(1, camera.aspect / imageAspect) / ZOOM, Math.min(1, imageAspect / camera.aspect) / ZOOM);
    dust.material.uniforms.reach.value.set(halfHeight * camera.aspect, halfHeight);
    measurePage();
    sync();
  });
  resizeObserver.observe(host);
  const pageObserver = new ResizeObserver(measurePage);
  pageObserver.observe(document.body);

  // The page content covers this layer, so listen on the window.
  const onPointerMove = event => {
    if (!finePointer.matches || event.pointerType === 'touch') return;
    pointer.inside = true;
    pointer.x = event.clientX / innerWidth * 2 - 1;
    pointer.y = event.clientY / innerHeight * 2 - 1;
  };
  const onPointerLeave = () => { pointer.inside = false; };
  const onContextLost = event => { event.preventDefault(); lost = true; onReadyChange(false); };
  const onContextRestored = () => { lost = false; sync(); onReadyChange(true); };
  addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  document.addEventListener('visibilitychange', sync);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
  onReadyChange(true);

  function dispose() {
    lost = true;
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    pageObserver.disconnect();
    removeEventListener('pointermove', onPointerMove);
    document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    document.removeEventListener('visibilitychange', sync);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
    [backdrop, scene].forEach(root => root.traverse(object => {
      object.geometry?.dispose();
      object.material?.dispose();
    }));
    art.dispose();
    depthMap.dispose();
    sky.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { sync, dispose };
}
