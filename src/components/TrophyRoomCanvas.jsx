import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, FileText, BookOpen } from 'lucide-react';
import {
  createSharedTrophyMaterials,
  createStudioEnvironment,
  createTrophyAssembly,
  createWallSignTexture
} from './trophyModels.js';

function normalizeAssetUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('/')) return url;
  return `/${url}`;
}

export function buildWallsConfig(achievementsData) {
  const robotics = achievementsData?.robotics || [];
  const software = achievementsData?.software || [];
  const scienceAndAcademic = [
    ...(achievementsData?.science || []),
    ...(achievementsData?.academic || [])
  ];
  const sports = achievementsData?.sports || [];

  return [
    {
      index: 0,
      id: 'robotics',
      shortLabel: 'Robotics',
      kicker: 'Wall 01 · Hardware & Autonomy',
      title: 'Robotics & Engineering',
      accentHex: 0xb3f24f,
      yaw: 0,
      items: robotics
    },
    {
      index: 1,
      id: 'software',
      shortLabel: 'Software & AI',
      kicker: 'Wall 02 · Intelligent Systems',
      title: 'Software & Hackathons',
      accentHex: 0x4599fe,
      yaw: -Math.PI / 2,
      items: software
    },
    {
      index: 2,
      id: 'science-academic',
      shortLabel: 'Science & Academics',
      kicker: 'Wall 03 · Research & Olympiads',
      title: 'Science & Academics',
      accentHex: 0xf59e0b,
      yaw: -Math.PI,
      items: scienceAndAcademic
    },
    {
      index: 3,
      id: 'sports',
      shortLabel: 'Sports & Misc',
      kicker: 'Wall 04 · Discipline & Athletics',
      title: 'Miscellaneous & Sports',
      accentHex: 0xe2e8f0,
      yaw: -Math.PI * 1.5,
      items: sports
    }
  ];
}

