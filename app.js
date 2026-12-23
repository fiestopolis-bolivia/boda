const c=window.invitation,$=id=>document.getElementById(id);
const asset=n=>window.EMBEDDED_ASSETS?.[n]||'assets/'+n;
document.querySelectorAll('[data-asset]').forEach(n=>n.src=asset(n.dataset.asset));
const txt=(id,v)=>$(id).textContent=v;
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
txt('first',c.names[0]);txt('second',c.names[1]);txt('signature',c.names.join(' y '));
document.title='Boda de '+c.names.join(' y ');
const date=new Date(c.date);
const fmt=o=>new Intl.DateTimeFormat('es-MX',{timeZone:c.timezone,...o}).format(date);
txt('heroDate',fmt({day:'2-digit',month:'2-digit',year:'numeric'}));txt('quote',c.quote);
$('scene').src=asset(c.hero);txt('song',c.song);
const audio=$('audio');audio.src=asset(c.music);
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
$('play').onclick=async()=>{if(audio.paused){try{await audio.play()}catch{$('play').setAttribute('aria-label','No se pudo reproducir la música')}}else audio.pause()};
audio.onplay=()=>{txt('play','Ⅱ');$('play').setAttribute('aria-label','Pausar música')};
audio.onpause=()=>{txt('play','▶');$('play').setAttribute('aria-label','Reproducir música')};
audio.onloadedmetadata=()=>txt('duration',clock(audio.duration));
audio.ontimeupdate=()=>{txt('elapsed',clock(audio.currentTime));$('seek').value=100*audio.currentTime/audio.duration||0};
$('seek').oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number($('seek').value)/100};
const paths=[
 '<path d="M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13Z"/><circle cx="12" cy="9" r="2.5"/>',
 '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9c-8 0-7-7-3-5 2 1 3 5 3 5Zm0 0c8 0 7-7 3-5-2 1-3 5-3 5Z"/>',
 '<path d="M3 3h18l-9 11L3 3Zm9 11v7m-5 0h10M6 7h12"/>',
 '<path d="M3 20V8m18 12V8M3 16h18v-5H3m2 0V6h14v5M3 18h18"/>',
 '<path d="M3 21h18M6 21V10l6-6 6 6v11M12 1v6m-3-3h6M10 21v-6h4v6"/>'
];
function icon(i){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','icon');s.setAttribute('aria-hidden','true');s.innerHTML=paths[i%paths.length];return s}
txt('month',fmt({month:'long',year:'numeric'}));
const parts=new Intl.DateTimeFormat('en-CA',{timeZone:c.timezone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);
const part=t=>Number(parts.find(p=>p.type===t).value),y=part('year'),m=part('month')-1,day=part('day');
for(const d of ['L','M','X','J','V','S','D'])$('calendar').append(node('span',d));
for(let i=0;i<(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;i++)$('calendar').append(node('span',''));
for(let i=1;i<=new Date(Date.UTC(y,m+1,0)).getUTCDate();i++)$('calendar').append(node('span',i,i===day?'selected':''));
function countdown(){let s=Math.max(0,Math.floor((date-Date.now())/1000));txt('count',Math.floor(s/86400)+' días · '+Math.floor(s/3600)%24+' h · '+Math.floor(s/60)%60+' min · '+s%60+' s')}
countdown();setInterval(countdown,1000);
const icsDate=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Invitacion//ES','BEGIN:VEVENT','UID:boda-'+date.getTime()+'@invitacion','DTSTAMP:'+icsDate(new Date()),'DTSTART:'+icsDate(date),'DTEND:'+icsDate(new Date(date.getTime()+3600000)),'SUMMARY:Boda '+c.names.join(' y '),'LOCATION:'+c.ceremony.name+'\\, '+c.ceremony.address.replaceAll(',','\\,'),'END:VEVENT','END:VCALENDAR'].join('\r\n');
$('saveDate').href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
for(const [label,p] of [['Ceremonia',c.ceremony],['Recepción',c.reception]]){
 const n=node('div',undefined,'place'),a=node('a','Ver ubicación ↗','pill');a.href=p.maps;a.target='_blank';a.rel='noopener';n.append(node('h3',label),node('p',p.time+' · '+p.name),node('p',p.address),a);$('places').append(n)
}
c.schedule.forEach(([time,title],i)=>{const n=node('div',undefined,'event'),t=node('div');t.append(node('small',time),node('b',title));n.append(icon([4,2,1,2,0][i]??0),node('span',undefined,'line'),t);$('schedule').append(n)});
txt('dress',c.dress);for(const color of c.colors){const n=node('span');n.style.background=color;$('swatches').append(n)}
const details=[['Ubicación',0,()=>window.open(c.reception.maps,'_blank','noopener')],['Regalos',1,()=>detail('Tu presencia es nuestro mejor regalo.')],['Bebidas',2,()=>detail('Habrá brindis y bebidas durante la recepción.')],['Hospedaje',3,()=>detail('Te recomendamos buscar alojamiento en el centro de San Miguel de Allende.')]];
function detail(s){$('detailText').hidden=false;txt('detailText',s)}
for(const [label,i,action] of details){const b=node('button');b.type='button';b.append(icon(i),node('span',label));b.onclick=action;$('details').append(b)}
let current=0;
function gallery(){if(!c.photos.length){$('galleryImage').closest('section').hidden=true;return}$('galleryImage').src=asset(c.photos[current]);txt('index',(current+1)+' / '+c.photos.length)}
$('prev').onclick=()=>{current=(current-1+c.photos.length)%c.photos.length;gallery()};
$('next').onclick=()=>{current=(current+1)%c.photos.length;gallery()};gallery();
txt('passes','Hemos reservado '+c.passes+' pases para ti.');
for(let i=1;i<=c.passes;i++)$('passSelect').append(node('option',i));
$('showForm').onclick=()=>$('modal').showModal();$('close').onclick=()=>$('modal').close();
if(c.whatsapp)txt('send','Abrir WhatsApp');else txt('send','Copiar respuesta');
$('response').onsubmit=async e=>{
 e.preventDefault();const f=new FormData(e.target),msg='Hola, soy '+f.get('name')+'. '+f.get('attendance')+'. Pases: '+(f.get('attendance')==='Sí asistiré'?f.get('passes'):0)+'. '+f.get('message');
 if(c.whatsapp){window.open('https://wa.me/'+c.whatsapp+'?text='+encodeURIComponent(msg),'_blank','noopener');txt('status','Envía el mensaje desde WhatsApp.')}
 else{try{await navigator.clipboard.writeText(msg);txt('status','Respuesta copiada.')}catch{txt('status',msg)}}
};
if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.06});
 document.querySelectorAll('main section').forEach(n=>{n.classList.add('reveal');io.observe(n)});
}





