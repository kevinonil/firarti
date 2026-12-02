import {W,TRAFFIC,PLAYER,clamp} from "./config.js";

const paint=["#d9a45c","#91aee0","#d58db5","#a9c48e","#d77972","#8bc5c8"];
let nextId=1;

function desiredSpeed(){
 // Per-driver free-flow speed variation, in world pixels per simulation frame.
 return 3.35+Math.random()*2.25;
}
function makeCar(lane,x){
 const target=desiredSpeed();
 return{id:nextId++,lane,x,speed:target,desiredSpeed:target,
  color:paint[Math.floor(Math.random()*paint.length)],changeCooldown:0};
}
function nearestAhead(cars,lane,x,ignoreId=null){
 let best=null,gap=Infinity;
 for(const c of cars){
  if(c.id===ignoreId||c.lane!==lane)continue;
  const d=c.x-x;
  if(d>0&&d<gap){gap=d;best=c}
 }
 return best?{car:best,gap}:null;
}
function nearestBehind(cars,lane,x,ignoreId=null){
 let best=null,gap=Infinity;
 for(const c of cars){
  if(c.id===ignoreId||c.lane!==lane)continue;
  const d=x-c.x;
  if(d>0&&d<gap){gap=d;best=c}
 }
 return best?{car:best,gap}:null;
}

// Intelligent Driver Model: smooth acceleration toward a driver's desired speed,
// with braking determined by headway and closing speed.
function idmAcceleration(car,front){
 const {desiredTimeHeadway:T,minimumGap:s0,maxAcceleration:a,comfortableBrake:b,exponent}=TRAFFIC.idm;
 const v=Math.max(0,car.speed);
 let desiredGap=s0+v*T;
 if(front){
  const closing=v-front.car.speed;
  desiredGap+=Math.max(0,(v*closing)/(2*Math.sqrt(a*b)));
 }
 const freeRoad=1-Math.pow(v/Math.max(.1,car.desiredSpeed),exponent);
 const interaction=front?Math.pow(desiredGap/Math.max(1,front.gap),2):0;
 return a*(freeRoad-interaction);
}

export class TrafficSystem{
 constructor(){this.cars=[];this.reset()}
 reset(){
  this.cars=[];nextId=1;
  // Seed each lane across the visible roadway so traffic is present from frame one.
  const positions=[40,134,340,434,528,622,716,810];
  for(let lane=0;lane<3;lane++)
   for(let i=0;i<TRAFFIC.countPerLane;i++)
    this.cars.push(makeCar(lane,positions[i]+(Math.random()-.5)*8));
 }
 update(playerSpeed){
  // Update driver speeds from a snapshot so the result does not depend on array order.
  const snapshot=this.cars.map(c=>({...c}));
  const accelerations=new Map();
  for(const car of snapshot){
   const front=nearestAhead(snapshot,car.lane,car.x,car.id);
   accelerations.set(car.id,idmAcceleration(car,front));
  }
  for(const car of this.cars){
   const accel=accelerations.get(car.id)||0;
   car.speed=clamp(car.speed+accel,2.4,7.2);
   car.x+=(car.speed-playerSpeed)*1.25;
   if(car.changeCooldown>0)car.changeCooldown--;
  }

  // MOBIL-inspired lane choice: only move when both new front/rear gaps are safe
  // and the target lane offers a meaningful improvement.
  for(const car of this.cars){
   if(car.changeCooldown>0||Math.random()>TRAFFIC.mobil.laneChangeChance)continue;
   const currentFront=nearestAhead(this.cars,car.lane,car.x,car.id);
   const currentGap=currentFront?.gap??Infinity;
   let bestLane=car.lane,bestGain=0;
   for(const target of [car.lane-1,car.lane+1]){
    if(target<0||target>2)continue;
    const front=nearestAhead(this.cars,target,car.x,car.id);
    const rear=nearestBehind(this.cars,target,car.x,car.id);
    const frontGap=front?.gap??Infinity,rearGap=rear?.gap??Infinity;
    if(frontGap<TRAFFIC.mobil.frontSafeGap||rearGap<TRAFFIC.mobil.rearSafeGap)continue;
    const gain=(Math.min(frontGap,420)-Math.min(currentGap,420))/420;
    if(gain>bestGain+TRAFFIC.mobil.minimumGain){bestGain=gain;bestLane=target}
   }
   if(bestLane!==car.lane){car.lane=bestLane;car.changeCooldown=90}
  }

  // Hard geometric safety pass: no two vehicles in one lane may overlap.
  for(let lane=0;lane<3;lane++){
   const row=this.cars.filter(c=>c.lane===lane).sort((a,b)=>b.x-a.x);
   for(let i=1;i<row.length;i++){
    const front=row[i-1],rear=row[i];
    const safe=TRAFFIC.minGap;
    if(front.x-rear.x<safe){
     rear.x=front.x-safe;
     rear.speed=Math.min(rear.speed,front.speed);
    }
   }
  }

  // Keep the population constant. Re-enter only beyond the far edge and behind
  // the existing stream, with a safe gap; never teleport a vehicle beside the player.
  for(let lane=0;lane<3;lane++){
   const row=this.cars.filter(c=>c.lane===lane);
   const rightmost=Math.max(...row.map(c=>c.x));
   const leftmost=Math.min(...row.map(c=>c.x));
   for(const car of row){
    if(car.x<-TRAFFIC.length){
     car.x=rightmost+TRAFFIC.recycleGap;
     car.desiredSpeed=desiredSpeed();car.speed=Math.min(car.speed,car.desiredSpeed);
     car.color=paint[Math.floor(Math.random()*paint.length)];
    }else if(car.x>W+TRAFFIC.length){
     car.x=leftmost-TRAFFIC.recycleGap;
     car.desiredSpeed=desiredSpeed();car.speed=Math.min(car.speed,car.desiredSpeed);
     car.color=paint[Math.floor(Math.random()*paint.length)];
    }
   }
  }
 }
 laneSafe(lane,x=PLAYER.x){
  const ahead=nearestAhead(this.cars,lane,x);
  const behind=nearestBehind(this.cars,lane,x);
  return (!ahead||ahead.gap>TRAFFIC.mobil.frontSafeGap)&&(!behind||behind.gap>TRAFFIC.mobil.rearSafeGap);
 }
 collides(lane,x=PLAYER.x){
  return this.cars.some(c=>c.lane===lane&&Math.abs(c.x-x)<(PLAYER.length+TRAFFIC.length)/2-5);
 }
 count(){return this.cars.length}
}
