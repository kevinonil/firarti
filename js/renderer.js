import {W,H,ROAD,PLAYER,COLORS} from "./config.js";
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d")}
 draw(traffic,playerLane,frame,score){
  const c=this.ctx;c.clearRect(0,0,W,H);c.fillStyle=COLORS.grass;c.fillRect(0,0,W,H);
  c.fillStyle="#777e82";c.fillRect(0,105,W,330);c.fillStyle=COLORS.road;c.fillRect(0,120,W,300);
  c.fillStyle="#e9e1c9";c.fillRect(0,120,W,4);c.fillRect(0,416,W,4);
  c.setLineDash([30,25]);c.lineWidth=3;c.strokeStyle=COLORS.line;
  for(const y of [220,320]){c.beginPath();c.moveTo(-(frame*5%55),y);c.lineTo(W,y);c.stroke()}c.setLineDash([]);
  for(let x=-(frame*3%85);x<W;x+=85){c.fillStyle="#e5c76d";c.fillRect(x,108,28,3);c.fillRect(x,429,28,3)}
  for(const car of traffic.cars)this.car(car.x,ROAD.lanes[car.lane],car.color,false);
  this.car(PLAYER.x,ROAD.lanes[playerLane],COLORS.player,true);
  c.fillStyle="#ffffffb8";c.font="bold 17px system-ui";c.textAlign="left";c.fillText("SCORE "+Math.round(score),20,42);
 }
 car(x,y,color,hero){
  const c=this.ctx;c.save();c.translate(x,y);
  c.fillStyle="#101722";c.beginPath();c.roundRect(-PLAYER.length/2+2,-17+4,PLAYER.length,34,8);c.fill();
  c.fillStyle=color;c.beginPath();c.roundRect(-PLAYER.length/2,-17,PLAYER.length,34,8);c.fill();
  c.fillStyle=hero?"#173d38":"#3a485a";c.beginPath();c.roundRect(-12,-12,28,24,5);c.fill();
  c.fillStyle="#d9edf4";c.fillRect(-8,-10,21,4);
  c.fillStyle="#f8e9a7";c.fillRect(PLAYER.length/2-5,-12,4,7);c.fillRect(PLAYER.length/2-5,5,4,7);
  c.fillStyle="#e66b70";c.fillRect(-PLAYER.length/2+1,-12,4,7);c.fillRect(-PLAYER.length/2+1,5,4,7);
  c.restore();
 }
}
