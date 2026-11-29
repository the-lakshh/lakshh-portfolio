import * as THREE from 'three';
import {
  ACHIEVEMENTS,
  BIOMES,
  CERTIFICATES,
  DEFAULT_GALLERY_PHOTOS,
  EXPERIENCE_ROLES,
  PROJECTS,
  type BiomeId,
} from '../data/portfolioData';
import { createSignTexture, type VoxelTextureSet } from './voxelTextures';

export type InteractionAction =
  | { type: 'biome'; biomeId: BiomeId }
  | { type: 'project'; projectId: string }
  | { type: 'skills'; group?: string }
  | { type: 'gallery'; photoId: string }
  | { type: 'experience'; roleId: string }
  | { type: 'certificate'; certId: string }
  | { type: 'achievement'; achievementId: string }
  | { type: 'about' }
  | { type: 'contact' }
  | { type: 'secret' };

export interface WorldRefs {
  avatarGroup: THREE.Group;
  wavingArm: THREE.Group;
  portalCores: THREE.Mesh[];
  secretBlock: THREE.Group;
  galleryPlanes: Map<string, THREE.Mesh>;
  certificatePlanes: Map<string, THREE.Mesh>;
  clickables: THREE.Object3D[];
  lanternLights: THREE.PointLight[];
  cloudsMesh: THREE.InstancedMesh;
  starsMesh: THREE.InstancedMesh;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function registerInteractable(
  obj: THREE.Object3D,
  action: InteractionAction,
  label: string,
  clickables: THREE.Object3D[],
) {
  obj.userData.interaction = action;
  obj.userData.label = label;
  obj.traverse((child) => {
    child.userData.interaction = action;
    child.userData.label = label;
  });
  clickables.push(obj);
}

function makeMat(
  params: THREE.MeshStandardMaterialParameters,
  disposables: WorldRefs['disposables'],
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial(params);
  disposables.materials.push(mat);
  return mat;
}

function makeBox(
  w: number,
  h: number,
  d: number,
  disposables: WorldRefs['disposables'],
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(w, h, d);
  disposables.geometries.push(geo);
  return geo;
}

/**
 * Lakshmi's blocky voxel avatar: dark hair, teal hoodie, voxel laptop in left hand,
 * right arm pivoted at shoulder for friendly waving. Bottom-center pivot at y=0.
 */
export function createLakshmiAvatar(disposables: WorldRefs['disposables']): {
  group: THREE.Group;
  wavingArm: THREE.Group;
} {
  const group = new THREE.Group();

  const skinMat = makeMat({ color: 0xe6b89c, roughness: 0.78, metalness: 0.02 }, disposables);
  const hairMat = makeMat({ color: 0x1e1b18, roughness: 0.85, metalness: 0.05 }, disposables);
  const hoodieMat = makeMat({ color: 0x0d9488, roughness: 0.75, metalness: 0.05 }, disposables);
  const hoodieTrimMat = makeMat({ color: 0x14b8a6, roughness: 0.45, metalness: 0.1 }, disposables);
  const pantsMat = makeMat({ color: 0x1e293b, roughness: 0.82, metalness: 0.04 }, disposables);
  const shoeMat = makeMat({ color: 0xf8fafc, roughness: 0.5, metalness: 0.08 }, disposables);
  const eyeMat = makeMat({ color: 0x0f172a, roughness: 0.2, metalness: 0.1 }, disposables);
  const laptopBodyMat = makeMat({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 }, disposables);
  const laptopScreenMat = makeMat(
    { color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.15 },
    disposables,
  );

  // Legs + Sneakers
  const legGeo = makeBox(0.32, 0.75, 0.34, disposables);
  const shoeGeo = makeBox(0.34, 0.16, 0.42, disposables);

  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.2, 0.52, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.2, 0.52, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.2, 0.08, 0.04);
  leftShoe.castShadow = true;
  group.add(leftShoe);

  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.2, 0.08, 0.04);
  rightShoe.castShadow = true;
  group.add(rightShoe);

  // Teal Hoodie Torso
  const torso = new THREE.Mesh(makeBox(0.84, 0.92, 0.46, disposables), hoodieMat);
  torso.position.set(0, 1.36, 0);
  torso.castShadow = true;
  group.add(torso);

  const pocket = new THREE.Mesh(makeBox(0.56, 0.26, 0.06, disposables), hoodieTrimMat);
  pocket.position.set(0, 1.08, 0.24);
  group.add(pocket);

  const hoodBack = new THREE.Mesh(makeBox(0.74, 0.24, 0.24, disposables), hoodieTrimMat);
  hoodBack.position.set(0, 1.76, -0.22);
  group.add(hoodBack);

  // Head + Hair + Glasses/Eyes
  const head = new THREE.Mesh(makeBox(0.68, 0.68, 0.68, disposables), skinMat);
  head.position.set(0, 2.18, 0);
  head.castShadow = true;
  group.add(head);

  const hairTop = new THREE.Mesh(makeBox(0.74, 0.22, 0.74, disposables), hairMat);
  hairTop.position.set(0, 2.52, -0.02);
  hairTop.castShadow = true;
  group.add(hairTop);

  const hairBack = new THREE.Mesh(makeBox(0.74, 0.72, 0.22, disposables), hairMat);
  hairBack.position.set(0, 2.14, -0.28);
  hairBack.castShadow = true;
  group.add(hairBack);

  const eyeGeo = makeBox(0.1, 0.1, 0.04, disposables);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.15, 2.2, 0.34);
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.15, 2.2, 0.34);
  group.add(rightEye);

  // Left Arm holding Laptop
  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(-0.56, 1.72, 0);
  const leftArmMesh = new THREE.Mesh(makeBox(0.26, 0.76, 0.26, disposables), hoodieMat);
  leftArmMesh.position.set(0, -0.32, 0.16);
  leftArmMesh.rotation.x = -0.65;
  leftArmMesh.castShadow = true;
  leftArmGroup.add(leftArmMesh);

  const laptopBase = new THREE.Mesh(makeBox(0.56, 0.06, 0.42, disposables), laptopBodyMat);
  laptopBase.position.set(0.18, -0.58, 0.52);
  laptopBase.rotation.y = 0.25;
  leftArmGroup.add(laptopBase);

  const laptopLid = new THREE.Mesh(makeBox(0.56, 0.38, 0.05, disposables), laptopBodyMat);
  laptopLid.position.set(0.14, -0.4, 0.33);
  laptopLid.rotation.y = 0.25;
  laptopLid.rotation.x = -0.25;
  leftArmGroup.add(laptopLid);

  const laptopScreen = new THREE.Mesh(makeBox(0.46, 0.28, 0.02, disposables), laptopScreenMat);
  laptopScreen.position.set(0.15, -0.4, 0.355);
  laptopScreen.rotation.y = 0.25;
  laptopScreen.rotation.x = -0.25;
  leftArmGroup.add(laptopScreen);

  group.add(leftArmGroup);

  // Right Arm (Pivoted at shoulder for waving)
  const wavingArm = new THREE.Group();
  wavingArm.position.set(0.56, 1.72, 0);
  const rightArmMesh = new THREE.Mesh(makeBox(0.26, 0.78, 0.26, disposables), hoodieMat);
  rightArmMesh.position.set(0, 0.28, 0);
  rightArmMesh.castShadow = true;
  wavingArm.add(rightArmMesh);

  const rightHand = new THREE.Mesh(makeBox(0.22, 0.2, 0.22, disposables), skinMat);
  rightHand.position.set(0, 0.72, 0);
  wavingArm.add(rightHand);

  wavingArm.rotation.z = -0.45;
  group.add(wavingArm);

  return { group, wavingArm };
}

