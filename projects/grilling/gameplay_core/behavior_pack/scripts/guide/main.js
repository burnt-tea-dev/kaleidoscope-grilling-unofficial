import { system } from '@minecraft/server';
import { installPublisher } from './publisher.js';
// Loaded once by Grilling scripts/main.js. The chapter UI belongs to Cookery.
try { installPublisher(system, () => import('./payload.js').then(module => module.GUIDE_MESSAGES)); }
catch (error) { console.warn(`[Grilling guide] Initialization failed: ${String(error)}`); }
