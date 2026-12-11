/* ============================================
   LUXE 3D SALON - Three.js 3D Background Scene
   ============================================ */

import * as THREE from 'three';

export function initScene() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) {
    console.warn('3D canvas element not found.');
    return;
  }

  // --- SCENE SETUP ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0b0f);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 2, 12);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // --- LIGHTS ---
  scene.add(new THREE.AmbientLight(0x404060));

  const dirLight = new THREE.DirectionalLight(0xd4af37, 1.2);
  dirLight.position.set(2, 5, 5);
  scene.add(dirLight);

  const fillLight = new THREE.PointLight(0x8a7a6a, 0.8);
  fillLight.position.set(-4, 3, 6);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xf5e7b3, 0.5);
  rimLight.position.set(-2, -1, -8);
  scene.add(rimLight);

  const centerLight = new THREE.PointLight(0xd4af37, 0.9);
  centerLight.position.set(0, 0, 3);
  scene.add(centerLight);

  // --- MAIN CUBE ---
  const cubeGeometry = new THREE.BoxGeometry(2.8, 2.8, 2.8);
  const cubeMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    emissive: 0x4a3a1a,
    roughness: 0.3,
    metalness: 0.9,
    transparent: true,
    opacity: 0.25
  });
  const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
  cube.position.set(0, 0.5, 0);
  scene.add(cube);

  // --- INNER WIREFRAME CUBE ---
  const innerCubeGeo = new THREE.BoxGeometry(1.6, 1.6, 1.6);
  const innerCubeMat = new THREE.MeshStandardMaterial({
    color: 0xf5e7b3,
    emissive: 0x8a6d2b,
    roughness: 0.2,
    metalness: 0.8,
    transparent: true,
    opacity: 0.6,
    wireframe: true
  });
  const innerCube = new THREE.Mesh(innerCubeGeo, innerCubeMat);
  innerCube.position.set(0, 0.5, 0);
  scene.add(innerCube);

  // --- FLOATING SPHERES ---
  const sphereGroup = new THREE.Group();
  const sphereCount = 18;

  for (let i = 0; i < sphereCount; i++) {
    const size = Math.random() * 0.25 + 0.1;
    const sphereGeo = new THREE.SphereGeometry(size, 16, 16);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.12, 0.8, 0.5 + Math.random() * 0.4),
      emissive: new THREE.Color().setHSL(0.1, 0.6, 0.2),
      roughness: 0.2,
      metalness: 0.9,
      transparent: true,
      opacity: 0.7
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);

    const radius = 3.8 + Math.random() * 2.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);

    sphere.position.x = radius * Math.sin(phi) * Math.cos(theta);
    sphere.position.y = radius * Math.sin(phi) * Math.sin(theta) + 0.5;
    sphere.position.z = radius * Math.cos(phi);

    sphere.userData = {
      baseX: sphere.position.x,
      baseY: sphere.position.y,
      baseZ: sphere.position.z,
      speed: 0.2 + Math.random() * 0.5,
      offset: Math.random() * 100
    };

    sphereGroup.add(sphere);
  }
  scene.add(sphereGroup);

  // --- TORUS KNOTS ---
  const knotGeo = new THREE.TorusKnotGeometry(1.2, 0.25, 64, 8, 2, 3);
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    emissive: 0x3a2e1a,
    roughness: 0.4,
    metalness: 0.95,
    transparent: true,
    opacity: 0.45
  });
  const knot = new THREE.Mesh(knotGeo, knotMat);
  knot.position.set(3.2, -0.8, -1.5);
  knot.rotation.x = 0.5;
  knot.rotation.y = 0.8;
  scene.add(knot);

  const knot2 = knot.clone();
  knot2.material = knotMat.clone();
  knot2.material.color.setHex(0xf5e7b3);
  knot2.material.opacity = 0.25;
  knot2.position.set(-3.5, 1.2, -2);
  knot2.scale.set(0.8, 0.8, 0.8);
  scene.add(knot2);

  // --- STAR PARTICLES ---
  const particlesGeo = new THREE.BufferGeometry();
  const particlesCount = 800;
  const posArray = new Float32Array(particlesCount * 3);

  for (let i = 0; i < particlesCount * 3; i += 3) {
    const r = 10 + Math.random() * 15;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    posArray[i] = r * Math.sin(phi) * Math.cos(theta);
    posArray[i + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.8;
    posArray[i + 2] = r * Math.cos(phi);
  }

  particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particlesMat = new THREE.PointsMaterial({
    color: 0xd4af37,
    size: 0.08,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const particles = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particles);

  // --- ANIMATION LOOP ---
  const clock = new THREE.Clock();
  let animationId = null;

  function animate() {
    const elapsedTime = performance.now() * 0.001;

    cube.rotation.x += 0.003;
    cube.rotation.y += 0.005;
    cube.rotation.z += 0.002;

    innerCube.rotation.x -= 0.004;
    innerCube.rotation.y -= 0.007;
    innerCube.rotation.z += 0.003;

    sphereGroup.children.forEach((sphere, index) => {
      const data = sphere.userData;
      sphere.position.x = data.baseX + Math.sin(elapsedTime * data.speed + data.offset) * 0.2;
      sphere.position.y = data.baseY + Math.cos(elapsedTime * data.speed * 1.3 + data.offset) * 0.2;
      sphere.position.z = data.baseZ + Math.sin(elapsedTime * data.speed * 0.7 + data.offset) * 0.2;

      const scale = 1 + Math.sin(elapsedTime * 2 + index) * 0.1;
      sphere.scale.set(scale, scale, scale);
    });

    knot.rotation.x += 0.002;
    knot.rotation.y += 0.003;
    knot2.rotation.x -= 0.0015;
    knot2.rotation.y -= 0.0025;

    particles.rotation.y += 0.0002;
    particles.rotation.x += 0.0001;

    camera.position.x = Math.sin(elapsedTime * 0.1) * 1.2;
    camera.position.y = 2 + Math.sin(elapsedTime * 0.2) * 0.3;
    camera.lookAt(0, 0.5, 0);

    renderer.render(scene, camera);
    animationId = requestAnimationFrame(animate);
  }

  animate();

  // --- RESIZE HANDLER ---
  function handleResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  window.addEventListener('resize', handleResize);

  // Cleanup function (useful if hot-reloading)
  return function dispose() {
    cancelAnimationFrame(animationId);
    window.removeEventListener('resize', handleResize);
    renderer.dispose();
  };
}
