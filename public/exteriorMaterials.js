// Facade families identified from Vanderbilt Facilities' numbered exterior
// photographs. A family sets wall finish and glazing rhythm for secondary wings.
const families={
 red:{type:0,wall:'#985545',codes:'2 3 4 7 9 10 11 17 18 19 20 22 23 24 26 27 28 35 40 42 43 45B 53A 53B 53C 53D 53E 80 84 85 90 95 102 111 126A 126B 126C 126D 126E 132 137 138 139 140 141 142 143 144 145 146 147 148 149 150 152 152A 153 156 185A 199 212 218 239 240 262 268 271 274 275 280 281 295A 295B 295C 296 298 304 305 306 SC4 SC7'},
 brickBands:{type:2,wall:'#965d50',codes:'1 25 31 46 48 50 93 97 100 121 122A 122B 122C 122D 122E 122F 123 124 125 126 130 131 133 136 160 161 182 186 192 200 202 203 206 211 215 217 223 224 231 236 241 251 252A 254 547 SC1 SC2 SC5'},
 buff:{type:1,wall:'#b29070',codes:'16 49 96 127 216 250 263'},
 limestone:{type:2,wall:'#c5beb0',codes:'13 15 23C 54 94 185 205B 214 245 245A 267 299 529 SC3'},
 grayGlass:{type:3,wall:'#79898f',codes:'23E 135 248 255 515'},
 pale:{type:0,wall:'#d7d1c5',codes:'81 83 92 230 264 283 290'},
 brickDeck:{type:4,wall:'#9b6d60',codes:'242'},
 concreteDeck:{type:4,wall:'#a59f93',codes:'195 195A 209 209A 233C 238'}
};
// Additional numbered exteriors seen from public street panoramas. Keep the
// parking openings and the low residential window pattern distinct.
const streetFamilies=[
 [families.red,'29 35 53A 53B 53C 53D 53E 62 65 89 98 99 150A 151A 169 187 190 237 258 265 273 276 277 278 279 282 307A 309 322 323 326 329 332 341'],
 [families.brickBands,'23B 45A 45B 79 151B 205A 241 269 321 531'],
 [families.pale,'60 83 189 213 244 311 343'],
 [families.buff,'88 205B 315 316 319 331'],
 [families.limestone,'23A 139 500 507 682'],
 [families.concreteDeck,'129 206A 287 507A'],
 [families.brickDeck,'205D']
];
const byCode=new Map(Object.values(families).flatMap(f=>f.codes.split(' ').map(code=>[code,f])));
for(const [family,numbers] of streetFamilies){
 for(const code of numbers.split(' '))byCode.set(code,family);
}
export function facade(record){
 if(record.passageBase)return {type:0,wall:'#906e5d'};
 if(record.num==='205C')return {type:0,wall:'#994f3d',upper:'#d9d4c5'};
 if(record.scienceShell)return record.num==='SC7'?{type:2,wall:'#b6ada1'}:{type:2,wall:'#966456'};
 const found=byCode.get(record.num);
 const garage=/\b(?:garage|parking (?:structure|deck))\b/i.test(record.name||'');
 const type=garage?4:found?.type??(Number.isInteger(record.t)&&record.t>=0&&record.t<=3?record.t:0);
 return {type,wall:found?.wall};
}
