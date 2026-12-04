const heroes = [
  {id:"ninja",name:"นินจาเงา",role:"โจมตีเร็ว",hp:125,maxHp:125,atk:17,charge:0,skill:"ดาวกระจายเงา",skillText:"โจมตีศัตรูทุกตัว",color:"#e4b34f",hair:"#28243e",shirt:"#e4a83d"},
  {id:"swordsman",name:"นักดาบคลื่น",role:"โจมตีหนัก",hp:155,maxHp:155,atk:21,charge:0,skill:"คลื่นดาบ",skillText:"โจมตีศัตรูที่ HP สูงสุด",color:"#68c8db",hair:"#243d68",shirt:"#4384c7"},
  {id:"mage",name:"จอมเวทดาว",role:"เวทมนตร์",hp:105,maxHp:105,atk:15,charge:0,skill:"ดาวตก",skillText:"เวทมนตร์โจมตีหมู่",color:"#c18cff",hair:"#563c86",shirt:"#845ac2"},
  {id:"guardian",name:"ผู้พิทักษ์",role:"แทงก์",hp:190,maxHp:190,atk:12,charge:0,skill:"โล่สะท้อน",skillText:"ฟื้นฟู HP ทีมเล็กน้อย",color:"#79d69d",hair:"#35644d",shirt:"#4c9d70"}
];
let enemies=[],stage=1,running=true,won=false,lost=false,elapsed=0,tick=null;
const $=id=>document.getElementById(id);
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
function makeEnemies(){
  const boss=stage%10===0;
  const names=boss?["ผู้บัญชาการมาร","อสูรเงา","อัศวินดำ"]:["สไลม์พิกเซล","ก็อบลินจิ๋ว","ค้างคาวรัตติกาล","นักรบโครงกระดูก"];
  return Array.from({length:4},(_,i)=>{
    const isBoss=boss&&i===0, hp=(35+stage*9+(i*7))*(isBoss?3:1);
    return {id:"e"+i,name:isBoss?"👑 "+names[0]:names[(i+stage)%names.length],hp,maxHp:hp,atk:(7+Math.floor(stage*1.4))*(isBoss?1.7:1),boss:isBoss};
  });
}
function sprite(color,hair,shirt){return `<div class="sprite" style="--skin:${color};--hair:${hair};--shirt:${shirt}"><i class="hair"></i><i class="head"></i><i class="body"></i><i class="leg left"></i><i class="leg right"></i></div>`}
function renderTeam(list,enemy=false){
 const host=$(enemy?"enemy-team":"hero-team");
 host.innerHTML=list.map((c,i)=>`<div class="fighter ${c.hp<=0?"dead":""}" id="${enemy?"enemy":"hero"}-${i}">
 ${sprite(enemy?"#c58c9c":"#ffd2a1",enemy?"#6d315b":c.hair||"#333",enemy?"#934c6d":c.shirt||"#5684cf")}
 <div class="fighter-name">${c.name}</div><div class="fighter-hp"><i style="width:${Math.max(0,c.hp/c.maxHp*100)}%"></i></div>
 <div class="fighter-stats">${Math.max(0,Math.ceil(c.hp))}/${c.maxHp} HP</div></div>`).join("");
}
function renderSkills(){
 $("skill-list").innerHTML=heroes.map((h,i)=>`<div class="skill-card"><div class="skill-top"><span class="skill-name">${h.name}</span><span class="skill-role">${h.role}</span></div><p class="skill-desc">${h.skill}: ${h.skillText}</p><div class="gauge"><i id="gauge-${i}" style="width:${h.charge}%"></i></div><div class="gauge-label"><span>เกจสกิล</span><b id="charge-${i}">${h.charge}%</b></div></div>`).join("");
}
function refresh(){
 renderTeam(heroes);renderTeam(enemies,true);
 heroes.forEach((h,i)=>{const g=$("gauge-"+i);if(g)g.style.width=h.charge+"%";const t=$("charge-"+i);if(t)t.textContent=h.charge+"%"});
 $("stage").textContent=stage;$("next-stage").disabled=!(won||lost);
 $("battle-status").textContent=won?"ชนะแล้ว!":lost?"ทีมของเราพ่ายแพ้":"กำลังต่อสู้...";
 $("battle-message").textContent=won?"✨ VICTORY! ผ่านด่านสำเร็จ":lost?"ทีมของเราต้องพักฟื้น!":"⚔️ AUTO BATTLE";
}
function alive(arr){return arr.filter(x=>x.hp>0)}
function target(arr){return alive(arr).sort((a,b)=>a.hp-b.hp)[0]}
function hit(attacker,defender,damage){if(!defender)return;defender.hp=Math.max(0,defender.hp-damage);const el=document.getElementById((defender.id[0]==="e"?"enemy":"hero")+"-"+(defender.id[1]));if(el){el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash")}}
function useSkill(h){
 if(h.charge<100||h.hp<=0)return;
 h.charge=0;
 if(h.id==="guardian"){heroes.filter(x=>x.hp>0).forEach(x=>x.hp=Math.min(x.maxHp,x.hp+24));$("battle-message").textContent="💚 ผู้พิทักษ์ฟื้นฟูทีม!";return}
 if(h.id==="ninja"||h.id==="mage"){alive(enemies).forEach(e=>hit(h,e,Math.round(h.atk*1.65)));$("battle-message").textContent="✨ "+h.skill+" โจมตีหมู่!"}
 else {const e=alive(enemies).sort((a,b)=>b.hp-a.hp)[0];hit(h,e,Math.round(h.atk*2.8));$("battle-message").textContent="⚡ "+h.skill+"!"}
}
function step(){
 if(!running||won||lost)return;
 heroes.filter(h=>h.hp>0).forEach(h=>{h.charge=Math.min(100,h.charge+rand(13,19));if(h.charge>=100)useSkill(h);else{const e=target(enemies);if(e)hit(h,e,h.atk+rand(-3,4))}});
 if(alive(enemies).length===0){won=true;running=false;$("battle-message").textContent="✨ VICTORY!";refresh();return}
 alive(enemies).forEach(e=>{const h=target(heroes);if(h)hit(e,h,Math.round(e.atk+rand(-2,3)))});
 if(alive(heroes).length===0){lost=true;running=false;$("battle-message").textContent="ทีมของเราพ่ายแพ้";refresh();return}
 refresh();
}
function start(){
 clearInterval(tick);heroes.forEach(h=>{h.hp=h.maxHp;h.charge=0});enemies=makeEnemies();running=true;won=false;lost=false;elapsed=0;
 $("battle-message").textContent=stage%10===0?"⚠ BOSS STAGE!":"การต่อสู้เริ่มแล้ว!";renderSkills();refresh();tick=setInterval(()=>{if(running)step()},850);
}
$("auto-toggle").addEventListener("click",()=>{running=!running;$("auto-toggle").textContent=running?"หยุดอัตโนมัติ":"เล่นต่อ";if(running&&!won&&!lost)step()});
$("restart").addEventListener("click",start);
$("next-stage").addEventListener("click",()=>{if(won||lost){stage++;start()}});
start();
