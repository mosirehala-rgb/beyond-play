// Offline regeneration from the bundled originals. Uses the same Playwright setup as check-desktop.mjs.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const folder = fileURLToPath(new URL('../public/cursors/', import.meta.url))
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const keys = ['arrow', 'link', 'text']
const pixels = await decode().finally(() => browser.close())

async function decode() {
  const p = await browser.newPage()
  await p.goto(pathToFileURL(path.join(folder,'LICENSE.txt')).href)
  const raw=keys.map(k=>fs.readFileSync(path.join(folder,k+'-animated.png')).toString('base64'))
  return p.evaluate(async raw=>{
   const sets=[]
   for(const s of raw){
    const decoder=new ImageDecoder({data:Uint8Array.from(atob(s),c=>c.charCodeAt(0)),type:'image/png'})
    await decoder.tracks.ready
    const c=document.createElement('canvas')
    c.width=c.height=32
    const ctx=c.getContext('2d',{willReadFrequently:true}), frames=[]
    for(let i=0;i<decoder.tracks.selectedTrack.frameCount;i++){
      const {image}=await decoder.decode({frameIndex:i})
      ctx.clearRect(0,0,32,32)
      ctx.drawImage(image,0,0)
      frames.push({duration:image.duration,rgba:btoa(String.fromCharCode(...ctx.getImageData(0,0,32,32).data))})
      image.close()
    }
    sets.push(frames)
   }
   return sets
  },raw)
}

// Trace the original APNG samples, including holes in the cat's face.
// Work in source pixels. The SVG viewBox uses tenths of a pixel.
function contours(rgba, layer, coral, face) {
  function value(x,y) {
    if(x<0 || x>=32 || y<0 || y>=32) return 0
    const i = (y*32+x)*4
    const a = rgba[i+3]/255
    if (!layer) return a
    if (face) {
      const {x:cx,y:cy,s,c,direction:d}=face
      const dx=x+.5-cx,dy=y+.5-cy
      const u=dx*c+dy*d, v=-dx*d+dy*c
      // Replace the source facial pixels with the surrounding coat. Preserve
      // the contour by sampling the local alpha one pixel toward the edge.
      if ((u/(3.6*s+.6))**2+((v-.7*s)/(2.6*s+.5))**2<1) {
        const alpha=(i,j)=>rgba[(j*32+i)*4+3]/255
        return Math.min(a,alpha(x-1,y),alpha(x+1,y),alpha(x,y-1),alpha(x,y+1))
      }
    }
    const brightness = coral ? (rgba[i+1]-42)/154 : rgba[i+1]/255
    return a*Math.min(1, Math.max(0, brightness))
  }
  const threshold = layer ? .485 : .49
  const segments = new Map()
  const points = new Map()
  for (let y=-1;y<32;y++) for(let x=-1;x<32;x++) {
    const z=[value(x,y),value(x+1,y),value(x+1,y+1),value(x,y+1)]
    const inside=z.map(v=>v>=threshold)
    const crossing=[]
    for(let i=0;i<4;i++) {
      const j=(i+1)%4
      if (inside[i]===inside[j]) continue
      const f=(threshold-z[i])/(z[j]-z[i])
      const k=(y+1)*68+(x+1)*2+[0,3,68,1][i]
      points.set(k,[x+.5+[f,1,1-f,0][i],y+.5+[0,f,1,1-f][i]])
      crossing.push(k)
    }
    if(crossing.length===4 && inside[0] !== (z.reduce((s,v)=>s+v)/4>threshold)) crossing.push(crossing.shift())
    for(let i=0;i<crossing.length;i+=2) {
      const a=crossing[i],b=crossing[i+1]
      if(!segments.has(a))segments.set(a,[])
      if(!segments.has(b))segments.set(b,[])
      segments.get(a).push(b)
      segments.get(b).push(a)
    }
  }
  const loops=[]
  for(const start of segments.keys()){
    const loop=[]
    let k=start
    while(segments.has(k)){
      loop.push(points.get(k))
      const next=segments.get(k).find(n=>segments.has(n))
      segments.delete(k)
      k=next
    }
    const area=loop.reduce((s,[x,y],i)=>{const [a,b]=loop[(i+1)%loop.length];return s+x*b-y*a},0)*.5
    if(Math.abs(area)>.085)loops.push(loop)
  }
  return loops
}

