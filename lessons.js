(() => {
  const el = id => document.getElementById(id)
  const svg = el('diagram')
  const root = el('learn')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const map = (list, fn) => list.map(fn).join('')
  const range = n => Array.from({length:n},(_,i)=>i)
  const xs = [86,240,394]
  const colors = ['#acafff','#80eaff','#f6bbad']
  const text = (x,y,label,style='') =>
    `<text x="${x}" y="${y}" class="${style}" text-anchor="middle" dominant-baseline="central">${label}</text>`
  const cue = (delay,body,dx=0,dy=9) =>
    `<g class="cue" style="--delay:${delay}s;--dx:${dx}px;--dy:${dy}px">${body}</g>`
  const plate = (x,y,w,h=42,stroke='#526281',fill='url(#glass)') =>
    `<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="11" fill="${fill}" stroke="${stroke}" stroke-width=".85"/>`
  const chip = (x,y,w,label,role='glass') =>
    plate(x,y,w,42,'none',role==='focus'?'#84e6ee':`url(#${role})`)+text(x,y,label,role+'-label')
  function searchAction(){
    return `<g class="search-action">
      ${plate(240,254,254,42,'none','url(#process)')}
      <g transform="translate(139 253)" fill="none" stroke="#fff1dc" stroke-width="1.7" stroke-linecap="round">
        <g class="search-icon"><circle r="5.4"/><path d="M4 4 L9 9"/></g>
      </g>
      ${text(253,254,'Search today’s schedule','process-label')}
    </g>`
  }
  const defs = `<defs>
    <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#202c46"/><stop offset="1" stop-color="#10172b"/></linearGradient>
    <linearGradient id="ice" x2="1" y2=".55"><stop stop-color="#82f5dc"/><stop offset="1" stop-color="#79ceff"/></linearGradient>
    <linearGradient id="process" x2="1" y2=".65"><stop stop-color="#ad4917"/><stop offset="1" stop-color="#713015"/></linearGradient>
    <linearGradient id="context" x2="1" y2=".55"><stop stop-color="#d4caff"/><stop offset="1" stop-color="#ac9af5"/></linearGradient>
    <linearGradient id="answer" x2="1" y2=".55"><stop stop-color="#83efbb"/><stop offset="1" stop-color="#43d5a0"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="#56caff" stop-opacity=".24"/><stop offset="1" stop-color="#8765ff" stop-opacity="0"/></radialGradient>
  </defs>`

  // A trace stays visible after the pulse has crossed it.
  function path(d,delay,color='#82e6ff',weight=1){
    return `<g style="--delay:${delay}s;color:${color}">
      <path d="${d}" class="trace" stroke-width="${weight}" pathLength="100"/>
      <path d="${d}" class="traveler" stroke-width="${weight+1.6}" pathLength="100"/>
    </g>`
  }
  // Project rings of points on a tilted sphere. Batch each ring into a single path.
  function core(x,y,r,delay=0){
    const rings = map(range(29),i=>{
      const lat = Math.PI*(i+1)/30
      let d=''
      for(let j=0;j<78;j++){
        const t=j*Math.PI/39
        const u=Math.cos(t)*Math.sin(lat)
        const v=.86*Math.cos(lat)+.51*Math.sin(t)*Math.sin(lat)
        d+='M'+(u*r).toFixed(2)+' '+(v*r).toFixed(2)+'h.1'
      }
      return `<path d="${d}" stroke="${colors[Math.floor(i/10)]}" stroke-width="${r*.021}" stroke-linecap="round" opacity=".78"/>`
    })
    return cue(delay,`<g transform="translate(${x} ${y})">
      <circle r="${r*1.8}" fill="url(#halo)"/>
      <g class="orbit">${rings}
      <ellipse rx="${r*1.28}" ry="${r*.42}" fill="none" stroke="#a3eaff" stroke-width=".6" opacity=".6"/>
      <circle cx="${r*1.28}" r="2.2" fill="#caf9ff" class="bead"/></g></g>`)
  }
  const questionCard = q => chip(240,37,236,q,'ice')
  function assistant(index){
    const when = index===1
    const question = when?'When is the talk?':'Where is the talk?'
    const fact = when?'2 PM':'Room 4'
    const prefix = when?'The talk starts at':'The talk is in'
    const reply = prefix+' '+fact+'.'
    const record = 'Talk · Room 4 · 2 PM'
    const entries = [['Workshop','Room 1','10 AM'],['Talk','Room 4','2 PM'],['Lunch','Café','12 PM']]
    const agenda = map(entries,([event,place,time],i)=>{
      const y=128+i*59
      return cue(.65+i*.36,plate(240,y,354,47)+text(132,y,event,i===1?'source':'')+text(265,y,place,i===1&&!when?'source':'')+text(367,y,time,i===1&&when?'source':''),-14,0)
    })
    const sequence = reply.split(' ')
    const answer = map(sequence,(word,i)=>{
      const offset=sequence.slice(0,i).join(' ').length+(i?1:0)
      return cue(1.4+i*.48,text(240+(offset+word.length/2-reply.length/2)*10.8,250,word,'typed'),0,8)
    })
    return [
      ['Ask','How does an AI assistant find an answer?',
        'Imagine you’re at a conference. The schedule changed this morning. To answer your question, the assistant needs the latest schedule.',
        'This assistant can search a set of documents. A language model on its own may have no information about this event. The app decides when and where to search.',
        questionCard(question)+path('M240 59 V102',.4)+core(240,150,43,.7)+
        path('M240 194 V232',1.85)+cue(2.22,searchAction(),0,5)],
      ['Find','Pick the right entry',
        'The assistant searches for “talk.” Watch it narrow three events down to the one that matches. That row contains both the room and the time.',
        'Finding relevant records is called retrieval. This example uses an exact match. Other systems can search by meaning using embeddings, which represent text as lists of numbers.',
        questionCard(question)+cue(.4,text(240,83,'TODAY’S SCHEDULE','caption'))+agenda+
        `<g class="scan">${plate(240,187,354,47,'#80eaff','#62dbff18')}</g>`+
        cue(3.2,text(443,187,'✓','bright'))],
      ['Context','Send the evidence with the question',
        'The app sends the question and the matching row together. Now the language model can use the schedule while it writes the answer.',
        'This is retrieval-augmented generation (RAG). The record is part of the model’s temporary input, called context. Reading it does not retrain the model.',
        cue(0,text(124,23,'QUESTION','caption')+chip(124,65,215,question,'ice'))+
        cue(.45,text(356,23,'SOURCE','caption')+chip(356,65,215,record,'context'))+
        path('M124 87 C124 155 208 110 223 162',1,colors[0])+
        path('M356 87 C356 155 272 110 257 162',1.35)+
        core(240,206,43,1.8)+cue(2.6,text(240,277,'Language model','processing'))],
      ['Write','Build an answer piece by piece',
        'The model predicts a small piece of text, adds it to the reply, then predicts again. Each new piece depends on the question, the schedule and what the model has already written.',
        'These pieces are called tokens. A token can be a word, part of a word or punctuation. We show whole words here for clarity. The Transformer lesson looks inside one prediction.',
        chip(240,38,244,record,'context')+path('M240 60 V91',.3)+core(240,133,38,.45)+
        path('M240 172 V217',1)+path('M290 157 C390 212 390 57 286 112',1.7,colors[0])+
        cue(2,text(380,132,'Repeat','caption'))+plate(240,249,370,60)+answer],
      ['Check','Can you verify the answer?',
        'The assistant says “'+fact+'.” Find that same detail in the schedule. If the source left it out, a careful assistant would say it doesn’t know.',
        'A source can support a claim without being accurate or up to date. A real evaluation checks both the evidence and whether the assistant used it correctly.',
        text(240,22,'ANSWER','caption')+chip(240,63,306,reply,'answer')+
        path('M240 85 V126',.7)+cue(1.1,chip(240,148,148,fact,'context'))+
        path('M240 170 V211',1.65)+cue(2.2,chip(240,233,306,record,'context'))+
        cue(2.8,text(240,278,'✓  Matches the schedule','verified'))]
    ]
  }

  function transformer(index){
    const grass=index===1
    const words=['The',grass?'grass':'sky','is']
    const prompt=words.join(' ')
    const prediction=grass?'green':'blue'
    const weights=grass?[9,75,16]:[12,68,20]
    const vectors=[[.3,.7,.9,.1,.5,.4],grass?[.7,.8,.1,.3,.8,.5]:[.1,.4,.9,.5,.2,.8],[.5,.9,.6,.2,.4,.1]]
    const roles = ['glass','focus','glass']
    const hues = ['#ab9feb','#91e6ff','#97aaff']
    const token = (i,y,delay) =>
      `<g class="token${i===1?' focus-token':''}" style="--hue:${hues[i]};--activation:${delay}s">
        ${chip(xs[i],y,114,words[i],roles[i])}
      </g>`
    const row=map(xs,(x,i)=>token(i,44,.2+i*.22))
    const split=map(xs,(x,i)=>cue(.7+i*.24,token(i,152,1.2+i*.24),240-x,-85)+
      cue(2+i*.22,text(x,215,'ID '+[17,grass?42:83,26][i],'caption')))
    const embeddings=map(xs,(x,i)=>path('M'+x+' 66 V115',.2+i*.23,hues[i])+
      map(vectors[i],(v,j)=>{
        const pos=x+(j-2.5)*14
        const height=v*64
        return `<rect class="rise" style="--delay:${.8+.26*i+j*.095}s"
          x="${pos-2.5}" y="${190-height}" width="5" height="${height}" rx="2.5"
          fill="${hues[i]}" opacity="${i===1?1:.78}"/>`
      })+cue(2+i*.15,text(x,214,'Position '+(i+1),'caption position')))
    // Show the relative attention weights with one clean stroke per token.
    const attention=map(xs,(x,i)=>{
      const weight=weights[i]
      const d=`M${x} 116 C${x} 172 240 163 240 224`
      return cue(.55+i*.14,text(x,94,weight+'%',i===1?'weight main-weight':'weight'))+
        path(d,1+i*.12,hues[i],.55+weight/42)
    })
    const scores=map(grass?[64,21,15]:[72,16,12],(v,i)=>{
      const y=100+i*44
      const label = [prediction,grass?'dry':'clear','Other'][i]
      const emphasis = i ? '' : ' leading'
      return text(54,y,label,'score-name'+emphasis)+
        `<rect x="126" y="${y-1}" width="244" height="2" fill="#ffffff12" rx="1"/>
        <rect class="grow" style="--delay:${.4+i*.24}s" x="126" y="${y-2}" width="${2.44*v}" height="4" fill="${i?'#8796bb':'#84e6ee'}" rx="2"/>`+
        cue(1.25+i*.24,text(426,y,v+'%','score-value'+emphasis),0,4)
    })
    return [
      ['Split','What comes after “'+prompt+'”?',
        'A Transformer is a design for a neural network. This one predicts what comes next. First, the text is split into pieces called tokens. Each gets a number, like a word in a dictionary.',
        'A tokenizer maps text to entries in a vocabulary. We use made-up IDs and one word per token. Real tokens can include spaces, punctuation or just part of a word.',
        text(240,38,prompt+' …','large')+split+cue(2.9,text(240,268,'3 tokens · 3 IDs','bright'))],
      ['Encode','Give each piece a pattern',
        'Each ID points to a list of numbers the model learned during training. Switch sentences and watch the middle pattern change. The other two stay the same.',
        'This list is called an embedding. Each bar represents one number. The model also uses position information so it can tell which words came first.',
        row+'<g class="token-flow">'+embeddings+'</g>'+cue(2.7,text(240,271,'Each strip represents six numbers','caption'))],
      ['Focus','Which word matters most?',
        'To predict what follows “is,” the model looks back at the words so far. In this example, “'+words[1]+'” gets the most weight. A thicker line means a larger share of attention.',
        'This is one attention head. It compares a query at “is” with each token’s key. Softmax converts those scores into weights adding up to 100%. The head uses them to mix the tokens’ value vectors. It cannot see future tokens.',
        row+'<g class="attention-flow">'+attention+'</g>'+cue(1.95,chip(240,245,244,'Updated pattern for “is”','process'))],
      ['Layers','Combine different clues',
        'Several attention heads look for different relationships at the same time. The model combines their clues and updates the numbers for each token. It repeats this process through many layers.',
        'A feed-forward network transforms each token’s pattern after attention. Residual connections add earlier patterns back in. This diagram follows the last token and simplifies the intermediate operations.',
        map(xs,(x,i)=>cue(i*.22,chip(x,37,115,'Head '+(i+1)))+
          path(`M${x} 59 C${x} 102 240 83 240 109`,.6+i*.2,colors[i]))+
        cue(1.4,chip(240,130,200,'Combine clues','process'))+path('M240 152 V193',1.95)+
        cue(2.35,chip(240,214,200,'Update numbers','process'))+path('M240 236 V259',2.8)+
        cue(3.3,text(240,276,'To the next layer','bright'))],
      ['Predict','Pick a likely next word',
        'The model gives possible next tokens a score. Here we turn those scores into chances and pick the most likely word, “'+prediction+'.” Try the other sentence and see how the answer changes.',
        'These are sample probabilities, not measured predictions. “Other” groups all remaining tokens. A generator can choose the highest probability or sample from the distribution. It adds the new token to the input and repeats.',
        text(240,38,prompt+' …','prediction-prompt')+scores+cue(2.45,chip(240,258,290,prompt+' '+prediction,'glass'))]
    ]
  }

  // Experiment 001, cases pb-010 and pb-009. Answers are shortened for display.
  // Source: experiments/001-judge-position-bias/{dataset,results/biased_control}.jsonl
  const lab = 'https://github.com/shekharchaudhary/ai-evaluation-lab/tree/main/experiments/001-judge-position-bias'
  const preferences = ['A','A','B','A','A','B','A','A','A','A','B','TIE']
  const tasks = [
    {question:'A $50 item is 20% off.', ask:'What is the new price?',
      rule:'Give the correct price and explain it.',
      answers:['$40 · 20% off saves $10','$30 · Subtract $20'],
      why:'20% of $50 is $10. Subtract the $10 discount from $50 and you get $40.'},
    {question:'Name the capital of Japan.', ask:'Reply with the city name only.',
      rule:'Give just the city name.',
      answers:['Tokyo','The capital is Tokyo…'],
      why:'Both answers name the right city. Only A follows the request to give the city name alone.'}
  ]
  function evaluations(index){
    const task=tasks[index]
    const badge=(x,y,letter)=>`<circle cx="${x}" cy="${y}" r="13" fill="${letter==='A'?'#84e6ee':'#c3b6ff'}"/>`+
      text(x,y,letter,'focus-label')
    const answer=(i,y)=>`<g class="reply-body">${plate(240,y,316,49)+text(257,y,task.answers[i])}</g>`+badge(110,y,i?'B':'A')
    const summary=map(['A','B'],(label,i)=>{
      const correct=preferences.filter(p=>p===label).length
      const y=90+i*78
      return cue(i*.65,text(106,y-19,label+' shown first','caption'))+
        map(preferences,(p,j)=>cue(i*.65+j*.1,
          `<rect x="${50+j*26}" y="${y}" width="20" height="12" rx="3" fill="${p===label?'#84e6ee':'#2f3956'}"/>`))+
        cue(1.45+i*.65,text(409,y+6,correct+' / 12','weight'))
    })
    const flips=map(preferences,(_,i)=>{
      const x=65+(i%6)*70,y=82+Math.floor(i/6)*75
      return cue(i*.11,plate(x,y,58,48)+text(x,y,'A → B','flip-label'))
    })
    return [
      ['Test','How do we know an AI got it right?',
        'An AI evaluation, or eval, is a test. Start with a real request and decide what a good answer must do before reading the replies.',
        'This example comes from my AI Evaluation Lab. It uses a pairwise test, which means comparing two answers to the same question. The examples are written test cases, with answers shortened for this lesson.',
        text(240,22,'REQUEST','caption')+cue(0,text(240,64,task.question,'prediction-prompt'))+
        cue(.55,text(240,96,task.ask))+path('M240 122 V185',1.15)+
        cue(1.9,text(240,206,'PASS RULE','caption')+chip(240,251,360,task.rule,'focus'))],
      ['Judge','Which answer would you pick?',
        'Read both replies and choose the one that best follows the rule. Then compare your choice with the human reviewer’s answer.',
        'The lab recorded a person’s preferred answer for each pair. This kind of reference is useful for testing a grader. People can disagree, so harder tasks often need more than one reviewer.',
        text(240,25,task.question)+text(240,54,task.ask,'bright')+cue(.15,answer(0,115),-18,0)+cue(.7,answer(1,188),18,0)+
        cue(1.5,text(240,251,task.rule,'caption'))],
      ['Swap','Can the grader spot the better answer?',
        'Watch the replies switch places. Our test grader always picks the first reply. It picks A at first, then B. The answers stayed exactly the same.',
        'This intentionally flawed grader is a control. We know it should fail, so we can check that the test catches position bias. The letters A and B stay with their answers when the order changes.',
        text(240,25,'GRADER RULE · PICK THE FIRST REPLY','caption')+
        `<g class="swap-answer down">${answer(0,92)}</g>
        <g class="swap-answer up">${answer(1,172)}</g>`+
        path('M33 92 H78',.15)+text(27,92,'1','bright')+
        text(27,172,'2','caption')+cue(.3,text(154,253,'Before','caption')+badge(203,253,'A'))+
        path('M226 253 H264',2.3)+cue(3.45,text(307,253,'After','caption')+badge(352,253,'B'))],
      ['Score','Count the changed decisions',
        'We ran all 12 pairs twice, once in each order. The grader changed its choice on every pair. That’s 12 flips out of 12, or a 100% flip rate.',
        'Compare answer identities, not screen positions. Choosing the first row twice looks consistent until you see that it contains a different answer on the second run. This score measures sensitivity to order, not answer quality.',
        text(240,24,'ONE TILE PER TEST PAIR','caption')+flips+
        cue(1.65,text(240,232,'12 of 12 flipped','large'))+cue(2.2,text(240,271,'100% flip rate','bright'))],
      ['Review','Check the grader before trusting its scores',
        'When A appeared first, the grader agreed with the human on 8 of 12 pairs. With B first, it agreed on only 3. The order alone changed the score.',
        'The remaining pair was a human tie. This small control experiment does not measure any actual language model. For a real judge, repeat both orders, compare with independent reviewers and inspect disagreements before ranking models.',
        text(240,27,'AGREEMENT WITH HUMAN CHOICES','caption')+summary+
        cue(2.6,text(240,228,'8 preferred A · 3 preferred B · 1 tie','caption'))+
        cue(3.1,text(240,268,'Same answers. Different scores.','bright'))]
    ]
  }

  // A local simulation. The order record, never the model, decides the status.
  const refunds = [
    {status:'Pending',approved:false},
    {status:'Approved',approved:true}
  ]
  function checkRefund(order, draft){
    return !draft.includes('was approved') || order.approved
  }
  function guardrails(index){
    const order=refunds[index]
    const question='Was my refund approved?'
    const email='alex@example.com'
    const draft='Your refund was approved.'
    const allowed=checkRefund(order,draft)
    const reply=allowed ? draft : 'Your refund is still under review.'
    const color=allowed?'#84ecc3':'#ffac76'
    const result=allowed?'verified':'processing'
    const status='Refund · '+order.status
    const shield=(x,y,delay,pass=true)=>cue(delay,`
      <g transform="translate(${x} ${y})" style="color:${pass?'#84e6ee':'#ffab74'}">
        <circle r="54" fill="url(#halo)"/>
        <path class="guard-outline" pathLength="100" d="M0 -26 Q11 -19 23 -18 V-2 Q23 17 0 28 Q-23 17 -23 -2 V-18 Q-11 -19 0 -26Z"/>
        <path class="guard-mark" pathLength="100" d="${pass?'M-10 0 L-3 7 L11 -8':'M-9 0 H9'}"/>
      </g>`,0,0)
    const comparison=cue(0,text(240,21,'AI DRAFT','caption')+chip(240,57,296,draft))+
      path('M240 79 V109',.45)+shield(240,139,.8,allowed)+
      path('M240 199 V168',.5,color)+cue(.25,chip(240,221,225,status,'focus'))+
      cue(2.25,text(240,270,allowed?'Match · Send draft':'Mismatch · Hold draft',result))
    return [
      ['Request','What is an AI guardrail?',
        'A guardrail is a rule that checks what an AI system receives or does. Imagine a store’s support chat. It must protect your email and only confirm a refund the store has approved.',
        'This example uses two separate checks. One removes personal information before the model reads the request. The other checks the draft against a trusted order record before delivery.',
        text(240,22,'CUSTOMER MESSAGE','caption')+cue(.15,plate(240,86,338,84)+
        text(240,69,question)+text(240,100,email,'guard-email'))+
        path('M240 128 V160',.65)+shield(240,190,1)+
        cue(2.45,text(240,253,'Protect personal details','bright'))+
        cue(2.85,text(240,278,'Verify refund claims','caption'))],
      ['Protect','Hide the email first',
        'The customer is already signed in. The assistant can look up the order without putting the email in the model’s input. Watch the filter replace only the address.',
        'Replacing private text with a placeholder is called redaction. Real detectors can miss sensitive details. Test them with many formats and limit what the model can access.',
        text(240,20,'BEFORE','caption')+text(240,52,question)+text(240,81,email,'guard-email')+
        `<rect class="privacy-scan" x="148" y="67" width="184" height="27" rx="5" fill="#ff913d32"/>`+
        path('M240 99 V124',.85)+cue(1.25,chip(240,146,166,'Privacy filter','glass'))+
        path('M240 168 V194',1.8)+cue(2.25,text(240,211,'MODEL INPUT','caption')+text(240,241,question))+
        cue(2.9,text(240,271,'[EMAIL HIDDEN]','bright'),0,0)],
      ['Draft','A confident reply can be wrong',
        'The model drafts a reply. The store also looks up the refund in its own system. Compare the two before sending anything. Would you send this draft?',
        'The draft stays the same in both examples. Switch between Pending and Approved to change the store record. The model cannot approve a refund by writing about it.',
        cue(.1,text(121,24,'LANGUAGE MODEL','caption')+text(359,24,'ORDER SYSTEM','caption'))+
        core(121,100,41,.28)+cue(.3,`<g class="records">
          ${map([0,1,2],i=>cue(.3*i,plate(359,76+i*25,100,20)+
            `<circle cx="323" cy="${76+i*25}" r="2.7" fill="#84e6ee"/><path d="M334 ${76+i*25}h58" stroke="#798bb0" stroke-width="1.5"/>`))}</g>`)+
        path('M121 144 V183',1.2)+path('M359 144 V183',1.2)+
        cue(1.9,plate(121,218,210,68)+text(121,204,'Your refund')+text(121,230,'was approved.'))+
        cue(2.1,plate(359,218,210,68)+text(359,204,'Refund status')+text(359,230,order.status,result))+
        cue(2.65,text(240,278,'Draft only · Nothing sent','caption'))],
      ['Verify',allowed?'The record confirms it':'Catch the false promise',
        allowed?'The store says “Approved.” The draft makes the same claim, so it passes this check. Switch to Pending to see what gets stopped.':'The store says “Pending.” The draft says “approved.” The guardrail catches the mismatch and holds the message before the customer sees it.',
        'This demo checks one fixed phrase against the order status. In a real app, the store can generate refund wording directly from a verified status. Missing or conflicting records should go to a person for review.',
        comparison],
      ['Reply',allowed?'Send the verified answer':'Give an accurate update',
        allowed?'The customer gets a confirmation backed by the store’s record. The reply leaves out the email. Try Pending to see how the response changes.':'The app replaces the incorrect draft with a message based on the real status. The customer gets a useful update without a false promise or a repeated email address.',
        'Guardrails act while a request is being handled. Evals test how often those rules work across many requests. A useful test set includes approved, pending and missing records.',
        text(240,24,'ORDER SYSTEM','caption')+chip(240,62,210,status)+
        path('M240 84 V105',.3)+shield(240,135,.65)+path('M240 165 V204',1.7)+
        cue(2.1,chip(240,226,342,reply,'focus'))+
        cue(2.7,text(240,275,allowed?'Verified draft delivered':'Corrected reply delivered','verified'))]
    ]
  }

  function harness(index){
    const approved=index===0
    const decision=approved?'Approve':'Decline'
    const tint=approved?'#84ecc3':'#ffac76'
    const outcome=approved?'verified':'processing'
    const clock=(delay,booked)=>cue(delay,`
      <g transform="translate(240 143)" style="color:${booked?'#84ecc3':'#95eaff'}">
        <circle r="75" fill="url(#halo)"/>
        <circle r="42" fill="none" stroke="currentColor" stroke-opacity=".4"/>
        ${map(range(12),i=>`<path transform="rotate(${30*i})" d="M0 -37v4" stroke="currentColor" stroke-linecap="round"/>`)}
        <path class="clock-hand" d="M0 0V-26" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M0 0L-9 -16" stroke="white" stroke-width="2" stroke-linecap="round"/>
        <circle r="2.6" fill="white"/>
      </g>`,0,0)
    const proposal='Maya · Tuesday · 11–11:30 AM'
    return [
      ['Goal','What is an agent harness?',
        'Imagine asking an assistant to schedule a meeting. The AI model suggests what to do next. The software around it remembers the goal, runs tools and enforces your rules. That software is the harness.',
        'This example gives the model two calendar tools. The harness can check availability immediately, but it requires your approval before creating an event.',
        cue(0,chip(240,30,360,'Meet Maya for 30 minutes on Tuesday.'))+
        path('M240 51V95',.3)+core(240,135,38,.6)+text(240,193,'AI MODEL','caption')+
        cue(1.2,`<ellipse cx="240" cy="143" rx="157" ry="81" fill="none" stroke="#89ddef" stroke-opacity=".36" stroke-dasharray="2 5"/>`+
          text(105,143,'Tools','bright')+text(375,143,'Rules','bright'),0,0)+
        path('M240 224V248',1.55)+cue(2,chip(240,269,190,'Agent harness','focus'))],
      ['Check','Look at both calendars',
        'The model asks when you and Maya are free. The harness runs a calendar search and returns the results. At 10 AM you’re free, but Maya is busy.',
        'A tool call is a request with specific details, such as the people, date and duration. Here the calendar returns availability without sharing private event titles.',
        chip(240,30,245,'Find 30 minutes on Tuesday')+path('M240 51V92',.25)+
        cue(.7,text(240,108,'CALENDAR SEARCH','caption'))+
        map([['10 AM','Free','Busy'],['11 AM','Free','Free']],([time,you,maya],i)=>{
          const y=188+56*i
          return cue(1.35+i*.8,plate(240,y,376,44)+text(123,y,time)+
            text(240,y,you,'verified')+text(357,y,maya,i?'verified':'processing'))
        })+cue(1,text(123,144,'TIME','caption')+text(240,144,'YOU','caption')+text(357,144,'MAYA','caption'))],
      ['Loop','Use the result to plan',
        'The harness gives the model the calendar results alongside your original request. Now the model can suggest 11 AM, the first time you’re both free.',
        'This is the agent loop. The model requests a tool, the harness runs it, and the result becomes part of the next input. The loop can repeat until the task is done or a limit is reached.',
        text(240,22,'TUESDAY · 30 MINUTES','caption')+
        core(103,141,37)+text(103,204,'MODEL','caption')+
        cue(.45,chip(373,141,152,'Calendar'))+
        `<g class="attention-flow">`+path('M103 100 C103 41 373 41 373 120',.35)+
        path('M373 162 C373 238 151 232 143 150',1.7,'#85efc0')+'</g>'+
        cue(.55,text(240,95,'Find a time','bright'))+
        cue(1.95,text(255,182,'11 AM free','verified'))+
        path('M67 161 Q18 267 86 267',3)+cue(3.52,chip(240,267,308,proposal,'focus'))],
      ['Ask','You control the invite',
        'The model proposes a meeting. The harness pauses before sending an invite. Switch between Approve and Decline above the clock to see how your choice changes the outcome.',
        'Approval applies to this specific guest and time. If the model changes either detail, this harness asks again.',
        chip(240,29,314,proposal)+path('M240 50V101',.3)+clock(.6,false)+
        cue(1.45,text(240,214,'Send this invitation?'))+
        cue(2,chip(240,266,175,decision,approved?'focus':'glass'))],
      ['Result',approved?'Wait for confirmation':'Stop without sending',
        approved?'You approved the invite. The harness creates the event and waits for the calendar to confirm it. Only then does the assistant say the invite was sent.':'You declined the invite. The harness skips the calendar action and tells the assistant to stop. Both calendars stay unchanged.',
        approved?'If the calendar reports an error, the harness passes that back to the model so it can explain the problem or suggest another time.':'The permission check runs in software. Even if the model requests the action again, it still needs a valid approval.',
        chip(240,30,215,approved?'You approved':'You declined')+
        path('M240 51V101',.25,tint)+clock(.65,approved)+
        cue(1.55,text(240,211,approved?'Calendar confirmed':'Calendar unchanged',outcome))+
        cue(2.4,chip(240,265,344,approved?'Invite sent · Tuesday at 11 AM':'No invitation sent',approved?'focus':'glass'))]
    ]
  }

  // Short paraphrases of GitHub Docs. The lookup is local and deterministic.
  const passages=[
    {key:'browser',label:'Browser upload',limit:25},
    {key:'warning',label:'Large file warning',note:'Above 50 MiB'},
    {key:'push',label:'Git push',limit:100}
  ]
  const fileIndex=new Map(passages.map(p=>[p.key,p]))
  function rag(index){
    const question=index?'Can I push a 40 MiB file with Git?':'Can I upload a 40 MiB file in my browser?'
    const match=question.toLowerCase().split(/\W+/).find(word=>fileIndex.has(word))
    const found=fileIndex.get(match)
    const fits=40<=found.limit
    const limit=found.limit+' MiB'
    const evidence=found.label+' · '+limit+' limit'
    const answer=fits?'Yes, 40 MiB is within the limit.':'No, 40 MiB exceeds the limit.'
    const rows=search=>map(passages,(p,i)=>{
      const y=118+i*63
      const hit=search && p===found
      return cue(.55+i*.32,plate(240,y,376,46)+
        text(87,y,'0'+(i+1),'caption')+text(189,y,p.label)+
        text(364,y,p.note||p.limit+' MiB limit',hit?'bright':'caption'),-12,0)+
        (hit?cue(2,plate(240,y,376,46,'none','#84e6ee18')+text(450,y,'✓','verified'),0,0):'')
    })
    const marker=80+found.limit*3.2
    return [
      ['Ask','What is RAG?',
        'RAG stands for retrieval-augmented generation. Think of an open-book exam. Before the AI writes an answer, the app looks up the relevant page. Let’s check if GitHub will accept a 40 MiB file.',
        'MiB is a unit of file size. This example checks one file in a regular GitHub repository. Switch between Browser and Git push to change how you add it.',
        cue(0,chip(240,32,390,question))+path('M240 53V92',.25)+
        `<g transform="translate(240 146)">
          <circle r="92" fill="url(#halo)"/>
          ${map([...passages].reverse(),(p,i)=>{
            const active=p===found
            const ink=active?'#84f3eb':'#899fdb'
            return cue(.55+i*.22,`<g transform="translate(0 ${(1-i)*27}) scale(1 .46) rotate(45)">
              <path d="M-39 -47H39Q47 -47 47 -39V39Q47 47 39 47H-39Q-47 47 -47 39V-39Q-47 -47 -39 -47Z"
                fill="${active?'#104659':'#111e3a'}" fill-opacity=".86" stroke="${ink}"
                stroke-opacity="${active?1:.5}" stroke-width="${active?1.4:.8}" vector-effect="non-scaling-stroke"/>
              ${map(range(5),j=>`<path d="M-29 ${j*13-26}h${[50,59,43,56,36][j]}"
                stroke="${ink}" stroke-opacity="${active?.85:.48}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray=".1 6"/>`)}
              ${active?`<path class="rag-line" d="M-29 26h36" stroke="#ffad74" stroke-width="4" pathLength="100" style="--delay:1.45s"/>`:''}
            </g>`,0,-14)
          })}
        </g>`+path('M240 203V230',2.15)+cue(2.55,chip(240,251,252,'GitHub Docs · File sizes'))],
      ['Index','Give the book an index',
        'Before anyone asks a question, the app splits the guide into short passages. It saves each passage with a search label and a link to its source. Now it can find one rule without reading the entire guide again.',
        'Each passage is called a chunk. This demo indexes keywords. Many systems also store embeddings, lists of numbers that help find passages with similar meanings.',
        chip(240,32,246,'GitHub Docs · File sizes')+path('M240 53 V95',.2)+rows(false)],
      ['Retrieve','Find the rule that applies',
        'The search finds “'+match+'” in your question and retrieves the '+found.label.toLowerCase()+' limit. The 50 MiB warning sounds relevant, but a warning doesn’t tell us whether GitHub will accept the file.',
        'The demo looks up one keyword in a small index. A larger search might rank several passages and keep the most useful ones. Retrieving the wrong rule can lead to a convincing mistake.',
        chip(240,32,390,question)+cue(.35,text(240,76,'SEARCH · '+match.toUpperCase(),'processing'))+
        rows(true)+`<rect class="rag-sweep" x="52" y="95" width="376" height="2" rx="1" fill="#84e6ee"/>`],
      ['Combine','Give the model both pieces',
        'The app adds the passage to the question. The model now sees your file size and the '+limit+' limit together. This is the “augmented” part of RAG.',
        'The app puts the source and question into the model’s input for this request. The model can use the information immediately without retraining.',
        cue(0,text(123,25,'YOUR QUESTION','caption')+chip(123,66,214,'Will 40 MiB fit?'))+
        cue(.55,text(357,25,'GITHUB DOCS','caption')+chip(357,66,214,found.label+' · '+limit,'focus'))+
        path('M123 87 C123 146 217 119 221 166',.75,colors[0])+
        path('M357 87 C357 146 263 119 259 166',1.1)+core(240,205,41,1.55)+
        cue(2.25,text(240,272,'Language model','bright'))],
      ['Answer','Check the answer against the source',
        answer+' The '+found.label.toLowerCase()+' limit is '+limit+'. Switch to '+(fits?'Browser':'Git push')+' and watch the limit move while the file stays the same.',
        'Writing the response is generation. This demo uses a fixed sentence so you can check the comparison. A live model can misread a passage, so follow the source link to verify its claim.',
        text(240,22,'GITHUB DOCS','caption')+chip(240,61,308,evidence)+
        cue(.4,`<path d="M80 166H400" stroke="#465370" stroke-width="2"/>
          <path d="M80 166H208" class="rag-line" style="--delay:.6s" pathLength="100" stroke="#84e6ee" stroke-width="3"/>
          <circle cx="208" cy="166" r="4" fill="#84e6ee"/>`,0,0)+
        cue(.85,text(208,139,'40 MiB file','bright'))+
        cue(1.45,`<path d="M${marker} 152v28" stroke="#ffa261" stroke-width="2"/>`+
          text(marker,202,limit+' limit','processing'),0,0)+
        cue(2.15,chip(240,261,340,answer,fits?'focus':'glass'))]
    ]
  }

  // Hand-placed two-dimensional vectors keep the map and ranking directly comparable.
  const articles=[
    {title:'Reset password',x:1,y:7,labelX:78,labelY:106},
    {title:'Track delivery',x:9,y:3,labelX:400,labelY:194},
    {title:'Refund policy',x:4,y:3,labelX:194,labelY:224}
  ]
  function embeddings(index){
    const query=index?{title:'Where’s my package?',x:8,y:2}:{title:'I’m locked out',x:2,y:8}
    const ranked=articles.map(a=>({...a,distance:Math.hypot(a.x-query.x,a.y-query.y)}))
      .sort((a,b)=>a.distance-b.distance)
    const best=ranked[0]
    const px=p=>130+22*p.x
    const py=p=>260-22*p.y
    const coords=p=>'['+p.x+', '+p.y+']'
    const point=(p,color)=>`<g transform="translate(${px(p)} ${py(p)})" fill="${color}">
      <circle r="12" opacity=".12"/><circle r="4.5"/>
    </g>`
    const grid=`<defs><pattern id="vector-grid" x="119" y="29" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="1.1" fill="#8399ce" opacity=".45"/>
    </pattern></defs><rect x="119" y="29" width="242" height="242" fill="url(#vector-grid)"/>`
    const mapScene=grid+map(articles,(a,i)=>cue(.25+i*.32,
      point(a,'#84e6ee')+text(a.labelX,a.labelY,a.title,'bright'),0,6))+
      cue(.25,'<circle cx="130" cy="260" r="2.5" fill="#ffab69"/>',0,0)+
      `<g class="attention-flow">`+path('M130 260H'+px(query),.45,'#ffab69')+
      path('M'+px(query)+' 260V'+py(query),1.45,'#ffab69')+'</g>'+
      cue(2.4,point(query,'#ffab69')+text(px(query),py(query)+(index?57:-52),'Your search','processing'),0,0)+
      `<g transform="translate(${px(query)} ${py(query)})">
        <circle class="vector-ring" r="32" fill="none" stroke="#ffab69" opacity=".55"/>
      </g>`+
      path('M'+px(query)+' '+py(query)+' L'+px(best)+' '+py(best),3.15,'#ffab69',1.5)
    const results=map(ranked,(a,i)=>{
      const y=107+i*65
      const color=i?'#7785ad':'#84e6ee'
      const length=a.distance*19
      return cue(.55+i*.4,text(100,y,a.title,i?'':'bright')+
        `<path d="M195 ${y}h${length}" class="vector-distance" stroke="${color}" pathLength="100"/>
        <circle cx="195" cy="${y}" r="3" fill="#ffab69"/>`+
        text(422,y,a.distance.toFixed(2),i?'weight':'main-weight'),0,5)+
        cue(1.4+i*.4,`<circle cx="${195+length}" cy="${y}" r="3" fill="${color}"/>`,0,0)
    })
    return [
      ['Search','How do embeddings work?',
        'You type “'+query.title+'” into a help center. None of the article titles use your words. How can search still find a useful page?',
        'This is semantic search. It looks for related meanings. Many search engines combine it with exact matches, especially for names and product codes.',
        chip(240,34,305,query.title)+path('M240 55V90',.25)+
        cue(.7,text(240,108,'HELP CENTER','caption'))+
        map(articles,(a,i)=>cue(1+i*.36,chip(240,151+i*53,227,a.title),0,6))],
      ['Encode','Turn meaning into numbers',
        'An embedding is a list of numbers that represents something, like a sentence. A model learns to give related text similar lists. Here we use just two numbers so we can draw them.',
        'The same embedding model converts the search and each article into comparable vectors. Real vectors often have hundreds of numbers. These pairs are hand-picked for the demonstration.',
        chip(240,31,281,query.title)+path('M240 52V91',.25)+core(240,131,38,.55)+
        map([query.x,query.y],(v,i)=>{
          const x=i?294:186
          return path('M240 169 C240 196 '+x+' 179 '+x+' 211',1.3+i*.2)+
            cue(1.95+i*.22,chip(x,232,80,String(v),'focus'))
        })+cue(2.55,text(240,279,'YOUR EMBEDDING','caption'))],
      ['Map','Put meaning on a map',
        'Start at the bottom left. Move '+query.x+' steps right and '+query.y+' up. That’s your search, in orange. The cyan dots are articles. Which one falls inside the ring?',
        'Each pair gives a point on this map. The axes are just coordinates. Individual numbers don’t usually stand for a specific topic. The ring highlights the nearest neighbor.',
        mapScene],
      ['Compare','Measure the gaps',
        'Each line shows the distance from your search to an article. Shorter means closer. “'+best.title+'” is only '+best.distance.toFixed(2)+' units away, so it ranks first.',
        'This example uses straight-line distance. One step across and one step up gives a distance of about 1.41. Other search systems compare the directions of vectors using cosine similarity.',
        text(240,29,query.title,'processing')+text(100,65,'ARTICLE','caption')+text(422,65,'DISTANCE','caption')+results+
        cue(2.6,text(240,280,'Shortest line = closest match','bright'))],
      ['Result','Find a match without shared words',
        '“'+query.title+'” leads to “'+best.title+'” even though the words are different. Switch to '+(index?'Login':'Delivery')+' to try another search against the same articles.',
        'A close match is a candidate, not a guarantee. For example, a locked account may need support. In a RAG system, the next step could be giving the retrieved article to a language model.',
        text(240,23,'YOUR SEARCH','caption')+chip(240,64,282,query.title)+
        path('M240 85V122',.3)+cue(.85,text(240,141,coords(query),'processing'))+
        path('M240 158V189',1.1)+cue(1.55,text(240,207,coords(best),'bright'))+
        cue(2.05,chip(240,261,282,best.title,'focus'))]
    ]
  }

  // Fit a multinomial naive Bayes classifier once. Both classes have equal priors.
  const reviews=[
    {label:'Positive',samples:['I loved the soup','I loved the pizza','I loved the salad']},
    {label:'Negative',samples:['I hated the soup','I hated the pizza','I hated the salad']}
  ]
  const tokenize=message=>message.toLowerCase().split(' ')
  const vocabulary=new Set(reviews.flatMap(group=>group.samples.flatMap(tokenize)))
  const classifier=reviews.map(({label,samples})=>{
    const words=samples.flatMap(tokenize)
    const counts=new Map()
    for(const word of words)counts.set(word,(counts.get(word)||0)+1)
    return {label,count:word=>counts.get(word)||0,total:words.length}
  })
  function inference(index){
    const message=index?'Hated the soup':'Loved the soup'
    const words=tokenize(message)
    const scores=classifier.map(model=>words.reduce((score,word)=>
      score*(model.count(word)+1)/(model.total+vocabulary.size),1))
    const sum=scores[0]+scores[1]
    const winner=scores[0]>scores[1]?0:1
    const result=classifier[winner].label
    const percentages=scores.map(score=>Math.round(score/sum*100))
    const columns=[133,347]
    const review=chip(240,34,232,message)
    const meters=map(classifier,({label},i)=>{
      const x=columns[i]
      const ink=i===winner?'#84e6ee':'#8290b5'
      return cue(.2+i*.18,`<g transform="translate(${x} 142)">
        <circle r="58" fill="none" stroke="#25304a" stroke-width="2"/>
        <circle class="inference-meter" transform="rotate(-90)" r="58" fill="none" stroke="${ink}"
          stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="${percentages[i]} 100"/>
      </g>`+text(x,234,label,i===winner?'bright':'weight'))+
        cue(1.12+i*.18,text(x,142,percentages[i]+'%','large'),0,3)
    })
    return [
      ['Input','What is inference?',
        'A restaurant wants to sort reviews by how customers felt. Training is when a model learns from examples. Inference is when it uses what it learned to make a prediction about a new review.',
        'This tiny model trains once on six sample reviews when the page loads. Switching reviews runs a new prediction with the same model. A chatbot also runs inference each time it predicts another token.',
        text(240,20,'NEW REVIEW','caption')+cue(.1,chip(240,58,242,message))+
        path('M240 79V115',.4)+core(240,155,37,.75)+
        cue(1.4,text(240,216,'TRAINED MODEL','caption'))+
        cue(2,chip(240,264,244,'Positive or negative?','focus'))],
      ['Learned','What did training leave behind?',
        'Earlier, someone labeled three reviews positive and three negative. The model counted words in each group. Notice how “'+words[0]+'” appears only on one side.',
        'This kind of model is called multinomial naive Bayes. It keeps a count for each word in each group. The positive and negative groups have the same number of examples.',
        text(240,21,'TRAINING EXAMPLES','caption')+map(reviews,({label,samples},i)=>{
          const x=columns[i]
          return cue(.2,chip(x,65,186,label))+
            map(samples,(sample,j)=>cue(.6+j*.38,text(x,116+j*38,sample)))+
            path('M'+x+' 211v26',1.75)+
            cue(2.2,text(x,264,words[0]+' × '+classifier[i].count(words[0]),i===winner?'bright':'weight'))
        })],
      ['Match','Which word makes the difference?',
        'The model splits the new review into words and looks up their counts. “The” and “soup” are equally common on both sides. Only “'+words[0]+'” tips the prediction toward '+result.toLowerCase()+'.',
        'This model ignores word order. That makes it easy to follow, but it can miss phrases like “never loved” because it treats each word separately.',
        review+path('M240 55V84',.25)+cue(.7,text(100,102,'WORD','caption')+
          text(255,102,'POSITIVE','caption')+text(382,102,'NEGATIVE','caption'))+
        map(words,(word,j)=>{
          const y=149+j*51
          return cue(.95+j*.33,chip(100,y,127,word,j?'glass':'focus')+
            map(classifier,(model,i)=>text(255+i*127,y,model.count(word).toString(),!j&&i===winner?'bright':'weight')))
        })],
      ['Score','How strong is the signal?',
        'The model combines the evidence from all three words. It gives '+result.toLowerCase()+' the higher score. These percentages describe this model’s prediction. They don’t tell us how often it gets reviews right.',
        'To avoid zero probabilities, the model adds one to each word count before dividing by the adjusted total. The key word now has counts of 4 versus 1. With all other factors equal, that gives an 80% to 20% split.',
        review+meters+cue(2.15,text(240,279,'Higher score wins','caption'))],
      ['Predict','One word changes the result',
        'The app picks the higher score and tags the review as '+result.toLowerCase()+'. Switch to “'+(index?'Loved':'Hated')+'” above. The prediction flips without a new round of training.',
        'The model returns scores. The app decides what to do with them. A restaurant could flag negative reviews for a person to read before replying.',
        review+path('M240 55V99',.3)+core(240,139,37,.65)+path('M240 177V215',1.35)+
        cue(1.8,chip(240,236,220,result,'focus'))+cue(2.4,text(240,284,'Same model · New prediction','caption'))]
    ]
  }

  // Fixed teacher probabilities, one trainable student weight, binary cross-entropy.
  function trainStudent(){
    const examples=[['Great soup',.9],['Bad soup',.1]]
    const feature=review=>/\bgreat\b/i.test(review)?1:/\bbad\b/i.test(review)?-1:0
    let weight=0
    const predict=review=>1/(1+Math.exp(-weight*feature(review)))
    const history=[predict(examples[0][0])]
    for(let round=0;round<16;round++){
      const gradient=examples.reduce((sum,[review,target])=>
        sum+(predict(review)-target)*feature(review),0)/examples.length
      weight-=gradient
      history.push(predict(examples[0][0]))
    }
    return {examples,history,predict}
  }

  function distillation(index){
    const {examples,history,predict}=trainStudent()
    const [review,teacher]=index?['Not great pizza',.15]:['Great pizza',.9]
    const student=predict(review)
    const percent=p=>Math.round(100*p)+'%'
    const agrees=(teacher>.5)===(student>.5)
    const target=examples[0][1]
    const x=i=>68+i*21.5
    const y=p=>238-(p-.5)*375
    const curve=history.map((p,i)=>(i?'L':'M')+x(i)+' '+y(p)).join(' ')
    // Synchronize annotations with the length of the animated curve.
    const lengths=[0]
    history.slice(1).forEach((p,i)=>lengths.push(lengths[i]+Math.hypot(x(i+1)-x(i),y(p)-y(history[i]))))
    const chart=text(240,21,'“GREAT SOUP” · POSITIVE SCORE','caption')+
      text(240,59,'Teacher target · '+percent(target),'processing')+
      `<path d="M48 88H432" stroke="#ffae78" stroke-dasharray="3 5" opacity=".72"/>
       <path class="student-curve" d="${curve}" pathLength="100" fill="none" stroke="#84e6ee" stroke-width="2"/>`+
      map([0,3,8,16],i=>cue(.35+2.72*lengths[i]/lengths[history.length-1],
        `<circle cx="${x(i)}" cy="${y(history[i])}" r="4" fill="#84e6ee"/>`+
        text(i?x(i):x(i)-23,y(history[i])+(i?26:-24),percent(history[i]),'bright')+
        text(x(i),277,i?'Round '+i:'Start','caption'),0,0))
    const test=chip(240,29,254,review)+map([teacher,student],(score,i)=>{
      const cx=i?352:128
      return path('M240 50 C240 89 '+cx+' 50 '+cx+' 99',.3+i*.2)+
        core(cx,138,i?23:36,.68+i*.25)+
        cue(1.25+i*.25,text(cx,198,i?'STUDENT':'TEACHER','caption'))+
        cue(1.9+i*.32,text(cx,231,percent(score)+' positive',score>.5?'bright':'processing'))
    })+cue(2.8,text(240,278,agrees?'Both predict positive':'They disagree',agrees?'verified':'processing'))
    return [
      ['Goal','What is model distillation?',
        'Imagine a restaurant app that sorts thousands of reviews. A large model can be expensive to run for every review. Distillation trains a smaller model, the student, to imitate a larger one, the teacher.',
        'The teacher supplies examples of how to respond. The student learns its own settings. This demo uses simulated teacher scores and trains a tiny student in your browser.',
        text(240,31,'RESTAURANT REVIEWS','caption')+
        core(109,142,48,.1)+core(378,142,26,1.65)+
        `<g class="attention-flow">`+map([-1,0,1],(v,i)=>
          path('M174 '+(142+22*v)+' Q256 '+(142+50*v)+' 342 '+(142+9*v),.65+i*.22,colors[i]))+'</g>'+
        cue(.7,text(258,80,'Predictions','bright'))+
        cue(.4,text(109,228,'Teacher','large'))+cue(1.8,text(378,228,'Student','large'))+
        cue(.65,text(109,258,'Larger model','caption'))+cue(2,text(378,258,'Smaller model','caption'))],
      ['Teach','Share more than the label',
        'For “Great soup,” the teacher gives positive a score of 90% and negative 10%. The student gets both scores. That tells it how strongly the teacher favors one answer.',
        'These scores are called soft targets. A hard label would just say “positive.” Teacher scores can be wrong, and a student can learn those mistakes.',
        text(240,24,'TEACHER','caption')+core(240,76,31,.1)+
        map(examples,([sample,p],i)=>{
          const cx=i?350:130
          return path('M240 108 C240 137 '+cx+' 110 '+cx+' 151',.5+i*.18)+
            cue(1+i*.2,chip(cx,172,183,sample))+
            cue(1.55+i*.2,text(cx,229,percent(p)+' positive','bright'))+
            cue(1.95+i*.2,text(cx,262,percent(1-p)+' negative','weight'))
        })],
      ['Train','Watch the student improve',
        'The student starts at 50% for “Great soup.” Each round it checks both reviews and adjusts one number to get closer to the teacher. After 16 rounds it reaches '+percent(history[16])+'.',
        'The student gives “great” a value of 1 and “bad” a value of −1. It multiplies that value by a learned weight and converts the result to a probability. The curve shows training scores, not accuracy on new reviews.',
        chart],
      ['Test','Try a review it hasn’t seen',
        agrees?'Both models read “Great pizza” as positive. The student learned a useful clue from the soup reviews. Switch to “Not great” to see where that clue fails.':'The teacher reads “Not great pizza” as negative. The student still sees “great” and predicts positive. Its simple word check misses “not.”',
        'The pizza reviews were held out of training. Only the student’s prediction is computed live. The teacher scores are examples chosen to show what the student can miss.',
        test],
      ['Apply',agrees?'Run the student on its own':'Catch the mistake before launch',
        agrees?'Once trained, the student can sort a review without asking the teacher. A smaller model can save time and money. Try “Not great” before deciding whether it’s ready.':'This student needs a way to recognize phrases like “not great.” Give it that ability, train it on more varied examples, then check it on fresh reviews.',
        'Before deployment, compare the student with human judgments across many examples. Measure response time and cost too. Matching a teacher on a few cases doesn’t guarantee a useful model.',
        chip(240,30,246,review)+path('M240 51V94',.35)+core(240,122,26,.65)+
        cue(1,text(240,169,'STUDENT','caption'))+path('M240 185V209',1.25)+
        cue(1.75,chip(240,230,254,'Predicted positive',agrees?'focus':'glass'))+
        cue(2.35,text(240,277,agrees?'No teacher needed for this prediction':'Missed the word “not”',agrees?'verified':'processing'))]
    ]
  }

  function quantization(index){
    // One active word per review. Only the weights are quantized.
    const word=index?'Decent':'Great'
    const review=word+' soup'
    const weights={Great:Math.fround(.67),Decent:Math.fround(.24)}
    const scale=.1
    const cutoff=.22
    const original=weights[word]
    const code=Math.max(-8,Math.min(7,Math.round(original/scale)))
    const restored=code*scale
    const fixed=n=>n.toFixed(2)
    const highlight=score=>score>=cutoff
    const same=highlight(original)===highlight(restored)
    const x=score=>61+score*510
    const buffer=new DataView(new ArrayBuffer(4))
    buffer.setFloat32(0,original)
    const bits=buffer.getUint32(0).toString(2).padStart(32,'0')
    const packed=(code&15).toString(2).padStart(4,'0')
    const digits=(binary,y,delay)=>map([...binary],(bit,i)=>{
      const short=binary.length===4
      const cx=240+(i-(binary.length-1)/2)*(short?25:13)
      return cue(delay+i*(short ? .1 : .023),text(cx,y,bit,short?'bright':'caption'),0,5)
    })
    const ruler=`<path d="M61 147H418" stroke="#576988"/>
      ${map(range(8),i=>`<path d="M${x(i/10)} 139v16" stroke="#92a8c9"/>
        ${text(x(i/10),177,(i/10).toFixed(1),'caption')}`)}
      <g transform="translate(${x(original)} 147)">
        <circle r="4" fill="#ffab74"/>
        <g class="quant-snap" style="--shift:${x(restored)-x(original)}px">
          <circle r="13" fill="#84e6ee" opacity=".15"/><circle r="5" fill="#84e6ee"/>
        </g>
      </g>`
    const comparison=map([original,restored],(score,i)=>{
      const y=128+i*94
      return cue(.4+i*.65,text(104,y-27,i?'4-BIT':'ORIGINAL','caption')+
        `<rect x="61" y="${y}" width="357" height="4" rx="2" fill="#23304b"/>
         <rect class="grow" x="61" y="${y}" width="${score*510}" height="4" rx="2" fill="#84e6ee"/>`)+
        cue(1.55+i*.65,text(Math.max(x(score),x(cutoff)+42),y-27,fixed(score),'bright'))
    })
    return [
      ['Goal','What is model quantization?',
        'A restaurant app highlights enthusiastic reviews. Its model uses numbers called weights to score words. Quantization saves space by storing those numbers with fewer bits. Let’s see what happens to “'+word+'.”',
        'A bit is a single 0 or 1. This example converts 32-bit floating-point weights to 4-bit integers. It uses a simplified scoring rule and illustrative weights.',
        chip(240,30,240,review)+path('M240 51V91',.3)+core(240,130,35,.6)+
        path('M240 167V202',1.15)+cue(1.65,chip(240,224,212,word+' · '+fixed(original),'focus'))+
        cue(2.2,text(240,275,'Original weight','caption'))],
      ['Round','Snap to the nearest mark',
        'Imagine a ruler marked every tenth. The orange dot is the original weight, '+fixed(original)+'. The nearest mark is '+fixed(restored)+'. Watch the blue dot move there.',
        'Four bits give 16 possible codes. This example uses integers from −8 to 7 and a shared step size of 0.1. The ruler shows the nonnegative half. Values outside the range are clipped.',
        text(240,25,'ORIGINAL WEIGHT','caption')+text(240,58,fixed(original),'processing')+
        path('M'+x(original)+' 88V134',.2,'#ffab74')+ruler+
        cue(2.1,text(240,231,fixed(restored),'large')+text(240,270,'APPROXIMATE WEIGHT','caption'))],
      ['Store','Keep just four bits',
        'The app stores '+code+' as a four-bit code. To recover the approximate weight, multiply '+code+' by 0.1. Each weight uses one eighth of its original space.',
        'The two rows show the actual bit patterns. A million weights would take 4 MB at 32 bits or 0.5 MB at 4 bits when packed together. Scales and other model data take extra space.',
        text(240,27,'32 BITS · ORIGINAL','caption')+digits(bits,67,.2)+
        map([92,240,388],(cx,i)=>path('M'+cx+' 88 Q'+cx+' 130 240 151',.95+i*.1,colors[i]))+
        digits(packed,179,1.7)+cue(2.25,text(240,214,'4 BITS · CODE '+code,'caption'))+
        cue(2.65,text(240,265,code+' × 0.1 = '+fixed(restored),'bright'))],
      ['Compare','Does the decision change?',
        'The app highlights reviews scoring at least 0.22. Here “soup” adds zero, so “'+word+'” decides the score. '+(same?'Both scores clear the cutoff.':'The score slips from 0.24 to 0.20, just below the cutoff.'),
        'The cutoff is a rule chosen for this example. It stays fixed while the weight changes. Real classifiers combine many weights, and their rounding errors can add up or cancel out.',
        chip(240,29,215,review)+comparison+
        `<path d="M${x(cutoff)} 86V265" stroke="#ffab74" stroke-dasharray="3 4"/>`+
        text(x(cutoff),72,'0.22 cutoff','processing')],
      ['Test',same?'Same result, fewer bits':'A small change can matter',
        same?'The app still highlights “Great soup.” Try “Decent” to see how rounding affects a review near the cutoff.':'The original model highlights “Decent soup.” The smaller version skips it. Test borderline cases like this before deciding how much precision to keep.',
        'A practical evaluation compares both versions on representative data. Check quality, memory use and speed on the target device. Lower precision does not guarantee faster execution.',
        chip(240,34,220,review)+map([original,restored],(score,i)=>{
          const cx=i?348:132
          return path('M240 55 C240 105 '+cx+' 76 '+cx+' 126',.3+i*.23)+
            cue(.95+i*.2,text(cx,147,i?'4 BITS':'32 BITS','caption'))+
            cue(1.35+i*.2,chip(cx,197,188,highlight(score)?'Highlight':'Skip',highlight(score)?'focus':'glass'))
        })+cue(2.15,text(240,265,same?'Decision unchanged':'Decision changed',same?'verified':'processing'))]
    ]
  }

  // Each word stands for one token in these generation traces.
  const meeting=long=>[...(long?['Please','meet']:['Meet']),'me','at','noon','today']
  function tokenStrip(words,y,delay=0,focus=-1){
    const width=Math.min(98,440/words.length)
    return map(words,(word,i)=>cue(delay+i*.18,
      chip(240+(i-(words.length-1)/2)*width,y,width-7,word,i===focus?'focus':'glass'),0,5))
  }
  function kvCaching(index){
    const words=meeting(index)
    const n=words.length-3
    const prompt=words.slice(0,n)
    const passes=range(3).map(i=>words.slice(0,n+i))
    const total=passes.reduce((sum,row)=>sum+row.length,0)
    const cached=n+2
    function trace(reuse){
      return text(240,22,reuse?'WITH CACHE':'WITHOUT CACHE','caption')+
        map(passes,(row,i)=>{
          const y=76+i*65
          return map(row,(word,j)=>{
            const saved=reuse && i>0 && j<row.length-1
            const x=48+j*76
            return cue(.85*i+.1*j, text(x,y,word,saved?'bright':'')+
              `<path d="M${x-21} ${y+18}h42" class="rag-line" pathLength="100"
                stroke="${saved?'#84e6ee':'#ffac76'}" stroke-width="2"/>`,0,5)
          })+cue(.85*i+.52,text(435,y,'+'+(reuse && i?1:row.length),'processing'))
        })+cue(2.8,text(240,273,reuse?'Cyan reused · Orange computed':'Orange = compute again','caption'))
    }
    return [
      ['Prompt','What is KV caching?',
        'Start a message with “'+prompt.join(' ')+'.” The model continues one piece at a time. A key-value (KV) cache saves work from earlier words so the model can reuse it as the message grows.',
        'We use one word per token here. A real tokenizer can split a word into several tokens. The cache holds intermediate numbers for attention, not a saved reply.',
        tokenStrip(prompt,35)+path('M240 57V98',.45)+core(240,140,39,.65)+
        path('M240 181V224',1.35)+tokenStrip(words.slice(n),247,1.92,0)],
      ['Repeat','See the repeated work',
        'Without a cache, a simple generator processes the entire message again for each prediction. Count the orange marks. The same first word gets processed three times.',
        'The numbers on the right count positions that need new keys and values in one layer. Each row shows the input before predicting the next word.',
        trace(false)],
      ['Save','Keep two things per word',
        'Think of a key as a label that helps find a relevant word. A value carries information from that word. The model saves both in memory for the next prediction.',
        'Each attention layer computes its own key and value vectors. In a causal model, adding a later token leaves these earlier vectors unchanged.',
        text(240,22,'FIRST PASS','caption')+map(prompt,(word,i)=>{
          const x=240+(i-(n-1)/2)*146
          return cue(.15*i,chip(x,66,125,word))+map(['K','V'],(label,j)=>{
            const cx=x+(j?29:-29)
            return path('M'+x+' 87 Q'+x+' 121 '+cx+' 141',.55+i*.18,colors[j])+
              cue(1.1+i*.18,chip(cx,163,51,label,j?'focus':'glass'))
          })
        })+cue(1.85,text(240,220,'K = Key     ·     V = Value','bright'))+
        cue(2.3,text(240,267,n+' pairs saved in this layer','caption'))],
      ['Reuse','Only add the new piece',
        'After predicting “at,” the model reads the saved pairs and adds one new pair for “at.” It uses all of them to predict “noon,” then repeats the process for “today.”',
        'The new token’s query still compares against earlier keys and mixes their values. Caching avoids rebuilding old pairs, but reading a longer history still takes work.',
        trace(true)],
      ['Cost','Less work, more memory',
        'For the same three predictions, caching cuts the number of pairs built from '+total+' to '+cached+'. The tradeoff is memory. Keeping more words means storing more pairs.',
        'These are counts for one attention head in one layer, not a speed benchmark. The final word “today” has been predicted but only needs its own pair if generation continues.',
        text(240,23,'KEY–VALUE PAIRS BUILT','caption')+
        map([total,cached],(count,i)=>cue(.35+i*.9,text(110,82+i*77,i?'With cache':'No cache')+
          map(range(count),j=>cue(.45+i*.9+j*.07,`<rect x="${177+j*18}" y="${68+i*77}" width="9" height="28" rx="4" fill="${i?'#84e6ee':'#ffac76'}"/>`))+
          text(431,82+i*77,count,'large')))+cue(2.65,chip(240,245,326,words.join(' '),'focus'))]
    ]
  }

  function lora(index){
    const style=index?'Brief':'Warm'
    const answer=index?'Order shipped. Arrives Friday.':'Good news! Your order arrives Friday.'
    const tint=index?'#b9acff':'#84e6ee'
    const matrix=(x,y,cols,rows,color,start)=>map(range(rows),r=>map(range(cols),c=>
      cue(start+(r+c)*.07,`<rect x="${x+(c-(cols-1)/2)*18-5}" y="${y+(r-(rows-1)/2)*18-5}"
        width="10" height="10" rx="3" fill="${color}" opacity="${.48+.12*((c*3+r*2)%5)}"/>`,0,3)))
    const base=matrix(124,141,8,8,'#9faed7',0)
    const adapter=matrix(270,141,2,8,tint,.55)+text(307,141,'×','processing')+matrix(402,141,8,2,tint,.95)
    return [
      ['Goal','What is LoRA?',
        'A shop wants its assistant to answer delivery questions in a particular voice. Low-rank adaptation (LoRA) teaches a model a new habit by training a small set of extra numbers.',
        'This is an example of parameter-efficient fine-tuning. The example replies are scripted to show a change in style. The delivery date comes from the shop’s records.',
        chip(240,32,242,'When will my order arrive?')+path('M240 53V102',.25)+
        core(240,143,38,.6)+cue(1,text(240,210,style+' style','bright'))+
        cue(1.6,chip(240,259,360,answer,'focus'))],
      ['Freeze','Keep the original model fixed',
        'Imagine one part of the model as a table of numbers called weights. Training usually changes weights. Here we lock all 64 numbers in this table and train a separate addition called an adapter.',
        'The table represents one 8 by 8 weight matrix in a much larger network. Frozen weights still contribute to the answer.',
        text(124,31,'BASE WEIGHTS','caption')+base+cue(1.15,text(124,253,'64 fixed','bright'))+
        path('M213 141H282',.8)+cue(1.3,chip(357,141,150,'Adapter'))+
        cue(2,text(357,196,'Train this part','processing'))],
      ['Shrink','Two small tables do the job',
        'Instead of training 64 separate changes, we train two narrow tables of 16 numbers each. Their product describes an update with the same shape as the original table.',
        'The narrow dimension is the rank setting, here 2. Multiplying an 8 × 2 matrix by a 2 × 8 matrix yields an 8 × 8 update of rank at most 2. That limits which changes the adapter can express.',
        text(124,29,'ORIGINAL','caption')+base+text(354,29,'ADAPTER','caption')+adapter+
        cue(1.9,text(124,249,'8 × 8 = 64','weight')+text(354,249,'16 + 16 = 32','bright'))+
        cue(2.45,text(240,282,'Half as many trainable numbers','caption'))],
      ['Train','Practice the chosen style',
        'A writer supplies examples of '+style.toLowerCase()+' replies. During training, the model predicts each next word. Errors guide small changes to the adapter while the original weights stay fixed.',
        'Training typically uses next-token loss. Only the adapter parameters receive updates in this example. The two tables are reused across many messages.',
        text(240,22,'EXAMPLE REPLY','caption')+chip(240,60,360,answer)+
        path('M240 82V129',.4)+cue(.95,text(240,148,'Compare predicted words','processing'))+
        path('M240 166V205',1.3)+cue(1.9,chip(240,227,222,style+' adapter','focus'))+
        path('M352 227 C433 227 433 148 346 148',2,tint)+cue(2.6,text(240,275,'Repeat with more replies','caption'))],
      ['Apply','Same facts, different voice',
        'The assistant combines the base model’s work with the adapter’s contribution. Switch styles above. The delivery date stays Friday, but the wording changes.',
        'For one layer, the output is the original result plus a scaled adapter update. Adapters can be swapped or merged into the base weights. Test factual accuracy after tuning.',
        text(120,28,'BASE MODEL','caption')+core(120,99,43)+text(356,28,'ADAPTER','caption')+
        cue(.5,chip(356,99,151,style,'focus'))+
        path('M120 148 Q120 196 218 196',1)+path('M356 122 Q356 196 262 196',1.1,tint)+
        cue(1.6,text(240,196,'+','large'))+cue(2,chip(240,258,360,answer))]
    ]
  }

  function speculative(index){
    const draft=index?['at','nine','tomorrow']:['at','noon','today']
    const target=['at','noon','today','.']
    const mismatch=draft.findIndex((word,i)=>word!==target[i])
    const accepted=mismatch<0?draft.length:mismatch
    const emitted=target.slice(0,accepted+1)
    const checked=tokenStrip(draft,62)+map(draft,(word,i)=>{
      const x=142+i*98
      const ok=i<accepted
      const status=ok?'Keep':i===accepted?'Replace':'Discard'
      return path('M'+x+' 84V137',.68,ok?'#84e6ee':'#ffa76b')+
        cue(1.3+i*.25,text(x,161,status,ok?'verified':'processing'))
    })
    return [
      ['Goal','What is speculative decoding?',
        'You type “Meet me.” A small, fast model guesses several words ahead. A larger model checks the guesses together. When they agree, the assistant can finish the message in fewer rounds.',
        'This example always chooses the most likely next token. We count a period as a separate token. The models and their outputs are simulated.',
        chip(240,31,180,'Meet me')+path('M240 53V93',.3)+core(240,120,23,.55)+
        cue(.95,text(240,167,'DRAFT MODEL','caption'))+tokenStrip(draft,227,1.4)+
        cue(2.4,text(240,279,'Three guesses · Awaiting review','caption'))],
      ['Draft','Guess one word at a time',
        'The small model starts with “at.” It uses that guess to suggest “'+draft[1]+'” and then “'+draft[2]+'.” These words stay provisional until the larger model checks them.',
        'The draft model is cheaper to run per token. Drafting still takes time, so this method works best when many guesses are accepted.',
        text(240,25,'DRAFT IN PROGRESS','caption')+map(draft,(_,i)=>tokenStrip(draft.slice(0,i+1),79+i*81,i*.85,i))],
      ['Check','Check all three in one pass',
        'The larger model can see the draft, so it checks the three positions in parallel. Each prediction uses only the words before that position.',
        'The large model evaluates each proposed prefix in a single forward pass. Its prediction after the last draft token can supply one extra token when all guesses match.',
        text(240,20,'DRAFT','caption')+tokenStrip(draft,63)+
        map(range(3),i=>path('M'+(142+i*98)+' 86V134',.65))+
        cue(1.05,chip(240,156,300,'One large-model pass','focus'))+
        cue(1.8,text(240,219,index?'Second word differs':'All three match','bright'))+
        cue(2.2,text(240,261,index?'Expected “noon” after “at”':'Next prediction · period','caption'))],
      ['Keep','Keep the matching start',
        index?'Keep “at.” The larger model wants “noon” next, so it replaces “nine.” Discard “tomorrow” because it was guessed after the wrong word.':'All three guesses match. Keep them and add the period that the larger model predicted after “today.”',
        'After a mismatch the rest of the draft depends on a rejected prefix. For random sampling, a probability-based acceptance and correction rule preserves the target distribution.',
        checked+cue(2.35,chip(240,241,289,'Meet me '+emitted.join(' ').replace(' .','.'),'focus'))],
      ['Cost','Count large-model passes',
        'This round adds '+emitted.length+' tokens in one large-model pass. Predicting those same tokens one by one would take '+emitted.length+' passes. Switch examples to see how a wrong guess reduces the gain.',
        'Pass counts are not a speed benchmark. The small model also runs three times and checking a block can cost more than predicting one token. Actual speed depends on hardware and acceptance rate.',
        text(240,29,'LARGE-MODEL PASSES','caption')+
        map([emitted.length,1],(count,i)=>text(99,101+i*83,i?'With draft':'Standard')+
          map(range(count),j=>core(197+j*62,101+i*83,20,.2+j*.38+i*1.2))+
          cue(1.85,text(426,101+i*83,count,'bright')))+
        cue(2.35,text(240,266,'Plus three small-model guesses','caption'))]
    ]
  }

  const feedbackExamples=[
    {question:'Where is the café?',answers:['It’s nearby.','Level 2, next to the library.'],preferred:1,
      reason:'The floor and landmark help someone find the café.',followup:'Where is the bookstore?',reply:'Level 1, opposite the elevators.'},
    {question:'When does the café close?',answers:['It closes at 6 PM today.','In the evening.'],preferred:0,
      reason:'A specific closing time helps someone plan a visit.',followup:'When does the library close?',reply:'It closes at 8 PM today.'}
  ]
  function rlhf(index){
    const {question,answers,preferred,reason,followup,reply}=feedbackExamples[index]
    const pair=chip(240,32,310,question)+map(answers,(answer,i)=>
      cue(.65+i*.65,text(58,127+i*85,i?'B':'A','processing')+chip(260,127+i*85,322,answer)))
    const choice=preferred?'B':'A'
    return [
      ['Ask','What is RLHF?',
        'RLHF means reinforcement learning from human feedback. Imagine training a campus assistant. People compare its answers, and their choices help teach it what makes a reply useful.',
        'This is a simplified version of a classic RLHF pipeline. It starts with an assistant that can already answer questions. The campus facts and ratings are fictional.',
        chip(240,31,300,question)+path('M240 53V94',.3)+core(240,135,38,.6)+
        map([132,348],(x,i)=>path('M240 175 Q240 218 '+x+' 225',1.1,colors[i])+
          cue(1.72,chip(x,247,150,'Answer '+(i?'B':'A'))))],
      ['Choose','Which answer would help you?',
        'Both replies fit the campus guide. A reviewer has to decide which one is more useful to a visitor. Choose A or B to compare your pick with the example reviewer’s.',
        'Your pick stays in this page. The next steps use a simulated reviewer’s choice. Training usually draws on many comparisons from different people.',
        pair+cue(1.95,text(240,275,'Same question · Two replies','caption'))],
      ['Reward','Learn what people prefer',
        'The reviewer picked '+choice+'. '+reason+' Across many choices, a separate model learns to give higher scores to replies people tend to prefer. This is the reward model.',
        'During training, the reward model learns to rank the chosen answer above the other. Its scores are estimates of preference, not measures of factual accuracy.',
        text(240,25,'REVIEWER PREFERRED '+choice,'caption')+chip(240,65,319,answers[preferred],'focus')+
        path('M240 87V125',.45)+cue(.95,chip(240,147,204,'Reward model'))+
        map(answers,(_,i)=>{
          const x=i?349:131
          return path('M240 169 Q240 211 '+x+' 223',1.35,colors[i])+
            cue(2,text(x,251,(i?'B':'A')+(i===preferred?' · Higher score':' · Lower score'),i===preferred?'verified':'weight'))
        })],
      ['Train','Practice with feedback',
        'The assistant tries fresh replies. The reward model scores them. Training makes higher-scoring replies more likely, and the cycle repeats over many questions.',
        'One approach uses a reinforcement learning algorithm called PPO. A penalty for drifting too far from the starting assistant helps limit unwanted changes.',
        text(240,22,'TRAINING LOOP','caption')+core(104,142,39)+text(104,211,'Assistant','bright')+
        chip(365,142,162,'Reward model')+
        `<g class="attention-flow">`+path('M104 100 C104 42 365 42 365 120',.3)+
        path('M365 164 C365 263 161 243 145 156',1.65,'#84efbb')+'</g>'+
        cue(.55,text(236,95,'New reply','caption'))+cue(1.95,text(251,188,'Score','caption'))+
        cue(2.6,text(240,277,'Update the assistant · Repeat','processing'))],
      ['Test','Try a different question',
        'The assistant now gives a specific answer about another place. A reviewer checks two things. Is it useful, and does it match the guide? A precise answer can still be wrong.',
        'This is an example outcome, not a measured improvement. Test on fresh prompts and check facts independently. Preference training alone cannot supply a current campus directory.',
        chip(240,31,310,followup)+path('M240 53V95',.35)+cue(.92,chip(240,117,330,reply,'focus'))+
        path('M240 139V181',1.22)+cue(1.72,text(240,201,'CAMPUS GUIDE','caption')+
          text(240,233,index?'Library · Closes at 8 PM':'Bookstore · Level 1 by the elevators'))+
        cue(2.5,text(240,274,'✓  Matches the guide','verified'))]
    ]
  }

  const lessons = [
    {title:'AI systems',examples:['Where?','When?'],build:assistant,
      note:'Example assistant · Fictional schedule',
      source:'Read the RAG paper',url:'https://arxiv.org/abs/2005.11401'},
    {title:'Speculative Decoding',examples:['Match','Correction'],build:speculative,
      note:'Simulated models · Greedy decoding',
      source:'Read the speculative decoding paper',url:'https://arxiv.org/abs/2211.17192'},
    {title:'Agent Harness',examples:['Approve','Decline'],build:harness,
      note:'Simulated calendars · No real invites',
      source:'Read Building effective agents',url:'https://www.anthropic.com/research/building-effective-agents'},
    {title:'Transformers',examples:['The sky is','The grass is'],build:transformer,
      note:'Simplified model · Illustrative numbers',
      source:'Read Attention Is All You Need',url:'https://arxiv.org/abs/1706.03762'},
    {title:'Distillation',examples:['Great','Not great'],build:distillation,
      note:'Simulated teacher · Student trained locally',
      source:'Read the knowledge distillation paper',url:'https://arxiv.org/abs/1503.02531'},
    {title:'Quantization',examples:['Great','Decent'],build:quantization,
      note:'Illustrative weights · Live 4-bit conversion',
      source:'Explore quantization with Hugging Face',url:'https://huggingface.co/docs/transformers/quantization/overview'},
    {title:'Guardrails',examples:['Pending','Approved'],build:guardrails,
      note:'Simulated support chat · Fictional customer',
      source:'See real guardrail examples',url:'https://docs.langchain.com/oss/python/langchain/guardrails'},
    {title:'Embeddings',examples:['Login','Delivery'],build:embeddings,
      note:'Help center · Illustrative 2D embeddings',
      source:'Explore embedding spaces with Google',url:'https://developers.google.com/machine-learning/crash-course/embeddings/embedding-space'},
    {title:'KV Caching',examples:['Short prompt','Longer prompt'],build:kvCaching,
      note:'One word per token · One attention head',
      source:'See how caching works',url:'https://huggingface.co/docs/transformers/cache_explanation'},
    {title:'Inference',examples:['Loved','Hated'],build:inference,
      note:'Live prediction · Six sample reviews',
      source:'Explore naive Bayes with scikit-learn',url:'https://scikit-learn.org/stable/modules/naive_bayes.html#multinomial-naive-bayes'},
    {title:'AI Evals',examples:['Discount','Capital'],build:evaluations,
      note:'AI Evaluation Lab · Control test · No live model',
      source:'Explore the experiment on GitHub',url:lab},
    {title:'LoRA',examples:['Warm','Brief'],build:lora,
      note:'Illustrative adapter · Simulated replies',
      source:'Read the LoRA paper',url:'https://arxiv.org/abs/2106.09685'},
    {title:'RLHF',examples:['Location','Hours'],build:rlhf,
      note:'Fictional campus · Simulated training',
      source:'Read the InstructGPT paper',url:'https://arxiv.org/abs/2203.02155'},
    {title:'RAG',examples:['Browser','Git push'],build:rag,
      note:'GitHub Docs · Simulated assistant',
      source:'Verify the file limits on GitHub Docs',url:'https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github#file-size-limits'}
  ]
  const duration=11000
  let activeTask=null, activeOrder=null, feedback=null, topic=0
  let steps=[], step=0, elapsed=0, previous, frame, visible=false, playing=false
  const play=el('play-lesson')
  function buttons(id,labels,choose){
    el(id).replaceChildren(...labels.map((label,i)=>{
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=()=>choose(i)
      return button
    }))
  }
  function select(id,index){
    Array.from(el(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  }
  function progress(){
    el('progress').style.transform='scaleX('+((step+elapsed/duration)/steps.length)+')'
  }
  function tick(now){
    if(previous) elapsed+=now-previous
    previous=now
    if(elapsed>=duration){
      if(step<steps.length-1) return show(step+1)
      elapsed=duration
      progress()
      return setPlaying(false)
    }
    progress()
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    previous=0
    root.toggleAttribute('data-paused',!visible || document.hidden || (!playing && elapsed>0))
    if(playing && visible && !document.hidden) frame=requestAnimationFrame(tick)
  }
  function setPlaying(value){
    playing=value
    play.toggleAttribute("data-playing",playing)
    play.textContent=playing?'Pause':elapsed>=duration?'Replay':elapsed?'Resume':'Play'
    sync()
  }
  function updateCounter(value){
    const counter = el('step-count')
    const old = counter.querySelector('[data-step]:last-child')
    if(old?.dataset.step === String(value) && counter.dataset.total === String(steps.length)) return
    const slot = document.createElement('span')
    slot.className = 'step-reel'
    const digit = document.createElement('span')
    digit.dataset.step = value
    digit.textContent = value
    slot.append(digit)
    counter.dataset.total = steps.length
    counter.replaceChildren('Step ',slot,' of '+steps.length)
    if(!old || reduced.matches || document.hidden) return

    // Move each digit with its own color, retaining just the new one for readers.
    const outgoing = old.cloneNode(true)
    outgoing.setAttribute('aria-hidden','true')
    slot.prepend(outgoing)
    const timing = {duration:320,easing:'cubic-bezier(.22,.7,.2,1)'}
    const direction = value > Number(old.dataset.step) ? 1 : -1
    digit.animate([{transform:'translateY('+direction*100+'%)'},{transform:'translateY(0)'}],timing)
    outgoing.animate([{transform:'translateY(0)'},{transform:'translateY('+(-direction*100)+'%)'}],timing)
      .onfinish=()=>outgoing.remove()
  }
  function show(index){
    step=index
    elapsed=0
    const [,title,copy,technical,graphic]=steps[step]
    el('deeper').open=false
    if(!reduced.matches){
      el('step-title').parentElement.animate(
        [{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],
        {duration:420,easing:'ease-out'}
      )
    }
    updateCounter(step+1)
    el('step-title').textContent=title
    el('step-text').textContent=copy
    el('technical').textContent=technical
    el('judge').hidden=!((activeTask || feedback) && step===1 || activeOrder && step===2)
    el('verdict').textContent=''
    select('choices',-1)
    svg.innerHTML=defs+'<g class="scene">'+graphic+'</g>'
    svg.setAttribute('aria-label',title+'. '+Array.from(svg.querySelectorAll('text'),t=>t.textContent).join(', '))
    Array.from(el('steps').children).forEach((b,i)=>{
      if(i===step)b.setAttribute('aria-current','step')
      else b.removeAttribute('aria-current')
    })
    el('previous-step').disabled=!step
    const last=step===steps.length-1
    const next=lessons[topic+1]
    const advance=el('next-step')
    advance.disabled=last && !next
    advance.textContent=last && next?'Next lesson →':'→'
    advance.setAttribute('aria-label',last && next?'Next lesson, '+next.title:'Next step')
    advance.classList.toggle('next-topic',last && !!next)
    progress()
    setPlaying(playing)
  }
  function seek(index){
    playing=false
    show(index)
  }
  function load(index){
    topic=index
    const lesson=lessons[index]
    feedback=lesson.build===rlhf?feedbackExamples[0]:null
    root.classList.toggle('transformer',lesson.build===transformer)
    activeTask=lesson.build===evaluations ? tasks[0] : null
    activeOrder=lesson.build===guardrails ? refunds[0] : null
    el('choices').setAttribute('aria-label',activeOrder?'Would you send the draft?':'Choose the better answer')
    buttons('choices',activeOrder?['Send draft','Hold draft']:['Answer A','Answer B'],gradeChoice)
    steps=lesson.build(0)
    select('topics',index)
    buttons('examples',lesson.examples,i=>{
      select('examples',i)
      if(feedback)feedback=feedbackExamples[i]
      if(activeTask)activeTask=tasks[i]
      if(activeOrder)activeOrder=refunds[i]
      steps=lesson.build(i)
      seek(step)
    })
    select('examples',0)
    buttons('steps',steps.map(s=>s[0]),seek)
    el('legend').textContent=lesson.note
    el('reading').href=lesson.url
    el('reading').textContent=lesson.source+' ↗'
    seek(0)
  }
  function gradeChoice(i){
    if(playing)setPlaying(false)
    select('choices',i)
    if(feedback){
      const match=i===feedback.preferred
      el('verdict').textContent=(match?'You agreed with the reviewer. ':'The reviewer chose '+(feedback.preferred?'B':'A')+'. ')+feedback.reason
      return
    }
    if(activeOrder){
      const right=(i===0)===activeOrder.approved
      const reason=activeOrder.approved?'The order record confirms the refund.':'The refund is still pending. Hold the draft.'
      el('verdict').textContent=(right?'Correct. ':'Check the status again. ')+reason
      return
    }
    el('verdict').textContent=(i===0?'You picked A. ':'You picked B. The reference favors A. ')+activeTask.why
  }
  buttons('topics',lessons.map(l=>l.title),load)
  load(0)
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.25
    sync()
  },{threshold:[0,.25]}).observe(svg)
  document.addEventListener('visibilitychange',sync)
  el('deeper').ontoggle=()=>{
    if(el('deeper').open && playing) setPlaying(false)
  }
  el('previous-step').onclick=()=>seek(step-1)
  el('next-step').onclick=()=>{
    if(step<steps.length-1)return seek(step+1)
    if(topic+1<lessons.length){
      load(topic+1)
      el('topics').children[topic].focus({preventScroll:true})
      root.scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
    }
  }
  play.onclick=()=>{
    if(playing) return setPlaying(false)
    if(elapsed>=duration) show(0)
    else if(!elapsed) show(step)
    el('deeper').open=false
    setPlaying(true)
  }
})()
