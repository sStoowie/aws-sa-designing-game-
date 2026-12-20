import type { Mode } from '../types'
export const modeConfig:Record<Mode,{timer:number;hintCost:number;maxHints:number;properties:boolean;placement:boolean;penaltyMultiplier:number}>={
 tutorial:{timer:0,hintCost:0,maxHints:99,properties:false,placement:false,penaltyMultiplier:0},
 easy:{timer:0,hintCost:0,maxHints:99,properties:true,placement:true,penaltyMultiplier:1},
 medium:{timer:0,hintCost:0,maxHints:99,properties:true,placement:true,penaltyMultiplier:1},
 hard:{timer:0,hintCost:0,maxHints:99,properties:true,placement:true,penaltyMultiplier:1},
 extreme:{timer:0,hintCost:0,maxHints:99,properties:true,placement:true,penaltyMultiplier:1},
}
export const modeRank:Record<Mode,number>={tutorial:0,easy:1,medium:2,hard:3,extreme:4}