function curve(loop, dx=0, dy=0) {
  const N=loop.length
  const xs=loop.map(a=>a[0]),ys=loop.map(a=>a[1])
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys)
  if(Math.max(w,h)<1.9){
    const cx=Math.round((dx+Math.min(...xs)+w/2)*10)
    const cy=Math.round((dy+Math.min(...ys)+h/2)*10)
    const r=Math.max(5, Math.round((w+h)*2.6))
    return 'M'+(cx-r)+' '+cy+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 -'+(2*r)+' 0Z'
  }
  const points=loop.map(([x,y],i)=>{
    const prev=loop[(i+N-1)%N],next=loop[(i+1)%N]
    return [x*.78+.11*(prev[0]+next[0])+dx,y*.78+.11*(prev[1]+next[1])+dy]
  })
  const coord=([x,y])=>Math.round(x*10)+' '+Math.round(y*10)
  const mid=([x,y],[u,v])=>[(x+u)/2,(y+v)/2]
  const distance=([x,y],[u,v])=>(x-u)**2+(y-v)**2
  const index=points.reduce((best,p,i)=>distance(p,points[0])>distance(points[best],points[0])?i:best,0)
  function simplify(line) {
    const [x,y]=line[0], [u,v]=line.at(-1)
    const width=(u-x)**2+(v-y)**2
    let error=0,keep=0
    for(let i=1;i<line.length-1;i++){
      const [a,b]=line[i]
      const f=width ? Math.max(0,Math.min(1,((a-x)*(u-x)+(b-y)*(v-y))/width)) : 0
      const d=(x+f*(u-x)-a)**2+(y+f*(v-y)-b)**2
      if(d>error){error=d;keep=i}
    }
    if(error<.19**2)return [line[0]]
    return simplify(line.slice(0,keep+1)).concat(simplify(line.slice(keep)))
  }
  const nodes=simplify(points.slice(0,index+1)).concat(simplify([...points.slice(index),points[0]]))
  const p=nodes.length<3 ? points : nodes
  return 'M'+coord(mid(p.at(-1),p[0]))+'Q'+p.map((a,i)=>coord(a)+' '+coord(mid(a,p[(i+1)%p.length]))).join(' ')+'Z'
}
function vectorize(frame,coral=false,face=null) {
  const rgba=Buffer.from(frame.rgba,'base64')
  return [0,1].map(layer=>contours(rgba,layer,coral,face).map(l=>curve(l)).join('') || 'M0 0Z')
}

// Facial landmarks in the 32px originals. Keep the eyes separate even when
// antialiasing in a source frame connects them to an ear or the mouth.
// Each pose is [frame, midpoint of eyes (x,y), scale, tilt in degrees].
const tracks = [
  [[0,18.5,17.3,1],[15,18.5,17.3,1],[18,18.7,17.1,1],[21,19.9,15.9,1],[23,20,14.7,1],[25,18.8,13.6,.92],[27,17.3,12,.88,8],[30,13.6,10.9,.82,9],[33,10.5,10,.8],[36,7.9,9.5,.78],[38,7.25,9.4,.76]],
  [[0,7.1,13.5,.76],[3,7.3,14.1,.8],[6,8.9,15.9,.82,-10],[8,11.1,16.6,.77,-23],[10,13,18.5,.72,-30],[12,15,19.3,.75,-28],[14,16.2,19.5,.81,-28],[17,17,18,.9,-32],[20,17.6,14,.91,-28],[23,19.3,10.4,.96,-6],[25,19.8,9.9,1],[58,19.8,9.9,1],[61,18.3,10,1],[64,16.2,10.9,.94],[67,13.4,11.7,.92],[70,10.5,12.4,.84],[74,8.4,13.2,.78],[79,7.1,13.5,.76]],
  [[28,19,16.7,.68],[30,19,15.9,.86],[33,19,15.5,.94],[38,19,15.4,.94],[40,19.6,15.3,.94,-8],[42,19.4,15.1,.94,-16],[44,19.6,15.3,.94,-8],[46,19,15.4,.94],[50,19.3,16.1,.95,6],[53,20.4,17.4,.88,9],[62,20.4,17.4,.88,9],[64,18,15.3,.91,10],[67,14.3,12.6,.92,4],[70,12.7,13.2,.8],[73,10.2,13.1,.74],[77,7.8,13.3,.72]],
]
function pose(kind, frame, offsetX=0, offsetY=0, scale=1) {
  const t=kind===0 ? Math.min(frame,76-frame) : frame
  const list=tracks[kind]
  if(t<list[0][0] || t>list.at(-1)[0])return null
  const i=Math.max(1,list.findIndex(a=>a[0]>=t))
  const a=list[i-1],b=list[i]
  const ratio=(t-a[0])/(b[0]-a[0])
  const [px,py,size,angle]=[1,2,3,4].map(k=>(a[k]??0)*(1-ratio)+(b[k]??0)*ratio)
  const x=px+offsetX,y=py+offsetY,s=size*scale
  const c=Math.cos(angle*Math.PI/180),d=Math.sin(angle*Math.PI/180)
  const point=(u,v)=>[Math.round((x+s*(u*c-v*d))*10),Math.round((y+s*(u*d+v*c))*10)]
  const radius=Math.max(6, Math.round(7.5*s))
  const eyes=[-1.83,1.83].map(u=>{
    const [cx,cy]=point(u,0)
    return 'M'+(cx-radius)+' '+cy+'a'+radius+' '+radius+' 0 1 0 '+(2*radius)+' 0a'+radius+' '+radius+' 0 1 0 -'+(2*radius)+' 0Z'
  }).join('')
  const clearance=[[-1.83,0,2.42],[1.83,0,2.42],[0,2.3,2.1],[-1.55,2.2,2.05],[1.55,2.2,2.05]].map(([u,v,min])=>[...point(u,v).map(x=>x/10),min])
  return { d:eyes, x,y,s,c,direction:d,clearance }
}

