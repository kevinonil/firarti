import {W,TRAFFIC,PLAYER,clamp} from "./config.js";
const colors=["#e0ad68","#91b7e5","#d995b8","#a9c98e","#df8279","#8bcbd0","#b1a0e8"];
let idSeed=1;
const randomColor=()=>colors[Math.floor(Math.random()*colors.length)];
const randomSpeed=(level)=>2.8+Math.random()*(1.15+level*.38);
const makeCar=(lane,x,level)=>({id:idSeed++,lane,x,speed:randomSpeed(level),color:randomColor(),cooldown:0});
const nearest=(cars,lane,x,side,ignore)=>{let found=null,gap=Infinity;for(const c of cars){if(c.id===ignore||c.lane!==lane)continue;const d=(c.x-x)*side;if(d>0&&d<gap){gap=d;found=c}}return found?{car:found,gap}:null};
export class TrafficSystem{
 constructor(){this.cars=[];this.count=TRAFFIC.defaultCount;this.level=3;this.reset()}
 configure(count,level){this.count=count;this.level=level;this.reset()}
 reset(){
  this.cars=[];idSeed=1;
  const playerLaneSeeds=[-110,30,390,570,750,930,1110];
  for(let lane=0;lane<3;lane++){
   for(let i=0;i<this.count;i++){
    const x=lane===1?playerLaneSeeds[i]:35+i*(900/this.count);
    this.cars.push(makeCar(lane,x+(Math.random()-.5)*5,this.level));
   }
  }
 }
 update(playerSpeed){
  const snapshot=this.cars.map(c=>({...c}));
  for(const car of this.cars){
   const f=nearest(snapshot,car.lane,car.x,1,car.id);
   let target=car.speed;
   if(f){const safe=132+(car.speed*7);if(f.gap<safe)target=Math.min(target,Math.max(1.7,f.car.speed-(safe-f.gap)*.035))}
   car.speed=clamp(car.speed+(target-car.speed)*.08,1.7,7.2);
   car.x+=(car.speed-playerSpeed)*.82;
   if(car.cooldown>0)car.cooldown--;
  }
  // Conservative lane changes: both front and rear gaps must be large.
  for(const car of this.cars){
   if(car.cooldown||Math.random()>.0018)continue;
   const options=[car.lane-1,car.lane+1].filter(l=>l>=0&&l<3).sort(()=>Math.random()-.5);
   for(const lane of options){
    const f=nearest(this.cars,lane,car.x,1,car.id),b=nearest(this.cars,lane,car.x,-1,car.id);
    if((!f||f.gap>190)&&(!b||b.gap>190)){car.lane=lane;car.cooldown=150;break}
   }
  }
  // Final geometric guard: preserve a minimum bumper-to-bumper gap in every lane.
  for(let lane=0;lane<3;lane++){
   const row=this.cars.filter(c=>c.lane===lane).sort((a,b)=>b.x-a.x);
   for(let i=1;i<row.length;i++){
    const front=row[i-1],rear=row[i];
    if(front.x-rear.x<118){rear.x=front.x-118;rear.speed=Math.min(rear.speed,front.speed)}
   }
  }
  // Recycle one vehicle at a time, recalculating the edge each time.
  for(const car of this.cars){
   if(car.x < -75){const row=this.cars.filter(c=>c.lane===car.lane&&c.id!==car.id);car.x=(row.length?Math.max(...row.map(c=>c.x)):W)+TRAFFIC.spacing;car.speed=randomSpeed(this.level);car.color=randomColor()}
   else if(car.x>W+75){const row=this.cars.filter(c=>c.lane===car.lane&&c.id!==car.id);car.x=(row.length?Math.min(...row.map(c=>c.x)):0)-TRAFFIC.spacing;car.speed=randomSpeed(this.level);car.color=randomColor()}
  }
 }
 laneSafe(lane,x=PLAYER.x){const f=nearest(this.cars,lane,x,1,-1),b=nearest(this.cars,lane,x,-1,-1);return(!f||f.gap>116)&&(!b||b.gap>116)}
 distanceAhead(lane,x=PLAYER.x){const f=nearest(this.cars,lane,x,1,-1);return f?.gap??999}
 collides(lane,x=PLAYER.x){return this.cars.some(c=>c.lane===lane&&Math.abs(c.x-x)<(PLAYER.length+TRAFFIC.length)/2-7)}
}