import fs from "node:fs/promises";
import path from "node:path";

export async function copyDirRecursive(params: { src: string; dst: string }): Promise<void> {
  const { src, dst } = params;
  await fs.mkdir(dst, { recursive: true });

  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const from = path.join(src, entry.name);
    const to = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      await copyDirRecursive({ src: from, dst: to });
    } else if (entry.isFile()) {
      await fs.copyFile(from, to);
    }
  }
}

