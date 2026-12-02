import {RL,clamp} from "./config.js";
const KEY="firarti-ai-highway-v4";
export class QAgent{
 constructor(){this.q={};this.epsilon=RL.epsilonStart;this.load()}
 state(lane,cars,speed){
  const front=[999,999,999],rear=[999,999,999],relative=[0,0,0];
  for(const c of cars){const d=c.x-235;if(d>=0&&d<front[c.lane]){front[c.lane]=d;relative[c.lane]=c.speed-speed}else if(d<0&&-d<rear[c.lane])rear[c.lane]=-d}
  const bin=d=>d<78?0:d<135?1:d<230?2:d<390?3:4;
  const rel=v=>v<-.8?0:v>.8?2:1;
  const sb=speed<4?0:speed<6?1:speed<8?2:3;
  return [lane,...front.map(bin),...rear.map(bin),...relative.map(rel),sb].join(",");
 }
 values(s){if(!this.q[s])this.q[s]=[0,0,0,0,0];return this.q[s]}
 choose(s,explore=true){const v=this.values(s);if(explore&&Math.random()<this.epsilon)return Math.floor(Math.random()*5);let best=0;for(let i=1;i<5;i++)if(v[i]>v[best]+1e-9)best=i;return best}
 learn(s,a,reward,next,terminal=false){const q=this.values(s),target=reward+(terminal?0:RL.gamma*Math.max(...this.values(next)));q[a]+=RL.alpha*(target-q[a])}
 finishEpisode(){this.epsilon=Math.max(RL.epsilonMin,this.epsilon*RL.epsilonDecay)}
 save(){try{localStorage.setItem(KEY,JSON.stringify({q:this.q,epsilon:this.epsilon}))}catch{}}
 load(){try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d?.q&&typeof d.q==="object")this.q=d.q;if(Number.isFinite(d?.epsilon))this.epsilon=clamp(d.epsilon,RL.epsilonMin,1)}catch{}}
 clear(){this.q={};this.epsilon=RL.epsilonStart;try{localStorage.removeItem(KEY)}catch{}}
 get stateCount(){return Object.keys(this.q).length}
}