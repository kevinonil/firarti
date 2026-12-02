import {PLAYER,clamp} from "./config.js";
import {QAgent} from "./agent.js";
import {TrafficSystem} from "./traffic.js";
import {Renderer} from "./renderer.js";
const $=id=>document.getElementById(id),canvas=$("road");
const agent=new QAgent(),traffic=new TrafficSystem(),renderer=new Renderer(canvas);
const STATS_KEY="firarti-training-stats-v1";
let savedStats={};try{savedStats=JSON.parse(localStorage.getItem(STATS_KEY)||"{}")||{}}catch{}
let mode="idle",raf=0,frame=0,lane=1,speed=5.2,score=0,episodeScore=0,episodes=Number(savedStats.episodes)||0,crashes=Number(savedStats.crashes)||0,best=Number(savedStats.best)||0,cooldown=0;
const fmt=n=>Math.floor(n).toLocaleString("fa-IR");
function resetEpisode(){traffic.reset();lane=1;speed=5.2;score=0;episodeScore=0;frame=0;cooldown=0}
function completeEpisode(){
 episodes++;best=Math.max(best,score);agent.finishEpisode();
 if(episodes%50===0){agent.save();try{localStorage.setItem(STATS_KEY,JSON.stringify({episodes,crashes,best}))}catch{}}
}
function observation(){return agent.state(lane,traffic.cars,speed)}
function act(training){
 const s=observation(),a=agent.choose(s,training);let penalty=0;
 if(cooldown>0)cooldown--;
 if(a===1||a===2){
  const target=lane+(a===1?-1:1);
  if(cooldown===0&&target>=0&&target<3&&traffic.laneSafe(target)){lane=target;cooldown=28}
  else penalty-=1.8;
 }else if(a===3)speed=clamp(speed+.22,2.4,9.5);
 else if(a===4)speed=clamp(speed-.24,2.4,9.5);
 return {s,a,penalty};
}
function tick(training){
 frame++;
 const decision=act(training);
 traffic.update(speed);
 const hit=traffic.collides(lane);
 const front=traffic.distanceAhead(lane);
 // Progress and speed are the main objective: faster forward travel earns more points.
 const progressPoints=speed*.16;
 const speedBonus=Math.max(0,speed-5.5)*.11;
 let reward=progressPoints+speedBonus+decision.penalty;
 // Unsafe tailgating and high speed with little room are penalized.
 if(front<170)reward-=((170-front)/170)*1.25;
 if(speed>7.5&&front<245)reward-=.55;
 if(hit)reward-=140;
 score+=progressPoints+speedBonus;
 episodeScore+=reward;
 const next=observation();
 if(training)agent.learn(decision.s,decision.a,reward,next,hit);
 if(hit){
  crashes++;
  if(training){completeEpisode();resetEpisode()}
  else{mode="idle";$("status").textContent="برخورد رخ داد؛ این اجرا متوقف شد. برای بهترشدن عملکرد، آموزش بیشتری انجام بده."}
 }else if(frame>=2400){
  if(training){completeEpisode();resetEpisode()}
  else mode="idle";
 }
}
function draw(){renderer.draw(traffic,lane,frame,score,speed,mode)}
function ui(){
 $("score").textContent=fmt(score);$("best").textContent=fmt(best);$("carspeed").textContent=speed.toFixed(1).replace(".", "٫");
 $("episodes").textContent=fmt(episodes);$("crashes").textContent=fmt(crashes);$("explore").textContent=Math.round(agent.epsilon*100).toLocaleString("fa-IR")+"٪";
 $("explorebar").style.width=((1-agent.epsilon)*100)+"%";
}
function loop(){
 if(mode==="idle")return;
 const training=mode==="train";
 const steps=training?Number($("speed").value):1;
 // Time-slice accelerated training so large batches do not freeze the page.
 const started=performance.now();let i=0;
 while(i<steps&&(i===0||performance.now()-started<8)){tick(training);i++;if(mode==="idle")break}
 draw();ui();if(mode!=="idle")raf=requestAnimationFrame(loop);
}
function start(next){cancelAnimationFrame(raf);mode=next;$("status").textContent=next==="train"?"آموزش فعال است: سرعت و پیشرفت امتیاز می‌گیرند؛ برخورد جریمه سنگین دارد.":"در حال اجرای سیاست فعلی AI از ابتدای مسیر…";draw();raf=requestAnimationFrame(loop)}
$("train").addEventListener("click",()=>start("train"));
$("watch").addEventListener("click",()=>{resetEpisode();draw();ui();start("watch")});
$("pause").addEventListener("click",()=>{mode="idle";cancelAnimationFrame(raf);$("status").textContent="شبیه‌سازی متوقف شد."});
$("reset").addEventListener("click",()=>{mode="idle";cancelAnimationFrame(raf);resetEpisode();draw();ui();$("status").textContent="مسیر از ابتدا آماده شد."});
$("speed").addEventListener("input",e=>$("speedval").textContent=fmt(e.target.value)+" گام/فریم");
$("density").addEventListener("input",e=>{$("densityval").textContent=["","خیلی کم","کم","متوسط","زیاد","خیلی زیاد","خیلی زیاد","حداکثر"][Number(e.target.value)];traffic.configure(Number(e.target.value),Number($("trafficSpeed").value));resetEpisode();draw()});
$("trafficSpeed").addEventListener("input",e=>{$("trafficval").textContent=["","خیلی کم","کم","متوسط","زیاد","خیلی زیاد"][Number(e.target.value)];traffic.configure(Number($("density").value),Number(e.target.value));resetEpisode();draw()});
$("save").addEventListener("click",()=>{agent.save();try{localStorage.setItem(STATS_KEY,JSON.stringify({episodes,crashes,best}))}catch{}$("status").textContent="مدل و آمار آموزش در حافظه همین مرورگر ذخیره شدند."});
$("clear").addEventListener("click",()=>{if(confirm("تمام یادگیری ذخیره‌شده پاک شود؟")){agent.clear();episodes=0;best=0;crashes=0;try{localStorage.removeItem(STATS_KEY)}catch{}resetEpisode();draw();ui();$("status").textContent="مغز AI پاک شد و آموزش از صفر شروع می‌شود."}});
resetEpisode();$("speedval").textContent=fmt($("speed").value)+" گام/فریم";$("densityval").textContent="متوسط";$("trafficval").textContent="متوسط";draw();ui();