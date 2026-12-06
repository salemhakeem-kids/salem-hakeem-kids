// Salem and Hakeem Kids Stories - Pi app (sandbox flag: set true only while testing in Sandbox)
const SANDBOX = false;
const hasPi=typeof Pi!=="undefined";try{if(hasPi)Pi.init({version:"2.0", sandbox:SANDBOX});}catch(e){}
const $=s=>document.querySelector(s), main=$("#main");
let user=null, eps=[], prog=JSON.parse(localStorage.getItem("prog")||"{}");
const save=()=>localStorage.setItem("prog",JSON.stringify(prog)); // progress stays on device, no personal data collected
async function login(){
  if(!hasPi)return;
  try{const a=await Promise.race([Pi.authenticate(["username","payments"],p=>{}),new Promise((_,r)=>setTimeout(r,8000))]);user=a.user;$("#user").textContent="👤 "+user.username;}
  catch(e){}
}
function home(){
  main.innerHTML="<h2>الحلقات</h2>"+eps.map(e=>`<div class="card" onclick="ep(${e.id})"><img src="${e.thumb}"><div><b>${e.title}</b><br>${e.sub}${prog[e.id]!=null?"<br>⭐ "+prog[e.id]+"/"+e.quiz.length:""}</div></div>`).join("")+
  `<h2>ركن الأهل</h2><button onclick="support()">دعم التطبيق بـ 1 Pi</button>`;
}
window.ep=id=>{const e=eps.find(x=>x.id==id);
  main.innerHTML=`<button onclick="home()">⬅ رجوع</button><h2>${e.title}</h2><video src="${e.video}" controls playsinline></video><button onclick="quiz(${id},0,0)">ابدأ الأسئلة</button><button onclick="game(${id})">العب لعبة الذاكرة</button>`};
window.home=home;
window.quiz=(id,i,s)=>{const e=eps.find(x=>x.id==id);
  if(i>=e.quiz.length){prog[id]=Math.max(prog[id]||0,s);save();main.innerHTML=`<h2>أحسنت! ⭐ ${s}/${e.quiz.length}</h2><button onclick="home()">الرئيسية</button>`;return;}
  const q=e.quiz[i];main.innerHTML=`<h3>${q.q}</h3>`+q.a.map((t,k)=>`<button id="b${k}" onclick="ans(${id},${i},${s},${k})">${t}</button>`).join("");};
window.ans=(id,i,s,k)=>{const e=eps.find(x=>x.id==id),c=e.quiz[i].c;
  $("#b"+k).className=k==c?"ok":"no";$("#b"+c).className="ok";setTimeout(()=>quiz(id,i+1,s+(k==c?1:0)),900)};
window.game=id=>{const em=["🦉","👦","🕌","📖"];let d=[...em,...em].sort(()=>Math.random()-.5),open=[],done=0;
  main.innerHTML=`<button onclick="ep(${id})">⬅ رجوع</button><div class="grid">`+d.map((x,i)=>`<button class="tile" id="t${i}">❓</button>`).join("")+`</div>`;
  d.forEach((x,i)=>$("#t"+i).onclick=()=>{if(open.length==2||open.includes(i)||$("#t"+i).disabled)return;$("#t"+i).textContent=x;open.push(i);
    if(open.length==2){const[a,b]=open;if(d[a]==d[b]){$("#t"+a).disabled=$("#t"+b).disabled=true;open=[];if(++done==4)setTimeout(()=>alert("برافو! 🎉"),200);}
    else setTimeout(()=>{open.forEach(j=>$("#t"+j).textContent="❓");open=[]},700);}});};
// Pi payment: server approves and completes (see functions/api)
window.support=()=>{if(!hasPi||!user){alert("افتح التطبيق من Pi Browser لدعم التطبيق");return;}Pi.createPayment({amount:1,memo:"Support Salem and Hakeem app",metadata:{kind:"support"}},{
  onReadyForServerApproval:id=>fetch("/api/approve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({paymentId:id})}),
  onReadyForServerCompletion:(id,tx)=>fetch("/api/complete",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({paymentId:id,txid:tx})}).then(()=>alert("شكراً لدعمك 💛")),
  onCancel:()=>{},onError:e=>alert("حدث خطأ")});};
(async()=>{try{eps=await (await fetch("episodes.json")).json();}catch(e){main.innerHTML="<p>تعذر تحميل الحلقات</p>";return;}home();login();})();
