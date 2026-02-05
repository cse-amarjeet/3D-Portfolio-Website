/**
 * =====================================================
 * GAME PORTFOLIO - IMMERSIVE 3D EXPERIENCE
 * Features: Mouse rotation, scroll movement, content panels
 * =====================================================
 */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

// =====================================================
// CONFIGURATION
// =====================================================
const CONFIG = {
  WORLD_LENGTH: 300,
  GROUND_WIDTH: 50,
  CAMERA_DISTANCE: 15,
  CAMERA_HEIGHT: 6,
  CAMERA_SMOOTH: 0.05,
  MOUSE_SENSITIVITY: 0.003,
  SCROLL_MULTIPLIER: 0.08,

  ZONES: {
    intro: { start: 0, end: -25, name: "THE BEGINNING", panel: null },
    about: { start: -25, end: -65, name: "ABOUT ME", panel: "panel-about" },
    experience: {
      start: -65,
      end: -115,
      name: "EXPERIENCE",
      panel: "panel-experience",
    },
    projects: {
      start: -115,
      end: -175,
      name: "PROJECTS",
      panel: "panel-projects",
    },
    skills: { start: -175, end: -225, name: "SKILLS", panel: "panel-skills" },
    education: {
      start: -225,
      end: -265,
      name: "EDUCATION",
      panel: "panel-education",
    },
    contact: {
      start: -265,
      end: -300,
      name: "CONTACT",
      panel: "panel-contact",
    },
  },
};

// =====================================================
// GAME CLASS - Main Controller
// =====================================================
class PortfolioGame {
  constructor() {
    // Core Three.js
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.composer = null;
    this.clock = new THREE.Clock();

    // Game objects
    this.character = null;
    this.world = null;

    // Camera control
    this.cameraAngleX = 0; // Horizontal rotation (around Y axis)
    this.cameraAngleY = 0.3; // Vertical rotation (looking down)
    this.targetCameraAngleX = 0;
    this.targetCameraAngleY = 0.3;
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    // Scroll control
    this.scrollY = 0;
    this.targetZ = 0;
    this.currentZ = 0;
    this.scrollSpeed = 0;
    this.lastScrollY = 0;
    this.isScrollEnabled = false;

    // State
    this.currentZone = "intro";
    this.introComplete = false;

    // Portfolio data from config
    this.portfolioData = null;

    this.init();
  }

  async init() {
    // Load portfolio data first
    await this.loadPortfolioData();

    // Generate content panels dynamically
    this.generateContentPanels();

    this.setupScene();
    this.setupPostProcessing();
    this.setupLighting();
    this.setupWorld();
    this.setupCharacter();
    this.setupControls();
    this.setupResize();

    // Start render loop
    this.animate();

    // Play intro sequence
    await this.delay(500);
    await this.playIntro();

    // Enable scroll
    this.isScrollEnabled = true;
    this.showUI();
  }

  // =========================================
  // LOAD PORTFOLIO DATA
  // =========================================
  async loadPortfolioData() {
    try {
      const response = await fetch("config.json");
      this.portfolioData = await response.json();
      console.log("Portfolio data loaded successfully");
    } catch (error) {
      console.error("Failed to load portfolio data:", error);
      // Fallback to default data if config fails to load
      this.portfolioData = this.getDefaultData();
    }
  }

  getDefaultData() {
    return {
      personal: {
        name: "Alex Chen",
        title: "Creative Developer",
        avatar: "AC",
        bio: ["Portfolio data loading..."],
        stats: [],
      },
      experience: [],
      projects: [],
      skills: [],
      education: [],
      certifications: [],
      contact: { greeting: "Contact", message: "", links: [] },
    };
  }

  // =========================================
  // GENERATE CONTENT PANELS
  // =========================================
  generateContentPanels() {
    const container = document.getElementById("content-panels");
    if (!container) return;

    // Clear existing panels
    container.innerHTML = "";

    // Generate About Panel
    container.appendChild(this.createAboutPanel());

    // Generate Experience Panel
    container.appendChild(this.createExperiencePanel());

    // Generate Projects Panel
    container.appendChild(this.createProjectsPanel());

    // Generate Skills Panel
    container.appendChild(this.createSkillsPanel());

    // Generate Education Panel
    container.appendChild(this.createEducationPanel());

    // Generate Contact Panel
    container.appendChild(this.createContactPanel());
  }

  createAboutPanel() {
    const panel = document.createElement("div");
    panel.className = "content-panel";
    panel.id = "panel-about";

    const data = this.portfolioData.personal;

    panel.innerHTML = `
      <div class="panel-glow"></div>
      <div class="panel-header">
        <div class="panel-icon">👤</div>
        <h2>ABOUT ME</h2>
        <div class="panel-line"></div>
      </div>
      <div class="panel-content">
        <div class="profile-section">
          <div class="avatar">${data.avatar}</div>
          <div class="profile-info">
            <h3>${data.name}</h3>
            <p class="title">${data.title}</p>
          </div>
        </div>
        <div class="bio">
          ${data.bio.map((p) => `<p>${p}</p>`).join("")}
        </div>
        <div class="stats-row">
          ${data.stats
            .map(
              (stat) => `
            <div class="stat">
              <span class="num">${stat.number}</span>
              <span class="label">${stat.label}</span>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;

    return panel;
  }

