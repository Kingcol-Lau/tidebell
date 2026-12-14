// Game state, mouse/keyboard turns, campaign flow across 5 maps.
TB.log = function(state,msg){state.log.push(msg);};
TB.newGame = function(seed, mapIndex, keepHeroes){
  const arena = TB.buildArena(mapIndex, seed);
  const heroes = keepHeroes || TB.spawnHeroes();
  heroes.forEach((h,i)=>{h.x=1+(i%3)*2;h.y=6+Math.floor(i/3);h.acted=false;h.moved=false;});
  const state = {seed,mapIndex,arenaName:arena.name,tiles:arena.tiles,tide:-1,round:1,score:keepHeroes?TB.state.score:0,
    units:[...heroes,...TB.spawnFoes(mapIndex,seed)],selected:null,skillSlot:0,forecast:null,
    floaters:[],bursts:[],log:[],phase:'play',relics:keepHeroes?(TB.state.relics||[]):[]};
  state.selected = heroes.find(h=>h.hp>0);
  TB.log(state,'🔔 '+arena.name+': defeat every foe before the sea takes the board.');
  if(TB.fireHarbourEvent)TB.fireHarbourEvent(state);
  if(TB.announceWeather)TB.announceWeather(state);
  if(TB.announceOrder)TB.announceOrder(state);
  TB.log(state,'Blue tiles = move range · red rings = targets · orange = floods next round.');
  return state;
};
TB.endTurn = function(state){
  TB.enemyPhase(state);
  if(TB.checkEnd(state)!=='play') return;
  TB.raiseTide(state); state.round++; if(TB.tollBell)TB.tollBell(state);
  if(TB.announceWeather)TB.announceWeather(state);
  for(const h of state.units.filter(u=>u.side==='hero')){h.acted=false;h.moved=false;h.vanished=false;h.taunting=false;
    h.cd=h.cd.map(c=>Math.max(0,c-1));}
  state.selected=state.units.find(u=>u.side==='hero'&&u.hp>0)||null;
  TB.checkEnd(state);
};
TB.handleClick = function(state, mx, my){
  if(state.phase==='mapclear'){TB.state=TB.newGame(state.seed,state.mapIndex+1,
    state.units.filter(u=>u.side==='hero'));return;}
  if(state.phase!=='play') return;
  if(mx>764&&mx<1112&&my>536&&my<588){TB.endTurn(state);return;}
  if(mx>764&&mx<1112&&my>280&&my<420&&state.selected){
    const slot=Math.min(2,Math.floor((my-280)/44));
    const sel2=state.selected, info=TB.skillInfo(sel2,slot);
    if(slot===2&&sel2.cd[2]===0&&!sel2.acted){
      TB.useTideTrick(state,sel2);sel2.cd[2]=4;sel2.acted=true;}
    else if(slot===1&&info.effect&&info.effect.startsWith('instant')&&sel2.cd[1]===0&&!sel2.acted){
      TB.useInstantSignature(state,sel2);sel2.cd[1]=info.cd;sel2.acted=true;TB.checkEnd(state);}
    else state.skillSlot=slot;
    return;}
  const gx=Math.floor((mx-TB.BOARD.x)/TB.BOARD.tile), gy=Math.floor((my-TB.BOARD.y)/TB.BOARD.tile);
  if(gx<0||gy<0||gx>=TB.GRID_W||gy>=TB.GRID_H) return;
  const clicked=state.units.find(u=>u.hp>0&&u.x===gx&&u.y===gy);
  const sel=state.selected;
  if(clicked&&clicked.side==='hero'&&!clicked.acted){state.selected=clicked;state.skillSlot=0;return;}
  if(!sel||sel.acted) return;
  if(clicked&&clicked.side==='foe'){
    const range=TB.skillInfo(sel,state.skillSlot).range;
    if(TB.distance(sel,clicked)<=range&&sel.cd[state.skillSlot]===0){
      state.forecast=TB.forecast(state,sel,clicked,state.skillSlot);
      TB.attack(state,sel,clicked,state.skillSlot);
      if(state.skillSlot===1)sel.cd[1]=3;
      sel.acted=true;TB.checkEnd(state);}
    else state.forecast={lines:['Out of range ('+TB.distance(sel,clicked)+' > '+range+')','move closer — blue tiles show how far']};
    return;}
  if(!sel.moved&&TB.reachableTiles(state,sel).some(p=>p.x===gx&&p.y===gy)){
    sel.x=gx;sel.y=gy;sel.moved=true;
    TB.log(state,sel.name+' moves to ▲'+TB.tileAt(state,gx,gy).elevation+
      (TB.isWarning(state,TB.tileAt(state,gx,gy))?' ⚠ floods next round!':''));}
};
TB.boot = function(){
  const params=new URLSearchParams(location.search);
  const seed=parseInt(params.get('seed')||'7',10);
  TB.state=TB.newGame(seed,0);
  if(params.get('shot')) TB.applyShotPose(TB.state,params.get('shot'));
  const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
  const draw=()=>TB.drawHud(ctx,TB.state);
  canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect();
    TB.handleClick(TB.state,(e.clientX-r.left)*1152/r.width,(e.clientY-r.top)*720/r.height);draw();});
  canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();
    const mx=(e.clientX-r.left)*1152/r.width,my=(e.clientY-r.top)*720/r.height;
    const gx=Math.floor((mx-TB.BOARD.x)/TB.BOARD.tile),gy=Math.floor((my-TB.BOARD.y)/TB.BOARD.tile);
    const foe=TB.state.units.find(u=>u.side==='foe'&&u.hp>0&&u.x===gx&&u.y===gy);
    if(foe&&TB.state.selected)TB.state.forecast=TB.forecast(TB.state,TB.state.selected,foe,TB.state.skillSlot);
    draw();});
  addEventListener('keydown',e=>{
    if(e.key>='1'&&e.key<='3')TB.state.skillSlot=+e.key-1;
    if(e.key===' '||e.key==='Enter')TB.handleClick(TB.state,900,560);
    if(e.key==='r'||e.key==='R')TB.state=TB.newGame(Math.floor(Math.random()*99999),0);
    draw();});
  draw();
};