function createBiomePortal(
  label: string,
  subtitle: string,
  accentHex: string,
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
): { group: THREE.Group; core: THREE.Mesh } {
  const group = new THREE.Group();
  const pillarMat = makeMat(
    { map: textures.obsidianRune, roughness: 0.45, metalness: 0.3 },
    disposables,
  );
  const plinthMat = makeMat({ map: textures.stoneTile, roughness: 0.85 }, disposables);
  const woodMat = makeMat({ map: textures.woodPlank, roughness: 0.8 }, disposables);
  const accentColor = new THREE.Color(accentHex);
  const coreMat = makeMat(
    {
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.78,
      roughness: 0.2,
    },
    disposables,
  );

  const base = new THREE.Mesh(makeBox(2.4, 0.3, 1.2, disposables), plinthMat);
  base.position.set(0, 0.15, 0);
  base.receiveShadow = true;
  group.add(base);

  const pillarGeo = makeBox(0.45, 2.6, 0.55, disposables);
  const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
  leftPillar.position.set(-0.85, 1.6, 0);
  leftPillar.castShadow = true;
  group.add(leftPillar);

  const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
  rightPillar.position.set(0.85, 1.6, 0);
  rightPillar.castShadow = true;
  group.add(rightPillar);

  const lintel = new THREE.Mesh(makeBox(2.2, 0.45, 0.6, disposables), pillarMat);
  lintel.position.set(0, 3.05, 0);
  lintel.castShadow = true;
  group.add(lintel);

  const core = new THREE.Mesh(makeBox(1.22, 2.45, 0.14, disposables), coreMat);
  core.position.set(0, 1.55, 0);
  group.add(core);

  const post = new THREE.Mesh(makeBox(0.18, 1.1, 0.18, disposables), woodMat);
  post.position.set(1.5, 0.55, 0.45);
  post.castShadow = true;
  group.add(post);

  const signTex = createSignTexture(label, subtitle, accentHex);
  disposables.textures.push(signTex);
  const signFaceMat = makeMat({ map: signTex, roughness: 0.6 }, disposables);
  const signBoard = new THREE.Mesh(makeBox(1.5, 0.75, 0.12, disposables), [
    woodMat,
    woodMat,
    woodMat,
    woodMat,
    signFaceMat,
    woodMat,
  ]);
  signBoard.position.set(1.5, 1.25, 0.45);
  signBoard.castShadow = true;
  group.add(signBoard);

  return { group, core };
}

