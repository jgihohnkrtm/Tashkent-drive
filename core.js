(function(g){
'use strict';
const cars=[
{id:'city',name:'City Mini',type:'HATCHBACK',price:0,hp:85,max:90,accel:4.2,brake:9,steer:1.42,mass:1050,shape:'hatch',color:'#e6eaf0',desc:'Ixcham va boshqarish oson.'},
{id:'metro',name:'Metro S',type:'SEDAN',price:1800,hp:132,max:110,accel:5.3,brake:10.2,steer:1.27,mass:1350,shape:'sedan',color:'#5389da',desc:'Shahar va kundalik sayohat uchun.'},
{id:'atlas',name:'Atlas X',type:'SUV',price:3400,hp:190,max:105,accel:5.0,brake:10.7,steer:1.14,mass:1840,shape:'suv',color:'#d0a164',desc:'Yuqori kuzov, kuchli va barqaror.'},
{id:'volt',name:'Volt E',type:'ELECTRIC',price:5100,hp:240,max:115,accel:7.2,brake:12.2,steer:1.36,mass:1700,shape:'electric',color:'#8ed8cb',desc:'Jim, tezkor elektr dvigatel.'},
{id:'falcon',name:'Falcon GT',type:'SPORT COUPÉ',price:8000,hp:320,max:130,accel:8.6,brake:13.8,steer:1.5,mass:1450,shape:'sport',color:'#e95359',desc:'Sportga xos past va yengil kuzov.'},
{id:'royal',name:'Royal LX',type:'LUXURY',price:11000,hp:280,max:120,accel:6.9,brake:12.5,steer:1.25,mass:1950,shape:'lux',color:'#333e50',desc:'Yirik premium sedan.'}
];
const colors=[['Pearl','#e6eaf0'],['Ocean','#5389da'],['Midnight','#333e50'],['Crimson','#e95359'],['Sand','#d0a164'],['Emerald','#3f997f'],['Lime','#b8e53f'],['Violet','#8972d9']];
const upgrades=[{key:'engine',name:'Dvigatel',desc:'Quvvat va tezlanish',base:300},{key:'brakes',name:'Tormoz',desc:'Tormozlash kuchi',base:260},{key:'tires',name:'Shinalar',desc:'Rul aniqligi va tutashuv',base:240}];

const cleanDamage=()=>({front:100,rear:100,left:100,right:100,engine:100,tires:100});
const makeConfig=c=>({color:c.color,engine:0,brakes:0,tires:0,rim:'silver',spoiler:false,damage:cleanDamage()});
function normalizeDamage(d){let v=cleanDamage();for(let k of Object.keys(v))if(Number.isFinite(d?.[k]))v[k]=Math.max(0,Math.min(100,d[k]));return v}
function health(d){return Math.round((d.front+d.rear+d.left+d.right+d.engine*2+d.tires)/7)}
function impact(d,speed,localX,localZ,mass=1300){let force=clamp((Math.abs(speed)-.65)*2.8*Math.sqrt(mass/1300),0,75);if(force<1)return {force:0,part:'front'};let part=Math.abs(localZ)>Math.abs(localX)*.85?(localZ>=0?'front':'rear'):(localX>=0?'left':'right');d[part]=clamp(d[part]-force,0,100);d.engine=clamp(d.engine-force*(part==='front'?.85:part==='rear'?.35:.42),0,100);d.tires=clamp(d.tires-force*(part==='left'||part==='right'?.65:.15),0,100);if(health(d)<13)d.engine=0;return {force,part}}

function fresh(){return {money:2200,owned:{city:makeConfig(cars[0])},active:'city',completed:0,km:0,mode:'tour',mission:0,sound:true,volume:.62,weather:'clear',night:false,quality:'auto',solar:true}}
function normalize(input){let s=fresh();if(!input||typeof input!=='object')return s;for(const k of ['money','completed','km','mission'])if(Number.isFinite(input[k]))s[k]=Math.max(0,input[k]);for(let c of cars){let v=input.owned?.[c.id];if(v){let conf=makeConfig(c);if(colors.some(x=>x[1]===v.color))conf.color=v.color;for(const u of upgrades)conf[u.key]=Math.max(0,Math.min(3,Math.floor(Number(v[u.key])||0)));if(['silver','black','gold'].includes(v.rim))conf.rim=v.rim;conf.spoiler=!!v.spoiler;conf.damage=normalizeDamage(v.damage);s.owned[c.id]=conf}}if(s.owned[input.active])s.active=input.active;if(['tour','delivery','parking','free','practice'].includes(input.mode))s.mode=input.mode;if(['clear','rain','fog'].includes(input.weather))s.weather=input.weather;if(['auto','low','high'].includes(input.quality))s.quality=input.quality;s.night=!!input.night;s.solar=input.solar!==false;s.sound=input.sound!==false;if(Number.isFinite(input.volume))s.volume=Math.min(1,Math.max(0,input.volume));return s}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),approach=(a,b,d)=>a<b?Math.min(a+d,b):Math.max(a-d,b);
function stats(c,v){return {...c,hp:Math.round(c.hp*(1+.12*v.engine)),max:Math.round(c.max*(1+.045*v.engine)),accel:c.accel*(1+.17*v.engine),brake:c.brake*(1+.13*v.brakes),steer:c.steer*(1+.12*v.tires)}}
function physics(p,inputs,stats,dt,grip=1){
 const {up,down,brake,left,right,practice=false,handbrake=false}=inputs;
 let v=p.speed,max=stats.max/3.6,reverse=6.6,drive=up&&!down,back=down&&!up;
 const dead=stats.condition!==undefined&&stats.condition<=0,traction=clamp(grip,.24,1.2);
 let engineFactor=(stats.condition===undefined?1:stats.condition/100);
 if(dead)v=approach(v,0,(1.8+Math.abs(v)*.13)*dt);
 else if(brake||up&&down)v=approach(v,0,stats.brake*1.35*traction*dt);
 else if(drive){if(v<0)v=approach(v,0,stats.brake*dt);else v+=stats.accel*(.26+.74*engineFactor)*(1-.58*clamp(v/max,0,1))*dt;}
 else if(back){if(v>0)v=approach(v,0,stats.brake*dt);else v-=Math.min(stats.accel*.7,4.4)*(.3+.7*engineFactor)*dt;}
 else v=approach(v,0,(.55+Math.abs(v)*.04)*dt);
 if(practice&&handbrake)v=approach(v,0,(1.8+Math.abs(v)*.1)*dt);
 v=clamp(v,-reverse,max*(.4+.6*engineFactor));if(!drive&&!back&&Math.abs(v)<.04)v=0;
 const desired=(left?1:0)+(right?-1:0);p.steer=approach(p.steer||0,desired,dt*4.8);
 const speed=Math.abs(v),turn=(.95+stats.steer*.5)*p.steer*Math.min(speed/2.2,1)/(1+speed*.045)*Math.sign(v);
 let wanted=practice&&handbrake&&speed>2?clamp(turn*1.55,-2.5,2.5):turn*traction;
 p.yawRate=approach(p.yawRate||0,wanted,dt*(practice&&handbrake?5.2:8.4));p.yaw+=p.yawRate*dt;
 const lateralTarget=practice?Math.sign(p.yawRate)*Math.min(Math.abs(p.yawRate)*speed*(handbrake?.58:.16),speed*.75):Math.sign(p.yawRate)*Math.min(Math.abs(p.yawRate)*speed*.055,speed*.11);
 p.slip=approach(p.slip||0,lateralTarget,dt*(practice&&handbrake?4.4:8)*traction);
 if(speed<.12){p.slip=approach(p.slip,0,dt*8);p.yawRate=approach(p.yawRate,0,dt*6)}
 p.speed=v;return p
}
function drivetrain(speed,st,throttle){let v=Math.abs(speed)*3.6;if(speed<-.07)return {gear:'R',rpm:Math.round(880+v*115)};if(v<.25)return {gear:'N',rpm:throttle?1600:850};const ratios=[.22,.39,.57,.77,1];let idx=ratios.findIndex(x=>v<=st.max*x);if(idx<0)idx=4;let lo=idx===0?0:ratios[idx-1]*st.max,hi=ratios[idx]*st.max;return {gear:String(idx+1),rpm:Math.round(clamp(1400+((v-lo)/(hi-lo))*4600+(throttle?200:0),850,6500))}}
function buy(s,id){let c=cars.find(c=>c.id===id);if(!c)return false;if(s.owned[id])return false;if(s.money<c.price)return false;s.money-=c.price;s.owned[id]=makeConfig(c);s.active=id;return true}
function tune(s,id,key){let o=s.owned[id],u=upgrades.find(u=>u.key===key);if(!o||!u||o[key]>=3)return false;let cost=u.base*(o[key]+1);if(s.money<cost)return false;s.money-=cost;o[key]++;return true}
const modes={tour:{name:'Shahar safari',desc:'7 manzilni kashf eting',reward:550},delivery:{name:'Yetkazib berish',desc:'Manzilga yeting va to‘xtang',reward:750},parking:{name:'Parking',desc:'Belgida aniq to‘xtash',reward:900},free:{name:'Erkin haydash',desc:'Shahar bo‘ylab bemalol',reward:0},practice:{name:'Drift arena',desc:'Yopiq virtual mashq maydoni',reward:0}};
function multiply4(a,b){const c=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let sum=0;for(let k=0;k<4;k++)sum+=a[k*4+j]*b[i*4+k];c[i*4+j]=sum}return c}
const api={multiply4,cars,colors,upgrades,makeConfig,cleanDamage,normalizeDamage,health,impact,fresh,normalize,stats,physics,drivetrain,buy,tune,modes,clamp,approach};if(typeof module!=='undefined')module.exports=api;g.DriveCore=api;
})(typeof window!=='undefined'?window:globalThis);
