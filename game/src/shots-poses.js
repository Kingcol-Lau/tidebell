// Deterministic screenshot poses (?shot=cover|skill|tide|victory):
// cover packs grid + move range + target ring + forecast + turn order +
// tide warning into one frame, exactly what the brief asks to see.
TB.applyShotPose = function(state, pose){
  const heroes=state.units.filter(u=>u.side==='hero'), foes=state.units.filter(u=>u.side==='foe');
  if(pose==='victory'){state.mapIndex=4;state.arenaName='Last Bell';state.round=9;state.tide=3;
    state.score=4850;foes.forEach(f=>f.hp=0);heroes[4].hp=0;
    heroes.forEach((h,i)=>{if(h.hp>0)h.hp=Math.max(6,h.maxHp-i*4);});
    state.phase='victory';return;}
  // stage a mid-battle: tide already ate the low bands, warning band lit
  state.tide = pose==='tide'?2:1; state.round = pose==='tide'?5:3; state.score=1250;
  const spots=[[2,4],[4,5],[6,4],[3,6],[8,5],[5,6]];
  heroes.forEach((h,i)=>{h.x=spots[i][0];h.y=spots[i][1];h.hp=h.maxHp-[5,0,7,3,9,4][i];});
  const fspots=[[3,2],[5,3],[7,2],[8,3],[4,1],[9,4],[6,1]];
  foes.forEach((f,i)=>{if(fspots[i]){f.x=fspots[i][0];f.y=fspots[i][1];}f.hp=Math.max(4,f.maxHp-i*3);});
  heroes[0].acted=true; heroes[3].acted=true;
  state.selected=heroes[2]; state.skillSlot=pose==='skill'?1:0; // Tide Mage, Whirlpool
  const target=foes[1];
  state.forecast=TB.forecast(state,state.selected,target,state.skillSlot);
  state.floaters=[{x:target.x,y:target.y,text:'-17',color:'#ffd23f',big:true},
    {x:heroes[4].x,y:heroes[4].y,text:'🌊 -6',color:'#7fd4ff'}];
  state.bursts=[{x:target.x,y:target.y,t:0}];
  state.log=['🔔 The bell tolls — tide rises to band '+state.tide+'!',
    'Tide Mage Whirlpool → '+target.name+' -17 ☠ splash -4',
    '⚠ Orange tiles flood next round — climb or drown.'];
};
