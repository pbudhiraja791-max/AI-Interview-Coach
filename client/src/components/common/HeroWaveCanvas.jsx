import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * WebGL luminous flowing silk wave & soft circular bokeh field
 * matching the clean midnight cosmic hero aesthetic.
 */
export default function HeroWaveCanvas({ paused = false }) {
  const containerRef = useRef(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 760;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 12.5);
    camera.lookAt(0, -1.65, 0);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // ---------------------------------------------------------
    // 1. Silky Volumetric Glowing Wave Ribbons (Zero Pixelation)
    // ---------------------------------------------------------
    const createWaveMaterial = (isFront) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uFront: { value: isFront ? 1.0 : 0.0 },
        },
        vertexShader: `
          uniform float uTime;
          uniform vec2 uMouse;
          uniform float uFront;
          varying vec2 vUv;
          varying float vElevation;

          void main() {
            vUv = uv;
            vec3 pos = position;

            float phase = uFront > 0.5 ? 0.0 : 1.75;
            float speed = uFront > 0.5 ? 0.42 : -0.32;
            float px = pos.x * 0.21 + uMouse.x * (uFront > 0.5 ? 0.35 : 0.2) + phase;
            float pz = pos.z * 0.28;

            float w1 = sin(px * 1.15 + uTime * speed) * 0.88;
            float w2 = cos(px * 0.65 - pz * 0.9 - uTime * 0.28) * 0.42;
            float w3 = sin(px * 1.8 + pz * 1.2 + uTime * 0.5) * 0.14;

            pos.y += w1 + w2 + w3;
            vElevation = w1 + w2;

            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uFront;
          varying vec2 vUv;
          varying float vElevation;

          void main() {
            // Smooth horizon rim light peaking near the far upper edge of the wave ribbon
            float crestBand = exp(-pow((vUv.y - 0.68) * 4.4, 2.0));
            float bodyFill = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.56, vUv.y);
            float sideFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

            float elevGlow = smoothstep(-0.9, 1.1, vElevation);

            vec3 deepNavy = vec3(0.03, 0.11, 0.38);
            vec3 cobalt = vec3(0.18, 0.48, 0.95);
            vec3 skyRim = uFront > 0.5
              ? vec3(0.62, 0.86, 1.0)
              : vec3(0.55, 0.66, 1.0);

            vec3 col = mix(deepNavy, cobalt, bodyFill * (0.45 + elevGlow * 0.55));
            col = mix(col, skyRim, crestBand * (0.55 + elevGlow * 0.45));

            float alpha = (bodyFill * 0.24 + crestBand * (uFront > 0.5 ? 0.55 : 0.32)) * sideFade;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });

    // Front bright electric-blue wave (positioned cleanly below hero CTA buttons)
    const frontGeo = new THREE.PlaneGeometry(38, 11, 200, 72);
    frontGeo.rotateX(-Math.PI / 2.35);
    const frontMat = createWaveMaterial(true);
    const frontWave = new THREE.Mesh(frontGeo, frontMat);
    frontWave.position.set(0, -3.55, 0.4);
    scene.add(frontWave);

    // Back soft indigo-blue sweeping aurora wave
    const backGeo = new THREE.PlaneGeometry(40, 11, 180, 60);
    backGeo.rotateX(-Math.PI / 2.3);
    const backMat = createWaveMaterial(false);
    const backWave = new THREE.Mesh(backGeo, backMat);
    backWave.position.set(0, -3.05, -2.5);
    scene.add(backWave);

    // ---------------------------------------------------------
    // 2. Round Micro-Glitter Stardust Along the Wave Crest (2,400 pts)
    // ---------------------------------------------------------
    const DUST_COUNT = 2400;
    const dPos = new Float32Array(DUST_COUNT * 3);
    const dMeta = new Float32Array(DUST_COUNT * 3); // size, phase, ridgeSpread

    for (let i = 0; i < DUST_COUNT; i++) {
      const u = ((i * 61 + 17) % 2000) / 2000;
      const v = Math.pow(((i * 97 + 31) % 1000) / 1000, 0.72); // denser near wave crest
      dPos[i * 3] = (u - 0.5) * 34;
      dPos[i * 3 + 1] = 0;
      dPos[i * 3 + 2] = (v - 0.5) * 8.5;

      dMeta[i * 3] = 1.6 + (i % 5) * 0.75;
      dMeta[i * 3 + 1] = i * 0.83;
      dMeta[i * 3 + 2] = (Math.sin(i * 12.9898) * 0.5) * 0.45;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dustGeo.setAttribute('aMeta', new THREE.BufferAttribute(dMeta, 3));

    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uMouse;
        attribute vec3 aMeta;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          float px = pos.x * 0.21 + uMouse.x * 0.35;
          float pz = pos.z * 0.28;

          float w1 = sin(px * 1.15 + uTime * 0.42) * 0.88;
          float w2 = cos(px * 0.65 - pz * 0.9 - uTime * 0.28) * 0.42;
          float w3 = sin(px * 1.8 + pz * 1.2 + uTime * 0.5) * 0.14;

          pos.y = -3.48 + w1 + w2 + w3 + aMeta.z + sin(uTime * 0.9 + aMeta.y) * 0.08;
          pos.z += 0.4;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          float dist = max(1.0, -mvPos.z);
          gl_PointSize = clamp((aMeta.x * uPixelRatio * 10.5) / dist, 1.2, 6.5);

          float shimmer = 0.3 + 0.7 * (0.5 + 0.5 * sin(uTime * 1.5 + aMeta.y));
          vAlpha = shimmer * smoothstep(17.0, 12.0, abs(pos.x)) * 0.65;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float circle = smoothstep(0.5, 0.08, d);
          gl_FragColor = vec4(0.84, 0.94, 1.0, circle * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // ---------------------------------------------------------
    // 3. Dreamy Soft-Focus Bokeh Light Orbs (Gaussian Circular Discs)
    // ---------------------------------------------------------
    const BOKEH_COUNT = 70;
    const bPos = new Float32Array(BOKEH_COUNT * 3);
    const bMeta = new Float32Array(BOKEH_COUNT * 4);

    for (let i = 0; i < BOKEH_COUNT; i++) {
      bPos[i * 3] = (((i * 73 + 11) % 100) / 100 - 0.5) * 24;
      bPos[i * 3 + 1] = (((i * 41 + 7) % 100) / 100 - 0.55) * 8.5 - 1.0;
      bPos[i * 3 + 2] = (((i * 29 + 3) % 100) / 100 - 0.5) * 8.5;

      const isLarge = i % 3 === 0;
      bMeta[i * 4] = isLarge ? 26 + (i % 6) * 11 : 5 + (i % 5) * 3.0;
      bMeta[i * 4 + 1] = 0.12 + (i % 7) * 0.04;
      bMeta[i * 4 + 2] = i * 1.23;
      bMeta[i * 4 + 3] = (i % 3) / 2;
    }

    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    bokehGeo.setAttribute('aMeta', new THREE.BufferAttribute(bMeta, 4));

    const bokehMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uMouse;
        attribute vec4 aMeta;
        varying float vSize;
        varying float vColorMix;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.y = mod(pos.y + 5.2 + uTime * aMeta.y, 9.2) - 5.2;
          pos.x += sin(uTime * 0.35 + aMeta.z) * 0.45 + uMouse.x * 0.25;
          pos.y += uMouse.y * 0.12;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          float dist = max(1.0, -mvPos.z);
          gl_PointSize = clamp((aMeta.x * uPixelRatio * 9.5) / dist, 3.0, 82.0);

          vSize = aMeta.x;
          vColorMix = aMeta.w;
          vAlpha = smoothstep(-5.2, -3.0, pos.y) * smoothstep(4.0, 0.2, pos.y);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vSize;
        varying float vColorMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;

          float isOrb = step(16.0, vSize);
          float falloff = mix(smoothstep(0.5, 0.08, d), exp(-d * d * 11.0) * 0.45, isOrb);

          vec3 cyan = vec3(0.66, 0.86, 1.0);
          vec3 lavender = vec3(0.76, 0.72, 1.0);
          vec3 white = vec3(0.97, 0.99, 1.0);

          vec3 col = mix(cyan, lavender, vColorMix);
          col = mix(col, white, (1.0 - isOrb) * 0.62);

          float baseOpacity = mix(0.62, 0.24, isOrb);
          gl_FragColor = vec4(col, falloff * baseOpacity * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
    scene.add(bokehPoints);

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 760;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(width, height);
      dustMat.uniforms.uPixelRatio.value = pr;
      bokehMat.uniforms.uPixelRatio.value = pr;
    };
    window.addEventListener('resize', handleResize);

    let elapsedSec = 0;
    let lastNow = performance.now();
    let animId = 0;

    const renderLoop = (now) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      if (!pausedRef.current && !prefersReduced) {
        elapsedSec += dt;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      frontMat.uniforms.uTime.value = elapsedSec;
      frontMat.uniforms.uMouse.value.set(pointer.x, pointer.y);
      backMat.uniforms.uTime.value = elapsedSec;
      backMat.uniforms.uMouse.value.set(pointer.x, pointer.y);
      dustMat.uniforms.uTime.value = elapsedSec;
      dustMat.uniforms.uMouse.value.set(pointer.x, pointer.y);
      bokehMat.uniforms.uTime.value = elapsedSec;
      bokehMat.uniforms.uMouse.value.set(pointer.x, pointer.y);

      renderer.render(scene, camera);

      if (!prefersReduced) {
        animId = requestAnimationFrame(renderLoop);
      }
    };

    animId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      frontGeo.dispose();
      frontMat.dispose();
      backGeo.dispose();
      backMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      bokehGeo.dispose();
      bokehMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 90% 58% at 50% 84%, rgba(25, 68, 178, 0.34) 0%, rgba(6, 17, 54, 0.42) 45%, rgba(2, 4, 11, 0) 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 85%, transparent 100%)',
        maskImage: 'linear-gradient(to bottom, black 0%, black 85%, transparent 100%)',
      }}
    >
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
