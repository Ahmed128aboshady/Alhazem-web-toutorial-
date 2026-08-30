/**
 * AlhazemTech 3D WebGL Engine — Three.js r128
 * Ultra-Clean 3D Gaming Mouse Showcase (No rings, elevated position)
 */

class Alhazem3DScene {
  constructor() {
    this.heroCanvas = document.getElementById("hero-3d-canvas");
    this.modalCanvas = document.getElementById("modal-3d-canvas");
    
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    
    this.initHeroModel();
    this.bindEvents();
    this.animate();
  }

  /* ──────────────── HERO 3D MOUSE ──────────────── */
  initHeroModel() {
    if (!this.heroCanvas) return;

    const width = this.heroCanvas.parentElement.clientWidth || 480;
    const height = this.heroCanvas.parentElement.clientHeight || 340;

    this.heroScene = new THREE.Scene();
    this.heroCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.heroCamera.position.set(0, 1.2, 7.2);

    this.heroRenderer = new THREE.WebGLRenderer({
      canvas: this.heroCanvas,
      alpha: true,
      antialias: true
    });
    this.heroRenderer.setSize(width, height);
    this.heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Studio Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    this.heroScene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight1.position.set(6, 12, 8);
    this.heroScene.add(dirLight1);

    const cyanLight = new THREE.PointLight(0x00f0ff, 3.5, 30);
    cyanLight.position.set(-6, 4, 6);
    this.heroScene.add(cyanLight);

    const blueLight = new THREE.PointLight(0x0038b8, 3.5, 30);
    blueLight.position.set(6, -2, 6);
    this.heroScene.add(blueLight);

    const orangeLight = new THREE.PointLight(0xfebd69, 2.5, 20);
    orangeLight.position.set(0, 4, 3);
    this.heroScene.add(orangeLight);

    // Main Model Group
    this.modelGroup = new THREE.Group();
    this.heroScene.add(this.modelGroup);

    this.build3DMouse();
  }

  build3DMouse() {
    while (this.modelGroup.children.length > 0) {
      this.modelGroup.remove(this.modelGroup.children[0]);
    }

    const mouseContainer = new THREE.Group();

    // 1. Mouse Main Body / Palm Rest (Curved Ergonomic Shell)
    const bodyGeo = new THREE.BoxGeometry(2.3, 1.15, 4.0, 16, 16, 16);
    const pos = bodyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      if (z > 0) {
        x *= 0.82;
        y *= 0.65;
      } else {
        x *= 1.06;
        y *= 0.96;
      }
      if (y > 0) {
        y += Math.cos(z * 0.7) * 0.45 - Math.abs(x) * 0.22;
      }
      pos.setXYZ(i, x, y, z);
    }
    bodyGeo.computeVertexNormals();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x071536,
      roughness: 0.2,
      metalness: 0.88,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    mouseContainer.add(bodyMesh);

    // 2. Left & Right Clicker Plates
    const clickerGeo = new THREE.BoxGeometry(1.02, 0.22, 1.75);
    const clickerMat = new THREE.MeshStandardMaterial({
      color: 0x0f2963,
      roughness: 0.25,
      metalness: 0.92
    });

    const leftClick = new THREE.Mesh(clickerGeo, clickerMat);
    leftClick.position.set(-0.53, 0.44, 1.05);
    leftClick.rotation.x = -0.12;
    mouseContainer.add(leftClick);

    const rightClick = new THREE.Mesh(clickerGeo, clickerMat);
    rightClick.position.set(0.53, 0.44, 1.05);
    rightClick.rotation.x = -0.12;
    mouseContainer.add(rightClick);

