// furniture.js — simple box-built furniture that can be dragged on the floor.
// Prices are editable example/reference prices, NOT live store prices.
// Exposed as window.TILE_APP.furniture.
window.TILE_APP = window.TILE_APP || {};

window.TILE_APP.furniture = {
  // Catalogue: name, footprint (w x d, metres), height, colour, reference price (CNY).
  catalogue: [
    { id: 'sofa', name: '三人沙发', w: 2.2, d: 0.9, h: 0.85, color: 0x8a7f72, price: 2999 },
    { id: 'sofa1', name: '单人沙发', w: 0.9, d: 0.9, h: 0.85, color: 0x7d8a6a, price: 1299 },
    { id: 'dining', name: '餐桌（大圆桌）', w: 1.8, d: 1.8, h: 0.75, color: 0x9c7a54, price: 1899 },
    { id: 'bed', name: '双人床', w: 1.8, d: 2.0, h: 0.6, color: 0x6a7d8a, price: 2599 },
    { id: 'cabinet', name: '电视柜', w: 2.0, d: 0.45, h: 0.5, color: 0x5a4a3a, price: 999 },
    { id: 'island', name: '厨房岛台 800x1800', w: 1.8, d: 0.8, h: 0.9, color: 0xd8d2c8, price: 3499 },
    { id: 'plant', name: '绿植', w: 0.5, d: 0.5, h: 1.1, color: 0x4a7a3a, price: 199 }
  ],

  makePiece(THREE, item, x, z, floorY) {
    const group = new THREE.Group();
    group.name = item.name;
    const mat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(item.w, item.h, item.d), mat);
    body.position.y = item.h / 2;
    body.castShadow = true; body.receiveShadow = true;
    group.add(body);
    // A slightly darker top so pieces read as furniture, not plain boxes.
    const top = new THREE.Mesh(
      new THREE.BoxGeometry(item.w * 0.96, 0.06, item.d * 0.96),
      new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.5 })
    );
    top.position.y = item.h + 0.03;
    top.castShadow = true;
    group.add(top);
    group.position.set(x, floorY, z);
    group.userData = { furniture: item, draggable: true };
    body.userData = { furniture: item, draggable: true, root: group };
    return group;
  },

  // Default layout for the ground floor (world coords, see floorplan.js).
  defaultLayout() {
    return [
      { id: 'sofa', x: 0, z: 2.5 },
      { id: 'dining', x: 5.7, z: 3.0 },
      { id: 'bed', x: -5.7, z: -3.5 },
      { id: 'cabinet', x: 0, z: 5.2 },
      { id: 'island', x: 5.7, z: -3.8 }
    ];
  },

  // Drag support: call from pointer events. Returns the dragged group or null.
  // Usage: on pointerdown, pick with a raycaster; if a draggable is hit,
  // store it; on pointermove, move it along the floor plane (y = floorY).
  dragPlane(THREE) {
    return new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  }
};
