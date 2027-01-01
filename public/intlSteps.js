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

// Group a short decision with the ordered checklist it represents. The original
// IDs remain the permanent save format, even when a student changes language.
function group(steps,through,decision){
 const index=steps.findIndex(x=>x.id===through);
 if(index<0)throw Error('Missing checklist item '+through);
 return {end:index+1,decision}
}
export function arrivalPlan(path,i,profile,history=[]){
 const full=arrivalSteps(path,i);
 if(!full.length||!profile)return {steps:full,split:full.length?10:0};
 const t=text=>lang(text,i), q=step(i), external=path==='ext', j=path!=='f',doc=j?'DS-2019':'I-20';
 // A partially completed old journey stays on its original route.
 const visa=history?.[0]==='sponsor'?'initial':profile.visa;
 const active=visa==='active',transfer=visa==='transfer';
 if(active){
  const status=q('status',j?'https://www.vanderbilt.edu/isss/immigration/j-1-students/':'https://www.vanderbilt.edu/isss/immigration/f-1-students/reduced-course-load-authorization-form/',
   'Your schedule changed|Jadwalmu berubah|Cambio de horario',
   'You already checked in. A course conflicts with your project, but dropping it might put you below full time. What comes first?|Kamu sudah lapor kedatangan. Satu kelas bentrok dengan proyekmu. Jika dibatalkan, beban kuliahmu bisa kurang. Apa langkah pertama?|Ya completaste el registro. Una clase coincide con tu proyecto, pero dejarla puede reducir tu carga por debajo del mínimo. ¿Qué haces primero?',
   external?'Check with my program sponsor before dropping|Konsultasi ke sponsor sebelum membatalkan kelas|Consultar con mi patrocinador antes de dejarla':
   'Consult ISSS and get any required approval first|Konsultasi ke ISSS dan dapatkan izin yang diperlukan dulu|Consultar con ISSS y obtener antes la autorización necesaria',
   'Drop it first and tell my advisor next month|Batalkan dulu dan lapor bulan depan|Dejarla y avisar el mes próximo');
  return {steps:[status],split:0,groups:[{end:1,decision:status}]}
 }
 const steps=full.slice(),groups=[];
 if(transfer){
  const change=q('transfer','https://www.vanderbilt.edu/isss/transferring-your-sevis-record-to-vanderbilt/',
   'SEVIS · Vanderbilt',
   external?'You are changing schools within the U.S. Your DS-2019 is sponsored externally. Admission alone does not update your program.|Kamu pindah kampus di AS. DS-2019 kamu diterbitkan sponsor luar. Surat penerimaan saja belum memperbarui programmu.|Cambias de universidad dentro de EE. UU. Tu DS-2019 tiene patrocinio externo. La admisión por sí sola no actualiza el programa.':
   'You are staying in the U.S. between schools. Check eligibility and release dates with your current school and Vanderbilt ISSS.|Kamu tetap di AS saat pindah kampus. Cek syarat dan tanggal pengalihan SEVIS bersama kampus lama dan ISSS Vanderbilt.|Te quedas en EE. UU. al cambiar de universidad. Confirma los requisitos y la fecha de transferencia con tu universidad e ISSS.',
   external?'Ask my sponsor and ISSS to confirm the steps before I change schools|Pastikan prosedurnya dengan sponsor dan ISSS sebelum pindah|Consultar los pasos con mi patrocinador e ISSS antes del traslado':
   'Complete the ISSS transfer questionnaire and request release from my school|Isi kuesioner transfer ISSS dan minta kampus lama mengalihkan SEVIS|Completar el cuestionario de ISSS y solicitar el traslado en mi universidad',
   'Assume admission transfers my SEVIS record|Anggap SEVIS otomatis pindah saat diterima|Suponer que la admisión transfiere SEVIS');
  steps.splice(0,10,change);
  groups.push(group(steps,'transfer',change))
 }else{
  const request=steps.find(x=>x.id==='request');
  const selfFunded=profile.funding==='self',assistant=['ra','ta'].includes(profile.funding);
  const funds=assistant?t('Check your assistantship letter and its duties.|Cek surat penunjukan asisten dan tugasnya.|Revisa tu carta de ayudantía y las tareas.'):
   selfFunded?t('Check the proof of funds requested.|Cek bukti dana yang diminta.|Revisa el comprobante de fondos solicitado.'):
   t('Check what the award covers.|Cek komponen pendanaan yang ditanggung.|Revisa qué cubre la beca.');
  const grant=external?{...request,scene:funds+' '+request.scene,good:t('Request the DS-2019 from my sponsor|Minta DS-2019 dari sponsor|Pedir el DS-2019 a mi patrocinador'),bad:t('Ask Vanderbilt for a second DS-2019|Minta DS-2019 kedua dari Vanderbilt|Pedir un segundo DS-2019 a Vanderbilt')}:
   {...request,scene:t('Your admission email is here. Activate your VUnetID. Which documents go with your request?|Surel penerimaan tiba. Aktifkan VUnetID. Berkas apa yang disertakan dalam permohonanmu?|Llegó tu admisión. Activa tu VUnetID. ¿Qué documentos acompañan tu solicitud?')+' '+funds,
    good:t('Admission letter, passport ID page and proof of funds|Surat penerimaan, halaman identitas paspor, dan bukti dana|Carta de admisión, página de datos del pasaporte y prueba de fondos'),
    bad:t('Student ID and a plane ticket|Kartu mahasiswa dan tiket pesawat|Carné universitario y billete de avión')};
  groups.push(group(steps,'signed',grant));
  // Home country alone does not establish citizenship or legal status.
  const exempt=history?.[5]!=='ds160'&&['Canada','Bermuda','CA','BM'].includes(profile.country);
  if(exempt){
   const check=q('verifyVisa','visa','SEVIS · I-901',
    'In this story, your advisor confirms a visa stamp exemption. Your school or sponsor still needs to confirm documents and fees.|Dalam cerita ini, penasihat mengonfirmasi pengecualian stempel visa. Tetap cek dokumen dan biaya dengan kampus atau sponsor.|En esta historia se confirma una exención de visado. Revisa documentos y tasas con tu universidad o patrocinador.',
    'Verify my signed document and retain any required I-901 receipt|Periksa dokumen bertanda tangan dan simpan bukti I-901 bila wajib|Verificar el documento firmado y guardar el recibo I-901 si corresponde',
    'Travel with only an admission letter|Berangkat hanya dengan surat penerimaan|Viajar solo con la carta de admisión');
   steps.splice(5,3,check);groups.push(group(steps,'verifyVisa',check));
   steps.find(x=>x.id==='travel').scene=t('The advisor confirmed this scenario’s visa exemption. Check the 30-day initial entry window.|Penasihat sudah mengonfirmasi pengecualian dalam cerita ini. Cek batas 30 hari untuk masuk pertama kali.|Tu asesor confirmó la exención de este caso. Revisa el plazo de 30 días para entrar por primera vez.');
   steps.find(x=>x.id==='cbp').good=t('Carry my passport and signed document|Bawa paspor dan dokumen bertanda tangan di tas kabin|Llevar a mano pasaporte y documento firmado')
  }else{
   const consulate=q('interview',j?'j':'f','DS-160 · '+(j?'J-1':'F-1'),
    'Verify names and dates with the issuer, then sign. In this story you need a visa. Which plan gets you ready for the interview?|Cek nama dan tanggal dengan penerbit, lalu tanda tangani. Dalam cerita ini kamu perlu visa. Bagaimana persiapan wawancaramu?|Revisa nombre y fechas con el emisor y firma. En esta historia necesitas visa. ¿Cómo preparas la entrevista?',
    'Check I-901, pay if required, submit DS-160 and follow consulate booking instructions|Cek I-901, bayar jika wajib, kirim DS-160, lalu ikuti petunjuk janji temu konsulat|Verificar I-901, pagar si procede, enviar DS-160 y seguir las instrucciones de cita',
    'Use my I-901 receipt as an interview appointment|Gunakan bukti bayar I-901 sebagai jadwal wawancara|Usar el recibo I-901 como cita');
   groups.push(group(steps,'interview',consulate))
  }
  const border=steps.find(x=>x.id==='cbp');
  const start=exempt?t('Travel documents ready.|Dokumen perjalanan siap.|Documentos de viaje listos.'):t('Your visa was issued in this story.|Dalam cerita ini visamu sudah terbit.|Se aprobó la visa en esta historia.');
  const board={...border,title:t('Next stop, Nashville|Tujuan berikutnya, Nashville|Próxima parada, Nashville'),
   scene:start+' '+t('You arrive 14 days before the program, within the 30-day window for initial entry. CBP inspects documents before baggage claim.|Kamu tiba 14 hari sebelum program dimulai, masih dalam batas 30 hari untuk masuk pertama kali. CBP memeriksa berkas sebelum bagasi diambil.|Llegas 14 días antes del programa, dentro del plazo de 30 días para la entrada inicial. CBP revisa documentos antes de recoger el equipaje.')};
  groups.push(group(steps,'cbp',board))
 }
 const split=groups.at(-1).end;
 const check=steps.find(s=>s.id==='checkin'),verify=steps.find(s=>s.id==='validation');
 if(transfer&&!external)check.scene=t('You have your transfer document. Complete online SEVIS check-in promptly at Vanderbilt. Confirm the deadline with ISSS.|Dokumen transfermu sudah siap. Segera lapor SEVIS daring di Vanderbilt dan pastikan tenggatnya dengan ISSS.|Ya tienes tu documento de traslado. Completa pronto el registro SEVIS en Vanderbilt y confirma el plazo con ISSS.');
 const first={...check,title:'I-94 · SEVIS check-in',
  scene:t('Check your latest I-94. Update your address, U.S. phone and emergency contact in YES.|Cek I-94 terbaru. Perbarui alamat, nomor AS, dan kontak darurat di YES.|Revisa el último I-94. Actualiza dirección, teléfono y contacto de emergencia en YES.')+' '+check.scene};
 const last={...verify,title:t('Ready for class?|Siap kuliah?|¿Listo para clase?'),
  scene:t('Before orientation, confirm your SEVIS record. Ask before reducing your course load.|Sebelum orientasi, pastikan status SEVIS. Konsultasikan dulu sebelum mengurangi beban kuliah.|Antes de la orientación, verifica tu registro SEVIS. Consulta antes de reducir la carga académica.'),
  good:external?verify.good:t('Check the ISSS Portal for|Cek ISSS Portal untuk|Buscar en el portal ISSS')+' '+(j?'Validation (J)':'SEVIS registration (F-M)'),
  bad:t('Assume uploading alone completes check-in|Anggap unggah berkas saja sudah cukup|Suponer que solo subir archivos basta')};
 groups.push(group(steps,'checkin',first),group(steps,'enroll',last));
 return {steps,split,groups}
}

