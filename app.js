const $=s=>document.querySelector(s), KEY='goaltogether-v1', ME='ฉัน';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.toISOString().slice(0,10);
const thDate=s=>new Date(s).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});
const ago=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?'เมื่อสักครู่':m<60?m+' นาทีที่แล้ว':m<1440?Math.floor(m/60)+' ชม. ที่แล้ว':Math.floor(m/1440)+' วันที่แล้ว'};

function seed(){
  const log={};for(let i=0;i<12;i++){log[iso(new Date(Date.now()-i*864e5))]=1+i%3}
  const h=3600e3;
  return{
    goals:[{id:1,title:'อ่านหนังสือสอบ 📘',due:'2026-12-31',target:10,done:7,unit:'ชั่วโมง'},
           {id:2,title:'ออกกำลังกาย 3 วัน/สัปดาห์ 💪',due:'2027-01-31',target:12,done:5,unit:'ครั้ง'}],
    groups:[
      {id:1,name:'เพื่อนสายอ่าน',icon:'☕',members:5,joined:true,hw:[]},
      {id:2,name:'ทีมพิชิตการบ้าน',icon:'🎓',members:4,joined:true,hw:[{id:1,title:'การบ้านคณิตศาสตร์',desc:'ทำแบบฝึกหัดหน้า 45-48 ภายในศุกร์นี้!',due:'2026-12-12',done:[]}]},
      {id:3,name:'ทีมฟิตหุ่น',icon:'🏋️',members:6,joined:false,hw:[]},
      {id:4,name:'ปลูกต้นไม้กัน',icon:'🌱',members:3,joined:false,hw:[]}],
    notifs:[{ic:'🎓',t:'ในกลุ่ม ทีมพิชิตการบ้าน เพื่อนบันทึกความคืบหน้า “ทำการบ้านคณิตศาสตร์ 80%”',at:Date.now()-h,new:1},
            {ic:'❤️',t:'คุณได้รับกำลังใจจาก นัท “สู้ๆ นะ! ✨”',at:Date.now()-2*h,new:1},
            {ic:'🏆',t:'คุณทำเป้าหมายสำเร็จ! “ออกกำลังกาย 3 วันติด”',at:Date.now()-24*h,new:0}],
    log,sel:2};
}
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}S=S||seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}render()};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)};
const notify=(ic,t)=>S.notifs.unshift({ic,t,at:Date.now(),new:1});
const pct=g=>Math.min(100,Math.round(g.done/g.target*100));
const q=()=>$('#search').value.trim().toLowerCase();

function streak(){let n=0,d=new Date();if(!S.log[iso(d)])d=new Date(Date.now()-864e5);
  while(S.log[iso(d)]){n++;d=new Date(d-864e5)}return n}

