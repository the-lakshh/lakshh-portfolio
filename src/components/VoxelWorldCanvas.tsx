import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BIOMES,
  CERTIFICATES,
  type BiomeId,
  type GalleryPhoto,
} from '../data/portfolioData';
import {
  buildVoxelWorld,
  type InteractionAction,
  type WorldRefs,
} from '../three/voxelModels';
import { createPhotoCanvasTexture, createVoxelTextures } from '../three/voxelTextures';

interface VoxelWorldCanvasProps {
  activeBiome: BiomeId;
  isNight: boolean;
  prefersReducedMotion: boolean;
  galleryPhotos: GalleryPhoto[];
  moveVectorRef: React.MutableRefObject<{ x: number; z: number }>;
  onInteract: (action: InteractionAction) => void;
  onHoverLabel: (label: string | null) => void;
}

const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _daySky = new THREE.Color(0xbae6fd);
const _nightSky = new THREE.Color(0x0b1120);
const _dayAmbientSky = new THREE.Color(0xbae6fd);
const _dayAmbientGround = new THREE.Color(0x3f6212);
const _nightAmbientSky = new THREE.Color(0x1e293b);
const _nightAmbientGround = new THREE.Color(0x0f172a);
const _currentBg = new THREE.Color(0xbae6fd);

