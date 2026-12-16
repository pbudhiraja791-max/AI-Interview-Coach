import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Scroll-driven 3D WebGL particle-streamline ocean entrance portal.
 * Opens on a detailed, living dark wave terrain with optical depth-of-field
 * particles and swirling streamlines. Scrolling drives the camera inward
 * through the glowing vortex before seamlessly revealing the homepage.
 */
export default function IntroPortalOverlay({ onComplete }) {
  const containerRef = useRef(null);
  const progressBarRef = useRef(null);
  const autoDiveRef = useRef(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [hasStartedScroll, setHasStartedScroll] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onComplete?.();
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    // Lock background scroll until the inward scroll journey completes
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      document.body.style.overflow = prevOverflow;
      onComplete?.();
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.02);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
    camera.position.set(0, 4.35, 21.5);
    camera.lookAt(-1.8, 0.85, -14);

    // ---------------------------------------------------------
    // Shared Streamline Swirl & Multi-Octave Wave Field (JS + GLSL)
    // ---------------------------------------------------------
    const warpStrandCoord = (xRaw, zRaw) => {
      // Primary central vortex swirl pocket slightly left-of-center (matching photo)
      const dx1 = xRaw - (-2.8);
      const dz1 = zRaw - (-1.2);
      const dist1 = Math.hypot(dx1, dz1) + 0.001;
      const pinch1 = Math.exp(-dist1 * 0.068) * 0.62;
      const ang1 = Math.exp(-dist1 * 0.075) * 1.65;
      const c1 = Math.cos(ang1);
      const s1 = Math.sin(ang1);
      let x = -2.8 + (dx1 * c1 - dz1 * s1) * (1.0 - pinch1 * 0.36);
      let z = -1.2 + (dx1 * s1 + dz1 * c1) * (1.0 - pinch1 * 0.22);

      // Secondary gentle organic eddy on right horizon for natural fluid curl
      const dx2 = x - 8.4;
      const dz2 = z - (-16.0);
      const dist2 = Math.hypot(dx2, dz2) + 0.001;
      const ang2 = -Math.exp(-dist2 * 0.07) * 0.95;
      const c2 = Math.cos(ang2);
      const s2 = Math.sin(ang2);
      x = 8.4 + (dx2 * c2 - dz2 * s2);
      z = -16.0 + (dx2 * s2 + dz2 * c2);

      return { x, z };
    };

    const waveFieldGLSL = `
      vec2 hash2(vec2 p) {
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
      }

      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
              dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
          mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
              dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 5; i++) {
          v += a * noise2D(p);
          p = rot * p * 2.03;
          a *= 0.5;
        }
        return v;
      }

      // Rich undulating mountain-like ocean crests & swirling vortex pocket
      vec2 evalTerrain(vec2 xz, float t) {
        vec2 p = xz * 0.068;
        float n1 = fbm(p + vec2(0.0, -t * 0.18));
        float n2 = fbm(p * 2.15 + vec2(n1 * 1.45, -t * 0.26 + 5.1));
        float n3 = noise2D(p * 4.5 + vec2(-t * 0.14, n2 * 1.8)) * 0.28;

        // Primary luminous swirling ridge pocket slightly left-of-center
        vec2 v1 = vec2(-2.8, -1.2);
        float d1 = length(xz - v1);
        float vortexCrest = exp(-d1 * 0.115) * (1.55 + 0.45 * sin(d1 * 0.65 - t * 1.7));

        // Secondary right-midground peak + distant layered ridges
        vec2 v2 = vec2(8.4, -16.0);
        float d2 = length(xz - v2);
        float peak2 = exp(-d2 * 0.085) * 1.35;

        float rolling = sin(xz.x * 0.14 + n1 * 3.4 - t * 0.45) * 0.95;
        float height = n1 * 3.85 + n2 * 1.75 + n3 + rolling + vortexCrest + peak2;

        float crest =
          smoothstep(-0.2, 3.1, height) * 0.72 +
          exp(-d1 * 0.10) * 0.80 +
          exp(-d2 * 0.09) * 0.45;

        return vec2(height, clamp(crest, 0.0, 1.45));
      }
    `;

    // ---------------------------------------------------------
    // 1. Solid Dark Occluding Terrain Mesh (Hides Far Valleys Cleanly)
    // ---------------------------------------------------------
    const terrainGeo = new THREE.PlaneGeometry(116, 130, 220, 220);
    terrainGeo.rotateX(-Math.PI / 2);

    const terrainMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying float vCrest;
        varying float vViewZ;
        ${waveFieldGLSL}
        void main() {
          vec3 pos = position;
          vec2 res = evalTerrain(pos.xz, uTime);
          pos.y = res.x - 0.07;
          vCrest = res.y;
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vViewZ = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vCrest;
        varying float vViewZ;
        void main() {
          float distFade = exp(-vViewZ * 0.028);
          vec3 trough = vec3(0.006, 0.009, 0.020);
          vec3 ridgeTint = vec3(0.065, 0.135, 0.29);
          vec3 baseCol = mix(trough, ridgeTint, clamp(vCrest * 0.62, 0.0, 1.0));
          gl_FragColor = vec4(baseCol * distFade, 1.0);
        }
      `,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    });

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, 0, -18);
    scene.add(terrainMesh);

    // ---------------------------------------------------------
    // 2. 340 Dense Silky Swirling Streamline Ribbons
    // ---------------------------------------------------------
    const STREAM_COUNT = 340;
    const STREAM_SEGS = 175;
    const linePositions = [];
    const lineCoords = [];
    const lineIndices = [];

    for (let s = 0; s < STREAM_COUNT; s++) {
      const sNorm = s / (STREAM_COUNT - 1);
      const baseX = (sNorm - 0.5) * 92;
      const baseIndex = s * STREAM_SEGS;

      for (let i = 0; i < STREAM_SEGS; i++) {
        const zNorm = i / (STREAM_SEGS - 1);
        const zRaw = -78 + zNorm * 112;
        const xRaw = baseX + Math.sin(zRaw * 0.08 + s * 0.37) * 1.15;
        const warped = warpStrandCoord(xRaw, zRaw);

        linePositions.push(warped.x, 0, warped.z);
        lineCoords.push(zNorm, sNorm);

        if (i < STREAM_SEGS - 1) {
          lineIndices.push(baseIndex + i, baseIndex + i + 1);
        }
      }
    }

    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    streamGeo.setAttribute('aStrand', new THREE.Float32BufferAttribute(lineCoords, 2));
    streamGeo.setIndex(lineIndices);

    const streamMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWarp: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        attribute vec2 aStrand;
        varying float vCrest;
        varying float vViewZ;
        varying float vStrandMix;
        ${waveFieldGLSL}
        void main() {
          vec3 pos = position;
          pos.x += sin(pos.z * 0.065 - uTime * 0.72 + aStrand.y * 16.0) * 0.42;
          vec2 res = evalTerrain(pos.xz - vec2(0.0, -18.0), uTime);
          pos.y = res.x + 0.022;
          vCrest = res.y;
          vStrandMix = fract(aStrand.y * 11.73);
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vViewZ = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uWarp;
        varying float vCrest;
        varying float vViewZ;
        varying float vStrandMix;
        void main() {
          float farFade = exp(-vViewZ * 0.030);
          float nearFade = smoothstep(0.6, 3.8, vViewZ);
          float alpha = farFade * nearFade * (0.18 + vCrest * 0.46 + uWarp * 0.16);

          vec3 steelBlue = vec3(0.24, 0.42, 0.74);
          vec3 frostGlow = vec3(0.78, 0.91, 1.0);
          vec3 col = mix(steelBlue, frostGlow, clamp(vCrest * 0.85 + vStrandMix * 0.22, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const streamLines = new THREE.LineSegments(streamGeo, streamMat);
    scene.add(streamLines);

    // ---------------------------------------------------------
    // 3. 9,200 Stream-Aligned Pearls with Optical Depth-of-Field Bokeh
    // ---------------------------------------------------------
    const PARTICLE_COUNT = 9200;
    const pPositions = new Float32Array(PARTICLE_COUNT * 3);
    const pAttrs = new Float32Array(PARTICLE_COUNT * 4); // sizeScale, phase, strandNorm, brightness

    const rand = (seed) => {
      const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Store unwarped (baseX, strandIdx, zNorm) so GLSL advects particles along exact curved streamlines
      const strandIdx = Math.floor(rand(i * 1.37 + 0.5) * STREAM_COUNT);
      const sNorm = strandIdx / (STREAM_COUNT - 1);
      const zNorm = rand(i * 2.91 + 1.7);
      const baseX = (sNorm - 0.5) * 92;

      pPositions[i * 3] = baseX;
      pPositions[i * 3 + 1] = strandIdx;
      pPositions[i * 3 + 2] = zNorm;

      pAttrs[i * 4] = 0.72 + rand(i * 4.11) * 1.3;
      pAttrs[i * 4 + 1] = rand(i * 5.63) * Math.PI * 2;
      pAttrs[i * 4 + 2] = sNorm;
      pAttrs[i * 4 + 3] = 0.45 + rand(i * 7.19) * 0.55;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('aMeta', new THREE.BufferAttribute(pAttrs, 4));

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uFocalDepth: { value: 21.5 },
        uWarp: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uFocalDepth;
        uniform float uWarp;
        attribute vec4 aMeta;
        varying float vBlur;
        varying float vAlpha;
        varying float vCrest;
        ${waveFieldGLSL}

        vec2 warpStrandGLSL(float xRaw, float zRaw) {
          vec2 d1 = vec2(xRaw - (-2.8), zRaw - (-1.2));
          float dist1 = length(d1) + 0.001;
          float pinch1 = exp(-dist1 * 0.068) * 0.62;
          float ang1 = exp(-dist1 * 0.075) * 1.65;
          float c1 = cos(ang1);
          float s1 = sin(ang1);
          float x = -2.8 + (d1.x * c1 - d1.y * s1) * (1.0 - pinch1 * 0.36);
          float z = -1.2 + (d1.x * s1 + d1.y * c1) * (1.0 - pinch1 * 0.22);

          vec2 d2 = vec2(x - 8.4, z - (-16.0));
          float dist2 = length(d2) + 0.001;
          float ang2 = -exp(-dist2 * 0.07) * 0.95;
          float c2 = cos(ang2);
          float s2 = sin(ang2);
          x = 8.4 + (d2.x * c2 - d2.y * s2);
          z = -16.0 + (d2.x * s2 + d2.y * c2);
          return vec2(x, z);
        }

        void main() {
          float baseX = position.x;
          float strandIdx = position.y;
          float zNorm = fract(position.z + uTime * (0.011 + uWarp * 0.055 + aMeta.w * 0.004));
          float zRaw = -78.0 + zNorm * 112.0;
          float xRaw = baseX + sin(zRaw * 0.08 + strandIdx * 0.37) * 1.15;

          vec2 warped = warpStrandGLSL(xRaw, zRaw);
          vec3 pos = vec3(warped.x, 0.0, warped.y);
          pos.x += sin(pos.z * 0.065 - uTime * 0.72 + aMeta.z * 16.0) * 0.42;

          vec2 res = evalTerrain(pos.xz - vec2(0.0, -18.0), uTime);
          pos.y = res.x + 0.06 + sin(uTime * 1.3 + aMeta.y) * 0.025;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          float viewZ = max(0.45, -mvPos.z);

          // Real Circle-of-Confusion: razor sharp in midground (~uFocalDepth), soft bokeh near lens & far horizon
          float coc = clamp(abs(viewZ - uFocalDepth) / 14.5, 0.0, 1.0);
          float baseSize = (15.5 + coc * 44.0 + uWarp * 14.0) * aMeta.x;
          gl_PointSize = clamp((baseSize * uPixelRatio) / viewZ, 1.8, 44.0);

          vBlur = coc;
          vCrest = res.y;
          float farFade = exp(-viewZ * 0.026);
          float nearFade = smoothstep(0.5, 2.5, viewZ);
          vAlpha = farFade * nearFade * aMeta.w * (1.0 - coc * 0.38);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vBlur;
        varying float vAlpha;
        varying float vCrest;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;

          float edgeSoftness = mix(0.28, 0.03, vBlur);
          float disc = smoothstep(0.5, edgeSoftness, d);
          float bokehHalo = smoothstep(0.48, 0.34, d) * smoothstep(0.14, 0.36, d) * vBlur * 0.24;

          vec3 pureWhite = vec3(0.96, 0.98, 1.0);
          vec3 steelBlue = vec3(0.62, 0.82, 1.0);
          vec3 col = mix(steelBlue, pureWhite, clamp(0.48 + vCrest * 0.52 - vBlur * 0.22, 0.0, 1.0));

          gl_FragColor = vec4(col, (disc + bokehHalo) * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ---------------------------------------------------------
    // Scroll-Driven Inward Journey Controls (Wheel, Touch, Keyboard, Pointer)
    // ---------------------------------------------------------
    let targetProgress = 0;
    let currentProgress = 0;
    let scrollNotified = false;
    let fadeTriggered = false;
    let finished = false;

    const pointer = { nx: 0, ny: 0, tx: 0, ty: 0 };

    const advanceScroll = (delta) => {
      if (autoDiveRef.current || finished) return;
      targetProgress = Math.max(0, Math.min(1, targetProgress + delta));
      if (targetProgress > 0.02 && !scrollNotified) {
        scrollNotified = true;
        setHasStartedScroll(true);
      }
      if (targetProgress >= 0.9) {
        autoDiveRef.current = true;
        targetProgress = 1;
      }
    };

    const handleWheel = (e) => {
      e.preventDefault();
      // Normalize wheel delta so trackpads and mouse wheels both feel crisp
      const normalized = e.deltaMode === 1 ? e.deltaY * 26 : e.deltaY;
      advanceScroll(normalized * 0.00072);
    };

    let lastTouchY = null;
    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        lastTouchY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      e.preventDefault();
      if (lastTouchY === null || e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const dy = lastTouchY - currentY;
      lastTouchY = currentY;
      advanceScroll(dy * 0.0028);
    };

    const handleTouchEnd = () => {
      lastTouchY = null;
    };

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        advanceScroll(0.28);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        advanceScroll(-0.2);
      } else if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        autoDiveRef.current = true;
        targetProgress = 1;
        setHasStartedScroll(true);
      }
    };

    const handlePointerMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h);
      particleMat.uniforms.uPixelRatio.value = pr;
    };
    window.addEventListener('resize', handleResize);

    // ---------------------------------------------------------
    // Render Loop (Ambient Breathing + Scroll Camera Dive)
    // ---------------------------------------------------------
    const startTime = performance.now();
    let lastNow = startTime;
    let simTime = 0;
    let animId = 0;

    const easeInOutCubic = (x) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const tick = (now) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      if (autoDiveRef.current) {
        targetProgress = Math.min(1, targetProgress + dt * 0.85);
      }

      // Smooth spring damping on scroll progress
      currentProgress += (targetProgress - currentProgress) * 0.09;
      if (autoDiveRef.current && currentProgress > 0.992) {
        currentProgress = 1;
      }

      // Update tiny scroll progress indicator without React re-renders
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, currentProgress)})`;
      }

      if (currentProgress >= 0.78 && !fadeTriggered) {
        fadeTriggered = true;
        setFadingOut(true);
      }

      if (currentProgress >= 0.99 && !finished) {
        finished = true;
        document.body.style.overflow = prevOverflow;
        window.scrollTo(0, 0);
        onComplete?.();
        return;
      }

      pointer.nx += (pointer.tx - pointer.nx) * 0.05;
      pointer.ny += (pointer.ty - pointer.ny) * 0.05;

      const dive = easeInOutCubic(currentProgress);
      simTime += dt * (0.85 + dive * 2.2);

      // Camera starts looking over panoramic waves (Screenshot 1),
      // then flies smoothly DOWN & INWARD into the glowing swirling vortex as user scrolls!
      const camX = -0.3 + pointer.nx * (0.9 * (1 - dive * 0.5)) - dive * 2.4;
      const camY = 4.35 - pointer.ny * (0.35 * (1 - dive * 0.5)) - Math.sin(dive * Math.PI * 0.65) * 1.9 - dive * 0.95;
      const camZ = 21.5 - dive * 37.5; // 21.5 -> -16.0 deep inside the streamlines

      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        -2.2 + pointer.nx * 0.35 + dive * 0.4,
        0.85 - dive * 0.55,
        camZ - 19.0
      );
      camera.rotation.z = Math.sin(dive * Math.PI) * 0.05 - pointer.nx * 0.015;
      camera.fov = 46 + dive * 30; // widening warp perspective as you enter
      camera.updateProjectionMatrix();

      terrainMat.uniforms.uTime.value = simTime;
      streamMat.uniforms.uTime.value = simTime;
      streamMat.uniforms.uWarp.value = dive;
      particleMat.uniforms.uTime.value = simTime;
      particleMat.uniforms.uWarp.value = dive;
      particleMat.uniforms.uFocalDepth.value = 21.5 - dive * 11.5;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      terrainGeo.dispose();
      terrainMat.dispose();
      streamGeo.dispose();
      streamMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onComplete]);

  const triggerAutoEnter = () => {
    autoDiveRef.current = true;
    setHasStartedScroll(true);
  };

  const handleSkip = () => {
    setFadingOut(true);
    setTimeout(() => onComplete?.(), 260);
  };

  return (
    <div
      role="region"
      aria-label="Interactive entrance wave"
      className={`fixed inset-0 z-[100] bg-black transition-all duration-700 ease-out ${
        fadingOut ? 'opacity-0 scale-[1.06] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div ref={containerRef} className="w-full h-full" />

      {/* Luminous transition veil during inward vortex completion */}
      <div
        className={`pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(96,165,250,0.30),transparent_65%)] transition-opacity duration-700 ${
          fadingOut ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Minimalist Top-Right Skip Control */}
      <div className="absolute top-6 right-6 z-10">
        <button
          type="button"
          onClick={handleSkip}
          className="px-4 py-1.5 rounded-full text-xs font-medium text-slate-300 bg-white/[0.06] border border-white/15 hover:bg-white/[0.14] hover:text-white transition-colors backdrop-blur-md"
        >
          Skip
        </button>
      </div>

      {/* Bottom Center Scroll-to-Enter Cue + Progress Line */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={triggerAutoEnter}
          className="group flex flex-col items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-slate-300/85 hover:text-white transition-colors focus:outline-none"
        >
          <span>{hasStartedScroll ? 'Entering...' : 'Scroll to enter'}</span>
          <span className="w-24 h-[2px] rounded-full bg-white/15 overflow-hidden block">
            <span
              ref={progressBarRef}
              className="block w-full h-full bg-gradient-to-r from-sky-400 to-white origin-left"
              style={{ transform: 'scaleX(0.06)' }}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
