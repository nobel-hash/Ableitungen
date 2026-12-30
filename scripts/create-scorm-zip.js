import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const OUTPUT_ZIP_PATH = path.join(ROOT_DIR, 'scorm-package.zip');

function addDirToZipRoot(zip, baseDir, currentDir = baseDir) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  let count = 0;

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      count += addDirToZipRoot(zip, baseDir, fullPath);
    } else if (entry.isFile()) {
      const relPath = path.relative(baseDir, fullPath).split(path.sep).join('/');
      const data = fs.readFileSync(fullPath);
      zip.file(relPath, data);
      count += 1;
    }
  }
  return count;
}

async function run() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('Fehler: dist/-Verzeichnis fehlt. Bitte zuerst vite build ausführen.');
    process.exit(1);
  }

  const indexPath = path.join(DIST_DIR, 'index.html');
  const manifestPath = path.join(DIST_DIR, 'imsmanifest.xml');

  if (!fs.existsSync(indexPath) || !fs.existsSync(manifestPath)) {
    console.error(
      'Fehler: dist/index.html oder dist/imsmanifest.xml fehlt. Bitte Manifest-Skript zuerst ausführen.'
    );
    process.exit(1);
  }

  const zip = new JSZip();
  const fileCount = addDirToZipRoot(zip, DIST_DIR);

  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  fs.writeFileSync(OUTPUT_ZIP_PATH, buffer);
  const sizeKb = (buffer.length / 1024).toFixed(1);
  console.log(
    `[SCORM 1.2] scorm-package.zip im Projektstammverzeichnis erstellt (${fileCount} Dateien direkt im ZIP-Root, ${sizeKb} KB).`
  );
}

run().catch((err) => {
  console.error('Fehler beim Erstellen von scorm-package.zip:', err);
  process.exit(1);
});