function render(){
  const k=q();
  const goals=S.goals.filter(g=>g.title.toLowerCase().includes(k));
  $('#goalList').innerHTML=goals.length?goals.map(g=>`<div class="goal">
    <div class="ring" style="--v:${pct(g)}"><b>${pct(g)}%</b></div>
    <div class="g-body"><h4>${esc(g.title)}</h4><small>📅 สิ้นสุด: ${thDate(g.due)}</small>
      <div class="bar"><i style="width:${pct(g)}%"></i></div><small>${g.done} / ${g.target} ${esc(g.unit)}</small></div>
    <div class="g-act"><button class="btn sm" data-a="prog" data-id="${g.id}">＋ บันทึก</button>
      <button class="ghost" data-a="share" data-id="${g.id}">แชร์</button>
      <button class="ghost" data-a="delg" data-id="${g.id}">ลบ</button></div></div>`).join('')
    :'<p class="empty">ยังไม่มีเป้าหมาย กด “ตั้งเป้าหมายใหม่” เพื่อเริ่มต้น</p>';

  const groups=S.groups.filter(g=>g.name.toLowerCase().includes(k));
  $('#groupList').innerHTML=groups.map(g=>`<div class="gc ${g.id===S.sel?'sel':''}" data-a="sel" data-id="${g.id}">
    ${g.id===2?'<span class="tag">แนะนำ</span>':''}<div class="ic">${g.icon}</div><h4>${esc(g.name)}</h4>
    <small>สมาชิก ${g.members} คน</small>
    <button class="ghost" data-a="join" data-id="${g.id}">${g.joined?'เข้ากลุ่มแล้ว ✓':'เข้ากลุ่ม'}</button></div>`).join('')||'<p class="empty">ไม่พบกลุ่ม</p>';

  const wk=['จันทร์','อังคาร','พุธ','พฤหัส','ศุกร์','เสาร์','อาทิตย์'],now=new Date(),dow=(now.getDay()+6)%7;
  $('#bars').innerHTML=wk.map((w,i)=>{const d=new Date(now.getTime()+(i-dow)*864e5),v=S.log[iso(d)]||0;
    return`<div class="${i===dow?'today':''}"><i style="height:${Math.min(100,v*30)}%" title="${v} ครั้ง"></i>${w}</div>`}).join('');
  $('#streak').textContent=streak()+' วัน';

  const un=S.notifs.filter(n=>n.new).length;
  $('#badge').textContent=un||'';$('#dot').style.display=un?'block':'none';
  $('#notifList').innerHTML=S.notifs.slice(0,6).map(n=>`<div class="n ${n.new?'new':''}"><div class="ni">${n.ic}</div><div>${esc(n.t)}<br><small>${ago(n.at)}</small></div></div>`).join('');

  const g=S.groups.find(x=>x.id===S.sel);
  $('#hwBox').innerHTML=g?`<div class="hwgrp"><span>${g.icon} ${esc(g.name)}</span><span class="pill">${g.members} คน</span></div>`+
   (g.hw.map(h=>{const dn=h.done.includes(ME),p=Math.round(h.done.length/g.members*100);
     return`<div class="hw"><h4>${esc(h.title)}</h4>${esc(h.desc)}<br><small>📅 ครบกำหนด: ${thDate(h.due)}</small>
      <div class="row"><span>${h.done.length} / ${g.members} คน</span><div class="bar"><i style="width:${p}%"></i></div></div>
      <div class="act"><button class="btn sm" data-a="hwdone" data-id="${h.id}">${dn?'ยกเลิกเสร็จ':'ทำเสร็จแล้ว ✓'}</button>
      <button class="ghost" data-a="cheer" data-id="${h.id}">❤ ให้กำลังใจ</button></div></div>`}).join('')||'<p class="empty">ยังไม่มีการบ้านในกลุ่มนี้</p>')+
   (g.joined?'<button class="ghost" style="width:100%" data-a="newhw">＋ ลงการบ้านให้กลุ่ม</button>':'<p class="empty">เข้ากลุ่มก่อนเพื่อดูและลงการบ้าน</p>')
   :'<p class="empty">เลือกกลุ่มเพื่อดูการบ้าน</p>';
}

function dialog(title,fields,onOk){
  const f=$('#dlgForm');
  f.innerHTML=`<h3>${title}</h3>`+fields.map(x=>`<label>${x.l}${x.area?`<textarea name="${x.n}" rows="3"></textarea>`:`<input name="${x.n}" type="${x.t||'text'}" value="${x.v||''}" ${x.min?`min="${x.min}"`:''} required>`}</label>`).join('')+
   '<div class="dact"><button type="button" class="ghost" id="no">ยกเลิก</button><button class="btn sm">บันทึก</button></div>';
  $('#dlg').showModal();$('#no').onclick=()=>$('#dlg').close();
  f.onsubmit=e=>{e.preventDefault();onOk(Object.fromEntries(new FormData(f)));$('#dlg').close()};
}
const nextWeek=()=>iso(new Date(Date.now()+7*864e5));

