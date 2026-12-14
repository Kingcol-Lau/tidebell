// 15 hero-pair combos (every pair of the 6 heroes) + 9 harbour orders:
// standing beside your partner unlocks a named combo bonus in forecast,
// and each map deals one order objective worth score if you obey it.
TB.COMBOS = [
 ['warden','archer','Shieldwall Volley',2],['warden','mage','Bell & Brine',3],
 ['warden','cleric','Harbour Sanctuary',2],['warden','rogue','Bait and Knife',4],
 ['warden','lancer','Pierhead Phalanx',3],['archer','mage','Hook and Whirlpool',3],
 ['archer','cleric','Lantern Arrows',2],['archer','rogue','Crossfire Ambush',4],
 ['archer','lancer','Skewer Line',3],['mage','cleric','Tide Liturgy',3],
 ['mage','rogue','Drowned Secret',4],['mage','lancer','Surge Spear',3],
 ['cleric','rogue','Widow Mercy',3],['cleric','lancer','Saint Charge',2],
 ['rogue','lancer','Eel and Pike',4]];
TB.comboFor = function(state,attacker){
  if(attacker.side!=='hero')return null;
  const mate=state.units.find(u=>u.side==='hero'&&u.hp>0&&u!==attacker&&TB.distance(u,attacker)<=1);
  if(!mate)return null;
  const c=TB.COMBOS.find(c=>(c[0]===attacker.id&&c[1]===mate.id)||(c[1]===attacker.id&&c[0]===mate.id));
  return c?{name:c[2],bonus:c[3],mate:mate.name}:null;};
TB.ORDERS = [
 ['Dry Boots','end a round with no hero flooded',200],['High Bell','kill from ▲3 or higher',150],
 ['No Drowning','finish the map with every hero alive',300],['Fast Toll','clear in 6 rounds or fewer',250],
 ['Seafood','shove a foe into the sea',200],['Combo Tide','land 3 combo hits',200],
 ['Silent Bell','win without a tide trick',150],['Full Choir','every hero lands a kill',300],
 ['Last Lantern','win with a hero at 5 HP or less',250]];
TB.orderFor = function(state){const o=TB.ORDERS[(state.seed+state.mapIndex*3)%9];
  return {name:o[0],text:o[1],score:o[2]};};
TB.announceOrder = function(state){const o=TB.orderFor(state);
  TB.log(state,'📜 Order: '+o.name+' — '+o.text+' (+'+o.score+')');return o;};
