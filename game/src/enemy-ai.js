// Enemy AI that reads the same tide you do: foes flee flooded bands,
// hunt the weakest hero, and prefer high ground before striking.
TB.enemyPhase = function(state){
  for(const foe of state.units.filter(u=>u.side==='foe'&&u.hp>0)){
    const heroes = state.units.filter(u=>u.side==='hero'&&u.hp>0);
    if(!heroes.length) break;
    heroes.sort((a,b)=>a.hp-b.hp);
    const target = heroes.find(h=>h.taunting) || heroes[0]; // taunt wall pulls aggro
    if(TB.distance(foe,target) > foe.range){
      const options = TB.reachableTiles(state, foe);
      options.sort((a,b)=>{
        const score = p => TB.distance(p,target)*3
          + (TB.isFlooded(state,TB.tileAt(state,p.x,p.y))?8:0)
          + (TB.isWarning(state,TB.tileAt(state,p.x,p.y))?3:0)
          - TB.tileAt(state,p.x,p.y).elevation;
        return score(a)-score(b);});
      if(options.length){foe.x=options[0].x; foe.y=options[0].y;}
    }
    if(TB.distance(foe,target) <= foe.range) TB.attack(state, foe, target, 0);
  }
};
TB.turnOrder = function(state){
  return state.units.filter(u=>u.hp>0).slice().sort((a,b)=>b.spd-a.spd);
};
TB.checkEnd = function(state){
  const foes = state.units.some(u=>u.side==='foe'&&u.hp>0);
  const heroes = state.units.some(u=>u.side==='hero'&&u.hp>0);
  if(!heroes) state.phase='defeat';
  else if(!foes){state.score += 500 + Math.max(0, 300-state.round*40);
    state.phase = state.mapIndex>=TB.CAMPAIGN_MAPS-1 ? 'victory' : 'mapclear';}
  return state.phase;
};
