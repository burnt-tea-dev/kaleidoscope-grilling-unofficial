import {resetPlayerPresentation,forgetPlayerPresentation} from '../core/player_props.js';
import {onBeforeBlockBreak} from '../core/events.js';
import {GRILL_ID} from "../eating_data_lookup.js";
import {SEASONING_BLOCK_IDS,isSeasoningBlockId as isSeasoningBlock} from "../seasoning/seasoning_contract_core.js";
import {captureBlockInteractionIntent,interactionIntentStillCurrent} from "../core/interaction_intent_adapter.js";
import {message} from "../core/actions.js";
import {handleGrill,scheduleGrillPlayerBreak,tickGrill} from "../grill/runtime.js";
import {bottleActionSnapshot,bottleActionStillCurrent,captureBottlePlacementInput,handleSeasoningBlock,scheduleNativeBottleBreak,scheduleNativeBottlePlacement,tickNativeBottleSupport,tryScheduleOffhandBottleInteraction} from "../seasoning/runtime.js";
import {system,world} from "@minecraft/server";
import {forgetFoodUse,forgetPlayerFood,tickPlayerFood} from "../food/runtime.js";
import {forgetEffectMovement,forgetPlayerEffects,tickPlayerEffects} from "../effect/runtime.js";
import {forgetPlayerSkewer,scheduleHandAction,scheduleSkewerAction,skewerAction} from "../skewer/runtime.js";
import {hideJavaEatingHud} from "../java_eating_hud_runtime.js";
import {forgetProjectileDodge} from "../projectile_dodge_runtime.js";
import {forgetHeavyMetalRescue} from "../heavy_metal_damage_runtime.js";
import {clearEffects} from "../effect_state_runtime.js";
import {forgetNumbVisual} from "../numb_visual_runtime.js";
import {captureWritableHand,getMainHand as heldMain,getOffHand} from "../core/player_io.js";
import {tickGrillDisplay} from "../grill_visual_runtime.js";
import {onBlockInteraction} from "../core/events.js";
import {tryScheduleBeefBoardOverride} from "../recipe/beef_board_runtime.js";
import {isInitialBlockPress} from "../grill/grill_input_core.js";
import {compactSkewerContainer} from "../skewer/hot_runtime.js";
import {interactionFailure} from "../core/interaction_feedback.js";
import {every,onlinePlayers} from "../core/scheduler.js";
import {readSlimeWorldFrame} from "../slime_frame_runtime.js";
const STORAGE_SORT_BLOCKS=new Set(['minecraft:chest','minecraft:trapped_chest','minecraft:barrel']);
const recentGrillBeforeInteractions=new Map();

function grillBlockKey(block){
 const {x,y,z}=block.location;
 return `${block.dimension.id}:${x},${y},${z}`;
}

function handleNativeGrillInteraction({block,player}){
 if(!block?.isValid||block.typeId!==GRILL_ID||!player?.isValid)return;
 const previous=recentGrillBeforeInteractions.get(player.id);
 if(previous?.tick===system.currentTick&&previous.block===grillBlockKey(block))return;
 let main,off;
 try{
  main=captureWritableHand(player,'main').before;
  off=captureWritableHand(player,'off').before;
 }catch{return}
 // The component callback has no event item or hand. Only a readable pair of
 // empty hands gives it an unambiguous main-hand intent.
 if(main!==undefined||off!==undefined)return;
 handleGrill(block,player,'main');
}

function handleCustomBlockInteraction(block,player,intent){
 if(!block||(block.typeId!==GRILL_ID&&!isSeasoningBlock(block.typeId)))return;
 if(!interactionIntentStillCurrent(player,intent)){message(player,'§7操作已取消：互動後手持物品已改變');return}
 if(block.typeId===GRILL_ID)handleGrill(block,player,intent.hand);
 else handleSeasoningBlock(block,player,intent.hand);
}

// Native use poses cancel with the use action; no global zero-pose reset may override
// the next held item. Release server bookkeeping as well when a player disconnects.
world.afterEvents.playerLeave.subscribe(({playerId})=>{
 recentGrillBeforeInteractions.delete(playerId);forgetPlayerPresentation(playerId);
 forgetPlayerFood(playerId);forgetPlayerEffects(playerId);forgetPlayerSkewer(playerId);
});

world.afterEvents.playerSpawn.subscribe(e=>{hideJavaEatingHud(e.player);forgetProjectileDodge(e.player);try{resetPlayerPresentation(e.player)}catch{};if(!e.initialSpawn){forgetHeavyMetalRescue(e.player.id);try{clearEffects(e.player)}catch{};forgetFoodUse(e.player.id);forgetEffectMovement(e.player.id);forgetNumbVisual(e.player.id)}});

world.beforeEvents.playerInteractWithEntity.subscribe(e=>{
 try{const action=skewerAction(e.player,e.itemStack??heldMain(e.player));if(!action)return;e.cancel=true;scheduleSkewerAction(e.player,action)}catch{}
});

