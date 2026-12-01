import {getWorldProperty,getWorldPropertyIds,setWorldProperty as writeWorldProperty} from './persist.js';

// Only Grilling's indexed keys use this writer. Cookery copies the shared persistence module.
const worldIndexes=new WeakMap();
function worldIndex(host){
 let entry=worldIndexes.get(host);
 if(!entry){entry={indexes:[],started:false,ready:false};worldIndexes.set(host,entry);}
 return entry;
}
export function indexWorldProperties(host,matches,onAdd){
 const keys=new Set();
 worldIndex(host).indexes.push({matches,onAdd,keys});
 return keys;
}
export function worldPropertyIndexReady(host){return worldIndexes.get(host)?.ready===true;}
function updateIndexes(indexes,key,exists){
 for(const {matches,onAdd,keys} of indexes){
  if(!matches(key))continue;
  if(!exists){keys.delete(key);continue;}
  if(keys.has(key))continue;
  keys.add(key);
  onAdd?.(key);
 }
}
export function startWorldPropertyIndex(host,system){
 const entry=worldIndex(host);
 if(entry.started)return;
 entry.started=true;
 system.runJob((function*(){
  try{
   for(const key of getWorldPropertyIds(host)){
    if(entry.indexes.some(index=>index.matches(key))&&getWorldProperty(host,key)!==undefined)updateIndexes(entry.indexes,key,true);
    yield;
   }
   entry.ready=true;
  }catch(error){console.warn('[Grilling saved property index] '+error);}
 })());
}
export function setWorldProperty(host,key,value){
 const indexes=worldIndexes.get(host)?.indexes;
 let result;
 try{result=writeWorldProperty(host,key,value);}
 catch(error){
  // The native setter can throw after applying the write.
  if(indexes?.some(index=>index.matches(key)))try{updateIndexes(indexes,key,getWorldProperty(host,key)!==undefined);}catch{}
  throw error;
 }
 if(indexes)updateIndexes(indexes,key,value!==undefined);
 return result;
}
