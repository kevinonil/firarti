import {W,ROAD,TRAFFIC,PLAYER,clamp} from "./config.js";
const paint=["#d9a45c","#91aee0","#d58db5","#a9c48e","#d77972","#8bc5c8"];
let nextId=1;
function makeCar(lane,x,playerSpeed=4.5){
 const desiredSpeed=Math.min(3.2+Math.random()*1.5,Math.max(1.5,playerSpeed-.55));
 return{id:nextId++,lane,x,speed:desiredSpeed,desiredSpeed,color:paint[Math.floor(Math.random()*paint.length)]};
}
export class TrafficSystem{
 constructor(){this.cars=[];this.reset()}
 reset(){
  this.cars=[];nextId=1;
  // Put several vehicles in view immediately, with a safe gap from the player.
  for(let lane=0;lane<3;lane++)
   for(let i=0;i<TRAFFIC.countPerLane;i++)
    this.cars.push(makeCar(lane,410+i*190+Math.random()*35));
 }
 update(playerSpeed){
  for(let lane=0;lane<3;lane++){
   const row=this.cars.filter(c=>c.lane===lane).sort((a,b)=>b.x-a.x);
   for(let i=1;i<row.length;i++){
    const front=row[i-1],rear=row[i],gap=front.x-rear.x;
    if(gap<TRAFFIC.minGap){
     rear.x=front.x-TRAFFIC.minGap;
     rear.speed=Math.min(rear.desiredSpeed,front.speed);
    }else{
     rear.speed=Math.min(rear.desiredSpeed,front.speed+clamp((gap-TRAFFIC.minGap)*.012,0,1.8));
    }
   }
   for(const c of row)c.x-=(playerSpeed-c.speed)*2.15;
   // Recycle cars that leave either side. Faster-than-player cars used to
   // disappear beyond the right edge forever, eventually emptying the road.
   for(const c of row){
    if(c.x < -100 || c.x > W+140){
     const rightmost=Math.max(W+140,...row.filter(v=>v!==c).map(v=>v.x));
     c.x=rightmost+TRAFFIC.recycleGap;
     c.desiredSpeed=Math.min(3.2+Math.random()*1.5,Math.max(1.5,playerSpeed-.55));
     c.speed=c.desiredSpeed;
     c.color=paint[Math.floor(Math.random()*paint.length)];
    }
   }
  }
 }
 laneSafe(lane,x=PLAYER.x){return this.cars.every(c=>c.lane!==lane||Math.abs(c.x-x)>150)}
 collides(lane,x=PLAYER.x){return this.cars.some(c=>c.lane===lane&&Math.abs(c.x-x)<(PLAYER.length+TRAFFIC.length)/2-5)}
 count(){return this.cars.length}
}
