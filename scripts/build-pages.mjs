// Run with Node.js 22.13+ after npm run install:ci.
// Usage: node scripts/build-pages.mjs [empty-output-directory]
// Creates the static client only. Multiplayer still uses its hosted Worker.
import {constants} from 'node:fs';
import {copyFile,lstat,mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {dirname,join,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const source=join(root,'public');
const caller=process.cwd();
if(process.argv.length>3)throw Error('Usage: node scripts/build-pages.mjs [empty-output-directory]');
const out=process.argv[2]?resolve(process.argv[2]):join(root,'out-pages');
if(out===source||out.startsWith(source+sep))throw Error('Choose an output directory outside public/.');
await mkdir(out,{recursive:true});
if(!(await lstat(out)).isDirectory()||(await readdir(out)).length)
  throw Error('Refusing to overwrite a nonempty or linked output directory: '+out);

async function copy(from,to){
  await mkdir(dirname(to),{recursive:true});
  await copyFile(from,to,constants.COPYFILE_EXCL);
}

// The shared compiler writes into public/. Run it against a temporary copy
// so standalone builds never change the working tree or package stale bundles.
const stage=await mkdtemp(join(root,'.pages-build-'));
try{
  const files=(await readdir(source,{recursive:true,withFileTypes:true}))
    .filter(f=>f.isFile())
    .map(f=>relative(source,join(f.parentPath,f.name)))
    .filter(path=>!path.split(sep).some(part=>part.startsWith('.')))
    .sort();
  const media=files.filter(path=>/^nashville-roofs-[a-f0-9]+\.bin$/.test(path)||/\.(?:mp3|woff2|webp|jpg|jpeg|png)$/i.test(path));
  await copy(join(root,'game.html'),join(stage,'game.html'));
  for(const path of files){
    if(/\.(?:js|mjs|css|json)$/.test(path)&&!/^campus-(?:play|style)-/.test(path))
      await copy(join(source,path),join(stage,'public',path));
  }
  process.chdir(stage);
  // esbuild captures the working directory when imported.
  const {campusAssets}=await import('./build-campus.mjs');
  const {main,css}=await campusAssets();
  const html=(await readFile('game.html','utf8'))
    .replace(/<link rel="stylesheet" href="[\w-]+\.css">\s*/g,'')
    .replace('</head>','<link rel="modulepreload" href="'+main+'"><link rel="stylesheet" href="'+css+'">\n</head>')
    .replace('src="app.js"','src="'+main+'"');
  if(!html.includes('src="'+main+'"')||!html.includes('href="'+css+'"'))
    throw Error('Could not link the compiled assets in game.html.');
  for(const path of [main,css])await copy(join(stage,'public',path),join(out,path));
  for(const path of [...media,'compass.svg','credits.txt','tour-transit.html'])
    await copy(join(source,path),join(out,path));
  await writeFile(join(out,'.nojekyll'),'',{flag:'wx'});
  await writeFile(join(out,'index.html'),html,{flag:'wx'});
  console.log(JSON.stringify({out,main,css,media:media.length}));
}finally{
  process.chdir(caller);
  await rm(stage,{recursive:true,force:true});
}
