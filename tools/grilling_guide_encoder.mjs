import {CHUNK_SIZE,EVENTS,REVISION,SOURCE} from '../projects/grilling/gameplay_core/behavior_pack/scripts/guide/publisher.js';

export function encodeMessages(payload) {
  if (!payload || payload.api !== 1 || payload.id !== 'kg_a1:grilling')
    throw new TypeError('Invalid Grilling guide payload.');
  const serialized = JSON.stringify(payload).replace(/[^\x20-\x7e]/g,
    char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
  const chunks = [];
  for (let offset = 0; offset < serialized.length; offset += CHUNK_SIZE)
    chunks.push(serialized.slice(offset, offset + CHUNK_SIZE));
  if (!chunks.length || chunks.length > 512) throw new RangeError('Guide exceeds v1 transfer capacity.');
  const envelope = {api: 1, source: SOURCE, id: payload.id, revision: REVISION};
  const messages = [
    {id: EVENTS.begin, message: JSON.stringify({...envelope, chunks: chunks.length})},
    ...chunks.map((chunk, index) => ({id: EVENTS.chunk, message: [SOURCE, payload.id, REVISION, index, chunk].join('\n')})),
    {id: EVENTS.end, message: JSON.stringify(envelope)}
  ];
  for (const {message} of messages) {
    if (message.length > 2048 || /[^\x00-\x7f]/.test(message))
      throw new RangeError('Unsafe Script Event message size.');
  }
  return messages;
}
