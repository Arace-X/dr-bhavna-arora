{const KINDS = {
    sugar: { min: 40, max: 350, start: 95, unit: "mg/dL", see: ["Red cells flow freely, with a little sugar for energy.", "Extra sugar crowds the blood and slowly harms the vessel walls."], z: [
      [40, 0, "Low", "Low sugar can be serious. Take something sweet now. If you feel confused, faint or no better, get medical help straight away."],
      [70, 1, "Usual range", "This is the usual range for fasting sugar. Keep up your routine checks."],
      [100, 2, "A little high", "This is above the usual fasting range. Book a visit to talk about food, activity and a repeat test."],
      [126, 3, "High", "Readings here can mean diabetes, or that treatment needs a change. Book a visit soon."],
      [250, 4, "Very high", "Speak to a doctor today. With vomiting, fast breathing or drowsiness, go to a hospital."]] },
    bp: { min: 70, max: 220, start: 118, unit: "mmHg", see: ["The vessel is wide and relaxed, so blood flows easily.", "The vessel is narrow, so every heartbeat pushes harder on its walls."], z: [
      [70, 0, "Low", "If you feel dizzy, faint or unwell, get medical help. If you feel fine, mention it at your next visit."],
      [90, 1, "Usual range", "This is the usual range for the upper number. Check it again from time to time."],
      [130, 2, "A little high", "Not an emergency. Check it on a few different days, cut down on salt, and book a visit."],
      [140, 3, "High", "Rest for five minutes and check again. If it stays here, book a visit soon."],
      [180, 4, "Very high", "Rest five minutes and check again. If it is still this high, get medical help today. With chest pain, breathlessness, weakness or blurred vision, call 108."]] },
    fever: { min: 95, max: 106, step: .1, start: 98.6, unit: "°F", see: ["Calm blood flow, with red cells drifting by.", "Germs join the flow and your body turns up the heat."], z: [
      [95, 0, "Low", "Warm up and check again. If you are shivering, confused or very sleepy, get medical help now."],
      [97, 1, "Usual range", "This is the usual range for body temperature."],
      [99.1, 2, "A little high", "Rest, drink water and check again in a few hours. If it rises or lasts, book a visit."],
      [100.4, 3, "Fever", "Book a visit, above all if it lasts more than two days. Don’t start antibiotics on your own."],
      [103, 4, "High fever", "Speak to a doctor today. With a stiff neck, confusion, fits, bleeding or trouble breathing, go to a hospital."]] }
  };
  
const $=s=>document.querySelector(s),T=['#5f93f5','#2fae74','#e8a413','#ee6c3f','#d92f52'],D=2;
let k,name,z0;const c=$('#rd-v'),r=$('#rd-r'),view=vessel3d(c,()=>c.classList.add('on'));{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();view.load()}},{rootMargin:'900px'});o.observe(c)}
new IntersectionObserver(e=>view.play(e[0].isIntersecting)).observe(c);
if(D==2)$('#rd-ring').innerHTML=Array.from({length:73},(_,i)=>`<line x1="200" y1="${i%6?14:8}" x2="200" y2="28" transform="rotate(${-135+i*3.75} 200 200)"/>`).join('');
const read=()=>{const v=+r.value,z=[...k.z].reverse().find(q=>v>=q[0]),p=(v-k.min)/(k.max-k.min);
$('#rd-n').textContent=k.step?v.toFixed(1):v;r.setAttribute('aria-valuetext',v+' '+k.unit+', '+z[2]);r.style.setProperty('--p',p*100+'%');
if(z!=z0){z0=z;document.body.style.setProperty('--z',T[z[1]]);$('#rd-zn').textContent=z[2];$('#rd-zt').textContent=z[3];$('#rd-see').textContent=k.see[z[1]>1?1:0]}
if(D==2)document.querySelectorAll('#rd-ring line').forEach((l,i)=>l.classList.toggle('f',i/72<=p+.001));
const u=k.z[1][0];view.set(name,Math.max(0,Math.min(1,(v-u)/((k.z[4][0]-u)*1.25))))};
const pick=n=>{name=n;k=KINDS[n];z0=0;r.step=k.step||1;r.min=k.min;r.max=k.max;r.value=k.start;$('#rd-u').textContent=k.unit+({sugar:', fasting',bp:', upper number'}[n]||'');
$('#rd-bar').innerHTML=k.z.map((q,i)=>`<i style="flex:${(k.z[i+1]?k.z[i+1][0]:k.max)-q[0]} 1 0;background:${T[q[1]]}"></i>`).join('');
document.querySelectorAll('#read .pk button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==n));read()};
r.oninput=read;document.querySelectorAll('#read .pk button').forEach(b=>b.onclick=()=>pick(b.dataset.k));pick('sugar');
$('#read').addEventListener('click',e=>{if(!e.target.closest('.btn'))e.stopPropagation()});
}
{const r=document.querySelector('#rd-r'),b=document.querySelector('#read'),live=document.querySelector('#read [aria-live]');let id=0,t0=0;
const put=v=>{r.value=v;r.oninput()},stop=()=>{if(!id)return;cancelAnimationFrame(id);id=0;b.classList.remove('demo');live.setAttribute('aria-live','polite')};
const ease=x=>x<.5?2*x*x:1-(2-2*x)**2/2,step=n=>{t0=t0||n;const t=(n-t0)/1000;put(95+165*(t<3?ease(t/3):t<4.2?1:ease(Math.max(0,1-(t-4.2)/2.6))));if(t>6.8){put(95);return stop()}id=requestAnimationFrame(step)};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();setTimeout(()=>{if(b.dataset.used)return;b.classList.add('demo');live.setAttribute('aria-live','off');id=requestAnimationFrame(step)},900)},{threshold:.6}).observe(document.querySelector('.dial'));
const used=()=>{b.dataset.used=1;const on=id;stop();return on};r.addEventListener('pointerdown',used);r.addEventListener('keydown',used);document.querySelectorAll('#read .pk button').forEach(x=>x.addEventListener('click',used,true));
}