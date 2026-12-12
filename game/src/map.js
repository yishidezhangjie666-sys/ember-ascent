import {shuffle} from './random.js'
export function tower(rng){
  return ['BBB','BBE','STE','RBE','BEB','EST','BRB','EBB','RSR','K'].map((row,i)=>
    shuffle(rng,[...row]).map((type,lane)=>({type,lane,floor:i+1})))
}
export function reachable(run,node){
  return node.floor===run.path.length+1 &&
    (!run.path.length || node.type==='K'||Math.abs(node.lane-run.path.at(-1).lane)<=1)
}
export const rooms={B:'Battle',T:'Treasure',E:'Elite',S:'Shop',R:'Rest',K:'Boss'}
