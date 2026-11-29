import * as THREE from 'three';

function makePixelCanvas(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface VoxelTextureSet {
  grassTop: THREE.CanvasTexture;
  stoneTile: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  bookshelf: THREE.CanvasTexture;
  obsidianRune: THREE.CanvasTexture;
  parchment: THREE.CanvasTexture;
  addPhotoFrame: THREE.CanvasTexture;
  addCertFrame: THREE.CanvasTexture;
  dispose: () => void;
}

export function createVoxelTextures(maxAnisotropy: number): VoxelTextureSet {
  const grassTop = makePixelCanvas(
    16,
    (ctx) => {
      const palette = ['#4ade80', '#22c55e', '#16a34a', '#34d399'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const idx = (x * 7 + y * 13 + ((x ^ y) % 3)) % palette.length;
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    maxAnisotropy,
  );

  const stoneTile = makePixelCanvas(
    16,
    (ctx) => {
      const palette = ['#64748b', '#475569', '#94a3b8', '#526072'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const idx = (x * 11 + y * 5 + (x % 4 === 0 ? 1 : 0)) % palette.length;
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(8, 0, 1, 7);
      ctx.fillRect(3, 8, 1, 8);
    },
    maxAnisotropy,
  );

  const woodPlank = makePixelCanvas(
    16,
    (ctx) => {
      const palette = ['#b45309', '#92400e', '#d97706', '#78350f'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const seam = y % 4 === 0;
          ctx.fillStyle = seam ? '#78350f' : palette[(x + y * 3) % 3];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    maxAnisotropy,
  );

  const roofTile = makePixelCanvas(
    16,
    (ctx) => {
      const palette = ['#dc2626', '#b91c1c', '#ef4444', '#991b1b'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const idx = (Math.floor(y / 2) + (x % 4 === 0 ? 1 : 0)) % palette.length;
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    maxAnisotropy,
  );

  const bookshelf = makePixelCanvas(
    16,
    (ctx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(1, 2, 14, 5);
      ctx.fillRect(1, 9, 14, 5);
      const spines = ['#0d9488', '#f59e0b', '#3b82f6', '#ec4899', '#10b981', '#e11d48'];
      for (let x = 1; x < 15; x += 2) {
        ctx.fillStyle = spines[(x * 3) % spines.length];
        ctx.fillRect(x, 2, 2, 5);
        ctx.fillStyle = spines[(x * 5 + 2) % spines.length];
        ctx.fillRect(x, 9, 2, 5);
      }
    },
    maxAnisotropy,
  );

  const obsidianRune = makePixelCanvas(
    16,
    (ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(4, 4, 8, 2);
      ctx.fillRect(4, 10, 8, 2);
      ctx.fillRect(6, 6, 4, 4);
    },
    maxAnisotropy,
  );

  const parchment = makePixelCanvas(
    64,
    (ctx) => {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, 0, 64, 64);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 60, 60);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(10, 14, 44, 4);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(10, 24, 36, 3);
      ctx.fillRect(10, 32, 40, 3);
      ctx.fillRect(10, 40, 28, 3);
    },
    maxAnisotropy,
  );

  const addPhotoFrame = makePixelCanvas(
    128,
    (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 120, 120);
      ctx.fillStyle = '#334155';
      ctx.fillRect(16, 16, 96, 96);
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(24, 72, 32, 32);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(48, 56, 48, 48);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(80, 28, 16, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Add photo', 64, 102);
    },
    maxAnisotropy,
  );

  const addCertFrame = makePixelCanvas(
    128,
    (ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 120, 120);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(14, 18, 100, 92);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(52, 28, 24, 24);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Add certificate', 64, 88);
    },
    maxAnisotropy,
  );

  return {
    grassTop,
    stoneTile,
    woodPlank,
    roofTile,
    bookshelf,
    obsidianRune,
    parchment,
    addPhotoFrame,
    addCertFrame,
    dispose: () => {
      grassTop.dispose();
      stoneTile.dispose();
      woodPlank.dispose();
      roofTile.dispose();
      bookshelf.dispose();
      obsidianRune.dispose();
      parchment.dispose();
      addPhotoFrame.dispose();
      addCertFrame.dispose();
    },
  };
}

export function createSignTexture(
  title: string,
  subtitle: string,
  accentHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 120);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title.slice(0, 19), 128, 54);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px monospace';
    ctx.fillText(subtitle.slice(0, 26), 128, 90);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createPhotoCanvasTexture(
  src: string,
  maxAnisotropy: number,
  borderColor = '#d97706',
  slotLabel?: string,
): Promise<THREE.CanvasTexture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 256, 256);
        const scale = Math.max(240 / img.width, 240 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, 246, 246);

        if (slotLabel) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(10, 10, 66, 26);
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(slotLabel, 16, 28);
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = reject;
    img.src = src;
  });
}