function createAboutHouse(
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
): THREE.Group {
  const house = new THREE.Group();
  const wallMat = makeMat({ color: 0xfef3c7, roughness: 0.85 }, disposables);
  const beamMat = makeMat({ map: textures.woodPlank, roughness: 0.8 }, disposables);
  const roofMat = makeMat({ map: textures.roofTile, roughness: 0.7 }, disposables);
  const glassMat = makeMat(
    { color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.3 },
    disposables,
  );
  const stoneMat = makeMat({ map: textures.stoneTile, roughness: 0.9 }, disposables);

  const foundation = new THREE.Mesh(makeBox(6.8, 0.4, 5.8, disposables), stoneMat);
  foundation.position.set(0, 0.2, 0);
  foundation.receiveShadow = true;
  house.add(foundation);

  const body = new THREE.Mesh(makeBox(6.0, 3.2, 5.0, disposables), wallMat);
  body.position.set(0, 2.0, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(body);

  const beamGeo = makeBox(0.36, 3.3, 0.36, disposables);
  [
    [-2.95, -2.45],
    [2.95, -2.45],
    [-2.95, 2.45],
    [2.95, 2.45],
  ].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(beamGeo, beamMat);
    b.position.set(bx, 2.05, bz);
    b.castShadow = true;
    house.add(b);
  });

  const roof1 = new THREE.Mesh(makeBox(6.8, 0.65, 5.8, disposables), roofMat);
  roof1.position.set(0, 3.9, 0);
  roof1.castShadow = true;
  house.add(roof1);

  const roof2 = new THREE.Mesh(makeBox(5.2, 0.65, 4.2, disposables), roofMat);
  roof2.position.set(0, 4.55, 0);
  roof2.castShadow = true;
  house.add(roof2);

  const roof3 = new THREE.Mesh(makeBox(3.4, 0.6, 2.6, disposables), roofMat);
  roof3.position.set(0, 5.15, 0);
  roof3.castShadow = true;
  house.add(roof3);

  const chimney = new THREE.Mesh(makeBox(0.8, 1.8, 0.8, disposables), stoneMat);
  chimney.position.set(-1.8, 5.0, -0.8);
  chimney.castShadow = true;
  house.add(chimney);

  const door = new THREE.Mesh(makeBox(1.1, 2.1, 0.16, disposables), beamMat);
  door.position.set(0, 1.45, 2.52);
  house.add(door);

  const winGeo = makeBox(1.1, 1.0, 0.14, disposables);
  const winL = new THREE.Mesh(winGeo, glassMat);
  winL.position.set(-1.7, 2.1, 2.52);
  house.add(winL);

  const winR = new THREE.Mesh(winGeo, glassMat);
  winR.position.set(1.7, 2.1, 2.52);
  house.add(winR);

  return house;
}

function createQuestBoard(
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
  clickables: THREE.Object3D[],
): THREE.Group {
  const board = new THREE.Group();
  const woodMat = makeMat({ map: textures.woodPlank, roughness: 0.8 }, disposables);
  const backMat = makeMat({ color: 0x451a03, roughness: 0.9 }, disposables);
  const stoneMat = makeMat({ map: textures.stoneTile, roughness: 0.88 }, disposables);

  const base = new THREE.Mesh(makeBox(9.5, 0.35, 3.0, disposables), stoneMat);
  base.position.set(0, 0.175, 0);
  base.receiveShadow = true;
  board.add(base);

  const postGeo = makeBox(0.45, 4.6, 0.45, disposables);
  const pL = new THREE.Mesh(postGeo, woodMat);
  pL.position.set(-4.3, 2.4, 0);
  pL.castShadow = true;
  board.add(pL);

  const pR = new THREE.Mesh(postGeo, woodMat);
  pR.position.set(4.3, 2.4, 0);
  pR.castShadow = true;
  board.add(pR);

  const topBeam = new THREE.Mesh(makeBox(9.4, 0.5, 0.7, disposables), woodMat);
  topBeam.position.set(0, 4.7, 0);
  topBeam.castShadow = true;
  board.add(topBeam);

  const backing = new THREE.Mesh(makeBox(8.2, 3.4, 0.24, disposables), backMat);
  backing.position.set(0, 2.7, 0);
  backing.castShadow = true;
  board.add(backing);

  const positions: [number, number][] = [
    [-2.0, 3.45],
    [2.0, 3.45],
    [-2.0, 1.9],
    [2.0, 1.9],
  ];

  PROJECTS.forEach((proj, idx) => {
    const [px, py] = positions[idx];
    const tex = createSignTexture(proj.title, proj.subtitle, '#f59e0b');
    disposables.textures.push(tex);
    const cardMat = makeMat({ map: tex, roughness: 0.55 }, disposables);
    const card = new THREE.Mesh(makeBox(3.4, 1.25, 0.18, disposables), cardMat);
    card.position.set(px, py, 0.18);
    card.castShadow = true;
    registerInteractable(
      card,
      { type: 'project', projectId: proj.id },
      `Quest: ${proj.title}`,
      clickables,
    );
    board.add(card);
  });

  return board;
}