export function hiringPlan(path,i,role,kind,existing,profile){
 const steps=hiringSteps(path,i,role,kind,existing);
 if(!profile)return {steps};
 const t=text=>lang(text,i),find=id=>steps.find(s=>s.id===id),groups=[];
 const interview=find('interview');
 const apply=path?t('You applied for an Institutional Employment (IE) job. At your interview…|Kamu melamar lewat Institutional Employment (IE). Saat wawancara…|Solicitaste un puesto de Institutional Employment (IE). En la entrevista…'):
  kind==='fws'?t('You verified your FWS award and submitted your résumé. The supervisor asks…|Kamu mengecek alokasi FWS dan mengirim CV. Penyelia bertanya…|Verificaste tu ayuda FWS y enviaste el currículum. Te preguntan…'):
  t('You sent your résumé and available hours. Your supervisor asks…|Kamu mengirim CV dan jadwal kosong. Penyelia bertanya…|Enviaste el currículum y tu horario. Te preguntan…');
 groups.push(group(steps,'interview',{...interview,scene:apply+' '+interview.scene}));
 if(path){
  const auth=find('approval');
  const limit=t('The offer fits the 19-hour limit across Vanderbilt jobs this term. Check pay, dates and duties.|Tawaran sesuai batas 19 jam per pekan untuk gabungan pekerjaan Vanderbilt semester ini. Cek upah, tanggal, dan tugas.|La oferta respeta el límite de 19 horas semanales entre empleos de Vanderbilt este semestre. Revisa salario, fechas y tareas.');
  const permissions=path==='f'?t('Check that the employer and duties qualify as on-campus work.|Pastikan pemberi kerja dan tugas memenuhi syarat kerja kampus.|Confirma que empleador y tareas califican como trabajo en el campus.'):
   path==='ext'?t('Your DS-2019 was issued externally. Who must authorize this job first?|DS-2019 diterbitkan sponsor luar. Siapa yang harus mengizinkan kerja ini dahulu?|Tu DS-2019 es externo. ¿Quién debe autorizar este empleo primero?'):
   t('This position needs prior approval in SEVIS, even for an assistantship.|Posisi ini perlu izin sebelumnya di SEVIS, termasuk untuk asisten.|Este puesto requiere autorización previa en SEVIS, incluso para ayudantías.');
  groups.push(group(steps,find('renew')?'renew':'approval',{...auth,scene:limit+' '+permissions}))
 }else groups.push(group(steps,'offer',find('offer')));
 let last;
 if(existing)last=find('rehire');
 else if(path){
  if(['transfer','active'].includes(profile.visa)&&path!=='ext')find('ssntime').scene=t('Verify your SEVIS record and eligibility with ISSS. Confirm the application date, at most 30 days before the start of campus work.|Periksa status SEVIS dan kelayakanmu dengan ISSS. Konfirmasi waktu pengajuan, paling awal 30 hari sebelum kerja kampus dimulai.|Revisa tu registro y requisitos con ISSS. Confirma la fecha de solicitud, como máximo 30 días antes de iniciar el empleo en el campus.');
  const letter=path==='ext'?t('Get your letter from your sponsor.|Minta surat dari sponsor penerbit DS-2019.|Pide la carta a tu patrocinador.'):
   t('Use your supervisor’s signed form to request an ISSS letter.|Gunakan formulir bertanda tangan penyelia untuk meminta surat ISSS.|Pide la carta de ISSS con el formulario firmado por tu supervisor.');
  const after=t('Confirm timing. Apply through SSA and take the originals to your appointment. Your SSN is pending. Can you start?|Cek jadwal. Ajukan ke SSA dan bawa berkas asli sesuai janji temu. SSN masih diproses. Boleh mulai kerja?|Confirma las fechas. Solicita el SSN ante la SSA y lleva originales a tu cita. ¿Puedes empezar con el SSN pendiente?');
  const good=t('Check authorization and start date with HR. Complete I-9 and Sprintax as instructed|Cek izin dan tanggal mulai dengan HR. Lengkapi I-9 dan Sprintax sesuai petunjuk|Confirmar permiso y fecha con RR. HH. y completar I-9 y Sprintax según las indicaciones');
  last={...find('pending'),title:'SSN · I-9 · Sprintax',url:sources.ssn,scene:letter+' '+after,good}
 }else last={...find('i92'),title:'Form I-9',
  scene:t('You submitted the compliance form and your own Section 1 through HireRight. What do you take to the I-9 document review?|Kamu mengirim formulir kepatuhan dan melengkapi Bagian 1 sendiri di HireRight. Apa yang dibawa saat pemeriksaan I-9?|Enviaste el formulario de cumplimiento y completaste tu sección 1 con HireRight. ¿Qué llevas a la revisión I-9?')};
 groups.push(group(steps,steps.at(-1).id,last));
 return {steps,groups}
}

