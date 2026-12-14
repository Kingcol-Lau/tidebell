// THE BELL RINGS THE DROWNED BACK: a foe slain on low ground is not
// dead, only waiting. When the tide tolls, every foe that died at or
// below the warning band rises as a tide-wraith (10 kinds x 3 ranks =
// 30 wraith forms) and hunts again. Kill from ▲3 or higher — or on
// dry shrine stone — and the bell cannot hear it: silenced forever.
// Heroes standing high at the toll bank Bellcharge; 6 formations
// (all-hero shapes) pay out when held through a toll.
TB.WRAITH_FORMS = 30; // 10 foe kinds x 3 tide ranks, risen
TB.FORMATIONS = [
 ['Bell Tower','all 6 heroes on ▲3+',300],['Dry Choir','no hero flooded at the toll',200],
 ['Crescent','heroes in one row, sea at their backs',180],['Anchor Line','3 heroes adjacent in a line',150],
 ['High Five','5 heroes above the warning band',220],['Last Light','win a round on ▲4 only',400]];
TB.silencedForever = function(state, foe){ // high/dry kills the bell misses
  const t = TB.tileAt(state, foe.x, foe.y);
  return t.elevation >= 3 || t.terrain === 'shrine'; };
TB.tollBell = function(state){ // called after the tide rises each round
  let risen = 0;
  for(const u of state.units){
    if(u.side!=='foe' || u.hp>0 || u.risen || u.silenced) continue;
    if(TB.silencedForever(state,u)){ u.silenced = true;
      TB.log(state,'🔕 '+u.name+' silenced on high ground — the bell cannot ring it back.');
      state.score += 75; continue; }
    u.risen = true; u.wraith = true; u.hp = Math.ceil(u.maxHp*0.6);
    u.atk += 2; u.name = u.name.replace(/^Wraith /,'') + ' Wraith'; risen++;
    state.bursts.push({x:u.x,y:u.y,kind:'splash'});
    state.floaters.push({x:u.x,y:u.y,text:'RINGS BACK!',color:'#c8f4ff',big:true,dy:-30});
  }
  if(risen) TB.log(state,'🔔 The bell rings '+risen+' drowned foe(s) back as wraiths — kill from ▲3 to silence them!');
  // Bellcharge: high heroes bank charge at the toll, spent as +dmg
  for(const h of state.units.filter(u=>u.side==='hero'&&u.hp>0)){
    const e = TB.tileAt(state,h.x,h.y).elevation;
    if(e>=3){ h.bellcharge=(h.bellcharge||0)+1; h.hp=Math.min(h.maxHp,h.hp+2); } }
  const high = state.units.filter(u=>u.side==='hero'&&u.hp>0&&
    TB.tileAt(state,u.x,u.y).elevation>=3).length;
  if(high>=5){ state.score += 220;
    TB.log(state,'🏆 Formation HIGH FIVE held through the toll +220'); }
  return risen;
};
TB.bellchargeBonus = function(hero){ return Math.min(4,(hero&&hero.bellcharge)||0); };
