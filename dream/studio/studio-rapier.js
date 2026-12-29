// The browser build resolves Rapier's ESM entry. Its Node main in 0.17.3 uses a different format.
import * as library from '@dimforge/rapier3d-compat';
const engine=typeof library.init==='function'?library:library.default;
export default engine;
