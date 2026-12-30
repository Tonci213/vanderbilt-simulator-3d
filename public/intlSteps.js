// Local, fictional case files. No real documents, identifiers, payments or submissions.
const iss='https://www.vanderbilt.edu/isss/',newStudent=iss+'new-students-and-scholars/',visa=newStudent+'visa-process/',state='https://travel.state.gov/content/travel/en/us-visas/study/';
export const sources={
 form:newStudent+'new-students/how-to-get-i-20-ds-2019/',visa,fee:visa+'sevis-fee-i-901-fee/',
 f:state+'student-visa.html',j:state+'exchange.html',entry:'https://i94.cbp.dhs.gov/',check:iss+'check-in/',
 ssn:iss+'social-security-number-ssn-itin/',ssa:'https://www.ssa.gov/employer/hiring.htm',
 fwork:iss+'immigration/f-1-students/employment/on-campus-employment/',
 jwork:iss+'immigration/j-1-students/employment/j1-student-oncampus-employment/',
 i9:'https://hr.vanderbilt.edu/i9/',hr:'https://hr.vanderbilt.edu/international-tax/HiringInternationalStudents/',
 work:'https://www.vanderbilt.edu/enrollmentbulletin/student-services/student-employment/',
 jobs:'https://vanderbilt.studentemployment.ngwebsolutions.com/'
};
export const tracks={f:'F-1 · Vanderbilt',j:'J-1 · Vanderbilt',ext:'J-1 · IIE / Fulbright'};
const lang=(v,i)=>Array.isArray(v)?v[i]:v.split('|')[i]||v;
const step=i=>(id,source,title,scene,good,bad)=>({id,url:sources[source]||source,title:lang(title,i),scene:lang(scene,i),good:lang(good,i),bad:lang(bad,i)});
export function arrivalSteps(path,i){
 if(!Object.hasOwn(tracks,path))return [];
 const q=step(i),external=path==='ext',j=path!=='f',ref=j?'j':'f',type=j?'J-1':'F-1',form=j?'DS-2019':'I-20';
 return [
 q('sponsor','form','Admission & sponsor|Penerimaan dan sponsor|Admisión y patrocinador',
 external?'Your admission letter names an outside J-1 program sponsor. Who issues your DS-2019?|Surat penerimaanmu menyebut sponsor program J-1 di luar Vanderbilt. Siapa penerbit DS-2019?|Tu programa J-1 tiene patrocinador externo. ¿Quién expide el DS-2019?':
 'You have been admitted. Vanderbilt will issue your '+form+'. Look for instructions in your admission email.|Kamu diterima. Vanderbilt akan menerbitkan '+form+'. Cari petunjuk di surel penerimaan.|Te admitieron. Vanderbilt emitirá el '+form+'. Revisa el correo de admisión.',
 external?'Contact the sponsor named in my program|Hubungi sponsor yang tertera di program|Contactar al patrocinador indicado':'Open the ISSS Portal as instructed|Buka ISSS Portal sesuai petunjuk|Entrar al portal ISSS indicado',
 external?'Request a second DS-2019 from Vanderbilt|Minta DS-2019 kedua dari Vanderbilt|Pedir otro DS-2019 a Vanderbilt':'Ask the airline for my form|Minta dokumen dari maskapai|Pedirlo a la aerolínea'),
 q('vunet','check','VUnetID · Vanderbilt',
 'Campus IT sent activation instructions. You will need your own account for YES and ISSS Portal. Never share a password here.|Tim TI kampus mengirim petunjuk aktivasi. Kamu perlu akun sendiri untuk YES dan ISSS Portal. Jangan tulis kata sandi di sini.|Recibes instrucciones de activación. Necesitas tu propia cuenta para YES e ISSS Portal. No compartas contraseñas aquí.',
 'Follow the university instructions to activate my VUnetID|Ikuti petunjuk kampus untuk mengaktifkan VUnetID|Activar mi VUnetID siguiendo las instrucciones oficiales',
 'Borrow another student’s login|Pinjam akun mahasiswa lain|Pedir prestada otra cuenta'),
 q('request','form',form+' · '+(external?'Sponsor':'ISSS Portal'),
 external?'Check the sponsor’s document list and funding terms. Vanderbilt does not manage this SEVIS record.|Cek daftar berkas dan ketentuan dana sponsor. Catatan SEVIS ini dikelola sponsor luar.|Verifica documentos y financiación con el patrocinador, que gestiona tu SEVIS.':
 'Prepare your admission letter, passport identity page and proof of funding for the ISSS request.|Siapkan surat penerimaan, halaman identitas paspor, dan bukti pendanaan untuk permohonan di ISSS.|Prepara admisión, página de identidad del pasaporte y prueba de fondos para ISSS.',
 external?'Send the required file to my sponsor|Ajukan berkas sesuai prosedur sponsor|Seguir el proceso del patrocinador':'Submit all three in the portal|Ajukan ketiganya di portal|Enviar los tres en el portal',
 'Send only a campus ID|Kirim kartu kampus saja|Enviar solo la tarjeta universitaria'),
 q('signed','visa','Document check|Cek dokumen|Revisión',form+' · '+type+' • Compare the spelling with your passport. One letter is wrong.|'+form+' · '+type+' • Bandingkan ejaan nama dengan paspor. Ada satu huruf yang salah.|'+form+' · '+type+' • Tu nombre difiere del pasaporte en una letra.',
 'Request correction, verify dates and sign the corrected form|Minta koreksi penerbit, cek tanggal, lalu tandatangani berkas yang benar|Pedir corrección, verificar fechas y firmar',
 'Edit the PDF myself|Edit sendiri berkas PDF|Editar el PDF por mi cuenta'),
 q('fee','fee','SEVIS · I-901','Use the SEVIS ID on your corrected form. Check fee status with the issuer. Some J programs are exempt.|Gunakan SEVIS ID pada dokumen yang benar. Cek kewajiban biaya dengan penerbit. Beberapa program J dikecualikan.|Verifica el pago con el emisor usando tu SEVIS ID. Algunos programas J están exentos.',
 'Pay I-901 if required and retain proof|Bayar I-901 bila wajib dan simpan bukti|Pagar si corresponde y guardar comprobante',
 'The visa fee covers SEVIS|Anggap biaya visa sudah termasuk SEVIS|La tasa de visa cubre SEVIS'),
 q('ds160',ref,'DS-160 · '+type,
 'You need a visa for this first trip. Complete the online nonimmigrant visa form accurately and follow photo instructions.|Dalam skenario ini kamu perlu visa untuk perjalanan pertama. Isi formulir visa nonimigran secara akurat dan ikuti petunjuk foto.|Necesitas visa para tu primer viaje. Completa el formulario en línea y sigue las instrucciones de foto.',
 'Submit DS-160 and save the barcode confirmation|Ajukan DS-160 dan simpan konfirmasi berkode batang|Enviar DS-160 y guardar la confirmación con código',
 'Use my SEVIS receipt as DS-160|Ganti DS-160 dengan bukti I-901|Usar el recibo SEVIS como DS-160'),
 q('booking',ref,'Consulate|Konsulat|Consulado',
 'Your local U.S. consulate requires an interview in this case. The DS-160 confirmation alone does not book one.|Konsulat AS dalam skenario ini mewajibkan wawancara. Konfirmasi DS-160 saja belum membuat janji.|Aquí el consulado exige entrevista. El DS-160 no reserva la cita.',
 'Follow local fee and interview booking instructions|Ikuti petunjuk biaya dan jadwal wawancara konsulat|Seguir instrucciones de pago y reserva',
 'Walk in without an appointment|Datang tanpa janji|Ir sin cita'),
 q('interview',ref,'Visa interview|Wawancara visa|Entrevista',
 'Bring your passport, signed '+form+', DS-160 confirmation, applicable receipts and photo, funding and study evidence. Check the consulate list.|Bawa paspor, '+form+' bertanda tangan, konfirmasi DS-160, bukti bayar dan foto sesuai ketentuan, bukti dana serta studi. Cek daftar konsulat.|Lleva pasaporte, '+form+' firmado, confirmación DS-160, recibos y foto pertinentes, fondos y pruebas de estudios. Revisa la lista consular.',
 'Explain my program, funding and return plans truthfully|Jelaskan program, biaya, dan rencana pulang dengan jujur|Explicar con sinceridad estudios, fondos y regreso',
 'Assume admission guarantees a visa|Anggap pasti mendapat visa karena sudah diterima|Dar por segura la visa por la admisión'),
 q('travel',ref,'Travel window|Waktu keberangkatan|Fecha de viaje',
 'In this story the visa is granted. Check it. For initial entry in this status, arrive no earlier than 30 days before program start.|Dalam cerita ini visa terbit. Periksa datanya. Masuk pertama kali dengan status ini paling awal 30 hari sebelum program dimulai.|Aquí se concedió la visa. Revísala. La entrada inicial en este estatus es como máximo 30 días antes del inicio.',
 'Arrive 14 days before|Tiba 14 hari sebelumnya|Llegar 14 días antes',
 'Arrive 40 days before|Tiba 40 hari sebelumnya|Llegar 40 días antes'),
 q('cbp',ref,'U.S. entry · CBP|Masuk AS · CBP|Entrada · CBP',
 'CBP decides admission. You need your documents at inspection before collecting checked luggage.|CBP menentukan izin masuk. Petugas memeriksa dokumen sebelum kamu mengambil bagasi.|CBP decide la admisión. El control es antes de recoger el equipaje.',
 'Keep passport, visa and signed '+form+' in my carry-on|Bawa paspor, visa, dan '+form+' bertanda tangan di tas kabin|Llevar pasaporte, visa y '+form+' firmado a mano',
 'Put the originals in checked luggage|Masukkan semua dokumen asli ke bagasi tercatat|Facturar los originales'),
 q('i94','entry','I-94 · '+type,
 'Admitted. Retrieve your most recent I-94. Check name, admission class and admit-until field. Contact ISSS about errors.|Kamu diizinkan masuk. Ambil I-94 terbaru. Periksa nama, kelas masuk dan kolom Admit Until. Hubungi ISSS jika ada kesalahan.|Tras entrar, revisa nombre, clase y duración en el último I-94. Consulta errores con ISSS.',
 'Verify and save the current record|Cek dan simpan catatan terbaru|Verificar y guardar el registro actual',
 'Use the visa expiration date instead|Gunakan tanggal kedaluwarsa visa saja|Usar solo el vencimiento de la visa'),
 q('yes','check','YES · Nashville',
 'Your permanent apartment is not ready. YES needs local contact information and an emergency contact.|Apartemen tetap belum siap. YES perlu data kontak lokal serta kontak darurat.|Tu apartamento no está listo. YES pide datos locales y contacto de emergencia.',
 'Report my temporary local address, U.S. phone and emergency contact|Isi alamat lokal sementara, telepon AS, dan kontak darurat|Registrar dirección local temporal, teléfono de EE. UU. y contacto de emergencia',
 'Wait a month|Tunggu satu bulan|Esperar un mes'),
 q('checkin','check','SEVIS check-in',
 external?'Your sponsor manages your SEVIS record. Report arrival promptly under its instructions and confirm campus steps with ISSS.|Sponsor mengelola SEVIS-mu. Segera lapor kedatangan sesuai tenggat sponsor dan konfirmasikan kewajiban kampus dengan ISSS.|Tu patrocinador lleva SEVIS. Notifica tu llegada según sus plazos y verifica los pasos del campus con ISSS.':
 'Vanderbilt asks you to submit online within 7 days of U.S. arrival. Attach passport, applicable visa, latest I-94 and signed '+form+'.|Vanderbilt meminta laporan daring paling lambat 7 hari setelah tiba di AS. Lampirkan paspor, visa bila berlaku, I-94 terbaru dan '+form+' bertanda tangan.|Vanderbilt pide el trámite en línea en 7 días tras llegar a EE. UU. Adjunta pasaporte, visa si procede, último I-94 y '+form+' firmado.',
 external?'Report to my sponsor and check with ISSS|Lapor ke sponsor dan konfirmasi ke ISSS|Avisar al patrocinador y consultar a ISSS':'Submit SEVIS Check-In in the ISSS Portal|Kirim SEVIS Check-In di ISSS Portal|Enviar SEVIS Check-In en el portal ISSS',
 'Class attendance is enough|Cukup hadir di kelas|Basta con ir a clase'),
 q('validation','check','SEVIS · '+(j?'Validation (J)':'SEVIS registration (F-M)'),
 'Submission is not the final check. Verify the record above and follow up if missing.|Pengiriman formulir belum menyelesaikan proses. Periksa status di atas dan tindak lanjuti jika belum ada.|Tras enviar, comprueba el estado indicado y consulta si falta.',
 external?'Confirm validation with the program officer|Pastikan validasi dengan petugas sponsor|Confirmar con el responsable del programa':'Confirm completion in ISSS Portal|Cek penyelesaian di ISSS Portal|Confirmar en el portal ISSS',
 'Rely on my boarding pass|Andalkan boarding pass|Usar la tarjeta de embarque'),
 q('enroll',j?'jwork':'fwork','First semester|Semester pertama|Primer semestre',
 'Attend orientation. Your schedule may drop below full-time if you leave a class. Check with ISSS or your sponsor before any reduction.|Ikuti orientasi. Membatalkan mata kuliah bisa membuatmu di bawah beban penuh. Konsultasikan dulu dengan ISSS atau sponsor.|Asiste a orientación. Consulta con ISSS o el patrocinador antes de reducir la carga completa.',
 'Keep a full course load and consult first|Tetap ambil beban penuh dan konsultasi dulu|Mantener carga completa y consultar primero',
 'Drop now and report later|Batalkan dulu, lapor kemudian|Dar de baja y avisar después')
 ];
}

