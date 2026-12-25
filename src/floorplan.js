// floorplan.js — real-case floor plan data + 3D house builder.
// Coordinates: x east 0..15.6 m, y south->north 0..11.0 m (see data/real-case.json).
// This file is loaded as a classic script before the module script in index.html
// and exposes window.TILE_APP.floorplan. It intentionally contains the same
// room rectangles as data/real-case.json so the demo still works when opened
// via file:// (where fetch() of the JSON is blocked by the browser).
window.TILE_APP = window.TILE_APP || {};

window.TILE_APP.realCase = {
  name: '一层+二层实测案例',
  outer: { width_m: 15.6, depth_m: 11.0, terrace_depth_m: 2.45 },
  wall_height_m: 2.8,
  floors: [
    { floor: 1, label: '一层', rooms: [
      { name: '卧室1', x: 0, y: 0, w: 4.2, d: 3.9, area_m2: 14.49, floor: 'tile' },
      { name: '卧室2', x: 0, y: 7.1, w: 4.2, d: 3.9, area_m2: 14.49, floor: 'tile' },
      { name: '卫生间', x: 0, y: 3.9, w: 4.2, d: 3.2, area_m2: null, floor: 'tile' },
      { name: '楼梯间+储物间', x: 4.2, y: 7.1, w: 7.2, d: 3.9, area_m2: null, floor: 'tile' },
      { name: '堂屋', x: 4.2, y: 0, w: 7.2, d: 7.1, area_m2: null, floor: 'tile' },
      { name: '厨房', x: 11.4, y: 6.5, w: 4.2, d: 4.5, area_m2: 18.84, floor: 'tile' },
      { name: '餐厅', x: 11.4, y: 0, w: 4.2, d: 6.0, area_m2: 22.8, floor: 'tile' },
      { name: '门厅', x: 4.2, y: -2.45, w: 7.2, d: 2.45, area_m2: null, floor: 'tile' }
    ]},
    { floor: 2, label: '二层', rooms: [
      { name: '卧室（西北）', x: 0, y: 7.1, w: 4.2, d: 3.9, area_m2: 14.49, floor: 'wood' },
      { name: '卧室（西南）', x: 0, y: 0, w: 4.2, d: 3.9, area_m2: 14.49, floor: 'wood' },
      { name: '卫生间', x: 0, y: 3.9, w: 4.2, d: 3.2, area_m2: null, floor: 'tile' },
      { name: '楼梯间', x: 4.2, y: 7.1, w: 7.2, d: 3.9, area_m2: null, floor: 'tile' },
      { name: '二楼公区', x: 4.2, y: 0, w: 7.2, d: 7.1, area_m2: null, floor: 'tile' },
      { name: '标间', x: 11.4, y: 5.0, w: 4.2, d: 6.0, area_m2: 22.8, floor: 'tile' },
      { name: '卧室', x: 11.4, y: 0, w: 4.2, d: 5.0, area_m2: 18.85, floor: 'tile' },
      { name: '露台', x: 4.2, y: -2.45, w: 7.2, d: 2.45, area_m2: null, floor: 'outdoor' }
    ]}
  ],
  tileSpecs: {
    groundMain: '1500x750mm',
    groundOther: ['1200x600mm', '800x800mm'],
    secondBedroom: '木地板',
    secondPublic: '1500x750mm',
    terrace: '300x600mm 室外防滑砖（暂定）'
  }
};

// Plan y (south->north) maps to Three.js -z so that north is up-screen
// when viewed from the default camera. x stays x.
function planToWorld(x, y, floorIndex) {
  return { x: x - 7.8, z: 5.5 - y, y: floorIndex * 2.8 };
}

window.TILE_APP.floorplan = {
  realCase: window.TILE_APP.realCase,
  planToWorld,

  // Total tiled floor area (m2) for one floor, using rectangle areas.
  // Rooms marked wood/outdoor are excluded unless opts.include is given.
  tiledArea(floorData, opts) {
    const include = (opts && opts.include) || ['tile'];
    return floorData.rooms
      .filter((r) => include.includes(r.floor))
      .reduce((sum, r) => sum + r.w * r.d, 0);
  },

  // Build one floor: room floor slabs + outer walls + main partitions.
  // Returns { group, floorMeshes } where floorMeshes are the tileable slabs.
  buildFloor(THREE, floorData, floorIndex, materials) {
    const group = new THREE.Group();
    group.name = floorData.label;
    const floorMeshes = [];
    const H = window.TILE_APP.realCase.wall_height_m;
    const baseY = floorIndex * H;

    for (const room of floorData.rooms) {
      const mat = room.floor === 'wood' ? materials.wood
        : room.floor === 'outdoor' ? materials.outdoor : materials.tile;
      const geo = new THREE.PlaneGeometry(room.w, room.d);
      const mesh = new THREE.Mesh(geo, mat.clone());
      mesh.rotation.x = -Math.PI / 2;
      const c = planToWorld(room.x + room.w / 2, room.y + room.d / 2, floorIndex);
      mesh.position.set(c.x, baseY + 0.01, c.z);
      mesh.userData = { room, tileable: room.floor === 'tile' };
      mesh.receiveShadow = true;
      group.add(mesh);
      floorMeshes.push(mesh);
    }

    // Outer walls (dollhouse style: south wall low so the inside is visible).
    const wallMat = materials.wall;
    const addWall = (w, h, d, cx, cz, low) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, low ? h * 0.45 : h, d), wallMat);
      wall.position.set(cx, baseY + (low ? h * 0.45 : h) / 2, cz);
      wall.castShadow = true; wall.receiveShadow = true;
      group.add(wall);
    };
    // x: 0..15.6 -> world -7.8..7.8 ; y: -2.45..11.0 -> world z 7.95..-5.5
    addWall(15.6, H, 0.2, 0, -5.6);            // north wall
    addWall(15.6, H, 0.2, 0, 8.05, true);      // south wall (low, dollhouse)
    addWall(0.2, H, 13.65, -7.9, 1.22);        // west wall
    addWall(0.2, H, 13.65, 7.9, 1.22);         // east wall
    // Main interior partitions.
    addWall(0.15, H, 11.0, -3.6, 0);           // x = 4.2
    addWall(0.15, H, 11.0, 3.6, 0);            // x = 11.4
    addWall(4.2, H, 0.15, -5.7, -1.6);         // west strip, y = 3.9
    addWall(4.2, H, 0.15, -5.7, 1.6);          // west strip, y = 7.1
    return { group, floorMeshes };
  }
};
