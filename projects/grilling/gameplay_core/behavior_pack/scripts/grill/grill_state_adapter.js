import {getWorldProperty,setWorldProperty} from '../core/persist.js';
import {system,world} from '@minecraft/server';
import {stationContainer} from '../core/storage.js';
import {initialState,normalizeState} from '../core_logic.js';
import {PERSISTED_KEY as PersistedKey} from '../core/persist_keys.js';

function enc(n){return n<0?'m'+Math.abs(n):'p'+n}

export function grillStateKey(block){
 return PersistedKey.GRILL_STATE_PREFIX+block.dimension.id.replace(/[^a-z0-9]/gi,'_')+'_'+enc(block.x)+'_'+enc(block.y)+'_'+enc(block.z);
}

const states=new Map();
const CHECKPOINT_TICKS=20;
const LIT_STATE='kaleidoscope_grilling:lit';
const immediateFields=['phase','flips','seasoned','failed','lit'];

function stateEntry(key){
 let entry=states.get(key);
 if(!entry){
  const raw=getWorldProperty(world,key);
  if(raw!==undefined&&typeof raw!=='string')throw new Error('invalid persisted grill state');
  const state=raw===undefined?initialState():normalizeState(JSON.parse(raw));
  entry={state,saved:state,savedAt:system.currentTick};
  states.set(key,entry);
 }
 return entry;
}

export function readGrillState(block){
 const {state}=stateEntry(grillStateKey(block));
 return {...state,lit:block.permutation.getState(LIT_STATE)===true};
}

export function storeGrillState(block,value,{immediate=false}={}){
 const key=grillStateKey(block),state=normalizeState(value),now=system.currentTick;
 if(immediate){
  setWorldProperty(world,key,JSON.stringify(state));
  states.set(key,{state,saved:state,savedAt:now});
  return state;
 }
 const entry=stateEntry(key),saved=entry.saved;
 const changed=immediateFields.some(field=>state[field]!==saved[field])||
  state.seasonings.length!==saved.seasonings.length||state.seasonings.some((item,i)=>item!==saved.seasonings[i]);
 const clocksChanged=state.phaseTicks!==saved.phaseTicks||state.flipCooldown!==saved.flipCooldown||state.heatTicks!==saved.heatTicks;
 if(changed||(clocksChanged&&now-entry.savedAt>=CHECKPOINT_TICKS)){
  setWorldProperty(world,key,JSON.stringify(state));
  entry.saved=state;
  entry.savedAt=now;
 }
 entry.state=state;
 return state;
}

export function flushGrillState(block,state){
 const {saved}=stateEntry(grillStateKey(block));
 if(state.phaseTicks!==saved.phaseTicks||state.flipCooldown!==saved.flipCooldown||state.heatTicks!==saved.heatTicks||state.lit!==saved.lit)
  storeGrillState(block,state,{immediate:true});
}

export function clearGrillState(block){
 const key=grillStateKey(block);
 setWorldProperty(world,key);
 states.delete(key);
}

export function occupiedGrillSlots(block){
 const c=stationContainer(block);
 if(!c)throw new Error('Grill inventory unavailable; ticking paused');
 // Native occupancy does not clone every ItemStack just to count three slots.
 const empty=c.emptySlotsCount;
 if(c.size!==3||!Number.isInteger(empty)||empty<0||empty>3)throw new Error('Invalid grill inventory occupancy');
 return 3-empty;
}