document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');if(!el)return;
  const id=+el.dataset.id,a=el.dataset.a,g=S.goals.find(x=>x.id===id),grp=S.groups.find(x=>x.id===S.sel);
  if(a==='prog')dialog('บันทึกความคืบหน้า',[{l:`เพิ่มจำนวน ${g.unit}`,n:'n',t:'number',v:1,min:1}],d=>{
    g.done=Math.min(g.target,g.done+(+d.n||1));const k=iso(new Date());S.log[k]=(S.log[k]||0)+1;
    if(g.done>=g.target){notify('🏆',`คุณทำเป้าหมายสำเร็จ! “${g.title}”`);toast('🎉 สำเร็จแล้ว!')}else toast('บันทึกแล้ว ✓');save()});
  if(a==='share')dialog('แชร์เป้าหมายกับเพื่อน',[{l:'ชื่อเพื่อน/กลุ่ม',n:'w',v:grp?grp.name:''}],d=>{notify('📤',`คุณแชร์ “${g.title}” ให้ ${d.w}`);toast('แชร์แล้ว');save()});
  if(a==='delg'&&confirm('ลบเป้าหมายนี้?')){S.goals=S.goals.filter(x=>x.id!==id);save()}
  if(a==='sel'&&!e.target.closest('button')){S.sel=id;save()}
  if(a==='join'){const x=S.groups.find(x=>x.id===id);x.joined=!x.joined;x.members+=x.joined?1:-1;S.sel=id;if(x.joined)notify('👋',`คุณเข้าร่วมกลุ่ม ${x.name}`);save()}
  if(a==='newhw')dialog('ลงการบ้านให้กลุ่ม',[{l:'ชื่อการบ้าน',n:'t'},{l:'รายละเอียด',n:'d',area:1},{l:'ครบกำหนด',n:'due',t:'date',v:nextWeek()}],d=>{
    grp.hw.unshift({id:Date.now(),title:d.t,desc:d.d,due:d.due,done:[]});notify('📋',`ในกลุ่ม ${grp.name} มีการบ้านใหม่ “${d.t}”`);toast('ลงการบ้านแล้ว');save()});
  if(a==='hwdone'){const h=grp.hw.find(x=>x.id===id),i=h.done.indexOf(ME);
    if(i<0){h.done.push(ME);const k=iso(new Date());S.log[k]=(S.log[k]||0)+1;notify('✅',`คุณทำ “${h.title}” เสร็จแล้ว`);toast('เก่งมาก! 🎉')}else h.done.splice(i,1);save()}
  if(a==='cheer'){const h=grp.hw.find(x=>x.id===id);notify('❤️',`คุณส่งกำลังใจให้เพื่อนในกลุ่ม ${grp.name} “สู้ๆ นะ! ✨”`);toast('ส่งกำลังใจแล้ว ❤');save()}
});
$('#newGoal').onclick=()=>dialog('ตั้งเป้าหมายใหม่',[{l:'ชื่อเป้าหมาย',n:'t'},{l:'จำนวนเป้าหมาย',n:'n',t:'number',v:10,min:1},{l:'หน่วย (เช่น ชั่วโมง, ครั้ง)',n:'u',v:'ครั้ง'},{l:'วันสิ้นสุด',n:'due',t:'date',v:nextWeek()}],d=>{
  S.goals.unshift({id:Date.now(),title:d.t,target:+d.n,unit:d.u,due:d.due,done:0});toast('ตั้งเป้าหมายแล้ว 🎯');save()});
$('#newGroup').onclick=()=>dialog('สร้างกลุ่มใหม่',[{l:'ชื่อกลุ่ม',n:'t'},{l:'ไอคอน (อีโมจิ)',n:'i',v:'🎯'}],d=>{
  const g={id:Date.now(),name:d.t,icon:d.i||'🎯',members:1,joined:true,hw:[]};S.groups.push(g);S.sel=g.id;toast('สร้างกลุ่มแล้ว 🎉');save()});
$('#readAll').onclick=e=>{e.preventDefault();S.notifs.forEach(n=>n.new=0);save()};
$('#resetBtn').onclick=e=>{e.preventDefault();if(confirm('รีเซ็ตข้อมูลทั้งหมด?')){S=seed();save()}};
$('#search').oninput=render;
render();
