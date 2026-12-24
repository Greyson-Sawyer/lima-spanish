const $=s=>document.querySelector(s),main=$('main'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icons={
Home:'M3 10 12 3l9 7v10h-6v-7H9v7H3Z',
Library:'M4 4v16m4-16v16m4-14v14m3-16 5 15',
Stats:'M4 20V11h3v9zm7 0V4h3v16zm7 0v-6h3v6z',
Settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
arrow:'M4 12h16m-7-7 7 7-7 7',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
Flashcards:'M8 5 4 6Q2 6 3 9l3 12 4-1M9 4l11-1 1 15-11 1Z M13 9h4m-4 4h2',
Quiz:'M5 2h14q2 0 2 3v11q0 2-2 2h-7l-6 4v-4H5q-2 0-2-2V5q0-3 2-3M8 10l3 3 5-6',
'Type it':'M4 20l1-5L17 3q2-2 4 0t0 4L9 19zM14 6l4 4M14 20h7',
Matching:'M3 3h7v7H3zm12 0 6 6m0-6-6 6M3 15h7v7H3zm12 0h7v7h-7z',
Verbs:'M3 4h12v12H3zM7 8l2 5 2-5m7 1h3v12H9v-2',
Review:'M3 11a9 9 0 1 1 2 7M3 5v7h7M12 8v5l3 1',
close:'M5 5l14 14M5 19 19 5'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
const fire='<svg viewBox="0 0 24 24" aria-hidden="true" style="stroke:none"><path fill="#ff763d" d="M10 1Q19 5 17 12L20 8Q27 23 12 23Q-2 22 6 8L8 12Q12 8 10 1"/><path fill="#ffd55b" d="M12 12Q21 21 12 22Q5 21 12 12"/></svg>'
const btn=(title,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+title+'</button>'
const names=['Flashcards','Quiz','Type it','Matching','Verbs','Review','Daily practice'],desc=['Flip & recall','Pick the answer','Write in Spanish','Pair the words','Conjugate verbs','Revisit tricky words']
const pron=['yo','tú','él / ella / usted','nosotros','vosotros','ellos / ellas / ustedes'],tense=['Present','Imperfect','Future']
let state=JSON.parse(localStorage.lima||'null')||{days:{},cards:{},custom:[],goal:20,xp:0,spain:false}
function save(){try{localStorage.lima=JSON.stringify(state)}catch{alert('Storage unavailable. Export your progress before closing.')}}
function date(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function streak(){let i=state.days[date()]?0:1,n=0;while(state.days[date(-i++)])n++;return n}
const today=()=>state.days[date()]||0
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const pick=a=>shuffle(a)[0]
const base=groups.map(([name,...list],i)=>({name,items:list.map((s,j)=>{let [es,en]=s.split('=');return {es,en,id:i+'-'+j,verb:i>=18}})}))
const decks=()=>base.concat(state.custom),all=()=>decks().flatMap(d=>d.items),verbs=all().filter(w=>w.verb)
const info=w=>state.cards[w.id],due=w=>info(w)?.due<=Date.now(),weak=w=>due(w)||info(w)?.weak,master=w=>info(w)?.run>=3
function page(active,body){
 $('header').innerHTML='<div class="top">'+btn('<img src="lime.svg" alt="">Lima','home()','logo')+'<nav>'+['Home','Library','Stats'].map((n,i)=>btn(icon(n)+n,['home()','library()','stats()'][i],active===n?'active':'')).join('')+'</nav><aside>'+btn(fire+streak(),'stats()','fire')+btn(icon('Settings')+'<span class="sr">Settings</span>','settings()')+'</aside></div>'
 main.innerHTML=body;scrollTo(0,0)
}
function bar(x,y){return '<progress value="'+Math.min(x,y)+'" max="'+y+'"></progress>'}
function home(){
 let n=all().filter(weak).length
 page('Home','<div class="line"><h1>¡Hola!</h1><button onclick="settings()" class="goal"><span>Daily goal <b>'+today()+' / '+state.goal+'</b></span>'+bar(today(),state.goal)+'</button></div><section class="hero"><div class="eyebrow">✦ &nbsp; '+(today()>=state.goal?'Goal reached':'Your daily mix')+'</div><h2>Daily practice</h2><p>Vocabulary, verbs & review</p>'+btn((today()>=state.goal?'Practice again':'Start practice')+icon('arrow'),'start(6)','primary')+'</section><div class="line"><h3>Practice modes</h3>'+btn('Library '+icon('arrow'),'library()','link')+'</div><div class="grid">'+desc.map((d,i)=>btn('<span class="tile t'+i+'">'+icon(names[i])+'</span><span>'+names[i]+'<small>'+(i===5&&n?n+' to review':d)+'</small><i>›</i>','setup('+i+')','card')).join('')+'</div>')
}
function select(id,labels){return '<select id="'+id+'">'+labels.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select>'}
function panel(title,body){page('','<section class="panel"><div class="line"><h2>'+title+'</h2>'+btn(icon('close')+'<span class="sr">Close</span>','home()')+'</div>'+body+'</section>')}
let deck=-1,t=0,p=-1,v=-1
function setup(m,d=-1){
 deck=d;t=0;p=v=-1
 if(m===5&&all().some(weak))return start(m)
 panel(names[m],m===5?'<p>All caught up! Missed words and scheduled reviews will appear here.</p>'+btn('Practice now','start(6)','primary'):
 (m===4?'<label>Tense'+select('tense',tense)+'</label><label>Pronoun'+select('pron',['All pronouns',...pron])+'</label><label>Verb'+select('verb',['All verbs',...verbs.map(w=>w.es)])+'</label>':'<label>Deck'+select('deck',['All vocabulary',...decks().map(d=>d.name)])+'</label>')+'<p>'+(m===3?'Match up to six pairs as fast as you can.':m===0?'Reveal each card and rate your recall.':m===2?'Include the article for nouns. Accents count. Use the keys below the answer box.':'Choose the correct answer.')+'</p>'+btn('Start '+icon('arrow'),'begin('+m+')','primary'))
 if(m===4&&!state.spain)$('#pron').options[5].remove()
 if($('#deck'))$('#deck').value=d+1
}
function begin(m){if(m===4){t=+$('#tense').value;p=$('#pron').value-1;v=$('#verb').value-1}else deck=$('#deck').value-1;start(m)}
let queue,total,done,correct,miss,gain,mode,current,locked,started
function verbQ(w,i,time=t){let a=forms(w.es,time);return {w,time,i,m:4,answer:a[i],prompt:pron[i]+' _____',choices:shuffle([a[i],...shuffle([...new Set(a)].filter(s=>s!==a[i])).slice(0,3)])}}
function start(m){
 mode=m;done=correct=gain=0;miss=new Map();started=Date.now()
 let pool=shuffle(m>=5||deck<0?all():decks()[deck].items)
 if(m===3)return matching(pool.filter((w,i)=>pool.findIndex(a=>a.es===w.es)===i).slice(0,6))
 const people=pron.map((_,i)=>i).filter(i=>state.spain||i!==4)
 if(m===4)queue=shuffle((v<0?verbs:[verbs[v]]).flatMap(w=>(p<0?people:[p]).map(i=>verbQ(w,i)))).slice(0,10)
 else if(m===6){
 t=0
 let n=Math.min(20,Math.max(1,state.goal-today()||state.goal))
 if(today()>=state.goal)n=10
 let review=pool.filter(weak),fresh=pool.filter(w=>!weak(w)).sort((a,b)=>!!info(b)-!!info(a))
 queue=Array.from({length:n},(_,i)=>i%5===3?verbQ(pick(verbs),pick(people)):{w:(i%3===0&&review.pop())||fresh.pop()||review.pop(),m:i%4===2?2:1})
 }else queue=pool.filter(w=>m!==5||weak(w)).slice(0,m===5?20:10).map(w=>({w,m:m===5?1:m}))
 queue=queue.map(q=>{let a=info(q.w)?.verbReview;return (m===5||m===6)&&q.m!==4&&weak(q.w)&&Array.isArray(a)&&pron[a[0]]&&tense[a[1]]&&Number.isInteger(a[0])&&Number.isInteger(a[1])&&(a[0]!==4||state.spain)&&q.w.verb?verbQ(q.w,...a):q})
 total=queue.length;next()
}
function record(w,r){
 let old=info(w),run=r>=2?(old?.run||0)+1:0
 state.cards[w.id]={run,weak:r<2,due:Date.now()+86400000*Math.min(90,[0,1,3,7][r]*2**Math.max(0,run-1))}
 if(r){gain+=10;state.xp+=10;correct++}
 state.days[date()]=today()+1;done++;save()
}
function frame(html){
 page('','<section class="play"><div class="line">'+btn(icon('close')+'<span class="sr">Exit</span>','home()')+'<b>'+names[mode]+'</b><b>'+done+' / '+total+'</b></div>'+bar(done,total)+html+'</section>')
}
function next(){
 if(!queue.length)return finish()
 locked=false;current=queue.shift()
 let {w,m,prompt,choices}=current
 current.answer??=m===2?w.es:w.en
 if(m===1){
 let options=shuffle([...new Set(all().map(a=>a.en))].filter(s=>s!==w.en))
 choices=shuffle([w.en,...options.slice(0,3)]);current.choices=choices
 }
 frame('<article><div class="eyebrow">'+(m===4?tense[current.time]+' · '+w.es+' · '+w.en:m===2?'Write in Spanish':m===0?'What does this mean?':'Choose the meaning')+'</div><h2>'+esc(prompt||(m===2?w.en:w.es))+'</h2><div id="answer"></div></article><div id="actions">'+(m===0?btn('Reveal answer','reveal()','primary'):m===2?'<form onsubmit="answerTyped();return false"><input required id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer">'+[...'áéíóúüñ¿'].map(c=>btn(c,"insertLetter('"+c+"')",'letter').replace('<button','<button type="button"')).join('')+btn('Check answer','','primary')+'</form>':'<div class="choices">'+choices.map((s,i)=>btn(esc(s),'choose('+i+')')).join('')+'</div>')+'</div><div id="feedback" aria-live="polite"></div>')
 if(m===2)$('#typed').focus()
}
function insertLetter(c){let a=$('#typed');a.setRangeText(c,a.selectionStart,a.selectionEnd,'end');a.focus()}
function reveal(){$('#answer').textContent=current.answer;$('#actions').innerHTML='<div class="choices">'+['Forgot','Hard','Good','Easy'].map((s,i)=>btn(s,'grade('+i+')')).join('')+'</div>'}
function choose(i){if(locked)return;document.querySelectorAll('.choices button').forEach((b,j)=>{b.disabled=true;b.className=current.choices[j]===current.answer?'good':i===j?'bad':''});grade(current.choices[i]===current.answer?2:0)}
function norm(s){return s.toLowerCase().trim().replace(/[¿?¡!.,]/g,'').replace(/\s+/g,' ')}
function answerTyped(){let a=$('#typed');if(!a.value.trim())return;a.disabled=true;$('#actions').querySelectorAll('button').forEach(b=>b.disabled=true);grade(norm(a.value)===norm(current.answer)?2:0)}
function grade(r){
 if(locked)return;locked=true
 let {w,answer,prompt}=current
 record(w,r)
 if(current.m===4){info(w).verbReview=[current.i,current.time];save()}
 $('.play progress').value=done
 if(!r){
 miss.set(w.id+prompt,[prompt?w.es+' · '+prompt:w.es,prompt?answer:w.en])
 if(!current.repeat){queue.splice(3,0,{...current,repeat:true});total++}
 }
 $('.play progress').max=total;$('.play b:last-child').textContent=done+' / '+total
 if(current.m===0)return next()
 $('#feedback').innerHTML='<p class="'+(r?'good':'bad')+'">'+(r?'¡Muy bien! +10 XP':'Try again later')+' · '+esc(answer)+'</p>'+btn('Continue '+icon('arrow'),'next()','primary')
 $('#feedback button').focus({preventScroll:true})
}
function finish(){
 panel('Session complete','<h3>'+correct+' / '+done+' correct &nbsp; · &nbsp; +'+gain+' XP</h3><p>'+(mode===3?Math.round((Date.now()-started)/1000)+' seconds · '+miss.size+' missed words':today()+' practiced today')+'</p>'+btn('Done','home()','primary')+(miss.size?'<h3>Review these</h3>'+[...miss.values()].map(([x,y])=>row(x,y)).join(''):''))
}
let pairs,left,right,timer
function matching(list){
 pairs=list;total=list.length;left=right=null;locked=false
 frame('<h3>Match the pairs · <span id="clock">0</span>s</h3><div class="choices">'+['es','en'].map((k,j)=>'<div>'+shuffle(list).map(w=>btn(esc(w[k]),'pair(this,'+j+','+list.indexOf(w)+')')).join('')+'</div>').join('')+'</div>')
 clearInterval(timer);timer=setInterval(()=>{if(!$('#clock'))return clearInterval(timer);$('#clock').textContent=Math.floor((Date.now()-started)/1000)},300)
}
function pair(el,side,i){
 if(locked)return
 ;(side?right:left)?.el.classList.remove('active')
 el.className='active'
 if(side)right={el,i};else left={el,i}
 if(!left||!right)return
 let w=pairs[left.i],ok=w.en===pairs[right.i].en
 for(let x of [left,right])x.el.className=ok?'good':'bad'
 locked=true
 if(!ok){miss.set(w.id,[w.es,w.en]);state.cards[w.id]={due:0,weak:true,run:0};save()}
 else{record(w,miss.has(w.id)?1:2);$('.play progress').value=done;$('.play b:last-child').textContent=done+' / '+total}
 let root=$('.play')
 setTimeout(()=>{if(root!==$('.play'))return;for(let x of [left,right]){x.el.disabled=ok;x.el.className=ok?'matched':''}left=right=null;locked=false;if(done===total){correct-=miss.size;finish()}},450)
}
function row(x,y){return '<div class="line row"><b>'+esc(x)+'</b><span>'+esc(y)+'</span></div>'}
function library(){
 page('Library','<div class="line"><h1>Library</h1>'+btn('+ New deck','edit()','primary')+'</div><input type="search" placeholder="Search Spanish or English" oninput="searchWords(this.value)"><div id="results"></div>')
 searchWords('')
}
function searchWords(q){$('#results').innerHTML=q.trim()?all().filter(w=>norm(w.es+' '+w.en).includes(norm(q))).map(w=>row(w.es,w.en)).join('')||'<p>No words found.</p>':'<div class="grid">'+decks().map((d,i)=>btn('<span>'+esc(d.name)+'<small>'+d.items.filter(master).length+' / '+d.items.length+' mastered</small></span><i>›</i>','showDeck('+i+')','card')).reverse().join('')+'</div>'}
function showDeck(i){
 let d=decks()[i]
 panel(esc(d.name),'<div class="choices">'+[0,1,2,3].map(m=>btn(names[m],'setup('+m+','+i+')')).join('')+'</div>'+(i>=base.length?btn('Add words','edit('+i+')')+btn('Export deck','download('+i+')'):'')+d.items.map(w=>row(w.es,w.en)).join(''))
}
function edit(i=-1){
 panel(i<0?'New deck':'Add words','<form onsubmit="createDeck('+i+');return false">'+(i<0?'<input required maxlength="60" placeholder="Deck name" id="name">':'')+'<p>One pair per line, separated by =</p><textarea required rows="8" id="list" placeholder="el gato = cat&#10;la luna = moon"></textarea>'+btn('Save deck','','primary')+'</form>')
}
function makeDeck(name,items){return {name,items:items.map(({es,en})=>({es,en,id:crypto.randomUUID()}))}}
function createDeck(i){
 let name=i<0?$('#name').value.trim():decks()[i].name
 let items=$('#list').value.trim().split('\n').filter(s=>s.trim()).map(s=>{let [es,en]=s.split('=').map(a=>a.trim());return {es,en}})
 if(!name||!items.length||items.some(w=>!w.es||!w.en))return alert('Enter a name and complete each pair.')
 let d=makeDeck(name,items)
 if(i<0){state.custom.push(d);i=decks().length-1}else decks()[i].items.push(...d.items)
 save();showDeck(i)
}
function stats(){
 let a=all(),n=a.filter(master).length
 panel('Stats','<h3>Level '+(1+Math.floor(state.xp/500))+' · '+state.xp+' XP</h3>'+bar(state.xp%500,500)+row('Day streak',streak())+row('Today',today()+' / '+state.goal)+row('Words practiced',a.filter(info).length)+row('Ready to review',a.filter(weak).length)+row('Mastered',n+' / '+a.length)+bar(n,a.length)+'<p>Master a word with three successful recalls in a row. Hard cards stay in Review.</p>'+btn('Review words','setup(5)','primary'))
 $('nav button.active')?.classList.remove('active');$('nav button:last-child').className='active'
}
function settings(){
 panel('Settings','<label>Daily goal'+select('goal',[5,10,15,20,30,40].map(n=>n+' answers'))+'</label><label>Spanish'+select('region',['Latin America','Spain · include vosotros'])+'</label>'+btn('Save settings','saveSettings()','primary')+'<h3>Progress & decks</h3><p>Saved only in this browser. Export a backup before switching devices. Import a shared deck to add it to your library.</p>'+btn('Export backup','download()','outline')+'<label>Import deck or backup<input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></label>')
 $('#goal').value=[5,10,15,20,30,40].indexOf(state.goal);$('#region').value=+state.spain
}
function saveSettings(){state.goal=[5,10,15,20,30,40][$('#goal').value];state.spain=!!+$('#region').value;save();home()}
function download(i){
 let a=document.createElement('a');a.download=i==null?'lima-backup.json':'lima-deck.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(i==null?state:decks()[i])],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function restore(f){
 if(!f)return
 try{
 let obj=JSON.parse(await f.text()),str=x=>typeof x==='string'&&x.trim(),valid=d=>str(d.name)&&Array.isArray(d.items)&&d.items.length&&d.items.every(w=>str(w.es)&&str(w.en)&&str(w.id)),num=x=>Number.isSafeInteger(x)&&x>=0
 if(valid(obj)){state.custom.push(makeDeck(obj.name,obj.items))}
 else if(Array.isArray(obj.custom)&&obj.custom.every(valid)&&[5,10,15,20,30,40].includes(obj.goal)&&num(obj.xp)&&typeof obj.spain==='boolean'&&obj.days&&typeof obj.days==='object'&&Object.values(obj.days).every(num)&&obj.cards&&typeof obj.cards==='object'&&Object.values(obj.cards).every(x=>num(x.run)&&num(x.due))){
 if(!confirm('Replace your current progress and decks with this backup?'))return
 state=obj
 }else throw Error()
 save();library()
 }catch{alert('Choose a valid Lima backup or deck file.')}
}
home()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
