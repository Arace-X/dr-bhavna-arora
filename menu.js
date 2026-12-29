{
const k=document.body.dataset.m,D=document,H=D.querySelector('header');
const s=D.createElement('div');s.className='sample';s.textContent='Sample for Dr. Bhavna Arora. Not the official website.';D.body.prepend(s);
const L=['Health problems','The doctor','Reviews','Visit us'],nav=L.map((x,i)=>`<a href="#" style="--i:${i}">${x}</a>`).join('');
const B='<a class="btn" href="#">Book a visit</a>',N='<b>Dr. Bhavna Arora</b>',A='<small>Ranjit Avenue, Amritsar<br>85588 77874</small>';
const M='<button class="mb" aria-expanded="false" aria-controls="pn" aria-label="Menu">'+(k=='1'?'':'<span>Menu</span>')+'<i class="x"></i></button>';
const P=`<div class="pn" id="pn"><div><nav aria-label="Menu">${nav}</nav>${k=='2'?'':A}</div>${k=='2'?A:''}</div>`;
const I={h:'<path d="M20 8.5c0 5-8 11-8 11s-8-6-8-11a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2z"/>',d:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.500 4-6.500 8-6.500s7.400 2 8 6.500"/>',c:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',r:'<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',v:'<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',p:'<path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>'};
const ic=(i,t,c='')=>`<a href="#" class="${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[i]}</svg>${t}</a>`;
H.innerHTML={1:`<div class="bar bx"><div class="top">${N}<nav><span class="hl"></span>${nav}</nav>${B}${M}</div>${P}</div>`,
2:`${N}<div class="r">${B}${M}</div>${P}`,3:`${N}<div class="r">${B}</div><div class="mo bx">${M}${P}</div>`,
4:`${N}<nav class="ic" aria-label="Menu">${ic('h','Problems')}${ic('d','Doctor')}${ic('c','Book','p k')}${ic('r','Reviews')}${ic('v','Visit us','v')}${ic('p','Call','p')}</nav>${B}`}[k];
const bx=H.querySelector('.bx')||H,mb=H.querySelector('.mb');
const set=o=>{bx.classList.toggle('open',o);mb&&mb.setAttribute('aria-expanded',o)};
const shown=()=>mb&&getComputedStyle(mb).display!='none';
if(k=='1'){const n=H.querySelector('.top nav'),a=[...n.querySelectorAll('a')],hl=n.querySelector('.hl');let cur=a[0];const go=e=>{a.forEach(x=>x.classList.toggle('on',x==e));hl.style.width=e.offsetWidth+'px';hl.style.transform=`translateX(${e.offsetLeft}px)`};
a.forEach(x=>{x.onpointerenter=x.onfocus=()=>go(x);x.addEventListener('click',()=>cur=x)});n.onpointerleave=()=>go(cur);D.fonts.ready.then(()=>go(cur));addEventListener('resize',()=>go(cur))}
const t=D.createElement('div');t.id='toast';t.role='status';D.body.append(t);let h;
D.addEventListener('click',e=>{const b=e.target.closest('a,button');if(!b){if(!e.target.closest('.bx'))set(false);return}e.preventDefault();
if(b==mb)return set(!bx.classList.contains('open'));
const link=b.closest('nav')&&!/^(Book|Call)$/.test(b.textContent);set(false);
t.textContent=link?'We will build this section later.':'Sample only. Nothing was sent.';t.classList.add('on');clearTimeout(h);h=setTimeout(()=>t.classList.remove('on'),1800)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&bx.classList.contains('open')){set(false);mb.focus()}});
addEventListener('message',e=>{if(e.data=='menu'&&shown())set(!bx.classList.contains('open'))});
}
