// THE RULE: every round the sea rises one elevation band. Flooded tiles
// drown for 6, halve movement, and the warning band is painted before it hits.
TB.TIDE_DAMAGE = 6;
TB.isFlooded = function(state,tile){return tile.elevation <= state.tide;};
TB.isWarning = function(state,tile){return tile.elevation === state.tide+1;};
TB.moveCost = function(state,tile){return TB.TERRAINS[tile.terrain].cost + (TB.isFlooded(state,tile)?2:0);};
TB.reachableTiles = function(state, unit){
  const seen = new Map([[unit.x+','+unit.y,0]]), queue = [{x:unit.x,y:unit.y,c:0}], out = [];
  const occupied = new Set(state.units.filter(u=>u.hp>0&&u!==unit).map(u=>u.x+','+u.y));
  while(queue.length){const cur = queue.shift();
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=cur.x+dx,y=cur.y+dy;
      if(x<0||y<0||x>=TB.GRID_W||y>=TB.GRID_H||occupied.has(x+','+y)) continue;
      const c = cur.c + TB.moveCost(state, TB.tileAt(state,x,y));
      if(c<=unit.move && (seen.get(x+','+y)===undefined||c<seen.get(x+','+y))){
        seen.set(x+','+y,c); queue.push({x,y,c}); out.push({x,y,c});}}}
  return out;
};
TB.raiseTide = function(state){
  state.tide = Math.min(4, state.tide+1);
  for(const u of state.units.filter(u=>u.hp>0)){
    if(TB.isFlooded(state, TB.tileAt(state,u.x,u.y))){
      u.hp -= TB.TIDE_DAMAGE; state.floaters.push({x:u.x,y:u.y,text:'🌊 -'+TB.TIDE_DAMAGE,color:'#7fd4ff'});
      TB.log(state, u.name+' is caught by the tide (-'+TB.TIDE_DAMAGE+')');}}
  TB.log(state, '🔔 The bell tolls — tide rises to band '+state.tide+'!');
};
