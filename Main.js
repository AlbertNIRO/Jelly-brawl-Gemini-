import * as THREE from 'three';
import { Physics } from './physics.js';
import { Ragdoll } from './ragdoll.js';
import { ui } from './ui.js';
import { Controls } from './controls.js';
import { MapManager } from './maps.js';
import { applyCostume } from './costumes.js';
import { Network } from './network.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a103c);
    this.scene.fog = new THREE.FogExp2(0x1a103c, 0.015);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 6, 10);

    this.physics = new Physics();
    this.maps = new MapManager(this.scene, this.physics);
    this.controls = new Controls(ui);
    this.network = new Network(ui);

    this.players = [];
    this.localPlayer = null;
    this.previewRagdoll = null;
    this.previewInited = false;

    this.setupLighting();
    this.setupEvents();

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.lastTime = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xfff5e6, 1.4);
    sun.position.set(15, 25, 15);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    this.scene.add(sun);
  }

  setupEvents() {
    ui.on('screen', name => {
      if (name === 'costume' && !this.previewInited) {
        this.initPreview();
      }
    });

    ui.on('preview', config => {
      if (this.previewRagdoll) {
        this.previewRagdoll.setColor(config.color);
        applyCostume(this.previewRagdoll, config.costume);
      }
    });

    ui.on('start', ({ map, mode, config }) => {
      this.startMatch(map, mode, config);
    });

    ui.on('host', () => { this.network.createRoom(); });
    ui.on('join', ({ code, config }) => { this.network.joinRoom(code, config); });
    ui.on('quit', () => { this.cleanupMatch(); });
    ui.on('rematch', () => {
      if (this.currentMap && this.currentConfig) {
        this.startMatch(this.currentMap, this.currentMode, this.currentConfig);
      }
    });
  }

  initPreview() {
    const mount = ui.previewMount;
    if (!mount || mount.clientWidth === 0) return;
    this.previewInited = true;

    const prevScene = new THREE.Scene();
    const prevCam = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 50);
    prevCam.position.set(0, 1.5, 4);
    const prevLight = new THREE.DirectionalLight(0xffffff, 1.2);
    prevLight.position.set(5, 5, 5);
    prevScene.add(prevLight, new THREE.AmbientLight(0xffffff, 0.7));

    const prevPhysics = new Physics();
    const cfg = ui.getConfig();
    const rag = new Ragdoll(prevPhysics, { slot: 0, color: cfg.color, name: 'Vorschau', pos: [0, 0, 0] });
    prevScene.add(rag.group);
    applyCostume(rag, cfg.costume);
    this.previewRagdoll = rag;

    const prevRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    prevRenderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.replaceChildren(prevRenderer.domElement);

    const animatePrev = () => {
      if (ui.screen !== 'costume') return;
      requestAnimationFrame(animatePrev);
      prevPhysics.update(1/60);
      rag.update(1/60);
      rag.group.rotation.y += 0.01;
      prevRenderer.render(prevScene, prevCam);
    };
    animatePrev();
  }

  startMatch(mapId, mode, config) {
    this.cleanupMatch();
    this.currentMap = mapId;
    this.currentMode = mode;
    this.currentConfig = config;

    this.maps.loadMap(mapId);
    ui.showHUD();

    const local = new Ragdoll(this.physics, { slot: 0, color: config.color, name: 'Du', pos: [0, 2, 0] });
    applyCostume(local, config.costume);
    this.scene.add(local.group);
    this.players.push(local);
    this.localPlayer = local;

    if (mode === 'solo') {
      const botColors = ['#ffd23f', '#ff3b6b', '#34c8ff'];
      const botNames = ['Gelee-Bob', 'Wackelpudding', 'Blobby'];
      for (let i = 1; i <= 3; i++) {
        const bot = new Ragdoll(this.physics, { slot: i, color: botColors[i-1], name: botNames[i-1], pos: [i * 2 - 3, 2, -2] });
        applyCostume(bot, 'tophat');
        this.scene.add(bot.group);
        this.players.push(bot);
      }
    }
  }

  cleanupMatch() {
    for (const p of this.players) p.dispose();
    this.players = [];
    this.localPlayer = null;
  }

  loop(time) {
    requestAnimationFrame(this.loop);
    const dt = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;

    this.physics.update(dt);
    this.maps.update(dt);
    this.controls.update();

    if (this.localPlayer) {
      this.localPlayer.setInput(ui.input, this.controls.camYaw);
    }

    for (const p of this.players) {
      if (p !== this.localPlayer && p.alive && this.localPlayer) {
        const dir = new THREE.Vector3().subVectors(this.localPlayer.position, p.position);
        dir.y = 0; dir.normalize();
        p.setInput({ moveX: dir.x, moveY: dir.z, sprint: true, jump: Math.random() < 0.02, lh: Math.random() < 0.1, rh: Math.random() < 0.1 }, 0);
      }
      p.update(dt);
    }

    if (this.localPlayer) {
      const pos = this.localPlayer.position;
      const targetCamPos = new THREE.Vector3(
        pos.x + Math.sin(this.controls.camYaw) * 8,
        pos.y + 4,
        pos.z + Math.cos(this.controls.camYaw) * 8
      );
      this.camera.position.lerp(targetCamPos, 0.1);
      this.camera.lookAt(pos.x, pos.y + 0.5, pos.z);
    }

    if (ui.inHUD && this.players.length > 0) {
      ui.setScores(this.players.map(p => ({
        name: p.name,
        color: '#' + p.mat.color.getHexString(),
        alive: p.alive && !p.ko
      })));
    }

    this.renderer.render(this.scene, this.camera);
  }
}

new Game();
