function setupArtwork(art) {
  // Sweep a circular cross-section along a closed 3D curve.
  const canvas = art.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const {sin,cos,PI,hypot} = Math
  const tau = 2*PI
  const count = 3
  let form = 0
  function path(t) {
    if(form===1) return [2.35*cos(t),2.35*sin(t),1.7*sin(3*t)]
    if(form===2) return [2.6*cos(t),1.65*sin(2*t),1.4*sin(t)]
    return [sin(t)+2*sin(2*t), cos(t)-2*cos(2*t), -1.16*sin(3*t)]
  }
  const points = []
  function generate(){
    let seed=32
    const random=()=> (seed=seed*16807%2147483647)/2147483647
    points.length=0
    for(let i=0;i<820;i++){
      const t=tau*i/820
      const [x,y,z]=path(t)
      const [u,v,w]=path(t+.001)
      const d=hypot(u-x,v-y,w-z)
      const a=(u-x)/d,b=(v-y)/d,c=(w-z)/d
      const l=hypot(a,b)
      for(let j=0;j<100;j++){
        const angle=tau*j/100+t*2
        const scatter=random()**14
        const radius=(form===0?.67:.88)+.08*sin(6*t+angle*3)+scatter*random()*1.1
        const m=cos(angle)*radius,n=sin(angle)*radius
        const px=x+(-b*m-a*c*n)/l,py=y+(a*m-b*c*n)/l,pz=z+n*l
        const hue=(sin(t*2+angle*.5)+1)*.5
        const color=py>1.3 && px<.4 ? '#ff927f' : hue>.73?'#80eeff':hue>.36?'#6585ff':'#b09aff'
        points.push([px,py,pz,color,(.3+.7*random())*(1-scatter*.65),random()>.987?2.1:1])
      }
    }
  }
  let yaw=.35,pitch=-.31
  function draw(){
    const size=canvas.width
    ctx.clearRect(0,0,size,size)
    ctx.globalCompositeOperation='lighter'
    const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch)
    for(const [x,y,z,color,opacity,r] of points){
      const depth=z*ca-x*sa
      const f=(depth*cb+y*sb+4)/8
      const scale=size*(.103+f*.022)
      const radius=r*size*.0019
      ctx.fillStyle=color
      ctx.globalAlpha=opacity*(.11+f*f)
      ctx.fillRect(size*.5+(x*ca+z*sa)*scale,size*.51+(y*cb-depth*sb)*scale,radius,radius)
    }
  }
  new ResizeObserver(()=>{
    canvas.width=canvas.height=Math.min(1700,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)))
    draw()
  }).observe(canvas)
  generate()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const transition = createHologram(canvas, reduced)
  let elapsed = 0
  function changeForm(direction){
    transition()
    const position = (form+count+direction)%count
    form = position
    elapsed = 0
    art.querySelector('output').textContent = '0'+(position+1)+' / 0'+count
    generate()
    draw()
  }
  art.querySelectorAll('.controls button').forEach((button,index)=>{
    button.onclick=()=>changeForm(index ? 1 : -1)
  })

  // The About gallery runs on visible, unhovered time only.
  let anchor = null, spinFrame
  let visible = false, hovering = false, previous = null, animation
  function animate(now){
    if(previous === null) previous = now
    const delta = now - previous
    if(delta >= 1000/30){
      previous = now
      elapsed += delta
      yaw = (yaw + delta * .00024) % tau
      if(elapsed >= 6000) changeForm(1)
      else draw()
    }
    animation = requestAnimationFrame(animate)
  }
  function updatePlayback(){
    cancelAnimationFrame(animation)
    previous = null
    if(visible && !hovering && !document.hidden && !reduced.matches){
      animation = requestAnimationFrame(animate)
    }
  }
  canvas.addEventListener('pointerenter',event=>{
    if(event.pointerType === 'touch') return
    anchor = {x:event.offsetX, y:event.offsetY, yaw, pitch}
    hovering = true
    updatePlayback()
  })
  canvas.addEventListener('pointermove',event=>{
    if(!anchor || reduced.matches) return
    yaw = anchor.yaw + (event.offsetX-anchor.x)*tau/canvas.clientWidth
    pitch = anchor.pitch + (event.offsetY-anchor.y)*PI/canvas.clientHeight
    if(!spinFrame) spinFrame = requestAnimationFrame(()=>{
      spinFrame = null
      draw()
    })
  })
  canvas.addEventListener('pointerleave',()=>{
    anchor = null
    hovering = false
    updatePlayback()
  })
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    updatePlayback()
  }).observe(canvas)
  reduced.addEventListener('change',updatePlayback)
  document.addEventListener('visibilitychange',updatePlayback)
}

setupArtwork(document.querySelector('#about .art'))

// Project a cyan scan through the incoming form using its live particle alpha.
function createHologram(canvas, reduced) {
  const layer = document.createElement('canvas')
  layer.setAttribute('aria-hidden','true')
  layer.style.pointerEvents = 'none'
  const pen = layer.getContext('2d')
  const previous = document.createElement('canvas')
  let frame
  function finish(){
    cancelAnimationFrame(frame)
    layer.remove()
    canvas.style.removeProperty('mask-image')
    previous.width = layer.width = 0
  }
  reduced.addEventListener('change',finish)
  return function start(){
    finish()
    if(reduced.matches || !canvas.width) return
    const size = canvas.width
    previous.width = previous.height = layer.width = layer.height = size
    previous.getContext('2d').drawImage(canvas,0,0)
    canvas.after(layer)
    pen.drawImage(previous,0,0)
    canvas.style.maskImage = 'linear-gradient(transparent,transparent)'
    const startTime = performance.now()
    const stripe = Math.max(3,Math.round(4*size/canvas.clientWidth))
    function project(now){
      const t = Math.max(0,(now-startTime)/1350)
      if(t>=1 || canvas.width!==size) return finish()
      const edge = 1.1 - 1.45*t
      const reveal = edge*100
      canvas.style.maskImage = 'linear-gradient(transparent '+reveal+'%, black '+(reveal+22)+'%)'
      pen.clearRect(0,0,size,size)
      pen.save()
      pen.drawImage(canvas,0,0)
      pen.globalCompositeOperation = 'source-in'
      const glow = pen.createLinearGradient(0,(edge-.15)*size,0,(edge+.35)*size)
      glow.addColorStop(0,'#36bfff00')
      glow.addColorStop(.29,'#31dfffaa')
      glow.addColorStop(.32,'#deffff')
      glow.addColorStop(.39,'#55faff')
      glow.addColorStop(.66,'#258aff66')
      glow.addColorStop(1,'#656aff00')
      pen.fillStyle = glow
      pen.fillRect(0,0,size,size)
      pen.globalCompositeOperation = 'destination-out'
      pen.fillStyle = 'rgba(0,0,0,.6)'
      for(let y=0;y<size;y+=stripe) pen.fillRect(0,y,size,stripe*.43)
      pen.globalCompositeOperation = 'lighter'
      pen.drawImage(layer,0,0)
      pen.restore()
      if(t<.4){
        pen.save()
        pen.globalAlpha = (1-t/.4)**2
        pen.drawImage(previous,0,0)
        pen.restore()
      }
      frame = requestAnimationFrame(project)
    }
    frame = requestAnimationFrame(project)
  }
}
