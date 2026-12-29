import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const bytes = readFileSync(new URL("./tea.wasm", import.meta.url));
const mod = new WebAssembly.Module(bytes);
assert.deepEqual(WebAssembly.Module.imports(mod), []);
const p = new WebAssembly.Instance(mod, {}).exports;
p.__wasm_call_ctors?.();
let assertions = 0;
const eq = (a, b) => { assert.equal(a, b); assertions++; };

eq(p.tea_abi(0), 1);
for (const start of [-600, -1, 0, 1, 1200]) {
  for (const end of [-320, -301, -300, -299, -1, 0, 1, 2400]) {
    for (const closed of [0, 1]) {
      eq(p.tea_phase(start, end, closed), closed ? 3 : start > 0 ? 0 : end > 0 ? 1 : end > -300 ? 2 : 3);
    }
  }
}
for (let scope = -1; scope <= 3; scope++) {
  for (let role = -1; role <= 4; role++) {
    for (const invited of [0,1]) for (const owner of [0,1]) {
      const allowed = role >= 0 && role <= 3 &&
        (scope === 0 || (role > 0 && (scope === 1 || (scope === 2 && (role === 3 || owner || invited)))));
      eq(p.tea_access(scope, invited, role, owner), Number(Boolean(allowed)));
      for (let phase = -1; phase <= 4; phase++) {
        eq(p.tea_can_post(role, Number(Boolean(allowed)), phase),
          Number(Boolean(allowed && role && (phase === 1 || phase === 2))));
      }
    }
  }
}
for (const role of [-1, 0, 1, 2, 3, 4]) {
  for (const owner of [0, 1]) {
    const manage = role === 3 || (owner === 1 && [1, 2].includes(role));
    eq(p.tea_manage(role, owner), Number(manage));
    eq(p.tea_recap(role, owner, 0), Number(manage || role === 2));
    eq(p.tea_recap(role, owner, 1), Number(role === 3));
    for (const invalid of [-1, 2]) eq(p.tea_recap(role, owner, invalid), 0);
  }
}
for (const room of [-2147483648,-1,0,1,855999,856000,856001,879999,880000,880001,2147483647]) {
  for (const total of [-2147483648,-1,0,1,2975999,2976000,2976001,2999999,3000000,3000001,2147483647]) {
    for (const post of [-2147483648,-1,0,1,23999,24000,24001,2147483647]) {
      eq(p.tea_budget(room, total, post),
        Number(room >= 0 && total >= 0 && post >= 0 && post <= 24000 &&
          room + post <= 880000 && total + post <= 3000000));
    }
  }
}
const kb = bytes => Math.ceil(bytes / 1000);
eq(p.tea_budget(kb(879_999_000),kb(2_999_999_000),kb(1)),1);
eq(p.tea_budget(kb(879_999_001),kb(2_999_999_000),kb(1)),0);
eq(p.tea_budget(kb(879_999_000),kb(2_999_999_001),kb(1)),0);
for (const size of [-1,0,1,7999999,8000000,8000001,2147483647]) {
  for (const count of [-1,0,1,4,5,6]) {
    for (const total of [-1,0,size-1,size,23999999,24000000,24000001,2147483647]) {
      eq(p.tea_upload(size, count, total),
        Number(size >= 1 && size <= 8_000_000 && count >= 1 && count <= 5 && total >= size && total <= 24_000_000));
    }
  }
}
for (const minutes of [0,1,1440,1441]) eq(p.tea_duration(minutes),Number(minutes > 0 && minutes <= 1440));
for (let i=-1; i<=6; i++) {
  eq(p.tea_slot(i),[570,930,1290][i] ?? -1);
  eq(p.tea_order(i),[90,60,30,120,120,0][i] ?? 0);
  eq(p.tea_temperature(i),[80,95,100,80,95,45][i] ?? 0);
}
console.log("Tea House Blood ABI ·", assertions, "checks passed ·", bytes.length, "bytes · no host imports");
console.log("SHA-256", createHash("sha256").update(bytes).digest("hex"));