// Fit the marks inside the silhouette when the cat squeezes through the tip.
// Keep both eyes clear of the outline and of each other.
function fitFace(kind,frame,rgba) {
  const original=pose(kind,frame)
  if(!original)return null
  const edge=contours(rgba,0,kind===1).flat()
  let score=Infinity, best
  for(const scale of [1,.92,.82])for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
    let penalty=(i*i+j*j)*.04+12*(1-scale)
    if(penalty>score) continue
    const candidate=pose(kind,frame,i*.2,j*.2,scale)
    for(const [x,y,min] of candidate.clearance) {
      let d=Infinity
      for(const [u,v] of edge) d=Math.min(d,(u-x)**2+(v-y)**2)
      penalty+=40*Math.max(0,min-Math.sqrt(d))**2
    }
    if(penalty<score){ score=penalty; best=candidate }
  }
  // Subpixel optical adjustments for the narrowest transitions at 48px.
  if (kind===1 && frame===11) best=pose(kind,frame,.5,.75)
  if (kind===1 && frame===72) best=pose(kind,frame,-.3,.05)
  if (kind===1 && frame===78) best=pose(kind,frame,-.3,-.3)
  if (kind===2 && frame>=73) best=pose(kind,frame,11.8-original.x,13.2-original.y,.94)
  best.mouth=traceMouth(kind,frame,rgba,original,best)
  return best
}

// Locate the mouth below the original eye line. Measure the ink in narrow
// columns so a tilted, flat or curled lip keeps its own profile in each frame.
function traceMouth(kind,frame,rgba,source,face) {
  const {x,y,c,direction:d,s}=source
  function ink(u,v) {
    const a=x+u*c-v*d-.5, b=y+u*d+v*c-.5
    const left=Math.floor(a), top=Math.floor(b)
    let contrast=0
    for (let i=left;i<=left+1;i++)for(let j=top;j<=top+1;j++){
      const k=4*(32*j+i)
      const value=kind===1 ? (196-rgba[k+1])/154 : 1-rgba[k+1]/255
      contrast+=(1-Math.abs(a-i))*(1-Math.abs(b-j))*Math.max(0,Math.min(1,value))*rgba[k+3]/255
    }
    return contrast
  }
  // The original left-facing pose has the mouth behind the leading eye.
  const t=kind===0?Math.min(frame,76-frame):frame
  const shift=kind===0 && t<=23 ? -1.1 : kind===1 && t>=24 && t<=61 ? -.9 : 0
  const columns=[-1.4,-.7,0,.7,1.4].map(u=>{
    let weight=0, moment=0
    for(let v=.72;v<=2.8;v+=.1){
      const w=ink(shift+u*s,v)*.1
      weight+=w
      moment+=w*v
    }
    return {weight,center:moment/(weight||1)}
  })
  const mass=columns.reduce((sum,col)=>sum+col.weight,0)/5
  const baseline=columns.reduce((sum,col)=>sum+col.center,0)/5
  const height=Math.max(.55,Math.min(.88,.36+mass*.3))
  const half=Math.min(2.08,1.35+.48*mass)
  const position=(u,v)=>{
    const size=Math.max(.78,face.s)
    return [Math.round(10*(face.x+size*(u*c-v*d))),Math.round(10*(face.y+size*(u*d+v*c)))]
  }
  function sample(index,side) {
    const col=columns[index]
    const offset=Math.max(-.36,Math.min(.36,(col.center-baseline)*1.35))
    const localHeight=height+Math.max(-.12,Math.min(.12,(col.weight-mass)*.28))
    return position((index-2)*half*.385,2.26+offset+side*localHeight)
  }
  return 'M'+sample(0,-.78)+'Q'+sample(1,-1)+' '+sample(2,-1)+'Q'+sample(3,-1)+' '+sample(4,-.78)+
    'Q'+position(half*1.22,2.2)+' '+sample(4,.78)+'Q'+sample(3,1)+' '+sample(2,1)+
    'Q'+sample(1,1)+' '+sample(0,.78)+'Q'+position(-half*1.22,2.2)+' '+sample(0,-.78)+'Z'
}


