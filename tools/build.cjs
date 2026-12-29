const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('index.html',read('base.html').replace('/*SCRIPT*/',()=>read('pose.js')+'\n'+read('paper.js')+'\n'+read('figure.js')))
