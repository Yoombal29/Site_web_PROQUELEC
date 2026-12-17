import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const files = [
  './server/modules/ai/master.agent.js',
  './server/modules/ai/rag.service.js',
  './server/modules/ai/ai.routes.js'
];

for (const file of files) {
  try {
    console.log(`Trying to import ${file}...`);
    await import(file);
    console.log(`Successfully imported ${file}`);
  } catch (e) {
    console.error(`Error importing ${file}:`, e);
  }
}
