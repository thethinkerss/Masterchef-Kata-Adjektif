import * as THREE from 'three';
import {
  createAwningTexture,
  createCheckeredFloorTexture,
  createContactShadowTexture,
  createKitchenTileTexture,
  createMenuBoardTexture,
  createWoodTexture,
} from './textures';

export interface ChefRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  notepad: THREE.Group;
  knife: THREE.Group;
  ladle: THREE.Group;
  tray: THREE.Group;
  basketProp: THREE.Group;
}

export interface CustomerSpot {
  rig: {
    root: THREE.Group;
    head: THREE.Group;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
    baseY: number;
  };
  tableName: string;
  customerLabel: string;
  seatPos: THREE.Vector3;
  chefStandPos: THREE.Vector3;
  chefFacingRotY: number;
  dishMesh: THREE.Group;
}

export interface KitchenStations {
  pick: { pos: THREE.Vector3; rotY: number; label: string };
  chop: { pos: THREE.Vector3; rotY: number; label: string };
  cook: { pos: THREE.Vector3; rotY: number; label: string };
}

export interface CafeSceneRig {
  chef: ChefRig;
  customerSpots: CustomerSpot[];
  kitchenStations: KitchenStations;
  stationRing: THREE.Mesh;
  walkRing: THREE.Mesh;
  floorHitMesh: THREE.Mesh;
  activeCustomerMarker: THREE.Group;
  orderSpeechBubble: THREE.Group;
  ingredientBowls: THREE.Group[];
  basketTokens: THREE.Group[];
  steamParticles: THREE.Mesh[];
  burnerGlowMats: THREE.MeshStandardMaterial[];
  potLid: THREE.Group;
  choppedVeggies: THREE.Group;
  dispose: () => void;
}

function addContactShadow(
  parent: THREE.Object3D,
  tex: THREE.Texture,
  radius: number,
  x = 0,
  z = 0,
) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.42,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(x, 0.025, z);
  parent.add(plane);
}

function buildHumanCharacter(opts: {
  skinColor: number;
  shirtColor: number;
  apronColor?: number;
  hairColor: number;
  hatType: 'chef' | 'tudung' | 'cap' | 'none';
  hasMustache?: boolean;
}) {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinColor, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.75 });

  // Legs (bottom-center grounded at y=0)
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.34, 4, 8);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.32, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.14, 0.32, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  const shoeGeo = new THREE.BoxGeometry(0.18, 0.1, 0.28);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.26, 0.05);
  leftLeg.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.26, 0.05);
  rightLeg.add(rightShoe);

  // Body Group
  const body = new THREE.Group();
  body.position.set(0, 0.62, 0);
  root.add(body);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.72, 16), shirtMat);
  torso.position.y = 0.36;
  torso.castShadow = true;
  body.add(torso);

  if (opts.apronColor !== undefined) {
    const apronMat = new THREE.MeshStandardMaterial({ color: opts.apronColor, roughness: 0.68 });
    const apronFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.08), apronMat);
    apronFront.position.set(0, 0.28, 0.25);
    apronFront.castShadow = true;
    body.add(apronFront);

    const apronStrap = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.025, 8, 18, Math.PI),
      apronMat,
    );
    apronStrap.rotation.x = Math.PI / 2;
    apronStrap.position.set(0, 0.65, 0.03);
    body.add(apronStrap);
  }

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 0.85, 0);
  body.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), skinMat);
  cranium.position.y = 0.22;
  cranium.castShadow = true;
  head.add(cranium);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const eyeGeo = new THREE.SphereGeometry(0.032, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.09, 0.24, 0.25);
  head.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.09, 0.24, 0.25);
  head.add(rightEye);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), skinMat);
  nose.position.set(0, 0.19, 0.28);
  head.add(nose);

  if (opts.hasMustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.04), hairMat);
    stache.position.set(0, 0.14, 0.26);
    head.add(stache);
  }

  if (opts.hatType === 'chef') {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.18, 20), hatMat);
    band.position.y = 0.47;
    band.castShadow = true;
    head.add(band);

    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 14), hatMat);
    puff.scale.set(1, 0.72, 1);
    puff.position.y = 0.65;
    puff.castShadow = true;
    head.add(puff);
  } else if (opts.hatType === 'tudung') {
    const hijabMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.75 });
    const wrap = new THREE.Mesh(
      new THREE.SphereGeometry(0.305, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.75),
      hijabMat,
    );
    wrap.position.set(0, 0.23, -0.02);
    wrap.rotation.x = -0.25;
    wrap.castShadow = true;
    head.add(wrap);

    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.34, 16), hijabMat);
    drape.position.set(0, 0.02, -0.02);
    head.add(drape);
  } else if (opts.hatType === 'cap') {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hairMat,
    );
    hair.position.set(0, 0.24, -0.02);
    hair.rotation.x = -0.25;
    head.add(hair);
  } else {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
      hairMat,
    );
    hair.position.set(0, 0.24, -0.03);
    hair.rotation.x = -0.3;
    head.add(hair);
  }

  const armGeo = new THREE.CapsuleGeometry(0.085, 0.38, 4, 8);
  const handGeo = new THREE.SphereGeometry(0.085, 10, 10);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.35, 0.64, 0);
  const leftSleeve = new THREE.Mesh(armGeo, shirtMat);
  leftSleeve.position.y = -0.2;
  leftSleeve.castShadow = true;
  leftArm.add(leftSleeve);
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.y = -0.44;
  leftArm.add(leftHand);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.35, 0.64, 0);
  const rightSleeve = new THREE.Mesh(armGeo, shirtMat);
  rightSleeve.position.y = -0.2;
  rightSleeve.castShadow = true;
  rightArm.add(rightSleeve);
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.y = -0.44;
  rightArm.add(rightHand);
  body.add(rightArm);

  return { root, body, head, leftArm, rightArm, leftLeg, rightLeg };
}

