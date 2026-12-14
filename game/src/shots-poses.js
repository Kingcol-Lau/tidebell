// Deterministic screenshot poses, each a DIFFERENT arena and moment:
// cover = brief in one frame · skill = Whirlpool + hook-rain explosion on
// Salt Chapel · tide = band 3 drowning the board on Drowned Market ·
// victory = score wall with the surviving party. (?shot=cover|skill|tide|victory)
TB.stageBattle = function(state, mapIndex, seed, tide, round, score){
  const arena = TB.buildArena(mapIndex, seed);
  state.mapIndex=mapIndex; state.arenaName=arena.name; state.tiles=arena.tiles;
  state.tide=tide; state.round=round; state.score=score;
  return {heroes:state.units.filter(u=>u.side==='hero'),
          foes:state.units.filter(u=>u.side==='foe')};
};
TB.applyShotPose = function(state, pose){
  if(pose==='victory'){
    const {heroes,foes}=TB.stageBattle(state,4,7,3,9,4850);
    state.arenaName='Last Bell';
    foes.forEach(f=>f.hp=0); heroes[4].hp=0;
    heroes.forEach((h,i)=>{if(h.hp>0)h.hp=Math.max(6,h.maxHp-i*4);});
    state.phase='victory'; return;
  }
  if(pose==='skill'){ // Salt Chapel: signature explosion mid-pack
    const {heroes,foes}=TB.stageBattle(state,2,21,1,4,2140); state.arenaName='Salt Chapel';
    const spots=[[1,5],[3,6],[5,5],[2,7],[7,6],[9,5]];
    heroes.forEach((h,i)=>{h.x=spots[i][0];h.y=spots[i][1];h.hp=h.maxHp-[4,0,6,2,8,3][i];});
    heroes[0].shield=10; heroes[4].vanished=true;
    const fspots=[[4,3],[5,3],[6,3],[5,2],[7,2],[3,2],[8,3]];
    foes.forEach((f,i)=>{if(fspots[i]){f.x=fspots[i][0];f.y=fspots[i][1];}f.hp=Math.max(3,f.maxHp-10-i*2);});
    heroes[1].acted=true;
    state.selected=heroes[2]; state.skillSlot=1; // Tide Mage, Whirlpool
    const target=foes[1];
    state.forecast=TB.forecast(state,state.selected,target,1);
    state.bursts=[{x:target.x,y:target.y,kind:'signature'},
      {x:foes[0].x,y:foes[0].y,kind:'splash'},{x:foes[2].x,y:foes[2].y,kind:'splash'},
      {x:foes[3].x,y:foes[3].y,kind:'rain'},{x:heroes[0].x,y:heroes[0].y,kind:'shield'}];
    state.floaters=[{x:target.x,y:target.y,text:'-23 CRIT',color:'#ffd23f',big:true,dy:-34},
      {x:foes[0].x,y:foes[0].y,text:'-6 🌊',color:'#7fd4ff',big:true,dx:-34,dy:-26},
      {x:foes[2].x,y:foes[2].y,text:'-6 🌊',color:'#7fd4ff',dx:38,dy:-20},
      {x:heroes[0].x,y:heroes[0].y,text:'🛡 TAUNT',color:'#9fd8ff'}];
    state.log=['🌊 Whirlpool! Tide Mage drags 4 foes into the deep — splash -6 each',
      '🪝 Rain of Hooks already shredded the pack · 🛡 Warden taunts behind his wall',
      '⚠ Orange tiles flood next round — climb or drown.'];
    return;
  }
  if(pose==='tide'){ // Drowned Market: band 3, most of the board is sea
    const {heroes,foes}=TB.stageBattle(state,3,33,3,7,3320); state.arenaName='Drowned Market';
    const spots=[[2,2],[4,1],[6,2],[3,3],[8,1],[5,0]];
    heroes.forEach((h,i)=>{h.x=spots[i][0];h.y=spots[i][1];h.hp=h.maxHp-[9,5,11,6,13,4][i];});
    heroes[0].shield=6;
    const fspots=[[2,5],[5,4],[7,5],[4,6],[9,4],[6,6],[3,4]];
    foes.forEach((f,i)=>{if(fspots[i]){f.x=fspots[i][0];f.y=fspots[i][1];}f.hp=Math.max(2,f.maxHp-14-i*2);});
    heroes[3].acted=true; heroes[5].acted=true;
    state.selected=heroes[1]; state.skillSlot=1; // Archer, Rain of Hooks from high ground
    state.forecast=TB.forecast(state,state.selected,foes[1],1);
    state.bursts=foes.slice(0,5).map(f=>({x:f.x,y:f.y,kind:'splash'}));
    state.floaters=[{x:foes[1].x,y:foes[1].y,text:'🌊 -6 DROWNING',color:'#7fd4ff',big:true},
      {x:foes[3].x,y:foes[3].y,text:'🌊 -6',color:'#7fd4ff',big:true},
      {x:heroes[2].x,y:heroes[2].y,text:'▲ HIGH GROUND',color:'#aef2c0',dx:70,dy:-18}];
    state.log=['🔔 The bell tolls — tide rises to band 3! Half the market is sea.',
      '🌊 5 foes caught in the flood (-6 each) · heroes hold the ▲4 rooftops',
      'Next round band 4 floods — there is nowhere left but the bell tower.'];
    return;
  }
  // cover: Bell Shoal mid-battle, brief in one frame
  const {heroes,foes}=TB.stageBattle(state,0,7,1,3,1250); state.arenaName='Bell Shoal';
  const spots=[[2,4],[4,5],[6,4],[3,6],[8,5],[5,6]];
  heroes.forEach((h,i)=>{h.x=spots[i][0];h.y=spots[i][1];h.hp=h.maxHp-[5,0,7,3,9,4][i];});
  heroes[0].shield=10;
  const fspots=[[3,2],[5,3],[7,2],[8,3],[4,1],[9,4],[6,1]];
  foes.forEach((f,i)=>{if(fspots[i]){f.x=fspots[i][0];f.y=fspots[i][1];}f.hp=Math.max(4,f.maxHp-i*3);});
  heroes[0].acted=true; heroes[3].acted=true;
  state.selected=heroes[2]; state.skillSlot=1;
  const target=foes[1];
  state.forecast=TB.forecast(state,state.selected,target,1);
  const wraith=foes[3]; wraith.x=9; wraith.y=2; wraith.wraith=true; wraith.risen=true; wraith.name=wraith.name+' Wraith';
  state.floaters=[{x:wraith.x,y:wraith.y,text:'RINGS BACK!',color:'#c8f4ff',big:true,dx:-70,dy:-26},{x:target.x,y:target.y,text:'-23 CRIT',color:'#ffd23f',big:true},
    {x:heroes[4].x,y:heroes[4].y,text:'🌊 -6',color:'#7fd4ff',big:true}];
  state.bursts=[{x:target.x,y:target.y,kind:'signature'},{x:heroes[4].x,y:heroes[4].y,kind:'splash'}];
  state.log=['🔔 The bell rings a drowned foe BACK as a wraith — kill from ▲3 to silence!',
    'Tide Mage Whirlpool → '+target.name+' -19, splash drags the pack in',
    '⚠ Orange tiles flood next round — climb or drown.'];
};