export function cardPlan(i,profile){
 const steps=cardSteps(i);
 if(!profile)return {steps};
 const t=text=>lang(text,i);
 return {steps,groups:[group(steps,'update',{...steps[0],title:'SSN · Registrar',
  scene:t('Your card arrived after your first shift. How do you update your details securely?|Kartu SSN tiba setelah giliran pertama. Bagaimana kamu memperbarui data secara aman?|Tu tarjeta llegó después del primer turno. ¿Cómo actualizas tus datos de forma segura?'),
  good:t('Visit the Registrar first, then update I-9, International Tax and Sprintax|Datangi Registrar dulu, lalu perbarui data I-9, International Tax, dan Sprintax|Ir primero al Registro y actualizar I-9, Impuestos Internacionales y Sprintax')})]}
}

// Distinct optional practical-training rehearsals. All offers, authorizations,
// dates and employer records are fictional; nothing is sent to an agency.
export function trainingOptions(path){
 return path==='f'?['cpt','opt']:path==='j'||path==='ext'?['at']:[];
}
export function trainingPlan(path,i,type){
 if(!trainingOptions(path).includes(type))return {steps:[]};
 const q=step(i),external=path==='ext';
 const cpt=iss+'immigration/f-1-students/employment/cpt/';
 const opt=iss+'immigration/f-1-students/employment/opt/';
 const at=iss+'immigration/j-1-students/employment/at/';
 const employer=q('trainingOffer',type==='cpt'?cpt:at,'Training offer|Tawaran pelatihan|Oferta de formación',
  'A fictional internship offer arrives. Review its duties, employer, location, hours and dates. It relates to your field of study.|Tawaran magang fiktif tiba. Periksa tugas, pemberi kerja, lokasi, jam, dan tanggalnya; pekerjaan terkait bidang studi.|Llega una oferta de prácticas ficticia. Revisa funciones, empleador, lugar, horas y fechas; está relacionada con tus estudios.',
  'Collect the offer and employment details|Ambil surat tawaran dan rincian pekerjaan|Recoger la oferta y los detalles','Do not start work|Jangan langsung bekerja|No empezar a trabajar');
 if(type==='cpt')return {steps:[
  q('cptAcademic',cpt,'CPT · academic advising|CPT · bimbingan akademik|CPT · asesoría académica',
   'Meet your academic adviser. Confirm that this training is integral to your curriculum and meets the current program and ISSS requirements. Do not assume any internship qualifies.|Temui pembimbing akademik. Pastikan pelatihan ini bagian integral kurikulum dan memenuhi persyaratan program dan ISSS terbaru. Jangan menganggap semua magang memenuhi syarat.|Reúnete con tu asesor. Confirma que la formación forma parte del plan de estudios y cumple los requisitos actuales de ISSS.',
   'Review the program requirement and document the academic plan|Periksa persyaratan dan catat rencana akademik|Revisar requisitos y registrar plan académico','Wait for verification|Tunggu verifikasi|Esperar verificación'),
  employer,
  q('cptRequest',cpt,'CPT · ISSS request|CPT · pengajuan ISSS|CPT · solicitud ISSS',
   'Complete the simulated CPT request with your offer and academic confirmation. An ISSS adviser checks the specific employment before approval.|Lengkapi permohonan CPT simulasi dengan tawaran dan konfirmasi akademik. Penasihat ISSS meninjau pekerjaan tertentu sebelum persetujuan.|Completa la solicitud CPT simulada con oferta y confirmación académica. ISSS revisa el empleo específico antes de autorizar.',
   'Hand the fictional request to ISSS|Serahkan berkas fiktif ke ISSS|Entregar solicitud ficticia a ISSS','Wait for review|Tunggu tinjauan|Esperar revisión'),
  q('cptApproval',cpt,'CPT · I-20 endorsement|CPT · persetujuan di I-20|CPT · autorización en I-20',
   'The fictional DSO records CPT authorization for this employer and period on your sample I-20. Check the employer and approved dates; submission is not authorization.|DSO fiktif mencatat persetujuan CPT untuk pemberi kerja dan periode ini pada I-20 contohmu. Periksa pemberi kerja dan tanggal; mengajukan bukan berarti disetujui.|El DSO ficticio registra CPT para este empleador y periodo en el I-20. Verifica empleador y fechas; solicitar no es estar autorizado.',
   'Inspect and collect the endorsed practice I-20|Periksa dan ambil I-20 simulasi yang disahkan|Revisar y recoger el I-20 de práctica','Wait before work|Tunggu sebelum bekerja|Esperar antes de trabajar'),
  q('cptDates',cpt,'CPT · verified schedule|CPT · jadwal terverifikasi|CPT · horario verificado',
   'Confirm the work matches the authorized employer, location, hours and dates. Changes require a new check before working. This rehearsal does not authorize actual work.|Pastikan pekerjaan sesuai pemberi kerja, lokasi, jam, dan tanggal yang diizinkan. Perubahan harus diperiksa sebelum bekerja. Simulasi ini bukan izin kerja nyata.|Confirma que el trabajo coincide con empleador, lugar, horas y fechas autorizados. Revisa cambios antes de trabajar. Esta práctica no autoriza empleo real.',
   'Save the practice schedule in my journal|Simpan jadwal simulasi ke jurnal|Guardar el horario de práctica','Keep record|Simpan catatan|Guardar registro')
 ]};
 if(type==='opt')return {steps:[
  q('optAcademic',opt,'OPT · completion planning|OPT · rencana kelulusan|OPT · planificación de graduación',
   'Check your program completion date and eligibility with ISSS. OPT employment must relate directly to your field. Current filing windows and requirements must be verified with ISSS and USCIS.|Periksa tanggal penyelesaian program dan kelayakan bersama ISSS. Kerja OPT harus terkait langsung bidang studi. Periksa jendela pengajuan dan syarat terbaru dengan ISSS serta USCIS.|Comprueba fecha de finalización y elegibilidad con ISSS. El empleo OPT debe relacionarse con tus estudios. Verifica plazos y requisitos actuales.',
   'Record the fictional completion and requested training dates|Catat tanggal penyelesaian dan pelatihan fiktif|Registrar fechas ficticias de finalización y prácticas','Check first|Periksa dahulu|Comprobar primero'),
  q('optRequest',opt,'OPT · recommendation|OPT · rekomendasi|OPT · recomendación',
   'Meet your fictional DSO and prepare the recommendation request. Obtain the recommended I-20 before filing the USCIS application.|Temui DSO fiktif dan siapkan permohonan rekomendasi. Dapatkan I-20 berekomendasi sebelum mengajukan ke USCIS.|Reúnete con el DSO ficticio y prepara la solicitud de recomendación. Obtén el I-20 recomendado antes de presentar a USCIS.',
   'Collect the sample I-20 with OPT recommendation|Ambil I-20 contoh dengan rekomendasi OPT|Recoger el I-20 de muestra con recomendación OPT','Keep it secure|Jaga secara aman|Guardar de forma segura'),
  q('optFile','https://www.uscis.gov/i-765','OPT · I-765 application|OPT · permohonan I-765|OPT · solicitud I-765',
   'At the online USCIS practice station, assemble a sample I-765 and required evidence after receiving the DSO recommendation. Check current fees and filing instructions on official pages; do not enter actual identifiers or pay anything.|Di loket USCIS simulasi, susun I-765 contoh dan bukti yang diperlukan setelah menerima rekomendasi DSO. Periksa biaya dan instruksi resmi terbaru; jangan masukkan identitas asli atau membayar apa pun.|En la estación de práctica USCIS, reúne I-765 y pruebas de muestra tras recomendación del DSO. Verifica tasas e instrucciones actuales; no ingreses datos reales ni pagues.',
   'File the simulated application|Ajukan permohonan simulasi|Presentar solicitud simulada','No real submission|Tidak ada pengiriman nyata|Sin envío real'),
  q('optReceipt','https://www.uscis.gov/tools','OPT · receipt & case status|OPT · bukti dan status|OPT · recibo y estado',
   'A fictional receipt arrives. Save it and monitor the sample case. A receipt alone does not authorize employment.|Bukti penerimaan fiktif tiba. Simpan dan pantau status contoh. Bukti penerimaan saja bukan izin bekerja.|Llega un recibo ficticio. Guárdalo y sigue el estado de muestra. El recibo solo no autoriza empleo.',
   'Save the receipt and check practice case status|Simpan bukti dan periksa status kasus simulasi|Guardar recibo y revisar estado de práctica','Wait|Tunggu|Esperar'),
  q('optEAD',opt,'OPT · EAD arrival|OPT · penerimaan EAD|OPT · llegada de EAD',
   'In this scenario USCIS approves the request. Inspect the sample Employment Authorization Document (EAD), including validity dates. Do not begin before the authorized start; confirm actual approval and documents in real life.|Pada skenario ini USCIS menyetujui permohonan. Periksa contoh EAD beserta masa berlakunya. Jangan mulai sebelum tanggal diizinkan; pastikan persetujuan dan dokumen asli di dunia nyata.|En este escenario USCIS aprueba la solicitud. Revisa el EAD de muestra y vigencia. No empieces antes de la fecha autorizada; verifica los documentos reales.',
   'Check the fictional EAD and record the valid dates|Periksa EAD fiktif dan catat tanggal berlaku|Verificar el EAD ficticio y sus fechas','Keep it secure|Simpan aman|Guardar seguro'),
  q('optReport',opt,'OPT · employment reporting|OPT · laporan pekerjaan|OPT · informe de empleo',
   'Record directly related employment and address changes through the current reporting process as directed by ISSS. Keep the records and stay within applicable limits; check official guidance for your case.|Catat pekerjaan yang terkait dan perubahan alamat sesuai prosedur pelaporan terbaru arahan ISSS. Simpan catatan dan patuhi batas yang berlaku; periksa panduan resmi kasusmu.|Registra empleo relacionado y cambios de dirección según el proceso actual indicado por ISSS. Conserva registros y respeta límites vigentes.',
   'Submit the fictional employer report to my journal|Masukkan laporan pemberi kerja fiktif ke jurnal|Registrar informe ficticio de empleo en el diario','Review ongoing requirements|Tinjau kewajiban berikutnya|Revisar requisitos continuos')
 ]};
 return {steps:[
  employer,
  q('atAcademic',at,'AT · academic recommendation|AT · rekomendasi akademik|AT · recomendación académica',
   'Ask your academic adviser to review how the training relates to your degree and the offer details. Confirm program completion and proposed start and end dates with the sponsor.|Minta pembimbing akademik menilai keterkaitan pelatihan dengan gelar dan rincian tawaran. Konfirmasi penyelesaian program serta tanggal mulai dan selesai bersama sponsor.|Pide al asesor académico revisar relación con estudios y oferta. Confirma finalización y fechas con el patrocinador.',
   'Collect the fictional advisor recommendation and offer|Ambil rekomendasi pembimbing dan tawaran fiktif|Recoger recomendación y oferta ficticias','Wait for review|Tunggu tinjauan|Esperar revisión'),
  q('atRequest',at,'AT · sponsor request|AT · permohonan sponsor|AT · solicitud al patrocinador',
   external?'Your external DS-2019 sponsor is responsible for authorization. Bring the simulated offer and recommendation to the sponsor’s remote meeting; confirm its current instructions and deadlines.|Sponsor luar penerbit DS-2019 bertanggung jawab memberi izin. Bawa tawaran dan rekomendasi simulasi ke pertemuan daring sponsor; cek instruksi dan tenggatnya.|El patrocinador externo del DS-2019 autoriza. Lleva oferta y recomendación simuladas a la reunión remota; verifica instrucciones y plazos.':
   'Your J-1 sponsor must review the offer and recommendation before you start. For this exercise Vanderbilt ISSS is your sponsor. Confirm its current requirements and submission deadlines.|Sponsor J-1 harus meninjau tawaran dan rekomendasi sebelum mulai. Dalam latihan ini ISSS Vanderbilt adalah sponsor. Pastikan syarat dan tenggat terbarunya.|El patrocinador J-1 revisa oferta y recomendación antes del inicio. En esta práctica Vanderbilt ISSS patrocina; verifica requisitos y plazos.',
   'Hand the fictional AT packet to my sponsor|Serahkan berkas AT fiktif ke sponsor|Entregar expediente AT ficticio al patrocinador','Wait for written decision|Tunggu keputusan tertulis|Esperar decisión escrita'),
  q('atApproval',at,'AT · written authorization|AT · izin tertulis|AT · autorización escrita',
   'The fictional sponsor issues written authorization for a specific position. Check the required updated program documents and written terms with your sponsor. AT is not F-1 OPT and does not use an OPT EAD.|Sponsor fiktif menerbitkan izin tertulis untuk posisi khusus. Periksa dokumen program yang diperbarui dan ketentuan tertulis bersama sponsor. AT bukan OPT F-1 dan tidak menggunakan EAD OPT.|El patrocinador ficticio emite autorización escrita para un puesto concreto. Verifica documentos actualizados y condiciones. AT no es OPT F-1 ni usa su EAD.',
   'Collect and inspect the simulated sponsor authorization|Ambil dan periksa izin sponsor simulasi|Recoger y revisar autorización simulada','Wait|Tunggu|Esperar'),
  q('atDates',at,'AT · authorized schedule|AT · jadwal berizin|AT · horario autorizado',
   'Check employer, duties, location and authorized dates. Start only within the authorization; confirm any change with your actual sponsor before it takes effect.|Periksa pemberi kerja, tugas, lokasi, dan tanggal berizin. Mulai hanya dalam periode izin; konfirmasikan perubahan dengan sponsor asli sebelum berlaku.|Revisa empleador, funciones, lugar y fechas autorizadas. Empieza solo dentro del permiso; confirma cambios con tu patrocinador real.',
   'Save the fictional authorization schedule|Simpan jadwal izin fiktif|Guardar calendario de autorización ficticio','Keep record|Simpan catatan|Guardar registro'),
  q('atReport',at,'AT · follow-up|AT · tindak lanjut|AT · seguimiento',
   'Follow the actual sponsor’s reporting and evaluation instructions throughout training. In the simulation your records are complete; no real authorization has been created.|Ikuti ketentuan pelaporan dan evaluasi sponsor nyata sepanjang pelatihan. Dalam simulasi catatanmu lengkap; tidak ada izin nyata yang diterbitkan.|Sigue instrucciones de informes y evaluación del patrocinador real durante la formación. Aquí el registro está completo, sin autorización real.',
   'Record the follow-up in my journal|Simpan tindak lanjut ke jurnal|Registrar seguimiento en mi diario','Check ongoing requirements|Cek kewajiban berikutnya|Revisar obligaciones continuas')
 ]};
}
