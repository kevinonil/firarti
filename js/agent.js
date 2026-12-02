import {RL,clamp} from "./config.js";
const storageKey="firarti-brain-v3-punishment";
export class QAgent{
 constructor(){this.q={};this.epsilon=RL.epsilonStart;this.load()}
 state(lane,traffic,speed){
  const front=[999,999,999],rear=[999,999,999];
  for(const c of traffic){const dx=c.x-235;if(dx>=0)front[c.lane]=Math.min(front[c.lane],dx);else rear[c.lane]=Math.min(rear[c.lane],-dx)}
  const bin=d=>d<100?0:d<220?1:d<390?2:3;
  const sb=speed<3.5?0:speed<5.5?1:2;
  return [lane,...front.map(bin),...rear.map(bin),sb];
 }
 values(s){const k=s.join(",");if(!this.q[k])this.q[k]=[0,0,0,0,0];return this.q[k]}
 choose(s,explore=true){const v=this.values(s);if(explore&&Math.random()<this.epsilon)return Math.floor(Math.random()*5);let best=0;for(let i=1;i<v.length;i++)if(v[i]>v[best]+1e-8)best=i;return best}
 learn(s,a,reward,next,terminal=false){const v=this.values(s),target=reward+(terminal?0:RL.gamma*Math.max(...this.values(next)));v[a]+=RL.alpha*(target-v[a])}
 finishEpisode(){this.epsilon=Math.max(RL.epsilonMin,this.epsilon*RL.epsilonDecay)}
 save(){try{localStorage.setItem(storageKey,JSON.stringify({q:this.q,epsilon:this.epsilon}))}catch{}}
 load(){try{const d=JSON.parse(localStorage.getItem(storageKey)||"null");if(d?.q&&typeof d.q==="object")this.q=d.q;if(Number.isFinite(d?.epsilon))this.epsilon=clamp(d.epsilon,RL.epsilonMin,1)}catch{}}
 clear(){this.q={};this.epsilon=RL.epsilonStart;localStorage.removeItem(storageKey)}
 get stateCount(){return Object.keys(this.q).length}
}