export function hiringSteps(path,i,role,kind='ie',existing=false){
 const q=step(i),intl=!!path,external=path==='ext',j=intl&&path!=='f',doc=j?'DS-2019':'I-20',fws=kind==='fws'&&!intl;
 const steps=[
 q('listing',intl?'hr':'work','HireADore · '+role.office,
 intl?'For international students, Vanderbilt uses Institutional Employment (IE). Federal Work-Study (FWS) is not available.|Bagi mahasiswa internasional, Vanderbilt memakai Institutional Employment (IE). Federal Work-Study (FWS) tidak tersedia.|Vanderbilt usa Institutional Employment (IE) para estudiantes internacionales. No se ofrece Federal Work-Study (FWS).':
 fws?'In this case financial aid includes an FWS award. Check your remaining award and the job’s funding.|Dalam latihan ini bantuan keuanganmu mencakup FWS. Cek sisa alokasi dan jenis pendanaan posisi.|Esta práctica incluye una ayuda FWS. Comprueba el saldo y la financiación del puesto.':
 'You do not have a Federal Work-Study award. Look for institutional roles on HireADore.|Kamu tidak memiliki alokasi Federal Work-Study. Cari posisi institusional di HireADore.|No tienes ayuda Federal Work-Study. Busca un puesto institucional en HireADore.',
 fws?'Verify eligibility with Financial Aid and the hiring unit|Konfirmasi kelayakan dengan Financial Aid dan unit perekrut|Confirmar elegibilidad con Ayuda Financiera y el departamento':'Institutional Employment · IE',
 fws?'Count the entire award as cash now|Langsung masukkan seluruh bantuan ke dompet|Cobrar toda la ayuda de inmediato':'Federal Work-Study · FWS'),
 q('cv',role.url,role.title,'The posting requests a résumé and availability. The supervisor wants evidence of relevant skills.|Lowongan meminta CV dan jadwal kerja. Penyelia ingin bukti keterampilan yang relevan.|La oferta pide currículum y disponibilidad. El equipo busca experiencia relevante.',
 'Tailor my résumé and include my free hours|Sesuaikan CV dan lampirkan jadwal kosong|Adaptar el currículum e indicar horario',
 'Send only my class list|Hanya kirim daftar mata kuliah|Enviar solo mis asignaturas'),
 q('interview',role.url,'Interview · '+role.office+'|Wawancara · '+role.office+'|Entrevista · '+role.office,role.ask,role.good,role.bad),
 q('offer','work','Offer letter|Surat tawaran|Oferta',
 'A simulated offer arrived. Check duties, employer, worksite, pay, weekly hours and dates before accepting. No shift has begun.|Ada tawaran simulasi. Periksa tugas, pemberi kerja, lokasi, upah, jam mingguan dan tanggal sebelum menerima. Kerja belum dimulai.|Revisa tareas, empleador, lugar, pago, horas y fechas de la oferta ficticia. Aún no trabajas.',
 'Accept the reviewed offer, subject to clearance|Terima tawaran setelah diperiksa, tunggu izin kerja|Aceptar la oferta revisada, pendiente de autorización',
 'Work immediately without onboarding|Langsung bekerja tanpa orientasi administrasi|Empezar sin trámites')
 ];
 if(intl)steps.push(
 q('hours','hr','Fall / Spring · Vanderbilt|Semester gugur dan semi · Vanderbilt|Otoño y primavera · Vanderbilt',
 'The in-term Vanderbilt limit in this scenario is 19 hours across all campus jobs. You already have 14 scheduled. The immigration ceiling of 20 does not override a lower campus limit.|Dalam semester ini Vanderbilt membatasi total semua pekerjaan kampus menjadi 19 jam per minggu. Sudah terjadwal 14 jam. Batas imigrasi 20 jam tidak menghapus batas kampus yang lebih rendah.|Vanderbilt limita el total semanal a 19 horas en este semestre. Ya tienes 14. El tope migratorio de 20 no sustituye el límite menor del campus.',
 'Add 5 hours at most|Tambah maksimal 5 jam|Añadir como máximo 5 horas','Add 6 hours|Tambah 6 jam|Añadir 6 horas'),
 q('approval',j?'jwork':'fwork',j?'J-1 · '+role.office:'F-1 · '+role.office,
 j?(external?'An outside sponsor issued your DS-2019. Its Responsible Officer must authorize this specific job before you work.|DS-2019 diterbitkan sponsor luar. Responsible Officer sponsor harus mengizinkan pekerjaan khusus ini sebelum kamu bekerja.|Tu patrocinador externo emitió el DS-2019. Su Responsible Officer debe autorizar este puesto antes de trabajar.':
 'Stay full-time and in good standing. ISSS recommends the J Student Employment Application two weeks early. Wait for approval for this specific position in SEVIS.|Pertahankan studi penuh dan prestasi akademik yang baik. ISSS menyarankan pengajuan J Student Employment Application dua minggu lebih awal. Tunggu persetujuan di SEVIS untuk posisi ini.|Mantén estudios completos y buen rendimiento. ISSS recomienda solicitar J Student Employment Application dos semanas antes. Espera la autorización específica en SEVIS.'):
 'Maintain F-1 status. Confirm the employer and duties qualify for on-campus employment with ISSS. Most VUMC jobs do not qualify. This exercise assumes a qualifying campus role.|Jaga status F-1. Pastikan pemberi kerja dan tugas memenuhi kriteria kerja kampus dengan ISSS. Sebagian besar posisi VUMC tidak memenuhi syarat. Latihan ini mengasumsikan posisi kampus yang memenuhi syarat.|Mantén el estatus F-1. Confirma con ISSS que empleador y tareas califican. La mayoría de puestos VUMC no califican. Aquí se simula un puesto válido.',
 external?'Get written approval from my sponsor first|Dapatkan izin tertulis sponsor terlebih dulu|Obtener autorización escrita del patrocinador':
 j?'Apply to ISSS and verify approval and dates|Ajukan ke ISSS lalu cek persetujuan dan masa berlakunya|Solicitar a ISSS y verificar autorización y fechas':
 'Confirm eligibility before starting|Pastikan kelayakan sebelum mulai|Verificar elegibilidad antes de empezar',
 'Assume a campus address is enough|Anggap alamat di kampus sudah cukup|Confiar solo en la dirección del campus'));
 if(j&&!external)steps.push(q('renew','jwork','J-1 · SEVIS',
 'This permission lasts up to 12 months at a time. Check the actual end date. Your appointment is being extended.|Izin ini berlaku maksimal 12 bulan setiap kali disetujui. Periksa tanggal berakhirnya. Masa kerjamu akan diperpanjang.|El permiso se otorga hasta por 12 meses. Verifica la fecha final. Tu puesto se prolongará.',
 'Request renewal early and avoid work during gaps|Ajukan perpanjangan lebih awal dan hentikan kerja bila ada jeda izin|Renovar con tiempo y no trabajar durante interrupciones',
 'Continue after expiration without approval|Tetap bekerja setelah izin berakhir|Seguir trabajando tras vencer el permiso'));
 if(intl&&!existing)steps.push(
 q('ssntime','ssn','First SSN · SSA|SSN pertama · SSA|Primer SSN · SSA',
 external?'Check timing with your sponsor, including SEVIS validation and the earliest date for an on-campus SSN application.|Cek jadwal dengan sponsor, termasuk validasi SEVIS dan tanggal pertama boleh mengajukan SSN untuk pekerjaan kampus.|Consulta fechas con el patrocinador, incluida la validación SEVIS y fecha para solicitar el SSN.':
 'New student on Vanderbilt documents. Complete SEVIS check-in, allow 10 business days in the U.S. and apply no earlier than 30 days before work starts.|Untuk mahasiswa baru dengan dokumen Vanderbilt, selesaikan SEVIS check-in, tunggu 10 hari kerja sejak tiba di AS dan ajukan paling awal 30 hari sebelum mulai bekerja.|Con documentos Vanderbilt, completa el registro SEVIS, espera 10 días hábiles en EE. UU. y solicita como máximo 30 días antes de empezar.',
 'Check-in confirmed, timing verified, offer in hand|Check-in terkonfirmasi, waktunya sesuai, tawaran sudah ada|Registro confirmado, plazo correcto y oferta en mano',
 'Apply before traveling|Ajukan sebelum berangkat|Solicitar antes del viaje'),
 q('support','ssn','SSN · '+role.office,
 'You have a qualifying offer. You need evidence of employment for Social Security.|Kamu punya tawaran yang memenuhi syarat. Pengajuan SSN memerlukan bukti pekerjaan.|La oferta es válida. Necesitas acreditar el empleo para el SSN.',
 'Ask my supervisor for the signed employment support form|Minta formulir pendukung kerja bertanda tangan penyelia|Pedir el formulario laboral firmado por mi supervisor',
 'Write my own letter as the employer|Tulis sendiri surat atas nama pemberi kerja|Firmar en nombre del empleador'),
 q('letter','ssn','SSN · '+(external?'Sponsor':'ISSS'),
 external?'Your sponsor maintains SEVIS. Vanderbilt ISSS cannot issue this SSN letter.|Sponsor luar mengelola SEVIS. ISSS Vanderbilt tidak dapat menerbitkan surat SSN ini.|El patrocinador gestiona SEVIS. ISSS no puede emitir esta carta.':
 'Use ISSS Portal → General Forms Upload → Social Security Letter Request. Attach the signed support form.|Buka ISSS Portal → General Forms Upload → Social Security Letter Request. Lampirkan formulir pendukung bertanda tangan.|En ISSS Portal → General Forms Upload → Social Security Letter Request, adjunta el formulario firmado.',
 external?'Request the letter from the DS-2019 sponsor|Minta surat dari sponsor penerbit DS-2019|Solicitar carta al patrocinador del DS-2019':'Submit and wait for the ISSS letter|Ajukan dan tunggu surat ISSS|Enviar y esperar la carta ISSS',
 'Use my student ID alone|Gunakan kartu mahasiswa saja|Usar solo el carné'),
 q('applySSA','ssn','Social Security Administration',
 'Start the SSN application through SSA. Follow local office instructions. No personal data goes into this game.|Mulai pengajuan SSN di SSA. Ikuti petunjuk kantor setempat. Jangan masukkan data pribadi ke gim.|Inicia la solicitud con SSA. Sigue las instrucciones locales. No des datos personales al juego.',
 'Save online receipt and schedule an SSA visit|Simpan bukti daring dan buat janji di SSA|Guardar recibo y pedir cita en SSA',
 'Apply for a new visa|Ajukan visa baru|Pedir otra visa'),
 q('originals','ssn','SSA · '+doc,
 'Your appointment is today. Bring original passport, current I-94, '+doc+', employment and sponsor or ISSS letters, authorization if applicable and application receipt.|Hari ini jadwalmu. Bawa paspor asli, I-94 terbaru, '+doc+', surat kerja dan surat sponsor atau ISSS, izin bila berlaku, serta bukti pengajuan.|Lleva pasaporte original, I-94 actual, '+doc+', cartas laborales y del patrocinador o ISSS, autorización si corresponde y recibo.',
 'Attend in person and keep proof for HR|Hadir langsung dan simpan bukti untuk HR|Asistir en persona y guardar constancia para RR. HH.',
 'Send the passport by chat|Kirim paspor lewat obrolan|Mandar el pasaporte por chat'),
 q('pending','ssa','SSN · HR',
 'SSN pending. An SSN identifies a worker. It neither authorizes work nor replaces I-9 checks. Card delivery is not a universal condition for starting work.|SSN sedang diproses. SSN adalah nomor identifikasi, bukan izin kerja atau pengganti I-9. Penerimaan kartu bukan syarat universal untuk mulai bekerja.|SSN pendiente. Es un identificador, no reemplaza la autorización laboral ni el I-9. No siempre hay que esperar la tarjeta.',
 'Give HR application proof and confirm start instructions|Serahkan bukti pengajuan ke HR dan konfirmasi waktu mulai|Dar constancia a RR. HH. y confirmar cuándo empezar',
 'Use the SSA receipt as work authorization|Pakai bukti pengajuan sebagai izin kerja|Usar el recibo de SSA como permiso'));
 if(!existing)steps.push(
 q('i91','i9','Form I-9 · 1',
 'Offer accepted. Submit Vanderbilt’s student compliance form, then follow the HireRight invitation. Vanderbilt asks for Section 1 before the first day.|Tawaran diterima. Lengkapi formulir kepatuhan daring mahasiswa Vanderbilt, lalu ikuti undangan HireRight. Vanderbilt meminta Bagian 1 sebelum hari pertama.|Oferta aceptada. Envía el formulario de cumplimiento y sigue la invitación de HireRight. Vanderbilt pide la sección 1 antes del primer día.',
 'Complete my own Section 1|Lengkapi Bagian 1 sebagai pekerja|Completar mi sección 1',
 'Complete Section 2 for the employer|Isi Bagian 2 untuk pemberi kerja|Completar la sección del empleador'),
 q('i92','i9','Form I-9 · 2',
 'Schedule document review with the I-9 office. Normally the employer completes Section 2 within three business days of starting. This story schedules it early.|Jadwalkan pemeriksaan dengan kantor I-9. Biasanya pemberi kerja melengkapi Bagian 2 dalam tiga hari kerja sejak mulai. Dalam cerita ini pemeriksaan dilakukan lebih awal.|Pide cita para verificar documentos. Normalmente el empleador completa la sección 2 en tres días hábiles tras empezar. Aquí se adelanta.',
 'Present acceptable original documents from the I-9 lists|Tunjukkan dokumen asli yang memenuhi daftar I-9|Presentar originales válidos de las listas I-9',
 'Show only the offer letter|Bawa surat tawaran saja|Mostrar solo la oferta'));
 if(intl&&!existing)steps.push(
 q('tax','hr','Sprintax Calculus · W-4',
 'Check that your department requested Sprintax Calculus access. Follow International Tax Office instructions, including the W-4.|Pastikan unit kerja meminta akses Sprintax Calculus. Ikuti petunjuk International Tax Office, termasuk W-4.|Confirma el acceso a Sprintax Calculus y sigue las instrucciones de International Tax Office, incluido W-4.',
 'Complete my record and verify payroll with HR|Lengkapi profil dan cek administrasi gaji dengan HR|Completar mi perfil y verificar nómina con RR. HH.',
 'Ignore payroll setup|Abaikan pengaturan gaji|Ignorar la nómina'));
 if(existing)steps.push(q('rehire','i9','HR · '+role.office,
 'Same employer in this exercise. Ask HR what must be updated. Keep the same SSN if you have one.|Latihan ini memakai pemberi kerja yang sama. Cek dengan HR apa yang harus diperbarui. SSN yang sudah ada tetap sama.|Mismo empleador en este caso. Consulta qué actualizar con RR. HH. Conserva el mismo SSN si ya tienes uno.',
 'Confirm onboarding and work dates with HR|Konfirmasi administrasi dan tanggal kerja dengan HR|Confirmar trámites y fechas con RR. HH.',
 'Apply for another SSN|Ajukan SSN baru|Solicitar otro SSN'));
 return steps;
}
export function cardSteps(i){
 const q=step(i);return [
 q('card','ssn','SSN · Registrar',
 'Time passes. Your card arrives. Vanderbilt students take it to the Registrar first. Never mail or email the card.|Waktu berlalu. Kartumu tiba. Mahasiswa Vanderbilt harus membawanya ke Registrar dahulu. Jangan kirim kartu melalui pos atau surel.|Llega la tarjeta. Preséntala primero en Registrar. No la envíes por correo postal ni electrónico.',
 'Take it securely to the Registrar|Bawa secara aman ke Registrar|Llevarla al Registrar',
 'Email a picture|Kirim foto lewat surel|Enviar foto por correo'),
 q('update','ssn','I-9 · International Tax Office',
 'After the Registrar, arrange secure updates with I-9 and International Tax Office. Update Sprintax Calculus.|Setelah Registrar, koordinasikan pembaruan secara aman dengan kantor I-9 dan International Tax Office. Perbarui Sprintax Calculus.|Después del Registrar, coordina la actualización segura con I-9 e International Tax Office. Actualiza Sprintax Calculus.',
 'Confirm all three records|Konfirmasi ketiga catatan|Confirmar los tres registros',
 'Only update my campus profile|Hanya ubah profil kampus|Cambiar solo mi perfil universitario')
 ];
}

