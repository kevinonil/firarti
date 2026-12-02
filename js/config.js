export const W=960,H=540;
export const ROAD={left:0,right:W,top:120,bottom:420,lanes:[170,270,370]};
export const PLAYER={x:235,length:62,width:34};
export const TRAFFIC={
 countPerLane:8,length:58,width:32,
 minGap:94,recycleGap:112,
 // IDM parameters are expressed in the simulation's pixel-per-frame units.
 idm:{desiredTimeHeadway:4.2,minimumGap:82,maxAcceleration:.16,comfortableBrake:.32,exponent:4},
 mobil:{frontSafeGap:126,rearSafeGap:118,minimumGain:.12,laneChangeChance:.012}
};
export const RL={alpha:.14,gamma:.94,epsilonStart:1,epsilonMin:.035,epsilonDecay:.997};
export const COLORS={road:"#303946",grass:"#20392f",line:"#d7dce2",player:"#70e1c1"};
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
