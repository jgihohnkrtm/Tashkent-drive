const assert = require('node:assert/strict');
const C = require('../core.js');
const state = C.fresh();
const st = C.stats(C.cars[0], state.owned.city);
let player = { speed:0, yaw:0, steer:0 };
function simulate(input, seconds, hz=120) {
  for (let i=0;i<seconds*hz;i++) C.physics(player,input,st,1/hz);
}
simulate({down:true},2); assert(player.speed < -4); assert.equal(C.drivetrain(player.speed,st,true).gear,'R');
simulate({up:true},4); assert(player.speed > 0);
simulate({down:true},4); assert(player.speed < 0);
simulate({brake:true},2); assert.equal(player.speed,0);
simulate({up:true,right:true},1); assert(player.yaw < 0);
for(const hz of [30,60,120,240]) {player={speed:0,yaw:0,steer:0}; simulate({down:true},1,hz);assert(player.speed < -2.5);}
assert(C.buy(state,'metro')); assert.equal(state.money,400); assert.equal(state.active,'metro');
assert(!C.buy(state,'atlas')); assert(!C.buy(state,'metro'));
assert(C.tune(state,'metro','engine')); assert.equal(state.money,100); assert(C.stats(C.cars[1],state.owned.metro).hp > 132);
assert(!C.tune(state,'metro','engine'));
const loaded=C.normalize(JSON.parse(JSON.stringify(state))); assert.equal(loaded.active,'metro'); assert.equal(loaded.owned.metro.engine,1);assert.equal(loaded.money,100);
console.log('All physics, purchase, tuning and persistence regression checks passed.');

// Version 3: directional damage, engine failure, backwards compatibility and repair.
const d = C.cleanDamage();
const hit = C.impact(d,22,0,2,1350);
assert.equal(hit.part,'front'); assert(d.front<50); assert(d.engine<60);
assert.equal(d.rear,100); assert.equal(d.left,100);
C.impact(d,15,2,0,1350);
assert(d.left<100); assert(d.tires<90);
state.owned.metro.damage=d;
assert.deepEqual(C.normalize(JSON.parse(JSON.stringify(state))).owned.metro.damage,d);
const legacy=JSON.parse(JSON.stringify(state));delete legacy.owned.metro.damage;
assert.equal(C.health(C.normalize(legacy).owned.metro.damage),100);
let broken=C.cleanDamage();for(let i=0;i<4;i++)C.impact(broken,24,0,2);
assert.equal(broken.engine,0);
let failed={speed:0,yaw:0,steer:0};
for(let i=0;i<240;i++)C.physics(failed,{up:true},{...st,condition:broken.engine},1/120);
assert.equal(failed.speed,0);
let healthy={speed:0,yaw:0,steer:0};for(let i=0;i<240;i++)C.physics(healthy,{up:true},{...st,condition:100},1/120);
assert(healthy.speed>0);
const clean=C.cleanDamage();assert.equal(C.health(clean),100);
console.log('V3 directional damage, breakdown, repair and save migration passed.');

// WebGL uses column-major 4x4 transforms independent of street count.
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const T=[1,0,0,0,0,1,0,0,0,0,1,0,3,4,5,1];
const S=[2,0,0,0,0,3,0,0,0,0,4,0,0,0,0,1];
assert.deepEqual(Array.from(C.multiply4(I,T)),T);
assert.deepEqual(Array.from(C.multiply4(T,I)),T);
assert.deepEqual(Array.from(C.multiply4(S,T)),[2,0,0,0,0,3,0,0,0,0,4,0,6,12,20,1]);
assert(C.multiply4(S,T).every(Number.isFinite));
console.log('WebGL camera matrix tests passed.');
