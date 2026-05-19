/* ============================================================
   three-scene.js — Immersive Three.js Background
   Contains: particles, vibrating strings, wireframe orbs,
             particle helix, bokeh circles, morphing ribbon
   ============================================================ */

window.ThreeScene = (function () {
  'use strict';

  // ── State ────────────────────────────────────────────────
  let scene, camera, renderer, clock, animId;
  let canvas, container;
  let W, H;

  // Scene objects
  let particles   = null;
  let strings     = [];
  let orbs        = [];
  let helix       = null;
  let bokehGroup  = null;
  let ribbon      = null;
  let ribbonPath  = [];

  // Mouse for parallax
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  // ── Palette ──────────────────────────────────────────────
  const C = {
    bg:     0x1a0c06,
    gold:   0xc09030,
    amber:  0xa87828,
    cream:  0xf0e0c0,
    warm:   0xe8c898,
    dim:    0x7a5020,
  };

  // ── Background Gradient Plane ────────────────────────────
  function makeBg() {
    const geo = new THREE.PlaneGeometry(60, 34);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          vec3 a = vec3(0.095, 0.046, 0.024);
          vec3 b = vec3(0.060, 0.028, 0.012);
          vec3 c = mix(b, a, vUv.y);
          // Subtle radial vignette
          float d = length(vUv - 0.5) * 1.6;
          c *= 1.0 - d * 0.5;
          // Slow breathing warmth
          float pulse = sin(uTime * 0.08) * 0.5 + 0.5;
          c += vec3(0.015, 0.008, 0.0) * pulse;
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = -10;
    return mesh;
  }

  // ── Particle Cloud ───────────────────────────────────────
  function makeParticles() {
    const N   = 360;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const siz = new Float32Array(N);

    const palette = [C.gold, C.amber, C.cream, C.warm, C.dim].map(h => new THREE.Color(h));

    for (let i = 0; i < N; i++) {
      // Distribute in a wide ellipsoid
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 6 + Math.random() * 10;

      pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta) * 0.55;
      pos[i*3+2] = r * Math.cos(phi) * 0.6 - 2;

      const c    = palette[Math.floor(Math.random() * palette.length)];
      col[i*3]   = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
      siz[i]     = 1.0 + Math.random() * 2.8;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
    geo.setAttribute('size',     new THREE.BufferAttribute(siz, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPR:   { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute float size;
        attribute vec3  color;
        uniform   float uTime;
        uniform   float uPR;
        varying   vec3  vCol;
        varying   float vAlpha;
        void main() {
          vCol = color;
          vec3 p = position;
          float spd = sin(uTime * 0.17 + p.x * 0.31 + p.z) * 0.22;
          float spdY = cos(uTime * 0.13 + p.y * 0.28)       * 0.16;
          p.x += spd;
          p.y += spdY;
          p.z += sin(uTime * 0.10 + p.x * 0.22) * 0.12;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = size * uPR * (180.0 / -mv.z);
          gl_Position  = projectionMatrix * mv;
          vAlpha = clamp(0.4 + p.z * 0.025, 0.08, 0.52);
        }
      `,
      fragmentShader: `
        varying vec3  vCol;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d) * vAlpha;
          gl_FragColor = vec4(vCol, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    return new THREE.Points(geo, mat);
  }

  // ── Vibrating Strings ────────────────────────────────────
  function makeStrings() {
    const result = [];
    const count  = 9;

    for (let i = 0; i < count; i++) {
      const pts    = 120;
      const geo    = new THREE.BufferGeometry();
      const pos    = new Float32Array(pts * 3);
      const yBase  = (i - count / 2) * 1.55;
      const xFrom  = -18, xTo = 18;

      for (let j = 0; j < pts; j++) {
        const t       = j / (pts - 1);
        pos[j*3]      = xFrom + t * (xTo - xFrom);
        pos[j*3+1]    = yBase;
        pos[j*3+2]    = -1;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

      // Vary opacity and hue per string
      const hue    = 0.09 + i * 0.006;
      const alpha  = 0.025 + (i % 4) * 0.012;

      const mat = new THREE.LineBasicMaterial({
        color: new THREE.Color().setHSL(hue, 0.55, 0.55),
        transparent: true,
        opacity: alpha,
      });

      const line = new THREE.Line(geo, mat);
      line.userData = {
        yBase,
        amp:   0.06 + Math.random() * 0.18,
        freq:  1 + Math.floor(Math.random() * 5),    // harmonic mode
        phase: Math.random() * Math.PI * 2,
        spd:   0.08 + Math.random() * 0.22,
      };

      result.push(line);
    }
    return result;
  }

  // ── Wireframe Orbs ───────────────────────────────────────
  function makeOrbs() {
    const configs = [
      { x: -9,  y:  2.5, z: -3, r: 1.4, op: 0.06, spd: 0.08 },
      { x:  8,  y: -1.8, z: -2, r: 0.9, op: 0.08, spd: 0.12 },
      { x: -5,  y: -3.5, z: -5, r: 1.8, op: 0.04, spd: 0.05 },
      { x:  6,  y:  3.2, z: -6, r: 1.1, op: 0.05, spd: 0.07 },
      { x: -12, y:  0.5, z: -3, r: 0.7, op: 0.09, spd: 0.14 },
      { x:  11, y: -2.5, z: -4, r: 1.5, op: 0.04, spd: 0.06 },
    ];

    return configs.map(cfg => {
      const geo  = new THREE.IcosahedronGeometry(cfg.r, 1);
      const mat  = new THREE.MeshBasicMaterial({
        color: new THREE.Color(C.gold),
        wireframe: true,
        transparent: true,
        opacity: cfg.op,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.userData = {
        spd:   cfg.spd,
        phase: Math.random() * Math.PI * 2,
        rotX:  (Math.random() - 0.5) * 0.01,
        rotY:  (Math.random() - 0.5) * 0.015,
        rotZ:  (Math.random() - 0.5) * 0.008,
      };
      return mesh;
    });
  }

  // ── Particle Helix ───────────────────────────────────────
  function makeHelix() {
    const N   = 280;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const siz = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      const t      = i / N;
      const angle1 = t * Math.PI * 10;
      const angle2 = angle1 + Math.PI;   // second strand
      const rad    = 1.2;
      const height = (t - 0.5) * 18;
      const strand = i % 2;  // alternate between two strands

      const a    = strand === 0 ? angle1 : angle2;
      pos[i*3]   = Math.cos(a) * rad + 10;    // offset right
      pos[i*3+1] = height;
      pos[i*3+2] = Math.sin(a) * rad - 3;

      const fade = Math.sin(t * Math.PI);
      const c    = new THREE.Color().setHSL(0.09 + t * 0.02, 0.6, 0.55 * fade + 0.15);
      col[i*3]   = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
      siz[i]     = 1.0 + fade * 1.5;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
    geo.setAttribute('size',     new THREE.BufferAttribute(siz, 1));

    const mat = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.28,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const pts = new THREE.Points(geo, mat);
    pts.userData = { spd: 0.18 };
    return pts;
  }

  // ── Bokeh Circles ────────────────────────────────────────
  function makeBokeh() {
    const group = new THREE.Group();
    const count = 22;

    for (let i = 0; i < count; i++) {
      const r     = 0.15 + Math.random() * 1.2;
      const geo   = new THREE.CircleGeometry(r, 24);
      const alpha = 0.015 + Math.random() * 0.04;
      const mat   = new THREE.MeshBasicMaterial({
        color: new THREE.Color(C.cream),
        transparent: true,
        opacity: alpha,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 28,
        (Math.random() - 0.5) * 16,
        -3 - Math.random() * 5
      );
      mesh.userData = {
        speedX: (Math.random() - 0.5) * 0.006,
        speedY: (Math.random() - 0.5) * 0.004,
        scaleSpd: 0.2 + Math.random() * 0.4,
        phase:    Math.random() * Math.PI * 2,
      };
      group.add(mesh);
    }
    return group;
  }

  // ── Morphing Ribbon ──────────────────────────────────────
  function makeRibbon() {
    const ptCount = 100;
    const width   = 0.04;

    // Initialize path points
    for (let i = 0; i < ptCount; i++) {
      const t = i / (ptCount - 1);
      ribbonPath.push(
        new THREE.Vector3((t - 0.5) * 26, 0, -1.5)
      );
    }

    const geo  = new THREE.BufferGeometry();
    const verts = new Float32Array(ptCount * 2 * 3);  // 2 vertices per point (ribbon)
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));

    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(C.gold),
      transparent: true,
      opacity: 0.12,
    });

    return new THREE.Line(geo, mat);
  }

  function updateRibbon(t) {
    if (!ribbon) return;
    const pos = ribbon.geometry.attributes.position;
    const N   = ribbonPath.length;

    for (let i = 0; i < N; i++) {
      const frac  = i / (N - 1);
      const shape = Math.sin(frac * Math.PI);  // envelope: 0 at ends
      const y     = shape * (
        Math.sin(frac * Math.PI * 3 + t * 0.6) * 0.5 +
        Math.sin(frac * Math.PI * 7 + t * 0.3) * 0.2 +
        Math.sin(frac * Math.PI * 1 + t * 0.1) * 0.8
      );
      pos.setXYZ(i, ribbonPath[i].x, y, ribbonPath[i].z);
    }
    pos.needsUpdate = true;
    ribbon.geometry.computeBoundingSphere();
  }

  // ── Resize ───────────────────────────────────────────────
  function onResize() {
    if (!container) return;
    W = container.clientWidth;
    H = container.clientHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  }

  // ── Mouse ────────────────────────────────────────────────
  function onMouse(e) {
    mouseX = (e.clientX / W - 0.5) * 2;
    mouseY = (e.clientY / H - 0.5) * 2;
  }

  // ── Animate ──────────────────────────────────────────────
  function animate() {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Lazy camera parallax following mouse
    targetX += (mouseX * 0.6 - targetX) * 0.04;
    targetY += (mouseY * 0.3 - targetY) * 0.04;
    camera.position.x = targetX;
    camera.position.y = -targetY;
    camera.lookAt(scene.position);

    // Particle uniform
    if (particles) particles.material.uniforms.uTime.value = t;

    // Strings: harmonic vibration
    strings.forEach(l => {
      const { yBase, amp, freq, phase, spd } = l.userData;
      const pos = l.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const frac = i / (pos.count - 1);
        const env  = Math.sin(frac * Math.PI);
        const y    = yBase + env * amp * Math.sin(frac * Math.PI * 2 * freq + t * spd + phase);
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    });

    // Orbs: float + rotate
    orbs.forEach(orb => {
      const { spd, phase, rotX, rotY, rotZ } = orb.userData;
      orb.position.y += Math.sin(t * spd + phase) * 0.004;
      orb.rotation.x += rotX;
      orb.rotation.y += rotY;
      orb.rotation.z += rotZ;
    });

    // Helix: slow rotation
    if (helix) {
      helix.rotation.y += 0.0018;
    }

    // Bokeh: drift
    if (bokehGroup) {
      bokehGroup.children.forEach(c => {
        c.position.x += c.userData.speedX;
        c.position.y += c.userData.speedY;
        // Wrap
        if (c.position.x > 16)  c.position.x = -16;
        if (c.position.x < -16) c.position.x = 16;
        if (c.position.y > 10)  c.position.y = -10;
        if (c.position.y < -10) c.position.y = 10;
        // Subtle pulse scale
        const s = 1 + Math.sin(t * c.userData.scaleSpd + c.userData.phase) * 0.12;
        c.scale.setScalar(s);
      });
    }

    // Ribbon: morph
    updateRibbon(t);

    // Background uniform
    if (scene.userData.bg) {
      scene.userData.bg.material.uniforms.uTime.value = t;
    }

    renderer.render(scene, camera);
  }

  // ── Init ─────────────────────────────────────────────────
  function init(canvasId) {
    canvas    = document.getElementById(canvasId);
    container = canvas ? canvas.parentElement : null;
    if (!canvas || !container) return;

    W = container.clientWidth;
    H = container.clientHeight;

    scene  = new THREE.Scene();
    clock  = new THREE.Clock();

    camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 100);
    camera.position.set(0, 0, 11);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // Add all objects
    const bg = makeBg();
    scene.userData.bg = bg;
    scene.add(bg);

    particles = makeParticles();
    scene.add(particles);

    strings = makeStrings();
    strings.forEach(s => scene.add(s));

    orbs = makeOrbs();
    orbs.forEach(o => scene.add(o));

    helix = makeHelix();
    scene.add(helix);

    bokehGroup = makeBokeh();
    scene.add(bokehGroup);

    ribbon = makeRibbon();
    scene.add(ribbon);

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', onMouse, { passive: true });

    animate();
  }

  // ── Destroy ───────────────────────────────────────────────
  function destroy() {
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('mousemove', onMouse);
    if (renderer) renderer.dispose();
    strings = []; orbs = [];
    particles = helix = bokehGroup = ribbon = null;
  }

  return { init, destroy };

})();