function buildDiningTableSet(
  woodTex: THREE.Texture,
  shadowTex: THREE.Texture,
  tableClothColor: number,
): THREE.Group {
  const group = new THREE.Group();

  addContactShadow(group, shadowTex, 1.35, 0, 0);

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
  const clothMat = new THREE.MeshStandardMaterial({ color: tableClothColor, roughness: 0.82 });

  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.06, 20), metalMat);
  basePlate.position.y = 0.03;
  basePlate.castShadow = true;
  group.add(basePlate);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.72, 16), metalMat);
  column.position.y = 0.39;
  column.castShadow = true;
  group.add(column);

  const tabletop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 28), woodMat);
  tabletop.position.y = 0.78;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  group.add(tabletop);

  const runner = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.02, 0.45), clothMat);
  runner.position.y = 0.825;
  group.add(runner);

  const vaseMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.15,
    clearcoat: 0.9,
  });
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.22, 14), vaseMat);
  vase.position.y = 0.94;
  group.add(vase);

  const flower = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.09, 0),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.55 }),
  );
  flower.position.y = 1.1;
  group.add(flower);

  const flowerAccent = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.06, 0),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 }),
  );
  flowerAccent.position.set(0.06, 1.07, 0.04);
  group.add(flowerAccent);

  // Cute Table Menu Tent Standee
  const menuStand = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.2, 3),
    new THREE.MeshStandardMaterial({ color: tableClothColor, roughness: 0.55 }),
  );
  menuStand.position.set(-0.22, 0.91, 0.14);
  menuStand.rotation.y = 0.4;
  group.add(menuStand);

  const chairOffsets = [-1.18, 1.18];
  chairOffsets.forEach((cx) => {
    const chair = new THREE.Group();
    chair.position.set(cx, 0, 0);
    chair.rotation.y = cx < 0 ? Math.PI / 2 : -Math.PI / 2;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.5), woodMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    chair.add(seat);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.44), clothMat);
    cushion.position.y = 0.51;
    chair.add(cushion);

    const legGeo = new THREE.CylinderGeometry(0.03, 0.025, 0.46, 8);
    [
      [-0.2, -0.2],
      [0.2, -0.2],
      [-0.2, 0.2],
      [0.2, 0.2],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, metalMat);
      leg.position.set(lx, 0.23, lz);
      leg.castShadow = true;
      chair.add(leg);
    });

    const backPostGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.52, 8);
    const backLeft = new THREE.Mesh(backPostGeo, metalMat);
    backLeft.position.set(-0.2, 0.72, -0.21);
    chair.add(backLeft);
    const backRight = new THREE.Mesh(backPostGeo, metalMat);
    backRight.position.set(0.2, 0.72, -0.21);
    chair.add(backRight);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.05), woodMat);
    backrest.position.set(0, 0.86, -0.21);
    backrest.castShadow = true;
    chair.add(backrest);

    group.add(chair);
  });

  return group;
}

function buildMalaysianDishPlatter(): THREE.Group {
  const dish = new THREE.Group();

  const plateMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.15,
    clearcoat: 1.0,
  });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.035, 20), plateMat);
  plate.position.y = 0.018;
  plate.castShadow = true;
  dish.add(plate);

  const leaf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.014, 16),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }),
  );
  leaf.position.y = 0.038;
  dish.add(leaf);

  const rice = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.85 }),
  );
  rice.position.set(-0.03, 0.04, 0);
  dish.add(rice);

  const sambal = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }),
  );
  sambal.scale.set(1.1, 0.65, 1);
  sambal.position.set(0.09, 0.055, 0.04);
  dish.add(sambal);

  const ayam = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.04, 0.08, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 }),
  );
  ayam.rotation.z = Math.PI / 3;
  ayam.position.set(0.07, 0.06, -0.07);
  dish.add(ayam);

  return dish;
}

