// Combat with a full forecast: every number shown before you commit —
// elevation, cover, backstab, flood, and the exact reason a hit can miss.
TB.distance = function(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);};
TB.forecast = function(state, attacker, defender, slot){
  const skill = TB.skillInfo(attacker, slot||0);
  const aTile = TB.tileAt(state,attacker.x,attacker.y), dTile = TB.tileAt(state,defender.x,defender.y);
  const high = aTile.elevation>dTile.elevation ? 3 : 0;
  const cover = TB.TERRAINS[dTile.terrain].def;
  const backstab = attacker.id==='rogue'&&defender.y<attacker.y ? 6 : 0;
  const flooded = TB.isFlooded(state,dTile) ? 2 : 0;
  const dmg = Math.max(1, Math.round(attacker.atk*skill.power)+high+backstab+flooded-cover);
  const hit = Math.max(55, Math.min(100, 90 + high*2 - cover*4 - (TB.isFlooded(state,aTile)?15:0)));
  return {dmg, hit, high, cover, backstab, flooded, skill,
    lines:[skill.name+': '+dmg+' dmg · '+hit+'% hit',
      (high?'▲ high ground +'+high+'  ':'')+(backstab?'🗡 backstab +'+backstab+'  ':'')+
      (flooded?'🌊 flooded target +'+flooded+'  ':'')+(cover?'🛡 '+TB.TERRAINS[dTile.terrain].name+' cover -'+cover:'no cover')]};
};
TB.attack = function(state, attacker, defender, slot){
  const f = TB.forecast(state, attacker, defender, slot);
  if(Math.random()*100 > f.hit){state.floaters.push({x:defender.x,y:defender.y,text:'MISS',color:'#fff'});
    TB.log(state, attacker.name+' misses '+defender.name+' ('+f.hit+'% — cover/elevation)'); return f;}
  defender.hp -= f.dmg;
  state.floaters.push({x:defender.x,y:defender.y,text:'-'+f.dmg,color:'#ffd23f',big:f.dmg>=14});
  state.bursts.push({x:defender.x,y:defender.y,t:0});
  TB.log(state, attacker.name+' '+f.skill.name+' → '+defender.name+' -'+f.dmg+(defender.hp<=0?' ☠ slain!':''));
  if(defender.hp<=0 && defender.side==='foe') state.score += 100 + (defender.rank||0)*50;
  if(slot===1){for(const u of state.units.filter(u=>u.hp>0&&u.side!==attacker.side&&TB.distance(u,defender)===1)){
    u.hp-=4; state.floaters.push({x:u.x,y:u.y,text:'-4 splash',color:'#ffb37f'});}}
  return f;
};
TB.useTideTrick = function(state, hero){
  if(hero.id==='mage'){state.tide=Math.max(-1,state.tide-1);TB.log(state,'🌊 Raise the Sea inverted — tide pushed back!');}
  else if(hero.id==='cleric'){for(const h of state.units.filter(u=>u.side==='hero'&&u.hp>0))h.hp=Math.min(h.maxHp,h.hp+8);
    TB.log(state,'🔔 Dry Sanctuary: party +8 HP');}
  else{for(const h of state.units.filter(u=>u.side==='hero'&&u.hp>0))h.move+=1;
    TB.log(state,'💨 '+hero.skills[2]+': party +1 move this map');}
  state.floaters.push({x:hero.x,y:hero.y,text:hero.skills[2]+'!',color:'#aef2c0'});
};