function createInventoryCave(
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
  clickables: THREE.Object3D[],
): THREE.Group {
  const cave = new THREE.Group();
  const stoneMat = makeMat({ map: textures.stoneTile, roughness: 0.9 }, disposables);
  const mossMat = makeMat({ map: textures.grassTop, roughness: 0.85 }, disposables);
  const woodMat = makeMat({ map: textures.woodPlank, roughness: 0.78 }, disposables);
  const goldMat = makeMat({ color: 0xfbbf24, roughness: 0.3, metalness: 0.8 }, disposables);

  const floor = new THREE.Mesh(makeBox(9.2, 0.35, 7.0, disposables), stoneMat);
  floor.position.set(0, 0.175, 0);
  floor.receiveShadow = true;
  cave.add(floor);

  const backWall = new THREE.Mesh(makeBox(8.4, 4.4, 1.2, disposables), stoneMat);
  backWall.position.set(0, 2.4, -2.8);
  backWall.castShadow = true;
  cave.add(backWall);

  const pillarL = new THREE.Mesh(makeBox(1.4, 4.2, 4.4, disposables), stoneMat);
  pillarL.position.set(-3.6, 2.3, -0.6);
  pillarL.castShadow = true;
  cave.add(pillarL);

  const pillarR = new THREE.Mesh(makeBox(1.4, 4.2, 4.4, disposables), stoneMat);
  pillarR.position.set(3.6, 2.3, -0.6);
  pillarR.castShadow = true;
  cave.add(pillarR);

  const roof = new THREE.Mesh(makeBox(8.8, 1.1, 4.8, disposables), stoneMat);
  roof.position.set(0, 4.7, -0.8);
  roof.castShadow = true;
  cave.add(roof);

  const mossCap = new THREE.Mesh(makeBox(9.0, 0.32, 5.0, disposables), mossMat);
  mossCap.position.set(0, 5.4, -0.8);
  cave.add(mossCap);

  const groups = [
    { name: 'Build', color: '#3b82f6', x: -2.1, z: 0.8 },
    { name: 'Data', color: '#8b5cf6', x: -0.7, z: 0.2 },
    { name: 'Ship', color: '#10b981', x: 0.7, z: 0.2 },
    { name: 'AI / Automation', color: '#f59e0b', x: 2.1, z: 0.8 },
  ];

  groups.forEach((g) => {
    const chest = new THREE.Group();
    chest.position.set(g.x, 0.35, g.z);

    const chestBase = new THREE.Mesh(makeBox(1.05, 0.65, 0.85, disposables), woodMat);
    chestBase.position.y = 0.325;
    chestBase.castShadow = true;
    chest.add(chestBase);

    const lidMat = makeMat({ color: new THREE.Color(g.color), roughness: 0.5 }, disposables);
    const chestLid = new THREE.Mesh(makeBox(1.08, 0.25, 0.88, disposables), lidMat);
    chestLid.position.y = 0.76;
    chestLid.castShadow = true;
    chest.add(chestLid);

    const latch = new THREE.Mesh(makeBox(0.22, 0.24, 0.1, disposables), goldMat);
    latch.position.set(0, 0.62, 0.45);
    chest.add(latch);

    registerInteractable(
      chest,
      { type: 'skills', group: g.name },
      `Inspect ${g.name} Chest`,
      clickables,
    );
    cave.add(chest);
  });

  return cave;
}

/**
 * Guild Hall (#experience): Technical Wing (left, with framed certificates) & Non-Technical Wing (right)
 */
