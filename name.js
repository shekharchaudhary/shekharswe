// Sample the actual heading font so each particle settles inside a letter.
function setupNamePulse(heading) {
  const label = heading.querySelector('span')
  const hint = heading.querySelector('.name-hint')
  if(!matchMedia('(hover: hover)').matches) hint.querySelector('.hint-copy').firstChild.data = 'Tap'
  const layer = document.createElement('canvas')
  layer.setAttribute('aria-hidden','true')
  const pen = layer.getContext('2d')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const icon = document.querySelector('link[rel="icon"]')
  const restingIcon = icon.getAttribute('href')
  const forcedColors = matchMedia('(forced-colors: active)')
  let iconTimer
  function restoreIcon(){
    clearTimeout(iconTimer)
    if(icon.getAttribute('href') !== restingIcon) icon.href = restingIcon
    if(document.hidden || reducedMotion.matches || forcedColors.matches) return
    iconTimer = setTimeout(()=>{
      icon.href = 'mark-blink.svg?v=3'
      iconTimer = setTimeout(restoreIcon, 240)
    }, 4000 + Math.random()*2400)
  }
  document.addEventListener('visibilitychange',restoreIcon)
  reducedMotion.addEventListener('change',restoreIcon)
  forcedColors.addEventListener('change',restoreIcon)
  restoreIcon()
  let frame

  function reset(){
    cancelAnimationFrame(frame)
    label.style.maskImage = ''
    layer.remove()
  }

  function pulse(event){
    if(event.type==='pointerenter' && (event.pointerType==='touch' || reducedMotion.matches || forcedColors.matches)) return
    if(layer.isConnected) return
    hint.remove()
    if(reducedMotion.matches || forcedColors.matches){
      heading.dispatchEvent(new Event('namepulseend',{bubbles:true}))
      return
    }
    clearTimeout(iconTimer)
    icon.href = 'mark-closeup.svg'
    iconTimer = setTimeout(()=>{
      icon.href = 'mark-wink.svg?v=5'
    }, 160)
    const style = getComputedStyle(label)
    const w = label.offsetWidth, h = label.offsetHeight
    const size = parseFloat(style.fontSize)
    if(h>size*1.5){
      restoreIcon()
      heading.dispatchEvent(new Event('namepulseend',{bubbles:true}))
      return
    }
    const marker = document.createElement('i')
    marker.style.display='inline-block'
    label.append(marker)
    const baseline = marker.offsetTop
    marker.remove()
    const scale = 3
    layer.width = w*scale
    layer.height = h*scale
    pen.scale(scale,scale)
    pen.font = style.fontWeight+' '+style.fontSize+' '+style.fontFamily
    pen.letterSpacing = style.letterSpacing
    pen.lineWidth = size*.012
    pen.lineJoin = 'round'
    pen.strokeText(label.textContent,0,baseline)
    pen.fillText(label.textContent,0,baseline)
    const mask = pen.getImageData(0,0,w*scale,h*scale).data
    pen.clearRect(0,0,w,h)
    pen.globalCompositeOperation = "lighter"
    const rand = Math.random
    // Estimate the rounded surface of each stroke from its nearest outline.
    // The silhouette is dense and bright, like the edges of a translucent tube.
    const spacing = Math.min(.87,size*.022)
    const tubeRadius = size*.067
    const directions = Array.from({length:16},(_,i)=>{
      const theta = i*Math.PI/8
      return [Math.cos(theta),Math.sin(theta)]
    })
    function inside(x,y){
      if(x<0 || x>=w || y<0 || y>=h) return false
      return mask[4*(Math.floor(y*scale)*w*scale+Math.floor(x*scale))+3]>110
    }
    const palette = ['#b3afff','#94c2ff','#8eeaff','#aaaaff','#c5baff','#91e0ff','#a9bdff']
    for(let row=0;row<h;row+=spacing){
      for(let col=0;col<w;col+=spacing){
        const x = col+rand()*spacing, y = row+rand()*spacing
        if(!inside(x,y)) continue
        let distance=tubeRadius, light=0
        for(const [nx,ny] of directions){
          for(let d=.25;d<distance;d+=1/scale){
            if(!inside(x+d*nx,y+d*ny)){
              distance=d
              light=.5-.3*nx-.4*ny
              break
            }
          }
        }
        const rim = (1-distance/tubeRadius)**2
        const depth = Math.sqrt(1-(1-distance/tubeRadius)**2)
        const band = x/w*6 + .37*Math.sin(y/size*5+x/size*2) + rand()*.45
        const color = palette[Math.max(0,Math.min(6,Math.floor(band)))]
        const radius = spacing*(.36+rand()*.25+.21*rim)
        pen.fillStyle = rim>.45 && light>.6 && rand()<.55 ? '#defaff' : color
        pen.globalAlpha = Math.min(1,(.16+rim*(1.15+.8*light)+.24*light*depth)*(.63+rand()*.72))
        pen.beginPath()
        pen.arc(x,y,radius,0,2*Math.PI)
        pen.fill()
      }
    }

    // Crossfade the fixed particle texture and the live type along a soft band.
    heading.append(layer)
    const start = performance.now()
    function draw(now){
      const progress = (now-start)/2100
      if(reducedMotion.matches) return reset()
      if(progress>=1){
        reset()
        if(event.type==='click') restoreIcon()
        heading.dispatchEvent(new Event('namepulseend',{bubbles:true}))
        return
      }
      const center = -40+180*progress
      const mask = (outside,inside) =>
        'linear-gradient(100deg,'+outside+' '+(center-39)+'%,'+
        inside+' '+(center-10)+'%,'+inside+' '+(center+10)+'%,'+
        outside+' '+(center+39)+'%)'
      label.style.maskImage = mask('#000','#0004')
      layer.style.maskImage = mask('transparent','#000')
      frame = requestAnimationFrame(draw)
    }
    draw(start)
  }
  heading.addEventListener('pointerenter',pulse)
  heading.addEventListener('click',pulse)
  heading.addEventListener('pointerleave',restoreIcon)
  heading.addEventListener('pointercancel',reset)
  heading.addEventListener('pointercancel',restoreIcon)
  window.addEventListener('blur',restoreIcon)
  window.addEventListener('resize',reset)
}
setupNamePulse(document.querySelector('.name-trigger'))
