import {W,H,ROAD,PLAYER} from "./config.js";
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d")}
 draw(traffic,lane,frame,score,speed,mode){
  const c=this.ctx;c.clearRect(0,0,W,H);c.fillStyle="#244337";c.fillRect(0,0,W,H);
  c.fillStyle="#727d86";c.fillRect(0,103,W,334);c.fillStyle="#303946";c.fillRect(0,120,W,300);
  c.fillStyle="#e9e3ce";c.fillRect(0,120,W,4);c.fillRect(0,416,W,4);
  c.setLineDash([34,24]);c.lineWidth=3;c.strokeStyle="#d8dde3";for(const y of [220,320]){c.beginPath();c.moveTo(-(frame*4%58),y);c.lineTo(W,y);c.stroke()}c.setLineDash([]);
  for(let x=-(frame*2%92);x<W;x+=92){c.fillStyle="#e5c76d";c.fillRect(x,108,30,3);c.fillRect(x,429,30,3)}
  for(const car of traffic.cars)this.car(car.x,ROAD.lanes[car.lane],car.color,false);
  this.car(PLAYER.x,ROAD.lanes[lane],"#70e1c1",true);
  c.fillStyle="#ffffff";c.font="bold 18px system-ui";c.textAlign="left";c.fillText("SCORE  "+Math.floor(score),22,42);c.fillStyle="#a9f5df";c.font="14px system-ui";c.fillText("SPEED  "+speed.toFixed(1),22,66);
  c.textAlign="right";c.fillStyle="#ffffffcc";c.fillText(mode==="train"?"TRAINING":"WATCH",W-22,42);
 }
 car(x,y,color,hero){
  const c=this.ctx;c.save();c.translate(x,y);c.fillStyle="#101722";c.beginPath();c.roundRect(-31,-18,64,37,9);c.fill();
  c.fillStyle=color;c.beginPath();c.roundRect(-30,-17,60,34,8);c.fill();
  c.fillStyle=hero?"#174b42":"#3b4b60";c.beginPath();c.roundRect(-12,-12,28,24,5);c.fill();
  c.fillStyle="#dcecf2";c.fillRect(-8,-10,21,4);c.fillStyle="#ffe6a0";c.fillRect(25,-12,4,7);c.fillRect(25,5,4,7);c.fillStyle="#e56d72";c.fillRect(-29,-12,4,7);c.fillRect(-29,5,4,7);c.restore();
 }
}