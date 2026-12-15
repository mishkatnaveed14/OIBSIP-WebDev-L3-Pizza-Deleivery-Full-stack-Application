import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ChevronDown, ChevronUp, Layers, RotateCcw } from "lucide-react";
const CAMERA_PRESETS = {
  isometric: {
    pos: new THREE.Vector3(0, 3.6, 4.4),
    target: new THREE.Vector3(0, 0.15, 0),
    label: "3/4 View"
  },
  top: {
    pos: new THREE.Vector3(0, 5.4, 0.35),
    target: new THREE.Vector3(0, 0.1, 0),
    label: "Top Down"
  },
  macro: {
    pos: new THREE.Vector3(2.4, 1.45, 2.5),
    target: new THREE.Vector3(0.4, 0.15, 0.2),
    label: "Crust Detail"
  }
};
function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}
function createWoodTexture(anisotropy) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#B88450";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const y = i / 160 * 512;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(92, 56, 24, 0.22)" : "rgba(220, 178, 128, 0.16)";
    ctx.lineWidth = 1 + i % 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i * 0.4) * 8, 340, y - Math.cos(i * 0.3) * 8, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}
function createCrustTexture(anisotropy, darkChar, wholeWheat) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = wholeWheat ? "#B47B48" : "#E0A866";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * 512;
    const r = 6 + i % 14;
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
    grad.addColorStop(0, "rgba(255, 246, 232, 0.22)");
    grad.addColorStop(1, "rgba(255, 246, 232, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const spotCount = darkChar ? 75 : 42;
  for (let i = 0; i < spotCount; i++) {
    const x = (Math.sin(i * 45.123) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 91.456) * 0.5 + 0.5) * 512;
    const r = 3 + i % 8;
    ctx.fillStyle = darkChar ? "rgba(38, 20, 10, 0.58)" : "rgba(65, 34, 14, 0.42)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}
function createSauceTexture(anisotropy, sauceType) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const palette = {
    tomato: { base: "#C92A18", swirl: "#A61B0E", fleck: "#5C7A29" },
    spicy: { base: "#B51D12", swirl: "#7F1108", fleck: "#F59E0B" },
    pesto: { base: "#346E3C", swirl: "#224C28", fleck: "#86EFAC" },
    truffle: { base: "#E8DFCC", swirl: "#CFC0A3", fleck: "#3D3126" }
  }[sauceType];
  ctx.fillStyle = palette.base;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = palette.swirl;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let t = 0; t < Math.PI * 7; t += 0.15) {
    const r = t / (Math.PI * 7) * 220;
    const x = 256 + Math.cos(t) * r;
    const y = 256 + Math.sin(t) * r;
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = palette.fleck;
  for (let i = 0; i < 110; i++) {
    const x = (Math.sin(i * 19.7) * 0.5 + 0.5) * 460 + 26;
    const y = (Math.cos(i * 63.1) * 0.5 + 0.5) * 460 + 26;
    ctx.fillRect(x, y, 3, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}
function resolveSauceKind(name) {
  const lower = name.toLowerCase();
  if (lower.includes("pesto") || lower.includes("basil")) return "pesto";
  if (lower.includes("truffle") || lower.includes("alfredo") || lower.includes("cream")) return "truffle";
  if (lower.includes("spicy") || lower.includes("arrabbiata") || lower.includes("peri")) return "spicy";
  return "tomato";
}
function resolveCheeseColor(name) {
  const lower = name.toLowerCase();
  if (lower.includes("cheddar") || lower.includes("fontina")) return 16173406;
  if (lower.includes("smoked") || lower.includes("scamorza")) return 15455129;
  if (lower.includes("vegan") || lower.includes("cashew")) return 16445655;
  return 16774614;
}
function createToppingGroup(id, name) {
  const group = new THREE.Group();
  const lower = name.toLowerCase();
  const count = 14;
  let seed = 0;
  for (let i = 0; i < name.length; i++) seed += name.charCodeAt(i) * (i + 1);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const r = 0.38 + Math.sqrt((i + 0.5) / count) * 1.15;
    const theta = i * goldenAngle + seed % 10 * 0.4;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    const pieceRot = (i * 1.1 + seed) % (Math.PI * 2);
    let mesh;
    if (lower.includes("mushroom") || lower.includes("funghi")) {
      const mGroup = new THREE.Group();
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.04, 12),
        new THREE.MeshStandardMaterial({ color: 8149056, roughness: 0.78 })
      );
      cap.position.y = 0.02;
      const stem = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.04, 0.08),
        new THREE.MeshStandardMaterial({ color: 14074797, roughness: 0.85 })
      );
      stem.position.set(0, 0.015, 0.07);
      mGroup.add(cap, stem);
      mesh = mGroup;
    } else if (lower.includes("olive")) {
      mesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.028, 10, 18),
        new THREE.MeshStandardMaterial({ color: 1972260, roughness: 0.32, metalness: 0.05 })
      );
      mesh.rotation.x = Math.PI / 2;
    } else if (lower.includes("jalapeno") || lower.includes("chili")) {
      mesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.08, 0.024, 10, 18),
        new THREE.MeshStandardMaterial({ color: 3046706, roughness: 0.4 })
      );
      mesh.rotation.x = Math.PI / 2;
    } else if (lower.includes("onion")) {
      mesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.016, 8, 22, Math.PI * 1.3),
        new THREE.MeshStandardMaterial({ color: 9647082, roughness: 0.45 })
      );
      mesh.rotation.x = Math.PI / 2;
    } else if (lower.includes("pepper") && !lower.includes("pepperoni")) {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.032, 0.055),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 15680580 : 16436245,
          roughness: 0.42
        })
      );
    } else if (lower.includes("basil") || lower.includes("arugula") || lower.includes("spinach")) {
      const leafShape = new THREE.Shape();
      leafShape.moveTo(0, 0);
      leafShape.quadraticCurveTo(0.08, 0.09, 0, 0.22);
      leafShape.quadraticCurveTo(-0.08, 0.09, 0, 0);
      const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
        depth: 0.012,
        bevelEnabled: false
      });
      mesh = new THREE.Mesh(
        leafGeo,
        new THREE.MeshStandardMaterial({ color: 3108686, roughness: 0.55 })
      );
      mesh.rotation.x = -Math.PI / 2 + 0.14;
    } else if (lower.includes("corn")) {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        new THREE.MeshStandardMaterial({ color: 16436245, roughness: 0.35 })
      );
    } else if (lower.includes("pepperoni") || lower.includes("sausage")) {
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.025, 20),
        new THREE.MeshStandardMaterial({ color: 10033947, roughness: 0.42 })
      );
    } else {
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.035, 16),
        new THREE.MeshStandardMaterial({ color: 14235678, roughness: 0.35 })
      );
    }
    mesh.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    mesh.position.set(x, 0, z);
    mesh.rotation.y = pieceRot;
    group.add(mesh);
  }
  group.userData = {
    id,
    targetY: 0.24,
    currentY: 1.9
    // Drop-in start height!
  };
  group.position.y = 1.9;
  return group;
}
function Pizza3DViewport({
  size,
  baseName,
  sauceName,
  cheeseName,
  selectedToppings
}) {
  const mountRef = useRef(null);
  const [exploded, setExploded] = useState(0);
  const [preset, setPreset] = useState("isometric");
  const [dockOpen, setDockOpen] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const explodedRef = useRef(0);
  const targetPresetRef = useRef("isometric");
  const pizzaGroupRef = useRef(null);
  const crustMeshRef = useRef(null);
  const sauceMeshRef = useRef(null);
  const cheeseGroupRef = useRef(null);
  const peelGroupRef = useRef(null);
  const toppingsContainerRef = useRef(null);
  const toppingGroupsMapRef = useRef(/* @__PURE__ */ new Map());
  const anisotropyRef = useRef(1);
  const sizeScaleRef = useRef(1);
  const requestRenderRef = useRef(() => {
  });
  const needsAnimRef = useRef(true);
  useEffect(() => {
    explodedRef.current = exploded;
    needsAnimRef.current = true;
    requestRenderRef.current();
  }, [exploded]);
  useEffect(() => {
    sizeScaleRef.current = size === "small" ? 0.86 : size === "large" ? 1.15 : 1;
    needsAnimRef.current = true;
    requestRenderRef.current();
  }, [size]);
  const handlePresetClick = (next) => {
    setPreset(next);
    targetPresetRef.current = next;
    needsAnimRef.current = true;
    requestRenderRef.current();
  };
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
        alpha: true
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);
    const handleContextLost = (e) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    anisotropyRef.current = maxAniso;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(1446673);
    scene.fog = new THREE.FogExp2(1446673, 0.045);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.copy(CAMERA_PRESETS.isometric.pos);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.2;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.target.copy(CAMERA_PRESETS.isometric.target);
    controls.addEventListener("start", () => {
      targetPresetRef.current = null;
    });
    const hemi = new THREE.HemisphereLight(14412542, 3875604, 0.65);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(16773596, 1.85);
    keyLight.position.set(4.5, 6.5, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -5e-4;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(16347926, 0.9);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext("2d");
    const sGrad = sCtx.createRadialGradient(128, 128, 20, 128, 128, 125);
    sGrad.addColorStop(0, "rgba(0,0,0,0.65)");
    sGrad.addColorStop(1, "rgba(0,0,0,0)");
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.26;
    scene.add(shadowPlane);
    const pizzaGroup = new THREE.Group();
    pizzaGroupRef.current = pizzaGroup;
    scene.add(pizzaGroup);
    const peelGroup = new THREE.Group();
    const woodTex = createWoodTexture(maxAniso);
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.68,
      metalness: 0.02
    });
    const peelBoard = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.08, 0.08, 48), woodMat);
    peelBoard.receiveShadow = true;
    const peelHandle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.075, 1.45), woodMat);
    peelHandle.position.set(0, 0, 2.45);
    peelHandle.receiveShadow = true;
    peelGroup.add(peelBoard, peelHandle);
    peelGroup.position.y = -0.08;
    peelGroupRef.current = peelGroup;
    pizzaGroup.add(peelGroup);
    const profilePoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.45, 0),
      new THREE.Vector2(1.78, 0.02),
      new THREE.Vector2(1.88, 0.14),
      new THREE.Vector2(1.82, 0.24),
      new THREE.Vector2(1.66, 0.25),
      new THREE.Vector2(1.52, 0.12),
      new THREE.Vector2(0, 0.1)
    ];
    const crustGeo = new THREE.LatheGeometry(profilePoints, 56);
    const crustTex = createCrustTexture(maxAniso, false, false);
    const crustMat = new THREE.MeshStandardMaterial({
      map: crustTex,
      roughness: 0.85,
      metalness: 0
    });
    const crustMesh = new THREE.Mesh(crustGeo, crustMat);
    crustMesh.castShadow = true;
    crustMesh.receiveShadow = true;
    crustMeshRef.current = crustMesh;
    pizzaGroup.add(crustMesh);
    const sauceGeo = new THREE.CylinderGeometry(1.54, 1.54, 0.03, 48);
    const sauceTex = createSauceTexture(maxAniso, "tomato");
    const sauceMat = new THREE.MeshStandardMaterial({
      map: sauceTex,
      roughness: 0.26,
      metalness: 0.04
    });
    const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat);
    sauceMesh.position.y = 0.12;
    sauceMesh.receiveShadow = true;
    sauceMeshRef.current = sauceMesh;
    pizzaGroup.add(sauceMesh);
    const cheeseGroup = new THREE.Group();
    const cheeseMat = new THREE.MeshPhysicalMaterial({
      color: 16774614,
      roughness: 0.35,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28
    });
    const mainCheese = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.47, 0.035, 44), cheeseMat);
    mainCheese.receiveShadow = true;
    cheeseGroup.add(mainCheese);
    for (let i = 0; i < 18; i++) {
      const a = i * 2.39996;
      const dist = 0.22 + Math.sqrt(i / 18) * 1.1;
      const curd = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16 + i % 3 * 0.04, 0.19, 0.025, 14),
        cheeseMat
      );
      curd.position.set(Math.cos(a) * dist, 0.02, Math.sin(a) * dist);
      curd.scale.set(1 + i % 2 * 0.25, 1, 0.85);
      curd.rotation.y = a;
      cheeseGroup.add(curd);
    }
    cheeseGroup.position.y = 0.16;
    cheeseGroupRef.current = cheeseGroup;
    pizzaGroup.add(cheeseGroup);
    const toppingsContainer = new THREE.Group();
    toppingsContainerRef.current = toppingsContainer;
    pizzaGroup.add(toppingsContainer);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    const clock = new THREE.Clock();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    function afterDraw(cb) {
      const gl = renderer.getContext();
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }
    function stepAndRender() {
      renderDirty = false;
      const delta = Math.min(clock.getDelta(), 0.08);
      let stillAnimating = false;
      const curScale = pizzaGroup.scale.x;
      const targetScale = sizeScaleRef.current;
      if (Math.abs(curScale - targetScale) > 2e-3) {
        const nextS = THREE.MathUtils.damp(curScale, targetScale, 8, delta);
        pizzaGroup.scale.setScalar(nextS);
        stillAnimating = true;
      }
      const exp = explodedRef.current;
      const targetCrustY = exp * 0.2;
      const targetSauceY = 0.12 + exp * 0.55;
      const targetCheeseY = 0.16 + exp * 0.95;
      const targetToppingBaseY = 0.24 + exp * 1.38;
      if (Math.abs(crustMesh.position.y - targetCrustY) > 2e-3) {
        crustMesh.position.y = THREE.MathUtils.damp(crustMesh.position.y, targetCrustY, 8, delta);
        stillAnimating = true;
      }
      if (Math.abs(sauceMesh.position.y - targetSauceY) > 2e-3) {
        sauceMesh.position.y = THREE.MathUtils.damp(sauceMesh.position.y, targetSauceY, 8, delta);
        stillAnimating = true;
      }
      if (Math.abs(cheeseGroup.position.y - targetCheeseY) > 2e-3) {
        cheeseGroup.position.y = THREE.MathUtils.damp(cheeseGroup.position.y, targetCheeseY, 8, delta);
        stillAnimating = true;
      }
      toppingGroupsMapRef.current.forEach((grp) => {
        const curY = grp.position.y;
        if (Math.abs(curY - targetToppingBaseY) > 3e-3) {
          grp.position.y = THREE.MathUtils.damp(curY, targetToppingBaseY, 9, delta);
          stillAnimating = true;
        }
      });
      const activePreset = targetPresetRef.current;
      if (activePreset) {
        const cfg = CAMERA_PRESETS[activePreset];
        camera.position.lerp(cfg.pos, 1 - Math.exp(-6 * delta));
        controls.target.lerp(cfg.target, 1 - Math.exp(-6 * delta));
        if (camera.position.distanceTo(cfg.pos) < 0.015 && controls.target.distanceTo(cfg.target) < 0.015) {
          camera.position.copy(cfg.pos);
          controls.target.copy(cfg.target);
          targetPresetRef.current = null;
        } else {
          stillAnimating = true;
        }
      }
      pizzaGroup.rotation.y += delta * 0.12;
      controls.update();
      renderer.render(scene, camera);
      const done = () => {
        renderBusy = false;
        if (stillAnimating || renderDirty || true) {
          if (isSoftwareGl) afterDraw(() => requestRender());
          else requestRender();
        }
      };
      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    }
    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(stepAndRender);
    }
    requestRenderRef.current = requestRender;
    controls.addEventListener("change", () => requestRender());
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener("resize", onResize);
    requestRender();
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      controls.dispose();
      woodTex.dispose();
      shadowTex.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          const m = obj;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);
  useEffect(() => {
    const mesh = crustMeshRef.current;
    if (!mesh) return;
    const mat = mesh.material;
    const lower = baseName.toLowerCase();
    const isWholeWheat = lower.includes("wheat") || lower.includes("grain");
    const isSourdough = lower.includes("sourdough");
    const isThin = lower.includes("thin") || lower.includes("roman");
    const newTex = createCrustTexture(anisotropyRef.current, isSourdough, isWholeWheat);
    mat.map?.dispose();
    mat.map = newTex;
    mat.needsUpdate = true;
    mesh.scale.y = isThin ? 0.62 : 1.05;
    requestRenderRef.current();
  }, [baseName]);
  useEffect(() => {
    const mesh = sauceMeshRef.current;
    if (!mesh) return;
    const mat = mesh.material;
    const kind = resolveSauceKind(sauceName);
    const newTex = createSauceTexture(anisotropyRef.current, kind);
    mat.map?.dispose();
    mat.map = newTex;
    mat.needsUpdate = true;
    requestRenderRef.current();
  }, [sauceName]);
  useEffect(() => {
    const grp = cheeseGroupRef.current;
    if (!grp) return;
    const targetColor = resolveCheeseColor(cheeseName);
    grp.traverse((child) => {
      if (child.isMesh) {
        const mat = child.material;
        mat.color.setHex(targetColor);
      }
    });
    requestRenderRef.current();
  }, [cheeseName]);
  useEffect(() => {
    const container = toppingsContainerRef.current;
    if (!container) return;
    const map = toppingGroupsMapRef.current;
    const desiredIds = new Set(selectedToppings.map((t) => t.id));
    map.forEach((grp, id) => {
      if (!desiredIds.has(id)) {
        container.remove(grp);
        grp.traverse((c) => {
          if (c.isMesh) {
            const m = c;
            m.geometry.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
            else m.material.dispose();
          }
        });
        map.delete(id);
      }
    });
    selectedToppings.forEach((t) => {
      if (!map.has(t.id)) {
        const grp = createToppingGroup(t.id, t.name);
        map.set(t.id, grp);
        container.add(grp);
      }
    });
    needsAnimRef.current = true;
    requestRenderRef.current();
  }, [selectedToppings]);
  return <div className="relative h-full w-full min-h-[380px] sm:min-h-[480px] overflow-hidden rounded-3xl border border-stone-800 bg-[#161311]">
      {
    /* Isolated WebGL mount container */
  }
      <div ref={mountRef} className="h-full w-full" aria-label="Interactive 3D pizza preview" />

      {
    /* Fallback UI if WebGL context fails */
  }
      {webglUnavailable && <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#191614] p-8 text-center">
          <p className="font-display text-xl font-bold text-stone-100">3D Studio Preview Ready</p>
          <p className="mt-2 max-w-sm text-sm text-stone-400">
            Hardware WebGL is unavailable in this browser context. Your custom configuration ({size} · {baseName} · {sauceName}) is still live and ready to order.
          </p>
        </div>}

      {
    /* Top minimal static spec label (solid/rgba surface, no backdrop-filter over WebGL) */
  }
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-4">
        <div className="rounded-xl bg-stone-950/85 border border-stone-800 px-3.5 py-2 text-xs text-stone-200">
          <span className="font-semibold text-white capitalize">{size}</span>
          <span className="mx-2 text-stone-500">·</span>
          <span>{baseName}</span>
          <span className="mx-2 text-stone-500">·</span>
          <span>{selectedToppings.length} toppings</span>
        </div>
        <div className="hidden sm:block rounded-xl bg-stone-950/85 border border-stone-800 px-3 py-2 text-[11px] font-mono text-stone-400">
          Drag to orbit · Scroll to zoom
        </div>
      </div>

      {
    /* Collapsible Bottom Control Dock (no backdrop-filter over WebGL) */
  }
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[92%] max-w-xl flex flex-col items-center">
        <button
    type="button"
    onClick={() => setDockOpen((v) => !v)}
    className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-stone-900/95 border border-stone-700 px-3 py-1 text-[11px] font-medium text-stone-200 hover:text-white transition-colors"
  >
          {dockOpen ? <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Studio Controls</span>
            </> : <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Studio Controls</span>
            </>}
        </button>

        {dockOpen && <div className="w-full rounded-2xl bg-stone-950/92 border border-stone-800 px-4 py-3 shadow-xl flex flex-wrap items-center justify-between gap-4">
            {
    /* Exploded Layers Slider */
  }
            <label className="flex items-center gap-2.5 text-xs font-medium text-stone-200 min-w-[160px] flex-1">
              <Layers className="h-4 w-4 text-cheese-400 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Layers</span>
              <input
    type="range"
    min={0}
    max={1}
    step={0.01}
    value={exploded}
    onChange={(e) => setExploded(parseFloat(e.target.value))}
    className="w-full accent-tomato-600 cursor-pointer"
    aria-label="Exploded layers view"
  />
            </label>

            {
    /* Camera Presets */
  }
            <div className="flex items-center gap-1.5">
              {Object.keys(CAMERA_PRESETS).map((key) => <button
    key={key}
    type="button"
    onClick={() => handlePresetClick(key)}
    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${preset === key ? "bg-tomato-600 text-white" : "bg-stone-900 text-stone-300 hover:bg-stone-800 hover:text-white"}`}
  >
                  {CAMERA_PRESETS[key].label}
                </button>)}
              <button
    type="button"
    onClick={() => {
      setExploded(0);
      handlePresetClick("isometric");
    }}
    aria-label="Reset camera and layers"
    className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-900 text-stone-300 hover:bg-stone-800 hover:text-white transition-colors"
  >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>}
      </div>
    </div>;
}
export {
  Pizza3DViewport
};
