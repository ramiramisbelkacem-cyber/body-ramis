/* ============================================================
   BODY RAMIS — Interactive 3D Posture Trainer Engine
   Offline Three.js (r160) · Articulated humanoid from primitives
   Exact joint-position kinematics · Muscle highlights · Neutral spine
   ============================================================ */
window.BodyRamis3D = (() => {
  "use strict";

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpVec(a, b, t, out) {
    out.set(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));
    return out;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  // Smooth rep waveform (0..1..0) with optional brief isometric hold at peak
  function repWaveform(phase01, holdRatio = 0.16) {
    const p = ((phase01 % 1) + 1) % 1;
    const upEnd = (1 - holdRatio) * 0.45;
    const holdEnd = upEnd + holdRatio;
    if (p < upEnd) return easeInOut(p / upEnd);
    if (p < holdEnd) return 1;
    return 1 - easeInOut((p - holdEnd) / (1 - holdEnd));
  }

  class PostureTrainer3D {
    constructor(container, options = {}) {
      this.container = container;
      this.onFallback = options.onFallback || null;
      this.exerciseId = "wall_slides";
      this.viewMode = "side"; // "side" | "front"
      this.slowMo = false;
      this.playing = true;
      this.isRest = false;
      this.syncedPhase = null; // 0..N continuous phase when driven by workout timer
      this.holdRatio = 0.16;
      this.repDurationSec = 4.2;
      this.freePhase = 0;
      this.visible = true;
      this.rafId = null;
      this.lastTime = 0;
      this.disposed = false;

      // Orbit spherical camera coordinates (relative to target)
      this.cam = {
        theta: 1.05,
        phi: 1.32,
        radius: 2.85,
        target: { x: 0, y: 0.92, z: -0.04 }
      };
      this.camGoal = {
        theta: 1.05,
        phi: 1.32,
        radius: 2.85,
        target: { x: 0, y: 0.92, z: -0.04 }
      };

      // Reusable temp vectors for GC-free 60fps updates
      this._up = null;
      this._dir = null;
      this._mid = null;

      this.supported = this._init();
    }

    _init() {
      if (typeof window.THREE === "undefined") {
        this._triggerFallback("3D library unavailable offline yet.");
        return false;
      }
      const THREE = window.THREE;
      try {
        this.renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "low-power"
        });
      } catch (err) {
        this._triggerFallback("WebGL not available on this device.");
        return false;
      }

      this._up = new THREE.Vector3(0, 1, 0);
      this._dir = new THREE.Vector3();
      this._mid = new THREE.Vector3();

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;

      this.container.innerHTML = "";
      this.renderer.domElement.style.display = "block";
      this.renderer.domElement.style.width = "100%";
      this.renderer.domElement.style.height = "100%";
      this.renderer.domElement.style.touchAction = "none";
      this.container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();

      // Studio camera
      const w = Math.max(100, this.container.clientWidth);
      const h = Math.max(100, this.container.clientHeight);
      this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 30);

      // Studio lighting — crisp athletic depth, zero heavy shadow maps
      const hemi = new THREE.HemisphereLight(0xdce6f5, 0x161920, 0.95);
      this.scene.add(hemi);

      const key = new THREE.DirectionalLight(0xfff4df, 1.15);
      key.position.set(2.4, 3.8, 2.8);
      this.scene.add(key);

      const rim = new THREE.DirectionalLight(0x6da9d6, 0.62);
      rim.position.set(-2.6, 2.2, -2.5);
      this.scene.add(rim);

      const fill = new THREE.DirectionalLight(0xe5a93b, 0.24);
      fill.position.set(0.2, 0.8, 3.0);
      this.scene.add(fill);

      this._buildMaterials();
      this._buildEnvironment();
      this._buildHumanoid();
      this._buildSpineLine();
      this._bindControls();
      this._resize();
      this._applyCameraPreset(true);
      this._updatePose(0, 0);

      if ("ResizeObserver" in window) {
        this._ro = new ResizeObserver(() => this._resize());
        this._ro.observe(this.container);
      } else {
        window.addEventListener("resize", () => this._resize());
      }

      document.addEventListener("visibilitychange", this._onVisChange);
      this._startLoop();
      return true;
    }

    _triggerFallback(reason) {
      if (this.onFallback) this.onFallback(reason);
    }

    _buildMaterials() {
      const THREE = window.THREE;
      this.mats = {
        body: new THREE.MeshStandardMaterial({
          color: 0x454f5e,
          roughness: 0.48,
          metalness: 0.14
        }),
        joint: new THREE.MeshStandardMaterial({
          color: 0x5d6879,
          roughness: 0.42,
          metalness: 0.24
        }),
        head: new THREE.MeshStandardMaterial({
          color: 0x556072,
          roughness: 0.46,
          metalness: 0.10
        }),
        visor: new THREE.MeshStandardMaterial({
          color: 0x0e1217,
          roughness: 0.25,
          metalness: 0.5
        }),
        wristSafe: new THREE.MeshStandardMaterial({
          color: 0xe5a93b,
          emissive: 0xe5a93b,
          emissiveIntensity: 0.28,
          roughness: 0.38
        }),
        // Dynamic muscle glow materials — subtle refined heat-map intensity
        glutes: new THREE.MeshStandardMaterial({
          color: 0x535c6b,
          emissive: 0xe5a93b,
          emissiveIntensity: 0.0,
          roughness: 0.46
        }),
        core: new THREE.MeshStandardMaterial({
          color: 0x495666,
          emissive: 0x38c993,
          emissiveIntensity: 0.0,
          roughness: 0.48
        }),
        upperBack: new THREE.MeshStandardMaterial({
          color: 0x4d596a,
          emissive: 0xe5a93b,
          emissiveIntensity: 0.0,
          roughness: 0.46
        }),
        spine: new THREE.MeshBasicMaterial({
          color: 0x38c993
        }),
        spineGlow: new THREE.MeshBasicMaterial({
          color: 0x38c993,
          transparent: true,
          opacity: 0.28
        }),
        mat: new THREE.MeshStandardMaterial({
          color: 0x1d232b,
          roughness: 0.9,
          metalness: 0.03
        }),
        matTrim: new THREE.MeshBasicMaterial({
          color: 0xe5a93b,
          transparent: true,
          opacity: 0.4
        }),
        wall: new THREE.MeshStandardMaterial({
          color: 0x222934,
          roughness: 0.85,
          metalness: 0.04,
          transparent: true,
          opacity: 0.86,
          side: THREE.DoubleSide
        })
      };
    }

    _buildEnvironment() {
      const THREE = window.THREE;

      // Subtle floor plane + circular stage halo
      const floorGeo = new THREE.PlaneGeometry(7, 7);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x0e1116,
        roughness: 0.95,
        metalness: 0.02
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0;
      this.scene.add(floor);

      const grid = new THREE.GridHelper(3.4, 10, 0x262d37, 0x191e26);
      grid.position.y = 0.002;
      this.scene.add(grid);

      // Wall prop (for Wall Slides)
      this.wallGroup = new THREE.Group();
      const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.2, 0.04), this.mats.wall);
      wallMesh.position.set(0, 1.1, -0.21);
      this.wallGroup.add(wallMesh);
      const wallEdge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.65, 2.2, 0.04)),
        new THREE.LineBasicMaterial({ color: 0x3b4452, transparent: true, opacity: 0.45 })
      );
      wallEdge.position.copy(wallMesh.position);
      this.wallGroup.add(wallEdge);
      this.scene.add(this.wallGroup);

      // Exercise mat prop (for Glute Bridges & Dead Bugs)
      this.matGroup = new THREE.Group();
      const matMesh = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.024, 2.0), this.mats.mat);
      matMesh.position.set(0, 0.012, -0.05);
      this.matGroup.add(matMesh);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.006, 2.02), this.mats.matTrim);
      trim.position.set(0, 0.005, -0.05);
      this.matGroup.add(trim);
      this.scene.add(this.matGroup);
    }

    _makeLimb(rTop, rBot, mat) {
      const THREE = window.THREE;
      const geo = new THREE.CylinderGeometry(rTop, rBot, 1, 14);
      const mesh = new THREE.Mesh(geo, mat || this.mats.body);
      this.scene.add(mesh);
      return mesh;
    }

    _makeJoint(radius, mat) {
      const THREE = window.THREE;
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 12), mat || this.mats.joint);
      this.scene.add(mesh);
      return mesh;
    }

    _buildHumanoid() {
      const THREE = window.THREE;

      // Joints (exact 3D nodes)
      this.j = {
        hipL: this._makeJoint(0.068),
        hipR: this._makeJoint(0.068),
        kneeL: this._makeJoint(0.052),
        kneeR: this._makeJoint(0.052),
        ankleL: this._makeJoint(0.042),
        ankleR: this._makeJoint(0.042),
        shL: this._makeJoint(0.066),
        shR: this._makeJoint(0.066),
        elL: this._makeJoint(0.044),
        elR: this._makeJoint(0.044),
        wrL: this._makeJoint(0.036),
        wrR: this._makeJoint(0.038, this.mats.wristSafe) // Amber safe wrap on right wrist!
      };

      // Limb segments
      this.limbs = {
        thighL: this._makeLimb(0.072, 0.054),
        thighR: this._makeLimb(0.072, 0.054),
        shinL: this._makeLimb(0.052, 0.040),
        shinR: this._makeLimb(0.052, 0.040),
        uArmL: this._makeLimb(0.052, 0.042),
        uArmR: this._makeLimb(0.052, 0.042),
        fArmL: this._makeLimb(0.041, 0.032),
        fArmR: this._makeLimb(0.041, 0.032)
      };

      // Feet (rounded boxes for clear direction)
      const footGeo = new THREE.BoxGeometry(0.088, 0.055, 0.19);
      this.footL = new THREE.Mesh(footGeo, this.mats.joint);
      this.footR = new THREE.Mesh(footGeo, this.mats.joint);
      this.scene.add(this.footL, this.footR);

      // Hands (flat ovals; right hand relaxed cuff reminder)
      const handGeo = new THREE.SphereGeometry(0.04, 10, 10);
      this.handL = new THREE.Mesh(handGeo, this.mats.body);
      this.handL.scale.set(0.85, 0.45, 1.3);
      this.handR = new THREE.Mesh(handGeo, this.mats.wristSafe);
      this.handR.scale.set(0.85, 0.45, 1.3);
      this.scene.add(this.handL, this.handR);

      // Pelvis block + Glute muscle highlight pads
      this.pelvisGroup = new THREE.Group();
      const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.13, 0.17), this.mats.body);
      this.pelvisGroup.add(pelvisMesh);

      const gluteGeo = new THREE.SphereGeometry(0.088, 14, 12);
      this.gluteL = new THREE.Mesh(gluteGeo, this.mats.glutes);
      this.gluteL.position.set(-0.072, -0.01, -0.068);
      this.gluteL.scale.set(0.95, 0.85, 0.72);
      this.gluteR = new THREE.Mesh(gluteGeo, this.mats.glutes);
      this.gluteR.position.set(0.072, -0.01, -0.068);
      this.gluteR.scale.set(0.95, 0.85, 0.72);
      this.pelvisGroup.add(this.gluteL, this.gluteR);
      this.scene.add(this.pelvisGroup);

      // Core / Lower Torso block (Deep Core highlight!)
      this.coreGroup = new THREE.Group();
      const coreMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.13, 0.24, 14), this.mats.core);
      coreMesh.scale.set(1.06, 1, 0.74);
      this.coreGroup.add(coreMesh);
      this.scene.add(this.coreGroup);

      // Upper Torso / Wide Shoulders + Upper Back highlight pad
      this.chestGroup = new THREE.Group();
      const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.23, 0.18), this.mats.body);
      chestMesh.position.y = 0.02;
      this.chestGroup.add(chestMesh);

      // Subtle sculpted upper-back / scapular highlight panel
      const backPadGeo = new THREE.SphereGeometry(0.095, 14, 10);
      this.upperBackL = new THREE.Mesh(backPadGeo, this.mats.upperBack);
      this.upperBackL.position.set(-0.10, 0.04, -0.072);
      this.upperBackL.scale.set(1.15, 0.95, 0.45);
      this.upperBackR = new THREE.Mesh(backPadGeo, this.mats.upperBack);
      this.upperBackR.position.set(0.10, 0.04, -0.072);
      this.upperBackR.scale.set(1.15, 0.95, 0.45);
      this.chestGroup.add(this.upperBackL, this.upperBackR);

      // Subtle collarbone accent bar on front for crisp front/back readability
      const chestBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.015), this.mats.visor);
      chestBar.position.set(0, 0.07, 0.092);
      this.chestGroup.add(chestBar);
      this.scene.add(this.chestGroup);

      // Head + Neck + Visor (makes chin-tuck & head facing unmistakable!)
      this.headGroup = new THREE.Group();
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, 0.10, 12), this.mats.joint);
      neck.position.set(0, -0.085, 0);
      this.headGroup.add(neck);

      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 16), this.mats.head);
      skull.scale.set(0.86, 1.04, 0.96);
      this.headGroup.add(skull);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.032, 0.05), this.mats.visor);
      visor.position.set(0, 0.015, 0.085);
      this.headGroup.add(visor);
      this.scene.add(this.headGroup);
    }

    _buildSpineLine() {
      const THREE = window.THREE;
      // Glowing neutral spine indicator nodes (5 vertebrae markers + connecting tube)
      this.spineNodes = [];
      for (let i = 0; i < 6; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), this.mats.spine);
        this.scene.add(dot);
        this.spineNodes.push(dot);
      }
      this.spineLine = this._makeLimb(0.011, 0.011, this.mats.spine);
      this.spineHalo = this._makeLimb(0.026, 0.026, this.mats.spineGlow);
    }

    _placeSegment(mesh, a, b) {
      this._dir.subVectors(b, a);
      const len = this._dir.length();
      if (len < 0.0001) return;
      this._mid.addVectors(a, b).multiplyScalar(0.5);
      mesh.position.copy(this._mid);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(this._up, this._dir.normalize());
    }

    _setBodyCore(pelvisPos, chestPos, headPos, supine = false, pelvisTiltRad = 0) {
      const THREE = window.THREE;
      this.pelvisGroup.position.copy(pelvisPos);
      this.chestGroup.position.copy(chestPos);
      this.headGroup.position.copy(headPos);

      // Core spans mid-pelvis to mid-chest
      const coreMid = this._mid.addVectors(pelvisPos, chestPos).multiplyScalar(0.5);
      this.coreGroup.position.copy(coreMid);

      if (!supine) {
        this.pelvisGroup.rotation.set(pelvisTiltRad, 0, 0);
        this.chestGroup.rotation.set(0, 0, 0);
        this.coreGroup.rotation.set(pelvisTiltRad * 0.4, 0, 0);
        this.headGroup.rotation.set(0.04, 0, 0); // subtle chin tuck
      } else {
        // Align torso direction along pelvis -> chest vector
        const spineVec = new THREE.Vector3().subVectors(chestPos, pelvisPos).normalize();
        const pitch = Math.atan2(spineVec.y, -spineVec.z);
        this.pelvisGroup.rotation.set(-Math.PI / 2 - pitch + pelvisTiltRad, 0, 0);
        this.coreGroup.rotation.set(-Math.PI / 2 - pitch * 0.9, 0, 0);
        this.chestGroup.rotation.set(-Math.PI / 2 - pitch * 0.35, 0, 0);
        this.headGroup.rotation.set(-Math.PI / 2, 0, 0); // face ceiling
      }
    }

    _updateSpineMarkers(sacrum, crown, offsetBack) {
      this._placeSegment(this.spineLine, sacrum, crown);
      this._placeSegment(this.spineHalo, sacrum, crown);
      for (let i = 0; i < this.spineNodes.length; i++) {
        const t = i / (this.spineNodes.length - 1);
        this.spineNodes[i].position.set(
          lerp(sacrum.x, crown.x, t) + offsetBack.x,
          lerp(sacrum.y, crown.y, t) + offsetBack.y,
          lerp(sacrum.z, crown.z, t) + offsetBack.z
        );
      }
    }

    _updatePose(rawPhase, repProgress) {
      const THREE = window.THREE;
      const V = (x, y, z) => new THREE.Vector3(x, y, z);

      let gluteGlow = 0;
      let coreGlow = 0;
      let upperBackGlow = 0;

      if (this.exerciseId === "wall_slides") {
        this.wallGroup.visible = true;
        this.matGroup.visible = false;

        const p = this.isRest ? 0.12 + 0.06 * Math.sin(rawPhase * 2) : repWaveform(rawPhase, this.holdRatio);

        const ankleL = V(-0.12, 0.055, 0.14);
        const ankleR = V(0.12, 0.055, 0.14);
        const kneeL = V(-0.12, 0.44, 0.17);
        const kneeR = V(0.12, 0.44, 0.17);
        const hipL = V(-0.11, 0.85, -0.05);
        const hipR = V(0.11, 0.85, -0.05);
        const shL = V(-0.20, 1.33, -0.08);
        const shR = V(0.20, 1.33, -0.08);

        // Elbows slide cleanly from W (p=0) to Y (p=1) right along wall plane!
        const elX = lerp(0.41, 0.34, p);
        const elY = lerp(1.22, 1.56, p);
        const wrX = lerp(0.44, 0.30, p);
        const wrY = lerp(1.48, 1.84, p);

        const elL = V(-elX, elY, -0.105);
        const elR = V(elX, elY, -0.105);
        const wrL = V(-wrX, wrY, -0.12);
        const wrR = V(wrX, wrY, -0.12);

        this._applyLimbs({ ankleL, ankleR, kneeL, kneeR, hipL, hipR, shL, shR, elL, elR, wrL, wrR });
        this.footL.position.set(-0.12, 0.028, 0.19);
        this.footR.position.set(0.12, 0.028, 0.19);
        this.footL.rotation.set(0, 0, 0);
        this.footR.rotation.set(0, 0, 0);
        this.handL.position.set(-wrX, wrY + 0.04, -0.12);
        this.handR.position.set(wrX, wrY + 0.04, -0.12);
        this.handL.rotation.set(Math.PI / 2, 0, 0);
        this.handR.rotation.set(Math.PI / 2, 0, 0);

        this._setBodyCore(V(0, 0.86, -0.06), V(0, 1.29, -0.08), V(0, 1.54, -0.06), false, -0.04);
        this._updateSpineMarkers(V(0, 0.82, -0.155), V(0, 1.56, -0.145), V(0, 0, 0));

        upperBackGlow = this.isRest ? 0.10 : 0.20 + 0.68 * p;
        coreGlow = this.isRest ? 0.06 : 0.14 + 0.22 * p;
        gluteGlow = 0.06;
      } else if (this.exerciseId === "glute_bridges") {
        this.wallGroup.visible = false;
        this.matGroup.visible = true;

        const p = this.isRest ? 0.0 : repWaveform(rawPhase, Math.max(0.22, this.holdRatio));

        const hipY = lerp(0.12, 0.315, p);
        const ankleL = V(-0.12, 0.06, 0.56);
        const ankleR = V(0.12, 0.06, 0.56);
        const kneeL = V(-0.13, 0.44, 0.35);
        const kneeR = V(0.13, 0.44, 0.35);
        const hipL = V(-0.11, hipY, -0.01);
        const hipR = V(0.11, hipY, -0.01);
        const shL = V(-0.20, 0.105, -0.56);
        const shR = V(0.20, 0.105, -0.56);

        // Arms relaxed along mat
        const elL = V(-0.29, 0.075, -0.32);
        const elR = V(0.29, 0.075, -0.32);
        const wrL = V(-0.27, 0.055, -0.04);
        const wrR = V(0.27, 0.055, -0.04);

        this._applyLimbs({ ankleL, ankleR, kneeL, kneeR, hipL, hipR, shL, shR, elL, elR, wrL, wrR });
        this.footL.position.set(-0.12, 0.04, 0.62);
        this.footR.position.set(0.12, 0.04, 0.62);
        this.footL.rotation.set(0, 0, 0);
        this.footR.rotation.set(0, 0, 0);
        this.handL.position.set(-0.27, 0.048, 0.03);
        this.handR.position.set(0.27, 0.048, 0.03);
        this.handL.rotation.set(0, 0, 0);
        this.handR.rotation.set(0, 0, 0);

        this._setBodyCore(V(0, hipY, -0.01), V(0, 0.115, -0.54), V(0, 0.135, -0.77), true, 0.06 * p);
        // Clean alignment line straight from shoulder -> hip -> knee cue!
        this._updateSpineMarkers(V(0, hipY + 0.085, 0.0), V(0, 0.21, -0.54), V(0, 0, 0));

        gluteGlow = this.isRest ? 0.10 : 0.18 + 0.85 * p;
        coreGlow = this.isRest ? 0.06 : 0.14 + 0.34 * p;
        upperBackGlow = 0.05;
      } else {
        // DEAD BUGS (alternating L arm + R leg, then R arm + L leg)
        this.wallGroup.visible = false;
        this.matGroup.visible = true;

        const cycle = this.isRest ? 0 : (rawPhase % 2);
        const sideA = cycle < 1 ? repWaveform(cycle, this.holdRatio) : 0;      // L arm + R leg
        const sideB = cycle >= 1 ? repWaveform(cycle - 1, this.holdRatio) : 0; // R arm + L leg
        const braceAmt = Math.max(sideA, sideB);

        const hipL = V(-0.11, 0.12, -0.01);
        const hipR = V(0.11, 0.12, -0.01);
        const shL = V(-0.20, 0.11, -0.56);
        const shR = V(0.20, 0.11, -0.56);

        // Legs: rest = 90/90 above hips; extend = hover cleanly off mat
        const kL = lerpVec(V(-0.12, 0.46, 0.02), V(-0.12, 0.21, 0.37), sideB, V(0, 0, 0));
        const aL = lerpVec(V(-0.12, 0.47, 0.39), V(-0.12, 0.11, 0.74), sideB, V(0, 0, 0));
        const kR = lerpVec(V(0.12, 0.46, 0.02), V(0.12, 0.21, 0.37), sideA, V(0, 0, 0));
        const aR = lerpVec(V(0.12, 0.47, 0.39), V(0.12, 0.11, 0.74), sideA, V(0, 0, 0));

        // Arms: rest = straight up; extend = gently overhead (right hand kept softer range)
        const elL = lerpVec(V(-0.20, 0.38, -0.56), V(-0.21, 0.26, -0.82), sideA, V(0, 0, 0));
        const wrL = lerpVec(V(-0.20, 0.65, -0.56), V(-0.21, 0.15, -1.04), sideA, V(0, 0, 0));
        const elR = lerpVec(V(0.20, 0.38, -0.56), V(0.21, 0.29, -0.78), sideB * 0.85, V(0, 0, 0));
        const wrR = lerpVec(V(0.20, 0.65, -0.56), V(0.21, 0.22, -0.96), sideB * 0.85, V(0, 0, 0));

        this._applyLimbs({ ankleL: aL, ankleR: aR, kneeL: kL, kneeR: kR, hipL, hipR, shL, shR, elL, elR, wrL, wrR });

        this.footL.position.set(aL.x, aL.y + 0.04, aL.z + 0.04);
        this.footR.position.set(aR.x, aR.y + 0.04, aR.z + 0.04);
        this.footL.rotation.set(lerp(1.45, 0.2, sideB), 0, 0);
        this.footR.rotation.set(lerp(1.45, 0.2, sideA), 0, 0);

        this.handL.position.set(wrL.x, wrL.y + 0.03, wrL.z);
        this.handR.position.set(wrR.x, wrR.y + 0.03, wrR.z);
        this.handL.rotation.set(lerp(1.5, 0, sideA), 0, 0);
        this.handR.rotation.set(lerp(1.5, 0, sideB), 0, 0);

        this._setBodyCore(V(0, 0.12, -0.01), V(0, 0.115, -0.54), V(0, 0.135, -0.77), true, 0.04);
        // Flat glowing emerald neutral spine pinned along mat center line!
        this._updateSpineMarkers(V(0, 0.055, -0.01), V(0, 0.055, -0.56), V(0, 0.0, 0));

        coreGlow = this.isRest ? 0.10 : 0.24 + 0.48 * braceAmt;
        gluteGlow = 0.05;
        upperBackGlow = 0.04;
      }

      // Smooth emissive muscle highlights
      this.mats.glutes.emissiveIntensity = gluteGlow;
      this.mats.core.emissiveIntensity = coreGlow;
      this.mats.upperBack.emissiveIntensity = upperBackGlow;
      // Spine neutral emerald glow
      this.mats.spine.color.setHex(this.isRest ? 0x5aa9d6 : 0x38c993);
      this.mats.spineGlow.color.setHex(this.isRest ? 0x5aa9d6 : 0x38c993);
    }

    _applyLimbs(p) {
      this.j.hipL.position.copy(p.hipL);
      this.j.hipR.position.copy(p.hipR);
      this.j.kneeL.position.copy(p.kneeL);
      this.j.kneeR.position.copy(p.kneeR);
      this.j.ankleL.position.copy(p.ankleL);
      this.j.ankleR.position.copy(p.ankleR);
      this.j.shL.position.copy(p.shL);
      this.j.shR.position.copy(p.shR);
      this.j.elL.position.copy(p.elL);
      this.j.elR.position.copy(p.elR);
      this.j.wrL.position.copy(p.wrL);
      this.j.wrR.position.copy(p.wrR);

      this._placeSegment(this.limbs.thighL, p.hipL, p.kneeL);
      this._placeSegment(this.limbs.thighR, p.hipR, p.kneeR);
      this._placeSegment(this.limbs.shinL, p.kneeL, p.ankleL);
      this._placeSegment(this.limbs.shinR, p.kneeR, p.ankleR);
      this._placeSegment(this.limbs.uArmL, p.shL, p.elL);
      this._placeSegment(this.limbs.uArmR, p.shR, p.elR);
      this._placeSegment(this.limbs.fArmL, p.elL, p.wrL);
      this._placeSegment(this.limbs.fArmR, p.elR, p.wrR);
    }

    _applyCameraPreset(snap = false) {
      const isStanding = this.exerciseId === "wall_slides";
      if (isStanding) {
        this.camGoal.target = { x: 0, y: 0.94, z: -0.06 };
        if (this.viewMode === "front") {
          this.camGoal.theta = 0.22;
          this.camGoal.phi = 1.42;
          this.camGoal.radius = 3.55;
        } else {
          this.camGoal.theta = 1.24;
          this.camGoal.phi = 1.40;
          this.camGoal.radius = 3.40;
        }
      } else {
        this.camGoal.target = { x: 0, y: 0.24, z: -0.08 };
        if (this.viewMode === "front") {
          // 3/4 overhead front view shows alternating limbs clearly
          this.camGoal.theta = 0.56;
          this.camGoal.phi = 0.94;
          this.camGoal.radius = 2.60;
        } else {
          // Pure side profile shows pelvic tilt & straight bridge line!
          this.camGoal.theta = Math.PI / 2;
          this.camGoal.phi = 1.28;
          this.camGoal.radius = 2.40;
        }
      }
      if (snap) {
        this.cam.theta = this.camGoal.theta;
        this.cam.phi = this.camGoal.phi;
        this.cam.radius = this.camGoal.radius;
        this.cam.target = { ...this.camGoal.target };
      }
    }

    _updateCamera(dt) {
      const s = Math.min(1, dt * 7);
      this.cam.theta = lerp(this.cam.theta, this.camGoal.theta, s);
      this.cam.phi = lerp(this.cam.phi, this.camGoal.phi, s);
      this.cam.radius = lerp(this.cam.radius, this.camGoal.radius, s);
      this.cam.target.x = lerp(this.cam.target.x, this.camGoal.target.x, s);
      this.cam.target.y = lerp(this.cam.target.y, this.camGoal.target.y, s);
      this.cam.target.z = lerp(this.cam.target.z, this.camGoal.target.z, s);

      const sinP = Math.sin(this.cam.phi);
      this.camera.position.set(
        this.cam.target.x + this.cam.radius * sinP * Math.sin(this.cam.theta),
        this.cam.target.y + this.cam.radius * Math.cos(this.cam.phi),
        this.cam.target.z + this.cam.radius * sinP * Math.cos(this.cam.theta)
      );
      this.camera.lookAt(this.cam.target.x, this.cam.target.y, this.cam.target.z);
    }

    _bindControls() {
      const dom = this.renderer.domElement;
      const pointers = new Map();
      let lastPinchDist = null;

      dom.addEventListener("pointerdown", (e) => {
        dom.setPointerCapture?.(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      });

      dom.addEventListener("pointermove", (e) => {
        if (!pointers.has(e.pointerId)) return;
        const prev = pointers.get(e.pointerId);
        const cur = { x: e.clientX, y: e.clientY };
        pointers.set(e.pointerId, cur);

        if (pointers.size === 1) {
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          this.camGoal.theta -= dx * 0.011;
          this.camGoal.phi = clamp(this.camGoal.phi - dy * 0.0085, 0.35, 1.50);
        } else if (pointers.size === 2) {
          const pts = Array.from(pointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (lastPinchDist !== null) {
            const delta = lastPinchDist - dist;
            this.camGoal.radius = clamp(this.camGoal.radius + delta * 0.008, 1.35, 4.4);
          }
          lastPinchDist = dist;
        }
      });

      const endPtr = (e) => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) lastPinchDist = null;
      };
      dom.addEventListener("pointerup", endPtr);
      dom.addEventListener("pointercancel", endPtr);

      dom.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.camGoal.radius = clamp(this.camGoal.radius + e.deltaY * 0.0022, 1.35, 4.4);
      }, { passive: false });
    }

    _resize() {
      if (!this.renderer || !this.container) return;
      const w = Math.max(100, this.container.clientWidth);
      const h = Math.max(100, this.container.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    }

    _onVisChange = () => {
      if (!document.hidden && this.visible && !this.rafId && !this.disposed) {
        this.lastTime = performance.now();
        this._startLoop();
      }
    };

    _startLoop() {
      this.lastTime = performance.now();
      const tick = (now) => {
        if (this.disposed || document.hidden || !this.visible) {
          this.rafId = null;
          return;
        }
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;

        const speed = this.slowMo ? 0.5 : 1.0;
        if (this.syncedPhase !== null) {
          // Exact phase driven by active workout timer & voice count
          this._updatePose(this.syncedPhase, this.syncedPhase % 1);
        } else {
          if (this.playing) {
            this.freePhase += (dt * speed) / Math.max(1.5, this.repDurationSec);
          }
          this._updatePose(this.freePhase, this.freePhase % 1);
        }

        this._updateCamera(dt);
        this.renderer.render(this.scene, this.camera);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    /* ---------------- Public API ---------------- */
    setExercise(id, opts = {}) {
      const changed = this.exerciseId !== id;
      this.exerciseId = id;
      if (typeof opts.holdRatio === "number") this.holdRatio = opts.holdRatio;
      if (typeof opts.repDurationSec === "number") this.repDurationSec = opts.repDurationSec;
      if (changed) {
        this.freePhase = 0;
        this._applyCameraPreset(false);
      }
    }

    setView(mode) {
      this.viewMode = mode === "front" ? "front" : "side";
      this._applyCameraPreset(false);
    }

    resetCamera() {
      this._applyCameraPreset(false);
    }

    setSlowMo(on) {
      this.slowMo = Boolean(on);
    }

    setPlaying(on) {
      this.playing = Boolean(on);
    }

    setRestMode(on) {
      this.isRest = Boolean(on);
    }

    setSyncedPhase(phaseOrNull) {
      this.syncedPhase = phaseOrNull;
    }

    setVisible(on) {
      this.visible = Boolean(on);
      if (this.visible && this.supported && !this.rafId && !this.disposed) {
        this._resize();
        this._startLoop();
      }
    }

    dispose() {
      this.disposed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      document.removeEventListener("visibilitychange", this._onVisChange);
      if (this._ro) this._ro.disconnect();
      if (this.renderer) this.renderer.dispose();
    }
  }

  return PostureTrainer3D;
})();