export function VoxelWorldCanvas({
  activeBiome,
  isNight,
  prefersReducedMotion,
  galleryPhotos,
  moveVectorRef,
  onInteract,
  onHoverLabel,
}: VoxelWorldCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const activeBiomeRef = useRef<BiomeId>(activeBiome);
  const isNightRef = useRef<boolean>(isNight);
  const reducedMotionRef = useRef<boolean>(prefersReducedMotion);
  const galleryPhotosRef = useRef<GalleryPhoto[]>(galleryPhotos);
  const onInteractRef = useRef(onInteract);
  const onHoverLabelRef = useRef(onHoverLabel);
  const worldRef = useRef<WorldRefs | null>(null);
  const maxAnisotropyRef = useRef<number>(1);
  const cameraTransitionActiveRef = useRef<boolean>(true);
  const needsRenderRef = useRef<boolean>(true);

  useEffect(() => {
    activeBiomeRef.current = activeBiome;
    cameraTransitionActiveRef.current = true;
    needsRenderRef.current = true;
  }, [activeBiome]);

  useEffect(() => {
    isNightRef.current = isNight;
    needsRenderRef.current = true;
  }, [isNight]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  useEffect(() => {
    onInteractRef.current = onInteract;
    onHoverLabelRef.current = onHoverLabel;
  }, [onInteract, onHoverLabel]);

  // Sync gallery photos onto 3D wall frames
  useEffect(() => {
    galleryPhotosRef.current = galleryPhotos;
    const world = worldRef.current;
    if (!world) return;
    galleryPhotos.forEach((photo) => {
      if (!photo.dataUri) return;
      const mesh = world.galleryPlanes.get(photo.id);
      if (!mesh || mesh.userData.loadedDataUri === photo.dataUri) return;
      mesh.userData.loadedDataUri = photo.dataUri;
      void createPhotoCanvasTexture(
        photo.dataUri,
        maxAnisotropyRef.current,
        photo.isHero ? '#fbbf24' : '#d97706',
        `${photo.slot}/11`,
      )
        .then((tex) => {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.map = tex;
          mat.needsUpdate = true;
          world.disposables.textures.push(tex);
          needsRenderRef.current = true;
        })
        .catch(() => {
          // Keep blocky "Add photo" placeholder texture if image fails
        });
    });
  }, [galleryPhotos]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    maxAnisotropyRef.current = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = _currentBg.copy(isNightRef.current ? _nightSky : _daySky);
    scene.fog = new THREE.FogExp2(scene.background.getHex(), 0.0115);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.2, 240);
    const startBiome = BIOMES.find((b) => b.id === activeBiomeRef.current) || BIOMES[0];
    camera.position.set(
      startBiome.position[0] + startBiome.cameraOffset[0],
      startBiome.position[1] + startBiome.cameraOffset[1],
      startBiome.position[2] + startBiome.cameraOffset[2],
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.2;
    controls.target.set(
      startBiome.position[0] + startBiome.lookAtOffset[0],
      startBiome.position[1] + startBiome.lookAtOffset[1],
      startBiome.position[2] + startBiome.lookAtOffset[2],
    );
    controls.update();

    controls.addEventListener('start', () => {
      cameraTransitionActiveRef.current = false;
      needsRenderRef.current = true;
    });
    controls.addEventListener('change', () => {
      needsRenderRef.current = true;
    });

    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x3f6212, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(22, 34, 24);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 120;
    const d = 48;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    rimLight.position.set(-20, 14, -22);
    scene.add(rimLight);

    const textures = createVoxelTextures(maxAnisotropyRef.current);
    const world = buildVoxelWorld(scene, textures, isSoftwareGl);
    worldRef.current = world;

    // Load initial 11 gallery photos & 2 Guild Hall certificates onto 3D frames
    galleryPhotosRef.current.forEach((photo) => {
      if (!photo.dataUri) return;
      const mesh = world.galleryPlanes.get(photo.id);
      if (!mesh) return;
      mesh.userData.loadedDataUri = photo.dataUri;
      void createPhotoCanvasTexture(
        photo.dataUri,
        maxAnisotropyRef.current,
        photo.isHero ? '#fbbf24' : '#d97706',
        `${photo.slot}/11`,
      )
        .then((tex) => {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.map = tex;
          mat.needsUpdate = true;
          world.disposables.textures.push(tex);
          needsRenderRef.current = true;
        })
        .catch(() => {
          // Keep fallback texture
        });
    });

    CERTIFICATES.forEach((cert) => {
      if (!cert.dataUri) return;
      const mesh = world.certificatePlanes.get(cert.id);
      if (!mesh) return;
      void createPhotoCanvasTexture(cert.dataUri, maxAnisotropyRef.current, '#0ea5e9')
        .then((tex) => {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.map = tex;
          mat.needsUpdate = true;
          world.disposables.textures.push(tex);
          needsRenderRef.current = true;
        })
        .catch(() => {
          // Keep "Add certificate" fallback texture
        });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverTime = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 7) return;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(world.clickables, true);
      if (hits.length > 0) {
        const action = hits[0].object.userData.interaction as InteractionAction | undefined;
        if (action) {
          onInteractRef.current(action);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 60) return;
      lastHoverTime = now;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(world.clickables, true);
      if (hits.length > 0) {
        const label = hits[0].object.userData.label as string | undefined;
        renderer.domElement.style.cursor = 'pointer';
        onHoverLabelRef.current(label || null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        onHoverLabelRef.current(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      needsRenderRef.current = true;
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const reduced = reducedMotionRef.current;

      const night = isNightRef.current;
      const targetSky = night ? _nightSky : _daySky;
      const lerpAlpha = reduced ? 1 : Math.min(1, delta * 3.5);
      _currentBg.lerp(targetSky, lerpAlpha);
      (scene.background as THREE.Color).copy(_currentBg);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_currentBg);
      }
      hemiLight.color.lerp(night ? _nightAmbientSky : _dayAmbientSky, lerpAlpha);
      hemiLight.groundColor.lerp(night ? _nightAmbientGround : _dayAmbientGround, lerpAlpha);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, night ? 0.55 : 0.88, lerpAlpha);
      keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, night ? 0.42 : 1.45, lerpAlpha);
      world.starsMesh.visible = night;
      world.lanternLights.forEach((light) => {
        light.intensity = THREE.MathUtils.lerp(light.intensity, night ? 2.4 : 0, lerpAlpha);
      });

      if (cameraTransitionActiveRef.current) {
        const b = BIOMES.find((item) => item.id === activeBiomeRef.current) || BIOMES[0];
        _targetCamPos.set(
          b.position[0] + b.cameraOffset[0],
          b.position[1] + b.cameraOffset[1],
          b.position[2] + b.cameraOffset[2],
        );
        _targetLookAt.set(
          b.position[0] + b.lookAtOffset[0],
          b.position[1] + b.lookAtOffset[1],
          b.position[2] + b.lookAtOffset[2],
        );

        if (reduced) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetLookAt);
          cameraTransitionActiveRef.current = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 5.0, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 5.0, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 5.0, delta);
          if (camera.position.distanceTo(_targetCamPos) < 0.08) {
            cameraTransitionActiveRef.current = false;
          }
        }
      }

      const kx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
      const kz = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
      const mx = THREE.MathUtils.clamp(kx + moveVectorRef.current.x, -1, 1);
      const mz = THREE.MathUtils.clamp(kz + moveVectorRef.current.z, -1, 1);

      if (Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05) {
        cameraTransitionActiveRef.current = false;
        camera.getWorldDirection(_forward);
        _forward.y = 0;
        _forward.normalize();
        _right.crossVectors(_forward, camera.up).normalize();

        _moveDelta
          .set(0, 0, 0)
          .addScaledVector(_right, mx)
          .addScaledVector(_forward, -mz)
          .normalize()
          .multiplyScalar(delta * 8.5);

        const nextX = THREE.MathUtils.clamp(world.avatarGroup.position.x + _moveDelta.x, -42, 42);
        const nextZ = THREE.MathUtils.clamp(world.avatarGroup.position.z + _moveDelta.z, -42, 42);
        const dx = nextX - world.avatarGroup.position.x;
        const dz = nextZ - world.avatarGroup.position.z;

        world.avatarGroup.position.x = nextX;
        world.avatarGroup.position.z = nextZ;
        world.avatarGroup.rotation.y = Math.atan2(dx, dz);

        camera.position.x += dx;
        camera.position.z += dz;
        controls.target.x += dx;
        controls.target.z += dz;
      }

      if (!reduced) {
        world.wavingArm.rotation.z = -0.45 + Math.sin(elapsed * 4.2) * 0.28;
        world.secretBlock.rotation.y = elapsed * 0.9;
        world.secretBlock.position.y = Math.sin(elapsed * 2.4) * 0.14;
        world.portalCores.forEach((core, idx) => {
          const mat = core.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = 0.72 + Math.sin(elapsed * 2.8 + idx) * 0.18;
        });
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      textures.dispose();
      world.disposables.geometries.forEach((g) => g.dispose());
      world.disposables.materials.forEach((m) => m.dispose());
      world.disposables.textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [moveVectorRef]);

  if (webglUnavailable) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900 p-6 text-center text-slate-100">
        <p className="font-pixel text-sm text-teal-400">3D WebGL Viewport Unavailable</p>
        <p className="mt-3 max-w-md text-sm text-slate-300">
          Your browser or graphics context paused WebGL rendering. Switch to Recruiter Mode above for the complete readable portfolio.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full touch-none select-none"
      aria-label="Interactive 3D Voxel Portfolio World"
    />
  );
}
