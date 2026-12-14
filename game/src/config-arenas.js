// TIDEBELL arenas: 12 named maps generated from seeds, 6 terrain kinds,
// elevation on every tile because the tide reads elevation, not rows.
const TB = window.TB = window.TB || {};
TB.GRID_W = 11; TB.GRID_H = 8; TB.CAMPAIGN_MAPS = 5;
TB.ARENA_NAMES = ['Bell Shoal','Gull Steps','Drowned Market','Salt Chapel','Kelp Stairs','Lantern Reef','Widow Pier','Crab Court','Sunken Toll','Moth Harbour','Eel Garden','Last Bell'];
TB.TERRAINS = {
  sand:{name:'Sand',cost:1,def:0,color:'#d9b878'}, grass:{name:'Grass',cost:1,def:1,color:'#7fa653'},
  forest:{name:'Kelpwood',cost:2,def:3,color:'#3f7a4d'}, rock:{name:'Rock',cost:2,def:2,color:'#8d8577'},
  shrine:{name:'Bell Shrine',cost:1,def:1,color:'#c9a227'}, ruin:{name:'Ruin',cost:1,def:2,color:'#a08b6d'}};
TB.mulberry32 = function(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
TB.buildArena = function(mapIndex, seed){
  const rnd = TB.mulberry32(seed + mapIndex*7919), tiles = [];
  for(let y=0;y<TB.GRID_H;y++) for(let x=0;x<TB.GRID_W;x++){
    const elevation = Math.max(0, Math.min(4, Math.round((TB.GRID_H-1-y)/2 + rnd()*1.6 - 0.4)));
    const roll = rnd();
    const terrain = elevation>=3&&roll<.22?'forest':roll<.10?'rock':roll<.16?'ruin':roll<.20?'shrine':elevation>=2?'grass':'sand';
    tiles.push({x,y,elevation,terrain});
  }
  return {name:TB.ARENA_NAMES[(mapIndex+seed)%12], tiles};
};
TB.tileAt = function(state,x,y){return state.tiles[y*TB.GRID_W+x];};
