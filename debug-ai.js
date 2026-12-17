const fs = require('fs');
const path = require('path');

const files = [
  'server/modules/ai/master.agent.js',
  'server/modules/ai/rag.service.js',
  'server/modules/ai/ai.routes.js'
];

files.forEach(file => {
  try {
    console.log(`Trying to require ${file}...`);
    require(path.resolve(process.cwd(), file));
    console.log(`Successfully required ${file}`);
  } catch (e) {
    console.error(`Error requiring ${file}:`, e);
  }
});