// Stable Script API placement capture, including all materialized seasoning IDs.
system.beforeEvents.startup.subscribe(({blockComponentRegistry})=>{
 blockComponentRegistry.registerCustomComponent('kaleidoscope_grilling:grill_tick',{
  onTick({block}){if(block.isValid)tickGrillDisplay(block,tickGrill(block));},
  onPlayerInteract:handleNativeGrillInteraction
 });
 blockComponentRegistry.registerCustomComponent('senluo:grilling_bottle_place',{beforeOnPlayerPlace:scheduleNativeBottlePlacement,onTick(e){try{tickNativeBottleSupport(e.block)}catch(error){console.warn('[Grilling bottle support recovery] '+error)}}});
});

function handleBlockInteraction(e){
 if(e.block?.typeId===GRILL_ID&&e.player?.id)recentGrillBeforeInteractions.set(e.player.id,{block:grillBlockKey(e.block),tick:system.currentTick});
 if(e.cancel)return;
 const grillTarget=e.block.typeId===GRILL_ID,bottleTarget=isSeasoningBlock(e.block.typeId),customTarget=grillTarget||bottleTarget;
 let intent;
 if(customTarget){
  try{
   const main=captureWritableHand(e.player,'main').before,off=captureWritableHand(e.player,'off').before;
   // NeoForge skips ordinary block use when sneaking with either hand occupied.
   // Return before skewer/block cancellation so the original item can continue.
   if(e.player.isSneaking&&(main!==undefined||off!==undefined))return;
   // useWithoutItem runs on MAIN_HAND before an offhand item gets its turn.
   // The bottle consumes its main-hand branch even for invalid ingredients.
   // A Bedrock event item must not send that action straight to the off hand.
   intent=captureBlockInteractionIntent(e.player,bottleTarget?main:e.itemStack);
  }catch{e.cancel=true;return}
 }
 if(tryScheduleOffhandBottleInteraction(e))return;
 if(tryScheduleBeefBoardOverride(e))return;
 // Ordinary bottle use consumes the block action before hand-only threading.
 const skewerInput=!bottleTarget&&skewerAction(e.player,e.itemStack??heldMain(e.player));
 if(skewerInput){e.cancel=true;if(isInitialBlockPress(e.isFirstEvent))scheduleSkewerAction(e.player,skewerInput);return}
 const sortTarget=e.player.isSneaking&&!e.itemStack&&STORAGE_SORT_BLOCKS.has(e.block.typeId);
 if(!isInitialBlockPress(e.isFirstEvent)){if(customTarget||sortTarget)e.cancel=true;return}
 if(sortTarget){
  e.cancel=true;const p=e.player,loc={...e.block.location},dim=e.block.dimension;
  system.run(()=>{const b=dim.getBlock(loc),c=b?.getComponent('minecraft:inventory')?.container;if(!c)return;compactSkewerContainer(c,false)});return;
 }
 if(!customTarget)return;
 e.cancel=true;if(!intent)return;
 const p=e.player,loc={...e.block.location},dim=e.block.dimension,bottleCapture=isSeasoningBlock(e.block.typeId)?bottleActionSnapshot(e.block):undefined;
 scheduleHandAction(p,()=>{try{const target=dim.getBlock(loc);if(bottleCapture&&!bottleActionStillCurrent(target,bottleCapture))return;handleCustomBlockInteraction(target,p,intent)}catch(error){console.warn('[Grilling block action] '+error);try{interactionFailure(p,'§c操作未完成；請查看紀錄並核對原料')}catch{}}});
}

// Transfer bottle routing ahead of hand-only item actions. The general route
// excludes these targets, so a single bottle gesture has only one block owner.
onBlockInteraction('seasoning_bottle',handleBlockInteraction,{priority:0,blocks:SEASONING_BLOCK_IDS});
const isGrilling=id=>id?.startsWith('kaleidoscope_grilling:')===true;
onBlockInteraction('main',e=>{
 const blockId=e.block.typeId,itemId=e.itemStack?.typeId;
 if(!isGrilling(blockId)&&!isGrilling(itemId)){
  const offhandId=getOffHand(e.player)?.typeId;
  const canThread=offhandId==='minecraft:stick'&&!e.player.isSneaking;
  const canSort=e.player.isSneaking&&!itemId&&STORAGE_SORT_BLOCKS.has(blockId);
  if(!isGrilling(offhandId)&&!canThread&&!canSort&&!(itemId===undefined&&isGrilling(heldMain(e.player)?.typeId)))return;
 }
 if(!isSeasoningBlock(blockId))handleBlockInteraction(e);
},{priority:100});

// Keep the input/native pairing: the placer has no item or hand of its own.
onBlockInteraction('bottle_placement_input',captureBottlePlacementInput,{observe:true});

onBeforeBlockBreak('player/runtime.js:0',e=>{
 if(e.cancel)return;
 if(e.block.typeId===GRILL_ID){scheduleGrillPlayerBreak(e);return}
 scheduleNativeBottleBreak(e);
});

every('players',()=>{
 const slimeFrame=readSlimeWorldFrame(world);
 for(const player of onlinePlayers())try{tickPlayerFood(player,slimeFrame);tickPlayerEffects(player);}catch{}
},1);