function createGuildHall(
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
  clickables: THREE.Object3D[],
  certificatePlanes: Map<string, THREE.Mesh>,
): THREE.Group {
  const hall = new THREE.Group();
  const stoneMat = makeMat({ map: textures.stoneTile, roughness: 0.88 }, disposables);
  const woodMat = makeMat({ map: textures.woodPlank, roughness: 0.78 }, disposables);
  const techBannerMat = makeMat({ color: 0x0284c7, roughness: 0.55 }, disposables);
  const nonTechBannerMat = makeMat({ color: 0xd97706, roughness: 0.55 }, disposables);

  // Grand Guild Hall Floor & Back Wall
  const floor = new THREE.Mesh(makeBox(14.0, 0.35, 8.0, disposables), stoneMat);
  floor.position.set(0, 0.175, 0);
  floor.receiveShadow = true;
  hall.add(floor);

  const backWall = new THREE.Mesh(makeBox(13.2, 4.8, 0.9, disposables), stoneMat);
  backWall.position.set(0, 2.5, -3.2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  hall.add(backWall);

  // Center Divider Pillar + Guild Roof Crest
  const centerPillar = new THREE.Mesh(makeBox(0.9, 5.2, 1.4, disposables), woodMat);
  centerPillar.position.set(0, 2.7, -2.9);
  centerPillar.castShadow = true;
  hall.add(centerPillar);

  const techHeaderTex = createSignTexture('TECHNICAL WING', 'Engineering & AI', '#0ea5e9');
  disposables.textures.push(techHeaderTex);
  const techHeader = new THREE.Mesh(
    makeBox(4.8, 0.9, 0.2, disposables),
    makeMat({ map: techHeaderTex, roughness: 0.5 }, disposables),
  );
  techHeader.position.set(-3.4, 4.3, -2.65);
  hall.add(techHeader);

  const nonTechHeaderTex = createSignTexture('NON-TECH WING', 'Leadership & Ops', '#f59e0b');
  disposables.textures.push(nonTechHeaderTex);
  const nonTechHeader = new THREE.Mesh(
    makeBox(4.8, 0.9, 0.2, disposables),
    makeMat({ map: nonTechHeaderTex, roughness: 0.5 }, disposables),
  );
  nonTechHeader.position.set(3.4, 4.3, -2.65);
  hall.add(nonTechHeader);

  // Role Doors / Banners
  const techRoles = EXPERIENCE_ROLES.filter((r) => r.wing === 'technical');
  const nonTechRoles = EXPERIENCE_ROLES.filter((r) => r.wing === 'non-technical');

  techRoles.forEach((role, idx) => {
    const dx = -4.6 + idx * 2.5;
    const doorGroup = new THREE.Group();
    doorGroup.position.set(dx, 0.35, -2.55);

    const frame = new THREE.Mesh(makeBox(1.8, 2.8, 0.25, disposables), woodMat);
    frame.position.y = 1.4;
    frame.castShadow = true;
    doorGroup.add(frame);

    const bannerTex = createSignTexture(role.role, role.organization, '#38bdf8');
    disposables.textures.push(bannerTex);
    const doorPanel = new THREE.Mesh(
      makeBox(1.45, 2.4, 0.28, disposables),
      makeMat({ map: bannerTex, roughness: 0.45 }, disposables),
    );
    doorPanel.position.y = 1.35;
    doorGroup.add(doorPanel);

    const crest = new THREE.Mesh(makeBox(0.5, 0.22, 0.32, disposables), techBannerMat);
    crest.position.y = 2.85;
    doorGroup.add(crest);

    registerInteractable(
      doorGroup,
      { type: 'experience', roleId: role.id },
      `Technical Role: ${role.role}`,
      clickables,
    );
    hall.add(doorGroup);
  });

  nonTechRoles.forEach((role, idx) => {
    const dx = 2.1 + idx * 2.5;
    const doorGroup = new THREE.Group();
    doorGroup.position.set(dx, 0.35, -2.55);

    const frame = new THREE.Mesh(makeBox(1.8, 2.8, 0.25, disposables), woodMat);
    frame.position.y = 1.4;
    frame.castShadow = true;
    doorGroup.add(frame);

    const bannerTex = createSignTexture(role.role, role.organization, '#fbbf24');
    disposables.textures.push(bannerTex);
    const doorPanel = new THREE.Mesh(
      makeBox(1.45, 2.4, 0.28, disposables),
      makeMat({ map: bannerTex, roughness: 0.45 }, disposables),
    );
    doorPanel.position.y = 1.35;
    doorGroup.add(doorPanel);

    const crest = new THREE.Mesh(makeBox(0.5, 0.22, 0.32, disposables), nonTechBannerMat);
    crest.position.y = 2.85;
    doorGroup.add(crest);

    registerInteractable(
      doorGroup,
      { type: 'experience', roleId: role.id },
      `Non-Technical Role: ${role.role}`,
      clickables,
    );
    hall.add(doorGroup);
  });

  // Framed Certificates mounted on Technical Wing pedestals in front-left
  CERTIFICATES.forEach((cert, idx) => {
    const cx = -5.0 + idx * 2.6;
    const certGroup = new THREE.Group();
    certGroup.position.set(cx, 1.35, 1.3);

    const ped = new THREE.Mesh(makeBox(1.4, 0.9, 0.8, disposables), stoneMat);
    ped.position.y = -0.9;
    ped.castShadow = true;
    certGroup.add(ped);

    const frame = new THREE.Mesh(makeBox(2.0, 1.45, 0.14, disposables), woodMat);
    frame.castShadow = true;
    certGroup.add(frame);

    const planeMat = makeMat({ map: textures.addCertFrame, roughness: 0.4 }, disposables);
    const plane = new THREE.Mesh(makeBox(1.78, 1.24, 0.06, disposables), planeMat);
    plane.position.z = 0.08;
    certGroup.add(plane);

    certificatePlanes.set(cert.id, plane);

    registerInteractable(
      certGroup,
      { type: 'certificate', certId: cert.id },
      `Certificate: ${cert.title}`,
      clickables,
    );
    hall.add(certGroup);
  });

  return hall;
}

/**
 * Expanded Journey Wall: Long gallery wall showcasing all 11 framed event photos (1/11 ... 11/11).
 * Frame 1 (Hero photo) is extra large at the start of the wall!
 */
function createJourneyTrail(
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
  clickables: THREE.Object3D[],
  galleryPlanes: Map<string, THREE.Mesh>,
): THREE.Group {
  const trail = new THREE.Group();
  const stoneMat = makeMat({ map: textures.stoneTile, roughness: 0.88 }, disposables);
  const woodMat = makeMat({ map: textures.woodPlank, roughness: 0.8 }, disposables);
  const goldMat = makeMat({ color: 0xf59e0b, roughness: 0.35, metalness: 0.7 }, disposables);

  // Cobblestone walkway along the entire gallery wall
  for (let i = -7; i <= 7; i++) {
    const step = new THREE.Mesh(makeBox(1.8, 0.16, 2.2, disposables), stoneMat);
    step.position.set(i * 1.9, 0.08, 1.4);
    step.receiveShadow = true;
    trail.add(step);
  }

  // Grand Gallery Wall (27 units wide, 2 rows or staggered exhibition wall)
  const wall = new THREE.Mesh(makeBox(27.5, 4.8, 0.8, disposables), stoneMat);
  wall.position.set(0, 2.4, -3.2);
  wall.castShadow = true;
  wall.receiveShadow = true;
  trail.add(wall);

  const crown = new THREE.Mesh(makeBox(28.0, 0.45, 1.0, disposables), woodMat);
  crown.position.set(0, 4.95, -3.2);
  crown.castShadow = true;
  trail.add(crown);

  DEFAULT_GALLERY_PHOTOS.forEach((photo, idx) => {
    const isHero = idx === 0;
    const frameGroup = new THREE.Group();

    if (isHero) {
      // Largest frame at the left start of the wall
      frameGroup.position.set(-10.6, 2.45, -2.72);
      const border = new THREE.Mesh(makeBox(2.9, 2.9, 0.18, disposables), goldMat);
      border.castShadow = true;
      frameGroup.add(border);

      const canvasMat = makeMat({ map: textures.addPhotoFrame, roughness: 0.4 }, disposables);
      const picturePlane = new THREE.Mesh(makeBox(2.55, 2.55, 0.06, disposables), canvasMat);
      picturePlane.position.z = 0.09;
      frameGroup.add(picturePlane);
      galleryPlanes.set(photo.id, picturePlane);
    } else {
      // Frames 2–11 arranged in 5 columns x 2 rows along the gallery wall
      const col = Math.floor((idx - 1) / 2); // 0..4
      const row = (idx - 1) % 2; // 0 (top) or 1 (bottom)
      const fx = -6.4 + col * 3.8;
      const fy = row === 0 ? 3.45 : 1.45;
      frameGroup.position.set(fx, fy, -2.74);

      const border = new THREE.Mesh(makeBox(1.85, 1.65, 0.14, disposables), woodMat);
      border.castShadow = true;
      frameGroup.add(border);

      const canvasMat = makeMat({ map: textures.addPhotoFrame, roughness: 0.45 }, disposables);
      const picturePlane = new THREE.Mesh(makeBox(1.58, 1.38, 0.06, disposables), canvasMat);
      picturePlane.position.z = 0.08;
      frameGroup.add(picturePlane);
      galleryPlanes.set(photo.id, picturePlane);
    }

    registerInteractable(
      frameGroup,
      { type: 'gallery', photoId: photo.id },
      `Slot ${photo.slot}/11: ${photo.eventName}`,
      clickables,
    );
    trail.add(frameGroup);
  });

  return trail;
}

function createLibrary(
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
  clickables: THREE.Object3D[],
): THREE.Group {
  const lib = new THREE.Group();
  const shelfMat = makeMat({ map: textures.bookshelf, roughness: 0.82 }, disposables);
  const woodMat = makeMat({ map: textures.woodPlank, roughness: 0.78 }, disposables);
  const stoneMat = makeMat({ map: textures.stoneTile, roughness: 0.85 }, disposables);
  const goldMat = makeMat(
    { color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.7 },
    disposables,
  );

  const floor = new THREE.Mesh(makeBox(9.4, 0.3, 7.2, disposables), stoneMat);
  floor.position.set(0, 0.15, 0);
  floor.receiveShadow = true;
  lib.add(floor);

  const shelfPositions: [number, number, number][] = [
    [-3.4, 1.95, -2.0],
    [0, 1.95, -2.4],
    [3.4, 1.95, -2.0],
  ];
  shelfPositions.forEach(([x, y, z]) => {
    const shelf = new THREE.Mesh(makeBox(2.4, 3.6, 1.0, disposables), shelfMat);
    shelf.position.set(x, y, z);
    shelf.castShadow = true;
    lib.add(shelf);
  });

  const lecternBase = new THREE.Mesh(makeBox(0.9, 1.1, 0.9, disposables), woodMat);
  lecternBase.position.set(0, 0.7, 0.2);
  lecternBase.castShadow = true;
  lib.add(lecternBase);

  const openBook = new THREE.Mesh(makeBox(1.1, 0.18, 0.75, disposables), goldMat);
  openBook.position.set(0, 1.35, 0.25);
  openBook.rotation.x = 0.25;
  lib.add(openBook);

  ACHIEVEMENTS.forEach((ach, idx) => {
    const ax = -3.0 + idx * 2.0;
    const pedGroup = new THREE.Group();
    pedGroup.position.set(ax, 0.3, 1.8);

    const ped = new THREE.Mesh(makeBox(0.9, 0.85, 0.9, disposables), stoneMat);
    ped.position.y = 0.425;
    ped.castShadow = true;
    pedGroup.add(ped);

    const tomeColor = idx < 2 ? 0x7c3aed : 0x0d9488;
    const tomeMat = makeMat(
      { color: tomeColor, emissive: tomeColor, emissiveIntensity: 0.3, roughness: 0.4 },
      disposables,
    );
    const tome = new THREE.Mesh(makeBox(0.65, 0.24, 0.8, disposables), tomeMat);
    tome.position.y = 0.98;
    tome.rotation.y = 0.2 * (idx - 1.5);
    pedGroup.add(tome);

    registerInteractable(
      pedGroup,
      { type: 'achievement', achievementId: ach.id },
      `Read: ${ach.title}`,
      clickables,
    );
    lib.add(pedGroup);
  });

  return lib;
}

function createContactPortal(
  textures: VoxelTextureSet,
  disposables: WorldRefs['disposables'],
  clickables: THREE.Object3D[],
): { group: THREE.Group; core: THREE.Mesh } {
  const portal = new THREE.Group();
  const obsidianMat = makeMat({ map: textures.obsidianRune, roughness: 0.4, metalness: 0.35 }, disposables);
  const emeraldMat = makeMat(
    {
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.82,
      roughness: 0.2,
    },
    disposables,
  );
  const stoneMat = makeMat({ map: textures.stoneTile, roughness: 0.85 }, disposables);

  const dais = new THREE.Mesh(makeBox(7.0, 0.4, 5.2, disposables), stoneMat);
  dais.position.set(0, 0.2, 0);
  dais.receiveShadow = true;
  portal.add(dais);

  const pL = new THREE.Mesh(makeBox(0.7, 4.0, 0.9, disposables), obsidianMat);
  pL.position.set(-1.9, 2.2, 0);
  pL.castShadow = true;
  portal.add(pL);

  const pR = new THREE.Mesh(makeBox(0.7, 4.0, 0.9, disposables), obsidianMat);
  pR.position.set(1.9, 2.2, 0);
  pR.castShadow = true;
  portal.add(pR);

  const top = new THREE.Mesh(makeBox(4.8, 0.75, 1.0, disposables), obsidianMat);
  top.position.set(0, 4.35, 0);
  top.castShadow = true;
  portal.add(top);

  const core = new THREE.Mesh(makeBox(3.0, 3.6, 0.24, disposables), emeraldMat);
  core.position.set(0, 2.2, 0);
  portal.add(core);

  const beaconBeam = new THREE.Mesh(
    makeBox(0.32, 6.0, 0.32, disposables),
    makeMat(
      { color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.0, transparent: true, opacity: 0.45 },
      disposables,
    ),
  );
  beaconBeam.position.set(0, 7.6, 0);
  portal.add(beaconBeam);

  registerInteractable(portal, { type: 'contact' }, 'Open Contact Portal', clickables);
  return { group: portal, core };
}

function createSecretBlock(
  disposables: WorldRefs['disposables'],
  clickables: THREE.Object3D[],
): THREE.Group {
  const group = new THREE.Group();
  const goldMat = makeMat(
    { color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.75 },
    disposables,
  );
  const gemMat = makeMat(
    { color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.65, roughness: 0.2 },
    disposables,
  );

  const cube = new THREE.Mesh(makeBox(0.9, 0.9, 0.9, disposables), goldMat);
  cube.position.y = 0.55;
  cube.castShadow = true;
  group.add(cube);

  const gem = new THREE.Mesh(makeBox(0.5, 0.5, 0.96, disposables), gemMat);
  gem.position.y = 0.55;
  group.add(gem);

  const gemSide = new THREE.Mesh(makeBox(0.96, 0.5, 0.5, disposables), gemMat);
  gemSide.position.y = 0.55;
  group.add(gemSide);

  registerInteractable(group, { type: 'secret' }, 'Mystery Cube: Click for Fun Fact', clickables);
  return group;
}

export function buildVoxelWorld(
  scene: THREE.Scene,
  textures: VoxelTextureSet,
  isSoftwareGl: boolean,
): WorldRefs {
  const disposables: WorldRefs['disposables'] = {
    geometries: [],
    materials: [],
    textures: [],
  };
  const clickables: THREE.Object3D[] = [];
  const portalCores: THREE.Mesh[] = [];
  const lanternLights: THREE.PointLight[] = [];
  const galleryPlanes = new Map<string, THREE.Mesh>();
  const certificatePlanes = new Map<string, THREE.Mesh>();

  // 1. Ground Terrain
  const groundGeo = new THREE.PlaneGeometry(200, 200);
  disposables.geometries.push(groundGeo);
  const groundTex = textures.grassTop.clone();
  groundTex.wrapS = THREE.RepeatWrapping;
  groundTex.wrapT = THREE.RepeatWrapping;
  groundTex.repeat.set(80, 80);
  groundTex.needsUpdate = true;
  disposables.textures.push(groundTex);

  const groundMat = makeMat({ map: groundTex, roughness: 0.92, metalness: 0.0 }, disposables);
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Stepping-stone paths from Spawn to all 7 surrounding biomes
  const pathPositions: [number, number][] = [];
  BIOMES.filter((b) => b.id !== 'home').forEach((b) => {
    const steps = 12;
    for (let i = 2; i < steps - 1; i++) {
      const t = i / steps;
      pathPositions.push([b.position[0] * t, b.position[2] * t]);
    }
  });
  const pathGeo = makeBox(1.5, 0.08, 1.5, disposables);
  const pathMat = makeMat({ map: textures.stoneTile, roughness: 0.88 }, disposables);
  const pathInstanced = new THREE.InstancedMesh(pathGeo, pathMat, pathPositions.length);
  pathInstanced.receiveShadow = true;
  const dummy = new THREE.Object3D();
  pathPositions.forEach(([px, pz], idx) => {
    dummy.position.set(px, 0.04, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pathInstanced.setMatrixAt(idx, dummy.matrix);
  });
  pathInstanced.computeBoundingSphere();
  scene.add(pathInstanced);

  // 2. Natural Perimeter Voxel Trees
  const treeCoords: [number, number, number][] = [];
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const radius = 48 + (i % 3) * 6;
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;
    const scale = 0.85 + (i % 4) * 0.14;
    treeCoords.push([tx, tz, scale]);
  }
  const innerTrees: [number, number, number][] = [
    [-9, -7, 0.9],
    [10, -8, 1.05],
    [-12, 7, 0.95],
    [12, 8, 1.0],
    [-8, -24, 1.1],
    [9, -23, 0.95],
    [-12, 22, 1.0],
    [12, 21, 0.92],
  ];
  const allTrees = [...treeCoords, ...innerTrees];

  const trunkGeo = makeBox(0.75, 2.4, 0.75, disposables);
  const trunkMat = makeMat({ map: textures.woodPlank, roughness: 0.85 }, disposables);
  const trunksMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, allTrees.length);
  trunksMesh.castShadow = true;

  const crownGeo = makeBox(2.4, 2.2, 2.4, disposables);
  const crownMat = makeMat({ color: 0x15803d, roughness: 0.82 }, disposables);
  const crownsMesh = new THREE.InstancedMesh(crownGeo, crownMat, allTrees.length);
  crownsMesh.castShadow = true;

  const tint = new THREE.Color();
  allTrees.forEach(([tx, tz, sc], idx) => {
    dummy.position.set(tx, 1.2 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunksMesh.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 3.0 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    crownsMesh.setMatrixAt(idx, dummy.matrix);

    tint.setHSL(0.36 + (idx % 5) * 0.015, 0.58, 0.34 + (idx % 3) * 0.05);
    crownsMesh.setColorAt(idx, tint);
  });
  trunksMesh.computeBoundingSphere();
  crownsMesh.computeBoundingSphere();
  scene.add(trunksMesh);
  scene.add(crownsMesh);

  // 3. Clouds
  const cloudCount = 26;
  const cloudGeo = makeBox(4.5, 1.0, 2.8, disposables);
  const cloudMat = makeMat({ color: 0xf8fafc, roughness: 0.95 }, disposables);
  const cloudsMesh = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
  for (let i = 0; i < cloudCount; i++) {
    const cx = ((i * 19) % 110) - 55;
    const cz = ((i * 31) % 110) - 55;
    const cy = 19 + (i % 4) * 2.2;
    dummy.position.set(cx, cy, cz);
    dummy.scale.set(0.8 + (i % 3) * 0.35, 1, 0.8 + (i % 2) * 0.4);
    dummy.updateMatrix();
    cloudsMesh.setMatrixAt(i, dummy.matrix);
  }
  cloudsMesh.computeBoundingSphere();
  scene.add(cloudsMesh);

  // 4. Night Stars
  const starCount = 60;
  const starGeo = makeBox(0.4, 0.4, 0.4, disposables);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  disposables.materials.push(starMat);
  const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
  for (let i = 0; i < starCount; i++) {
    const a = (i / starCount) * Math.PI * 2;
    const r = 52 + (i % 5) * 8;
    dummy.position.set(Math.cos(a) * r, 26 + (i % 7) * 3, Math.sin(a) * r);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    starsMesh.setMatrixAt(i, dummy.matrix);
  }
  starsMesh.computeBoundingSphere();
  starsMesh.visible = false;
  scene.add(starsMesh);

  // 5. Spawn Village (#home)
  const { group: avatarGroup, wavingArm } = createLakshmiAvatar(disposables);
  avatarGroup.position.set(1.6, 0, 1.2);
  avatarGroup.rotation.y = -0.35;
  scene.add(avatarGroup);

  const plaza = new THREE.Mesh(
    makeBox(12.0, 0.14, 12.0, disposables),
    makeMat({ map: textures.stoneTile, roughness: 0.88 }, disposables),
  );
  plaza.position.set(0, 0.07, 0);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const spawnPortalTargets = BIOMES.filter((b) => b.id !== 'home');
  spawnPortalTargets.forEach((b, idx) => {
    const angle = (idx / spawnPortalTargets.length) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(angle) * 7.6;
    const pz = Math.sin(angle) * 7.6;
    const { group: portalGroup, core } = createBiomePortal(
      b.label,
      b.biomeName,
      b.accentHex,
      textures,
      disposables,
    );
    portalGroup.position.set(px, 0, pz);
    portalGroup.lookAt(0, 0, 0);
    registerInteractable(
      portalGroup,
      { type: 'biome', biomeId: b.id },
      `Travel to ${b.biomeName}`,
      clickables,
    );
    portalCores.push(core);
    scene.add(portalGroup);
  });

  // 6. About House (#about)
  const aboutBiome = BIOMES.find((b) => b.id === 'about')!;
  const aboutHouse = createAboutHouse(textures, disposables);
  aboutHouse.position.set(aboutBiome.position[0], 0, aboutBiome.position[2]);
  registerInteractable(aboutHouse, { type: 'about' }, 'Inspect About House', clickables);
  scene.add(aboutHouse);

  // 7. Quest Board (#projects)
  const projectsBiome = BIOMES.find((b) => b.id === 'projects')!;
  const questBoard = createQuestBoard(textures, disposables, clickables);
  questBoard.position.set(projectsBiome.position[0], 0, projectsBiome.position[2]);
  scene.add(questBoard);

  // 8. Inventory Cave (#skills)
  const skillsBiome = BIOMES.find((b) => b.id === 'skills')!;
  const invCave = createInventoryCave(textures, disposables, clickables);
  invCave.position.set(skillsBiome.position[0], 0, skillsBiome.position[2]);
  scene.add(invCave);

  // 9. Guild Hall (#experience)
  const guildBiome = BIOMES.find((b) => b.id === 'experience')!;
  const guildHall = createGuildHall(textures, disposables, clickables, certificatePlanes);
  guildHall.position.set(guildBiome.position[0], 0, guildBiome.position[2]);
  scene.add(guildHall);

  // 10. Journey Trail 11-Frame Gallery Wall (#journey)
  const journeyBiome = BIOMES.find((b) => b.id === 'journey')!;
  const journeyTrail = createJourneyTrail(textures, disposables, clickables, galleryPlanes);
  journeyTrail.position.set(journeyBiome.position[0], 0, journeyBiome.position[2]);
  scene.add(journeyTrail);

  // 11. Library (#achievements)
  const libBiome = BIOMES.find((b) => b.id === 'achievements')!;
  const library = createLibrary(textures, disposables, clickables);
  library.position.set(libBiome.position[0], 0, libBiome.position[2]);
  scene.add(library);

  // 12. Contact Portal (#contact)
  const contactBiome = BIOMES.find((b) => b.id === 'contact')!;
  const { group: contactPortal, core: contactCore } = createContactPortal(
    textures,
    disposables,
    clickables,
  );
  contactPortal.position.set(contactBiome.position[0], 0, contactBiome.position[2]);
  portalCores.push(contactCore);
  scene.add(contactPortal);

  // 13. Hidden Secret Mystery Cube behind inner tree NW of Spawn
  const secretBlock = createSecretBlock(disposables, clickables);
  secretBlock.position.set(-9.2, 0, -9.2);
  scene.add(secretBlock);

  // 14. Night Lanterns
  if (!isSoftwareGl) {
    const lanternCoords: [number, number, number][] = [
      [0, 2.2, 0],
      [aboutBiome.position[0], 2.5, aboutBiome.position[2] + 4],
      [projectsBiome.position[0], 2.5, projectsBiome.position[2] + 4],
      [guildBiome.position[0], 2.8, guildBiome.position[2] + 3],
      [journeyBiome.position[0], 2.8, journeyBiome.position[2] + 3],
      [contactBiome.position[0], 2.5, contactBiome.position[2] + 4],
    ];
    lanternCoords.forEach(([lx, ly, lz]) => {
      const pLight = new THREE.PointLight(0xfbbf24, 0, 20, 1.5);
      pLight.position.set(lx, ly, lz);
      lanternLights.push(pLight);
      scene.add(pLight);
    });
  }

  return {
    avatarGroup,
    wavingArm,
    portalCores,
    secretBlock,
    galleryPlanes,
    certificatePlanes,
    clickables,
    lanternLights,
    cloudsMesh,
    starsMesh,
    disposables,
  };
}
