import {W,H,ROAD,PLAYER,clamp} from "./config.js";
import {QAgent} from "./agent.js";
import {TrafficSystem} from "./traffic.js";
import {Renderer} from "./renderer.js";
const $=id=>document.getElementById(id),canvas=$("road");
const agent=new QAgent(),traffic=new TrafficSystem(),renderer=new Renderer(canvas);
let mode="idle",raf=0,frame=0,lane=1,speed=4.5,score=0,episodes=0,crashes=0,best=0,cooldown=0,lastTime=0;
const format=n=>Number(n).toLocaleString("fa-IR");
function resetEpisode(){traffic.reset();lane=1;speed=4.5;score=0;frame=0;cooldown=0}
function observation(){return agent.state(lane,traffic.cars,speed)}
function chooseAction(training){
 const s=observation(),a=agent.choose(s,training);let penalty=0;
 if(cooldown>0)cooldown--;
 if(a===1||a===2){
  const target=lane+(a===1?-1:1);
  if(cooldown===0&&target>=0&&target<3&&traffic.laneSafe(target)){lane=target;cooldown=34}
  else penalty=-.35;
 }else if(a===3)speed=Math.min(8,speed+.35);
 else if(a===4)speed=Math.max(2,speed-.35);
 return {s,a,penalty};
}
function update(training){
 frame++;
 const decision=chooseAction(training);
 traffic.update(speed);
 let reward=.025+decision.penalty,hit=traffic.collides(lane);
 const nearest=traffic.cars.filter(c=>c.lane===lane).reduce((m,c)=>Math.min(m,Math.abs(c.x-PLAYER.x)),Infinity);
 if(speed>6.5&&nearest<220)reward-=.16;
 if(!hit){
  for(const c of traffic.cars)if(c.lane===lane&&c.x<PLAYER.x-65&&c.x>PLAYER.x-78)reward+=1.2;
 }
 score+=reward;
 const next=observation();
 if(hit){
  crashes++;
  if(training){agent.learn(decision.s,decision.a,-100,next,true);episodes++;best=Math.max(best,score);agent.finishEpisode();resetEpisode()}
  else{mode="idle";$("status").textContent="تصادف شد؛ کمی بیشتر آموزش بده و دوباره تماشا کن."}
 }else if(training)agent.learn(decision.s,decision.a,reward,next,false);
 if(frame>=3600){
  if(training){episodes++;best=Math.max(best,score);agent.finishEpisode();resetEpisode()}
  else mode="idle";
 }
}
function updateUI(){
 $("episodes").textContent=format(episodes);$("best").textContent=format(Math.round(best));$("crashes").textContent=format(crashes);
 $("states").textContent=format(agent.stateCount);$("carspeed").textContent=speed.toFixed(1).replace(".", "٫");
 $("explorebar").style.width=((1-agent.epsilon)*100)+"%";
}
function render(){renderer.draw(traffic,lane,frame,score)}
function loop(timestamp){
 if(mode==="idle")return;
 const elapsed=Math.min(50,timestamp-lastTime||16);lastTime=timestamp;
 const multiplier=mode==="train"?Number($("speed").value):1;
 const steps=Math.min(multiplier,500);
 for(let i=0;i<steps;i++)update(mode==="train");
 render();updateUI();
 if(mode!=="idle")raf=requestAnimationFrame(loop);
}
function start(nextMode){cancelAnimationFrame(raf);mode=nextMode;lastTime=0;$("status").textContent=nextMode==="train"?"هوش مصنوعی در حال یادگیری است…":"در حال تماشای رانندگی از ابتدای مسیر…";raf=requestAnimationFrame(loop)}
$("train").addEventListener("click",()=>start("train"));
$("watch").addEventListener("click",()=>{resetEpisode();render();updateUI();start("watch")});
$("pause").addEventListener("click",()=>{mode="idle";cancelAnimationFrame(raf);$("status").textContent="شبیه‌سازی متوقف شد."});
$("reset").addEventListener("click",()=>{mode="idle";cancelAnimationFrame(raf);resetEpisode();render();updateUI();$("status").textContent="شبیه‌سازی از ابتدا آماده شد."});
$("speed").addEventListener("input",e=>$("speedval").textContent=format(e.target.value)+"×");
$("save").addEventListener("click",()=>{agent.save();$("status").textContent="مغز هوش مصنوعی روی همین دستگاه ذخیره شد."});
$("clear").addEventListener("click",()=>{if(confirm("تمام یادگیری ذخیره‌شده پاک شود؟")){agent.clear();episodes=0;best=0;resetEpisode();render();updateUI();$("status").textContent="یادگیری پاک شد."}});
resetEpisode();render();updateUI();
