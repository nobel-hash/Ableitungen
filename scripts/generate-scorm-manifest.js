import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const MANIFEST_PATH = path.join(DIST_DIR, 'imsmanifest.xml');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function collectFilesRecursively(baseDir, currentDir = baseDir) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFilesRecursively(baseDir, fullPath));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
      if (rel !== 'imsmanifest.xml') {
        files.push(rel);
      }
    }
  }

  return files.sort((a, b) => {
    if (a === 'index.html') return -1;
    if (b === 'index.html') return 1;
    return a.localeCompare(b);
  });
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('Fehler: Das dist/-Verzeichnis existiert nicht. Bitte zuerst "vite build" ausführen.');
  process.exit(1);
}

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error('Fehler: dist/index.html wurde nicht gefunden.');
  process.exit(1);
}

const relativeFiles = collectFilesRecursively(DIST_DIR);
const fileNodes = relativeFiles
  .map((href) => `      <file href="${escapeXml(href)}" />`)
  .join('\n');

const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST_ABLEITUNGEN_2027" version="1.2"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                      http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG_ABLEITUNGEN_2027">
    <organization identifier="ORG_ABLEITUNGEN_2027">
      <title>Ableitungen 2027 – Interaktive Lernplattform</title>
      <item identifier="ITEM_ABLEITUNGEN_2027" identifierref="RES_ABLEITUNGEN_2027" isvisible="true">
        <title>Ableitungen 2027 (Differentialrechnung &amp; Adventsfinale)</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_ABLEITUNGEN_2027" type="webcontent" adlcp:scormtype="sco" href="index.html">
${fileNodes}
    </resource>
  </resources>
</manifest>
`;

fs.writeFileSync(MANIFEST_PATH, manifestXml, 'utf8');
console.log(
  `[SCORM 1.2] dist/imsmanifest.xml erfolgreich erzeugt (${relativeFiles.length} Dateien referenziert).`
);
