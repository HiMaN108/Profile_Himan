import { OrthographicCamera, Vector3 } from "three";
import model from "./island.json";
import { INTERACTION, TIMING } from "./tuning";

/**
 * Project the Blender mesh with Three.js. Rasterize the small viewport directly
 * into a Phaser canvas texture so even Canvas-only devices get the same pixels.
 */
export function createDiorama(scene: Phaser.Scene) {
  const width = 184, height = 144;
  const texture = scene.textures.createCanvas("island", width, height)!;
  const ctx = texture.getContext();
  const pixels = ctx.createImageData(width, height);
  const depth = new Float32Array(width * height);
  const vertices = model.vertices.map(([x, y, z]) => new Vector3(x / 10, y / 10, z / 10));
  const projected = vertices.map(() => new Vector3());
  const camera = new OrthographicCamera(-92, 92, 72, -72, 1, 500);
  camera.up.set(0, 0, 1);

  function draw(angle: number) {
    camera.position.set(200 * Math.sin(angle), -200 * Math.cos(angle), 114);
    camera.lookAt(0, 0, 41);
    camera.updateMatrixWorld();
    vertices.forEach((v, i) => {
      const p = projected[i].copy(v).project(camera);
      p.x = (1 + p.x) * width / 2;
      p.y = (1 - p.y) * height / 2;
    });
    depth.fill(Infinity);
    pixels.data.fill(0);
    for (const [i, j, k, color] of model.triangles) {
      const a = projected[i], b = projected[j], c = projected[k];
      const bx = b.x - a.x, by = b.y - a.y, cx = c.x - a.x, cy = c.y - a.y;
      const area = bx * cy - by * cx;
      if (Math.abs(area) < 0.001) continue;
      const left = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x)));
      const right = Math.min(width - 1, Math.max(a.x, b.x, c.x));
      const top = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y)));
      const bottom = Math.min(height - 1, Math.max(a.y, b.y, c.y));
      // Barycentric depth test keeps fronds and cliff edges crisp as they turn.
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const u = ((x - a.x) * cy - (y - a.y) * cx) / area;
          const v = ((y - a.y) * bx - (x - a.x) * by) / area;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const z = a.z + (b.z - a.z) * u + (c.z - a.z) * v;
          const n = y * width + x;
          if (depth[n] <= z) continue;
          depth[n] = z;
          pixels.data[4*n] = color >> 16;
          pixels.data[4*n+1] = (color >> 8) & 255;
          pixels.data[4*n+2] = color & 255;
          pixels.data[4*n+3] = 255;
        }
      }
    }
    ctx.putImageData(pixels, 0, 0);
    texture.refresh();
  }

  let last = 0, angle = -0.21;
  draw(angle);
  return (time: number, turn: number) => {
    if (time - last < TIMING.titleFrame) return;
    last = time;
    const change = (turn * INTERACTION.maxTitleTurn - angle) * INTERACTION.titleSmoothing;
    if (Math.abs(change) < 0.0004) return;
    angle += change;
    draw(angle);
  };
}
