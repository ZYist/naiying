const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const scripts=['../../tools/legs.js','../../tools/rig.js','../../stage/scenes.js',
 '../../stage/paper.js','../../stage/controls.js','pose.js','figure.js']
fs.writeFileSync('index.html',read('base.html')
 .replaceAll('{{version}}',read('VERSION').trim())
 .replace('/*SCRIPT*/',()=>scripts.map(read).join('\n')))
