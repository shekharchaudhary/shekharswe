function setupArtwork(art) {
  // Sweep a circular cross-section along a closed 3D curve.
  const canvas = art.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const {sin,cos,PI,hypot} = Math
  const tau = 2*PI
  const portrait = 3
  const count = portrait+1
  let tiltX=0,tiltY=0
  let elapsed = 0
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
    if(form===portrait){
      if(!portraitRows.length) generatePortrait(random)
      return
    }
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
  // Build a viewer-facing relief and an independently rotating cloud of loose points.
  const portraitRows=[]
  function generatePortrait(random){
    const samples=atob(portraitSamples)
    let cursor=0
    while(cursor<samples.length){
      const start=samples.charCodeAt(cursor++)
      const length=samples.charCodeAt(cursor++)
      const y=portraitRows.length
      const row=[]
      const shoulders=Math.min(1,Math.max(0,(y-100)/60))
      const arms=Math.exp(-(((y-274)/39)**2))
      const fade=Math.min(1,(382-y)/90)**2
      const radius=Math.min(length*.48,43+22*shoulders)+arms*11
      for(let j=0;j<length;j++){
        const x=start+j-115
        const value=samples.charCodeAt(cursor++)
        if(!value) continue
        const local=j>0 && j<length-1 ? (samples.charCodeAt(cursor-2)+samples.charCodeAt(cursor))/2 : value
        const light=Math.min(1,Math.max(0,(value+.48*(value-local))/255))
        const edge=Math.min(j,length-j-1)
        const u=(2*j+1-length+(random()-.5)*1.8)/length
        const curve=Math.sqrt(1-u*u)
        const depth=curve*(radius+light*3)
        const hue=sin(.026*y+.015*x)+.45*cos(.05*x-.018*y)+(random()-.5)*.85
        const color=y>232+(random()-.5)*46 && x<12+20*sin(y*.042)+(random()-.5)*62?'#ff927f':
          hue>.42?'#80eeff':hue>-.35?'#6585ff':'#b09aff'
        // Concentrate points along the surface contours and at sharp changes in light.
        const contrast=j>0?Math.abs(value-samples.charCodeAt(cursor-2))/255:1
        const rim=Math.exp(-edge*.42)
        const contour=cos((y+depth*.19)*1.81)
        const face=y<120
        const density=face ? 1 : .32+light*.6+rim+contrast
        if(random()<density || contour>.76){
          const alpha=(.055+light*.98+rim*.64+contrast*.45)*fade
          const glow=face ? .95 : (contour>.76 ? 1.32 : .79)
          const r=random()>.983?1.65:.68+random()*.42
          const jitter=face ? .18 : .45
          row.push([x+(random()-.5)*jitter,(random()-.5)*jitter,depth,color,alpha*glow,face ? .83 : r,0])
        }
        // Separate the floating particles in depth so they shift against the face on hover.
        if(random()<(face ? .022 : .065)+rim*.55){
          const spread=6+random()**2*67
          const dx=(random()-.5)*spread*2
          const dy=(random()-.5)*spread
          row.push([x+dx,dy,(random()-.5)*150,color,
            fade*(.08+random()*.45)*(1-spread*.008),.65+random()*.8,random()*tau])
        }
      }
      portraitRows.push(row)
    }
  }
  function drawPortrait(size){
    const unit=size*.00195
    const time=elapsed*.001
    const turn=.17*sin(time*1.05)+tiltX
    const nod=.045*cos(time*1.05)+tiltY
    const ca=cos(turn),sa=sin(turn),cb=cos(nod),sb=sin(nod)
    const beam=405-time*80
    // Keep the photographed surface within a small arc, even on a full orbit.
    const faceYaw=.19*sa, facePitch=.095*sb
    const fx=cos(faceYaw),fz=sin(faceYaw),fy=cos(facePitch),fs=sin(facePitch)
    for(let i=0;i<portraitRows.length;i++){
      const scan=Math.exp(-(((i-beam)/8)**2))
      const shimmer=.94+.12*sin(i*1.55+2*time)+scan*.65
      const y=i-182
      for(const [x,dy,z,color,alpha,r,phase] of portraitRows[i]){
        let px,py,depth,brightness
        if(phase){
          // Loose particles orbit through all 360 degrees, including behind the portrait.
          const u=x+sin(time*1.6+phase)*6
          const v=y+dy+cos(time+phase)*9
          const d=z*ca-u*sa
          px=u*ca+z*sa
          py=v*cb-d*sb
          depth=d*cb+v*sb
          brightness=(.8+.45*sin(phase+time*2))*(depth<0 ? .55 : 1)
        }else{
          const d=z*fx-x*fz
          px=x*fx+z*fz
          py=(y+dy)*fy-d*fs
          depth=d*fy+(y+dy)*fs
          // A highlight travels across the relief with the orbit.
          brightness=1+.24*cos(turn-x*.024-y*.011)
        }
        const scale=unit*1250/(1250-depth)
        const radius=Math.max(.72,r*scale)
        ctx.fillStyle=scan>.83?'#adffff':color
        ctx.globalAlpha=Math.min(1,alpha*shimmer*brightness)
        ctx.fillRect(size*.5+px*scale,size*.48+py*scale,radius,radius)
      }
    }
  }
  let yaw=.35,pitch=-.31
  function draw(){
    const size=canvas.width
    ctx.clearRect(0,0,size,size)
    ctx.globalCompositeOperation='lighter'
    if(form===portrait) return drawPortrait(size)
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
    canvas.width=canvas.height=Math.min(1700,Math.round(canvas.clientWidth*Math.max(1.5,Math.min(2,devicePixelRatio))))
    draw()
  }).observe(canvas)
  generate()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const transition = createHologram(canvas, reduced)
  function changeForm(direction){
    transition()
    const position = (form+count+direction)%count
    form = position
    tiltX=tiltY=0
    art.querySelector('output').setAttribute('aria-label',form===portrait?'Holographic portrait of Shekhar Chaudhary':'Particle sculpture '+(position+1))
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
      if(form!==portrait) yaw = (yaw + delta * .00024) % tau
      tiltX*=.88
      tiltY*=.88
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
    anchor = {x:event.offsetX, y:event.offsetY, yaw, pitch, tiltX, tiltY}
    hovering = true
    updatePlayback()
  })
  canvas.addEventListener('pointermove',event=>{
    if(!anchor || reduced.matches) return
    if(form===portrait){
      // A half-width sweep gives a full turn even when entering near center.
      tiltX=anchor.tiltX+(event.offsetX-anchor.x)*2*tau/canvas.clientWidth
      tiltY=anchor.tiltY+(event.offsetY-anchor.y)*PI/canvas.clientHeight
    }else{
      yaw = anchor.yaw + (event.offsetX-anchor.x)*tau/canvas.clientWidth
      pitch = anchor.pitch + (event.offsetY-anchor.y)*PI/canvas.clientHeight
    }
    if(!spinFrame) spinFrame = requestAnimationFrame(()=>{
      spinFrame = null
      draw()
    })
  })
  canvas.addEventListener('pointerleave',()=>{
    // Return by the shortest arc after any number of turns.
    tiltX=Math.atan2(sin(tiltX),cos(tiltX))
    tiltY=Math.atan2(sin(tiltY),cos(tiltY))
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
