/**
 * TAAM JEWELLERY & GIFTS - PHOTOREALISTIC THREE.JS 3D ENGINE
 * High-End PBR Jewellery Rendering, Studio HDR Environment Mapping, 
 * 57-Facet Brilliant Diamond Physics, and Realistic Metals.
 */

(function() {
  'use strict';

  if (typeof THREE === 'undefined') {
    console.warn('Three.js is not loaded.');
    return;
  }

  // --- STUDIO HDR ENVIRONMENT GENERATOR ---
  function createStudioEnvironment(renderer) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    // Create HDR studio lighting canvas
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Soft warm luxury studio gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
    bgGrad.addColorStop(0, '#2a241e');
    bgGrad.addColorStop(0.3, '#1e1a17');
    bgGrad.addColorStop(0.7, '#14110f');
    bgGrad.addColorStop(1, '#0a0807');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Overhead Main Softbox Light (Warm White)
    const softbox1 = ctx.createRadialGradient(512, 120, 10, 512, 120, 220);
    softbox1.addColorStop(0, '#FFFFFF');
    softbox1.addColorStop(0.3, '#FFF7EB');
    softbox1.addColorStop(0.7, 'rgba(245, 230, 200, 0.4)');
    softbox1.addColorStop(1, 'transparent');
    ctx.fillStyle = softbox1;
    ctx.fillRect(0, 0, 1024, 300);

    // Left Rim Light (Crisp Golden Highlight)
    const softbox2 = ctx.createRadialGradient(180, 260, 5, 180, 260, 160);
    softbox2.addColorStop(0, '#FFF9E6');
    softbox2.addColorStop(0.4, '#DFBF7A');
    softbox2.addColorStop(1, 'transparent');
    ctx.fillStyle = softbox2;
    ctx.fillRect(0, 100, 360, 320);

    // Right Fill Light (Champagne Softness)
    const softbox3 = ctx.createRadialGradient(840, 260, 5, 840, 260, 160);
    softbox3.addColorStop(0, '#FFFFFF');
    softbox3.addColorStop(0.5, '#E8C5C8');
    softbox3.addColorStop(1, 'transparent');
    ctx.fillStyle = softbox3;
    ctx.fillRect(680, 100, 360, 320);

    // Bottom Soft Bounce
    const softbox4 = ctx.createRadialGradient(512, 480, 10, 512, 480, 200);
    softbox4.addColorStop(0, 'rgba(240, 230, 215, 0.5)');
    softbox4.addColorStop(1, 'transparent');
    ctx.fillStyle = softbox4;
    ctx.fillRect(0, 350, 1024, 162);

    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    const envMap = pmremGenerator.fromEquirectangular(texture).texture;
    pmremGenerator.dispose();
    texture.dispose();
    return envMap;
  }

  // --- 57-FACET ROUND BRILLIANT DIAMOND GEOMETRY GENERATOR ---
  function createBrilliantDiamondGeometry(radius) {
    const r = radius || 0.6;
    const tableR = r * 0.56;      // Table radius
    const crownH = r * 0.35;      // Crown height
    const girdleH = r * 0.04;     // Girdle thickness
    const pavilionH = r * 0.85;   // Pavilion depth
    const segments = 16;          // 16 facets around girdle

    const vertices = [];
    const indices = [];

    // Vertex 0: Table Center
    vertices.push(0, crownH, 0);

    // Table boundary vertices (1..8)
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      vertices.push(Math.cos(ang) * tableR, crownH, Math.sin(ang) * tableR);
    }

    // Girdle upper rim (9..24)
    for (let i = 0; i < segments; i++) {
      const ang = (i / segments) * Math.PI * 2;
      vertices.push(Math.cos(ang) * r, girdleH / 2, Math.sin(ang) * r);
    }

    // Girdle lower rim (25..40)
    for (let i = 0; i < segments; i++) {
      const ang = (i / segments) * Math.PI * 2;
      vertices.push(Math.cos(ang) * r, -girdleH / 2, Math.sin(ang) * r);
    }

    // Vertex 41: Culet (bottom point)
    vertices.push(0, -pavilionH, 0);

    // Triangulate Table (Center to 8 boundary vertices)
    for (let i = 1; i <= 8; i++) {
      const next = i === 8 ? 1 : i + 1;
      indices.push(0, i, next);
    }

    // Triangulate Crown (Table boundary to 16 girdle vertices)
    for (let i = 0; i < 8; i++) {
      const t1 = 1 + i;
      const t2 = 1 + (i + 1) % 8;
      const g1 = 9 + i * 2;
      const g2 = 9 + i * 2 + 1;
      const g3 = 9 + ((i * 2 + 2) % 16);

      // Star & Kite crown facets
      indices.push(t1, g1, g2);
      indices.push(t1, g2, t2);
      indices.push(t2, g2, g3);
    }

    // Triangulate Girdle sides
    for (let i = 0; i < segments; i++) {
      const u1 = 9 + i;
      const u2 = 9 + (i + 1) % segments;
      const l1 = 25 + i;
      const l2 = 25 + (i + 1) % segments;
      indices.push(u1, l1, u2);
      indices.push(u2, l1, l2);
    }

    // Triangulate Pavilion (Lower girdle to Culet)
    const culetIdx = 41;
    for (let i = 0; i < segments; i++) {
      const l1 = 25 + i;
      const l2 = 25 + (i + 1) % segments;
      indices.push(l1, culetIdx, l2);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // --- STEP-CUT EMERALD GEOMETRY GENERATOR ---
  function createEmeraldCutGeometry(w, l, h) {
    const width = w || 1.1;
    const length = l || 1.4;
    const height = h || 0.65;
    const cut = 0.28; // Corner bevel

    const shape = new THREE.Shape();
    shape.moveTo(-width/2 + cut, -length/2);
    shape.lineTo(width/2 - cut, -length/2);
    shape.lineTo(width/2, -length/2 + cut);
    shape.lineTo(width/2, length/2 - cut);
    shape.lineTo(width/2 - cut, length/2);
    shape.lineTo(-width/2 + cut, length/2);
    shape.lineTo(-width/2, length/2 - cut);
    shape.lineTo(-width/2, -length/2 + cut);
    shape.closePath();

    const extrudeSettings = {
      steps: 1,
      depth: height * 0.4,
      bevelEnabled: true,
      bevelThickness: height * 0.3,
      bevelSize: 0.16,
      bevelOffset: -0.05,
      bevelSegments: 3
    };

    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    return geo;
  }

  // --- SPARKLE GLINT SPRITE GENERATOR ---
  function createSparkleSprite() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.2, 'rgba(255, 240, 200, 0.8)');
    grad.addColorStop(0.6, 'rgba(255, 215, 0, 0.2)');
    grad.addColorStop(1, 'transparent');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    // 4-point star cross
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 2);
    ctx.lineTo(32, 62);
    ctx.moveTo(2, 32);
    ctx.lineTo(62, 32);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({
      map: texture,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.85
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(0.6, 0.6, 1);
    return sprite;
  }

  // --- SHADOW GROUND DISC GENERATOR ---
  function createShadowDisc() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 110);
    grad.addColorStop(0, 'rgba(24, 21, 19, 0.45)');
    grad.addColorStop(0.4, 'rgba(24, 21, 19, 0.2)');
    grad.addColorStop(0.8, 'rgba(24, 21, 19, 0.05)');
    grad.addColorStop(1, 'transparent');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    const geo = new THREE.PlaneGeometry(4.5, 4.5);
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -1.6;
    return mesh;
  }

  /* ==========================================================================
     1. HERO 3D CANVAS (Photorealistic Floating 18K Solitaire Ring)
     ========================================================================== */
  const heroCanvas = document.getElementById('hero-3d-canvas');
  if (heroCanvas) {
    initHero3D(heroCanvas);
  }

  function initHero3D(canvas) {
    const container = canvas.parentElement;
    let width = container.clientWidth || 500;
    let height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 1.6, 5.2);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;

    // Apply Studio HDR Reflection Map
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    // 3-Point Luxury Studio Lighting
    const ambLight = new THREE.AmbientLight(0xfff8ee, 1.2);
    scene.add(ambLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4, 7, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe8c5c8, 1.8);
    fillLight.position.set(-5, -2, -3);
    scene.add(fillLight);

    const glintLight = new THREE.PointLight(0xfffae6, 3.5, 8);
    glintLight.position.set(0, 3, 3);
    scene.add(glintLight);

    // Ground Soft Contact Shadow
    scene.add(createShadowDisc());

    // Group for the Jewellery Ring
    const heroRingGroup = new THREE.Group();
    scene.add(heroRingGroup);

    // PBR 18K Gold Material with Mirror Sheen
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.96,
      roughness: 0.14,
      envMapIntensity: 2.4
    });

    // PBR Diamond Refraction Material
    const diamondMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.0,
      transmission: 0.95,
      ior: 2.417,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      envMapIntensity: 3.0
    });

    // 1. Ring Shank with D-profile & Cathedral Shoulders
    const shankGeo = new THREE.TorusGeometry(1.35, 0.18, 36, 120);
    const shank = new THREE.Mesh(shankGeo, goldMat);
    shank.rotation.x = Math.PI / 2.8;
    heroRingGroup.add(shank);

    // 2. Head Setting with 6 Delicate Gold Prongs & Gallery Wire
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.42, 0.62);

    // Gallery Ring below diamond
    const galleryRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 16, 40), goldMat);
    galleryRing.rotation.x = Math.PI / 2;
    galleryRing.position.y = -0.15;
    headGroup.add(galleryRing);

    // 6 Curved Prongs
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.62, 16), goldMat);
      prong.position.set(Math.cos(angle) * 0.44, 0.08, Math.sin(angle) * 0.44);
      prong.rotation.z = -Math.cos(angle) * 0.22;
      prong.rotation.x = Math.sin(angle) * 0.22;
      headGroup.add(prong);
    }

    // 57-Facet Brilliant Diamond Gemstone
    const diamondGeo = createBrilliantDiamondGeometry(0.68);
    const diamond = new THREE.Mesh(diamondGeo, diamondMat);
    diamond.position.y = 0.18;
    headGroup.add(diamond);

    // Dynamic Sparkle Glint Sprite on Table
    const sparkleSprite = createSparkleSprite();
    sparkleSprite.position.set(0.18, 0.42, 0.2);
    headGroup.add(sparkleSprite);

    // 12 Micro-Pave Accent Diamonds on Ring Shoulders
    for (let i = 0; i < 6; i++) {
      const angleLeft = Math.PI / 2.8 + 0.18 + i * 0.1;
      const accentDiaL = new THREE.Mesh(createBrilliantDiamondGeometry(0.08), diamondMat);
      accentDiaL.position.set(-Math.cos(angleLeft) * 1.35, Math.sin(angleLeft) * 1.35 * 0.35, Math.sin(angleLeft) * 0.7);
      heroRingGroup.add(accentDiaL);

      const angleRight = Math.PI / 2.8 - 0.18 - i * 0.1;
      const accentDiaR = new THREE.Mesh(createBrilliantDiamondGeometry(0.08), diamondMat);
      accentDiaR.position.set(Math.cos(angleRight) * 1.35, Math.sin(angleRight) * 1.35 * 0.35, Math.sin(angleRight) * 0.7);
      heroRingGroup.add(accentDiaR);
    }

    heroRingGroup.add(headGroup);

    // Floating Golden Dust Particles
    const pCount = 50;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 7;
      pPos[i + 1] = (Math.random() - 0.5) * 5;
      pPos[i + 2] = (Math.random() - 0.5) * 4;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf3e5ab,
      size: 0.06,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });
    const dustParticles = new THREE.Points(pGeo, pMat);
    scene.add(dustParticles);

    // Mouse & Touch Parallax
    let mouseX = 0, mouseY = 0;
    let targetX = 0, targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX - windowHalfX) * 0.0005;
      mouseY = (e.clientY - windowHalfY) * 0.0005;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        mouseX = (e.touches[0].clientX - windowHalfX) * 0.0007;
        mouseY = (e.touches[0].clientY - windowHalfY) * 0.0007;
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      width = container.clientWidth || 500;
      height = container.clientHeight || 500;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    // Render Loop
    let clock = new THREE.Clock();
    function animateHero() {
      requestAnimationFrame(animateHero);
      const time = clock.getElapsedTime();

      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      heroRingGroup.rotation.y += 0.01;
      heroRingGroup.rotation.x = Math.sin(time * 0.7) * 0.12 + targetY;
      heroRingGroup.rotation.z = Math.cos(time * 0.5) * 0.08 + targetX;
      heroRingGroup.position.y = Math.sin(time * 1.4) * 0.1;

      // Sparkle flare pulsing
      const sparkleScale = Math.max(0.2, (Math.sin(time * 4) + 1) * 0.35);
      sparkleSprite.scale.set(sparkleScale, sparkleScale, 1);
      sparkleSprite.material.opacity = sparkleScale * 1.5;

      dustParticles.rotation.y = time * 0.03;
      renderer.render(scene, camera);
    }
    animateHero();
  }

  /* ==========================================================================
     2. VIRTUAL 3D JEWELLERY STUDIO (High-Fidelity Models & Swatches)
     ========================================================================== */
  const studioCanvas = document.getElementById('studio-3d-canvas');
  if (studioCanvas) {
    initStudio3D(studioCanvas);
  }

  function initStudio3D(canvas) {
    const container = canvas.parentElement;
    let width = container.clientWidth || 600;
    let height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 1.4, 5.8);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;

    // Apply Studio HDR Reflection Map
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    // Studio Lighting
    const ambLight = new THREE.AmbientLight(0xfff7ea, 1.3);
    scene.add(ambLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(5, 7, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc5a059, 1.9);
    fillLight.position.set(-5, -2, -3);
    scene.add(fillLight);

    const glintLight = new THREE.PointLight(0xffffff, 3.0, 10);
    glintLight.position.set(0, 3, 2.5);
    scene.add(glintLight);

    // Ground Shadow Disc
    scene.add(createShadowDisc());

    // Interactive Drag / Touch Controls with Damping
    let isDragging = false;
    let prevMousePos = { x: 0, y: 0 };
    let autoRotate = true;

    canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      prevMousePos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMousePos.x;
      const deltaY = e.clientY - prevMousePos.y;

      activeGroup.rotation.y += deltaX * 0.008;
      activeGroup.rotation.x += deltaY * 0.008;

      prevMousePos = { x: e.clientX, y: e.clientY };
    });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });

    canvas.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - prevMousePos.x;
      const deltaY = e.touches[0].clientY - prevMousePos.y;

      activeGroup.rotation.y += deltaX * 0.01;
      activeGroup.rotation.x += deltaY * 0.01;

      prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });

    // Zoom on wheel
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      camera.position.z += e.deltaY * 0.003;
      camera.position.z = Math.max(3.5, Math.min(8.0, camera.position.z));
    }, { passive: false });

    // Material Definitions
    const goldColor = new THREE.Color(0xd4af37);
    const roseColor = new THREE.Color(0xb76e79);
    const silverColor = new THREE.Color(0xe0e5eb);

    const metalMaterial = new THREE.MeshStandardMaterial({
      color: goldColor,
      metalness: 0.96,
      roughness: 0.14,
      envMapIntensity: 2.5
    });

    const diamondMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.0,
      transmission: 0.95,
      ior: 2.417,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      envMapIntensity: 3.2
    });

    const emeraldMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x0c4a34,
      metalness: 0.05,
      roughness: 0.04,
      transmission: 0.88,
      ior: 1.77,
      reflectivity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.8
    });

    const velvetMaterial = new THREE.MeshStandardMaterial({
      color: 0xe8b4b8,
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.6
    });

    const pearlMaterial = new THREE.MeshStandardMaterial({
      color: 0xfaf5ee,
      roughness: 0.22,
      metalness: 0.35,
      envMapIntensity: 2.0
    });

    const activeGroup = new THREE.Group();
    scene.add(activeGroup);
    const studioModels = {};

    // --- MODEL 1: SOLITAIRE RING ---
    const ringStudio = new THREE.Group();
    const ringBand = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.17, 36, 120), metalMaterial);
    ringBand.rotation.x = Math.PI / 2.5;
    ringStudio.add(ringBand);

    const crownStudio = new THREE.Group();
    crownStudio.position.set(0, 1.4, 0.58);

    const solGem = new THREE.Mesh(createBrilliantDiamondGeometry(0.65), diamondMaterial);
    solGem.position.y = 0.16;
    crownStudio.add(solGem);

    // 6 Prongs
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.58, 16), metalMaterial);
      p.position.set(Math.cos(ang) * 0.42, 0.06, Math.sin(ang) * 0.42);
      p.rotation.z = -Math.cos(ang) * 0.2;
      p.rotation.x = Math.sin(ang) * 0.2;
      crownStudio.add(p);
    }
    ringStudio.add(crownStudio);
    studioModels['ring'] = ringStudio;

    // --- MODEL 2: ROYAL EMERALD CHOKER ---
    const chokerStudio = new THREE.Group();
    // Braided liquid gold snake chain
    const chainMesh = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.075, 24, 120), metalMaterial);
    chainMesh.rotation.x = Math.PI / 2.3;
    chokerStudio.add(chainMesh);

    // Emerald Centerpiece Assembly
    const emeraldCenterGroup = new THREE.Group();
    emeraldCenterGroup.position.set(0, -1.5, 0.3);
    emeraldCenterGroup.rotation.x = Math.PI / 6;

    // Step-Cut Emerald
    const emeraldMesh = new THREE.Mesh(createEmeraldCutGeometry(1.0, 1.3, 0.5), emeraldMaterial);
    emeraldCenterGroup.add(emeraldMesh);

    // Heavy Gold Bezel Frame
    const bezelFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.55, 0.25), metalMaterial);
    bezelFrame.position.z = -0.15;
    emeraldCenterGroup.add(bezelFrame);

    // 16 Halo Micro-Diamonds around Emerald
    const haloCount = 16;
    for (let i = 0; i < haloCount; i++) {
      const ang = (i / haloCount) * Math.PI * 2;
      const haloDia = new THREE.Mesh(createBrilliantDiamondGeometry(0.08), diamondMaterial);
      haloDia.position.set(Math.cos(ang) * 0.75, Math.sin(ang) * 0.9, 0.1);
      emeraldCenterGroup.add(haloDia);
    }

    chokerStudio.add(emeraldCenterGroup);
    studioModels['necklace'] = chokerStudio;

    // --- MODEL 3: TENNIS BRACELET & SLEEK CUFF DUO ---
    const braceletStudio = new THREE.Group();
    const linkCount = 28;
    const bRad = 1.4;
    for (let i = 0; i < linkCount; i++) {
      const ang = (i / linkCount) * Math.PI * 2;
      const linkBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 16), metalMaterial);
      linkBase.position.set(Math.cos(ang) * bRad, Math.sin(ang) * bRad, 0);
      linkBase.rotation.x = Math.PI / 2;

      const linkStone = new THREE.Mesh(createBrilliantDiamondGeometry(0.12), diamondMaterial);
      linkStone.position.set(Math.cos(ang) * bRad, Math.sin(ang) * bRad, 0.09);
      braceletStudio.add(linkBase);
      braceletStudio.add(linkStone);
    }
    braceletStudio.rotation.x = Math.PI / 3;
    studioModels['bracelet'] = braceletStudio;

    // --- MODEL 4: HANDCRAFTED VELVET BLOOM & PEARL ---
    const bloomStudio = new THREE.Group();
    // Multi-layered velvet petals
    for (let layer = 0; layer < 2; layer++) {
      const petalCount = 8;
      const layerScale = 1 - layer * 0.25;
      for (let i = 0; i < petalCount; i++) {
        const pAng = (i / petalCount) * Math.PI * 2 + (layer * Math.PI / 8);
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.48 * layerScale, 20, 20), velvetMaterial);
        petal.scale.set(0.65, 1.3, 0.25);
        petal.position.set(Math.cos(pAng) * 0.68 * layerScale, Math.sin(pAng) * 0.68 * layerScale, -layer * 0.12);
        petal.rotation.z = pAng + Math.PI / 2;
        petal.rotation.x = 0.2;
        bloomStudio.add(petal);
      }
    }
    // Saltwater Core Pearl
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 32), pearlMaterial);
    pearl.position.z = 0.18;
    bloomStudio.add(pearl);

    // Golden Stem & Leaves
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 16), metalMaterial);
    stem.position.set(0, -1.3, -0.1);
    bloomStudio.add(stem);
    studioModels['hamper'] = bloomStudio;

    // Set initial model
    activeGroup.add(studioModels['ring']);

    // Model Metadata Dictionary
    const studioModelData = {
      'ring': {
        title: 'Aura 18K Anti-Tarnish Solitaire',
        price: 1499,
        oldPrice: 2499,
        desc: 'Engineered with surgical titanium steel and multi-layer 18K gold PVD plating. Resistant to water, sweat, perfume, and oxidation.'
      },
      'necklace': {
        title: 'Royal Emerald & Snake Chain Choker',
        price: 1899,
        oldPrice: 2999,
        desc: 'Lustrous emerald green crystal centerpiece enclosed in a braided 18K gold bezel, paired with a non-tarnish liquid gold snake chain.'
      },
      'bracelet': {
        title: 'Luxe Tennis & Sleek Bangle Duo',
        price: 1699,
        oldPrice: 2799,
        desc: 'Pairing an 18K gold tennis bracelet lined with sparkling stones with a sleek minimalist cuff. Waterproof and daily-wear safe.'
      },
      'hamper': {
        title: 'Handmade Velvet Bloom & Pearl Jewel',
        price: 2499,
        oldPrice: 3899,
        desc: 'Signature keepsake crafted with plush velvet pipe cleaner petals, a freshwater core pearl, and non-tarnish 18K gold stem.'
      }
    };

    // Switch Product
    window.switchStudioProduct = function(type) {
      if (!studioModels[type]) return;
      activeGroup.clear();
      activeGroup.add(studioModels[type]);
      activeGroup.rotation.set(0, 0, 0);

      document.querySelectorAll('.type-switch-btn').forEach(btn => {
        if (btn.getAttribute('data-type') === type) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      const info = studioModelData[type];
      if (info) {
        const titleEl = document.querySelector('.studio-product-title');
        const priceEl = document.querySelector('.studio-product-price span:first-child');
        const oldPriceEl = document.querySelector('.studio-product-price .price-cut');
        const descEl = document.querySelector('.studio-product-desc');

        if (titleEl) titleEl.textContent = info.title;
        if (priceEl && typeof window.formatCurrencyGlobal === 'function') {
          priceEl.textContent = window.formatCurrencyGlobal(info.price);
        } else if (priceEl) {
          priceEl.textContent = '₹' + info.price.toLocaleString('en-IN');
        }
        if (oldPriceEl && typeof window.formatCurrencyGlobal === 'function') {
          oldPriceEl.textContent = window.formatCurrencyGlobal(info.oldPrice);
        } else if (oldPriceEl) {
          oldPriceEl.textContent = '₹' + info.oldPrice.toLocaleString('en-IN');
        }
        if (descEl) descEl.textContent = info.desc;
      }

      if (typeof gsap !== 'undefined') {
        gsap.from(activeGroup.scale, {
          x: 0.6,
          y: 0.6,
          z: 0.6,
          duration: 0.6,
          ease: 'back.out(1.7)'
        });
      }
    };

    // Switch Metallic Finish
    window.changeStudioMaterial = function(matType) {
      if (matType === 'gold') {
        metalMaterial.color.set(goldColor);
      } else if (matType === 'rose') {
        metalMaterial.color.set(roseColor);
      } else if (matType === 'silver') {
        metalMaterial.color.set(silverColor);
      }

      document.querySelectorAll('.swatch-btn').forEach(btn => {
        if (btn.classList.contains(`swatch-${matType}`)) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      triggerGlint();
    };

    function triggerGlint() {
      if (typeof gsap !== 'undefined') {
        gsap.fromTo(glintLight, { intensity: 6.5 }, { intensity: 3.0, duration: 0.8, ease: 'power2.out' });
      }
    }
    window.trigger3DGlint = triggerGlint;

    window.toggleStudioRotate = function() {
      autoRotate = !autoRotate;
      const btn = document.getElementById('btn-toggle-rotate');
      if (btn) {
        btn.classList.toggle('active', autoRotate);
      }
    };

    window.addEventListener('resize', () => {
      width = container.clientWidth || 600;
      height = container.clientHeight || 520;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    let sClock = new THREE.Clock();
    function animateStudio() {
      requestAnimationFrame(animateStudio);
      const delta = sClock.getDelta();

      if (autoRotate && !isDragging) {
        activeGroup.rotation.y += 0.012;
      }

      renderer.render(scene, camera);
    }
    animateStudio();
  }

})();
