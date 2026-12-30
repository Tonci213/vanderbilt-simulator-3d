// Stable, append-only save indices. These are original game silhouettes and
// informal style names. The palette is shared by the tailor and both renderers.
const item=(brand,model,kind,color,accent,sole)=>Object.freeze({brand,model,kind,color,accent,sole});
export const shoes=Object.freeze([
 item('Nike','Midnight Run','runner','#222c45','#f29a41','#fff1cc'),
 item('Adidas','Court Green','sneaker','#fff7e5','#247859','#d5a56f'),
 item('Vans','Checkerboard','sneaker','#25202d','#ffffef','#fff3dc'),
 item('Converse','Ruby High','high','#ac263b','#fffcf2','#fffae5'),
 item('New Balance','Silver Track','runner','#aeb5bf','#46597b','#eae9e3'),
 item('ASICS','Glacier','runner','#9ae1dc','#3c4187','#f2fdff'),
 item('Birkenstock','Cork Duo','slide','#875235','#f1bc67','#c49260'),
 item('Crocs','Lilac Foam','clog','#b39cdb','#593c72','#c9b1ed'),
 item('Teva','River Trail','sandal','#206b63','#ffac4b','#283446'),
 item('Havaianas','Coral Beach','flip','#ec605c','#ffead1','#fd8078'),
 item('Timberland','Wheat Trail','boot','#cc8536','#5e3d25','#98602e'),
 item('Dr. Martens','Black Lace','boot','#28252c','#f8c55e','#544032')
]);
export const packs=Object.freeze([
 item('JanSport','Campus Red','backpack','#b43742','#fff3d3'),
 item('The North Face','Summit','backpack','#25334b','#50ccb8'),
 item('Fjällräven','Sunflower','backpack','#eda930','#924238'),
 item('Patagonia','Trail Sling','sling','#247872','#ffc665'),
 item('Coach','Saddle','satchel','#884839','#ebbe7e'),
 item('Longchamp','City Tote','tote','#2e4472','#b67242'),
 item('Herschel','Alpine','backpack','#3b544d','#cd8b52'),
 item('Adidas','Gym Duffel','duffel','#332a46','#f4e1bd')
]);
