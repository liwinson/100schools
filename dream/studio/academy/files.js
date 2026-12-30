// A second packaging target for the exact same rooms. Only the offline
// artifact includes this local, lazy, in-memory asset reader.
export function asset(name){
   return globalThis.DreamOffline?.(name)||'./'+name;
}
