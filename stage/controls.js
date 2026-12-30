function stageOnly(){
 const copy=$('stage').cloneNode(true)
 delete copy.dataset.actor
 for(const id of ['guides','canes','puppet','showThrough','pool','focus'])copy.querySelector('#'+id)?.remove()
 return new XMLSerializer().serializeToString(copy).replace(/>\s+</g,"><")
}
function chooseStage(id){
 $('land').checked=true
 setStage(id)
 sync()
}
function sceneName(){
 return stageById($('background').value).name+($('land').checked?'':'-空幕')
}
function addStageChoice({id,name}){
  $('background').add(new Option(name,id))
  const b=document.createElement('button')
  b.dataset.scene=id
  b.onclick=()=>chooseStage(id)
  b.textContent=name
  $('choices').append(b)
}
function stageControls(){
 const requested=new URLSearchParams(location.search).get('scene')
 stages.forEach(addStageChoice)
 $('background').value=stageById(requested)?.id||defaultStage
 $('background').onchange=e=>chooseStage(e.target.value)
 $('land').onchange=sync
 $('downloadStage').onclick=()=>download(sceneName()+'.svg',stageOnly())
}
function stageThumbnails(){
 const current=$('background').value
 stages.forEach((_,i)=>stageThumbnail($('choices').children[i]))
 setStage(current)
 draw()
}
function stageThumbnail(b){
  setStage(b.dataset.scene)
  const img=new Image()
  img.alt=''
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(stageOnly())
  b.prepend(img)
}
function syncStage(){
 refreshDesk()
 for(const b of $('choices').children)b.setAttribute('aria-pressed',b.dataset.scene===$('background').value)
}
