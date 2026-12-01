import {scriptEvents} from '../host_api/event_router.js';
/** Cookery Guidebook API v1 publisher. Does not import or overwrite Cookery files.
 * Built into Grilling: no separate pack, world writes, itemUse hooks, or extra guidebook.
 */
export const EVENTS = Object.freeze({
  ready: 'kaleidoscope_cookery:guidebook_ready', ping: 'kaleidoscope_cookery:guidebook_ping',
  begin: 'kaleidoscope_cookery:guidebook_begin', chunk: 'kaleidoscope_cookery:guidebook_chunk',
  end: 'kaleidoscope_cookery:guidebook_end'
});
export const SOURCE = 'kg_grilling';
export const REVISION = 'kg-guide-a3-28155';
export const CHUNK_SIZE = 1600;
const PACKETS_PER_TICK = 2;
const MAX_PACKETS = 514;
export function installPublisher(system, loadMessages, warn = console.warn) {
  if (!system?.afterEvents?.scriptEventReceive || typeof system.sendScriptEvent !== 'function')
    throw new TypeError('Stable Script Events are required.');
  if (typeof loadMessages !== 'function') throw new TypeError('A guide packet loader is required.');
  let messages;
  let active = false, disposed = false, lastSent = -Infinity;
  let successfulTransfers = 0, sendFailures = 0, runningHandle;
  const scheduled = new Set();
  const later = (fn, ticks) => {
    const handle = system.runTimeout(() => { scheduled.delete(handle); if (!disposed) fn(); }, ticks);
    scheduled.add(handle); return handle;
  };
  function transmit() {
    if (disposed || active || system.currentTick - lastSent < 120) return false;
    active = true;
    if (messages) {send(); return true;}
    Promise.resolve().then(loadMessages).then(loaded => {
      if (disposed) return;
      if (!Array.isArray(loaded) || loaded.length < 3 || loaded.length > MAX_PACKETS)
        throw new TypeError('Pre-encoded guide messages are required.');
      messages = loaded;
      send();
    }).catch(publishFailed);
    return true;
  }
  function publishFailed(error) {
    active = false;
    if (disposed) return;
    sendFailures++;
    warn(`[Grilling guide] Publish failed: ${String(error)}`);
    if (sendFailures <= 2) later(transmit, 40);
  }
  function send() {
    let cursor = 0;
    const step = () => {
      if (disposed) {active = false; return;}
      try {
        // A 512-chunk transfer has 514 packets including begin/end; at two per tick it takes 257 ticks.
        for (let n = 0; n < PACKETS_PER_TICK && cursor < messages.length; n++, cursor++) {
          const m = messages[cursor]; system.sendScriptEvent(m.id, m.message);
        }
        if (cursor < messages.length) runningHandle = later(step, 1);
        else {active = false; lastSent = system.currentTick; successfulTransfers++;}
      } catch (error) {
        publishFailed(error); // A new begin discards partial data safely.
      }
    };
    runningHandle = later(step, 1);
  }
  const receive = ev => {
    if (disposed || ev.id !== EVENTS.ready) return;
    try { if (Number(JSON.parse(String(ev.message ?? '')).api) === 1) transmit(); }
    catch { /* Ignore unrelated/malformed ready events. */ }
  };
  const unsubscribe=scriptEvents(system)('guide-publisher',receive);
  const ping = () => {
    try { system.sendScriptEvent(EVENTS.ping, JSON.stringify({api: 1, source: SOURCE})); }
    catch (error) { warn(`[Grilling guide] Ping failed: ${String(error)}`); }
  };
  for (const ticks of [1, 40, 200]) later(ping, ticks);
  return Object.freeze({
    // Preparation fields remain zero for older diagnostics; packets are already built at pack generation.
    getStatus: () => ({active, disposed, successfulTransfers, sendFailures, preparing:false,
      preparationBuilds: 0, preparationSlices: 0, preparationSteps: 0, maxPreparationSliceMs: 0,
      messageCount: messages?.length ?? 0,
      acknowledgementAvailable: false}),
    dispose: () => {
      if (disposed) return; disposed = true; active = false;
      unsubscribe();
      for (const h of scheduled) system.clearRun(h);
      scheduled.clear(); if (runningHandle != null) system.clearRun(runningHandle);
    }
  });
}