export function buildCafeScene(
  scene: THREE.Scene,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): CafeSceneRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const floorTex = track(createCheckeredFloorTexture(maxAnisotropy));
  const kitchenTex = track(createKitchenTileTexture(maxAnisotropy));
  const woodTex = track(createWoodTexture(maxAnisotropy));
  const menuTex = track(createMenuBoardTexture(maxAnisotropy));
  const awningTex = track(createAwningTexture(maxAnisotropy));
  const shadowTex = track(createContactShadowTexture());

  // 1. Extended Lawn & Cafe Base Platform
  const gardenGround = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xd1fae5,
        roughness: 0.98,
        metalness: 0,
        envMapIntensity: 0.04,
      }),
    ),
  );
  gardenGround.rotation.x = -Math.PI / 2;
  gardenGround.position.y = -0.04;
  gardenGround.receiveShadow = true;
  scene.add(gardenGround);

  const cafeFloor = new THREE.Mesh(
    new THREE.BoxGeometry(15, 0.16, 12),
    track(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.96,
        metalness: 0,
        envMapIntensity: 0.05,
      }),
    ),
  );
  cafeFloor.position.set(0, -0.08, 0);
  cafeFloor.receiveShadow = true;
  scene.add(cafeFloor);

  const kitchenZoneFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.05, 5.4),
    track(
      new THREE.MeshStandardMaterial({
        map: kitchenTex,
        roughness: 0.95,
        metalness: 0,
        envMapIntensity: 0.05,
      }),
    ),
  );
  kitchenZoneFloor.position.set(-4.0, 0.025, -3.2);
  kitchenZoneFloor.receiveShadow = true;
  scene.add(kitchenZoneFloor);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(15.8, 0.12, 2.2),
    track(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.92,
        metalness: 0,
        envMapIntensity: 0.06,
      }),
    ),
  );
  deck.position.set(0, -0.06, 7.0);
  deck.receiveShadow = true;
  scene.add(deck);

  // 2. Walls & Windows
  const wallMat = track(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85 }));
  const trimMat = track(new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.55 }));

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(15, 4.4, 0.28), wallMat);
  backWall.position.set(0, 2.2, -6.0);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.4, 12), wallMat);
  leftWall.position.set(-7.5, 2.2, 0);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  scene.add(leftWall);

  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(15.05, 1.15, 0.32), trimMat);
  backWainscot.position.set(0, 0.57, -5.98);
  scene.add(backWainscot);

  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 12.05), trimMat);
  leftWainscot.position.set(-7.48, 0.57, 0);
  scene.add(leftWainscot);

  const menuBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.65, 0.1),
    track(new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.5 })),
  );
  menuBoard.position.set(-3.4, 2.65, -5.82);
  scene.add(menuBoard);

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.7,
      transparent: true,
      opacity: isSoftwareGl ? 0.45 : 0.9,
      ior: 1.5,
    }),
  );
  [1.4, 4.6].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.9, 0.14), trimMat);
    frame.position.set(wx, 2.55, -5.84);
    scene.add(frame);

    const pane = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 0.16), glassMat);
    pane.position.set(wx, 2.55, -5.83);
    scene.add(pane);
  });

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.16, 1.4),
    track(new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.7 })),
  );
  awning.position.set(-3.8, 3.65, -5.15);
  awning.rotation.x = 0.25;
  awning.castShadow = true;
  scene.add(awning);

  // Window Sill Flower Boxes
  const boxWoodMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62 }));
  const blossomColors = [0xf43f5e, 0xfbbf24, 0xa855f7, 0xf97316];
  [1.4, 4.6].forEach((wx, wIdx) => {
    const sillBox = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.22, 0.34), boxWoodMat);
    sillBox.position.set(wx, 1.48, -5.66);
    sillBox.castShadow = true;
    scene.add(sillBox);

    for (let f = -3; f <= 3; f++) {
      const bush = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 8),
        track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 })),
      );
      bush.position.set(wx + f * 0.26, 1.66, -5.65);
      scene.add(bush);

      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        track(
          new THREE.MeshStandardMaterial({
            color: blossomColors[(Math.abs(f) + wIdx) % blossomColors.length],
            roughness: 0.4,
          }),
        ),
      );
      bloom.position.set(wx + f * 0.26, 1.78, -5.62);
      scene.add(bloom);
    }
  });

  // Retro Wall Clock on Back Wall (top-right)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(6.3, 3.1, -5.82);
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24),
    track(new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25 })),
  );
  clockRim.rotation.x = Math.PI / 2;
  clockGroup.add(clockRim);
  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.09, 24),
    track(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.4 })),
  );
  clockFace.rotation.x = Math.PI / 2;
  clockGroup.add(clockFace);
  const handMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 }));
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.18, 0.02), handMat);
  hourHand.position.set(0, 0.07, 0.055);
  clockGroup.add(hourHand);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.24, 0.02), handMat);
  minHand.position.set(0.08, 0.02, 0.06);
  minHand.rotation.z = -Math.PI / 3;
  clockGroup.add(minHand);
  scene.add(clockGroup);

  // Framed Wall Art Posters on Left Wall
  const artConfigs = [
    { z: -1.3, bg: 0xfef3c7, accent: 0xe11d48 },
    { z: 2.2, bg: 0xd1fae5, accent: 0x0284c7 },
  ];
  artConfigs.forEach((art) => {
    const frameGroup = new THREE.Group();
    frameGroup.position.set(-7.32, 2.55, art.z);
    frameGroup.rotation.y = Math.PI / 2;

    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.1, 0.06), boxWoodMat);
    frameGroup.add(outerFrame);
    const canvasPlane = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.88, 0.07),
      track(new THREE.MeshStandardMaterial({ color: art.bg, roughness: 0.6 })),
    );
    frameGroup.add(canvasPlane);
    const emblem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.08, 18),
      track(new THREE.MeshStandardMaterial({ color: art.accent, roughness: 0.45 })),
    );
    emblem.rotation.x = Math.PI / 2;
    frameGroup.add(emblem);
    scene.add(frameGroup);
  });

  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.22 }),
  );
  const bulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
  );
  [
    [-3.6, -2.0],
    [2.4, 1.4],
    [4.6, -2.2],
  ].forEach(([lx, lz]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 8), trimMat);
    cord.position.set(lx, 4.1, lz);
    scene.add(cord);

    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 18, 1, true), brassMat);
    shade.position.set(lx, 3.35, lz);
    scene.add(shade);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), bulbMat);
    bulb.position.set(lx, 3.24, lz);
    scene.add(bulb);
  });

  // 3. Kitchen Stations: (A) Stove (Memasak), (B) Chopping Board (Potong), (C) Prep & Basket Rack (Ambil Bahan)
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.24 }),
  );
  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 }),
  );
  const marbleMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.05 }),
  );
  const woodMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58 }));

  // (A) Stove Unit
  const stoveGroup = new THREE.Group();
  stoveGroup.position.set(-5.6, 0.05, -4.9);
  scene.add(stoveGroup);

  const stoveBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 1.15), steelMat);
  stoveBody.position.y = 0.475;
  stoveBody.castShadow = true;
  stoveBody.receiveShadow = true;
  stoveGroup.add(stoveBody);

  const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.06), darkMetalMat);
  ovenDoor.position.set(0, 0.38, 0.58);
  stoveGroup.add(ovenDoor);

  const burnerGlowMats: THREE.MeshStandardMaterial[] = [];
  [-0.55, 0.55].forEach((bx) => {
    const bMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0xea580c,
        emissiveIntensity: 0.35,
        roughness: 0.4,
      }),
    );
    burnerGlowMats.push(bMat);
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 18), bMat);
    burner.position.set(bx, 0.97, 0);
    stoveGroup.add(burner);
  });

  const potGroup = new THREE.Group();
  potGroup.position.set(-0.55, 0.99, 0);
  stoveGroup.add(potGroup);

  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.32, 20), steelMat);
  potBody.position.y = 0.16;
  potBody.castShadow = true;
  potGroup.add(potBody);

  const soupLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.02, 18),
    track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 })),
  );
  soupLiquid.position.y = 0.29;
  potGroup.add(soupLiquid);

  const potLid = new THREE.Group();
  potLid.position.set(0, 0.34, 0);
  const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.05, 20), steelMat);
  potLid.add(lidDisc);
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), darkMetalMat);
  lidKnob.position.y = 0.05;
  potLid.add(lidKnob);
  potGroup.add(potLid);

  const wok = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    darkMetalMat,
  );
  wok.position.set(0.55, 1.25, 0);
  wok.castShadow = true;
  stoveGroup.add(wok);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.7, 4), steelMat);
  hood.rotation.y = Math.PI / 4;
  hood.position.set(0, 2.8, 0);
  stoveGroup.add(hood);

  const steamParticles: THREE.Mesh[] = [];
  const steamMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
      roughness: 1,
    }),
  );
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 3) * 0.02, 10, 8), steamMat);
    puff.position.set(-6.15 + ((i % 2) - 0.5) * 0.14, 1.55 + i * 0.22, -4.9);
    scene.add(puff);
    steamParticles.push(puff);
  }

  // (B) Chopping Board Station on Back-Side Kitchen Counter (x=-2.7, z=-4.9)
  const prepIsland = new THREE.Group();
  prepIsland.position.set(-2.7, 0.05, -4.9);
  scene.add(prepIsland);

  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 1.1), woodMat);
  islandBase.position.y = 0.475;
  islandBase.castShadow = true;
  islandBase.receiveShadow = true;
  prepIsland.add(islandBase);

  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.2), marbleMat);
  islandTop.position.y = 0.99;
  islandTop.castShadow = true;
  prepIsland.add(islandTop);

  // Wooden Cutting Board
  const cuttingBoard = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 0.55), woodMat);
  cuttingBoard.position.set(0, 1.05, 0.05);
  cuttingBoard.castShadow = true;
  prepIsland.add(cuttingBoard);

  // Chopped Veggies & Herbs on Board
  const choppedVeggies = new THREE.Group();
  choppedVeggies.position.set(0, 1.09, 0.05);
  const veggieMat1 = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
  const veggieMat2 = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 }));
  const veggieMat3 = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }));
  [
    [-0.18, 0.04, veggieMat1],
    [-0.08, -0.05, veggieMat2],
    [0.04, 0.06, veggieMat3],
    [0.14, -0.02, veggieMat2],
    [0.2, 0.08, veggieMat1],
  ].forEach(([vx, vz, mat]) => {
    const piece = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10),
      mat as THREE.Material,
    );
    piece.position.set(vx as number, 0, vz as number);
    choppedVeggies.add(piece);
  });
  prepIsland.add(choppedVeggies);

  // Main Service Counter (Front Kitchen Counter)
  const frontCounter = new THREE.Group();
  frontCounter.position.set(-3.6, 0.05, -1.7);
  scene.add(frontCounter);

  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.96, 1.05), woodMat);
  counterBase.position.y = 0.48;
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  frontCounter.add(counterBase);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 1.2), marbleMat);
  counterTop.position.y = 1.0;
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  frontCounter.add(counterTop);

  const espresso = new THREE.Group();
  espresso.position.set(-2.2, 1.05, 0);
  const espBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.52), steelMat);
  espBody.position.y = 0.275;
  espBody.castShadow = true;
  espresso.add(espBody);
  const espAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.67, 0.12, 0.54),
    track(new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.3 })),
  );
  espAccent.position.y = 0.52;
  espresso.add(espAccent);
  frontCounter.add(espresso);

  // Colorful Ceramic Mug Stack beside Espresso Machine
  [0xf43f5e, 0xfbbf24, 0x0ea5e9].forEach((mugColor, mIdx) => {
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.07, 0.12, 12),
      track(new THREE.MeshStandardMaterial({ color: mugColor, roughness: 0.35 })),
    );
    mug.position.set(-1.62 + mIdx * 0.17, 1.11, 0.22);
    mug.castShadow = true;
    frontCounter.add(mug);
  });

  const displayCase = new THREE.Group();
  displayCase.position.set(2.1, 1.05, 0);
  const caseGlass = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.68), glassMat);
  caseGlass.position.y = 0.31;
  displayCase.add(caseGlass);

  const cake1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.14, 16),
    track(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.6 })),
  );
  cake1.position.set(-0.24, 0.12, 0);
  displayCase.add(cake1);
  const cake2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.16, 16),
    track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 })),
  );
  cake2.position.set(0.24, 0.13, 0);
  displayCase.add(cake2);
  frontCounter.add(displayCase);

  // 8 Ingredient Bowls on Front Counter
  const ingredientBowls: THREE.Group[] = [];
  const ingredientColors = [
    0xdc2626,
    0x92400e,
    0x84cc16,
    0x15803d,
    0xf8fafc,
    0x10b981,
    0xd97706,
    0xfbbf24,
  ];
  for (let i = 0; i < 8; i++) {
    const bowlGroup = new THREE.Group();
    const row = Math.floor(i / 4);
    const col = i % 4;
    bowlGroup.position.set(-1.1 + col * 0.62, 1.06, -0.22 + row * 0.44);

    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.1, 0.12, 14),
      marbleMat,
    );
    bowl.position.y = 0.06;
    bowlGroup.add(bowl);

    const filling = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 12, 8),
      track(new THREE.MeshStandardMaterial({ color: ingredientColors[i], roughness: 0.5 })),
    );
    filling.scale.set(1, 0.55, 1);
    filling.position.y = 0.11;
    bowlGroup.add(filling);

    bowlGroup.scale.setScalar(0.001);
    frontCounter.add(bowlGroup);
    ingredientBowls.push(bowlGroup);
  }

  // (C) Ambil Bahan / 4 Colored Sorting Baskets Table
  const basketTable = new THREE.Group();
  basketTable.position.set(-6.3, 0.05, 0.2);
  scene.add(basketTable);

  const bTableMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 3.6), woodMat);
  bTableMesh.position.y = 0.425;
  bTableMesh.castShadow = true;
  basketTable.add(bTableMesh);

  const basketTokens: THREE.Group[] = [];
  const basketColors = [0x0284c7, 0xd97706, 0xe11d48, 0x059669];
  for (let b = 0; b < 4; b++) {
    const basket = new THREE.Group();
    basket.position.set(0, 0.86, -1.25 + b * 0.84);
    const bin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.22, 0.24, 16),
      track(new THREE.MeshStandardMaterial({ color: basketColors[b], roughness: 0.65 })),
    );
    bin.position.y = 0.12;
    bin.castShadow = true;
    basket.add(bin);

    for (let t = 0; t < 3; t++) {
      const token = new THREE.Group();
      const orb = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.09, 0),
        track(
          new THREE.MeshStandardMaterial({
            color: basketColors[b],
            emissive: basketColors[b],
            emissiveIntensity: 0.35,
            roughness: 0.3,
          }),
        ),
      );
      token.position.set((t - 1) * 0.11, 0.28, (t % 2 === 0 ? 1 : -1) * 0.05);
      token.add(orb);
      token.scale.setScalar(0.001);
      basket.add(token);
      basketTokens.push(token);
    }

    basketTable.add(basket);
  }

  // 4. Dining Tables & 6 Seated Customers (2 per table!)
  const tableConfigs = [
    { name: 'Meja 01', pos: new THREE.Vector3(2.4, 0, 1.6), cloth: 0x047857 },
    { name: 'Meja 02', pos: new THREE.Vector3(4.6, 0, -2.4), cloth: 0xd97706 },
    { name: 'Meja 03', pos: new THREE.Vector3(-2.0, 0, 3.3), cloth: 0x0284c7 },
  ];

  tableConfigs.forEach((tc) => {
    const tableGroup = buildDiningTableSet(woodTex, shadowTex, tc.cloth);
    tableGroup.position.copy(tc.pos);
    scene.add(tableGroup);
  });

  const customerProfiles = [
    {
      tableIdx: 0,
      side: -1,
      label: 'Pelanggan 1 (Meja 01)',
      skin: 0xd99b72,
      shirt: 0x0284c7,
      hair: 0xf43f5e,
      hat: 'tudung' as const,
    },
    {
      tableIdx: 0,
      side: 1,
      label: 'Pelanggan 2 (Meja 01)',
      skin: 0xe2a882,
      shirt: 0x0d9488,
      hair: 0x1e293b,
      hat: 'cap' as const,
    },
    {
      tableIdx: 1,
      side: -1,
      label: 'Pelanggan 3 (Meja 02)',
      skin: 0xc6865c,
      shirt: 0xd97706,
      hair: 0x0f172a,
      hat: 'none' as const,
    },
    {
      tableIdx: 1,
      side: 1,
      label: 'Pelanggan 4 (Meja 02)',
      skin: 0xd99b72,
      shirt: 0x7c3aed,
      hair: 0x10b981,
      hat: 'tudung' as const,
    },
    {
      tableIdx: 2,
      side: -1,
      label: 'Pelanggan 5 (Meja 03)',
      skin: 0xe2a882,
      shirt: 0x10b981,
      hair: 0x1e293b,
      hat: 'cap' as const,
    },
    {
      tableIdx: 2,
      side: 1,
      label: 'Pelanggan 6 (Meja 03)',
      skin: 0xc6865c,
      shirt: 0xe11d48,
      hair: 0xf59e0b,
      hat: 'tudung' as const,
    },
  ];

  const customerSpots: CustomerSpot[] = customerProfiles.map((prof) => {
    const tPos = tableConfigs[prof.tableIdx].pos;
    const seatX = tPos.x + prof.side * 1.15;
    const seatZ = tPos.z;

    const built = buildHumanCharacter({
      skinColor: prof.skin,
      shirtColor: prof.shirt,
      hairColor: prof.hair,
      hatType: prof.hat,
    });
    built.root.position.set(seatX, 0.12, seatZ);
    built.root.rotation.y = prof.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(built.root);

    // Individual dish plate on the table in front of this customer
    const dishMesh = buildMalaysianDishPlatter();
    dishMesh.position.set(tPos.x + prof.side * 0.48, 0.83, tPos.z);
    dishMesh.scale.setScalar(0.001);
    scene.add(dishMesh);

    // Where the Chef stands to interact cleanly with this customer (front-side of seat without clipping table/chair)
    const chefStandPos = new THREE.Vector3(tPos.x + prof.side * 1.05, 0.05, tPos.z + 1.32);
    const chefFacingRotY = Math.atan2(seatX - chefStandPos.x, seatZ - chefStandPos.z);

    return {
      rig: {
        root: built.root,
        head: built.head,
        leftArm: built.leftArm,
        rightArm: built.rightArm,
        baseY: 0.12,
      },
      tableName: tableConfigs[prof.tableIdx].name,
      customerLabel: prof.label,
      seatPos: new THREE.Vector3(seatX, 0.12, seatZ),
      chefStandPos,
      chefFacingRotY,
      dishMesh,
    };
  });

  // Floating Active Customer Diamond Marker
  const activeCustomerMarker = new THREE.Group();
  const markerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    }),
  );
  const markerDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), markerMat);
  activeCustomerMarker.add(markerDiamond);
  activeCustomerMarker.position.set(0, 2.3, 0);
  activeCustomerMarker.scale.setScalar(0.001);
  scene.add(activeCustomerMarker);

  // Order Floating Clipboard Icon
  const orderSpeechBubble = new THREE.Group();
  orderSpeechBubble.position.set(2.4, 2.4, 1.6);
  const bubbleBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.65, 0.08),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })),
  );
  orderSpeechBubble.add(bubbleBoard);
  const bubbleHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.1, 0.1),
    track(new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.4 })),
  );
  bubbleHeader.position.y = 0.22;
  orderSpeechBubble.add(bubbleHeader);
  orderSpeechBubble.scale.setScalar(0.001);
  scene.add(orderSpeechBubble);

  // 5. Potted Plants
  const potTerracotta = track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 }));
  const leafGreen = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 }));
  [
    [-6.6, 5.1],
    [6.6, 5.1],
    [6.6, -5.0],
    [-6.2, 7.2],
    [6.2, 7.2],
  ].forEach(([px, pz]) => {
    const plant = new THREE.Group();
    plant.position.set(px, 0, pz);
    addContactShadow(plant, shadowTex, 0.65, 0, 0);

    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.55, 14), potTerracotta);
    planter.position.y = 0.275;
    planter.castShadow = true;
    plant.add(planter);

    for (let f = 0; f < 5; f++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 7), leafGreen);
      const angle = (f / 5) * Math.PI * 2;
      frond.position.set(Math.cos(angle) * 0.18, 0.78, Math.sin(angle) * 0.18);
      frond.rotation.z = -Math.cos(angle) * 0.45;
      frond.rotation.x = Math.sin(angle) * 0.45;
      frond.castShadow = true;
      plant.add(frond);
    }
    scene.add(plant);
  });

  // 5b. Festive Cafe Fairy-Light Garland & Terrace Welcome Board
  const partyBulbColors = [0xfef08a, 0xfb7185, 0x34d399, 0x38bdf8, 0xfbbf24];
  [-6.9, 6.9].forEach((postX) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.6, 12), trimMat);
    post.position.set(postX, 1.8, 6.1);
    post.castShadow = true;
    scene.add(post);

    const postCap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), brassMat);
    postCap.position.set(postX, 3.62, 6.1);
    scene.add(postCap);
  });

  // Fairy lights strung across front terrace & back wall
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const bx = -6.7 + t * 13.4;
    const sag = Math.sin(t * Math.PI) * 0.45;
    const colorHex = partyBulbColors[i % partyBulbColors.length];
    const fairyMat = track(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      }),
    );

    const frontBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), fairyMat);
    frontBulb.position.set(bx, 3.55 - sag, 6.1);
    scene.add(frontBulb);

    const backBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), fairyMat);
    backBulb.position.set(bx, 4.18 - sag * 0.65, -5.7);
    scene.add(backBulb);
  }

  // Welcome A-Frame Chalkboard on Terrace (far left, clear of paths)
  const welcomeSign = new THREE.Group();
  welcomeSign.position.set(-5.2, 0.02, 6.45);
  welcomeSign.rotation.y = 0.35;
  const signFront = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.98, 0.06), boxWoodMat);
  signFront.position.set(0, 0.48, 0.14);
  signFront.rotation.x = -0.22;
  signFront.castShadow = true;
  welcomeSign.add(signFront);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.78, 0.07),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })),
  );
  signBoard.position.set(0, 0.5, 0.145);
  signBoard.rotation.x = -0.22;
  welcomeSign.add(signBoard);
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.98, 0.06), boxWoodMat);
  signBack.position.set(0, 0.48, -0.14);
  signBack.rotation.x = 0.22;
  welcomeSign.add(signBack);
  scene.add(welcomeSign);

  // 6. Hero 3D Chef Character + All Task Props
  const chefBuild = buildHumanCharacter({
    skinColor: 0xd99b72,
    shirtColor: 0xffffff,
    apronColor: 0x047857,
    hairColor: 0x1e293b,
    hatType: 'chef',
    hasMustache: true,
  });
  chefBuild.root.position.set(-2.5, 0.05, -2.8);
  addContactShadow(chefBuild.root, shadowTex, 0.52, 0, 0);
  scene.add(chefBuild.root);

  // Prop 1: Notepad
  const notepad = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.03, 0.34),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })),
  );
  notepad.add(pad);
  notepad.position.set(0, -0.45, 0.14);
  notepad.visible = false;
  chefBuild.rightArm.add(notepad);

  // Prop 2: Chef Knife (for Potong Bahan!)
  const knife = new THREE.Group();
  const knifeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.18), darkMetalMat);
  knifeHandle.position.z = 0.06;
  knife.add(knifeHandle);
  const knifeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.34), steelMat);
  knifeBlade.position.set(0, -0.015, 0.3);
  knife.add(knifeBlade);
  knife.position.set(0, -0.44, 0.02);
  knife.visible = false;
  chefBuild.rightArm.add(knife);

  // Prop 3: Wooden Ladle (for Memasak!)
  const ladle = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), woodMat);
  handle.rotation.x = Math.PI / 2;
  handle.position.z = 0.25;
  ladle.add(handle);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), woodMat);
  scoop.position.z = 0.52;
  ladle.add(scoop);
  ladle.position.set(0, -0.44, 0);
  ladle.visible = false;
  chefBuild.rightArm.add(ladle);

  // Prop 4: Golden Serving Tray
  const tray = new THREE.Group();
  const trayDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.03, 22), brassMat);
  tray.add(trayDisc);
  const trayFood = buildMalaysianDishPlatter();
  trayFood.position.y = 0.02;
  tray.add(trayFood);
  tray.position.set(0, 0.15, 0.58);
  tray.visible = false;
  chefBuild.body.add(tray);

  // Prop 5: Ingredient Crate (for Ambil Bahan!)
  const basketProp = new THREE.Group();
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.22, 0.34),
    track(new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.65 })),
  );
  basketProp.add(crate);
  const crateVeg = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })),
  );
  crateVeg.position.set(-0.08, 0.12, 0);
  basketProp.add(crateVeg);
  const crateVeg2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 10, 8),
    track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 })),
  );
  crateVeg2.position.set(0.09, 0.12, 0.02);
  basketProp.add(crateVeg2);
  basketProp.position.set(0, 0.15, 0.52);
  basketProp.visible = false;
  chefBuild.body.add(basketProp);

  const chef: ChefRig = {
    ...chefBuild,
    notepad,
    knife,
    ladle,
    tray,
    basketProp,
  };

  // Floor Target Ring (highlights where Chef should walk next)
  const stationRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 32),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      }),
    ),
  );
  stationRing.rotation.x = -Math.PI / 2;
  stationRing.position.set(0, 0.045, 0);
  stationRing.visible = false;
  scene.add(stationRing);

  // Player Click-to-Walk Destination Ring
  const walkRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.38, 24),
    track(
      new THREE.MeshBasicMaterial({
        color: 0x059669,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    ),
  );
  walkRing.rotation.x = -Math.PI / 2;
  walkRing.position.set(0, 0.04, 0);
  walkRing.visible = false;
  scene.add(walkRing);

  // Invisible Floor Raycast Plane for Click-to-Walk across the whole cafe
  const floorHitMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(14.5, 13.5),
    track(new THREE.MeshBasicMaterial({ visible: false })),
  );
  floorHitMesh.rotation.x = -Math.PI / 2;
  floorHitMesh.position.set(0, 0.02, 0.6);
  scene.add(floorHitMesh);

  const kitchenStations: KitchenStations = {
    pick: {
      pos: new THREE.Vector3(-5.05, 0.05, 0.2),
      rotY: -Math.PI / 2,
      label: 'Stesen 1: Ambil Bahan di Rak',
    },
    chop: {
      pos: new THREE.Vector3(-2.7, 0.05, -3.65),
      rotY: Math.PI,
      label: 'Stesen 2: Potong Bahan di Papan Pemotong',
    },
    cook: {
      pos: new THREE.Vector3(-5.6, 0.05, -3.65),
      rotY: Math.PI,
      label: 'Stesen 3: Memasak di Dapur',
    },
  };

  return {
    chef,
    customerSpots,
    kitchenStations,
    stationRing,
    walkRing,
    floorHitMesh,
    activeCustomerMarker,
    orderSpeechBubble,
    ingredientBowls,
    basketTokens,
    steamParticles,
    burnerGlowMats,
    potLid,
    choppedVeggies,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
