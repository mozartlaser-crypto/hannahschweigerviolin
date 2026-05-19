/* ============================================================
   three-scene.js — Atmospheric Three.js Background
   Warm floating particles + flowing string-inspired lines
   ============================================================ */

window.ThreeScene = (function () {
  'use strict';

  let scene, camera, renderer, animId;
  let particles, strings = [];
  let clock;
  let canvas, container;
  let W, H;

  // ── Config ────────────────────────────────────────────────
  const CONFIG = {
    particleCount: 160,
    stringCount: 6,
    stringPoints: 80,
    bgColor: 0x1c0e08,

    // Warm cream/gold particle colors
    colors: [
      0xc4a05a, // gold
      0xd4bc8a, // light gold
      0xf0e8d0, // cream
      0xe8d4b0, // warm parchment
      0xb07840, // amber
    ],
  };

  // ── Particle System ───────────────────────────────────────
  function createParticles() {
    const geo = new THREE.BufferGeometry();
    const count = CONFIG.particleCount;

    const positions = new Float32Array(count * 3);
    const colors    = new Float32Array(count * 3);
    const sizes     = new Float32Array(count);
    const speeds    = new Float32Array(count);   // per-particle drift speed
    const offsets   = new Float32Array(count);   // phase offset

    const colorPalette = CONFIG.colors.map(c => new THREE.Color(c));

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

      const col = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3]     = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      sizes[i]   = Math.random() * 3.5 + 0.8;
      speeds[i]  = Math.random() * 0.3 + 0.06;
      offsets[i] = Math.random() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(colors,    3));
    geo.setAttribute('size',     new THREE.BufferAttribute(sizes,     1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:       { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = color;
          vec3 pos = position;

          // Gentle sine drift
          pos.x += sin(uTime * 0.22 + position.y * 0.4) * 0.18;
          pos.y += cos(uTime * 0.18 + position.x * 0.3) * 0.14;
          pos.z += sin(uTime * 0.15 + position.x * 0.2) * 0.10;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = size * uPixelRatio * (200.0 / -mvPos.z);
          gl_Position  = projectionMatrix * mvPos;

          // Fade with depth
          vAlpha = clamp(1.0 + pos.z * 0.08, 0.12, 0.55);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          // Soft circular point
          vec2 uv = gl_PointCoord - 0.5;
          float dist = length(uv);
          if (dist > 0.5) discard;
          float alpha = smoothstep(0.5, 0.0, dist) * vAlpha;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    // Store speed/offset on geometry userData for animation
    geo.userData = { speeds, offsets };

    return new THREE.Points(geo, mat);
  }

  // ── Violin String-Inspired Flowing Lines ──────────────────
  function createString(index) {
    const points = CONFIG.stringPoints;
    const geo    = new THREE.BufferGeometry();
    const positions = new Float32Array(points * 3);

    const y     = (index - CONFIG.stringCount / 2) * 1.6;
    const xFrom = -14;
    const xTo   =  14;

    for (let i = 0; i < points; i++) {
      const t = i / (points - 1);
      positions[i * 3]     = xFrom + t * (xTo - xFrom);
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = 0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const hue    = 0.09 + index * 0.008;
    const alpha  = 0.04 + (index % 3) * 0.015;

    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color().setHSL(hue, 0.5, 0.6),
      transparent: true,
      opacity: alpha,
    });

    const line = new THREE.Line(geo, mat);
    line.userData = {
      y,
      baseAmplitude: 0.08 + Math.random() * 0.14,
      frequency:     0.5  + Math.random() * 0.8,
      phase:         Math.random() * Math.PI * 2,
      speed:         0.12 + Math.random() * 0.2,
    };

    return line;
  }

  // ── Resize ────────────────────────────────────────────────
  function onResize() {
    if (!container) return;
    W = container.clientWidth;
    H = container.clientHeight;

    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  // ── Animate ───────────────────────────────────────────────
  function animate() {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Update particles
    if (particles) {
      particles.material.uniforms.uTime.value = t;
    }

    // Update strings
    strings.forEach(line => {
      const { y, baseAmplitude, frequency, phase, speed } = line.userData;
      const pos = line.geometry.attributes.position;
      const count = pos.count;

      for (let i = 0; i < count; i++) {
        const frac   = i / (count - 1);
        const wave   = Math.sin(frac * Math.PI * frequency * 2 + t * speed + phase);
        // Bow-shape: amplitude is 0 at ends, max in middle (like a plucked string)
        const shape  = Math.sin(frac * Math.PI);
        pos.setY(i, y + wave * baseAmplitude * shape * 0.8);
      }

      pos.needsUpdate = true;
    });

    // Subtle camera drift
    camera.position.x = Math.sin(t * 0.06) * 0.4;
    camera.position.y = Math.cos(t * 0.04) * 0.2;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  // ── Public: init ──────────────────────────────────────────
  function init(canvasId) {
    canvas    = document.getElementById(canvasId);
    container = canvas ? canvas.parentElement : null;

    if (!canvas || !container) {
      console.warn('ThreeScene: canvas not found:', canvasId);
      return;
    }

    W = container.clientWidth;
    H = container.clientHeight;

    // Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(CONFIG.bgColor, 0.045);

    // Camera
    camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.set(0, 0, 10);

    // Renderer
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
    });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0); // transparent

    // Objects
    clock     = new THREE.Clock();
    particles = createParticles();
    scene.add(particles);

    for (let i = 0; i < CONFIG.stringCount; i++) {
      const s = createString(i);
      strings.push(s);
      scene.add(s);
    }

    // Very subtle ambient gradient plane (background warmth)
    const bgGeo = new THREE.PlaneGeometry(40, 22);
    const bgMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          vec3 topColor    = vec3(0.10, 0.055, 0.030);
          vec3 bottomColor = vec3(0.08, 0.040, 0.020);
          vec3 color = mix(bottomColor, topColor, vUv.y);
          // subtle vignette
          float vign = smoothstep(1.2, 0.3, length(vUv - 0.5));
          color *= 0.5 + vign * 0.5;
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.FrontSide,
    });

    const bg = new THREE.Mesh(bgGeo, bgMat);
    bg.position.z = -6;
    scene.add(bg);

    window.addEventListener('resize', onResize, { passive: true });

    animate();
  }

  // ── Public: destroy ───────────────────────────────────────
  function destroy() {
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    if (renderer) renderer.dispose();
    strings = [];
    particles = null;
  }

  return { init, destroy };

})();