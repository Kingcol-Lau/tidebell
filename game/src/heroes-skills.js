// Six heroes x three REAL skills (18): every signature does a different
// thing — taunt-shield, hook rain, whirlpool pull, mend, vanish, charge —
// and every tide trick bends the sea or the party in its own way.
TB.HEROES = [
 {id:'warden',name:'Warden',glyph:'W',color:'#3b6ea5',hp:34,move:4,range:1,atk:9,spd:6,skills:['Bell Slam','Taunt Wall','High Ground Oath']},
 {id:'archer',name:'Archer',glyph:'A',color:'#4d8f3a',hp:24,move:5,range:4,atk:8,spd:9,skills:['Gull Shot','Rain of Hooks','Kite the Tide']},
 {id:'mage',name:'Tide Mage',glyph:'M',color:'#7a4fa3',hp:22,move:4,range:3,atk:11,spd:7,skills:['Brine Bolt','Whirlpool','Raise the Sea']},
 {id:'cleric',name:'Bell Cleric',glyph:'C',color:'#c9a227',hp:26,move:4,range:2,atk:6,spd:8,skills:['Smite','Mend','Dry Sanctuary']},
 {id:'rogue',name:'Reef Rogue',glyph:'R',color:'#b04a3a',hp:25,move:6,range:1,atk:10,spd:11,skills:['Backstab','Vanish','Slipstream']},
 {id:'lancer',name:'Pier Lancer',glyph:'L',color:'#2a8f8a',hp:30,move:5,range:2,atk:9,spd:8,skills:['Pierce','Charge','Anchor Throw']}];
// effect: splash | rain | pull | push | instant-shield | instant-mend | instant-vanish
TB.SKILL_DEFS = {
 warden:[{power:1,cd:0,desc:'slam, +3 on high ground'},
         {power:0,cd:3,effect:'instant-shield',desc:'INSTANT: +10 shield, foes must hit you'},
         {power:0,cd:4,desc:'party on ▲3+ gains +6 shield'}],
 archer:[{power:1,cd:0,desc:'range 4 shot'},
         {power:1.3,cd:3,effect:'rain',desc:'target + foes within 2 take 60%'},
         {power:0,cd:4,desc:'party +1 range this round'}],
 mage:  [{power:1.1,cd:0,desc:'brine bolt, +2 vs flooded'},
         {power:1.6,cd:3,effect:'pull',desc:'splash 6 + drags foes in'},
         {power:0,cd:4,desc:'push the tide back one band'}],
 cleric:[{power:0.9,cd:0,desc:'smite, heals self 2 on hit'},
         {power:0,cd:3,effect:'instant-mend',desc:'INSTANT: mend weakest ally +14 HP'},
         {power:0,cd:4,desc:'dry sanctuary: party +8 HP'}],
 rogue: [{power:1,cd:0,desc:'+6 backstab from below'},
         {power:0,cd:3,effect:'instant-vanish',desc:'INSTANT: foes -30% hit, +2 move'},
         {power:0,cd:4,desc:'slipstream: party +1 move'}],
 lancer:[{power:1,cd:0,desc:'reach 2 pierce'},
         {power:1.5,cd:3,effect:'push',desc:'heavy hit + shove foe (into sea?)'},
         {power:0,cd:4,desc:'drag nearest foe 2 tiles closer'}]};
TB.skillInfo = function(hero, slot){
  const defs = TB.SKILL_DEFS[hero.id];
  if(!defs) return {power:1,range:hero.range,cd:0,desc:'strike',name:'Strike'};
  const d = defs[slot];
  return {power:d.power, cd:d.cd, effect:d.effect||null, desc:d.desc,
    range: slot===2?0:hero.range+(slot===1&&d.effect?1:0),
    name:hero.skills[slot]};
};
TB.spawnHeroes = function(){return TB.HEROES.map((h,i)=>({...h,side:'hero',x:1+(i%3)*2,y:6+Math.floor(i/3),maxHp:h.hp,acted:false,moved:false,cd:[0,0,0],shield:0,vanished:false}));};