// Ear roots follow the head, not the moving tail. Each landmark is
// [frame, left x, left y, right x, right y, extension].
const earTracks=[
  [[0,16,14,25,15.5,1],[14,16,14,25,15.5,1],[18,16,13.8,25,15.2,.95],
   [21,16.5,13.3,24.8,13.8,.78],[24,17,11.2,23.1,12,0]],
  [[18,16.8,10.7,25.6,10,0],[22,16,7,26.2,6.8,.82],[25,16.6,6.8,26.3,6.7,1],
   [58,16.6,6.8,26.3,6.7,1],[60,15.9,7,25.5,6.9,.8],[64,15.8,7.4,23.5,7.5,0]],
  [[27,15.6,14,24,14,0],[30,15.4,13.6,24.2,13.6,.72],[32,15.4,12.8,24.2,12.7,1],
   [38,15.4,12.8,24.2,12.7,1],[42,15,11.9,24.3,11.9,1],[46,15.4,12.8,24.2,12.7,1],
   [49,16.4,14.2,25.1,13.9,.9],[53,17.4,16,26.3,15.9,.84],[62,17.4,16,26.3,15.9,.84],
   [64,15.5,13.9,25.3,15,.83],[65,14.3,12.8,24.1,13.6,.67],[68,11.7,10.4,20.2,10.4,0]],
]
function earPaths(kind,frame) {
  const t=kind===0?Math.min(76-frame,frame):frame
  const list=earTracks[kind]
  if(t<list[0][0]||t>list.at(-1)[0])return ['M0 0Z','M0 0Z']
  const i=Math.max(1,list.findIndex(a=>a[0]>=t))
  const a=list[i-1],b=list[i],ratio=(t-a[0])/(b[0]-a[0])
  const [,lx,ly,rx,ry,h]=a.map((v,k)=>v+(b[k]-v)*ratio)
  if(h<.48)return ['M0 0Z','M0 0Z']
  function ear(x,y,side,inside) {
    const p=(u,v)=>[Math.round(10*(x+u*side)),Math.round(10*(y+v))]
    const rise=h*2.8
    // Round the outer and inner tips while keeping the ear roots fixed.
    if(inside)return 'M'+p(.18,1.65)+'Q'+p(.03,.7)+' '+p(.14,1.64-rise)+
      'Q'+p(.21,.8-rise)+' '+p(.94,1.43-rise)+'L'+p(3.18,1.65)+'Z'
    return 'M'+p(-1.1,1.18)+'Q'+p(-1.15,.36)+' '+p(-1.08,1.13-rise)+
      'C'+p(-1.02,-.37-rise)+' '+p(.01,-.65-rise)+' '+p(.99,.18-rise)+
      'Q'+p(2,.99-rise*.76)+' '+p(4.2,.8)+'L'+p(3,1.05)+'Z'
  }
  return [false,true].map(inside=>ear(lx,ly,1,inside)+ear(rx,ry,-1,inside))
}
const hand = {
  grab: 'M5.9 21.9C5.5 20 2 18.5 1.4 16.4c-.4-1.4.9-2 1.9-1.3l2.2 1.8-1.7-5.3c-.5-1.7 1.8-2.4 2.4-.8L7.6 14l-.5-5c-.2-1.8 2.3-2 2.5-.3l.7 5 .6-4.1c.3-1.7 2.7-1.4 2.5.4l-.4 4.7 1.2-2.7c.6-1.5 2.7-.7 2.2.9l-1.2 4.4c-.2 1.8-.3 3.5-1.7 5.1-.5.6-6.9.7-7.6-.5Z',
  grabbing: 'M5.8 21.9C5.1 20.5 2 19 2 16.8q0-1.6 2-1.3v-2.3c0-2 2.8-2.2 3-.5.2-2.4 3.1-2.5 3.3-.3.5-1.9 3-1.2 3 .5 1-1.3 2.8-.3 2.6 1.1l-.4 3.7c-.2 2.1-1 3.4-2.1 4.6-.6.6-6.9.7-7.6-.4Z',
}
function glove(name, color, fill) {
  const crease = name === 'grabbing' ? 'M4 15.5l2.7 1q2 .9.4 2M7 12.7v1.8m3.3-2.1v2.2m3-1.7v2' : 'M5.5 16.9q1.7.2 2.3 1.4'
  return '<g stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round"><path fill="'+fill+'" stroke-width="1.25" d="'+hand[name]+'"/><path fill="none" stroke-width="1" d="'+crease+'"/></g>'
}