/* Dirección cinematográfica */
(function(){
 const main=document.querySelector('main'),hero=document.querySelector('.hero');
 const positions=[
  ['.hero','right',.01,19,'rama-vertical.webp'],
  ['.music','right',.01,15,'rama.webp'],
  ['.dedication','left',.02,20,'rama.webp'],
  ['.places','left',.35,17,'rama-vertical.webp'],
  ['.program','right',.53,15,'rama.webp'],
  ['.rsvp','left',.10,18,'rama-vertical.webp']
 ];
 const foliage=positions.map(([anchor,side,fraction,width,file])=>{
  const group=node('div',undefined,'cine-foliage '+side);group.style.width=width+'%';group.setAttribute('aria-hidden','true');
  const im=node('img');im.src=asset(file);im.alt='';group.append(im);main.append(group);
  return {group,im,anchor,fraction};
 });
 for(const selector of ['.calendar','.program','.rsvp']){
  const seal=node('img',undefined,'wax-seal');seal.src=asset('sello.webp');seal.alt='';seal.setAttribute('aria-hidden','true');main.querySelector(selector)?.append(seal);
 }
 function position(){for(const f of foliage){const a=main.querySelector(f.anchor);if(a)f.group.style.top=(a.offsetTop+a.offsetHeight*f.fraction)+'px'}}
 
 const outfit=node('img',undefined,'dress-photo');outfit.src=asset('vestido.webp');outfit.alt='Muestra de tonos de vestimenta';main.querySelector('.dress')?.append(outfit);
 position();window.addEventListener('load',position);window.addEventListener('resize',position);
 if(!window.gsap||!window.ScrollTrigger||!window.SplitText)return;
 gsap.registerPlugin(ScrollTrigger,SplitText);
 const match=gsap.matchMedia();
 match.add('(prefers-reduced-motion: no-preference)',()=>{
  document.documentElement.classList.add('cine-motion');
  const splits=[],animations=[],triggers=[],beat=60/(Number(c.motion?.bpm)||120);
  const remember=a=>{animations.push(a);return a};
  const trigger=opts=>{const t=ScrollTrigger.create(opts);triggers.push(t);return t};
  foliage.forEach(({group,im},i)=>{
   remember(gsap.to(im,{rotation:i%2?2.8:-2.4,transformOrigin:'50% 100%',duration:1.5+i*.14,ease:'sine.inOut',repeat:-1,yoyo:true,delay:-i*.3}));
   remember(gsap.fromTo(group,{y:12},{y:-12,ease:'none',scrollTrigger:{trigger:group,start:'top bottom',end:'bottom top',scrub:1}}));
  });
  function textTimeline(el){
   if(!el||!el.textContent.trim())return null;
   const split=SplitText.create(el,{type:'lines,words,chars',mask:'lines',autoSplit:false,aria:'auto',charsClass:'cine-char',wordsClass:'cine-word'});
   splits.push(split);
   const tl=gsap.timeline({paused:true}),chars=split.chars,total=beat*2.4;
   chars.forEach((ch,i)=>{
    const x=i/Math.max(1,chars.length-1),w=Math.sin(x*Math.PI*1.8-.6),offset=x*beat*.42;
    tl.fromTo(ch,{yPercent:70,opacity:0,scaleX:.91,scaleY:1.12,skewX:-5*w,transformOrigin:'50% 90%'},{
     keyframes:[
      {yPercent:-7*w,opacity:1,scaleX:1.035,scaleY:.97,skewX:2*w,duration:(total-offset)*.63,ease:'sine.out'},
      {yPercent:0,opacity:1,scaleX:1,scaleY:1,skewX:0,duration:(total-offset)*.37,ease:'back.out(1.25)'}
     ],immediateRender:true
    },offset);
   });
   return remember(tl);
  }
  const intro=[hero.querySelector('.kicker'),$('first'),hero.querySelector('h1 i'),$('second'),$('heroDate')];
  const introTl=remember(gsap.timeline());
  intro.forEach((el,i)=>{const tl=textTimeline(el);if(tl)introTl.add(tl.play(),i*.15)});
  introTl.fromTo('.envelope',{y:25,scale:.95,opacity:0},{y:0,scale:1,opacity:1,duration:1.15,ease:'back.out(1.2)'},.45);
  
  remember(gsap.fromTo('.dress-photo',{rotation:9,scale:.82,y:18,opacity:0},{rotation:5,scale:1,y:0,opacity:1,duration:1,ease:'back.out(1.3)',scrollTrigger:{trigger:'.dress',start:'top 85%',toggleActions:'play none none reset'}}));
  remember(gsap.fromTo('.window',{clipPath:'inset(100% 0 0 0 round 50% 50% 0 0)'},{clipPath:'inset(0% 0 0 0 round 50% 50% 0 0)',duration:1.3,ease:'power3.inOut',delay:.35}));
  document.querySelectorAll('.event .line').forEach(line=>{
   remember(gsap.fromTo(line,{scaleY:0,transformOrigin:'top'},{scaleY:1,ease:'none',scrollTrigger:{trigger:line,start:'top 88%',end:'bottom 55%',scrub:.65}}));
  });
  const sections=[...document.querySelectorAll('main section:not(.hero)')];
  for(const section of sections){
   const tl=remember(gsap.timeline({paused:true}));
   const paper=section.classList.contains('paper')||section.classList.contains('olive');
   if(paper)tl.fromTo(section,{y:32,scale:.975,rotationX:5,opacity:.3,transformPerspective:900},{y:0,scale:1,rotationX:0,opacity:1,duration:.95,ease:'power3.out'},0);
   const text=[...section.querySelectorAll('.kicker,h2,.dedication p,.event b,.event small,.place h3,.place p')];
   if(section.classList.contains('dedication')&&!text.includes(section.querySelector('p')))text.push(section.querySelector('p'));
   text.forEach((el,i)=>{const t=textTimeline(el);if(t)tl.add(t.play(),.1+Math.min(i,8)*.12)});
   const items=[...section.querySelectorAll('#calendar span,#swatches span,.pill,.detail-grid button,.gallery-frame')];
   if(items.length)tl.fromTo(items,{scale:.82,y:10,opacity:0},{scale:1,y:0,opacity:1,duration:.65,stagger:{amount:.45,from:'start'},ease:'back.out(1.2)'},.35);
   trigger({trigger:section,start:'top 88%',onEnter:()=>tl.play(),onEnterBack:()=>tl.play(),onLeaveBack:()=>tl.pause(0)});
  }
  document.querySelectorAll('.event .icon path,.event .icon circle').forEach(shape=>{
   if(!shape.getTotalLength)return;
   const length=shape.getTotalLength();gsap.set(shape,{strokeDasharray:length,strokeDashoffset:length});
   remember(gsap.to(shape,{strokeDashoffset:0,duration:.8,ease:'power2.out',scrollTrigger:{trigger:shape,start:'top 88%',toggleActions:'play none none reset'}}));
  });
  document.querySelectorAll('.wax-seal').forEach(seal=>{
   remember(gsap.fromTo(seal,{scale:.4,rotation:-25,opacity:0},{scale:1,rotation:0,opacity:1,duration:.8,ease:'back.out(1.7)',scrollTrigger:{trigger:seal,start:'top 90%',toggleActions:'play none none reset'}}));
  });
  remember(gsap.to('.window img',{yPercent:7,scale:1.09,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:1}}));
  const open=document.createElement('button');open.type='button';open.className='motion-open';open.textContent='Abrir invitación ↓';hero.querySelector('.down').before(open);

  const envelope=$('envelope');
  envelope.classList.add('env-closed');
  const stage=node('div',undefined,'env-stage');
  stage.innerHTML='<div class="env-model"><div class="env-back"></div><div class="env-card"><div class="env-card-photo"></div><div class="env-card-title"></div></div><div class="env-pocket"></div><div class="env-flap"><div class="env-flap-face"></div><div class="env-flap-reverse"></div></div><button class="env-wax" type="button" aria-label="Abrir el sobre"><img alt=""></button></div>';
  const card=stage.querySelector('.env-card'),seal=stage.querySelector('.env-wax');
  stage.querySelector('.env-card-photo').style.backgroundImage='url("'+asset(c.hero)+'")';
  stage.querySelector('.env-card-title').textContent=c.names.join(' & ');
  seal.querySelector('img').src=asset('sello.webp');
  envelope.append(stage);
  let opening=false;
  open.textContent='Abrir sobre ↓';
  function unfold(){
   if(opening)return;opening=true;open.disabled=true;seal.disabled=true;
   audio.play().catch(()=>{});
   const height=envelope.clientWidth*1277/1232;
   const t=remember(gsap.timeline({onComplete:()=>{
    envelope.classList.remove('env-closed','env-revealing');stage.remove();
    gsap.set(envelope,{clearProps:'height'});open.textContent='Invitación abierta';
    $('musica').scrollIntoView({behavior:'smooth'});
   }}));
   t.to(seal,{scale:1.15,filter:'brightness(1.25)',duration:.25,ease:'sine.out'},0)
    .to(seal,{y:-18,scale:.65,opacity:0,duration:.4,ease:'power2.in'},.23)
    .to(stage.querySelector('.env-flap'),{rotationX:178,duration:.85,ease:'power2.inOut'},.38)
    .set(stage.querySelector('.env-flap'),{zIndex:1},1.12)
    .fromTo(card,{yPercent:32,opacity:0,scale:.97},{yPercent:-35,opacity:1,scale:1,duration:1,ease:'power3.out'},.85)
    .to(stage.querySelector('.env-pocket'),{yPercent:15,opacity:0,duration:.65,ease:'power2.inOut'},1.55)
    .to(envelope,{height,duration:.8,ease:'power2.inOut'},1.65)
    .call(()=>envelope.classList.add('env-revealing'),[],1.85)
    .to(stage,{opacity:0,duration:.65,ease:'sine.inOut'},1.9);
  }
  open.onclick=unfold;seal.onclick=unfold;
  const gallery=()=>remember(gsap.fromTo('#galleryImage',{clipPath:'inset(0 100% 0 0)',scale:1.05},{clipPath:'inset(0 0% 0 0)',scale:1,duration:.85,ease:'power3.inOut'}));
  $('prev').addEventListener('click',gallery);$('next').addEventListener('click',gallery);
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());
  return ()=>{
   $('prev').removeEventListener('click',gallery);$('next').removeEventListener('click',gallery);open.remove();
   triggers.forEach(t=>t.kill());animations.forEach(a=>a.kill());splits.forEach(sp=>sp.revert());document.documentElement.classList.remove('cine-motion');
  };
 });
})();
