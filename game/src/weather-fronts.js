// 12 weather fronts rotate every round: wind bends ranged shots, squalls
// feed the tide, glass calms steady aim — forecast reads the sky too.
TB.WEATHERS = [
 {name:'Glass Calm',icon:'🪞',hit:+8,dmg:0,rule:'+8% hit for everyone'},
 {name:'Tailwind',icon:'🍃',hit:+4,dmg:+2,rule:'ranged +2 dmg, +4% hit'},
 {name:'Headwind',icon:'🌬',hit:-10,dmg:0,rule:'ranged -10% hit'},
 {name:'Squall',icon:'🌧',hit:-6,dmg:+2,rule:'-6% hit, splash +2, tide bites harder'},
 {name:'Salt Fog',icon:'🌫',hit:-12,dmg:0,rule:'-12% hit, backstabs +3'},
 {name:'Ember Drift',icon:'🔥',hit:0,dmg:+3,rule:'ember vents burn +3'},
 {name:'Moon Pull',icon:'🌙',hit:0,dmg:0,rule:'tide tricks cost no cooldown'},
 {name:'Gull Storm',icon:'🕊',hit:-4,dmg:+1,rule:'gulls harass: -4% hit, +1 dmg'},
 {name:'Low Sun',icon:'🌇',hit:+6,dmg:0,rule:'high ground +6% hit'},
 {name:'Cold Snap',icon:'❄',hit:0,dmg:0,rule:'flooded tiles freeze: no slow'},
 {name:'Storm Surge',icon:'⛈',hit:-8,dmg:+3,rule:'-8% hit, +3 dmg, sea is angry'},
 {name:'Bell Hush',icon:'🔕',hit:+10,dmg:-1,rule:'+10% hit, -1 dmg, clear forecast'}];
TB.weatherFor = function(state){return TB.WEATHERS[(state.seed+state.mapIndex*5+state.round-1)%12];};
TB.weatherHitMod = function(state,attacker,defender){
  const w=TB.weatherFor(state);let m=w.hit;
  if(w.name==='Low Sun'&&TB.tileAt(state,attacker.x,attacker.y).elevation>TB.tileAt(state,defender.x,defender.y).elevation)m+=6;
  return m;};
TB.weatherDmgMod = function(state,attacker){
  const w=TB.weatherFor(state);
  if(w.name==='Tailwind'&&attacker.range<3)return 0;
  return w.dmg;};
TB.announceWeather = function(state){
  const w=TB.weatherFor(state);
  TB.log(state,w.icon+' Weather: '+w.name+' — '+w.rule);return w;};
