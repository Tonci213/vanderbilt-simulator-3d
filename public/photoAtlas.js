import {communityPhotos} from './communityStops.js';
// Published photos stay at the source. Named grounds and dorms can differ
// from the closest panorama, so use the actual stop's key for comparison.
import {photos} from './credits.js';
import {same} from './tourRoute.js';
const atlas={
 ...communityPhotos,
 "alumni": [
  "https://cdn.vanderbilt.edu/vu-web/insidedores-wpcontent/20190418063656/alumni.jpg",
  "https://admissions.vanderbilt.edu/insidedores/2013/11/why-i-am-thankful-for-vu/alumni/",
  "Vanderbilt University Alumni Hall"
 ],
 "law": [
  "https://news.vanderbilt.edu/files/jd-program-1024x614-1.png",
  "https://news.vanderbilt.edu/2024/04/04/vanderbilt-law-announces-launch-of-undergraduate-minor-in-legal-studies/",
  "Vanderbilt University Law School Entrance"
 ],
 "wilson": [
  "https://cdn.vanderbilt.edu/vu-cas/wp-content/uploads/sites/58/2024/08/19171109/20230731HM0500-scaled.jpg",
  "https://as.vanderbilt.edu/psychology/news/",
  "David K. Wilson Hall at Vanderbilt University"
 ],
 "owen": [
  "https://news.vanderbilt.edu/files/Owen-Building.jpeg",
  "https://news.vanderbilt.edu/owen-building/",
  "Owen Graduate School of Management Building"
 ],
 "divinity": [
  "https://www.gilmc.com/Images/Projects/14001VDM/1.jpg",
  "https://www.gilmc.com/Projects/DivinitySchoolRenovation.html",
  "Vanderbilt Divinity School Renovation"
 ],
 "benton": [
  "https://cdn.vanderbilt.edu/vu-URL/wp-content/uploads/sites/138/2018/01/19213119/Benton.jpg",
  "https://www.vanderbilt.edu/religiouslife/facilities/benton-chapel/",
  "Benton Chapel at Vanderbilt University"
 ],
 "furman": [
  "https://boc-gis.app.vanderbilt.edu/portal/sharing/rest/content/items/47bbc5a0a25646beacec07b249d7b4d8/data",
  "https://storymaps.arcgis.com/stories/e46d35bf3d144b189b93f42547f466fc",
  "Furman Hall at Vanderbilt University"
 ],
 "neely": [
  "https://cdn.vanderbilt.edu/t2-main/as-prd/wp-content/uploads/sites/2/2026/05/CMAT-neely-main.jpg",
  "https://as.vanderbilt.edu/cinema-media-arts-theatre/programming/theatre-productions/",
  "Neely Auditorium"
 ],
 "bcc": [
  "https://bishopjosephjohnson.org/wp-content/uploads/2018/04/20130705_194131000_iOS.jpg",
  "https://bishopjosephjohnson.org/2018/04/12/otd-april-12-1984-bishop-joseph-johnson-black-cultural-center/",
  "Bishop Joseph Johnson Black Cultural Center · Sign"
 ],
 "buttrick": [
  "https://images.squarespace-cdn.com/content/57ffa51f440243be9f263de0/1668006695744-5ST2PEYZ1PFWQ0XLK0GM/02001-VU%2BBUTTRICK%2BHALL-EXT03-TOM%2BGATLIN.jpg?content-type=image%2Fjpeg&format=1500w",
  "https://anecdotexp.com/educational-projects/vanderbilt-university-buttrick-hall",
  "Vanderbilt University Buttrick Hall Exterior"
 ],
 "stevenson": [
  "https://news.vanderbilt.edu/files/20250109HM0007.jpg",
  "https://news.vanderbilt.edu/2025/04/10/new-science-building-to-offer-collaborative-dynamic-space/",
  "Stevenson Center 6 · 2025"
 ],
 "bridge": [
  "https://www.conteches.com/media/bespoeuc/vanderbilt_tn_continental_img_1.jpg",
  "https://www.conteches.com/knowledge-center/case-studies/vanderbilt-university---21st-avenue-bridge/",
  "Vanderbilt University 21st Avenue Pedestrian Bridge"
 ],
 "usn": [
  "https://images.axios.com/ZS6uaz8_GvM880L67xlCXjhc3Qs%3D/2025/01/08/1736351994517.jpg",
  "https://www.axios.com/local/nashville/2025/01/08/university-school-nashville-sexual-misconduct-director-fired",
  "University School of Nashville · Gordon Wing"
 ],
 "magnolia": [
  "https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/280/2023/09/11155104/programpgs-sped2-scaled.jpg",
  "https://peabody.vanderbilt.edu/academics/masters-programs/special-education-med/low-incidence-severe-disabilities/",
  "One Magnolia Circle Entrance"
 ],
 "peabodylib": [
  "https://www.tclf.org/sites/default/files/thumbnails/image/TN_Nashville_PeabodyCollege_PeabodyLibrary_CourtesyWikimediaCommons_1980_001_sig_002.jpg",
  "https://www.tclf.org/george-peabody-college-vanderbilt-university",
  "Peabody Library · Archive"
 ],
 "mayborn": [
  "https://news.vanderbilt.edu/files/Continuous-Collaboration_Mayborn-Building-scaled-e1746547688199.jpg",
  "https://news.vanderbilt.edu/2025/05/13/where-leaders-learn-inside-vanderbilts-online-leadership-and-learning-in-organizations-doctoral-program/",
  "Vanderbilt Cohort Gathering"
 ],
 "hank": [
  "https://cdn.vanderbilt.edu/vu-URL/wp-content/uploads/sites/247/2018/03/19222402/hankingram_largenight.jpg",
  "https://www.vanderbilt.edu/campusplanning/vanderbilt-buildings-with-leed-certifications/hank-ingram-house/",
  "Hank Ingram House at Vanderbilt University"
 ],
 "cohen": [
  "https://cdn.vanderbilt.edu/vu-URL/wp-content/uploads/sites/167/2018/01/19155903/CohenExterior_Slide.jpeg",
  "https://www.vanderbilt.edu/innervu/news/vanderbilt-university-fine-arts-gallery-9",
  "Cohen Memorial Hall Entrance"
 ],
 "peabodyadmin": [
  "https://news.vanderbilt.edu/files/Peabody-Administration-Building_1.jpg",
  "https://news.vanderbilt.edu/2025/05/06/new-era-of-education-innovation-with-peabody-faculty-administrative-promotions-inaugural-leader-of-peabody-leadership-institute/",
  "Peabody Administration Building Entrance"
 ],
 "wellness": [
  "https://boc-gis.app.vanderbilt.edu/portal/sharing/rest/content/items/dbb66049d2e5436d952ddda70193a3a1/data",
  "https://storymaps.arcgis.com/stories/e46d35bf3d144b189b93f42547f466fc",
  "Center for Student Wellbeing Building"
 ],
 "hawkins": [
  "https://i.turner.ncaa.com/sites/default/files/images/2018/04/17/hawkinsfield2014.jpg",
  "https://www.ncaa.com/news/baseball/article/2018-04-25/9-oddball-features-college-baseball-stadiums",
  "Vanderbilt’s Hawkins Field"
 ],
 "soccer": [
  "https://sglsystem.com/wp-content/uploads/2022/11/Vanderbilt-the-Plex_1.jpg",
  "https://sglsystem.com/update/creating-optimal-growing-conditions-at-vanderbilt-university/",
  "Vanderbilt Soccer & Lacrosse Complex · The Plex"
 ],
 "track": [
  "https://www.2adays.com/blog/app/uploads/2024/10/Vandy-University_outdoor-track.webp",
  "https://www.2adays.com/blog/the-best-d1-outdoor-track-and-field-facilities/",
  "Vanderbilt Outdoor Track Complex"
 ],
 "rothschild": [
  "https://cdn.vanderbilt.edu/vu-URL/wp-content/uploads/sites/151/2024/12/19114916/roths-3-e1734630777600.jpg",
  "https://www.vanderbilt.edu/studentcenters/rothschild-college/",
  "Rothschild College Courtyard"
 ],
 "carmichael": [
  "https://news.vanderbilt.edu/files/IMG_9150-450x600.jpg",
  "https://news.vanderbilt.edu/2024/06/11/opening-of-vanderbilts-oliver-c-carmichael-college-completes-12-year-west-end-neighborhood-construction/",
  "Oliver C. Carmichael College Entrance"
 ],
 "vu15": [
  "https://img.athleticbusiness.com/files/base/abmedia/all/image/projects/2015/03/arch_FOM/2015/large/1106A-615-AB_Vanderbilt-Rec_web.jpg?auto=format%2Ccompress&fit=crop&h=586&q=70&w=879",
  "https://www.athleticbusiness.com/project-galleries/architectural-showcase/naZMy5f13P/vanderbilt-recreation-and-wellness-center-renovation-and-multipurpose-facility-addition-vanderbilt-university-nashville-tn",
  "Vanderbilt Recreation and Wellness Center Exterior"
 ],
 "vu21": [
  "https://cdn.vanderbilt.edu/vu-web/insidedores-wpcontent/20190418064059/Bookstore.jpg",
  "https://admissions.vanderbilt.edu/insidedores/2013/08/the-first-five-things-ill-do-at-vandy/bookstore/",
  "Barnes & Noble at Vanderbilt University"
 ],
 "vu13": [
  "https://cdn.prod.website-files.com/5c3d1bcc0ebf52052fcc1921/5c54cae2bc6f931ba996232a_vanderbiltcommons_01.jpg",
  "https://www.hardaway.net/portfolio/vanderbilt-university-the-commons-center",
  "Vanderbilt University Commons Center Exterior"
 ],
 "vu19": [
  "https://photos.smugmug.com/Vanderbilt-University-Memorial-Gym-Pt1-Nashville-Tennessee/i-q2HDvzz/0/M9L6mZJ4pdncxh3NnWLw7tH2LcrGvCKbgSPtGCp9w/M/DSC_7364-M.jpg",
  "https://ballparks.smugmug.com/Vanderbilt-University-Memorial-Gym-Pt1-Nashville-Tennessee",
  "Memorial Gymnasium · Bob Busser"
 ],
 "vu3": [
  "https://news.vanderbilt.edu/files/DJI_20250817205050_0172_D.jpg",
  "https://news.vanderbilt.edu/2025/08/18/founders-walk-embraces-new-vanderbilt-students-emphasizes-community-common-purpose-and-collaboration/",
  "Founders Walk · Alumni Lawn"
 ],
 "curb": [
  "https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/135/2015/08/Entrance-to-1801-Edgehill.jpg",
  "https://www.vanderbilt.edu/writing/locations/",
  "Curb Center · 1801 Edgehill Avenue"
 ],
 "sgs": [
  "https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/280/2023/09/11155104/programpgs-sped2-scaled.jpg",
  "https://peabody.vanderbilt.edu/academics/masters-programs/special-education-med/low-incidence-severe-disabilities/",
  "One Magnolia Circle · Susan Gray School"
 ],
 "fields": [
  "https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/82/2026/06/ultimate-frisbee.jpg",
  "https://www.vanderbilt.edu/recreationandwellnesscenter/club-sports/",
  "Ultimate Frisbee · Vanderbilt Rec Center"
 ]
};
const aliases={...same,murray:12,lawn:3,statue:1,admissions:2,benson:8,science:16,studio:22,bookstore:21,westrow:24};
function local(id){
 const n=id==='gate'?2:Number(id.slice(2));
 return [...photos].reverse().find(a=>a.stop===n&&a.path)
}
export function photoAt(point){
 if(!point)return null;
 const key=typeof point==='string'?point:point.arrival?'gate':point.bridgeView?'bridge':point.id||point.feature;
 const id=Object.hasOwn(aliases,key)?'vu'+aliases[key]:key;
 if(!id||typeof id!=='string')return null;
 const p=atlas[id];
 if(!Array.isArray(p))return local(id);
 const [path,source,title]=p;
 return {path,title,source,remote:true,author:source.split('/')[2].replace(/^www\./,''),backup:local(id)?.path}
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function compareCard(point,l=0,open=false){
 const img=photoAt(point);
 if(!img)return '';
 const action=['Reference photo','Foto asli','Foto de referencia'][l];
 const credit=img.remote?img.author:img.author.split(',')[0]+' · '+img.license;
 return '<details class="campusPhoto" '+(open?'open':'')+'><summary>'+action+'</summary>'+
  '<a class="fullReference" href="'+esc(img.path)+'" target="_blank" rel="noreferrer noopener">'+
  '<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="'+esc(img.title)+'" src="'+esc(img.path)+'"><span>'+esc(img.title)+' ↗</span></a>'+
  '<a class="referenceSource" target="_blank" rel="noreferrer noopener" href="'+esc(img.source)+'">'+esc(credit)+' ↗</a>'+
  (img.licenseUrl?' <a class="referenceSource" target="_blank" rel="noreferrer noopener" href="'+esc(img.licenseUrl)+'">'+['License','Lisensi','Licencia'][l]+'</a>':'')+'</details>'
}
// Convert the approximate east/south coordinates documented in campusData.
export function satellite(p){
 if(!p||!Number.isFinite(p.x+p.z))return '';
 const lat=36.1445-p.z/110961;
 const lon=-86.804+p.x/(111450*Math.cos(36.1445*Math.PI/180));
 return 'https://www.google.com/maps/@?api=1&map_action=map&center='+lat.toFixed(6)+'%2C'+lon.toFixed(6)+'&zoom=19&basemap=satellite'
}
export function photoFallback(event){
 const img=event.target;
 if(img?.tagName!=='IMG'||!img.closest?.('.campusPhoto,.campusAlbum,#ridePhoto,#tour,#comparePanel,.visitSheet,.roomPanel'))return;
 if(!img.src.startsWith('https://')||img.dataset.usedBackup)return;
 img.dataset.usedBackup='yes';
 const row=Object.keys(atlas).find(k=>atlas[k][0]===img.getAttribute('src'));
 const alternate=row&&local(row);
 if(alternate){
  img.src=alternate.path;img.alt=alternate.title;
  const frame=img.closest('figure,.campusPhoto');
  const anchor=img.closest('a');
  if(anchor)anchor.href=alternate.path;
  const caption=frame?.querySelector('figcaption,.referenceSource');
  if(caption){
   const a=document.createElement('a');a.href=alternate.source;a.target='_blank';a.rel='noopener noreferrer';
   a.textContent=alternate.title+' · '+alternate.author+' · '+alternate.license;
   caption.replaceChildren(a)
  }
  const title=frame?.querySelector('.fullReference span');if(title)title.textContent=alternate.title;
 }else{
  const anchor=img.closest('a');if(anchor&&row)anchor.href=atlas[row][1];
  img.hidden=true
 }
}
