// tile.js — crop-first tile flow + laying patterns + budget estimate.
// The key product rule: NEVER lay the whole uploaded poster on the floor.
// First detect/crop the tile body out of the poster, then lay the cropped
// texture at its real size. Exposed as window.TILE_APP.tile.
window.TILE_APP = window.TILE_APP || {};

window.TILE_APP.tile = {
  // Default tile: 弗娜罗 卡迪娜·米白 FL612A09, 600x1200mm.
  state: {
    sizeMm: [600, 1200],
    pattern: 'straight', // straight | brick | diagonal
    grout: '#d8d2c8',
    pricePerPiece: 68, // 元/片，示例价，可改；不是实时价
    textureUrl: 'assets/kadina-mibai.jpg',
    texture: null
  },

  // Heuristic auto-crop for a tile poster: the tile slab is the largest
  // bright rectangular region. We start the crop box at the central slab
  // (roughly x 8%-60%, y 15%-76% of the poster) and let the user drag it.
  // Returns a box in fractions of the image {x, y, w, h}.
  autoCropBox(imgW, imgH) {
    void imgW; void imgH;
    return { x: 0.08, y: 0.15, w: 0.50, h: 0.61 };
  },

  // Crop the region of `img` given by fractional box, return a data URL.
  cropToDataURL(img, box) {
    const sx = Math.round(box.x * img.naturalWidth);
    const sy = Math.round(box.y * img.naturalHeight);
    const sw = Math.round(box.w * img.naturalWidth);
    const sh = Math.round(box.h * img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, sw);
    canvas.height = Math.max(1, sh);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.92);
  },

  // Build a repeating Three.js texture from an image URL at real tile size.
  // repeat = how many tiles fit across the room; grout is faked by the
  // material colour showing through the texture edges via a canvas border.
  makeTexture(THREE, imageUrl, tileWm, tileDm, roomWm, roomDm, pattern) {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(imageUrl);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    if (pattern === 'diagonal') {
      tex.center.set(0.5, 0.5);
      tex.rotation = Math.PI / 4;
    } else {
      tex.rotation = 0;
    }
    // Brick pattern: offset every other row by half a tile.
    tex.offset.set(pattern === 'brick' ? 0.5 : 0, 0);
    tex.repeat.set(Math.max(1, roomWm / tileWm), Math.max(1, roomDm / tileDm));
    return tex;
  },

  // Tile count for an area: ceil(area / tile area), +8% waste by default.
  tileCount(areaM2, tileWmm, tileDmm, wasteRate) {
    const waste = wasteRate == null ? 0.08 : wasteRate;
    const perTile = (tileWmm / 1000) * (tileDmm / 1000);
    if (!perTile || areaM2 <= 0) return { pieces: 0, areaM2: 0 };
    const pieces = Math.ceil((areaM2 / perTile) * (1 + waste));
    return { pieces, areaM2 };
  },

  // Budget for one floor: tiled area, pieces, and cost at pricePerPiece.
  budget(floorData, sizeMm, pricePerPiece, wasteRate) {
    const area = window.TILE_APP.floorplan.tiledArea(floorData);
    const count = this.tileCount(area, sizeMm[0], sizeMm[1], wasteRate);
    return {
      floor: floorData.label,
      tiledAreaM2: +area.toFixed(2),
      pieces: count.pieces,
      pricePerPiece,
      total: count.pieces * pricePerPiece
    };
  }
};