function shortestAngleDelta(fromRad, toRad) {
  let diff = (toRad - fromRad) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export default function TrophyRoomCanvas({
  achievementsData,
  blogPostsData,
  onOpenBlog,
  modalOpen = false
}) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const controllerRef = useRef(null);
  const modalOpenRef = useRef(modalOpen);
  modalOpenRef.current = modalOpen;

  const walls = useMemo(() => buildWallsConfig(achievementsData), [achievementsData]);

  const [isLoaded, setIsLoaded] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [activeWallIndex, setActiveWallIndex] = useState(0);
  const [inspected, setInspected] = useState(null); // { achievement, wall, certUrl }

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return undefined;

    const cancelledRef = { current: false };
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglError(true);
      setIsLoaded(true);
      return undefined;
    }

    const getStageSize = () => {
      const rect = stage.getBoundingClientRect();
      return {
        width: Math.max(300, Math.round(rect.width || stage.clientWidth || 960)),
        height: Math.max(360, Math.round(rect.height || stage.clientHeight || 560))
      };
    };

    const initSize = getStageSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initSize.width, initSize.height, false);
    renderer.setClearColor(0x080d17, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080d17);
    scene.fog = new THREE.FogExp2(0x080d17, 0.0075);

    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    const getCameraFov = (w, h) => {
      const aspect = w / Math.max(1, h);
      return aspect < 0.9 ? 62 : aspect < 1.25 ? 54 : 48;
    };

    const camera = new THREE.PerspectiveCamera(
      getCameraFov(initSize.width, initSize.height),
      initSize.width / initSize.height,
      0.25,
      80
    );

    scene.add(new THREE.AmbientLight(0xdce6f7, 0.64));

    const atriumKeyLight = new THREE.PointLight(0xfff8ee, 2.8, 38, 1.2);
    atriumKeyLight.position.set(0, 7.6, 0);
    scene.add(atriumKeyLight);

    const inspectLight = new THREE.SpotLight(0xffffff, 2.8, 18, Math.PI / 5, 0.55, 1.2);
    const inspectLightTarget = new THREE.Object3D();
    scene.add(inspectLight, inspectLightTarget);
    inspectLight.target = inspectLightTarget;

    const ROOM_HALF = 11.4;
    const ROOM_HEIGHT = 8.4;

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090e1a,
      roughness: 0.28,
      metalness: 0.35,
      envMapIntensity: 0.65
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_HALF * 2, ROOM_HALF * 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.26, 64),
      new THREE.MeshBasicMaterial({
        color: 0xb3f24f,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide
      })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.01;
    scene.add(floorRing);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(8.6, 8.65, 64),
      new THREE.MeshBasicMaterial({
        color: 0x9aaacf,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide
      })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.01;
    scene.add(outerRing);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM_HALF * 2, ROOM_HALF * 2),
      new THREE.MeshStandardMaterial({
        color: 0x060912,
        roughness: 0.85,
        metalness: 0.1
      })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = ROOM_HEIGHT;
    scene.add(ceiling);

    const trackFramePts = [
      new THREE.Vector3(-7.5, ROOM_HEIGHT - 0.05, -7.5),
      new THREE.Vector3(7.5, ROOM_HEIGHT - 0.05, -7.5),
      new THREE.Vector3(7.5, ROOM_HEIGHT - 0.05, 7.5),
      new THREE.Vector3(-7.5, ROOM_HEIGHT - 0.05, 7.5),
      new THREE.Vector3(-7.5, ROOM_HEIGHT - 0.05, -7.5)
    ];
    scene.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(trackFramePts),
        new THREE.LineBasicMaterial({ color: 0x3b4866, transparent: true, opacity: 0.5 })
      )
    );

    const wallPanelMat = new THREE.MeshStandardMaterial({
      color: 0x111a2e,
      roughness: 0.72,
      metalness: 0.22
    });
    const alcoveBackMat = new THREE.MeshStandardMaterial({
      color: 0x090f1d,
      roughness: 0.62,
      metalness: 0.28
    });
    const pilasterMat = new THREE.MeshStandardMaterial({
      color: 0x1c2842,
      roughness: 0.34,
      metalness: 0.78
    });
    const glassShelfMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.28,
      envMapIntensity: 1.6
    });

    const cornerColGeo = new THREE.BoxGeometry(0.65, ROOM_HEIGHT, 0.65);
    [
      [-ROOM_HALF + 0.32, -ROOM_HALF + 0.32],
      [ROOM_HALF - 0.32, -ROOM_HALF + 0.32],
      [ROOM_HALF - 0.32, ROOM_HALF - 0.32],
      [-ROOM_HALF + 0.32, ROOM_HALF - 0.32]
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(cornerColGeo, pilasterMat);
      col.position.set(cx, ROOM_HEIGHT / 2, cz);
      scene.add(col);
    });

    const makePerimeterLoop = (yLevel, hex, opacity) => {
      const r = ROOM_HALF - 0.08;
      const pts = [
        new THREE.Vector3(-r, yLevel, -r),
        new THREE.Vector3(r, yLevel, -r),
        new THREE.Vector3(r, yLevel, r),
        new THREE.Vector3(-r, yLevel, r),
        new THREE.Vector3(-r, yLevel, -r)
      ];
      return new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity })
      );
    };
    scene.add(makePerimeterLoop(0.03, 0x3b4866, 0.55));
    scene.add(makePerimeterLoop(ROOM_HEIGHT - 0.12, 0xb3f24f, 0.28));

    const sharedMats = createSharedTrophyMaterials();
    const trophyRecords = [];
    const hitMeshes = [];
    const assetPromises = [];

    walls.forEach((wall) => {
      const wallGroup = new THREE.Group();
      wallGroup.rotation.y = wall.yaw;
      scene.add(wallGroup);

      const wallPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(ROOM_HALF * 2, ROOM_HEIGHT),
        wallPanelMat
      );
      wallPlane.position.set(0, ROOM_HEIGHT / 2, -ROOM_HALF);
      wallGroup.add(wallPlane);

      const alcoveWidth = 14.4;
      const alcoveHeight = 5.4;
      const alcoveY = 3.1;
      const alcoveBack = new THREE.Mesh(
        new THREE.PlaneGeometry(alcoveWidth, alcoveHeight),
        alcoveBackMat
      );
      alcoveBack.position.set(0, alcoveY, -ROOM_HALF + 0.04);
      wallGroup.add(alcoveBack);

      const pilasterGeo = new THREE.BoxGeometry(0.42, ROOM_HEIGHT, 0.55);
      const leftPilaster = new THREE.Mesh(pilasterGeo, pilasterMat);
      leftPilaster.position.set(-alcoveWidth / 2 - 0.22, ROOM_HEIGHT / 2, -ROOM_HALF + 0.22);
      const rightPilaster = new THREE.Mesh(pilasterGeo, pilasterMat);
      rightPilaster.position.set(alcoveWidth / 2 + 0.22, ROOM_HEIGHT / 2, -ROOM_HALF + 0.22);
      wallGroup.add(leftPilaster, rightPilaster);

      const ledMat = new THREE.MeshBasicMaterial({ color: wall.accentHex });
      const ledGeo = new THREE.BoxGeometry(0.05, alcoveHeight, 0.06);
      const leftLed = new THREE.Mesh(ledGeo, ledMat);
      leftLed.position.set(-alcoveWidth / 2 + 0.04, alcoveY, -ROOM_HALF + 0.35);
      const rightLed = new THREE.Mesh(ledGeo, ledMat);
      rightLed.position.set(alcoveWidth / 2 - 0.04, alcoveY, -ROOM_HALF + 0.35);
      wallGroup.add(leftLed, rightLed);

      const countText = `${wall.items.length} ${wall.items.length === 1 ? 'TROPHY' : 'TROPHIES'}`;
      const signTex = createWallSignTexture(wall.kicker, wall.title, countText, wall.accentHex);
      const signMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(7.8, 1.46),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      signMesh.position.set(0, 6.72, -ROOM_HALF + 0.16);
      wallGroup.add(signMesh);

      const wallLight = new THREE.PointLight(0xfff6e8, 2.4, 16, 1.35);
      wallLight.position.set(0, 5.9, -ROOM_HALF + 2.8);
      wallGroup.add(wallLight);

      const accentWash = new THREE.PointLight(wall.accentHex, 0.8, 14, 1.5);
      accentWash.position.set(0, 1.2, -ROOM_HALF + 2.2);
      wallGroup.add(accentWash);

      const total = wall.items.length;
      const isTwoTier = total > 5;
      const shelfZ = -ROOM_HALF + 1.15;
      const shelfDepth = 1.55;

      const addGlassShelf = (yPos, shelfW) => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 0.08, shelfDepth), glassShelfMat);
        shelf.position.set(0, yPos, shelfZ);
        wallGroup.add(shelf);

        const frontStrip = new THREE.Mesh(
          new THREE.BoxGeometry(shelfW, 0.025, 0.03),
          new THREE.MeshBasicMaterial({ color: wall.accentHex, transparent: true, opacity: 0.78 })
        );
        frontStrip.position.set(0, yPos, shelfZ + shelfDepth / 2 + 0.01);
        wallGroup.add(frontStrip);
      };

      if (isTwoTier) {
        const topCount = Math.ceil(total / 2);
        const bottomCount = total - topCount;
        const topY = 3.55;
        const bottomY = 1.25;
        const topSpacing = 2.52;
        const bottomSpacing = 2.65;

        addGlassShelf(topY, 13.4);
        addGlassShelf(bottomY, 11.8);

        wall.items.forEach((item, idx) => {
          const onTop = idx < topCount;
          const rowIdx = onTop ? idx : idx - topCount;
          const rowCount = onTop ? topCount : bottomCount;
          const spacing = onTop ? topSpacing : bottomSpacing;
          const localX = (rowIdx - (rowCount - 1) / 2) * spacing;
          const localY = (onTop ? topY : bottomY) + 0.04;

          const assembly = createTrophyAssembly(item, wall.accentHex, sharedMats, cancelledRef);
          if (assembly.userData.loadPromise) assetPromises.push(assembly.userData.loadPromise);
          assembly.scale.setScalar(0.88);
          assembly.position.set(localX, localY, shelfZ);
          wallGroup.add(assembly);

          trophyRecords.push({
            id: item.id,
            wallIndex: wall.index,
            slotIndex: idx,
            achievement: item,
            assembly,
            localX,
            localY,
            localZ: shelfZ,
            wallYaw: wall.yaw,
            wall
          });
          hitMeshes.push(assembly.userData.hitMesh);
        });
      } else {
        const shelfY = 2.15;
        const spacing = total <= 2 ? 3.4 : total <= 4 ? 2.85 : 2.52;
        const shelfW = Math.max(7.2, (total - 1) * spacing + 3.0);
        addGlassShelf(shelfY, shelfW);

        wall.items.forEach((item, idx) => {
          const localX = (idx - (total - 1) / 2) * spacing;
          const localY = shelfY + 0.04;

          const assembly = createTrophyAssembly(item, wall.accentHex, sharedMats, cancelledRef);
          if (assembly.userData.loadPromise) assetPromises.push(assembly.userData.loadPromise);
          assembly.position.set(localX, localY, shelfZ);
          wallGroup.add(assembly);

          trophyRecords.push({
            id: item.id,
            wallIndex: wall.index,
            slotIndex: idx,
            achievement: item,
            assembly,
            localX,
            localY,
            localZ: shelfZ,
            wallYaw: wall.yaw,
            wall
          });
          hitMeshes.push(assembly.userData.hitMesh);
        });
      }
    });

    const markLoaded = () => {
      if (!cancelledRef.current) setIsLoaded(true);
    };
    if (assetPromises.length === 0) {
      markLoaded();
    } else {
      Promise.race([
        Promise.allSettled(assetPromises),
        new Promise((resolve) => setTimeout(resolve, 6500))
      ]).then(markLoaded);
    }

    // Polar + Dolly Critically-Damped Camera State
    let curWallIndex = 0;
    let inspectedRecord = null;
    let hoveredRecord = null;

    const OVERVIEW_FORWARD = -1.35;
    const OVERVIEW_HEIGHT = 3.55;
    const OVERVIEW_LOOK_Y = 3.35;
    const OVERVIEW_LOOK_DEPTH = 10.25;

    const camState = {
      yaw: walls[0].yaw,
      forward: OVERVIEW_FORWARD,
      lateral: 0,
      height: OVERVIEW_HEIGHT,
      lookLateral: 0,
      lookY: OVERVIEW_LOOK_Y,
      lookDepth: OVERVIEW_LOOK_DEPTH,
      mouseX: 0,
      mouseY: 0
    };

    const camTarget = { ...camState };

    const findRecordById = (id) => trophyRecords.find((r) => r.id === id) || null;

    const hideTooltip = () => {
      if (tooltipRef.current) {
        tooltipRef.current.classList.remove('is-visible');
      }
    };

    const closeInspector = () => {
      inspectedRecord = null;
      setInspected(null);
      const wall = walls[curWallIndex];
      const isTwoTier = wall.items.length > 5;
      camTarget.forward = isTwoTier ? -1.85 : OVERVIEW_FORWARD;
      camTarget.lateral = 0;
      camTarget.height = isTwoTier ? 3.45 : OVERVIEW_HEIGHT;
      camTarget.lookLateral = 0;
      camTarget.lookY = isTwoTier ? 3.18 : OVERVIEW_LOOK_Y;
      camTarget.lookDepth = OVERVIEW_LOOK_DEPTH;
    };

    const goToWall = (nextIndex) => {
      const wrapped = ((nextIndex % walls.length) + walls.length) % walls.length;
      curWallIndex = wrapped;
      setActiveWallIndex(wrapped);
      const wall = walls[wrapped];

      camTarget.yaw = camState.yaw + shortestAngleDelta(camState.yaw, wall.yaw);
      inspectedRecord = null;
      setInspected(null);
      hideTooltip();

      const isTwoTier = wall.items.length > 5;
      camTarget.forward = isTwoTier ? -1.85 : OVERVIEW_FORWARD;
      camTarget.lateral = 0;
      camTarget.height = isTwoTier ? 3.45 : OVERVIEW_HEIGHT;
      camTarget.lookLateral = 0;
      camTarget.lookY = isTwoTier ? 3.18 : OVERVIEW_LOOK_Y;
      camTarget.lookDepth = OVERVIEW_LOOK_DEPTH;
    };

    const inspectTrophy = (record) => {
      if (!record) return;
      if (record.wallIndex !== curWallIndex) {
        curWallIndex = record.wallIndex;
        setActiveWallIndex(record.wallIndex);
      }
      inspectedRecord = record;
      camTarget.yaw = camState.yaw + shortestAngleDelta(camState.yaw, record.wallYaw);

      const isNarrow = stage.clientWidth < 680;
      const trophyDepth = Math.abs(record.localZ);
      camTarget.forward = trophyDepth - (isNarrow ? 3.85 : 3.25);
      camTarget.lateral = record.localX + (isNarrow ? 0 : 0.68);
      camTarget.height = record.localY + 0.92;
      camTarget.lookLateral = record.localX + (isNarrow ? 0 : 0.56);
      camTarget.lookY = record.localY + 0.78;
      camTarget.lookDepth = trophyDepth;

      hideTooltip();
      setInspected({
        id: record.id,
        achievement: record.achievement,
        wall: record.wall,
        certUrl: record.assembly.userData?.certUrl || null
      });
    };

    const stepInspectedTrophy = (dir) => {
      if (!inspectedRecord) return;
      const wallItems = trophyRecords.filter((r) => r.wallIndex === curWallIndex);
      if (wallItems.length <= 1) return;
      const currIdx = wallItems.findIndex((r) => r.id === inspectedRecord.id);
      const nextIdx = (currIdx + dir + wallItems.length) % wallItems.length;
      inspectTrophy(wallItems[nextIdx]);
    };

    controllerRef.current = {
      goToWall,
      closeInspector,
      stepInspectedTrophy,
      prevWall: () => goToWall(curWallIndex - 1),
      nextWall: () => goToWall(curWallIndex + 1)
    };

    window.__trophyRoom = {
      goToWall,
      inspectTrophyById(id) {
        const rec = findRecordById(id);
        if (rec) inspectTrophy(rec);
      },
      closeInspector,
      getState: () => ({
        activeWallIndex: curWallIndex,
        inspectedId: inspectedRecord?.id || null,
        yaw: camState.yaw,
        forward: camState.forward
      })
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let pointerDownX = null;
    let pointerDownY = null;
    let pointerDownTime = 0;

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      pointerNdc.set(nx * 2 - 1, -(ny * 2 - 1));
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (!prefersReducedMotion) {
        camTarget.mouseX = (nx - 0.5) * 2;
        camTarget.mouseY = (ny - 0.5) * 2;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitId = hits.length > 0 ? hits[0].object.userData.trophyId : null;
      const rec = hitId ? findRecordById(hitId) : null;

      hoveredRecord = rec && rec.wallIndex === curWallIndex ? rec : null;
      canvas.style.cursor = hoveredRecord ? 'pointer' : 'grab';

      const tooltipEl = tooltipRef.current;
      if (tooltipEl) {
        if (hoveredRecord && (!inspectedRecord || inspectedRecord.id !== hoveredRecord.id)) {
          tooltipEl.textContent = hoveredRecord.achievement.title;
          tooltipEl.style.transform = `translate3d(${Math.round(px + 14)}px, ${Math.round(py - 14)}px, 0)`;
          tooltipEl.classList.add('is-visible');
        } else {
          tooltipEl.classList.remove('is-visible');
        }
      }
    };

    const onPointerLeave = () => {
      hoveredRecord = null;
      camTarget.mouseX = 0;
      camTarget.mouseY = 0;
      canvas.style.cursor = 'grab';
      hideTooltip();
    };

    const onPointerDown = (e) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      pointerDownTime = performance.now();
    };

    const onPointerUp = (e) => {
      if (pointerDownX === null) return;
      const dx = e.clientX - pointerDownX;
      const dy = e.clientY - pointerDownY;
      const elapsed = performance.now() - pointerDownTime;
      pointerDownX = null;
      pointerDownY = null;

      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2 && elapsed < 550) {
        goToWall(dx < 0 ? curWallIndex + 1 : curWallIndex - 1);
        return;
      }

      if (Math.hypot(dx, dy) < 10) {
        const rect = canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        pointerNdc.set(nx * 2 - 1, -(ny * 2 - 1));
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const rec = findRecordById(hits[0].object.userData.trophyId);
          if (rec) {
            inspectTrophy(rec);
            return;
          }
        }
        if (inspectedRecord) {
          closeInspector();
        }
      }
    };

    const onKeyDown = (e) => {
      if (modalOpenRef.current) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      if (e.key === 'Escape' && inspectedRecord) {
        e.preventDefault();
        closeInspector();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (inspectedRecord) stepInspectedTrophy(-1);
        else goToWall(curWallIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (inspectedRecord) stepInspectedTrophy(1);
        else goToWall(curWallIndex + 1);
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    document.addEventListener('keydown', onKeyDown);

    const forwardVec = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();
    const lightOffset = new THREE.Vector3(0, 1.8, 0);

    let isRunning = false;
    let rafId = null;
    let lastTime = performance.now();

    const updateCameraAndScene = (dt) => {
      const dampCam = prefersReducedMotion ? 1 : 1 - Math.exp(-6.8 * dt);
      const dampMouse = prefersReducedMotion ? 1 : 1 - Math.exp(-7.0 * dt);

      const remainingTurn = Math.abs(camTarget.yaw - camState.yaw);
      const turnPullback = prefersReducedMotion ? 0 : Math.min(1.2, remainingTurn * 0.7);

      camState.yaw += (camTarget.yaw - camState.yaw) * dampCam;
      camState.forward += (camTarget.forward - turnPullback - camState.forward) * dampCam;
      camState.lateral += (camTarget.lateral - camState.lateral) * dampCam;
      camState.height += (camTarget.height - camState.height) * dampCam;
      camState.lookLateral += (camTarget.lookLateral - camState.lookLateral) * dampCam;
      camState.lookY += (camTarget.lookY - camState.lookY) * dampCam;
      camState.lookDepth += (camTarget.lookDepth - camState.lookDepth) * dampCam;

      camState.mouseX += (camTarget.mouseX - camState.mouseX) * dampMouse;
      camState.mouseY += (camTarget.mouseY - camState.mouseY) * dampMouse;

      forwardVec.set(-Math.sin(camState.yaw), 0, -Math.cos(camState.yaw));
      rightVec.set(Math.cos(camState.yaw), 0, -Math.sin(camState.yaw));

      const parallaxLat = prefersReducedMotion
        ? 0
        : inspectedRecord
          ? camState.mouseX * 0.14
          : camState.mouseX * 0.38;
      const parallaxY = prefersReducedMotion
        ? 0
        : inspectedRecord
          ? -camState.mouseY * 0.08
          : -camState.mouseY * 0.16;

      camPos
        .set(0, camState.height + parallaxY, 0)
        .addScaledVector(forwardVec, camState.forward)
        .addScaledVector(rightVec, camState.lateral + parallaxLat);

      lookPos
        .set(0, camState.lookY, 0)
        .addScaledVector(forwardVec, camState.lookDepth)
        .addScaledVector(rightVec, camState.lookLateral);

      camera.position.copy(camPos);
      camera.lookAt(lookPos);

      inspectLight.position.copy(camPos).add(lightOffset);
      inspectLightTarget.position.copy(lookPos);

      const ringDamp = prefersReducedMotion ? 1 : 1 - Math.exp(-8 * dt);
      const swayTime = performance.now() * 0.001;
      for (const rec of trophyRecords) {
        const { sculpture, ringMat, accentMat, isGlassCert } = rec.assembly.userData;
        const isInspected = inspectedRecord?.id === rec.id;
        const isHovered = hoveredRecord?.id === rec.id;

        const targetRingIntensity = isInspected ? 1.8 : isHovered ? 1.35 : 0.5;
        const targetAccentIntensity = isInspected ? 0.85 : isHovered ? 0.62 : 0.35;
        ringMat.emissiveIntensity += (targetRingIntensity - ringMat.emissiveIntensity) * ringDamp;
        accentMat.emissiveIntensity +=
          (targetAccentIntensity - accentMat.emissiveIntensity) * ringDamp;

        if (!prefersReducedMotion) {
          if (isInspected) {
            if (isGlassCert) {
              const desiredAngle = Math.sin(swayTime * 0.7) * 0.14;
              sculpture.rotation.y += (desiredAngle - sculpture.rotation.y) * (1 - Math.exp(-5 * dt));
            } else {
              sculpture.rotation.y += dt * 0.45;
            }
          } else {
            const deltaRot = shortestAngleDelta(sculpture.rotation.y, 0);
            sculpture.rotation.y += deltaRot * (1 - Math.exp(-4.5 * dt));
          }
        } else {
          sculpture.rotation.y = 0;
        }
      }
    };

    const tick = (now) => {
      if (!isRunning || cancelledRef.current) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      updateCameraAndScene(dt);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const handleResize = () => {
      const { width, height } = getStageSize();
      camera.fov = getCameraFov(width, height);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
    };

    const resume = () => {
      if (isRunning || document.hidden || cancelledRef.current) return;
      isRunning = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const pause = () => {
      isRunning = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) pause();
      else resume();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(stage);

    updateCameraAndScene(0.016);
    renderer.render(scene, camera);
    resume();

    return () => {
      cancelledRef.current = true;
      pause();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      controllerRef.current = null;
      if (window.__trophyRoom) delete window.__trophyRoom;

      scene.traverse((obj) => {
        if (obj.geometry && !obj.userData?.isSharedGltfGeometry) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            if (m.map && !obj.userData?.isSharedGltfGeometry) m.map.dispose();
            m.dispose();
          });
        }
      });
      envRT.dispose();
      renderer.dispose();
    };
  }, [walls]);

  const activeWall = walls[activeWallIndex] || walls[0];

  const handleInspectorAction = () => {
    if (!inspected) return;
    const { achievement, certUrl } = inspected;
    const hasBlog = Boolean(achievement.blogId && blogPostsData?.[achievement.blogId]);
    if (hasBlog && onOpenBlog) {
      onOpenBlog(achievement.blogId);
      return;
    }
    const targetUrl = normalizeAssetUrl(achievement.pdfUrl || certUrl);
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getInspectorActionMeta = () => {
    if (!inspected) return null;
    const { achievement, certUrl } = inspected;
    if (achievement.blogId && blogPostsData?.[achievement.blogId]) {
      return { label: 'Read Full Story on Pit Wall', icon: 'blog' };
    }
    if (achievement.pdfUrl) {
      return { label: 'View Certificate (PDF)', icon: 'pdf' };
    }
    if (certUrl) {
      return { label: 'Open Full-Res Certificate', icon: 'cert' };
    }
    return null;
  };

  const actionMeta = getInspectorActionMeta();

  if (webglError) {
    return (
      <div className="trophy-fallback">
        <p className="mono-meta">WebGL is unavailable in this browser context.</p>
        <p>Switch to the 20-Award Ledger above to browse every trophy and certificate.</p>
      </div>
    );
  }

  return (
    <div className="trophy-room-wrapper">
      <div
        ref={stageRef}
        className="trophy-room-stage"
        role="region"
        aria-label="Interactive 3D F1 Factory Trophy Room"
      >
        {!isLoaded && (
          <div className="trophy-room-loader" role="progressbar" aria-label="Loading 3D Trophy Room">
            <div className="trophy-loader-spinner" aria-hidden="true" />
            <span className="trophy-loader-text">LOADING 3D TROPHY ROOM</span>
          </div>
        )}

        <canvas ref={canvasRef} className="trophy-room-canvas" />

        <div className="trophy-stage-topbar">
          <span className="trophy-stage-wall-pill">
            <span className="trophy-stage-dot" aria-hidden="true" />
            <span>
              Wall {String(activeWallIndex + 1).padStart(2, '0')} / 04 · {activeWall?.title}
            </span>
          </span>
          <span className="trophy-stage-hint">
            Click a trophy to inspect · Drag or ← / → to turn
          </span>
        </div>

        <div ref={tooltipRef} className="trophy-hover-tooltip" aria-hidden="true" />

        <aside
          className={`trophy-inspector${inspected ? ' is-open' : ''}`}
          aria-hidden={!inspected}
          aria-label="Trophy details"
        >
          {inspected && (
            <>
              <div className="trophy-insp-head">
                <span className="trophy-insp-category">{inspected.wall.title}</span>
                <button
                  type="button"
                  className="trophy-insp-close"
                  onClick={() => controllerRef.current?.closeInspector()}
                  aria-label="Back to wall overview"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Wall</span>
                </button>
              </div>

              <h3 className="trophy-insp-title">{inspected.achievement.title}</h3>
              <p className="trophy-insp-date">{inspected.achievement.date}</p>
              <p className="trophy-insp-desc">{inspected.achievement.description}</p>

              {actionMeta && (
                <button
                  type="button"
                  className="trophy-insp-action"
                  onClick={handleInspectorAction}
                >
                  {actionMeta.icon === 'blog' ? (
                    <BookOpen size={15} aria-hidden="true" />
                  ) : (
                    <FileText size={15} aria-hidden="true" />
                  )}
                  <span>{actionMeta.label}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              )}

              <div className="trophy-insp-nav">
                <button
                  type="button"
                  className="trophy-insp-step"
                  onClick={() => controllerRef.current?.stepInspectedTrophy(-1)}
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                  <span>Prev Trophy</span>
                </button>
                <button
                  type="button"
                  className="trophy-insp-step"
                  onClick={() => controllerRef.current?.stepInspectedTrophy(1)}
                >
                  <span>Next Trophy</span>
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </aside>

        <div className="trophy-wall-hud" role="toolbar" aria-label="Trophy room walls">
          <button
            type="button"
            className="trophy-wall-arrow"
            onClick={() => controllerRef.current?.prevWall()}
            aria-label="Previous wall"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>

          <div className="trophy-wall-tabs">
            {walls.map((w, idx) => (
              <button
                key={w.id}
                type="button"
                className={`trophy-wall-tab${idx === activeWallIndex ? ' is-active' : ''}`}
                aria-pressed={idx === activeWallIndex}
                onClick={() => controllerRef.current?.goToWall(idx)}
              >
                <span className="trophy-wall-tab-name">{w.shortLabel}</span>
                <span className="trophy-wall-tab-count">{w.items.length}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="trophy-wall-arrow"
            onClick={() => controllerRef.current?.nextWall()}
            aria-label="Next wall"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