  createExperiencePanel() {
    const panel = document.createElement("div");
    panel.className = "content-panel";
    panel.id = "panel-experience";

    const experiences = this.portfolioData.experience;

    panel.innerHTML = `
      <div class="panel-glow"></div>
      <div class="panel-header">
        <div class="panel-icon">💼</div>
        <h2>EXPERIENCE</h2>
        <div class="panel-line"></div>
      </div>
      <div class="panel-content">
        <div class="timeline">
          ${experiences
            .map(
              (exp) => `
            <div class="timeline-item">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <span class="date">${exp.period}</span>
                <h3>${exp.title}</h3>
                <h4>${exp.company}</h4>
                <p>${exp.description}</p>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;

    return panel;
  }

  createProjectsPanel() {
    const panel = document.createElement("div");
    panel.className = "content-panel wide";
    panel.id = "panel-projects";

    const projects = this.portfolioData.projects;

    panel.innerHTML = `
      <div class="panel-glow"></div>
      <div class="panel-header">
        <div class="panel-icon">🚀</div>
        <h2>PROJECTS</h2>
        <div class="panel-line"></div>
      </div>
      <div class="panel-content">
        <div class="projects-grid">
          ${projects
            .map(
              (proj) => `
            <div class="project-card">
              <div class="card-bg" style="background: ${proj.gradient}"></div>
              <div class="card-content">
                <span class="emoji">${proj.emoji}</span>
                <h3>${proj.name}</h3>
                <p>${proj.description}</p>
                <div class="tags">
                  ${proj.tags.map((tag) => `<span>${tag}</span>`).join("")}
                </div>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;

    return panel;
  }

  createSkillsPanel() {
    const panel = document.createElement("div");
    panel.className = "content-panel";
    panel.id = "panel-skills";

    const skillGroups = this.portfolioData.skills;

    panel.innerHTML = `
      <div class="panel-glow"></div>
      <div class="panel-header">
        <div class="panel-icon">⚡</div>
        <h2>SKILLS</h2>
        <div class="panel-line"></div>
      </div>
      <div class="panel-content">
        ${skillGroups
          .map(
            (group) => `
          <div class="skills-group">
            <h4>${group.category}</h4>
            ${group.items
              .map(
                (skill) => `
              <div class="skill-bar">
                <span>${skill.name}</span>
                <div class="bar">
                  <div class="fill" data-width="${skill.level}"></div>
                </div>
                <span class="pct">${skill.level}%</span>
              </div>
            `,
              )
              .join("")}
          </div>
        `,
          )
          .join("")}
      </div>
    `;

    return panel;
  }

  createEducationPanel() {
    const panel = document.createElement("div");
    panel.className = "content-panel";
    panel.id = "panel-education";

    const education = this.portfolioData.education;
    const certifications = this.portfolioData.certifications;

    panel.innerHTML = `
      <div class="panel-glow"></div>
      <div class="panel-header">
        <div class="panel-icon">🎓</div>
        <h2>EDUCATION</h2>
        <div class="panel-line"></div>
      </div>
      <div class="panel-content">
        ${education
          .map(
            (edu) => `
          <div class="edu-card">
            <div class="edu-icon">${edu.icon}</div>
            <div class="edu-info">
              <h3>${edu.degree}</h3>
              <h4>${edu.institution}</h4>
              <span class="year">${edu.period}</span>
              <p>${edu.description}</p>
            </div>
          </div>
        `,
          )
          .join("")}
        <div class="certifications">
          <h4>Certifications</h4>
          <div class="cert-list">
            ${certifications.map((cert) => `<span class="cert">${cert}</span>`).join("")}
          </div>
        </div>
      </div>
    `;

    return panel;
  }

  createContactPanel() {
    const panel = document.createElement("div");
    panel.className = "content-panel";
    panel.id = "panel-contact";

    const contact = this.portfolioData.contact;

    panel.innerHTML = `
      <div class="panel-glow"></div>
      <div class="panel-header">
        <div class="panel-icon">📬</div>
        <h2>GET IN TOUCH</h2>
        <div class="panel-line"></div>
      </div>
      <div class="panel-content">
        <div class="contact-intro">
          <h3>${contact.greeting}</h3>
          <p>${contact.message}</p>
        </div>
        <div class="contact-links">
          ${contact.links
            .map(
              (link) => `
            <a href="${link.url}" class="contact-link" target="_blank" rel="noopener">
              <span class="link-icon">${link.icon}</span>
              <span class="link-text">${link.text}</span>
            </a>
          `,
            )
            .join("")}
        </div>
      </div>
    `;

    return panel;
  }

