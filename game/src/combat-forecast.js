// Combat with a full forecast + differentiated skill effects: rain of
// hooks, whirlpool pull, charge shove, taunt shield, mend, vanish —
// every number and miss reason shown before you commit.
TB.distance = function(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);};
TB.dealDamage = function(state, target, amount, label){
  let left = amount;
  if(target.shield>0){const absorbed=Math.min(target.shield,left);
    target.shield-=absorbed; left-=absorbed;
    if(absorbed) state.floaters.push({x:target.x,y:target.y,text:'🛡-'+absorbed,color:'#9fd8ff'});}
  target.hp -= left;
  state.floaters.push({x:target.x,y:target.y,text:'-'+amount+(label?' '+label:''),color:'#ffd23f',big:amount>=14});
  return left;
};
TB.forecast = function(state, attacker, defender, slot){
  const skill = TB.skillInfo(attacker, slot||0);
  const aTile = TB.tileAt(state,attacker.x,attacker.y), dTile = TB.tileAt(state,defender.x,defender.y);
  const high = aTile.elevation>dTile.elevation ? 3 : 0;
  const cover = TB.TERRAINS[dTile.terrain].def;
  const backstab = attacker.id==='rogue'&&defender.y<attacker.y ? 6 : 0;
  const flooded = TB.isFlooded(state,dTile) ? 2 : 0;
  const combo = TB.comboFor?TB.comboFor(state,attacker):null;
  const weather = TB.weatherFor?TB.weatherFor(state):null;
  const dmg = Math.max(1, Math.round(attacker.atk*skill.power)+high+backstab+flooded-cover+(combo?combo.bonus:0)+(TB.weatherDmgMod?TB.weatherDmgMod(state,attacker):0));
  const vanishPenalty = defender.vanished ? 30 : 0;
  const hit = Math.max(35, Math.min(100, 90 + high*2 - cover*4 - vanishPenalty - (TB.isFlooded(state,aTile)?15:0) + (TB.weatherHitMod?TB.weatherHitMod(state,attacker,defender):0)));
  return {dmg, hit, high, cover, backstab, flooded, skill,
    lines:[skill.name+': '+dmg+' dmg · '+hit+'% hit',
      (high?'▲ high ground +'+high+'  ':'')+(backstab?'🗡 backstab +'+backstab+'  ':'')+
      (flooded?'🌊 flooded target +'+flooded+'  ':'')+(combo?'🤝 '+combo.name+' +'+combo.bonus+'  ':'')+(weather?weather.icon+' '+weather.name+'  ':'')+(vanishPenalty?'👻 vanished -30%  ':'')+
      (cover?'🛡 '+TB.TERRAINS[dTile.terrain].name+' cover -'+cover:'no cover')+
      (skill.effect?'  · '+skill.desc:'')]};
};
TB.splashBurst = function(state,x,y,kind){state.bursts.push({x,y,t:0,kind:kind||'hit'});};
TB.attack = function(state, attacker, defender, slot){
  const f = TB.forecast(state, attacker, defender, slot);
  if(Math.random()*100 > f.hit){state.floaters.push({x:defender.x,y:defender.y,text:'MISS',color:'#fff',big:true});
    TB.log(state, attacker.name+' misses '+defender.name+' ('+f.hit+'% — cover/elevation)'); return f;}
  TB.dealDamage(state, defender, f.dmg);
  TB.splashBurst(state,defender.x,defender.y, slot===1?'signature':'hit');
  TB.log(state, attacker.name+' '+f.skill.name+' → '+defender.name+' -'+f.dmg+(defender.hp<=0?' ☠ slain!':''));
  if(defender.hp<=0 && defender.side==='foe') state.score += 100 + (defender.rank||0)*50;
  if(attacker.id==='cleric'&&slot===0) attacker.hp=Math.min(attacker.maxHp,attacker.hp+2);
  const foesNear = r => state.units.filter(u=>u.hp>0&&u.side!==attacker.side&&u!==defender&&TB.distance(u,defender)<=r);
  if(f.skill.effect==='rain'){ // Rain of Hooks: everything within 2 of the target
    for(const u of foesNear(2)){TB.dealDamage(state,u,Math.max(2,Math.round(f.dmg*0.6)),'🪝');
      TB.splashBurst(state,u.x,u.y,'rain'); if(u.hp<=0&&u.side==='foe')state.score+=100;}
    TB.log(state,'🪝 Rain of Hooks shreds the whole pack!');}
  if(f.skill.effect==='pull'){ // Whirlpool: splash + drag foes toward the centre
    for(const u of foesNear(2)){TB.dealDamage(state,u,6,'🌊'); TB.splashBurst(state,u.x,u.y,'splash');
      const dx=Math.sign(defender.x-u.x), dy=Math.sign(defender.y-u.y);
      const nx=u.x+(Math.abs(defender.x-u.x)>=Math.abs(defender.y-u.y)?dx:0);
      const ny=u.y+(Math.abs(defender.x-u.x)>=Math.abs(defender.y-u.y)?0:dy);
      if(!state.units.some(o=>o.hp>0&&o.x===nx&&o.y===ny)){u.x=nx;u.y=ny;}}
    TB.log(state,'🌊 Whirlpool drags foes into the deep!');}
  if(f.skill.effect==='push'&&defender.hp>0){ // Charge: shove away — maybe into the sea
    const dx=Math.sign(defender.x-attacker.x), dy=Math.sign(defender.y-attacker.y);
    const nx=defender.x+(Math.abs(defender.x-attacker.x)>=Math.abs(defender.y-attacker.y)?dx:0);
    const ny=defender.y+(Math.abs(defender.x-attacker.x)>=Math.abs(defender.y-attacker.y)?0:dy);
    if(nx>=0&&ny>=0&&nx<TB.GRID_W&&ny<TB.GRID_H&&!state.units.some(o=>o.hp>0&&o.x===nx&&o.y===ny)){
      defender.x=nx;defender.y=ny; TB.splashBurst(state,nx,ny,'splash');
      const t=TB.tileAt(state,nx,ny);
      TB.log(state,'🐎 Charge shoves '+defender.name+(TB.isFlooded(state,t)?' INTO THE SEA 🌊':' back')+'!');}}
  return f;
};
TB.useInstantSignature = function(state, hero){ // taunt wall / mend / vanish
  if(hero.id==='warden'){hero.shield=(hero.shield||0)+10; hero.taunting=true;
    for(const h of state.units.filter(u=>u.side==='hero'&&u.hp>0&&TB.distance(u,hero)===1)) h.shield=(h.shield||0)+6;
    state.floaters.push({x:hero.x,y:hero.y,text:'🛡 TAUNT WALL',color:'#9fd8ff',big:true});
    TB.splashBurst(state,hero.x,hero.y,'shield');
    TB.log(state,'🛡 Taunt Wall: Warden +10 shield, neighbours +6 — foes must hit the bell!');}
  else if(hero.id==='cleric'){const ally=state.units.filter(u=>u.side==='hero'&&u.hp>0)
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    ally.hp=Math.min(ally.maxHp,ally.hp+14);
    state.floaters.push({x:ally.x,y:ally.y,text:'🔔 +14 MEND',color:'#aef2c0',big:true});
    TB.splashBurst(state,ally.x,ally.y,'heal');
    TB.log(state,'🔔 Mend: '+ally.name+' +14 HP');}
  else if(hero.id==='rogue'){hero.vanished=true; hero.move+=2; hero.moved=false;
    state.floaters.push({x:hero.x,y:hero.y,text:'👻 VANISH',color:'#e8c8ff',big:true});
    TB.splashBurst(state,hero.x,hero.y,'vanish');
    TB.log(state,'👻 Vanish: foes -30% to hit the Rogue, +2 move');}
};
TB.useTideTrick = function(state, hero){
  const heroes = state.units.filter(u=>u.side==='hero'&&u.hp>0);
  if(hero.id==='mage'){state.tide=Math.max(-1,state.tide-1);
    TB.log(state,'🌊 Raise the Sea inverted — tide pushed back a band!');}
  else if(hero.id==='cleric'){for(const h of heroes)h.hp=Math.min(h.maxHp,h.hp+8);
    TB.log(state,'🔔 Dry Sanctuary: party +8 HP');}
  else if(hero.id==='warden'){for(const h of heroes)
      if(TB.tileAt(state,h.x,h.y).elevation>=3)h.shield=(h.shield||0)+6;
    TB.log(state,'▲ High Ground Oath: heroes on ▲3+ gain +6 shield');}
  else if(hero.id==='archer'){for(const h of heroes)h.range+=1;
    TB.log(state,'🏹 Kite the Tide: party +1 range');}
  else if(hero.id==='lancer'){const foes=state.units.filter(u=>u.side==='foe'&&u.hp>0)
      .sort((a,b)=>TB.distance(a,hero)-TB.distance(b,hero));
    if(foes.length){const foe=foes[0];
      for(let i=0;i<2;i++){const nx=foe.x+Math.sign(hero.x-foe.x), ny=foe.y;
        if(!state.units.some(o=>o.hp>0&&o.x===nx&&o.y===ny))foe.x=nx;}
      TB.splashBurst(state,foe.x,foe.y,'splash');}
    TB.log(state,'⚓ Anchor Throw drags the nearest foe closer!');}
  else{for(const h of heroes)h.move+=1;
    TB.log(state,'💨 Slipstream: party +1 move');}
  state.floaters.push({x:hero.x,y:hero.y,text:hero.skills[2]+'!',color:'#aef2c0',big:true});
  TB.splashBurst(state,hero.x,hero.y,'signature');
};
