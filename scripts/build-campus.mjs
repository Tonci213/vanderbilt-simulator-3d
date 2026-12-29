// Preload one immutable entry instead of fetching a cascade of ES modules.
// Keep the stylesheet at the root so relative campus photos and fonts resolve.
import {build,transform} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {basename} from 'node:path';
export async function campusAssets(){
  const html=await readFile('game.html','utf8');
  const parts=Array.from(html.matchAll(/<link rel="stylesheet" href="([\w-]+\.css)">/g),m=>m[1]);
  const [game,styles]=await Promise.all([
    build({entryPoints:['public/app.js'],bundle:true,format:'esm',target:'es2022',
      minify:true,legalComments:'eof',outdir:'public',entryNames:'campus-play-[hash]',metafile:true}),
    Promise.all(parts.map(name=>readFile('public/'+name,'utf8')))
  ]);
  const main=basename(Object.keys(game.metafile.outputs)[0]);
  const {code}=await transform(styles.join('\n'),{loader:'css',minify:true,target:'es2022'});
  const css='campus-style-'+createHash('sha256').update(code).digest('hex').slice(0,12)+'.css';
  await writeFile('public/'+css,code);
  return {main,css}
}
