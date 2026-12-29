const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const root = path.join(__dirname, '..', 'styles')
const task = process.argv[2]
if (!['build','test'].includes(task)) throw Error('Expected build or test')
for (const folder of fs.readdirSync(root, {withFileTypes:true})) {
  if (!folder.isDirectory()) continue
  const cwd = path.join(root, folder.name)
  const run = file => execFileSync(process.execPath, [file], {cwd, stdio:'inherit'})
  console.log(task, folder.name)
  run(path.join(__dirname, task + '.cjs'))
  if (task === 'test' && fs.existsSync(path.join(cwd,'qa.cjs'))) run('qa.cjs')
}
if(task==='build') require('./home.cjs')