  // =========================================
  // SCENE SETUP
  // =========================================
  setupScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x1a1a2e, 0.008);

    // Anime Sky Gradient
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#0f0c29"); // Top: dark blue/purple
    gradient.addColorStop(0.5, "#302b63"); // Mid: purple
    gradient.addColorStop(1, "#24243e"); // Bottom: lighter
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);

    this.scene.background = new THREE.CanvasTexture(canvas);

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      500,
    );
    this.camera.position.set(0, 20, 30);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    document
      .getElementById("canvas-container")
      .appendChild(this.renderer.domElement);
  }

  setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.5,
      0.4,
      0.85,
    );
    bloomPass.threshold = 0.2;
    bloomPass.strength = 1.2; // High intensity for neon look
    bloomPass.radius = 0.5;
    this.composer.addPass(bloomPass);
  }

  setupLighting() {
    // Ambient - brighter for anime style/flat look
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambient);

    // Main sun light - Directional for clear shadows
    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(50, 100, 50);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 300;
    sun.shadow.camera.left = -60;
    sun.shadow.camera.right = 60;
    sun.shadow.camera.top = 60;
    sun.shadow.camera.bottom = -60;
    // Weaken shadow darkness for anime look
    sun.shadow.bias = -0.0001;
    this.scene.add(sun);

    // Hemisphere for sky/ground tint
    const hemi = new THREE.HemisphereLight(0x87ceeb, 0x362d1f, 0.6);
    this.scene.add(hemi);

    // Accent lights
    const cyan = new THREE.PointLight(0x00ffff, 0.5, 50);
    cyan.position.set(-10, 10, -50);
    this.scene.add(cyan);

    const magenta = new THREE.PointLight(0xff00ff, 0.5, 50);
    magenta.position.set(10, 10, -150);
    this.scene.add(magenta);
  }

  // =========================================
  // WORLD BUILDING
  // =========================================
  setupWorld() {
    this.world = {
      objects: [],
      particles: null,
    };

    this.createGround();
    this.createStars();
    this.createZoneEnvironments();
    this.createParticles();
  }

  createGround() {
    // Main path
    const pathGeo = new THREE.PlaneGeometry(
      CONFIG.GROUND_WIDTH,
      CONFIG.WORLD_LENGTH,
      20,
      100,
    );

    // Deform path to follow curve
    const pos = pathGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      // Map local Y to World Z (after rotation and translation)
      // y goes from 150 to -150. z goes from -300 to 0.
      const z = -y - CONFIG.WORLD_LENGTH / 2;
      const xOffset = this.getPathX(z);
      pos.setX(i, pos.getX(i) + xOffset);
    }
    pathGeo.computeVertexNormals();

    const pathMat = this.createAnimeMaterial(0x1a1a2e);
    pathMat.side = THREE.DoubleSide;

    const path = new THREE.Mesh(pathGeo, pathMat);
    path.rotation.x = -Math.PI / 2;
    path.position.z = -CONFIG.WORLD_LENGTH / 2;
    path.receiveShadow = true;
    this.scene.add(path);

    // Landing platform
    const platformGeo = new THREE.CylinderGeometry(6, 6, 0.3, 32);
    const platformMat = this.createAnimeMaterial(0x2d3436);
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.set(0, 0.15, 0);
    platform.receiveShadow = true;
    this.scene.add(platform);

    // Platform glow ring
    const ringGeo = new THREE.TorusGeometry(6.5, 0.15, 8, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
    this.platformRing = new THREE.Mesh(ringGeo, ringMat);
    this.platformRing.rotation.x = -Math.PI / 2;
    this.platformRing.position.y = 0.35;
    this.scene.add(this.platformRing);
  }

  createStars() {
    const starGeo = new THREE.BufferGeometry();
    const starCount = 2000;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 400;
      positions[i + 1] = Math.random() * 150 + 20;
      positions[i + 2] = (Math.random() - 0.5) * 400 - 100;
    }

    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.5,
      transparent: true,
      opacity: 0.8,
    });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);
  }

  createZoneEnvironments() {
    // About Zone - Nature/grass theme
    this.createAboutZone();

    // Experience Zone - City theme
    this.createExperienceZone();

    // Projects Zone - Tech/sci-fi theme
    this.createProjectsZone();

    // Skills Zone - Floating orbs
    this.createSkillsZone();

    // Education Zone - Academic monuments
    this.createEducationZone();

    // Contact Zone - Portal/ending
    this.createContactZone();
  }

  createAboutZone() {
    const z = -45;

    // Floating green orbs
    for (let i = 0; i < 25; i++) {
      const orbZ = z + (Math.random() - 0.5) * 35;
      const orbGeo = new THREE.SphereGeometry(0.3 + Math.random() * 0.4, 8, 8);
      const orbMat = new THREE.MeshBasicMaterial({
        color: 0x00ff88,
        transparent: true,
        opacity: 0.3 + Math.random() * 0.3,
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.set(
        (Math.random() - 0.5) * 35 + this.getPathX(orbZ),
        1 + Math.random() * 5,
        orbZ,
      );
      orb.userData.floatOffset = Math.random() * Math.PI * 2;
      orb.userData.floatSpeed = 0.5 + Math.random() * 0.5;
      this.world.objects.push(orb);
      this.scene.add(orb);
    }

    // Trees
    for (let i = 0; i < 12; i++) {
      const treeZ = z + (Math.random() - 0.5) * 30;
      const tree = this.createTree();
      tree.position.set(
        (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 8) +
          this.getPathX(treeZ),
        0,
        treeZ,
      );
      tree.scale.setScalar(0.8 + Math.random() * 0.4);
      this.scene.add(tree);
    }
  }

  createTree() {
    const group = new THREE.Group();

    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.3, 2.5, 8);
    const trunkMat = this.createAnimeMaterial(0x4a3728);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.25;
    trunk.castShadow = true;
    this.addOutline(trunk);
    group.add(trunk);

    const foliageGeo = new THREE.ConeGeometry(1.8, 4, 8);
    const foliageMat = this.createAnimeMaterial(0x228b22);
    const foliage = new THREE.Mesh(foliageGeo, foliageMat);
    foliage.position.y = 4.5;
    foliage.castShadow = true;
    this.addOutline(foliage);
    group.add(foliage);

    return group;
  }

  createExperienceZone() {
    const z = -90;

    // City buildings
    for (let i = 0; i < 20; i++) {
      const bZ = z + (Math.random() - 0.5) * 45;
      const height = 5 + Math.random() * 25;
      const width = 2 + Math.random() * 5;

      const buildingGeo = new THREE.BoxGeometry(width, height, width);
      // Lighter grey/blue for visibility against dark bg
      const buildingMat = this.createAnimeMaterial(0x7f8c8d);
      const building = new THREE.Mesh(buildingGeo, buildingMat);

      // Move buildings closer to path but respect random variation
      // Randomly pick left or right side (-1 or 1), then offset by 8-15 units
      const side = Math.random() > 0.5 ? 1 : -1;
      const distance = 8 + Math.random() * 8;

      building.position.set(
        side * distance + this.getPathX(bZ),
        height / 2,
        bZ,
      );
      building.scale.set(1.5, 1.5, 1.5); // Scale up buildings

      building.castShadow = true;
      building.receiveShadow = true;
      this.addOutline(building, 0.03);
      this.scene.add(building);

      // Window glow
      const windowGeo = new THREE.BoxGeometry(
        width * 0.9,
        height * 0.9,
        width * 0.01,
      );
      const windowMat = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.15,
      });
      const windows = new THREE.Mesh(windowGeo, windowMat);
      windows.position.copy(building.position);
      windows.position.z += width / 2;
      this.scene.add(windows);
    }
  }

  createProjectsZone() {
    const z = -145;

    // Holographic floor
    const holoGeo = new THREE.PlaneGeometry(35, 55);
    const holoMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.08,
    });
    const holo = new THREE.Mesh(holoGeo, holoMat);
    holo.rotation.x = -Math.PI / 2;
    holo.position.set(this.getPathX(z), 0.05, z);
    this.scene.add(holo);

    // Tech pillars
    for (let i = 0; i < 6; i++) {
      const pZ = z - 25 + Math.floor(i / 2) * 25;
      const pillarGeo = new THREE.CylinderGeometry(0.5, 0.5, 10, 8);
      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.3,
        roughness: 0.2,
        metalness: 0.8,
      });
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(
        (i % 2 === 0 ? -1 : 1) * 15 + this.getPathX(pZ),
        5,
        pZ,
      );
      this.scene.add(pillar);

      // Pillar rings
      for (let j = 0; j < 3; j++) {
        const ringGeo = new THREE.TorusGeometry(0.7, 0.05, 8, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.copy(pillar.position);
        ring.position.y = 2 + j * 3;
        ring.rotation.x = Math.PI / 2;
        this.scene.add(ring);
      }
    }
  }

  createSkillsZone() {
    const z = -200;

    // Central core
    const coreGeo = new THREE.IcosahedronGeometry(2.5, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xff00ff,
      wireframe: true,
    });
    this.skillCore = new THREE.Mesh(coreGeo, coreMat);
    this.skillCore.position.set(this.getPathX(z), 5, z);
    this.scene.add(this.skillCore);

    // Orbiting skill orbs
    const colors = [
      0xff6b6b, 0x4ecdc4, 0x45b7d1, 0xf7dc6f, 0xbb8fce, 0x85c1e9, 0x82e0aa,
      0xf8b500, 0xe74c3c, 0x9b59b6,
    ];

    this.skillOrbs = [];
    for (let i = 0; i < 10; i++) {
      const orbGeo = new THREE.IcosahedronGeometry(0.6, 0);
      const orbMat = new THREE.MeshStandardMaterial({
        color: colors[i],
        roughness: 0.3,
        metalness: 0.5,
        emissive: colors[i],
        emissiveIntensity: 0.3,
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.userData = {
        angle: (i / 10) * Math.PI * 2,
        radius: 6 + (i % 3) * 2,
        speed: 0.3 + Math.random() * 0.2,
        centerZ: z,
      };
      this.skillOrbs.push(orb);
      this.scene.add(orb);
    }
  }

  createEducationZone() {
    const z = -245;

    // Monument
    const monumentGeo = new THREE.CylinderGeometry(0.5, 3.5, 18, 6);
    const monumentMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      roughness: 0.3,
      metalness: 0.7,
    });
    const monument = new THREE.Mesh(monumentGeo, monumentMat);
    monument.position.set(this.getPathX(z), 9, z);
    monument.castShadow = true;
    this.scene.add(monument);

    // Columns
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const columnGeo = new THREE.CylinderGeometry(0.5, 0.6, 10, 12);
      const columnMat = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        roughness: 0.4,
        metalness: 0.6,
      });
      const column = new THREE.Mesh(columnGeo, columnMat);
      column.position.set(
        this.getPathX(z) + Math.sin(angle) * 12,
        5,
        z + Math.cos(angle) * 8,
      );
      column.castShadow = true;
      this.scene.add(column);
    }
  }

  createContactZone() {
    const z = -282;

    // Portal ring
    const portalGeo = new THREE.TorusGeometry(6, 0.4, 16, 64);
    const portalMat = new THREE.MeshBasicMaterial({
      color: 0x6495ed,
      transparent: true,
      opacity: 0.7,
    });
    this.portal = new THREE.Mesh(portalGeo, portalMat);
    this.portal.position.set(this.getPathX(z), 6, z);
    this.scene.add(this.portal);

    // Portal particles
    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 100;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const pZ = z + (Math.random() - 0.5) * 15;
      positions[i] = (Math.random() - 0.5) * 20 + this.getPathX(pZ);
      positions[i + 1] = Math.random() * 12 + 2;
      positions[i + 2] = pZ;
    }

    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    const particleMat = new THREE.PointsMaterial({
      color: 0x6495ed,
      size: 0.2,
      transparent: true,
      opacity: 0.6,
    });
    this.scene.add(new THREE.Points(particleGeo, particleMat));
  }

  createParticles() {
    // Ambient Dust
    const geo = new THREE.BufferGeometry();
    const count = 1000;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 100;
      positions[i + 1] = Math.random() * 40;
      positions[i + 2] = -Math.random() * CONFIG.WORLD_LENGTH;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.1,
      transparent: true,
      opacity: 0.3,
    });
    this.world.particles = new THREE.Points(geo, mat);
    this.scene.add(this.world.particles);

    // Digital Rain / Streamers
    const streamGeo = new THREE.BufferGeometry();
    const streamCount = 600;
    const streamPos = new Float32Array(streamCount * 3);
    const streamSpeeds = [];

    for (let i = 0; i < streamCount; i++) {
      streamPos[i * 3] = (Math.random() - 0.5) * 120;
      streamPos[i * 3 + 1] = Math.random() * 80;
      streamPos[i * 3 + 2] = -Math.random() * CONFIG.WORLD_LENGTH;
      streamSpeeds.push(0.2 + Math.random() * 0.8);
    }

    streamGeo.setAttribute("position", new THREE.BufferAttribute(streamPos, 3));

    const streamMat = new THREE.PointsMaterial({
      color: 0x00ffff,
      size: 0.4,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
    });

    this.world.streams = new THREE.Points(streamGeo, streamMat);
    this.world.streams.userData = { speeds: streamSpeeds };
    this.scene.add(this.world.streams);
  }

  // =========================================
  // CHARACTER
  // =========================================
  setupCharacter() {
    this.character = new THREE.Group();
    // Scale up the character to be more visible
    this.character.scale.set(1.5, 1.5, 1.5);

    // Body - Bright Orange Suit for Visibility
    const bodyGeo = new THREE.CapsuleGeometry(0.5, 1.2, 8, 16);
    const bodyMat = this.createAnimeMaterial(0xff7675); // Bright Coral/Orange
    this.charBody = new THREE.Mesh(bodyGeo, bodyMat);
    this.charBody.position.y = 1.5;
    this.charBody.castShadow = true;
    this.addOutline(this.charBody);
    this.character.add(this.charBody);

    // Head
    const headGeo = new THREE.SphereGeometry(0.4, 16, 16);
    const headMat = this.createAnimeMaterial(0xffdcb6); // Lighter Skin tone
    this.charHead = new THREE.Mesh(headGeo, headMat);
    this.charHead.position.y = 2.5;
    this.charHead.castShadow = true;
    this.addOutline(this.charHead);
    this.character.add(this.charHead);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.15, 2.55, 0.35);
    this.character.add(leftEye);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.15, 2.55, 0.35);
    this.character.add(rightEye);

    // Arms - Matching Suit
    const armGeo = new THREE.CapsuleGeometry(0.15, 0.7, 4, 8);
    const armMat = this.createAnimeMaterial(0xff7675);
    this.leftArm = new THREE.Mesh(armGeo, armMat);
    this.leftArm.position.set(-0.7, 1.6, 0);
    this.leftArm.rotation.z = 0.2;
    this.leftArm.castShadow = true;
    this.addOutline(this.leftArm);
    this.character.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeo, armMat);
    this.rightArm.position.set(0.7, 1.6, 0);
    this.rightArm.rotation.z = -0.2;
    this.rightArm.castShadow = true;
    this.addOutline(this.rightArm);
    this.character.add(this.rightArm);

    // Legs - Darker pants for contrast
    const legGeo = new THREE.CapsuleGeometry(0.18, 0.6, 4, 8);
    const legMat = this.createAnimeMaterial(0x2d3436);
    this.leftLeg = new THREE.Mesh(legGeo, legMat);
    this.leftLeg.position.set(-0.25, 0.5, 0);
    this.leftLeg.castShadow = true;
    this.addOutline(this.leftLeg);
    this.character.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeo, legMat);
    this.rightLeg.position.set(0.25, 0.5, 0);
    this.rightLeg.castShadow = true;
    this.addOutline(this.rightLeg);
    this.character.add(this.rightLeg);

    // Backpack - Bright Yellow for Pop
    const backpackGeo = new THREE.BoxGeometry(0.6, 0.8, 0.3);
    const backpackMat = this.createAnimeMaterial(0xfdcb6e); // Bright Yellow
    const backpack = new THREE.Mesh(backpackGeo, backpackMat);
    backpack.position.set(0, 1.5, -0.4);
    backpack.castShadow = true;
    this.addOutline(backpack);
    this.character.add(backpack);

    // Start off-screen
    this.character.position.set(0, 50, 0);
    this.scene.add(this.character);

    this.walkCycle = 0;
  }

  updateCharacter(delta, isMoving, speed) {
    if (isMoving && Math.abs(speed) > 0.001) {
      this.walkCycle += delta * Math.abs(speed) * 15;

      const legSwing = Math.sin(this.walkCycle) * 0.5;
      const armSwing = Math.sin(this.walkCycle) * 0.4;
      const bodyBob = Math.abs(Math.sin(this.walkCycle * 2)) * 0.05;

      this.leftLeg.rotation.x = legSwing;
      this.rightLeg.rotation.x = -legSwing;
      this.leftArm.rotation.x = -armSwing;
      this.rightArm.rotation.x = armSwing;
      this.charBody.position.y = 1.5 + bodyBob;
      this.charHead.position.y = 2.5 + bodyBob;
      this.charBody.rotation.x = 0.1;
    } else {
      // Idle animation
      const breath = Math.sin(Date.now() * 0.002) * 0.02;
      this.charBody.position.y = 1.5 + breath;
      this.charHead.position.y = 2.5 + breath;

      // Reset limbs
      this.leftLeg.rotation.x *= 0.9;
      this.rightLeg.rotation.x *= 0.9;
      this.leftArm.rotation.x *= 0.9;
      this.rightArm.rotation.x *= 0.9;
      this.charBody.rotation.x *= 0.9;
    }
  }

  waveAnimation() {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const duration = 2000;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = elapsed / duration;

        if (progress < 1) {
          const wave = Math.sin(progress * Math.PI * 4) * 0.5;
          this.rightArm.rotation.z = -0.2 - 1.5 + wave;
          this.rightArm.rotation.x = -0.5;
          requestAnimationFrame(animate);
        } else {
          this.rightArm.rotation.z = -0.2;
          this.rightArm.rotation.x = 0;
          resolve();
        }
      };
      animate();
    });
  }

  // =========================================
  // CONTROLS
  // =========================================
  setupControls() {
    const canvas = this.renderer.domElement;

    // Mouse drag for camera rotation
    canvas.addEventListener("mousedown", (e) => {
      this.isDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    window.addEventListener("mouseup", () => {
      this.isDragging = false;
    });

    window.addEventListener("mousemove", (e) => {
      if (!this.isDragging || !this.introComplete) return;

      const deltaX = e.clientX - this.lastMouseX;
      const deltaY = e.clientY - this.lastMouseY;

      this.targetCameraAngleX += deltaX * CONFIG.MOUSE_SENSITIVITY;
      this.targetCameraAngleY += deltaY * CONFIG.MOUSE_SENSITIVITY;

      // Clamp vertical angle
      this.targetCameraAngleY = Math.max(
        -0.5,
        Math.min(1.2, this.targetCameraAngleY),
      );

      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    // Touch support
    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.lastMouseX = e.touches[0].clientX;
        this.lastMouseY = e.touches[0].clientY;
      }
    });

    canvas.addEventListener("touchend", () => {
      this.isDragging = false;
    });

    canvas.addEventListener("touchmove", (e) => {
      if (!this.isDragging || !this.introComplete || e.touches.length !== 1)
        return;

      const deltaX = e.touches[0].clientX - this.lastMouseX;
      const deltaY = e.touches[0].clientY - this.lastMouseY;

      this.targetCameraAngleX += deltaX * CONFIG.MOUSE_SENSITIVITY;
      this.targetCameraAngleY += deltaY * CONFIG.MOUSE_SENSITIVITY;
      this.targetCameraAngleY = Math.max(
        -0.5,
        Math.min(1.2, this.targetCameraAngleY),
      );

      this.lastMouseX = e.touches[0].clientX;
      this.lastMouseY = e.touches[0].clientY;
    });

    // Scroll for movement
    const maxScroll =
      document.getElementById("scroll-container").offsetHeight -
      window.innerHeight;

    window.addEventListener("scroll", () => {
      if (!this.isScrollEnabled) return;

      this.scrollY = window.scrollY;
      this.scrollSpeed =
        (this.scrollY - this.lastScrollY) * CONFIG.SCROLL_MULTIPLIER;
      this.lastScrollY = this.scrollY;

      const progress = this.scrollY / maxScroll;
      this.targetZ = -progress * (CONFIG.WORLD_LENGTH - 20);

      // Update progress bar
      document.querySelector(".progress-fill").style.width =
        `${progress * 100}%`;

      // Hide scroll hint after first scroll
      if (this.scrollY > 50) {
        document.getElementById("controls-hint").classList.add("faded");
      }
    });
  }

  setupResize() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      if (this.composer) {
        this.composer.setSize(window.innerWidth, window.innerHeight);
      }
    });
  }

  // =========================================
  // CAMERA
  // =========================================
  updateCamera() {
    if (!this.introComplete) return;

    // Smooth camera angle interpolation
    this.cameraAngleX += (this.targetCameraAngleX - this.cameraAngleX) * 0.08;
    this.cameraAngleY += (this.targetCameraAngleY - this.cameraAngleY) * 0.08;

    // Calculate camera position around character
    const charPos = this.character.position;
    const distance = CONFIG.CAMERA_DISTANCE;
    const height = CONFIG.CAMERA_HEIGHT + Math.sin(this.cameraAngleY) * 8;

    const camX =
      charPos.x +
      Math.sin(this.cameraAngleX) * distance * Math.cos(this.cameraAngleY);
    const camY = charPos.y + height;
    const camZ =
      charPos.z +
      Math.cos(this.cameraAngleX) * distance * Math.cos(this.cameraAngleY);

    // Smooth camera position
    this.camera.position.x +=
      (camX - this.camera.position.x) * CONFIG.CAMERA_SMOOTH;
    this.camera.position.y +=
      (camY - this.camera.position.y) * CONFIG.CAMERA_SMOOTH;
    this.camera.position.z +=
      (camZ - this.camera.position.z) * CONFIG.CAMERA_SMOOTH;

    // Look at character
    this.camera.lookAt(charPos.x, charPos.y + 2, charPos.z);
  }

  // =========================================
  // ZONES & CONTENT
  // =========================================
  updateZone() {
    const z = this.currentZ;
    let newZone = "intro";

    for (const [zoneName, zone] of Object.entries(CONFIG.ZONES)) {
      if (z <= zone.start && z > zone.end) {
        newZone = zoneName;
        break;
      }
    }

    if (newZone !== this.currentZone) {
      this.currentZone = newZone;
      this.onZoneChange(newZone);
    }
  }

  onZoneChange(zone) {
    const zoneConfig = CONFIG.ZONES[zone];

    // Update zone indicator
    document.querySelector(".zone-name").textContent = zoneConfig.name;

    // Update progress dots
    document.querySelectorAll(".zone-dot").forEach((dot) => {
      dot.classList.remove("active");
      if (dot.dataset.zone === zone) {
        dot.classList.add("active");
      }
    });

    // Show/hide content panels
    document.querySelectorAll(".content-panel").forEach((panel) => {
      panel.classList.remove("visible");
    });

    if (zoneConfig.panel) {
      const panel = document.getElementById(zoneConfig.panel);
      if (panel) {
        setTimeout(() => {
          panel.classList.add("visible");
          this.animateSkillBars(panel);
        }, 300);
      }
    }
  }

  animateSkillBars(panel) {
    const bars = panel.querySelectorAll(".skill-bar .fill");
    bars.forEach((bar, i) => {
      const width = bar.dataset.width || 0;
      setTimeout(() => {
        bar.style.width = `${width}%`;
      }, i * 100);
    });
  }

  // =========================================
  // INTRO SEQUENCE
  // =========================================
  async playIntro() {
    // Hide loading
    await this.delay(500);
    document.getElementById("loading-screen").classList.add("hidden");

    await this.delay(1000);

    // Open clouds
    document.querySelector(".cloud-left").classList.add("open");
    document.querySelector(".cloud-right").classList.add("open");

    await this.delay(1500);

    // Character descent
    await this.characterDescent();

    // Dust effect
    this.createDustEffect();

    await this.delay(500);

    // Show speech bubble
    const bubble = document.getElementById("speech-bubble");
    bubble.classList.add("visible");

    // Wave
    await this.waveAnimation();

    await this.delay(1000);
    bubble.classList.remove("visible");

    await this.delay(500);

    // Camera transition
    await this.transitionCamera();

    this.introComplete = true;
  }

  characterDescent() {
    return new Promise((resolve) => {
      const startY = 50;
      const endY = 0;
      const duration = 2000;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = this.easeOutBounce(progress);

        this.character.position.y = startY + (endY - startY) * eased;

        // Superhero spin on descent
        this.character.rotation.y = (1 - progress) * Math.PI * 4;

        // Camera follows descent
        const camY = 10 + (1 - progress) * 15;
        this.camera.position.set(0, camY, 25);
        this.camera.lookAt(0, this.character.position.y + 2, 0);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      animate();
    });
  }

  transitionCamera() {
    return new Promise((resolve) => {
      const startPos = this.camera.position.clone();
      const endPos = new THREE.Vector3(
        CONFIG.CAMERA_DISTANCE * Math.sin(0),
        CONFIG.CAMERA_HEIGHT,
        CONFIG.CAMERA_DISTANCE * Math.cos(0),
      );
      const duration = 2000;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = this.easeInOutCubic(progress);

        this.camera.position.lerpVectors(startPos, endPos, eased);
        this.camera.lookAt(0, 2, 0);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      animate();
    });
  }

  createDustEffect() {
    const geo = new THREE.BufferGeometry();
    const count = 50;
    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 3;
      positions[i + 1] = Math.random() * 0.5;
      positions[i + 2] = (Math.random() - 0.5) * 3;
      velocities.push({
        x: (Math.random() - 0.5) * 0.3,
        y: Math.random() * 0.2,
        z: (Math.random() - 0.5) * 0.3,
      });
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x8b7355,
      size: 0.3,
      transparent: true,
      opacity: 0.8,
    });

    const dust = new THREE.Points(geo, mat);
    dust.userData = { velocities, life: 1 };
    this.scene.add(dust);

    const animateDust = () => {
      dust.userData.life -= 0.02;

      if (dust.userData.life <= 0) {
        this.scene.remove(dust);
        geo.dispose();
        mat.dispose();
        return;
      }

      const pos = dust.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        const vi = i / 3;
        pos[i] += velocities[vi].x;
        pos[i + 1] += velocities[vi].y;
        pos[i + 2] += velocities[vi].z;
        velocities[vi].y -= 0.01;
      }

      dust.geometry.attributes.position.needsUpdate = true;
      mat.opacity = dust.userData.life;

      requestAnimationFrame(animateDust);
    };
    animateDust();
  }

  showUI() {
    document.getElementById("controls-hint").classList.add("visible");
    document.getElementById("zone-indicator").classList.add("visible");
    document.getElementById("progress-bar").classList.add("visible");
  }

  // =========================================
  // ANIMATION LOOP
  // =========================================
  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // Update scroll movement
    if (this.isScrollEnabled) {
      this.currentZ += (this.targetZ - this.currentZ) * 0.08;

      const pathX = this.getPathX(this.currentZ);
      this.character.position.x = pathX;
      this.character.position.z = this.currentZ;

      // Rotate character to face travel direction (backwards view)
      const lookAhead = 0.5;
      const nextX = this.getPathX(this.currentZ - lookAhead);
      const angle = Math.atan2(nextX - pathX, -lookAhead);

      // Face camera (standard) + curve rotation
      // Standard: facing Z. We move -Z.
      // If we want to look at the back (adventure style):
      this.character.rotation.y = Math.PI + angle;

      this.scrollSpeed *= 0.95;

      this.updateZone();
    }

    // Update character animation
    const isMoving = Math.abs(this.scrollSpeed) > 0.01;
    this.updateCharacter(delta, isMoving, this.scrollSpeed);

    // Update camera
    this.updateCamera();

    // World animations
    this.animateWorld(elapsed);

    // Render
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  animateWorld(elapsed) {
    // Platform ring rotation
    if (this.platformRing) {
      this.platformRing.rotation.z += 0.005;
    }

    // Stars slow rotation
    if (this.stars) {
      this.stars.rotation.y += 0.0001;
    }

    // Floating objects
    this.world.objects.forEach((obj) => {
      if (obj.userData.floatOffset !== undefined) {
        obj.position.y +=
          Math.sin(
            elapsed * obj.userData.floatSpeed + obj.userData.floatOffset,
          ) * 0.01;
      }
    });

    // Skill orbs orbit
    if (this.skillOrbs) {
      this.skillOrbs.forEach((orb) => {
        orb.userData.angle += orb.userData.speed * 0.02;
        orb.position.x =
          this.getPathX(orb.userData.centerZ) +
          Math.cos(orb.userData.angle) * orb.userData.radius;
        orb.position.z =
          orb.userData.centerZ +
          Math.sin(orb.userData.angle) * orb.userData.radius * 0.3;
        orb.position.y = 5 + Math.sin(elapsed * 2 + orb.userData.angle) * 0.5;
        orb.rotation.y += 0.02;
      });
    }

    // Skill core rotation
    if (this.skillCore) {
      this.skillCore.rotation.x += 0.01;
      this.skillCore.rotation.y += 0.015;
    }

    // Portal rotation
    if (this.portal) {
      this.portal.rotation.z += 0.01;
    }

    // Animate streams
    if (this.world.streams) {
      const positions = this.world.streams.geometry.attributes.position.array;
      const speeds = this.world.streams.userData.speeds;

      for (let i = 0; i < speeds.length; i++) {
        positions[i * 3 + 1] -= speeds[i];
        if (positions[i * 3 + 1] < 0) {
          positions[i * 3 + 1] = 80;
        }
      }
      this.world.streams.geometry.attributes.position.needsUpdate = true;
    }
  }

  // =========================================
  // UTILITIES
  // =========================================
  getPathX(z) {
    return Math.sin(z * 0.05) * 12 + Math.sin(z * 0.02) * 5;
  }

  // Anime Style Material Helper
  createAnimeMaterial(color) {
    // efficient gradient map for toon shading
    if (!this.toonGradientMap) {
      const colors = new Uint8Array([0, 0, 0, 128, 128, 128, 255, 255, 255]);
      this.toonGradientMap = new THREE.DataTexture(
        colors,
        3,
        1,
        THREE.RedFormat,
      );
      this.toonGradientMap.minFilter = THREE.NearestFilter;
      this.toonGradientMap.magFilter = THREE.NearestFilter;
      this.toonGradientMap.needsUpdate = true;
    }

    return new THREE.MeshToonMaterial({
      color: color,
      gradientMap: this.toonGradientMap,
    });
  }

  // Anime Outline Helper (Inverted Hull)
  addOutline(mesh, thickness = 0.02, color = 0x000000) {
    const outlineMat = new THREE.MeshBasicMaterial({
      color: color,
      side: THREE.BackSide,
    });
    const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
    outlineMesh.scale.multiplyScalar(1 + thickness);
    mesh.add(outlineMesh);
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  easeOutBounce(t) {
    const n1 = 7.5625,
      d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}

// =====================================================
// START
// =====================================================
window.addEventListener("DOMContentLoaded", () => {
  new PortfolioGame();
});
