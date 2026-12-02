import {W,TRAFFIC,PLAYER,clamp} from "./config.js";
const paint=["#d9a45c","#91aee0","#d58db5","#a9c48e","#d77972","#8bc5c8"];
let nextId=1;
function trafficSpeed(playerSpeed){
 // Mix slightly slower and faster vehicles so the whole flow doesn't drift away.
 return clamp(playerSpeed+(Math.random()-.5)*1.25,2.4,7.8);
}
function makeCar(lane,x,playerSpeed=4.5){
 const desiredSpeed=trafficSpeed(playerSpeed);
 return{id:nextId++,lane,x,speed:desiredSpeed,desiredSpeed,color:paint[Math.floor(Math.random()*paint.length)]};
}
export class TrafficSystem{
 constructor(){this.cars=[];this.reset()}
 reset(){
  this.cars=[];nextId=1;
  // Dense traffic is distributed through the visible road and just beyond it.
  for(let lane=0;lane<3;lane++)
   for(let i=0;i<TRAFFIC.countPerLane;i++)
    this.cars.push(makeCar(lane,410+i*TRAFFIC.recycleGap+Math.random()*8,4.5));
 }
 update(playerSpeed){
  for(let lane=0;lane<3;lane++){
   let row=this.cars.filter(c=>c.lane===lane).sort((a,b)=>b.x-a.x);
   // Follow the vehicle ahead; never allow a faster rear car to close the gap.
   for(let i=1;i<row.length;i++){
    const front=row[i-1],rear=row[i],gap=front.x-rear.x;
    if(gap<TRAFFIC.minGap+12)rear.speed=Math.min(rear.desiredSpeed,front.speed);
    else rear.speed=Math.min(rear.desiredSpeed,front.speed+clamp((gap-TRAFFIC.minGap)*.008,0,.8));
   }
   for(const c of row)c.x-=(playerSpeed-c.speed)*1.25;
   // Enforce spacing after movement too, preventing cars from clipping through.
   row.sort((a,b)=>b.x-a.x);
   for(let i=1;i<row.length;i++){
    const front=row[i-1],rear=row[i];
    if(front.x-rear.x<TRAFFIC.minGap)rear.x=front.x-TRAFFIC.minGap;
   }
   // Recycle at the opposite end of the lane, not always behind the rightmost car.
   for(const c of row){
    if(c.x < -100){
     const rightmost=Math.max(...row.filter(v=>v!==c).map(v=>v.x));
     c.x=rightmost+TRAFFIC.recycleGap;
     c.desiredSpeed=trafficSpeed(playerSpeed);c.speed=c.desiredSpeed;
     c.color=paint[Math.floor(Math.random()*paint.length)];
    }else if(c.x > W+140){
     const leftmost=Math.min(...row.filter(v=>v!==c).map(v=>v.x));
     c.x=leftmost-TRAFFIC.recycleGap;
     c.desiredSpeed=trafficSpeed(playerSpeed);c.speed=c.desiredSpeed;
     c.color=paint[Math.floor(Math.random()*paint.length)];
    }
   }
  }
 }
 laneSafe(lane,x=PLAYER.x){return this.cars.every(c=>c.lane!==lane||Math.abs(c.x-x)>150)}
 collides(lane,x=PLAYER.x){return this.cars.some(c=>c.lane===lane&&Math.abs(c.x-x)<(PLAYER.length+TRAFFIC.length)/2-5)}
 count(){return this.cars.length}
}
