import * as THREE from 'three';

/**
 * Rekha's Designs — Real-Time 3D WebGL Flowing Burgundy-Gold Silk & Couture Dust Particles
 * Lightweight, pointer-reactive, auto-disabled under prefers-reduced-motion.
 */
export function initHeroSilk3D(containerId = 'hero3dCanvas') {
  const host = document.getElementById(containerId);
  if (!host) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return; // Graceful fallback if WebGL is unavailable
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    48,
    (host.clientWidth || window.innerWidth) / Math.max(1, host.clientHeight || window.innerHeight),
    0.1,
    100
  );
  camera.position.set(0, 0.35, 7.2);

  // Warm couture studio lights
  const ambient = new THREE.AmbientLight(0xf3d49b, 0.75);
  scene.add(ambient);

  const goldKey = new THREE.DirectionalLight(0xf2cf8a, 1.85);
  goldKey.position.set(4, 5, 5);
  scene.add(goldKey);

  const wineRim = new THREE.PointLight(0xb22863, 2.4, 24);
  wineRim.position.set(-4.5, -1.5, 4);
  scene.add(wineRim);

  // Flowing 3D Silk Ribbon Mesh
  const segX = 48;
  const segY = 28;
  const silkGeo = new THREE.PlaneGeometry(14.5, 6.4, segX, segY);
  const basePos = Float32Array.from(silkGeo.attributes.position.array);

  const silkMat = new THREE.MeshStandardMaterial({
    color: 0x6a1439,
    emissive: 0x260714,
    roughness: 0.34,
    metalness: 0.62,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.56
  });

  const silkMesh = new THREE.Mesh(silkGeo, silkMat);
  silkMesh.rotation.x = -0.52;
  silkMesh.rotation.z = -0.14;
  silkMesh.position.set(0.4, -0.35, -0.6);
  scene.add(silkMesh);

  // Fine Champagne-Gold Couture Wireframe Shimmer Layer
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xd9b26f,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  });
  const wireMesh = new THREE.Mesh(silkGeo, wireMat);
  wireMesh.rotation.copy(silkMesh.rotation);
  wireMesh.position.copy(silkMesh.position);
  wireMesh.position.z += 0.03;
  scene.add(wireMesh);

  // Floating Champagne-Gold Dust Particles
  const particleCount = 150;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 16;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xf1d399,
    size: 0.055,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let targetX = 0;
  let targetY = 0;
  let smoothX = 0;
  let smoothY = 0;

  const onPointerMove = (ev) => {
    targetX = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetY = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onResize = () => {
    const w = host.clientWidth || window.innerWidth;
    const h = Math.max(1, host.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  let rafId = 0;

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    smoothX += (targetX - smoothX) * 0.045;
    smoothY += (targetY - smoothY) * 0.045;

    const posAttr = silkGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const ix = i * 3;
      const x = basePos[ix];
      const y = basePos[ix + 1];
      const wave1 = Math.sin(x * 0.58 + t * 1.15 + smoothX * 1.1) * 0.52;
      const wave2 = Math.cos(y * 0.82 - t * 0.85 + smoothY * 0.8) * 0.34;
      const ripple = Math.sin((x + y) * 0.45 + t * 0.65) * 0.18;
      posAttr.setZ(i, wave1 + wave2 + ripple);
    }
    posAttr.needsUpdate = true;
    silkGeo.computeVertexNormals();

    silkMesh.rotation.y = smoothX * 0.12;
    wireMesh.rotation.y = silkMesh.rotation.y;

    particles.rotation.y = t * 0.035 + smoothX * 0.08;
    particles.rotation.x = smoothY * 0.05;

    renderer.render(scene, camera);
  };

  animate();

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    silkGeo.dispose();
    silkMat.dispose();
    wireMat.dispose();
    pGeo.dispose();
    pMat.dispose();
    renderer.dispose();
  });
}

initHeroSilk3D();
