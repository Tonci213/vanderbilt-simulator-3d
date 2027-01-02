// Bystander hands-only CPR for a witnessed adult sudden collapse on land.
// AHA 2025 adult BLS; American Red Cross hands-only CPR and AED guidance.
const easeIn=time=>{const u=Math.min(1,Math.max(0,time/1.35));return u*u*(3-2*u)};
export function createCprPractice({s,tr,$,close,clear,location,transport}){
 const panel=$('#cprPractice'),heading=panel.querySelector('b'),message=panel.querySelector('p'),actions=panel.querySelector('.practiceActions'),meter=panel.querySelector('output');
 let stage=null,clock=0,entered=0,taps=[],lastTap=-10,pressCount=0,ready=false,body,breathing=false;
 const copy={
  mobilityCheck:['A student is awake and seated. The clinician asks about pain and dizziness and checks whether an assisted transfer is appropriate.','Seorang mahasiswa sadar dan sedang duduk. Petugas menanyakan nyeri dan pusing, lalu menilai apakah ia dapat berpindah dengan bantuan.','Un estudiante está despierto y sentado. El profesional pregunta por dolor y mareo y evalúa si puede trasladarse con ayuda.'],
  mobilityReady:['After assessment, the clinician selects a wheelchair. The student agrees. The chair is parked beside the bench with brakes locked and footrests aside.','Setelah pemeriksaan, petugas memilih kursi roda. Mahasiswa setuju. Kursi diparkir di samping bangku dengan rem terkunci dan pijakan disisihkan.','Tras la evaluación, el profesional elige una silla de ruedas. El estudiante acepta. La silla está frenada junto al banco con los reposapiés apartados.'],
  mobilityTransfer:['The clinician assists the student from the bench into the wheelchair.','Petugas mendampingi mahasiswa berpindah dari bangku ke kursi roda.','El profesional ayuda al estudiante a pasar del banco a la silla.'],
  mobilityRoll:['The student is seated comfortably with feet supported. The clinician releases the brakes and pushes the chair.','Mahasiswa duduk nyaman dengan kaki di atas pijakan. Petugas melepas rem lalu mendorong kursi roda.','El estudiante está cómodo, con los pies apoyados. El profesional suelta los frenos y empuja la silla.'],
  scene:['An adult collapses on a campus sidewalk near the Rec Center. Look for hazards before approaching.','Seorang dewasa roboh di trotoar kampus dekat Rec Center. Periksa lingkungan sebelum mendekat.','Un adulto cae en una acera del campus cerca del Rec Center. Comprueba que sea seguro acercarte.'],
  check:['The area is safe. Tap the shoulder, call out and check for normal breathing for up to 10 seconds.','Area aman. Tepuk bahu, panggil, dan periksa napas normal selama paling lama 10 detik.','La zona es segura. Toca el hombro, llama a la persona y comprueba la respiración normal en no más de 10 segundos.'],
  call:['No response. Only occasional gasps. Ask a witness to call 911 on speaker and bring the AED.','Korban tidak merespons dan hanya sesekali megap-megap. Minta saksi menelepon 911 dengan pengeras suara dan mengambil AED.','No responde y solo jadea. Pide a un testigo llamar al 911 en altavoz y traer el DEA.'],
  monitor:['No response, but breathing is normal. Call 911, stay nearby and monitor breathing. Begin CPR only if normal breathing stops.','Korban tidak merespons, tetapi bernapas normal. Hubungi 911, dampingi, dan pantau napas. Mulai CPR jika napas normal berhenti.','No responde, pero respira normalmente. Llama al 911 y vigila la respiración. Inicia RCP si deja de respirar normalmente.'],
  compress:['On a firm surface, put both hands in the centre of the chest. Straight arms, shoulders over hands. Aim for 100–120/min, about 5–6 cm, with full recoil. Tap once per compression.','Di permukaan keras, tumpuk kedua tangan di tengah dada. Luruskan lengan, bahu di atas tangan. Target 100–120/menit, sekitar 5–6 cm, dan biarkan dada kembali mengembang. Ketuk sekali per kompresi.','En suelo firme, manos en el centro del pecho, brazos rectos y hombros sobre las manos. 100–120/min, unos 5–6 cm y expansión completa. Toca una vez por compresión.'],
  pads:['The witness has brought an AED. A second rescuer continues compressions while you turn it on, expose the chest and place the pads as pictured on them.','Saksi membawa AED. Penolong kedua melanjutkan kompresi saat kamu menyalakan AED, membuka bagian dada, dan memasang bantalan sesuai gambar pada bantalan.','Un testigo trae el DEA. El segundo reanimador continúa las compresiones mientras enciendes el DEA, descubres el pecho y colocas los parches según el diagrama.'],
  clear:['The AED is ready to analyse. Ask everyone to stand clear and check that nobody is touching the patient.','AED siap menganalisis. Minta semua orang menjauh dan pastikan tidak ada yang menyentuh korban.','El DEA está listo para analizar. Pide que se aparten y comprueba que nadie toque al paciente.'],
  analyse:['Analysing rhythm. Everyone stays clear.','AED menganalisis irama. Semua tetap menjauh.','Analizando el ritmo. Nadie toca al paciente.'],
  shock:['The AED advises a shock in this scenario. Check again that everyone is clear, then press shock.','Dalam skenario ini AED menyarankan kejut. Pastikan lagi semua menjauh, lalu tekan tombol kejut.','El DEA indica una descarga en este caso. Verifica que nadie toque al paciente y pulsa descarga.'],
  resume:['Resume compressions immediately. Continue until the AED prompts another analysis or the emergency team takes over.','Segera lanjutkan kompresi. Teruskan sampai AED meminta analisis berikutnya atau tim medis mengambil alih.','Reanuda las compresiones de inmediato. Continúa hasta el siguiente análisis o hasta el relevo del equipo de emergencias.'],
  handoff:['EMS takes over compressions. Tell the crew when the adult collapsed, when CPR started and that the AED delivered one shock.','Tim medis mengambil alih kompresi. Sampaikan kapan korban roboh, kapan CPR dimulai, dan bahwa AED memberikan satu kejut.','Emergencias asume las compresiones. Comunica cuándo cayó, cuándo comenzó la RCP y que el DEA dio una descarga.'],
  stable:['Later, after further professional care, the crew confirms a pulse and normal breathing. Watch the team reassess and prepare transport to the emergency department.','Setelah perawatan lanjutan, tim memastikan nadi dan napas normal sudah kembali. Ikuti pemeriksaan ulang dan evakuasi ke IGD.','Tras atención profesional adicional, el equipo confirma pulso y respiración normal. Observa la reevaluación y el traslado a urgencias.']
 };
 function button(id,label,fn){const b=document.createElement('button');b.type='button';b.dataset.action=id;b.textContent=tr(...label);b.onclick=fn;actions.append(b);return b}
 function exit(){stage=null;panel.hidden=true;$('#game').classList.remove('onCpr');clear()}
 function transfer(){
  const point=body;exit();
  transport({training:true,destination:'ed',phase:'board',cast:0,transport:{x:point.x,z:point.z,stage:1,elapsed:0}},()=>{});
 }
 function pulse(){
  lastTap=clock;pressCount++;
  taps.push(clock);if(taps.length>7)taps.shift();
  if(taps.length>1){const rate=Math.round(60*(taps.length-1)/Math.max(.1,taps.at(-1)-taps[0]));meter.textContent=rate+' /min · '+tr('Target','Target','Objetivo')+' 100–120';}
 }
 function go(next){
  stage=next;panel.dataset.step=next;entered=clock;ready=false;taps=[];pressCount=0;
  meter.textContent='';actions.replaceChildren();message.textContent=breathing&&next==='stable'?tr('The crew arrives. Report the collapse and that breathing stayed normal. They reassess the patient before transport.','Petugas tiba. Laporkan kejadian dan bahwa napas korban tetap normal. Tim memeriksa ulang sebelum memindahkan korban.','Llega el equipo. Informa del colapso y de que la respiración siguió normal. Evalúan de nuevo antes del traslado.'):tr(...copy[next]);
  const action=(id,label,next)=>button(id,label,()=>go(next));
  switch(next){
   case 'mobilityCheck':action('examine',['Finish assessment','Selesaikan pemeriksaan','Completar evaluación'],'mobilityReady');break;
   case 'mobilityReady':action('assist',['Help into wheelchair','Bantu naik ke kursi roda','Ayudar a sentarse'],'mobilityTransfer');break;
   case 'mobilityRoll':button('finish',['Finish','Selesai','Finalizar'],exit);break;
   case 'scene':
    action('safe',['Check the scene','Periksa keamanan','Revisar la zona'],'check');break;
   case 'check':
    button('assess',['Check response and breathing','Periksa respons dan napas','Comprobar respuesta y respiración'],()=>go(breathing?'monitor':'call'));break;
   case 'call':action('911',['Delegate 911 and AED','Tugaskan panggilan 911 dan AED','Pedir 911 y DEA'],'compress');break;
   case 'monitor':button('monitor',['Monitor until EMS arrives','Pantau sampai petugas tiba','Vigilar hasta que llegue emergencias'],()=>go('stable'));break;
   case 'compress':case 'resume':
    button('press',['Compress','Kompresi','Comprimir'],pulse);break;
   case 'pads':action('apply',['Power on and apply pads','Nyalakan dan pasang bantalan','Encender y colocar parches'],'clear');break;
   case 'clear':action('stand-clear',['Everyone clear','Semua sudah menjauh','Todos apartados'],'analyse');break;
   case 'shock':action('shock',['Clear and deliver advised shock','Pastikan aman dan berikan kejut','Despejar y dar descarga indicada'],'resume');break;
   case 'handoff':action('report',['Give the handoff report','Sampaikan laporan','Entregar el informe'],'stable');break;
   case 'stable':button('transport',['Follow the stretcher team','Ikuti tim tandu','Acompañar a los camilleros'],transfer);break;
  }
 }
 function begin(normal=false,initial='scene'){
  close();clear();breathing=normal;body={...location()};clock=0;lastTap=-10;
  panel.hidden=false;$('#game').classList.add('onCpr');
  heading.textContent=tr('Adult collapse · Hands-only CPR','Korban dewasa roboh · Latihan CPR tangan saja','Colapso adulto · RCP solo con las manos');
  panel.querySelector('[data-exit]').textContent=tr('Exit','Keluar','Salir');
  panel.querySelector('[data-exit]').onclick=exit;
  if(initial==='mobilityCheck')heading.textContent=tr('Mobility assessment','Pemeriksaan mobilitas','Evaluación de movilidad');
  go(initial);
 }
 function tick(dt,engine,t){
  clock+=dt;
  if(stage==='analyse'&&clock-entered>=2.4)go('shock');
  if(!ready&&stage==='compress'&&clock-entered>=8){
   ready=true;button('aed',['AED has arrived','AED sudah tiba','Ha llegado el DEA'],()=>go('pads'));
  }
  if(stage==='resume'&&clock-entered>=9&&pressCount>=3)go('handoff');
  if(stage==='mobilityTransfer'&&clock-entered>=7)go('mobilityRoll');
  const pulseAge=clock-lastTap,manual=pulseAge>=0&&pulseAge<.48?Math.sin(Math.PI*pulseAge/.48)**2:0;
  const automatic=stage==='pads'||stage==='handoff';
  const compress=automatic?(.5-.5*Math.cos(clock*Math.PI*2*110/60)):['compress','resume'].includes(stage)?manual:0;
  const pose={body,responders:body,hPatient:.12,practice:true,step:stage,elapsed:clock-entered,checking:1,walk:0,yaw:0,compress,
   collapse:stage==='scene'?easeIn(clock):1,assess:stage==='check'||stage==='monitor',padAssist:stage==='pads',
   pads:!breathing&&['clear','analyse','shock','resume','handoff','stable'].includes(stage),
   standClear:['scene','clear','analyse','shock','stable'].includes(stage),aed:!breathing&&['pads','clear','analyse','shock','resume','handoff','stable'].includes(stage)};
  const mobility=stage.startsWith('mobility'),moving=stage==='mobilityRoll';
  if(mobility){
   const u=moving?1:stage==='mobilityTransfer'?Math.min(1,(clock-entered)/6):0;
   const smooth=(a,b)=>{const k=Math.min(1,Math.max(0,(u-a)/(b-a)));return k*k*(3-2*k)};
   Object.assign(pose,{mobility:true,yaw:Math.PI/2,examKneel:Math.min(1,(clock-entered)*1.3),slide:smooth(.25,.73),rise:smooth(.03,.33)*(1-smooth(.64,.92)),foldFoot:1-smooth(.90,1),travel:moving?Math.min(3.5,Math.max(0,clock-entered-.8)*.59):0});
  }
  const portrait=innerWidth<innerHeight;
  const dx=portrait?.64:1.12,dz=portrait?2.75:2.12,height=portrait?2.75:2.18;
  // Aim below the shoulders so the treatment area sits above the controls.
  const pitch=-Math.atan2(height-(portrait?.46:.14),Math.hypot(dx,dz));
  const yaw=pose.yaw||0,co=Math.cos(yaw),si=Math.sin(yaw);
  const targetX=body.x+si*(pose.travel||0),targetZ=body.z-co*(pose.travel||0);
  const side=mobility?-1.1:dx,back=mobility?-dz:dz,cx=co*side-si*back,cz=si*side+co*back;
  const view={...s,x:body.x,z:body.z,y:0,room:null,entry:null,onBus:null,meeting:null,incident:null,drone:null,mode:'walk',speed:0,
   boardCamera:{x:targetX+cx,y:height,z:targetZ+cz,yaw:Math.atan2(-cx,cz),pitch,zoom:1},
   boardSeated:true,crewPose:pose,safetyEnabled:false};
  engine.render(view,[],t,s.climate.period);
 }
 return {begin,exit,tick,get active(){return !!stage}};
}
