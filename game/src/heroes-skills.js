// Six heroes, three actions each (18 skills): strike, signature, tide trick.
TB.HEROES = [
 {id:'warden',name:'Warden',glyph:'W',color:'#3b6ea5',hp:34,move:4,range:1,atk:9,spd:6,skills:['Bell Slam','Taunt Wall','High Ground Oath']},
 {id:'archer',name:'Archer',glyph:'A',color:'#4d8f3a',hp:24,move:5,range:4,atk:8,spd:9,skills:['Gull Shot','Rain of Hooks','Kite the Tide']},
 {id:'mage',name:'Tide Mage',glyph:'M',color:'#7a4fa3',hp:22,move:4,range:3,atk:11,spd:7,skills:['Brine Bolt','Whirlpool','Raise the Sea']},
 {id:'cleric',name:'Bell Cleric',glyph:'C',color:'#c9a227',hp:26,move:4,range:2,atk:6,spd:8,skills:['Smite','Mend','Dry Sanctuary']},
 {id:'rogue',name:'Reef Rogue',glyph:'R',color:'#b04a3a',hp:25,move:6,range:1,atk:10,spd:11,skills:['Backstab','Vanish','Slipstream']},
 {id:'lancer',name:'Pier Lancer',glyph:'L',color:'#2a8f8a',hp:30,move:5,range:2,atk:9,spd:8,skills:['Pierce','Charge','Anchor Throw']}];
TB.skillInfo = function(hero, slot){
  const table = {0:{power:1,range:hero.range,cd:0,desc:'basic strike'},
    1:{power:1.7,range:hero.range+1,cd:3,desc:'signature, splash 1 tile'},
    2:{power:0,range:0,cd:4,desc:'tide trick'}};
  return {...table[slot], name:hero.skills?hero.skills[slot]:'Strike'};
};
TB.spawnHeroes = function(){return TB.HEROES.map((h,i)=>({...h,side:'hero',x:1+(i%3)*2,y:6+Math.floor(i/3),maxHp:h.hp,acted:false,moved:false,cd:[0,0,0]}));};
