const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('index.html',read('base.html').replaceAll('{{version}}',read('VERSION').trim()).replace('/*SCRIPT*/',()=>read('../../tools/legs.js')+'\n'+read('../../tools/rig.js')+'\n'+read('pose.js')+'\n'+read('paper.js')+'\n'+read('figure.js')))
