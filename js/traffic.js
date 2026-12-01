import {H,ROAD,TRAFFIC,PLAYER,clamp} from "./config.js";
const paint=["#d9a45c","#91aee0","#d58db5","#a9c48e","#d77972","#8bc5c8"];
let nextId=1;
function makeCar(lane,x){const speed=3.0+Math.random()*4.1;return{id:nextId++,lane,x,speed,desiredSpeed:speed,color:paint[Math.floor(Math.random()*paint.length)]}}
export class TrafficSystem{
 constructor(){this.cars=[];this.reset()}
 reset(){
  this.cars=[];nextId=1;
  for(let lane=0;lane<3;lane++)for(let i=0;i<TRAFFIC.countPerLane;i++)this.cars.push(makeCar(lane,500+i*TRAFFIC.recycleGap+Math.random()*65));
 }
 update(playerSpeed){
  for(let lane=0;lane<3;lane++){
   const row=this.cars.filter(c=>c.lane===lane).sort((a,b)=>b.x-a.x);
   for(let i=1;i<row.length;i++){
    const front=row[i-1],rear=row[i],gap=front.x-rear.x;
    if(gap<TRAFFIC.minGap){rear.x=front.x-TRAFFIC.minGap;rear.speed=Math.min(rear.desiredSpeed,front.speed)}
    else rear.speed=Math.min(rear.desiredSpeed,front.speed+clamp((gap-TRAFFIC.minGap)*.012,0,1.8));
   }
  }
  for(const c of this.cars)c.x-=(playerSpeed-c.speed)*2.15;
  for(let lane=0;lane<3;lane++){
   const row=this.cars.filter(c=>c.lane===lane).sort((a,b)=>b.x-a.x);
   for(let i=0;i<row.length;i++){
    const c=row[i];
    if(c.x < -100){
     const front=row[0];
     c.x=Math.max(1040,...row.filter(v=>v!==c).map(v=>v.x+TRAFFIC.recycleGap));
     c.speed=c.desiredSpeed=3+Math.random()*4;
     c.color=paint[Math.floor(Math.random()*paint.length)];
    }
   }
  }
 }
 laneSafe(lane,x=PLAYER.x){return this.cars.every(c=>c.lane!==lane||Math.abs(c.x-x)>150)}
 collides(lane,x=PLAYER.x){return this.cars.some(c=>c.lane===lane&&Math.abs(c.x-x)<(PLAYER.length+TRAFFIC.length)/2-5)}
 count(){return this.cars.length}
}
