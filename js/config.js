export const W=960,H=540;
export const ROAD={top:120,bottom:420,lanes:[170,270,370]};
export const PLAYER={x:235,length:62,width:34};
export const TRAFFIC={length:58,width:32,spacing:190,defaultCount:5};
export const RL={alpha:.16,gamma:.94,epsilonStart:1,epsilonMin:.025,epsilonDecay:.992};
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));