// Reuse the original cat between the moments it leaves and rejoins the I-beam.
function companion(frame,face) {
  const rgba=Buffer.from(frame.rgba,'base64')
  return [0,1].map(layer=>contours(rgba,layer,false,face)
    .filter(loop=>loop.every(([x])=>x>11.3))
    .map(loop=>curve(loop)).join(''))
}
function render(name, samples, still, transform='') {
  const [outline,fill] = name==='link'||name==='grabbing' ? ['#c5243c','#f2c4a7'] : ['#050505','#fff']
  const total=samples.reduce((sum,f)=>sum+f.ticks,0)
  let elapsed=0
  const times=samples.map(f=>{
    const time=elapsed/total
    elapsed+=f.ticks
    return +time.toFixed(7)
  }).join(';')
  for(const animated of [false,true]) {
    const layers=[outline,fill,outline,outline,outline,fill].map((color,layer)=>{
      const paths=samples.map(f=>f.paths[layer]||'M0 0Z')
      const motion=animated ? '\n      <animate attributeName="d" calcMode="discrete" dur="'+(total/60).toFixed(6)+'s" repeatCount="indefinite" keyTimes="'+times+'" values="\n        '+paths.join(';\n        ')+'"/>\n    ' : ''
      const rim=layer===3?' paint-order="stroke fill" stroke="'+fill+'" stroke-width="14" stroke-linejoin="round"':''
      return '    <path'+rim+' id="'+['contour','coat','eyes','mouth','ears','earFill'][layer]+'" fill="'+color+'" d="'+paths[still]+'">'+motion+'</path>'
    })
    const ordered=[4,0,1,5,3,2].map(i=>layers[i])
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 32 32">\n'+
      '  <!-- Vector contours from the original cursors. See LICENSE.txt. -->\n'+
      (hand[name]?'  '+glove(name,outline,fill)+'\n':'')+
      '  <g fill-rule="evenodd" transform="'+transform+'scale(.1)">\n'+ordered.join('\n')+'\n  </g>\n</svg>\n'
    fs.writeFileSync(path.join(folder,name+(animated?'-animated':'')+'.svg'),svg)
  }
}
const ticks=frame=>Math.round(frame.duration*60/1e6)
for(const [i,name] of keys.entries()) {
  const samples=pixels[i].map((f,index)=>{
    const face=fitFace(i,index,Buffer.from(f.rgba,'base64'))
    return { paths:[...vectorize(f,i===1,face),face?.d,face?.mouth,...earPaths(i,index)], ticks:ticks(f) }
  })
  render(name,samples,[0,32,38][i])
}
const cycle=pixels[2].slice(30,63)
const forward=cycle.map((f,index)=>{
  const face=fitFace(2,index+30,Buffer.from(f.rgba,'base64'))
  return {paths:[...companion(f,face),face.d,face.mouth,...earPaths(2,index+30)],ticks:ticks(f)}
})
const backward=forward.slice(1,-1).reverse().map(f=>({...f,ticks:2}))
const poses=[...forward,...backward]
render('grab',poses,8,'translate(6 1.7) scale(.86 .9) ')
render('grabbing',[...poses.slice(20),...poses.slice(0,20)],2,'translate(5.3 2.9) scale(.86 .85) ')
