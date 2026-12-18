// Flow rows of monospaced type down a rippling surface.
function createWaterfall(canvas, ctx, motion) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const font = '12px Plex, monospace'
  const terms = [
    // Agents and language models
    'AI Agents', 'LLMs', 'Indexing', 'Tool Calling', 'Agent Memory', 'MCP',
    'Planning', 'ReAct', 'Orchestration', 'Multi-Agent Systems', 'Routing',
    'Function Calling', 'Structured Outputs', 'Human Feedback', 'Tool Use',
    'Context Engineering', 'Prompt Chaining', 'Agent Loops', 'A2A',
    // Architecture and training
    'Self-Attention', 'Tokenization', 'Encoder', 'Decoder', 'Softmax',
    'Multi-Head Attention', 'Context Window', 'RoPE', 'LayerNorm',
    'Mixture of Experts', 'Cross-Attention', 'Neural Networks', 'BPE',
    'Gradient Descent', 'Backpropagation', 'Pretraining', 'Fine-Tuning',
    'QLoRA', 'DPO', 'PPO', 'Reward Models', 'Alignment',
    'Synthetic Data', 'Transfer Learning', 'SFT', 'Loss Functions',
    // Retrieval and generation
    'Vector Search', 'Chunking', 'Reranking', 'Semantic Search', 'BM25',
    'Hybrid Search', 'Vector Databases', 'Cosine Similarity', 'GraphRAG',
    'Knowledge Graphs', 'HNSW', 'Query Expansion', 'Grounding', 'FAISS',
    'Decoding', 'Top-K', 'Top-P', 'Temperature', 'Beam Search',
    'Multimodal AI', 'Diffusion Models', 'Vision Transformers', 'CLIP',
    // Serving, evaluation and reliability
    'Model Serving', 'Batching', 'FlashAttention', 'Prefix Caching',
    'Tensor Parallelism', 'vLLM', 'Throughput',
    'Latency', 'Tokens per Second', 'Model Compression', 'LLMOps',
    'LLM-as-a-Judge', 'Calibration', 'Precision', 'Recall', 'F1 Score',
    'Hallucination', 'Faithfulness', 'Benchmarking', 'Position Bias',
    'Observability', 'Tracing', 'Safety Evals', 'Red Teaming', 'AI Safety'
  ]
  let rows = [], visible = true, paused = true
  let elapsed = 0, last = 0, request = 0

  const lens = { x: 0, y: 0, strength: 0, active: false }
  let lensFrame = 0
  function easeLens(){
    const target = Number(lens.active)
    lens.strength += (target-lens.strength)*.2
    if (Math.abs(target-lens.strength)<.005) lens.strength = target
    if (paused) render()
    lensFrame = lens.strength === target ? 0 : requestAnimationFrame(easeLens)
  }
  function focus(event){
    if (event.pointerType === 'touch') return
    lens.x = event.offsetX
    lens.y = event.offsetY
    lens.active = true
    if (reduced.matches) {
      lens.strength = 1
      render()
    } else if (!lensFrame && (paused || lens.strength < 1)) {
      lensFrame = requestAnimationFrame(easeLens)
    }
  }
  function blurLens(){
    lens.active = false
    if (reduced.matches) {
      cancelAnimationFrame(lensFrame)
      lensFrame = lens.strength = 0
      render()
    } else if (!lensFrame) lensFrame = requestAnimationFrame(easeLens)
  }
  canvas.addEventListener('pointermove',focus)
  canvas.addEventListener('pointerleave',blurLens)
  canvas.addEventListener('pointercancel',blurLens)

  const home = document.querySelector('#home')
  const topics = new Map(Array.from(document.querySelectorAll('#topics button'),b=>[b.textContent,b]))
  function labelLink(button,title){
    button.replaceChildren(title)
    const icon = document.createElement('sup')
    icon.className = 'term-icon'
    icon.setAttribute('aria-hidden','true')
    icon.textContent = 'i'
    button.append(icon)
    button.setAttribute('aria-label','Learn about '+title)
    button.onclick = ()=>{
      const topic = topics.get(title)
      topic.click()
      topic.focus({preventScroll:true})
      document.querySelector('#learn').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
    }
  }

  const fontScale = width=>Math.min(1.42,Math.max(.8,width/685))
  const columnCount = width=>Math.floor(width*.65/(7.2*fontScale(width)))
  function prepareRows(){
    const separators = ['  +  ', '  →  ', '  /  ', '  *  ']
    // Lay out the background vocabulary, then reserve one intact lesson per row.
    const phrase = terms.map((term,i)=>term+separators[i%separators.length]).join('')
    const prepared = Pretext.prepareWithSegments(phrase.repeat(4),font)
    const lines = Pretext.layoutWithLines(prepared,520,16).lines
    const titles = [...topics.keys()]
    const vocabulary = new Set([...terms,...titles])
    const count = columnCount(canvas.clientWidth)
    rows = lines.map((line,i)=>{
      const title = titles[i%titles.length]
      const background = line.text+' '+lines[(i+1)%lines.length].text
      const room = Math.max(0,count-title.length)
      const center = Math.round(room*(.5+.22*Math.sin(i*2.4)))
      // Keep multi-word terms intact and record their exact positions for the gust.
      const gaps = [...background.matchAll(/[+→/*]/g)].filter(m=>m.index+2<=room)
      const gap = gaps.sort((a,b)=>Math.abs(a.index-center)-Math.abs(b.index-center))[0]
      const split = gap ? gap.index+1 : 0
      const row = background.slice(0,split)+' '+title+' + '+background.slice(split).trimStart()
      const candidates = []
      for(const match of row.matchAll(/[^+→/*]+/g)){
        const text = match[0].trim()
        const from = match.index+match[0].indexOf(text)
        const to = from+text.length
        if(vocabulary.has(text) && from>0 && to<=count) candidates.push({from,to,text})
      }
      return {row,candidates}
    })
    render()
  }


  // Smooth, repeating noise for the large billows and finer wisps.
  function smokeNoise(){
    const field = Float32Array.from({length:4096},()=>Math.random()*2-1)
    return (x,y)=>{
      const i = Math.floor(x), j = Math.floor(y)
      const a = i&63, b = (i+1)&63, top = (j&63)*64, bottom = ((j+1)&63)*64
      x -= i
      y -= j
      x *= x*(3-2*x)
      y *= y*(3-2*y)
      return (1-y)*(field[top+a]*(1-x)+field[top+b]*x)
        + y*(field[bottom+a]*(1-x)+field[bottom+b]*x)
    }
  }

  // Keep a shallow fog bank centered on the name, independent of the chosen word.
  function createMist(){
    if(matchMedia('(forced-colors: active)').matches) return null
    const bounds = home.getBoundingClientRect()
    const name = home.querySelector('.name-trigger').getBoundingClientRect()
    const left = name.left-bounds.left+name.width*.30
    const span = Math.min(bounds.width-left,name.width*1.65)
    const height = name.height*2.4
    const layer = document.createElement('canvas')
    layer.setAttribute('aria-hidden','true')
    layer.style.cssText = 'pointer-events:none;left:'+left+'px;top:'+
      (name.top-bounds.top+(name.height-height)/2)+'px;width:'+span+'px;height:'+height+'px'
    // Render just the strip at half resolution for soft edges.
    const w = layer.width = Math.ceil(span/2)
    const h = layer.height = Math.ceil(height/2)
    const fog = layer.getContext('2d')
    const image = fog.createImageData(w,h)
    const noise = smokeNoise()
    home.append(layer)

    function draw(age,afterJump){
      const progress = age/release
      const t = progress*2.5
      const fadeIn = Math.sin(Math.min(1,progress*2)*Math.PI/2)
      const fadeOut = Math.min(1,Math.max(0,afterJump-linger)/dissolve)
      const fade = fadeIn*Math.cos(Math.PI/2*fadeOut)**2
      for(let i=0;i<w;i++){
        const u = i/w
        const edge = Math.min(1,u*9,(1-u)*5)
        const drift = (u-.21-.36*progress)/(.32+.22*progress)
        const opacity = 92*fade*edge*edge*(3-2*edge)*Math.exp(-drift*drift)
        // Warp two overlapping currents moving at different speeds.
        const x = i/h-t*.64
        for(let j=0;j<h;j++){
          const y = j/h-.5
          const roll = noise(x*2,y*3+t*.28)
          const vx = x+.19*noise(x*3+t*.6,y*4)
          const vy = y+.13*roll
          const density = .5+.32*noise(vx*5,vy*7+t*.35)
            +.16*noise(vx*11+t*.4,vy*14)+.07*noise(vx*24,vy*29)
          const k = (j*w+i)*4
          image.data[k] = 185
          image.data[k+1] = 204
          image.data[k+2] = 230
          image.data[k+3] = opacity*density*Math.exp(-32*vy*vy)*(1-4*y*y)
        }
      }
      fog.putImageData(image,0,0)
    }
    return {draw,remove:()=>layer.remove()}
  }

  const fallen = []
  const buildup = 1650, hold = 500, recovery = 600
  const release = buildup + hold
  const linger = 250, dissolve = 1600
  // Let the fog keep drifting after the letters recover, even when paused.
  let mist = null
  let gust = null
  function clearGust(){
    mist?.remove()
    mist = null
    gust = null
  }
  home.addEventListener('namepulseend',()=>{
    if(gust || !visible || !rows.length) return
    const choices = []
    render(choices)
    if(!choices.length) return
    const word = choices[Math.floor(Math.random()*choices.length)]
    if(reduced.matches) return drop({...word,x:canvas.clientWidth/2,y:0})
    clearGust()
    const start = performance.now()
    mist = createMist()
    if(mist) mist.start = start
    gust = {word,start,released:false}
    sync()
  })

  function drop(word){
    const linked = topics.has(word.text)
    const node = document.createElement(linked?'button':'span')
    node.className = 'fallen-word'
    if(linked){
      node.type = 'button'
      node.disabled = true
      labelLink(node,word.text)
    }else{
      node.textContent = word.text
    }
    home.append(node)

    const bounds = home.getBoundingClientRect()
    const source = canvas.getBoundingClientRect()
    const button = motion.getBoundingClientRect()
    const room = Math.max(button.left-bounds.left,bounds.right-button.right)-32
    if(node.offsetWidth>room) node.style.fontSize = Math.max(9,(room-(linked?14:0))/(word.text.length*.61))+'px'
    const half = node.offsetWidth/2
    const x = source.left-bounds.left+word.x
    const floor = button.top + button.height/2
    const height = Math.max(0,floor-source.top-word.y)
    node.style.top = (floor-bounds.top)+'px'

    // Land near the source, leaving room for playback and earlier words.
    let landing
    while(landing === undefined){
      const slots = []
      for(let center=half+12;center<bounds.width-half-12;center+=4){
        if(center+half>button.left-bounds.left-16 && center-half<button.right-bounds.left+16) continue
        if(fallen.every(item=>Math.abs(item.center-center)>item.half+half+14)) slots.push(center)
      }
      if(slots.length) landing = slots.reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b)
      else if(fallen.length) fallen.shift().node.remove()
      else landing = bounds.width/2
    }
    node.style.left = (landing-half)+'px'
    fallen.push({...word,node,center:landing,half})

    // Launch upward, then let the same gravity carry the word to the controls.
    const gravity = 680
    const rise = Math.min(56,source.width*.085)
    const launch = Math.sqrt(2*gravity*rise)
    const speed = Math.sqrt(2*gravity*(height+rise))
    const impact = (launch+speed)/gravity
    const start = performance.now()
    function fall(now){
      const t = (now-start)/1000
      let y = height+launch*t-gravity*t*t/2
      let after = t-impact
      for(const restitution of [.16,.045]){
        if(after<0) break
        const velocity = speed*restitution
        y = velocity*after-gravity*after*after/2
        after -= 2*velocity/gravity
      }
      if(after>=0 || reduced.matches || !node.isConnected){
        node.style.transform = ''
        if(linked) node.disabled = false
        return
      }
      const stretch = Math.min(1,t/.16)
      const dx = (x-landing)*Math.max(0,1-t/impact)
      node.style.transform = 'translate('+dx+'px,'+(-y)+'px) rotate('+(dx*.06)+'deg) scale(' + (.66+.34*stretch) + ')'
      requestAnimationFrame(fall)
    }
    fall(start)
  }

  function render(choices) {
    if (!rows.length) return
    const width = canvas.clientWidth, height = canvas.clientHeight
    const unit = fontScale(width)
    const radius = Math.min(180,width*.27)
    const t = elapsed / 1000
    const spacing = 16*unit
    ctx.save()
    ctx.scale(canvas.width/width,canvas.height/height)
    ctx.clearRect(0,0,width,height)
    ctx.globalCompositeOperation = 'lighter'
    ctx.font = 12*unit+'px Plex,monospace'
    ctx.textAlign = 'center'
    const gradient = ctx.createLinearGradient(width*.16,0,width*.84,height*.96)
    for (const [stop,color] of [[0,'#5e69ff'],[.24,'#50f8fa'],[.42,'#889bff'],[.6,'#d497ff'],[.78,'#ff8aa7'],[1,'#ffc367']]){
      gradient.addColorStop(stop,color)
    }
    ctx.fillStyle = gradient
    const speed = t*2.35
    const count = columnCount(width)
    const start = Math.floor(speed)
    // The pressure front recovers independently of the fog.
    let front, squeeze, push, target
    if(gust){
      target = gust.word
      const v = (target.row+speed)*spacing/height
      const u = (target.from+target.to-1)/(2*count)
      const phase = 8*v-t*.52
      const x = .5+(u-.5)*(.64+.08*Math.cos(phase))+.072*Math.sin(phase)
      const y = v+.062*Math.sin(8*x+4*v-t*.44)+.027*Math.cos(12*x-t*.48)
      const age = Math.max(0,performance.now()-gust.start)
      const travel = Math.min(1,age/buildup)
      const recoil = Math.min(1,Math.max(0,(age-release)/recovery))
      front = width*((x+.12)*travel-.12)
      push = Math.min(58,width*.09)*Math.min(1,travel*4)*(1-recoil)**2
      squeeze = Math.sin(Math.max(0,travel-.35)/.65*Math.PI/2)**2*(1-recoil)**3
      target.x = x*width
      target.y = y*height
      if(age>=release && !gust.released){
        if(mist) mist.jump = performance.now()
        gust.released = true
        drop({...target,x:target.x+push})
      }
      if(age>=release+recovery) gust = null
    }
    for(let i=-Math.ceil(height*.1/spacing);i<height*1.1/spacing;i++){
      const {row,candidates} = rows[((i-start)%rows.length+rows.length)%rows.length]
      const v = (i+speed-start)*spacing/height
      const phase = 8*v-t*.52
      const missing = fallen.filter(word=>word.row===i-start)
      if(choices && v>.18 && v<.7){
        for(const term of candidates){
          if(!missing.some(word=>word.from===term.from)) choices.push({...term,row:i-start})
        }
      }
      for(let j=0;j<count;j++){
        const u = j/count
        const fold = 6*u+phase
        const x = .5+(u-.5)*(.64+.08*Math.cos(phase))+.072*Math.sin(phase)
        const y = v+.062*Math.sin(8*x+4*v-t*.44)+.027*Math.cos(12*x-t*.48)
        const fade = Math.max(0,Math.min(1,(y-.035)*6,(.995-y)*7,u*7,(1-u)*7,(.9-x)*12))
        if (!fade) continue
        ctx.globalAlpha = fade*(.68+.3*Math.cos(fold+.7))
        const glyph = row[j%row.length]
        const dx = x*width - lens.x, dy = y*height - lens.y
        const distance = (dx*dx+dy*dy)/(radius*radius)
        if(missing.some(word=>j>=word.from && j<word.to)) continue
        if(gust){
          const localX = x*width-target.x, localY = y*height-target.y
          const drift = (x*width-front)/(.18*width)
          const wind = push*Math.exp(-drift*drift-(localY/(8*spacing))**2)
          const pressure = squeeze*Math.exp(-((localX/(8*spacing))**2)-(localY/(6*spacing))**2)
          const selected = i-start===target.row && j>=target.from && j<target.to
          if(selected){
            const position = j-(target.from+target.to-1)/2
            ctx.save()
            ctx.translate(x*width+wind+(position*5*unit-localX)*squeeze,
              y*height-localY*squeeze)
            ctx.scale(1-.29*squeeze,1-.2*squeeze)
            ctx.globalAlpha += (1-ctx.globalAlpha)*squeeze
            if(squeeze>.45) ctx.fillStyle='#bceaff'
            ctx.fillText(glyph,0,0)
            ctx.restore()
          }else{
            ctx.save()
            ctx.translate(x*width+wind-localX*.29*pressure,y*height-localY*.44*pressure)
            ctx.scale(1-.18*pressure,1-.23*pressure)
            ctx.fillText(glyph,0,0)
            ctx.restore()
          }
          continue
        }
        if (lens.strength && distance < 1) {
          // Spread nearby letters as well as enlarging them to preserve spacing.
          const gain = lens.strength * (1-distance)**3
          const scale = 1 + gain*(1-5*distance) - 2*lens.strength*distance**2*(1-distance)**2
          ctx.save()
          const gx = lens.x+dx*(1+gain), gy = lens.y+dy*(1+gain)
          ctx.translate(gx,gy)
          ctx.scale(scale,scale)
          ctx.globalAlpha += (1-ctx.globalAlpha)*gain
          ctx.fillText(glyph,0,0)
          ctx.restore()
        } else {
          ctx.fillText(glyph,x*width,y*height)
        }
      }
    }
    ctx.restore()
  }
  function step(now){
    if(!last || now-last>=30){
      if(last && !paused) elapsed+=Math.min(80,now-last)
      last=now
      if(!paused || gust) render()
      if(mist){
        const afterJump = mist.jump == null ? 0 : now-mist.jump
        if(afterJump>=linger+dissolve){
          mist.remove()
          mist = null
        }else mist.draw(Math.max(0,now-mist.start),afterJump)
      }
    }
    if(!paused || gust || mist) request=requestAnimationFrame(step)
  }
  function sync(){
    cancelAnimationFrame(request)
    last=0
    motion.textContent=paused?'▶':'Ⅱ'
    motion.setAttribute('aria-label',paused?'Play waterfall':'Pause waterfall')
    if(visible && (!paused || gust || mist))request=requestAnimationFrame(step)
  }
  motion.onclick=()=>{paused=!paused;sync()}
  reduced.onchange=()=>{if(reduced.matches){paused=true;clearGust();sync();render()}}
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible && (gust || mist)){clearGust();render()}sync()}).observe(canvas)
  document.fonts.load(font).then(prepareRows,prepareRows)
  sync()
  new ResizeObserver(()=>{
    clearGust()
    for(const word of fallen.splice(0)) word.node.remove()
    const scale = Math.min(2,devicePixelRatio,1700/Math.max(canvas.clientWidth,canvas.clientHeight))
    canvas.width = Math.round(canvas.clientWidth*scale)
    canvas.height = Math.round(canvas.clientHeight*scale)
    if(rows.length) prepareRows()
  }).observe(canvas)
}

const homeCanvas = document.querySelector('#home .art canvas')
createWaterfall(homeCanvas,homeCanvas.getContext('2d'),document.querySelector('#motion'))