    // 3. RGB Neon Scroll Wheel
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 32);
    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.1,
      metalness: 0.95
    });
    this.scrollWheel = new THREE.Mesh(wheelGeo, wheelMat);
    this.scrollWheel.rotation.z = Math.PI / 2;
    this.scrollWheel.position.set(0, 0.52, 1.1);
    mouseContainer.add(this.scrollWheel);

    const wheelGlowGeo = new THREE.TorusGeometry(0.35, 0.035, 16, 32);
    const wheelGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const wheelGlow = new THREE.Mesh(wheelGlowGeo, wheelGlowMat);
    wheelGlow.rotation.y = Math.PI / 2;
    this.scrollWheel.add(wheelGlow);

    // 4. Ergonomic Side Thumb Rest (Alhazem Royal Blue Wing)
    const wingGeo = new THREE.BoxGeometry(0.5, 0.28, 2.1);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x0038b8,
      roughness: 0.2,
      metalness: 0.9
    });
    const thumbWing = new THREE.Mesh(wingGeo, wingMat);
    thumbWing.position.set(-1.26, -0.18, -0.2);
    thumbWing.rotation.y = 0.08;
    thumbWing.rotation.z = -0.15;
    mouseContainer.add(thumbWing);

    // Side Thumb Buttons
    const btnGeo = new THREE.BoxGeometry(0.12, 0.22, 0.55);
    const btnMat = new THREE.MeshStandardMaterial({ color: 0xfebd69, metalness: 0.92 });
    const sideBtn1 = new THREE.Mesh(btnGeo, btnMat);
    sideBtn1.position.set(-1.22, 0.14, 0.1);
    mouseContainer.add(sideBtn1);

    const sideBtn2 = new THREE.Mesh(btnGeo, btnMat);
    sideBtn2.position.set(-1.22, 0.14, -0.55);
    mouseContainer.add(sideBtn2);

    // 5. Alhazem Glowing Palm Crest / LED Strip
    const crestGeo = new THREE.PlaneGeometry(0.85, 0.3);
    const crestMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide
    });
    const crest = new THREE.Mesh(crestGeo, crestMat);
    crest.position.set(0, 0.65, -0.75);
    crest.rotation.x = -Math.PI / 3.2;
    mouseContainer.add(crest);

    // 6. Underbody Optical Laser Glow
    const sensorGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const sensorMat = new THREE.MeshBasicMaterial({ color: 0x0038b8 });
    const sensor = new THREE.Mesh(sensorGeo, sensorMat);
    sensor.position.set(0, -0.55, 0);
    mouseContainer.add(sensor);

    // Elevated position & dynamic orientation (No circles/rings)
    mouseContainer.position.set(0, 0.35, 0);
    mouseContainer.rotation.x = 0.5;
    mouseContainer.rotation.y = -0.45;

    this.modelGroup.add(mouseContainer);
    this.mouseContainer = mouseContainer;
  }

  /* ──────────────── 3D MODAL QUICK VIEWER ──────────────── */
  initModalViewer(product) {
    if (!this.modalCanvas) return;

    const width = this.modalCanvas.clientWidth || 320;
    const height = this.modalCanvas.clientHeight || 320;

    if (!this.modalRenderer) {
      this.modalScene = new THREE.Scene();
      this.modalCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      this.modalCamera.position.set(0, 1.8, 6.5);

      this.modalRenderer = new THREE.WebGLRenderer({
        canvas: this.modalCanvas,
        alpha: true,
        antialias: true
      });
      this.modalRenderer.setSize(width, height);
      this.modalRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      const amb = new THREE.AmbientLight(0xffffff, 1.4);
      this.modalScene.add(amb);

      const pt1 = new THREE.PointLight(0x00f0ff, 2.5, 30);
      pt1.position.set(5, 5, 5);
      this.modalScene.add(pt1);

      const pt2 = new THREE.PointLight(0x0038b8, 3.0, 30);
      pt2.position.set(-5, -5, 5);
      this.modalScene.add(pt2);

      // Hologram Pedestal
      const pedGeo = new THREE.CylinderGeometry(2.2, 2.4, 0.3, 32);
      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x091424,
        metalness: 0.9,
        roughness: 0.1,
        emissive: 0x0038b8,
        emissiveIntensity: 0.3
      });
      const pedestal = new THREE.Mesh(pedGeo, pedMat);
      pedestal.position.y = -1.6;
      this.modalScene.add(pedestal);

      this.modalProductGroup = new THREE.Group();
      this.modalScene.add(this.modalProductGroup);
    }

    while (this.modalProductGroup.children.length > 0) {
      this.modalProductGroup.remove(this.modalProductGroup.children[0]);
    }

    const loader = new THREE.TextureLoader();
    loader.load(product.img, (texture) => {
      const planeGeo = new THREE.PlaneGeometry(3.0, 3.0);
      const planeMat = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        roughness: 0.2,
        metalness: 0.1,
        side: THREE.DoubleSide
      });
      const plane = new THREE.Mesh(planeGeo, planeMat);
      plane.position.y = 0.2;
      this.modalProductGroup.add(plane);
    });
  }

  bindEvents() {
    window.addEventListener("mousemove", (e) => {
      this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener("resize", () => {
      if (this.heroRenderer && this.heroCamera && this.heroCanvas) {
        const w = this.heroCanvas.parentElement.clientWidth || 480;
        const h = this.heroCanvas.parentElement.clientHeight || 340;
        this.heroCamera.aspect = w / h;
        this.heroCamera.updateProjectionMatrix();
        this.heroRenderer.setSize(w, h);
      }
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    // Smooth Continuous Rotation + Mouse Interaction
    if (this.mouseContainer) {
      this.mouseContainer.rotation.y += 0.009;
      this.mouseContainer.rotation.x = 0.5 + this.mouse.y * 0.3;
      this.mouseContainer.rotation.z = this.mouse.x * 0.2;

      if (this.scrollWheel) {
        this.scrollWheel.rotation.x += 0.035;
      }
    }

    if (this.heroRenderer && this.heroScene && this.heroCamera) {
      this.heroRenderer.render(this.heroScene, this.heroCamera);
    }

    if (this.modalRenderer && this.modalScene && this.modalCamera) {
      if (this.modalProductGroup) {
        this.modalProductGroup.rotation.y += 0.012;
      }
      this.modalRenderer.render(this.modalScene, this.modalCamera);
    }
  }
}

window.Alhazem3D = Alhazem3DScene;
