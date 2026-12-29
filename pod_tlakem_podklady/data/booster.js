// Obsah boosteru: jeden řádek = jedna karta, v tomhle pořadí se otáčí. Když je u řádku víc fólií, losuje se rovným dílem.
// f: '' bez fólie, cos Cosmos, rev Reverse, tns Tinsel, rel Reliéf, led Ice, tin Lepty, gal Galaxy, hol Holo
// t: 0 tiché otočení, 1 napětí a potlesk, 2 napětí a jásot
const BOOSTER=[
{r:'Základní',f:[''],t:0},
{r:'Rare',f:['cos','rev'],t:0},
{r:'Epic',f:['tns','rel'],t:1},
{r:'Legendary',f:['led','tin'],t:1},
{r:'Mytická',f:['gal'],t:1},
{r:'Tajná',f:['hol'],t:2}];
// Hratelné karty, které mají holo (data/holo_<karta>.js a náhled v data/holo_nahledy.js). Padají jen v tajném slotu.
const HOLO=['H1','H9','H10','U1'];
