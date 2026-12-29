// Read only the serializable stage metadata used by the launcher and CLI.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm')
const source=['scenes','paper'].map(file=>fs.readFileSync(path.join(__dirname,'../stage',file+'.js'),'utf8')).join('\n')
module.exports=vm.runInNewContext(source+'\nstages.map(({id,name})=>({id,name}))')
if(require.main===module && !module.exports.some(s=>s.id===process.argv[2])){
 console.error('Available scenes:',module.exports.map(s=>s.id).join(', '))
 process.exitCode=1
}
