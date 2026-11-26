import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

await mkdir(outDir, { recursive: true });
await copyFile(source, target);

const sourceBytes = (await stat(source)).size;
const targetBytes = (await stat(target)).size;

if (sourceBytes !== targetBytes) {
  throw new Error(
    `entry.png copy mismatch: source is ${sourceBytes} bytes but copy is ${targetBytes} bytes`,
  );
}

// Validate the copied file is a real 1024x1024 PNG, not just the right size.
const header = await readFile(target);
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!header.subarray(0, 8).equals(pngSignature)) {
  throw new Error("entry.png copy is not a PNG: bad signature");
}
const width = header.readUInt32BE(16);
const height = header.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(
    `entry.png copy has wrong dimensions: ${width}x${height}, expected 1024x1024`,
  );
}

console.log(`Copied entry.png (${targetBytes} bytes) to ${target}`);