export function packet(id,path,i){
 const doc=path==='f'?'I-20':'DS-2019';
 const passport='Passport|Paspor|Pasaporte',funds='Proof of funding|Bukti pendanaan|Prueba de fondos',admission='Admission letter|Surat penerimaan|Admisión';
 const visa='Visa stamp|Visa di paspor|Visa',receipt='SSA receipt|Bukti SSA|Recibo SSA',support='Employment & support letters|Surat kerja dan pendukung|Cartas de trabajo y apoyo';
 const i94='I-94',other=path==='f'?'DS-2019':'I-20',extra='Student ID|Kartu kampus|Carné',seat='Boarding pass|Kartu naik pesawat|Tarjeta de embarque';
 const choices={
  request:path!=='ext'&&[[admission,passport,funds],[extra,seat]],
  checkin:path!=='ext'&&[[doc,passport,visa,i94],[other,seat]],
  originals:[[receipt,passport,i94,doc,support,...(path==='f'?[]:['J-1 work approval|Izin kerja J-1|Permiso laboral J-1'])],[extra,other]]
 }[id];
 if(!choices)return null;
 const [need,unused]=choices;
 return [need[0],unused[0],...need.slice(1,-1),unused[1],need.at(-1)].map(x=>({name:lang(x,i),required:need.includes(x)}));
}
