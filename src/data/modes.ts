import type { Mode } from '../types'
export const modeConfig:Record<Mode,{timer:number;hintCost:number;maxHints:number;properties:boolean;placement:boolean;penaltyMultiplier:number}>={
 tutorial:{timer:0,hintCost:0,maxHints:99,properties:false,placement:false,penaltyMultiplier:0},
 easy:{timer:0,hintCost:0,maxHints:99,properties:false,placement:false,penaltyMultiplier:.5},
 medium:{timer:0,hintCost:.5,maxHints:99,properties:false,placement:true,penaltyMultiplier:1},
 hard:{timer:1500,hintCost:1,maxHints:2,properties:true,placement:true,penaltyMultiplier:1},
 extreme:{timer:900,hintCost:0,maxHints:0,properties:true,placement:true,penaltyMultiplier:2},
}
export const modeRank:Record<Mode,number>={tutorial:0,easy:1,medium:2,hard:3,extreme:4}
