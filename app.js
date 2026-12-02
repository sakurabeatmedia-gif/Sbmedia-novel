
const _svg=(i,f)=>"<svg class='ic' viewBox='0 0 24 24' "+(f?"fill='currentColor' stroke='none'":"fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'")+">"+i+"</svg>";
const IC={moon:_svg("<path d='M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'/>",0),sun:_svg("<circle cx='12' cy='12' r='5'/><line x1='12' y1='1' x2='12' y2='3'/><line x1='12' y1='21' x2='12' y2='23'/><line x1='4.22' y1='4.22' x2='5.64' y2='5.64'/><line x1='18.36' y1='18.36' x2='19.78' y2='19.78'/><line x1='1' y1='12' x2='3' y2='12'/><line x1='21' y1='12' x2='23' y2='12'/><line x1='4.22' y1='19.78' x2='5.64' y2='18.36'/><line x1='18.36' y1='5.64' x2='19.78' y2='4.22'/>",0),star:_svg("<polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'/>",1),book:_svg("<path d='M4 19.5A2.5 2.5 0 0 1 6.5 17H20'/><path d='M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'/>",0),bookOpen:_svg("<path d='M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'/><path d='M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'/>",0),eye:_svg("<path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/><circle cx='12' cy='12' r='3'/>",0),edit:_svg("<path d='M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z'/>",0),trash:_svg("<polyline points='3 6 5 6 21 6'/><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'/><line x1='10' y1='11' x2='10' y2='17'/><line x1='14' y1='11' x2='14' y2='17'/>",0),heart:_svg("<path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z'/>",0),heartFill:_svg("<path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z'/>",1),user:_svg("<path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/><circle cx='12' cy='7' r='4'/>",0),plus:_svg("<line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/>",0),trophy:_svg("<circle cx='12' cy='8' r='7'/><polyline points='8.21 13.89 7 23 12 20 17 23 15.79 13.88'/>",0),check:_svg("<polyline points='20 6 9 17 4 12'/>",0),checkCircle:_svg("<path d='M22 11.08V12a10 10 0 1 1-5.93-9.14'/><polyline points='22 4 12 14.01 9 11.01'/>",0),refresh:_svg("<polyline points='23 4 23 10 17 10'/><polyline points='1 20 1 14 7 14'/><path d='M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15'/>",0),warn:_svg("<path d='M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'/><line x1='12' y1='9' x2='12' y2='13'/><line x1='12' y1='17' x2='12.01' y2='17'/>",0),sparkle:_svg("<path d='M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z'/>",1),rocket:_svg("<path d='M4 13a8 8 0 0 1 7-7 8 8 0 0 1 7 7v3a2 2 0 0 1-2 2h-1l-1 3a2 2 0 0 1-2 1.5A2 2 0 0 1 10 21l-1-3H8a2 2 0 0 1-2-2v-3z'/><circle cx='12' cy='12' r='2.5'/><path d='M8.5 16.5 7 20M15.5 16.5 17 20'/>",0),flame:_svg("<path d='M12 12c2-2.96 0-7-1-8 0 3.038-1.773 4.741-3 6-1.226 1.26-2 3.24-2 5a6 6 0 1 0 12 0c0-1.532-1.056-3.94-2-5-1.786 3-2.791 3-4 2z'/>",0),flower:_svg("<ellipse cx='12' cy='6.6' rx='2.5' ry='3.4'/><ellipse cx='12' cy='6.6' rx='2.5' ry='3.4' transform='rotate(72 12 12)'/><ellipse cx='12' cy='6.6' rx='2.5' ry='3.4' transform='rotate(144 12 12)'/><ellipse cx='12' cy='6.6' rx='2.5' ry='3.4' transform='rotate(216 12 12)'/><ellipse cx='12' cy='6.6' rx='2.5' ry='3.4' transform='rotate(288 12 12)'/>",1),fireworks:_svg("<line x1='12' y1='2' x2='12' y2='6'/><line x1='12' y1='18' x2='12' y2='22'/><line x1='2' y1='12' x2='6' y2='12'/><line x1='18' y1='12' x2='22' y2='12'/><line x1='4.9' y1='4.9' x2='7.8' y2='7.8'/><line x1='16.2' y1='16.2' x2='19.1' y2='19.1'/><line x1='4.9' y1='19.1' x2='7.8' y2='16.2'/><line x1='16.2' y1='7.8' x2='19.1' y2='4.9'/><circle cx='12' cy='12' r='2'/>",0),crystal:_svg("<circle cx='12' cy='10' r='7'/><path d='M9 21h6'/>",0),tent:_svg("<path d='M12 3 2 20h20L12 3z'/><path d='M12 8v12'/><path d='M7.5 20 12 12l4.5 8'/>",0),pen:_svg("<path d='M12 20h9'/><path d='M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z'/>",0),gear:_svg("<circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z'/>",0),file:_svg("<path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/><polyline points='14 2 14 8 20 8'/><line x1='16' y1='13' x2='8' y2='13'/><line x1='16' y1='17' x2='8' y2='17'/><polyline points='10 9 9 9 8 9'/>",0),copy:_svg("<circle cx='12' cy='12' r='9' fill='none' stroke='currentColor' stroke-width='1.8'/><text x='12' y='16' text-anchor='middle' font-size='11' font-weight='700' fill='currentColor' stroke='none'>C</text>",0),lock:_svg("<rect x='3' y='11' width='18' height='11' rx='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/>",0)};
const SPIN="<span class='spin'></span>";
/* ===== Indikator loading tombol: nonaktifkan + spinner saat request jalan.
   Pola: setBtnBusy() menyimpan label lama & mengunci tombol; restoreBtn()
   HANYA dipakai saat GAGAL — saat sukses UI di-render ulang
   (renderAll/openDetail/renderAuthorPage) sehingga label baru yang menang.
   _busy guard per fungsi dan busyKeys per item mencegah klik ganda. */
let busyKeys=new Set();
function busyTake(k){if(busyKeys.has(k))return false;busyKeys.add(k);return true}
function busyDrop(k){busyKeys.delete(k)}
function setBtnBusy(btn,label){if(!btn)return null;let old={html:btn.innerHTML,dis:btn.disabled};btn.disabled=true;btn.innerHTML=SPIN+(label?' '+label:'');return old}
function restoreBtn(btn,old){if(!btn||!old)return;btn.disabled=old.dis;btn.innerHTML=old.html}
function setUpProgress(which,pct){let w=document.getElementById(which+'UpWrap'),f=document.getElementById(which+'UpFill'),t=document.getElementById(which+'UpText');if(w)w.classList.remove('hidden');if(f){if(pct<0){f.classList.add('ind')}else{f.classList.remove('ind');f.style.width=pct+'%'}}if(t)t.textContent=pct<0?'Mengunggah sampul...':'Mengunggah sampul... '+pct+'%';let b=which==='e'?document.getElementById('saveEditBtn'):document.querySelector('button[onclick="publishNovel()"]');if(b)b.innerHTML=SPIN+' Mengunggah sampul... '+(pct<0?'':pct+'%')}
function hideUpProgress(which){let w=document.getElementById(which+'UpWrap');if(w)w.classList.add('hidden')}
function updateThemeIcon(){let b=document.getElementById('themeBtn');if(b)b.innerHTML=document.body.classList.contains('dark')?IC.sun:IC.moon}
let novels=[];
let novelsLoaded=false,novelsLoadError="";
const API_BASE="https://omjfsrkzhmmfwxhrpvww.supabase.co/functions/v1/api";
/* ===== Iklan (Google AdSense) — video + banner =====
   Cara mengaktifkan: isi ADSENSE_PUB_ID dengan Publisher ID dari
   akun AdSense (ca-pub-...), lalu buat 3 unit iklan di dashboard
   AdSense dan isi ID-nya di ADSENSE_SLOTS. Selama kosong, semua
   slot TIDAK dirender — situs tampil persis seperti biasa, tanpa
   kotak kosong. Iklan video muncul lewat unit in-article (tengah
   bab) dan auto (beranda/detail). Auto ads diatur dari dashboard. */
const ADSENSE_PUB_ID='ca-pub-9984667858483330';
const ADSENSE_SLOTS={home:'5544910959',reader:'6704794433',detail:'6170054921'};
let _adsScriptLoaded=false;
function adsInit(){if(!ADSENSE_PUB_ID||_adsScriptLoaded)return;_adsScriptLoaded=true;let s=document.createElement('script');s.async=true;s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADSENSE_PUB_ID;s.crossOrigin='anonymous';document.head.appendChild(s)}
function adUnit(name){let slot=ADSENSE_SLOTS[name];if(!ADSENSE_PUB_ID||!slot)return '';adsInit();setTimeout(function(){try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}},0);if(name==='reader')return '<div class="ad-slot"><span class="ad-label">Iklan</span><ins class="adsbygoogle" style="display:block;text-align:center" data-ad-layout="in-article" data-ad-format="fluid" data-ad-client="'+ADSENSE_PUB_ID+'" data-ad-slot="'+slot+'"></ins></div>';return '<div class="ad-slot"><span class="ad-label">Iklan</span><ins class="adsbygoogle" style="display:block" data-ad-client="'+ADSENSE_PUB_ID+'" data-ad-slot="'+slot+'" data-ad-format="auto" data-full-width-responsive="true"></ins></div>'}
let userNovels=[];
let myApplications=[];let novelWordsCache={};let contractsReady=true;
/* ===== Koin, diamond, misi harian & referral (v=20261201n) =====
   1 koin = Rp100 (FINAL). Koin = mata uang berbayar (top-up +
   referral). Diamond = mata uang gratisan HANYA dari misi:
   3 diamond = 1 koin (DIAMOND_PER_KOIN) — diamond tidak bisa
   dibeli, tidak bisa ditukar jadi koin, tidak kedaluwarsa.
   Saldo & progres misi SELALU dari backend; tidak ada angka
   palsu di frontend. Bila migrasi diamond belum dijalankan,
   klaim misi menjawab 503 dan saldo diamond tampil 0. */
const DIAMOND_PER_KOIN=3;
let coinBalance=null,diamondBalance=null,diamondsReady=false,coinsReady=true,missionStatus=[],referralInfo=null;
let bookmarks=[];
let likes=[];
let history=JSON.parse(localStorage.getItem("nara_history")||"[]");
let _sess=null;
try{_sess=JSON.parse(localStorage.getItem("nara_session")||"null")}catch(e){}
let currentUser=(_sess&&_sess.display_name)||"";
let currentAuthorId=(_sess&&_sess.author_id)||"";
let currentUsername=(_sess&&_sess.username)||"";
let currentBio=(_sess&&_sess.bio)||"";
let currentAvatar=(_sess&&_sess.avatar_url)||"";
let currentBanner=(_sess&&_sess.banner_url)||"";
let currentEmail=(_sess&&_sess.email)||"";
let hasGoogle=!!(_sess&&_sess.has_google);
let followedAuthors=[];
let notifications=[];
let novelsHasMore=false,novelsTotal=0,novelsOffset=0,novelsLimit=30;
let searchQuery="",searchResults=null,searchHasMore=false,searchTotal=0,searchOffset=0,searchTimer=null;
let serverDraftId=null,draftSaveStateEl=null;
let replyTo=null,reviewStars=0;
let matureOk={};try{matureOk=JSON.parse(localStorage.getItem("nara_mature_ok")||"{}")}catch(e){}
let authorPageData=null;
let currentGenreFilter="";
let currentNovel=null,currentChapter=0;
let draftBagian=JSON.parse(localStorage.getItem("nara_draft_bagian")||"[]");
let draftDetail=JSON.parse(localStorage.getItem("nara_draft_detail")||"null");
let bannerIdx=0,bannerTimer=null,bannerCount=5;
let banner2List=[],banner2Idx=0,banner2Timer=null;
let siteSettings={};
/* Penempatan banner halaman: kunci = placement di site_banners,
   nilai = id section halaman di index.html. */
const PAGE_BANNER_TARGETS={jelajahi:'page-jelajahi',peringkat:'page-peringkat',tulis:'page-tulis',perpustakaan:'page-perpustakaan',akun:'page-akun',event:'page-event'};
let coverFile=null;
let editingNovelId=null,managingNovelId=null,managingNovel=null,editingChapterId=null,editCoverFile=null;
let lastReadNovelId="";
function saveSession(sess){_sess=sess||null;if(sess){localStorage.setItem("nara_session",JSON.stringify(sess));currentAuthorId=sess.author_id||"";currentUsername=sess.username||"";currentUser=sess.display_name||sess.username||"";currentBio=sess.bio||"";currentAvatar=sess.avatar_url||"";currentBanner=sess.banner_url||"";currentEmail=sess.email||"";hasGoogle=!!sess.has_google}else{localStorage.removeItem("nara_session");currentAuthorId="";currentUsername="";currentUser="";currentBio="";currentAvatar="";currentBanner="";currentEmail="";hasGoogle=false}}
function slugUsername(name){return String(name||"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"user"}
async function apiRequest(path,options){let o=options||{};o.headers=Object.assign({},o.headers||{});if(_sess&&_sess.token)o.headers["Authorization"]="Bearer "+_sess.token;if(o.body&&typeof o.body==="string"&&!o.headers["Content-Type"])o.headers["Content-Type"]="application/json";let r=await fetch(API_BASE+path,o);let j=null;try{j=await r.json()}catch(e){}if(r.status===401){saveSession(null);toast("Sesi habis. Masuk lagi.");openModal("loginModal")}if(!r.ok){let err=new Error((j&&j.error)||("Gagal memuat data ("+r.status+")"));err.data=j;err.status=r.status;throw err}return j}
function apiUploadCover(file,onProgress){return new Promise((resolve,reject)=>{let fd=new FormData();fd.append("file",file);let x=new XMLHttpRequest();x.open("POST",API_BASE+"/upload-cover");if(_sess&&_sess.token)x.setRequestHeader("Authorization","Bearer "+_sess.token);x.upload.onprogress=e=>{if(onProgress)onProgress(e.lengthComputable?Math.round(e.loaded/e.total*100):-1)};x.onload=()=>{let j=null;try{j=JSON.parse(x.responseText)}catch(e){}if(x.status>=200&&x.status<300&&j&&j.url)resolve(j.url);else reject(new Error((j&&j.error)||"Gagal mengunggah sampul."))};x.onerror=()=>reject(new Error("Gagal mengunggah sampul."));x.send(fd)})}
function mapNovel(n){let revs=n.reviews||[];let rating=typeof n.avg_rating==="number"?n.avg_rating:(revs.length?revs.reduce((a,r)=>a+(+r.rating||0),0)/revs.length:0);return{id:n.id,title:n.title,author:n.author,author_id:n.author_id||null,author_username:n.author_username||null,genres:(n.genres&&n.genres.length?n.genres:[n.genre]),status:n.status==="Tamat"?"Tamat":"Ongoing",rating:Math.round(rating*10)/10,review_count:typeof n.review_count==="number"?n.review_count:revs.length,views:n.reads||0,chapters:typeof n.chapter_count==="number"?n.chapter_count:(n.chapters||[]).length,cover:n.cover_url||"",synopsis:n.synopsis||"",content:"",parts:null,created_at:n.created_at||null,updated_at:n.updated_at||null,publish_at:n.publish_at||null,is_mature:!!n.is_mature,is_premium:n.is_premium===true,is_owner:n.is_owner===true,pub_status:n.pub_status||"approved"}}
function escHtml(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/`/g,'&#96;')}
function escJsStr(s){return String(s==null?'':s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}
function safeImgUrl(u){let s=String(u||'').trim();return /^https?:\/\/[^\s"'<>]+$/i.test(s)?s:''}
let myBadge=null,_myBadgeLoading=false;let _myNameCover=null;
async function loadMyStatusLabel(){if(myBadge||_myBadgeLoading||!currentUsername)return;_myBadgeLoading=true;try{let a=await apiRequest('/api/authors/'+encodeURIComponent(currentUsername));if(a&&a.badge)myBadge=a.badge;if(a)_myNameCover=(a.name_cover||null)}catch(e){}_myBadgeLoading=false;let el=document.getElementById('accStatusLabel');if(el&&myBadge){let b=userBadge(myBadge);if(b){el.textContent=b.label;el.className='profile-status '+b.cls+((myBadge==='penulis-nara'||myBadge==='admin-kw')?' profile-status-nara':'')}}applyNameCover(document.getElementById('accNamaDisplay'),nameCoverKeyFor(vipLevel(),myBadge,_myNameCover));}
/* Bingkai avatar VIP v2: file vip-N.png (1024x1024 RGBA transparan) di
   Supabase Storage publik (bucket avatar-borders). Level bingkai yang
   dipakai dibaca dari sesi (sess.avatar_border, pilihan user di server);
   tamu memakai pilihan localStorage; 0 = tanpa border. Tier VIP user
   (sess.vip_level) hanya menentukan bingkai mana yang boleh dipilih.
   Geometri per level (koordinat 1024, diukur dari alpha PNG v2): cx,cy =
   pusat lubang, r = radius lubang. Lubang BUKAN lingkaran terbesar yang
   muat (inscribed circle) — pusat cincin ternyata 15-29px di SELATAN
   pusat inscribed (VIP3/5/8/9/10) karena liontin bawah menjorok ke dalam
   lubang; dipakai circle-fit tepi dalam cincin (R = p95; VIP7/8 = max).
   PERBAIKAN v2-fix2 (2026-12-01): celah putih yang terlihat di situs
   ternyata BUKAN celah geometri — tepi dalam cincin sudah cocok dengan r
   lama (selisih 0-2px @1024, sub-pixel di 84px); penyebabnya border 4px
   var(--card) di .profile-avatar yang tampil sebagai cincin putih di
   antara gradien (38px) dan cincin (42px). Border itu kini dihapus
   khusus avatar berbingkai di style.css (:has(> .avatar-frame)), dan r
   di-tuck +2px dari radius cincin penuh (R_full) supaya avatar masuk
   sedikit DI BAWAH tepi dalam cincin: r = R_full + 2. Teruji komposit
   1024 + render 84px/64px: 0 celah putih, 0 bocor (magenta di luar
   tepi luar cincin). Frame diposisikan absolut terhadap
   .avatar-frame-wrap (ukurannya = avatar): width = 512/r * 100%,
   left/top menggeser pusat lubang tepat ke tengah avatar. */
const VIP_FRAME_GEOMETRY={1:{cx:512,cy:538,r:287},2:{cx:513,cy:531,r:291},3:{cx:513,cy:540,r:276},4:{cx:513,cy:528,r:273},5:{cx:512,cy:534,r:274},6:{cx:512,cy:534,r:291},7:{cx:514,cy:510,r:227},8:{cx:512,cy:590,r:239},9:{cx:512,cy:559,r:258},10:{cx:511,cy:586,r:234}};
function vipFrameGeom(level){let g=VIP_FRAME_GEOMETRY[level];if(!g)return null;let s=512/g.r;return{width:(s*100)+'%',height:(s*100)+'%',left:(50-(g.cx/1024)*s*100)+'%',top:(50-(g.cy/1024)*s*100)+'%'}};
function vipFrameStyleAttr(level){let g=vipFrameGeom(level);return g?(' style="width:'+g.width+';height:'+g.height+';left:'+g.left+';top:'+g.top+'"'):''}
/* ===== VIP: tangga total top-up (Rp) untuk VIP 1..10. Server adalah
   penegak aturan; frontend hanya menampilkan. */
const VIP_THRESHOLDS=[10000,25000,50000,100000,250000,500000,1000000,2500000,5000000,10000000];
function vipLevel(){let v=0;if(typeof _sess!=="undefined"&&_sess)v=parseInt(_sess.vip_level,10)||0;return (v>=0&&v<=10)?v:0}
function vipNext(){return (_sess&&_sess.vip_next&&typeof _sess.vip_next.level==="number")?_sess.vip_next:null}
function vipFrameLevel(){if(typeof _sess!=="undefined"&&_sess){let b=parseInt(_sess.avatar_border,10);if(!isNaN(b))return (b>=0&&b<=10)?b:0}let v=0;try{v=parseInt(localStorage.getItem("nara_vip_frame")||"0",10)||0}catch(e){}return (v>=1&&v<=10)?v:0}
function vipFrameURL(level){return (level>=1&&level<=10)?("https://omjfsrkzhmmfwxhrpvww.supabase.co/storage/v1/object/public/avatar-borders/vip-"+level+".png"):""}
function applyAvatarFrame(wrap,level){if(!wrap)return;let old=wrap.querySelector(":scope > .avatar-frame");if(old)old.remove();let sh=wrap.querySelector(":scope > .frame-shine");if(sh)sh.remove();wrap.classList.remove("frame-glow","frame-glow-strong");if(level>=1&&level<=10){let img=document.createElement("img");img.className="avatar-frame";img.src=vipFrameURL(level);img.alt="Bingkai VIP "+level;let g=vipFrameGeom(level);if(g){img.style.width=g.width;img.style.height=g.height;img.style.left=g.left;img.style.top=g.top}wrap.appendChild(img);if(level>=4)wrap.classList.add(level>=10?"frame-glow-strong":"frame-glow");if(level>=7){let s=document.createElement("span");s.className="frame-shine "+(level>=10?"frame-shine-fast":"frame-shine-slow");wrap.appendChild(s)}}}
function wrapAvatarFrame(av){let pa=av?av.closest(".profile-avatar"):null;if(!pa)return null;if(pa.parentElement&&pa.parentElement.classList.contains("avatar-frame-wrap"))return pa.parentElement;let w=document.createElement("div");w.className="avatar-frame-wrap";pa.parentNode.insertBefore(w,pa);w.appendChild(pa);return w}
function vipTier(level){return level>=10?'royal':level>=7?'gold':level>=4?'silver':'bronze'}
const VIP_CROWN='<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5zm0 2h14v2H5z"/></svg>';
/* Lencana VIP mewah (mahkota + gradasi logam sesuai level) — dipakai di
   halaman Akun, halaman penulis, dan header picker bingkai. */
function vipBadgeHTML(level){level=parseInt(level,10)||0;if(level<1)return '';return '<span class="vip-badge vip-'+vipTier(level)+'">'+VIP_CROWN+'VIP '+level+'</span>'}

/* ---------- Sampul nama ----------
   Gambar sampul tinggal di repo CMS (panel-acak) — satu sumber
   kebenaran, admin yang mengelolanya. Situs Nara hanya MENAMPILKAN:
   sampul manual (name_cover, diberikan admin dari CMS) menang atas
   sampul otomatis dari VIP/status. Tanpa sampul: nama tampil biasa.
   VIP 2 latarnya pucat -> teks gelap supaya terbaca. */
const NAME_COVER_BASE='https://panel-acak.sbmedia.my.id/assets/name-covers/';
const NAME_COVER_KEYS=['vip-1','vip-2','vip-3','vip-4','vip-5','vip-6','vip-7','vip-8','vip-9','vip-10','penulis-biasa','penulis-kontrak'];
function nameCoverKeyFor(vip,badge,manual){if(manual&&NAME_COVER_KEYS.indexOf(String(manual))!==-1)return String(manual);vip=parseInt(vip,10)||0;if(vip>=1&&vip<=10)return 'vip-'+vip;if(badge==='penulis-nara'||badge==='penulis')return 'penulis-kontrak';if(badge==='penulis-lepas')return 'penulis-biasa';return null}
function nameCoverURL(key){return (key&&NAME_COVER_KEYS.indexOf(String(key))!==-1)?(NAME_COVER_BASE+key+'.webp'):''}
function applyNameCover(el,key){if(!el)return;let url=nameCoverURL(key);el.classList.remove('name-cover','name-cover-gold','name-cover-darktext');el.style.backgroundImage='';if(!url)return;el.classList.add('name-cover');if(key==='penulis-kontrak')el.classList.add('name-cover-gold');if(key==='vip-2')el.classList.add('name-cover-darktext');el.style.backgroundImage='url("'+url+'")'}
function profileNameHTML(a,aCover){let cls='profile-name'+(aCover?' name-cover'+(aCover==='penulis-kontrak'?' name-cover-gold':'')+(aCover==='vip-2'?' name-cover-darktext':''):'');let st=aCover?('background-image:url('+nameCoverURL(aCover)+')'):'';return '<h3 class="'+cls+'"'+(st?' style="'+st+'"':'')+'>'+escHtml(a.display_name||a.username)+'</h3>'}/* Hiasan bingkai bertingkat: glow + kilau cahaya (VIP 4+ glow, 7+ kilau). */
function frameGlowCls(level){return level>=10?' frame-glow-strong':level>=4?' frame-glow':''}
function frameShineHTML(level){return level>=7?'<span class="frame-shine '+(level>=10?'frame-shine-fast':'frame-shine-slow')+'"></span>':''}
async function setVipFrame(level){level=parseInt(level,10)||0;if(level<0||level>10)level=0;if(!_sess||!_sess.token){toast("Masuk dulu.");return}try{let r=await apiRequest("/api/profile/avatar-border",{method:"POST",body:JSON.stringify({level:level})});let lv=(r&&typeof r.avatar_border==="number")?r.avatar_border:level;_sess.avatar_border=lv;if(r&&typeof r.vip_level==="number")_sess.vip_level=r.vip_level;try{localStorage.setItem("nara_vip_frame",String(lv))}catch(e){}saveSession(_sess);renderAccStats();toast(lv?("Bingkai VIP "+lv+" dipakai."):("Bingkai dilepas."))}catch(e){let d=e&&e.data;if(e&&e.status===403&&d&&typeof d.need_level==="number"){let need=d.need_rp;toast(need?("Butuh VIP "+d.need_level+" — total top-up "+fmtRp(need)+"."):("Butuh VIP "+d.need_level+"."))}else{toast(e.message||"Gagal mengubah bingkai.")}}}
function vipLockedToast(level){toast("Bingkai VIP "+level+" butuh total top-up "+fmtRp(VIP_THRESHOLDS[level-1])+".")}
function renderVipFramePicker(){let box=document.getElementById("vipFramePicker");if(!box){let pa=document.querySelector("#akunUser .profile-actions");if(!pa)return;box=document.createElement("div");box.id="vipFramePicker";box.className="acc-sec";pa.after(box)}let cur=vipFrameLevel();let vip=vipLevel();let nx=vipNext();let init=escHtml(((currentUser||"?").trim().charAt(0)||"?").toUpperCase());let cells="";for(let i=1;i<=10;i++){let locked=i>vip;let th=VIP_THRESHOLDS[i-1];if(locked){cells+='<button type="button" class="vip-frame-opt" style="opacity:.45;filter:grayscale(.6)" onclick="vipLockedToast('+i+')"><span class="avatar-frame-wrap'+frameGlowCls(i)+'"><span class="profile-avatar">'+init+'</span><img class="avatar-frame" src="'+vipFrameURL(i)+'" alt="VIP '+i+'"'+vipFrameStyleAttr(i)+'>'+frameShineHTML(i)+'</span><span class="vip-frame-label"><span style="display:inline-block;vertical-align:-3px">'+IC.lock+'</span> VIP '+i+' • '+fmtRp(th)+'</span></button>'}else{cells+='<button type="button" class="vip-frame-opt'+(cur===i?" on":"")+'" onclick="setVipFrame('+i+')"><span class="avatar-frame-wrap'+frameGlowCls(i)+'"><span class="profile-avatar">'+init+'</span><img class="avatar-frame" src="'+vipFrameURL(i)+'" alt="VIP '+i+'"'+vipFrameStyleAttr(i)+'>'+frameShineHTML(i)+'</span><span class="vip-frame-label">VIP '+i+'</span></button>'}}cells+='<button type="button" class="vip-frame-opt'+(cur===0?" on":"")+'" onclick="setVipFrame(0)"><span class="avatar-frame-wrap"><span class="profile-avatar">'+init+'</span></span><span class="vip-frame-label">Tanpa border</span></button>';let sub="";if(vip<10&&nx&&typeof nx.need_rp==="number"){sub='<p style="color:var(--muted);font-size:13px;margin:6px 0 0">'+fmtRp(nx.need_rp)+' lagi menuju VIP '+nx.level+'.</p>'}else if(vip>=10){sub='<p style="color:var(--muted);font-size:13px;margin:6px 0 0">Semua bingkai terbuka.</p>'}box.innerHTML='<div class="acc-sec-head"><h3>Bingkai Avatar VIP</h3>'+(vip>=1?vipBadgeHTML(vip):'<span class="tag">Belum VIP</span>')+'</div>'+sub+'<div class="vip-frame-grid">'+cells+'</div>'}
function renderAccStats(){let av=document.getElementById('accAvatar');if(!av)return;let avUrl=safeImgUrl(currentAvatar);if(avUrl){av.innerHTML='<img src="'+avUrl+'" alt="">'}else{av.textContent=(currentUser||'?').trim().charAt(0).toUpperCase()}applyAvatarFrame(wrapAvatarFrame(av),vipFrameLevel());renderVipFramePicker();let bn=document.getElementById('accBanner');if(bn){let bnUrl=safeImgUrl(currentBanner);bn.style.backgroundImage=bnUrl?'url("'+bnUrl+'")':''}document.getElementById('accNamaDisplay').textContent=currentUser||'—';document.getElementById('accUsername').textContent=currentUsername||slugUsername(currentUser);let vip=vipLevel();let vl=document.getElementById('accVipLabel');if(!vl){let sl=document.getElementById('accStatusLabel');if(sl){vl=document.createElement('span');vl.id='accVipLabel';vl.style.marginLeft='6px';sl.after(vl)}}if(vl){if(vip>=1){vl.innerHTML=vipBadgeHTML(vip);vl.style.display=''}else{vl.innerHTML='';vl.style.display='none'}}applyNameCover(document.getElementById('accNamaDisplay'),nameCoverKeyFor(vip,myBadge,_myNameCover));let bt=document.getElementById('accBioText');if(bt)bt.textContent=currentBio||'Belum ada bio.';let totBab=0,totBaca=0;userNovels.forEach(n=>{totBab+=n.chapters||0;totBaca+=n.views||0});document.getElementById('accStatNovel').textContent=userNovels.length;document.getElementById('accStatBab').textContent=totBab;document.getElementById('accStatBaca').textContent=totBaca;loadMyStatusLabel()}
function renderDashboard(){renderContinuePage();renderBookmarkPage();renderHistoryPage();renderMenuBadges()}
function renderContinuePage(){let box=document.getElementById('lanjutkanList');if(!box)return;let prog={};try{prog=JSON.parse(localStorage.getItem("nara_progress")||"{}")}catch(e){}let items=Object.keys(prog).map(id=>{let v=prog[id];let ci=typeof v==="number"?v:(v&&typeof v.ci==="number"?v.ci:null);return{n:allNovels().find(x=>x.id===id),ci:ci}}).filter(x=>x.n&&x.ci!==null);if(!items.length){box.innerHTML='<p style="color:var(--muted)">Belum ada bacaan. Buka novel dan mulai membaca.</p>';return}box.innerHTML=items.map(x=>'<div class="dash-row">'+coverHTML(x.n,"rank")+'<div class="dash-info"><b>'+escHtml(x.n.title)+'</b><div class="dash-meta">Bab '+(x.ci+1)+' dari '+(x.n.chapters||0)+' • '+escHtml(x.n.author)+'</div></div><button class="btn btn-p" onclick="continueReading(\''+x.n.id+'\')">Lanjutkan</button></div>').join('')}
function continueReading(id){let n=allNovels().find(x=>x.id===id);if(!n)return;currentNovel=n;openReader(-1)}
function renderBookmarkPage(){let box=document.getElementById('bookmarkList');if(!box)return;let list=allNovels().filter(n=>bookmarks.includes(n.id));if(!list.length){box.innerHTML='<p style="color:var(--muted)">Belum ada bookmark.</p>';return}box.innerHTML='<div class="grid">'+list.map(cardHTML).join('')+'</div>'}
function renderHistoryPage(){let box=document.getElementById('riwayatList');if(!box)return;if(!history.length){box.innerHTML='<p style="color:var(--muted)">Belum ada riwayat.</p>';return}box.innerHTML=history.map(h=>'<div style="padding:12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;cursor:pointer" onclick="openDetail(\''+h.id+'\')">'+IC.bookOpen+' '+escHtml(h.title)+' • '+escHtml(h.at)+'</div>').join('')}
function renderMyNovels(){let box=document.getElementById('myNovelsList');if(!box)return;if(!currentUser){box.innerHTML='';return}if(!userNovels.length){box.innerHTML='<p style="color:var(--muted)">Belum ada novel. Mulai menulis novel pertamamu.</p>';return}box.innerHTML=userNovels.map(n=>'<div class="dash-row">'+coverHTML(n,'rank')+'<div class="dash-info"><b>'+escHtml(n.title)+(n.pub_status==="draft"?' <span class="tag">Draf</span>':"")+(n.publish_at&&new Date(n.publish_at).getTime()>Date.now()?' <span class="tag">Terjadwal '+escHtml(n.publish_at.slice(0,10))+'</span>':"")+'</b><div class="dash-meta">'+(n.status==='Tamat'?IC.checkCircle+' Tamat':IC.refresh+' Berlanjut')+' • '+IC.eye+' '+(n.views||0)+(n.rating?' • '+IC.star+' '+n.rating:'')+' • '+IC.bookOpen+' '+(n.chapters||0)+' Bab • '+escHtml((n.genres||[]).join(', '))+'</div><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+contractActionHTML(n)+'</div></div><div class="dash-actions">'+(n.pub_status==="draft"?'<button class="btn btn-p" onclick="publishDraft(&#39;'+n.id+'&#39;,this)">Terbitkan</button>':"")+'<button class="btn btn-ghost" onclick="openEditNovel(&#39;'+n.id+'&#39;)">'+IC.edit+' Edit</button><button class="btn btn-ghost" onclick="openChapters(&#39;'+n.id+'&#39;)">'+IC.bookOpen+' Bab</button><button class="btn btn-ghost" onclick="openDetail(&#39;'+n.id+'&#39;)">'+IC.eye+' Lihat</button><button class="btn btn-danger" onclick="deleteNovel(&#39;'+n.id+'&#39;,this)">'+IC.trash+'</button></div></div>').join('')}
/* ===== Royalti & Kontrak Penulis (seksi transparan di halaman Akun) =====
   Sistem koin BELUM live — seksi ini hanya menjelaskan aturan resmi yang
   akan berlaku saat program diluncurkan.
   Kalkulator: perkiraan kasar, bukan janji penghasilan.
   Rumus: pembaca/hari x koin/bab x Rp100 x 70% (bagian penulis).
   Progres memakai userNovels (novel milik sendiri, sudah dimuat) — tidak
   ada endpoint baru, tidak ada data pengguna lain yang ditampilkan. */
function fmtRp(n){return 'Rp'+Math.round(n).toLocaleString('id-ID')}
function calcRoyalty(){let r=parseInt((document.getElementById('royReaders')||{}).value,10);let c=parseInt((document.getElementById('royCoins')||{}).value,10);let b=parseInt((document.getElementById('royChapters')||{}).value,10);if(!isFinite(r)||r<0)r=0;if(!isFinite(c)||c<1)c=1;if(c>10)c=10;if(!isFinite(b)||b<1)b=1;let day=r*c*100*0.7;let e1=document.getElementById('royPerDay');if(e1)e1.textContent=fmtRp(day);let e2=document.getElementById('royPerMonth');if(e2)e2.textContent=fmtRp(day*30);let e3=document.getElementById('royPerReader');if(e3)e3.textContent=fmtRp(b*c*100*0.7)}
async function loadMyContracts(){if(!currentAuthorId)return;try{let rows=await apiRequest("/api/contracts/mine");myApplications=Array.isArray(rows)?rows:[];contractsReady=true}catch(e){myApplications=[];contractsReady=false}renderRoyaltyProgress();renderMyNovels()}
async function loadEarnings(){let box=document.getElementById('earningsBox');if(!box)return;if(!currentUser){box.innerHTML='<p style="color:var(--muted)">Masuk dulu untuk melihat penghasilanmu.</p><button class="btn btn-p" onclick="openModal(\'loginModal\')">Masuk / Daftar</button>';return}box.innerHTML='<p style="color:var(--muted)">Memuat penghasilan…</p>';try{let d=await apiRequest("/api/earnings");renderEarnings(d)}catch(e){box.innerHTML='<p style="color:var(--muted)">Penghasilan belum bisa dimuat — coba lagi sebentar lagi.</p>'}}
function renderEarnings(d){let box=document.getElementById('earningsBox');if(!box)return;if(!d||!d.has_contract){box.innerHTML='<div class="warn"><b>Penghasilan terbuka setelah kontrak ditandatangani.</b><br>Saat ini belum ada kontrak yang disetujui untuk akunmu, jadi belum ada penghasilan yang bisa ditampilkan. Begitu ada novelmu yang dikontrak, penghasilan dari semua karyamu muncul di sini.</div><button class="btn btn-ghost" onclick="document.getElementById(\'royaltyProgress\').scrollIntoView({behavior:\'smooth\'})">Lihat progres kontrakmu</button>';return}let rows=(d.by_novel||[]);let hist=(d.history||[]);box.innerHTML='<div class="roy-result"><div><span>Total penghasilan (bagian penulis 70%)</span><b>'+fmtRp(d.earnings_rp||0)+'</b></div><div><span>Setara koin penghasilan</span><b>🪙 '+Number(d.earnings_coins||0).toLocaleString('id-ID')+'</b></div></div><p style="font-size:12px;color:var(--muted)">Penghasilan adalah saldo terpisah dari koin utama. <b>Koin utama</b> (saldo di halaman Koin) dipakai untuk membaca dan membuka bab. <b>Penghasilan</b> di sini hanya bisa ditarik — tidak bisa dipakai untuk membaca atau membuka bab novel lain.</p>'+(rows.length?'<h4 style="margin:12px 0 6px">Per novel</h4>'+rows.map(n=>'<div class="roy-prog-row"><div class="roy-prog-head"><span><b>'+escHtml(n.title||n.novel_id)+'</b></span><span>'+fmtRp(n.rp||0)+' • 🪙 '+Number(n.coins||0).toLocaleString('id-ID')+' • '+n.unlocks+' dibuka</span></div></div>').join(''):'<p style="color:var(--muted)">Belum ada pembaca yang membuka bab berbayar.</p>')+(hist.length?'<h4 style="margin:12px 0 6px">Riwayat terbaru</h4>'+hist.map(h=>'<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--line);font-size:13px"><span>'+escHtml(h.title||h.novel_id)+' • Bab '+h.chapter_number+'</span><span style="white-space:nowrap">'+fmtRp(Number(h.author_share||0)*100)+' <span style="color:var(--muted)">(pembaca bayar 🪙 '+Number(h.coins_spent||0).toLocaleString('id-ID')+')</span></span></div>').join(''):'')+'<p style="font-size:12px;color:var(--muted)">Penghasilan ini hanya tampilan — bukan saldo koin dan tidak menambah koin di akunmu. Penarikan dilakukan manual: ajukan ke admin (minimal Rp50.000, hanya via e-wallet GoPay/DANA/OVO); admin mengirim manual setelah ditinjau.</p>'}

async function novelWordCount(n){if(novelWordsCache[n.id]!==undefined)return novelWordsCache[n.id];try{await fetchPartsMeta(n);let w=0;(n.parts||[]).forEach(p=>{w+=(typeof p.wc==="number"?p.wc:0)});novelWordsCache[n.id]=w;return w}catch(e){novelWordsCache[n.id]=null;return null}}
/* Status kontrak satu novel (dipakai seksi Royalti + daftar Novel Saya).
   Urutan: sudah dikontrak > masih ditinjau > ditolak > layak ajukan >
   belum memenuhi syarat. Kata hanya dicek bila pembaca sudah >= 1.000
   (dihitung lewat meta bab, di-cache per novel). Bila jumlah kata gagal
   diperiksa di frontend, tombol tetap aktif — server yang memvalidasi. */
function contractStateFor(n){let apps=(myApplications||[]).filter(a=>a.novel_id===n.id);apps.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));let app=apps[0]||null;if(app&&app.status==="approved")return{key:"approved",label:"Dikontrak",canApply:false};if(app&&app.status==="pending")return{key:"pending",label:"Diajukan — menunggu tinjauan",canApply:false,app:app};let rejected=app&&app.status==="rejected";let label=rejected?("Ditolak"+(app.review_note?" — "+app.review_note:"")):"Gratis";let v=n.views||0;let w=novelWordsCache[n.id];let st={key:rejected?"rejected":"free",label:label,canApply:false,app:app};if(!contractsReady){st.hint="Pengajuan belum aktif";return st}if(v<1000){st.hint=v.toLocaleString("id-ID")+" / 1.000 pembaca";return st}if(w===undefined){st.hint="Memeriksa jumlah kata…";return st}if(w!==null&&w<5000){st.hint=w.toLocaleString("id-ID")+" / 5.000 kata";return st}st.key="eligible";st.label=rejected?"Ditolak — bisa diajukan lagi":"Memenuhi syarat — bisa diajukan";st.canApply=true;return st}
function contractActionHTML(n){let s=contractStateFor(n);let h='<span class="contract-badge '+s.key+'">'+escHtml(s.label)+'</span>';if(s.key==="pending"&&s.app){h+=' <button class="btn btn-ghost" style="padding:6px 12px;font-size:12px" onclick="cancelContractApplication(\''+s.app.id+'\',this)">Batalkan pengajuan</button>'}else if(s.canApply){h+=' <button class="btn btn-p" style="padding:6px 12px;font-size:12px" onclick="applyForContract(\''+n.id+'\',this)">Ajukan Kontrak</button>'}else if(s.hint){h+=' <button class="btn btn-ghost" disabled style="padding:6px 12px;font-size:12px">'+escHtml(s.hint)+'</button>'}return h}
async function applyForContract(novelId,btn){let n=userNovels.find(x=>x.id===novelId);if(!n)return;if(!confirm('Ajukan kontrak untuk "'+n.title+'"?\n\n• Pengajuan ini hanya meminta tinjauan — bukan jaminan diterima.\n• Novelmu tetap GRATIS sampai kontrak disetujui.\n• Kamu bisa membatalkan pengajuan selama masih ditinjau.\n• Sekali disetujui, bab terkunci novel ini memakai koin secara permanen.'))return;if(!busyTake('contract-'+novelId))return;let old=setBtnBusy(btn,'Mengajukan…');try{await apiRequest("/api/contracts/apply",{method:"POST",body:JSON.stringify({novel_id:novelId})});toast("Pengajuan kontrak terkirim — menunggu tinjauan.");await loadMyContracts()}catch(e){restoreBtn(btn,old);toast(e.message||"Gagal mengajukan kontrak.")}finally{busyDrop('contract-'+novelId)}}
async function cancelContractApplication(appId,btn){if(!confirm("Batalkan pengajuan kontrak ini? Novelmu tetap gratis seperti biasa."))return;if(!busyTake('contract-cancel-'+appId))return;let old=setBtnBusy(btn,'Membatalkan…');try{await apiRequest("/api/contracts/"+encodeURIComponent(appId)+"/cancel",{method:"POST",body:"{}"});toast("Pengajuan dibatalkan.");await loadMyContracts()}catch(e){restoreBtn(btn,old);toast(e.message||"Gagal membatalkan.")}finally{busyDrop('contract-cancel-'+appId)}}
function renderRoyaltyProgress(){let box=document.getElementById('royaltyProgress');if(!box)return;if(!currentUser){box.innerHTML='<p style="color:var(--muted)">Masuk dulu untuk melihat progres novelmu menuju kontrak.</p><button class="btn btn-p" onclick="openModal(\'loginModal\')">Masuk / Daftar</button>';return}if(!userNovels.length){box.innerHTML='<p style="color:var(--muted)">Kamu belum punya novel. Tulis novel pertamamu, kumpulkan 1.000 pembaca, lalu ajukan kontrak.</p><button class="btn btn-p" onclick="go(\'tulis\')">+ Tulis Novel</button>';return}box.innerHTML=userNovels.map(n=>{let v=n.views||0;let pct=Math.min(100,Math.round(v/1000*100));let s=contractStateFor(n);return '<div class="roy-prog-row"><div class="roy-prog-head"><span><b>'+escHtml(n.title)+'</b>'+(n.pub_status==='draft'?' <span class="tag">Draf</span>':'')+'</span><span>'+v.toLocaleString('id-ID')+' / 1.000 dibaca'+(s.key==='eligible'?' • <b style="color:#059669">Siap diajukan</b>':'')+'</span></div><div class="rprog"><div class="rprog-fill" style="width:'+pct+'%"></div></div><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+contractActionHTML(n)+'</div></div>'}).join('')+'<p style="font-size:12px;color:var(--muted)">Angka di sini adalah jumlah dibaca. Saat pengajuan, yang dihitung adalah pembaca unik yang login. Kontrak hanya terjadi kalau kamu sendiri yang mengajukan — novel tidak pernah dikunci otomatis.</p>'+(contractsReady?'':'<p style="font-size:12px;color:var(--muted)">Status kontrak belum bisa dimuat — coba lagi sebentar lagi.</p>');userNovels.forEach(n=>{if((n.views||0)>=1000&&novelWordsCache[n.id]===undefined){novelWordCount(n).then(()=>{renderRoyaltyProgress();renderMyNovels()})}})}

/* ===== Dashboard hub: badge jumlah di tiap baris menu ===== */
function renderMenuBadges(){let b;
b=document.getElementById('menuNovelBadge');if(b)b.textContent=userNovels.length;
b=document.getElementById('menuBookmarkBadge');if(b)b.textContent=bookmarks.length;
b=document.getElementById('menuHistoryBadge');if(b)b.textContent=history.length;
let prog={};try{prog=JSON.parse(localStorage.getItem("nara_progress")||"{}")}catch(e){}
b=document.getElementById('menuContinueBadge');if(b)b.textContent=Object.keys(prog).length;
let un=notifications.filter(x=>!x.is_read).length;
b=document.getElementById('menuNotifBadge');if(b){b.textContent=un>99?"99+":un;b.style.display=un?"":"none"}
let cb=(coinBalance==null?"0":coinBalance);
b=document.getElementById('menuCoinBadge');if(b)b.textContent=cb;
b=document.getElementById('accCoinBalance');if(b)b.textContent=cb;
let db=(diamondBalance==null?"0":diamondBalance);
b=document.getElementById('accDiamondBalance');if(b)b.textContent=db;
let mb=document.getElementById('menuMissionBadge');if(mb){let left=(missionStatus||[]).filter(r=>r.done&&!r.claimed).length;mb.textContent=left;mb.style.display=left?"":"none"}}

/* ===== Koin Saya ===== */
async function loadCoinBalance(){if(!currentAuthorId){coinBalance=null;diamondBalance=null;diamondsReady=false;coinsReady=true;renderMenuBadges();return}try{let j=await apiRequest("/api/coins/balance");coinBalance=typeof j.balance==="number"?j.balance:0;diamondBalance=typeof j.diamond_balance==="number"?j.diamond_balance:0;diamondsReady=!!j.diamonds_active;coinsReady=true}catch(e){coinBalance=0;diamondBalance=0;diamondsReady=false;coinsReady=false}renderMenuBadges();let n=document.getElementById('coinBalanceNote');if(n)n.textContent=coinsReady?(diamondsReady?"1 koin = Rp100 \u2022 3 diamond = 1 koin":"1 koin = Rp100"):"Saldo belum bisa dimuat \u2014 coba lagi sebentar lagi.";let dn=document.getElementById('diamondBalanceNote');if(dn)dn.textContent=diamondsReady?"Diamond hanya dari Misi Harian \u2014 tidak bisa dibeli, tidak bisa ditukar jadi koin, tidak kedaluwarsa.":"Diamond belum bisa dimuat \u2014 coba lagi sebentar lagi."}
async function loadCoinPage(){let g=document.getElementById('coinGuest'),m=document.getElementById('coinMain');if(!currentUser){if(g)g.classList.remove('hidden');if(m)m.classList.add('hidden');return}if(g)g.classList.add('hidden');if(m)m.classList.remove('hidden');await loadCoinBalance();let big=document.getElementById('coinBalanceBig');if(big)big.textContent=coinBalance==null?"0":coinBalance;let dbig=document.getElementById('diamondBalanceBig');if(dbig)dbig.textContent=diamondBalance==null?"0":diamondBalance;try{let rows=await apiRequest("/api/coins/history");renderCoinHistory(rows)}catch(e){let box=document.getElementById('coinHistoryList');if(box)box.innerHTML='<p style="color:var(--muted)">Riwayat belum bisa dimuat — coba lagi sebentar lagi.</p>'}}
function coinSourceLabel(s){return {mission_checkin:"Check-in harian",mission_read:"Misi baca 10 menit",referral_reward:"Hadiah undang teman",topup:"Top-up",purchase:"Buka bab"}[s]||s}
function renderCoinHistory(rows){let box=document.getElementById('coinHistoryList');if(!box)return;if(!rows||!rows.length){box.innerHTML='<p style="color:var(--muted)">Belum ada riwayat. Selesaikan misi harian untuk dapat diamond gratis pertama.</p>';return}box.innerHTML=rows.map(r=>{let cur=r.currency==="diamond"?"diamond":"koin";return '<div class="ledger-row"><div><b>'+(r.amount>0?"+":"")+r.amount+' '+cur+'</b><div style="font-size:12px;color:var(--muted)">'+escHtml(coinSourceLabel(r.source))+'</div></div><span style="font-size:12px;color:var(--muted)">'+escHtml((r.created_at||"").slice(0,10))+'</span></div>'}).join('')}
/* Top-up BELUM BISA: pembayaran belum tersedia. Tombol beli
   TIDAK BOLEH pura-pura checkout — selalu jawab jujur. */
function topupSoon(amount){toast("Top-up Rp"+Number(amount).toLocaleString("id-ID")+" belum tersedia saat ini. Diamond gratis tetap bisa didapat dari Misi Harian.")}

/* ===== Misi Harian (hadiah DIAMOND sejak v=20261201n) =====
   Check-in = siklus 7 hari: hari 1,2,4,5,6 = 1 diamond; hari 3
   & 7 = 3 diamond; bolos sehari = streak reset ke hari 1.
   Maks 11 diamond/minggu. Baca 10 menit = 2 diamond.
   3 diamond = 1 koin (DIAMOND_PER_KOIN). Misi like & komentar
   dihapus 2026-12-01 — hanya baca + check-in. */
async function loadMissions(){let g=document.getElementById('misiGuest'),m=document.getElementById('misiMain');if(!currentUser){if(g)g.classList.remove('hidden');if(m)m.classList.add('hidden');return}if(g)g.classList.add('hidden');if(m)m.classList.remove('hidden');try{let rows=await apiRequest("/api/missions");missionStatus=Array.isArray(rows)?rows:[];renderMissions();renderMenuBadges()}catch(e){let box=document.getElementById('missionList');if(box)box.innerHTML='<p style="color:var(--muted)">Misi belum bisa dimuat — coba lagi sebentar lagi.</p>';let s=document.getElementById('checkinStrip');if(s)s.innerHTML='<p style="color:var(--muted)">Strip check-in belum bisa dimuat.</p>'}}
function missionMeta(k){return {checkin:{t:"Check-in Harian",d:"Buka halaman Misi tiap hari \u2014 streak 7 hari, hari ke-3 & ke-7 dapat 3 diamond."},read:{t:"Baca 10 Menit",d:"Baca novel apa pun selama 10 menit hari ini."}}[k]||{t:k,d:""}}
function renderMissions(){let rows=missionStatus||[];let ck=rows.find(r=>r.mission_key==="checkin");let strip=document.getElementById('checkinStrip');if(strip){if(!ck){strip.innerHTML='<p style="color:var(--muted)">Strip check-in belum bisa dimuat.</p>'}else{let rewards=[1,1,3,1,1,1,3];let claimed=ck.claimed_days||[];let today=ck.streak_day||1;strip.innerHTML=rewards.map((rw,i)=>{let day=i+1;let done=claimed.indexOf(day)>=0;let isToday=!ck.claimed&&day===today;return '<div class="checkin-day'+(done?' done':'')+(isToday?' today':'')+'"><span>Hari '+day+'</span><b>'+rw+' diamond</b>'+(done?'<i>\u2713</i>':isToday?'<i>Hari ini</i>':'')+'</div>'}).join('')}}let btn=document.getElementById('checkinClaimBtn');if(btn){if(!ck){btn.disabled=true;btn.textContent="Check-in Hari Ini"}else if(ck.claimed){btn.disabled=true;btn.textContent="\u2713 Sudah check-in hari ini"}else{btn.disabled=false;btn.textContent="Check-in Hari Ini \u2022 +"+(ck.today_reward||ck.reward||1)+" diamond"}}let box=document.getElementById('missionList');if(!box)return;let others=rows.filter(r=>r.mission_key!=="checkin");if(!others.length){box.innerHTML='<p style="color:var(--muted)">Misi belum bisa dimuat.</p>';return}box.innerHTML=others.map(r=>{let m=missionMeta(r.mission_key);let progTxt=r.mission_key==="read"?Math.floor((r.progress||0)/60)+" / 10 menit":(r.done?"Selesai":"Belum selesai");return '<div class="mission-row"><div class="mission-info"><b>'+m.t+'</b><div style="font-size:13px;color:var(--muted)">'+m.d+'</div><div style="font-size:12px;color:var(--muted);margin-top:4px">'+progTxt+'</div></div><div style="text-align:right;flex-shrink:0"><div style="font-weight:900;color:var(--purple)">+'+r.reward+' diamond</div><button class="btn '+((r.claimed||!r.done)?"btn-ghost":"btn-p")+'" '+((r.claimed||!r.done)?"disabled":"")+' onclick="claimMission(\''+r.mission_key+'\',this)">'+(r.claimed?"\u2713 Diklaim":r.done?"Klaim":"Belum selesai")+'</button></div></div>'}).join('')}
async function claimMission(key,btn){if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk klaim misi.");return}if(!busyTake('mission-'+key))return;let old=setBtnBusy(btn,'Mengklaim\u2026');try{let r=await apiRequest("/api/missions/claim",{method:"POST",body:JSON.stringify({mission_key:key})});if(r.currency==="diamond"&&typeof r.diamond_balance==="number"){diamondBalance=r.diamond_balance;toast("+"+r.reward+" diamond! Saldo diamond sekarang "+diamondBalance+".")}else if(typeof r.balance==="number"){coinBalance=r.balance;toast("+"+r.reward+" koin! Saldo sekarang "+coinBalance+" koin.")}else{toast("+"+r.reward+" diamond!")}renderMenuBadges();await loadMissions();await loadCoinBalance()}catch(e){restoreBtn(btn,old);toast(e.message||"Gagal klaim misi.")}finally{busyDrop('mission-'+key)}}

/* ===== Undang Teman =====
   Hadiah FINAL (2026-12-01): 10% dari top-up pertama teman,
   dalam koin, MAKSIMAL 100 koin (25K → 25, 50K → 50,
   100K → 100). Syarat FINAL: top-up pertama teman minimal
   Rp25.000 — di bawah itu tidak ada hadiah. Dihitung server
   (RPC grant_referral_reward) saat endpoint top-up jadi;
   total koin yang sudah didapat dibaca dari backend
   (earned_coins). Endpoint top-up belum ada,
   jadi hadiah belum bisa cair sekarang — halaman menjelaskan
   itu jujur. */
async function loadReferral(){let g=document.getElementById('undangGuest'),m=document.getElementById('undangMain');if(!currentUser){if(g)g.classList.remove('hidden');if(m)m.classList.add('hidden');return}if(g)g.classList.add('hidden');if(m)m.classList.remove('hidden');try{let j=await apiRequest("/api/referrals/mine");referralInfo=j;let c=document.getElementById('refCode');if(c)c.textContent=j.code||"\u2014";let u=document.getElementById('refUrl');if(u)u.textContent=j.invite_url||"\u2014";let a=document.getElementById('refInvited');if(a)a.textContent=j.invited_count||0;let b=document.getElementById('refRewarded');if(b)b.textContent=j.rewarded_count||0;let d=document.getElementById('refEarned');if(d)d.textContent=(typeof j.earned_coins==="number"?j.earned_coins:0)}catch(e){let c=document.getElementById('refCode');if(c)c.textContent="Belum bisa dimuat — coba lagi sebentar lagi."}}
function copyTextFallback(t){let ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}document.body.removeChild(ta)}
async function copyReferral(){if(!referralInfo||!referralInfo.code){toast("Kode undangan belum bisa dimuat.");return}try{await navigator.clipboard.writeText(referralInfo.code)}catch(e){copyTextFallback(referralInfo.code)}toast("Kode undangan disalin: "+referralInfo.code)}
async function copyReferralUrl(){if(!referralInfo||!referralInfo.invite_url){toast("Link undangan belum bisa dimuat.");return}try{await navigator.clipboard.writeText(referralInfo.invite_url)}catch(e){copyTextFallback(referralInfo.invite_url)}toast("Link undangan disalin.")}
async function shareReferral(){if(!referralInfo||!referralInfo.invite_url){toast("Link undangan belum bisa dimuat.");return}let data={title:"Nara Novel",text:"Baca & tulis novel gratis di Nara Novel \u2014 daftar lewat linkku yuk!",url:referralInfo.invite_url};if(navigator.share){try{await navigator.share(data);return}catch(e){}}copyReferralUrl()}

/* ===== Heartbeat baca (misi baca 10 menit) =====
   Reader menghitung detik AKTIF membaca (modal reader terbuka
   + tab terlihat) dan mengirim ke server tiap 60 detik.
   Server yang mengakumulasi — klien tidak bisa mengklaim
   detik seenaknya (maks 300 detik/panggilan, 4 jam/hari). */
let readingTimer=null,readingLastTs=0;
function startReadingHeartbeat(){stopReadingHeartbeat();readingLastTs=Date.now();readingTimer=setInterval(()=>{if(!document.getElementById('readerModal').classList.contains('open')){stopReadingHeartbeat();return}let now=Date.now();let secs=Math.round((now-readingLastTs)/1000);readingLastTs=now;if(document.visibilityState!=='visible')return;if(secs>=30)sendReadingHeartbeat(secs)},60000)}
function stopReadingHeartbeat(silent){if(readingTimer){clearInterval(readingTimer);readingTimer=null}if(readingLastTs){let secs=Math.round((Date.now()-readingLastTs)/1000);readingLastTs=0;if(secs>=10&&!silent)sendReadingHeartbeat(secs)}}
function sendReadingHeartbeat(secs){if(!currentAuthorId||secs<10)return;apiRequest("/api/missions/reading-heartbeat",{method:"POST",keepalive:true,body:JSON.stringify({seconds:Math.min(secs,300)})}).catch(()=>{})}
/* ===== Chat Global (v=20261201p) =====
   Tamu hanya MEMBACA; kirim butuh login + umur akun 24 jam
   (server yang menegakkan). Polling tiap 4 detik saat halaman
   chat terbuka & tab terlihat. Auto-scroll hanya bila user
   sedang di bawah, supaya yang sedang membaca pesan lama tidak
   tersentak. Lencana Admin/Penulis dari server; tombol Hapus /
   Bisukan hanya tampil untuk admin. Tidak ada emoji buatan kode
   di UI chat (aturan emoji: hanya koin & diamond yang boleh,
   dan keduanya tidak dibutuhkan di sini). */
let chatTimer=null,chatMessages=[],chatAdmin=false,chatAdminChecked=false;
function chatRelTime(ts){let t=new Date(ts).getTime();if(!t)return"";let d=Date.now()-t;if(d<45000)return"baru saja";let m=Math.floor(d/60000);if(m<60)return m+" mnt lalu";let h=Math.floor(m/60);if(h<24)return h+" jam lalu";let dd=Math.floor(h/24);if(dd===1)return"kemarin";if(dd<7)return dd+" hari lalu";return new Date(ts).toLocaleDateString("id-ID",{day:"numeric",month:"short"})}
function chatNearBottom(){let box=document.getElementById('chatList');if(!box)return true;return box.scrollHeight-box.scrollTop-box.clientHeight<120}
function chatScrollBottom(){let box=document.getElementById('chatList');if(box)box.scrollTop=box.scrollHeight}
async function checkChatAdmin(){if(chatAdminChecked)return chatAdmin;chatAdminChecked=true;if(!currentAuthorId)return false;try{let r=await apiRequest("/api/admin/check");chatAdmin=!!r.is_admin}catch(e){chatAdmin=false}return chatAdmin}
async function loadChat(manual){let box=document.getElementById('chatList');if(!box)return;let stick=chatNearBottom();let errBox=document.getElementById('chatError');try{let j=await apiRequest("/api/chat/messages");chatMessages=Array.isArray(j.messages)?j.messages:[];if(errBox)errBox.classList.add('hidden');renderChatMessages(stick)}catch(e){if(errBox){errBox.classList.remove('hidden');errBox.innerHTML="<b>Chat belum bisa dimuat.</b> "+escHtml(e.message||"Coba lagi sebentar lagi.");}if(!chatMessages.length&&box)box.innerHTML='<p style="color:var(--muted)">Belum ada pesan.</p>';}}
/* Lencana status pengguna — dipetakan dari kunci badge API
   (computeUserBadges di Edge Function). "Penulis Nara" HANYA untuk
   penulis berkontrak; "Admin KW" khusus @kirana_larasati (gelar lucu,
   bukan admin sungguhan); penulis tanpa kontrak = "Penulis Lepas";
   pembaca dapat label lucu dari aktivitas nyata. */
function userBadge(key){
  switch(key){
    case 'admin':return {label:'Admin',cls:'chat-badge-admin'};
    case 'admin-kw':return {label:'Admin KW',cls:'chat-badge-adminkw'};
    case 'penulis-nara':return {label:'Penulis Nara',cls:'chat-badge-penulis-nara'};
    case 'penulis-lepas':return {label:'Penulis Lepas',cls:'chat-badge-penulis-lepas'};
    case 'pemburu-ending':return {label:'Pemburu Ending',cls:'chat-badge-reader'};
    case 'tukang-begadang':return {label:'Tukang Begadang',cls:'chat-badge-reader'};
    case 'kutu-buku':return {label:'Kutu Buku',cls:'chat-badge-reader'};
    case 'anak-baru':return {label:'Anak Baru',cls:'chat-badge-reader'};
    case 'pengguna':return {label:'Pengguna Nara',cls:'chat-badge-reader'};
    case 'penulis':return {label:'Penulis Nara',cls:'chat-badge-penulis-nara'};
    default:return null;
  }
}
function userBadgeHTML(key){let b=userBadge(key);if(!b)return '';return '<span class="tag '+b.cls+'">'+escHtml(b.label)+'</span>'}
function profileStatusHTML(key){let b=userBadge(key)||{label:'Pengguna Nara',cls:'chat-badge-reader'};let extra=(key==='penulis-nara'||key==='penulis'||key==='admin-kw')?' profile-status-nara':'';return '<span class="profile-status '+b.cls+extra+'">'+escHtml(b.label)+'</span>'}
function renderChatMessages(stick){let box=document.getElementById('chatList');if(!box)return;if(!chatMessages.length){box.innerHTML='<div class="chat-empty"><b>Belum ada pesan.</b><p>Jadilah yang pertama menyapa — tanya rekomendasi novel atau kabari bab barumu.</p></div>';return}box.innerHTML=chatMessages.map(m=>{let badge=userBadgeHTML(m.badge);let name=m.author_username?'<a href="/penulis/'+escHtml(m.author_username)+'" onclick="event.stopPropagation();openAuthor(\''+escHtml(m.author_username)+'\');return false;" style="color:var(--purple);font-weight:800">'+escHtml(m.author_name)+'</a>':escHtml(m.author_name);let acts='';if(currentUser){acts+='<button class="chat-act" onclick="reportChatMessage(\''+m.id+'\',this)">Laporkan</button>';}if(chatAdmin){acts+='<button class="chat-act chat-act-danger" onclick="deleteChatMessage(\''+m.id+'\',this)">Hapus</button>';if(m.author_id!==currentAuthorId)acts+='<button class="chat-act chat-act-danger" onclick="muteChatUser(\''+m.author_id+'\',\''+escJsStr(m.author_name)+'\',this)">Bisukan</button>';}return '<div class="chat-msg"><div class="chat-head">'+name+' '+badge+'<span class="chat-time">'+escHtml(chatRelTime(m.created_at))+'</span></div><div class="chat-body">'+escHtml(m.body)+'</div>'+(acts?'<div class="chat-actions">'+acts+'</div>':'')+'</div>'}).join('');if(stick)chatScrollBottom()}
function sizeChatLayout(){let w=document.getElementById('chatLayout');if(!w)return;let top=w.getBoundingClientRect().top;let h=Math.floor(window.innerHeight-top-14);if(h<300)h=300;w.style.height=h+'px'}
function startChat(){stopChat();let g=document.getElementById('chatGuest'),c=document.getElementById('chatComposer');if(currentUser){if(g)g.classList.add('hidden');if(c)c.classList.remove('hidden')}else{if(g)g.classList.remove('hidden');if(c)c.classList.add('hidden')}checkChatAdmin().then(()=>renderChatMessages(true));loadChat();chatTimer=setInterval(()=>{if(document.visibilityState==='visible')loadChat()},4000);sizeChatLayout();setTimeout(sizeChatLayout,400);if(!startChat._bound){startChat._bound=true;window.addEventListener('resize',()=>{let p=document.getElementById('page-chat');if(p&&!p.classList.contains('hidden'))sizeChatLayout()});let d=document.getElementById('chatRules');if(d)d.addEventListener('toggle',()=>setTimeout(sizeChatLayout,0))}}
function stopChat(){if(chatTimer){clearInterval(chatTimer);chatTimer=null}}
async function sendChatMessage(){let inp=document.getElementById('chatInput');if(!inp)return;let text=inp.value.trim();if(!text){toast("Tulis dulu pesanmu.");return}if(text.length>500){toast("Pesan maksimal 500 karakter.");return}let btn=document.getElementById('chatSendBtn');if(sendChatMessage._busy)return;sendChatMessage._busy=true;if(btn){btn.disabled=true;btn.innerHTML=SPIN+' Mengirim...'}try{await apiRequest("/api/chat/send",{method:"POST",body:JSON.stringify({body:text})});inp.value='';await loadChat();chatScrollBottom()}catch(e){toast(e.message||"Gagal mengirim pesan.");let errBox=document.getElementById('chatError');if(errBox){errBox.classList.remove('hidden');errBox.innerHTML="<b>Gagal mengirim.</b> "+escHtml(e.message||"Coba lagi.");}}finally{sendChatMessage._busy=false;if(btn){btn.disabled=false;btn.textContent='Kirim'}}}
async function reportChatMessage(id,btn){if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk melaporkan.");return}let reason=prompt("Kenapa pesan ini dilaporkan? (mis. spam, ujaran kebencian, tautan mencurigakan)");if(!reason||!reason.trim())return;if(!busyTake('chat-report-'+id))return;try{await apiRequest("/api/chat/report",{method:"POST",body:JSON.stringify({message_id:id,reason:reason.trim()})});toast("Laporan terkirim. Terima kasih — tim kami akan meninjau.")}catch(e){toast("Gagal mengirim laporan: "+e.message)}finally{busyDrop('chat-report-'+id)}}
async function deleteChatMessage(id,btn){if(!confirm("Hapus pesan ini dari chat global?"))return;if(!busyTake('chat-del-'+id))return;let old=setBtnBusy(btn,'Menghapus…');try{await apiRequest("/api/chat/delete",{method:"POST",body:JSON.stringify({message_id:id})});toast("Pesan dihapus.");await loadChat()}catch(e){restoreBtn(btn,old);toast("Gagal menghapus: "+e.message)}finally{busyDrop('chat-del-'+id)}}
async function muteChatUser(authorId,name,btn){let h=prompt("Bisukan "+name+" selama berapa jam? (1–720 jam)","24");if(h===null)return;let hours=parseInt(h,10);if(isNaN(hours)||hours<1||hours>720){toast("Durasi bisu harus 1–720 jam.");return}if(!confirm("Bisukan "+name+" selama "+hours+" jam? Selama itu dia tidak bisa mengirim pesan chat."))return;if(!busyTake('chat-mute-'+authorId))return;try{let r=await apiRequest("/api/chat/mute",{method:"POST",body:JSON.stringify({author_id:authorId,hours:hours,reason:"Dibisukan admin dari chat global"})});toast("Akun dibisukan sampai "+(r.muted_until||"").slice(0,16).replace("T"," ")+".");await loadChat()}catch(e){toast("Gagal membisukan: "+e.message)}finally{busyDrop('chat-mute-'+authorId)}}
document.getElementById('chatInput')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sendChatMessage()}});

/* ===== Kode undangan di URL daftar (?ref=KODE) =====
   Dibaca saat halaman dimuat, disimpan, lalu dikirim saat
   daftar (Nama + Kata Sandi) atau ditautkan setelah login
   Google. Server yang memvalidasi (kode ada, bukan diri
   sendiri, akun baru, belum punya pengundang). */
function captureRef(){try{let q=new URLSearchParams(location.search);let r=q.get('ref');if(r&&/^[A-Za-z0-9-]{3,32}$/.test(r)){localStorage.setItem('nara_ref',r.toUpperCase())}}catch(e){}}
async function attachReferralIfAny(){let rc=null;try{rc=localStorage.getItem("nara_ref")}catch(e){}if(!rc)return;try{await apiRequest("/api/referrals/attach",{method:"POST",body:JSON.stringify({ref_code:rc})})}catch(e){}try{localStorage.removeItem("nara_ref")}catch(e){}}
async function publishDraft(id,btn){if(!confirm("Terbitkan novel ini? Setelah terbit, novel bisa dibaca semua orang."))return;if(!busyTake('pub-'+id))return;let old=setBtnBusy(btn,'Menerbitkan…');try{await apiRequest("/api/novels/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({status:"approved"})});toast("Novel diterbitkan!");await fetchNovels()}catch(e){restoreBtn(btn,old);toast("Gagal menerbitkan: "+e.message)}finally{busyDrop('pub-'+id)}}
async function openEditNovel(id){let n=userNovels.find(x=>x.id===id);if(!n){toast('Novel tidak ditemukan.');return}editingNovelId=id;editCoverFile=null;document.getElementById('eJudul').value=n.title||'';document.getElementById('eGenre').value=(n.genres||[]).join(', ');document.getElementById('eStatus').value=n.status==='Tamat'?'Tamat':'Berlanjut';document.getElementById('eSinopsis').value=n.synopsis||'';document.getElementById('eCover').value='';let pv=document.getElementById('eCoverPreview');if(n.cover){pv.src=n.cover;pv.style.display='block'}else{pv.style.display='none'}openModal('editNovelModal');await loadPricingEditor(id)}
function previewEditCover(ev){let f=ev.target.files&&ev.target.files[0];if(!f)return;if(f.size>5*1024*1024){toast('Sampul maksimal 5 MB.');ev.target.value='';return}editCoverFile=f;let pv=document.getElementById('eCoverPreview');pv.src=URL.createObjectURL(f);pv.style.display='block'}
async function saveEditNovel(){if(!editingNovelId||!currentAuthorId){toast('Masuk dulu.');return}let btn=document.getElementById('saveEditBtn');if(saveEditNovel._busy)return;saveEditNovel._busy=true;btn.disabled=true;btn.innerHTML=SPIN+' Menyimpan...';try{let title=document.getElementById('eJudul').value.trim();let genres=document.getElementById('eGenre').value.split(',').map(x=>x.trim()).filter(Boolean);let synopsis=document.getElementById('eSinopsis').value.trim();let status=document.getElementById('eStatus').value==='Tamat'?'Tamat':'Berlanjut';if(!title){toast('Judul wajib diisi.');return}if(!genres.length){toast('Isi minimal 1 genre.');return}if(!synopsis){toast('Sinopsis wajib diisi.');return}let patch={author_id:currentAuthorId,title:title,genres:genres,synopsis:synopsis,novel_status:status};if(editCoverFile){setUpProgress('e',0);patch.cover_url=await apiUploadCover(editCoverFile,p=>setUpProgress('e',p))}await apiRequest('/api/novels/'+encodeURIComponent(editingNovelId),{method:'PATCH',body:JSON.stringify(patch)});toast('Novel berhasil diperbarui');closeModal('editNovelModal');await fetchNovels()}catch(e){toast('Gagal menyimpan: '+e.message)}finally{saveEditNovel._busy=false;btn.disabled=false;btn.textContent='Simpan Perubahan';hideUpProgress('e')}}
async function openChapters(id){let n=userNovels.find(x=>x.id===id);if(!n){toast('Novel tidak ditemukan.');return}managingNovelId=id;managingNovel=n;editingChapterId=null;document.getElementById('chTitle').innerHTML=IC.bookOpen+' Bab — '+escHtml(n.title);resetChapterForm();document.getElementById('chapterList').innerHTML='<p style="color:var(--muted)">Memuat bab...</p>';openModal('chaptersModal');try{await fetchParts(n);renderChapterList()}catch(e){document.getElementById('chapterList').innerHTML='<p style="color:var(--muted)">Gagal memuat bab.</p>'}}
function renderChapterList(){let box=document.getElementById('chapterList');if(!box||!managingNovel)return;let parts=managingNovel.parts||[];if(!parts.length){box.innerHTML='<p style="color:var(--muted)">Belum ada bab.</p>';return}box.innerHTML=parts.map((p,i)=>'<div class="chapter-row"><div style="min-width:0"><b>'+(i+1)+'. '+escHtml(p.title)+'</b><div style="font-size:12px;color:var(--muted)">'+(p.text?p.text.trim().split(/\s+/).length:0)+' kata</div></div><div style="display:flex;gap:6px;flex-shrink:0"><button class="btn btn-ghost" onclick="editChapter(&#39;'+p.id+'&#39;)">'+IC.edit+' Edit</button><button class="btn btn-danger" onclick="deleteChapter(&#39;'+p.id+'&#39;,this)">'+IC.trash+'</button></div></div>').join('')}
function countChapterWords(){let t=document.getElementById('chIsi').value;let w=t.trim()?t.trim().split(/\s+/).length:0;document.getElementById('chWordCount').textContent=w+' / 1000 kata • '+t.length+' karakter'}
function resetChapterForm(){editingChapterId=null;document.getElementById('chFormTitle').innerHTML=IC.plus+' Tambah Bab Baru';document.getElementById('saveChBtn').textContent='Simpan Bab';document.getElementById('chJudul').value='';document.getElementById('chIsi').value='';countChapterWords()}
function editChapter(id){let p=(managingNovel.parts||[]).find(x=>x.id===id);if(!p)return;editingChapterId=id;document.getElementById('chFormTitle').innerHTML=IC.edit+' Edit Bab';document.getElementById('saveChBtn').textContent='Simpan Perubahan';document.getElementById('chJudul').value=p.title||'';document.getElementById('chIsi').value=p.text||'';countChapterWords();openWriter()}
function newChapter(){resetChapterForm();openWriter()}
let writerSnapshot={title:'',text:''};
function openWriter(){document.getElementById('writerNovelTitle').textContent=managingNovel?('Bab — '+managingNovel.title):'Tulis Bab';writerSnapshot={title:document.getElementById('chJudul').value,text:document.getElementById('chIsi').value};closeModal('chaptersModal');document.body.style.overflow='hidden';openModal('writerModal');setTimeout(()=>{let t=document.getElementById('chJudul');(t.value?document.getElementById('chIsi'):t).focus()},50)}
function closeWriter(){let t=document.getElementById('chJudul').value;let x=document.getElementById('chIsi').value;if((t!==writerSnapshot.title||x!==writerSnapshot.text)&&(t.trim()||x.trim())){if(!confirm('Batalkan menulis? Perubahan yang belum disimpan akan hilang.'))return}document.body.style.overflow='';closeModal('writerModal');if(managingNovel)openModal('chaptersModal')}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&document.getElementById('writerModal').classList.contains('open')){e.preventDefault();saveChapter()}});
document.addEventListener('keydown',e=>{if(!document.getElementById('readerModal').classList.contains('open')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;if(e.key==='ArrowLeft'){e.preventDefault();prevChapter()}else if(e.key==='ArrowRight'){e.preventDefault();nextChapter()}else if(e.key==='Escape'){closeRouteModal('readerModal')}});
window.addEventListener('resize',()=>{if(readerSettings.size==null)applyReaderSettings()});
async function saveChapter(){if(!managingNovelId||!currentAuthorId){toast('Masuk dulu.');return}let title=document.getElementById('chJudul').value.trim();let text=document.getElementById('chIsi').value;let w=text.trim()?text.trim().split(/\s+/).length:0;if(!title){toast('Judul bab wajib diisi.');return}if(w<1000){toast('Bab minimal 1.000 kata — saat ini baru '+w+' kata.');return}let btn=document.getElementById('saveChBtn');if(saveChapter._busy)return;saveChapter._busy=true;btn.disabled=true;btn.innerHTML=SPIN+' Menyimpan...';try{if(editingChapterId){await apiRequest('/api/chapters/'+encodeURIComponent(editingChapterId),{method:'PATCH',body:JSON.stringify({author_id:currentAuthorId,title:title,content:text})});toast('Bab berhasil diperbarui')}else{await apiRequest('/api/chapters',{method:'POST',body:JSON.stringify({novel_id:managingNovelId,author_id:currentAuthorId,title:title,content:text})});toast('Bab baru berhasil diterbitkan')}await fetchParts(managingNovel);renderChapterList();writerSnapshot={title:title,text:text};closeWriter();await fetchNovels()}catch(e){toast('Gagal menyimpan bab: '+e.message)}finally{saveChapter._busy=false;btn.disabled=false;btn.textContent=editingChapterId?'Simpan Perubahan':'Simpan Bab'}}
async function deleteChapter(id,btn){let p=(managingNovel.parts||[]).find(x=>x.id===id);if(!p)return;if(!confirm('Hapus bab "'+p.title+'" dari novel ini? Tindakan ini tidak bisa dibatalkan.'))return;if(!busyTake('del-ch-'+id))return;let old=setBtnBusy(btn,'Menghapus…');try{await apiRequest('/api/chapters/'+encodeURIComponent(id)+'?author_id='+encodeURIComponent(currentAuthorId),{method:'DELETE'});toast('Bab dihapus.');await fetchParts(managingNovel);renderChapterList();await fetchNovels()}catch(e){restoreBtn(btn,old);toast('Gagal menghapus bab: '+e.message)}finally{busyDrop('del-ch-'+id)}}
async function deleteNovel(id,btn){let n=userNovels.find(x=>x.id===id);if(!n)return;if(!confirm('Hapus novel "'+n.title+'" beserta semua babnya? Tindakan ini tidak bisa dibatalkan.'))return;if(!busyTake('del-nov-'+id))return;let old=setBtnBusy(btn,'Menghapus…');try{await apiRequest('/api/novels/'+encodeURIComponent(id)+'?author_id='+encodeURIComponent(currentAuthorId),{method:'DELETE'});toast('Novel dihapus.');await fetchNovels()}catch(e){restoreBtn(btn,old);toast('Gagal menghapus novel: '+e.message)}finally{busyDrop('del-nov-'+id)}}
function refreshMyNovels(){userNovels=novels.filter(n=>n.author_id&&n.author_id===currentAuthorId)}
function skeletonCards(n){let s='';for(let i=0;i<n;i++)s+='<div class="skel-card"><div class="skel skel-cover"></div><div class="skel skel-line" style="width:70%"></div><div class="skel skel-line" style="width:45%"></div></div>';return s}
function showNovelSkeletons(){['gridTrending','gridNew','gridExplore'].forEach(id=>{let el=document.getElementById(id);if(el)el.innerHTML=skeletonCards(6)});let rh=document.getElementById('rankHome');if(rh)rh.innerHTML='<p style="color:var(--muted)">Memuat peringkat...</p>';let ra=document.getElementById('rankAll');if(ra)ra.innerHTML='<p style="color:var(--muted)">Memuat peringkat...</p>'}
function showNovelsError(){let html='<div class="load-error"><b>Gagal memuat novel.</b><p style="color:var(--muted)">'+escHtml(novelsLoadError||'Periksa koneksi internetmu lalu coba lagi.')+'</p><button class="btn btn-p" onclick="fetchNovels()">Coba lagi</button></div>';['gridTrending','gridNew','gridExplore'].forEach(id=>{let el=document.getElementById(id);if(el)el.innerHTML=html});let ra=document.getElementById('rankAll');if(ra)ra.innerHTML=html;let rh=document.getElementById('rankHome');if(rh)rh.innerHTML=html}
function normalizeNovelList(j){if(Array.isArray(j))return{list:j,has_more:false,total:j.length};return{list:(j&&j.novels)||[],has_more:!!(j&&j.has_more),total:(j&&typeof j.total==="number")?j.total:((j&&j.novels)||[]).length}}
let novelsPromise=null;
async function fetchNovels(){if(novelsPromise)return novelsPromise;novelsPromise=(async()=>{showNovelSkeletons();try{let j=await apiRequest("/api/novels?limit="+novelsLimit+"&offset=0");let n=normalizeNovelList(j);novels=(n.list||[]).map(mapNovel);novelsHasMore=n.has_more;novelsTotal=n.total;novelsOffset=0;await loadMineNovels();refreshMyNovels();novelsLoaded=true;novelsLoadError=""}catch(e){novelsLoaded=false;novelsLoadError=e.message||"";novelsPromise=null;toast("Gagal memuat novel: "+e.message);showNovelsError()}renderAll()})();return novelsPromise}
async function loadMineNovels(){if(!currentAuthorId)return;try{let j=await apiRequest("/api/novels?mine=1&limit=100");let n=normalizeNovelList(j);let mine=(n.list||[]).map(mapNovel);let seen=new Set(novels.map(x=>x.id));mine.forEach(m=>{if(!seen.has(m.id)){novels.push(m);seen.add(m.id)}})}catch(e){/* draf tidak bisa dimuat: daftar publik tetap jalan */}}
async function loadMoreNovels(btn){if(searchResults!==null){if(!searchHasMore||loadMoreNovels._busy)return;loadMoreNovels._busy=true;if(btn){btn.disabled=true;btn.innerHTML=SPIN+" Memuat..."}try{let j=await apiRequest('/api/novels?search='+encodeURIComponent(searchQuery)+'&limit='+novelsLimit+'&offset='+(searchOffset+novelsLimit));let n=normalizeNovelList(j);let more=(n.list||[]).map(mapNovel);let seen=new Set(searchResults.map(x=>x.id));more.forEach(m=>{if(!seen.has(m.id))searchResults.push(m)});searchOffset+=novelsLimit;searchHasMore=!!n.has_more;searchTotal=n.total||searchTotal;renderAll()}catch(e){toast("Gagal memuat: "+e.message)}finally{loadMoreNovels._busy=false;if(btn){btn.disabled=false;btn.textContent="Muat lagi"}}return}if(!novelsHasMore||loadMoreNovels._busy)return;loadMoreNovels._busy=true;if(btn){btn.disabled=true;btn.innerHTML=SPIN+" Memuat..."}try{let j=await apiRequest("/api/novels?limit="+novelsLimit+"&offset="+(novelsOffset+novelsLimit));let n=normalizeNovelList(j);let more=(n.list||[]).map(mapNovel);let seen=new Set(novels.map(x=>x.id));more.forEach(m=>{if(!seen.has(m.id))novels.push(m)});novelsOffset+=novelsLimit;novelsHasMore=n.has_more;novelsTotal=n.total;refreshMyNovels();renderAll()}catch(e){toast("Gagal memuat: "+e.message)}finally{loadMoreNovels._busy=false;if(btn){btn.disabled=false;btn.textContent="Muat lagi"}}}
async function fetchParts(novel){let d=await apiRequest("/api/novels/"+encodeURIComponent(novel.id));if(d){novel.is_premium=d.is_premium===true;novel.is_owner=d.is_owner===true}novel.parts=(d.chapters||[]).map(c=>({id:c.id,title:c.title,text:c.content||""}));novel.content=novel.parts.length?novel.parts[0].text:"";novel.chapters=novel.parts.length;return novel}
/* Reader per-bab: detail hanya mengambil metadata bab
   (judul + id), isi bab diambil satu per satu saat dibuka. */
async function fetchPartsMeta(novel){let d=await apiRequest("/api/novels/"+encodeURIComponent(novel.id)+"?parts=meta");if(d){novel.is_premium=d.is_premium===true;novel.is_owner=d.is_owner===true}novel.parts=(d.chapters||[]).map(c=>({id:c.id,n:c.n,title:c.title,wc:(typeof c.word_count==="number"?c.word_count:null),text:""}));novel.chapters=novel.parts.length;return novel}
async function fetchChapter(novel,idx){
  let p=novel.parts[idx];if(!p)return null;
  if(p.text)return p;
  /* Kontrak: :n = nomor bab. Coba nomor dulu; bila server lama menjawab
     404 (route lama memakai id bab), coba sekali lagi dengan id bab.
     Fallback HANYA untuk 404 — jawaban 402/401 (terkunci/tamu) tidak
     pernah di-fallback, supaya kunci tidak bisa dilewati. */
  let auth=(_sess&&_sess.token?{"Authorization":"Bearer "+_sess.token}:{});
  let tries=[API_BASE+"/api/novels/"+encodeURIComponent(novel.id)+"/chapters/"+(idx+1)];
  if(p.id)tries.push(API_BASE+"/api/novels/"+encodeURIComponent(novel.id)+"/chapters/"+encodeURIComponent(p.id));
  let lastErr=null;
  for(let ti=0;ti<tries.length;ti++){
    let url=tries[ti];
    try{
      let r=await fetch(url,{headers:auth});let j=null;try{j=await r.json()}catch(e){}
      if(r.status===402||r.status===401){let err=new Error((j&&j.error)||(r.status===401?"Masuk dulu untuk membaca bab ini.":"Bab ini terkunci."));err.status=r.status;err.locked=true;err.coin_price=(j&&typeof j.coin_price==="number")?j.coin_price:null;err.diamond_price=(j&&typeof j.diamond_price==="number")?j.diamond_price:null;throw err}
      if(r.status===404&&ti===0&&tries.length>1){continue}
      if(!r.ok)throw new Error((j&&j.error)||("Gagal memuat bab ("+r.status+")"));
      p.text=j.content||"";p.title=j.title||p.title;p.fromCache=false;
      try{let c=await caches.open("nara-chapters-v1");c.put(url,new Response(JSON.stringify(j),{headers:{"Content-Type":"application/json"}}))}catch(e){}
      return p;
    }catch(e){
      if(e&&(e.status===402||e.status===401))throw e;
      lastErr=e;
      if(ti===tries.length-1){
        try{let c=await caches.open("nara-chapters-v1");let hit=await c.match(url);if(hit){let j=await hit.json();p.text=j.content||"";p.title=j.title||p.title;p.fromCache=true;return p}}catch(e2){}
        throw lastErr;
      }
    }
  }
  throw lastErr||new Error("Gagal memuat bab.");
}
/* ===== Novel premium: kunci bab (v=20261201w) =====
   ATURAN KEPEMILIKAN — KERAS (user 2026-12-01 07:11 WIB):
   gratis untuk pemilik HANYA bila server bilang begitu: flag
   is_owner dari GET /api/novels/:id (atau daftar novel) dan flag
   unlocked per bab dari GET /api/novels/:id/chapters. Frontend
   TIDAK PERNAH membandingkan username / nama tampilan login dengan
   nama penulis di client untuk menentukan gratis, dan TIDAK PERNAH
   memakai label/badge (Admin KW dsb.) untuk akses gratis — akun
   berlabel Admin KW yang bukan pemilik tetap melihat gembok dan
   tetap harus bayar. Bila flag server tidak ada, anggap BUKAN
   pemilik / bab TERKUNCI (fail-closed). Harga & status kunci selalu
   dari server; client tidak pernah menebak harga atau mengarang
   bab gratis. Bila endpoint kunci belum live, reader tetap bertanya
   ke server lewat GET bab (200 = baca, 402/401 = layar kunci) —
   server selalu penentu akhir. */
let _locksState={}; /* novelId -> {loaded:true, unknown:true} */
function isPremiumOwner(n){return !!(n&&n.is_owner===true)}
function premiumLocks(n){if(!n)return[];if(!Array.isArray(n._locks))n._locks=[];return n._locks}
function lockEntry(n,idx){let l=premiumLocks(n);for(let i=0;i<l.length;i++){if(l[i]&&l[i].number===(idx+1))return l[i]}return null}
/* Tampilan daftar isi: fail-closed — tanpa data kunci, anggap terkunci. */
function chapterLockedDisplay(n,idx){if(!n||n.is_premium!==true)return false;if(isPremiumOwner(n))return false;let e=lockEntry(n,idx);if(!e)return true;if(e.unlocked===true)return false;if(e.locked===false)return false;return true}
/* Reader: hanya short-circuit bila server SUDAH bilang terkunci secara
   eksplisit (locked:true). Bila data tidak ada / tidak lengkap, reader
   tetap fetch ke server — server yang memutuskan (200/402/401). */
function chapterKnownLocked(n,idx){if(!n||n.is_premium!==true)return false;if(isPremiumOwner(n))return false;let e=lockEntry(n,idx);return !!(e&&e.locked===true&&e.unlocked!==true)}
function lockPriceText(e){if(!e)return"";let c=(typeof e.coin_price==="number"?e.coin_price:null);let d=(typeof e.diamond_price==="number"?e.diamond_price:null);if(c===null&&d===null)return"";let s=[];if(c!==null&&c>0)s.push("🪙 "+c+" koin");if(d!==null&&d>0)s.push("💎 "+d+" diamond");if(!s.length)return"Gratis";return s.join(" / ")}
function chapterPriceNote(n,idx){if(!n||n.is_premium!==true)return"Gratis tanpa koin";let e=lockEntry(n,idx);if(!e)return"Gratis tanpa koin";let c=(typeof e.coin_price==="number"?e.coin_price:0);let d=(typeof e.diamond_price==="number"?e.diamond_price:0);if(e.unlocked===true&&(c>0||d>0))return"Sudah dibuka";if(c<=0&&d<=0)return"Gratis tanpa koin";let t=lockPriceText(e);return t||"Bab premium"}
function premiumSummaryHTML(n){let st=_locksState[n.id];if(st&&st.unknown)return '<p style="color:var(--muted);font-size:13px">Info kunci bab belum bisa dimuat — ketuk bab untuk memeriksa.</p>';let locks=premiumLocks(n);if(!locks.length)return"";let free=0,paid=0;locks.forEach(e=>{let c=(typeof e.coin_price==="number"?e.coin_price:0),d=(typeof e.diamond_price==="number"?e.diamond_price:0);if(c>0||d>0)paid++;else free++});return '<p style="color:var(--muted);font-size:13px">🪙 Novel premium: '+free+' bab gratis • '+paid+' bab berbayar. Sekali dibuka, bab terbuka selamanya.</p>'}
async function apiFetchRaw(path,options){let o=options||{};let h=Object.assign({},o.headers||{});if(_sess&&_sess.token)h["Authorization"]="Bearer "+_sess.token;if(o.body&&typeof o.body==="string"&&!h["Content-Type"])h["Content-Type"]="application/json";let r=await fetch(API_BASE+path,Object.assign({},o,{headers:h}));let j=null;try{j=await r.json()}catch(e){}return{status:r.status,ok:r.ok,json:j}}
/* Daftar kunci bab: pakai fetch mentah (bukan apiRequest) supaya tamu
   yang melihat daftar tidak dilempar ke modal login bila server
   menjawab 401, dan supaya gagal-muat tidak menutup sesi. */
async function loadChapterLocks(n){if(!n||n.is_premium!==true){n._locks=[];_locksState[n.id]={loaded:true,unknown:false};return[]}if(n._locks&&_locksState[n.id]&&_locksState[n.id].loaded)return n._locks;try{let r=await apiFetchRaw("/api/novels/"+encodeURIComponent(n.id)+"/chapters");if(!r.ok)throw new Error("chapters "+r.status);let rows=r.json;let list=Array.isArray(rows)?rows:(rows&&Array.isArray(rows.chapters)?rows.chapters:[]);n._locks=list.map(c=>({number:typeof c.number==="number"?c.number:0,title:c.title||"",coin_price:(typeof c.coin_price==="number"?c.coin_price:null),diamond_price:(typeof c.diamond_price==="number"?c.diamond_price:null),locked:c.locked===true?true:(c.locked===false?false:undefined),unlocked:c.unlocked===true?true:(c.unlocked===false?false:undefined)}));_locksState[n.id]={loaded:true,unknown:false}}catch(e){n._locks=n._locks||[];_locksState[n.id]={loaded:true,unknown:true}}return n._locks}
function markChapterUnlocked(n,idx,coinPrice,diamondPrice){let e=lockEntry(n,idx);if(e){e.locked=false;e.unlocked=true;if(typeof coinPrice==="number")e.coin_price=coinPrice;if(typeof diamondPrice==="number")e.diamond_price=diamondPrice}else{premiumLocks(n).push({number:idx+1,title:"",coin_price:(typeof coinPrice==="number"?coinPrice:null),diamond_price:(typeof diamondPrice==="number"?diamondPrice:null),locked:false,unlocked:true})}}
/* ===== Layar bab terkunci + buka kunci ===== */
let _unlockTarget={novelId:null,idx:0,currency:"coin"};
async function renderChapterLocked(n,idx,info){
  info=info||lockEntry(n,idx)||{};
  let coin=(typeof info.coin_price==="number"?info.coin_price:null);
  let diamond=(typeof info.diamond_price==="number"?info.diamond_price:null);
  let parts=n.parts||[];
  let p=parts[idx]||{};
  let guest=!currentUser||!currentAuthorId;
  if(!guest){try{await loadCoinBalance()}catch(e){}}
  let priceTxt=lockPriceText(info);
  let body='';
  if(guest){
    body='<p style="line-height:1.6">Bab ini berbayar'+(priceTxt?' ('+escHtml(priceTxt)+')':'')+'. Masuk dulu untuk membukanya dengan koin atau diamond.</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn btn-p" onclick="openModal(\'loginModal\')">Masuk / Daftar</button></div><p style="color:var(--muted);font-size:13px">Belum punya akun? Daftar gratis — diamond bisa didapat dari Misi Harian.</p>';
  }else{
    let canCoin=coin!==null&&coin>0&&(coinBalance||0)>=coin;
    let canDiamond=diamond!==null&&diamond>0&&(diamondBalance||0)>=diamond;
    let btns='';
    if(coin!==null&&coin>0)btns+='<button class="btn btn-p" '+(canCoin?"":"disabled")+' onclick="showUnlockModal('+idx+',\'coin\')">Buka dengan 🪙 '+coin+' koin</button>';
    if(diamond!==null&&diamond>0)btns+='<button class="btn btn-p" '+(canDiamond?"":"disabled")+' onclick="showUnlockModal('+idx+',\'diamond\')">Buka dengan 💎 '+diamond+' diamond</button>';
    if(!btns)btns='<p style="color:var(--muted)">Harga bab ini belum bisa dimuat — coba lagi sebentar lagi.</p>';
    let short='';
    if((coin!==null&&coin>0&&!canCoin)||(diamond!==null&&diamond>0&&!canDiamond))short='<p style="color:var(--muted);font-size:13px">Saldo kurang? Kumpulkan diamond gratis dari Misi Harian, atau top-up koin di halaman Koin.</p>';
    body='<p style="line-height:1.6">Bab ini berbayar'+(priceTxt?' — '+escHtml(priceTxt):'')+'.</p><p style="color:var(--muted);font-size:13px">Saldomu: 🪙 '+(coinBalance==null?0:coinBalance)+' koin • 💎 '+(diamondBalance==null?0:diamondBalance)+' diamond</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">'+btns+'</div>'+short+'<p style="color:var(--muted);font-size:13px">Sekali dibuka, bab ini terbuka selamanya.</p>';
  }
  document.getElementById("readerContent").innerHTML='<div class="reader-col"><div class="lock-screen"><div class="lock-ic">'+IC.lock+'</div><h2>Bab Terkunci</h2><p style="color:var(--muted)">'+escHtml(p.title||("Bab "+(idx+1)))+'</p><p style="font-weight:800;font-size:18px">'+escHtml(priceTxt||"Bab premium")+'</p>'+body+'</div></div>';
  renderReaderToc(parts);
  updateReaderProgress(parts.length);
  applyReaderSettings();
  let rm=document.querySelector('.reader-main');if(rm)rm.scrollTop=0;
}
function showUnlockModal(idx,currency){
  let n=currentNovel;if(!n)return;
  let e=lockEntry(n,idx)||{};
  let coin=(typeof e.coin_price==="number"?e.coin_price:null);
  let diamond=(typeof e.diamond_price==="number"?e.diamond_price:null);
  _unlockTarget={novelId:n.id,idx:idx,currency:currency};
  let price=currency==="coin"?coin:diamond;
  let bal=currency==="coin"?(coinBalance==null?0:coinBalance):(diamondBalance==null?0:diamondBalance);
  let unit=currency==="coin"?"koin":"diamond";
  let icon=currency==="coin"?"🪙":"💎";
  document.getElementById("unlockTitle").textContent="Buka Bab "+(idx+1);
  document.getElementById("unlockBody").innerHTML='<p style="line-height:1.6">Buka <b>'+escHtml(((n.parts||[])[idx]||{}).title||("Bab "+(idx+1)))+'</b> dengan <b>'+icon+' '+(price==null?"?":price)+' '+unit+'</b>?</p><p style="color:var(--muted);font-size:13px">Saldomu sekarang: '+(currency==="coin"?("🪙 "+bal+" koin"):("💎 "+bal+" diamond"))+' • Sisa sesudah dibuka: '+(price==null?"?":Math.max(0,bal-price))+' '+unit+'.</p><p style="color:var(--muted);font-size:13px">Sekali dibuka, bab ini terbuka selamanya.</p>';
  let cb=document.getElementById("unlockConfirmBtn");
  cb.disabled=(price==null||bal<price);
  cb.textContent="Ya, buka dengan "+icon+" "+(price==null?"?":price)+" "+unit;
  openModal("unlockModal");
}
async function confirmUnlock(){
  let t=_unlockTarget;let n=currentNovel;
  if(!n||!t||t.novelId!==n.id)return;
  let btn=document.getElementById("unlockConfirmBtn");
  if(confirmUnlock._busy)return;confirmUnlock._busy=true;
  let old=setBtnBusy(btn,"Membuka…");
  try{
    let r=await apiFetchRaw("/api/novels/"+encodeURIComponent(n.id)+"/chapters/"+(t.idx+1)+"/unlock",{method:"POST",body:JSON.stringify({currency:t.currency})});
    let j=r.json||{};
    if(r.status===401){closeModal("unlockModal");openModal("loginModal");toast("Sesi habis — masuk lagi untuk membuka bab ini.");return}
    if(r.status===402){toast("Saldo tidak cukup untuk membuka bab ini.");return}
    if(!r.ok)throw new Error((j&&j.error)||("Gagal membuka bab ("+r.status+")"));
    if(typeof j.coin_balance==="number")coinBalance=j.coin_balance;
    if(typeof j.diamond_balance==="number")diamondBalance=j.diamond_balance;
    renderMenuBadges();
    markChapterUnlocked(n,t.idx,(typeof j.coin_price==="number"?j.coin_price:undefined),(typeof j.diamond_price==="number"?j.diamond_price:undefined));
    closeModal("unlockModal");
    toast(j.already_unlocked?"Bab ini sudah terbuka.":"Bab terbuka! Selamat membaca.");
    await openReader(t.idx);
  }catch(e){toast(e.message||"Gagal membuka bab.")}
  finally{confirmUnlock._busy=false;restoreBtn(btn,old)}
}
/* ===== Editor harga bab (dashboard penulis) =====
   Seksi ini HANYA tampil bila server mengizinkan: GET pricing
   dijawab sukses (endpoint ini pemilik saja — 403 = bukan pemilik,
   seksi tetap tersembunyi). Tidak ada pengecekan pemilik di client. */
async function loadPricingEditor(novelId){
  let sec=document.getElementById("pricingSection");if(!sec)return;
  sec.classList.add("hidden");
  let n=userNovels.find(x=>x.id===novelId);if(!n)return;
  try{
    let d=await apiRequest("/api/novels/"+encodeURIComponent(novelId)+"/pricing");
    let prices=(d&&d.prices)||{};
    let count=n.chapters||0;
    document.getElementById("ePremium").checked=d.is_premium===true;
    let list=document.getElementById("ePriceList");
    if(count>0){
      let h="";
      for(let i=1;i<=count;i++){
        let v=(typeof prices[i]==="number"?prices[i]:(typeof prices[String(i)]==="number"?prices[String(i)]:0));
        if(i<=5){h+='<label>Bab '+i+'<input type="number" id="price-ch-'+i+'" value="0" min="0" disabled><span>Gratis (wajib)</span></label>'}
        else{h+='<label>Bab '+i+'<input type="number" id="price-ch-'+i+'" value="'+v+'" min="0"><span>koin</span></label>'}
      }
      list.innerHTML=h;
    }else{
      list.innerHTML='<p style="color:var(--muted)">Belum ada bab — tambah bab dulu, lalu atur harganya di sini.</p>';
    }
    sec.classList.remove("hidden");
  }catch(e){/* bukan pemilik / endpoint belum live: seksi harga tetap tersembunyi */}
}
async function savePricing(){
  if(!editingNovelId||!currentAuthorId){toast("Masuk dulu.");return}
  let btn=document.getElementById("savePricingBtn");if(savePricing._busy)return;savePricing._busy=true;
  let old=setBtnBusy(btn,"Menyimpan…");
  try{
    let n=userNovels.find(x=>x.id===editingNovelId);
    let count=n?n.chapters||0:0;
    let prices={};
    for(let i=6;i<=count;i++){let el=document.getElementById("price-ch-"+i);let v=el?parseInt(el.value,10):0;if(isNaN(v))v=0;prices[i]=Math.max(0,v)}
    let isPremium=document.getElementById("ePremium").checked;
    await apiRequest("/api/novels/"+encodeURIComponent(editingNovelId)+"/pricing",{method:"POST",body:JSON.stringify({is_premium:isPremium,prices:prices})});
    toast("Harga bab disimpan.");
    await fetchNovels();
  }catch(e){toast("Gagal menyimpan harga: "+e.message)}
  finally{savePricing._busy=false;restoreBtn(btn,old)}
}
async function loadMyLists(){if(!currentAuthorId)return;try{let b=await apiRequest("/api/bookmarks?author_id="+encodeURIComponent(currentAuthorId));bookmarks=(b&&b.novel_ids)||[];let l=await apiRequest("/api/likes?author_id="+encodeURIComponent(currentAuthorId));likes=(l&&l.novel_ids)||[]}catch(e){}try{let f=await apiRequest("/api/follows");followedAuthors=(f&&f.author_ids)||[]}catch(e){}try{let nt=await apiRequest("/api/notifications");notifications=Array.isArray(nt)?nt:[];updateNotifBadge()}catch(e){}try{await loadServerProgress()}catch(e){}}
async function loadServerProgress(){let rows=await apiRequest("/api/progress");if(!Array.isArray(rows))return;let p={};try{p=JSON.parse(localStorage.getItem("nara_progress")||"{}")}catch(e){}rows.forEach(r=>{if(!r||!r.novel_id)return;p[r.novel_id]={ci:typeof r.chapter_index==="number"?r.chapter_index:0,cid:r.chapter_id||null}});try{localStorage.setItem("nara_progress",JSON.stringify(p))}catch(e){}}
function updateNotifBadge(){let b=document.getElementById("notifBadge");if(!b)return;let n=notifications.filter(x=>!x.is_read).length;b.textContent=n>99?"99+":n;b.style.display=n?"inline-flex":"none";renderMenuBadges()}
function toggleNotifPanel(force){let p=document.getElementById('notifPanel');if(!p)return;let open=force!==undefined?force:p.classList.contains('hidden');p.classList.toggle('hidden',!open);if(open)renderNotifList()}
async function loadNotifications(){if(!currentAuthorId)return;try{let nt=await apiRequest("/api/notifications");notifications=Array.isArray(nt)?nt:[];updateNotifBadge();renderNotifList()}catch(e){}}
function renderNotifList(){let box=document.getElementById("notifList");if(!box)return;if(!notifications.length){box.innerHTML='<p style="color:var(--muted)">Belum ada notifikasi. Ikuti penulis favoritmu supaya dapat kabar bab baru.</p>';return}box.innerHTML=notifications.slice(0,20).map(n=>'<div style="padding:12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;cursor:pointer;'+(n.is_read?'opacity:.75':'')+'" onclick="openNotif(\''+n.id+'\',\''+escHtml(n.link||"")+'\')"><b>'+escHtml(n.title)+'</b><div style="font-size:13px;color:var(--muted)">'+escHtml(n.body||"")+'</div><div style="font-size:12px;color:var(--muted)">'+escHtml((n.created_at||"").slice(0,10))+'</div></div>').join('')+(notifications.length>20?'<p style="font-size:13px;color:var(--muted)">+'+(notifications.length-20)+' notifikasi lainnya.</p>':'')}
async function openNotif(id,link){try{await apiRequest("/api/notifications/read",{method:"POST",body:JSON.stringify({ids:[id]})})}catch(e){}let n=notifications.find(x=>x.id===id);if(n)n.is_read=true;updateNotifBadge();renderNotifList();if(link){if(link.indexOf("/novel/")===0){openDetail(link.replace("/novel/",""))}else go(link.replace(/^\//,""))}}
async function markAllNotifRead(){try{await apiRequest("/api/notifications/read",{method:"POST",body:JSON.stringify({})})}catch(e){}notifications.forEach(n=>n.is_read=true);updateNotifBadge();renderNotifList()}
/* Sampul: skeleton shimmer di belakang gambar sampai gambar selesai dimuat
   (onload -> hapus skeleton + tampilkan gambar). Gagal dimuat -> ganti
   dengan placeholder huruf yang sama seperti saat tidak ada sampul. */
function coverImgLoaded(img){img.classList.add('is-loaded');let w=img.closest('.cover-wrap');if(w){let s=w.querySelector('.cover-skel');if(s)s.remove()}}
function coverImgError(img,initial,phStyle){let w=img.closest('.cover-wrap');if(w)w.innerHTML='<div class="cover-ph" style="'+phStyle+'">'+escHtml(initial)+'</div>';else img.style.display='none'}
function coverImgTag(cover,imgAttr,phStyle,initial,wrapCls){return '<span class="cover-wrap'+(wrapCls?' '+wrapCls:'')+'"><span class="skel cover-skel"></span><img src="'+cover+'" '+imgAttr+' onload="coverImgLoaded(this)" onerror="coverImgError(this,\''+escJsStr(initial)+'\',\''+escJsStr(phStyle)+'\')"></span>'}
function coverHTML(n,kind){let raw=(n.title||"?").trim().charAt(0).toUpperCase();let initial=escHtml(raw);let cover=safeImgUrl(n.cover);if(cover){if(kind==="rank")return coverImgTag(cover,'','width:56px;height:76px;border-radius:8px;font-size:22px',raw,'rank-wrap');if(kind==="detail")return coverImgTag(cover,'style="width:160px;height:210px;object-fit:cover;border-radius:12px"','width:160px;height:210px;border-radius:12px;font-size:56px',raw,'detail-wrap');return coverImgTag(cover,'loading="lazy"','width:100%;height:100%;font-size:44px',raw,'')}if(kind==="rank")return '<div class="cover-ph" style="width:56px;height:76px;border-radius:8px;font-size:22px">'+initial+"</div>";if(kind==="detail")return '<div class="cover-ph" style="width:160px;height:210px;border-radius:12px;font-size:56px">'+initial+"</div>";return '<div class="cover-ph" style="width:100%;height:100%;font-size:44px">'+initial+"</div>"}
function commentAuthorLink(c){if(c.author_username)return '<a class="author-link" href="/penulis/'+escHtml(c.author_username)+'" onclick="event.stopPropagation();closeModal(\'detailModal\');openAuthor(\''+escHtml(c.author_username)+'\');return false;">'+escHtml(c.name)+'</a>';return escHtml(c.name)}
function commentNode(c,depth){let inner='<div style="padding:10px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;'+(depth>0?'margin-left:28px;border-left:3px solid var(--purple)':'')+'"><b>'+commentAuthorLink(c)+'</b> '+userBadgeHTML(c.badge)+' <span style="color:var(--muted);font-size:12px">'+escHtml(c.date)+'</span><div style="margin-top:4px;line-height:1.5">'+escHtml(c.content)+'</div><div style="display:flex;gap:10px;margin-top:8px;font-size:13px"><button class="btn btn-ghost" style="padding:4px 10px;font-size:12px" onclick="toggleCommentLike(\''+c.id+'\',this)">'+(c.liked?IC.heartFill:IC.heart)+' '+(c.likes||0)+'</button>'+(depth===0?'<button class="btn btn-ghost" style="padding:4px 10px;font-size:12px" onclick="replyComment(\''+c.id+'\',\''+escHtml(c.name)+'\')">Balas</button>':"")+'<button class="btn btn-ghost" style="padding:4px 10px;font-size:12px" onclick="reportContent(\'comment\',\''+c.id+'\')">Laporkan</button></div></div>';return inner}
async function renderComments(novelId){let box=document.getElementById("commentList");if(!box)return;box.innerHTML='<p style="color:var(--muted)">Memuat komentar...</p>';try{let list=await apiRequest("/api/novels/"+encodeURIComponent(novelId)+"/comments");if(!list.length){box.innerHTML='<p style="color:var(--muted)">Belum ada komentar. Jadilah yang pertama!</p>';return}let roots=list.filter(c=>!c.parent_id);let kids={};list.filter(c=>c.parent_id).forEach(c=>{(kids[c.parent_id]=kids[c.parent_id]||[]).push(c)});box.innerHTML=roots.map(c=>commentNode(c,0)+(kids[c.id]||[]).map(k=>commentNode(k,1)).join("")).join("")}catch(e){box.innerHTML=""}}
function replyComment(id,name){if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk membalas.");return}replyTo=id;let bar=document.getElementById("replyBar");if(bar){bar.style.display="block";bar.innerHTML='Membalas <b>'+escHtml(name)+'</b> — <a href="javascript:void(0)" onclick="cancelReply()">batalkan</a>'}let inp=document.getElementById("commentInput");if(inp)inp.focus()}
function cancelReply(){replyTo=null;let bar=document.getElementById("replyBar");if(bar){bar.style.display="none";bar.innerHTML=""}}
async function toggleCommentLike(id,btn){if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk menyukai komentar.");return}if(!busyTake('like-c-'+id))return;let old=setBtnBusy(btn,'');try{let r=await apiRequest("/api/comments/"+encodeURIComponent(id)+"/like",{method:"POST"});if(btn){btn.disabled=false;btn.innerHTML=(r.liked?IC.heartFill:IC.heart)+' '+(r.likes||0)}}catch(e){restoreBtn(btn,old);toast("Gagal: "+e.message)}finally{busyDrop('like-c-'+id)}}
async function reportContent(type,id){if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk melaporkan.");return}let reason=prompt("Kenapa konten ini dilaporkan? (mis. spam, ujaran kebencian, pelanggaran hak cipta)");if(!reason||!reason.trim())return;try{await apiRequest("/api/reports",{method:"POST",body:JSON.stringify({target_type:type,target_id:id,reason:reason.trim()})});toast("Laporan terkirim. Terima kasih — tim kami akan meninjau.")}catch(e){toast("Gagal mengirim laporan: "+e.message)}}
/* ===== Ulasan (rating bintang) ===== */
function starRow(n,interactive){let s="";for(let i=1;i<=5;i++){s+='<button type="button" style="background:none;border:0;font-size:22px;cursor:'+(interactive?'pointer':'default')+';color:'+(i<=n?'#f59e0b':'#d1d5db')+'" '+(interactive?'onclick="setReviewStars('+i+')"':"")+'>★</button>'}return s}
function setReviewStars(n){reviewStars=n;let box=document.getElementById("reviewStars");if(box)box.innerHTML=starRow(n,true)}
async function renderReviews(novelId){let box=document.getElementById("reviewBox");if(!box)return;let n=currentNovel;let avg=n?n.rating||0:0;let cnt=n?n.review_count||0:0;let list=[];try{list=await apiRequest("/api/novels/"+encodeURIComponent(novelId)+"/reviews")}catch(e){}let mine=list.find(r=>r.author_id&&r.author_id===currentAuthorId);box.innerHTML='<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:10px"><div style="font-size:28px;font-weight:900">'+(avg?avg.toFixed(1):"—")+'</div><div>'+starRow(Math.round(avg),false)+'<div style="font-size:13px;color:var(--muted)">'+cnt+' ulasan</div></div></div>'+(currentUser?'<div style="border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:10px"><div id="reviewStars">'+starRow(reviewStars,true)+'</div><textarea id="reviewText" placeholder="Tulis ulasanmu..." style="width:100%;padding:10px;border-radius:12px;border:1px solid var(--line);margin:8px 0" rows="3">'+escHtml(mine?mine.comment:"")+'</textarea><button class="btn btn-p" id="reviewSubmitBtn" onclick="submitReview()">'+(mine?"Perbarui Ulasan":"Kirim Ulasan")+'</button></div>':'<p style="color:var(--muted);font-size:13px">Masuk dulu untuk memberi ulasan.</p>')+(list.length?list.map(r=>'<div style="padding:10px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px"><b>'+escHtml(r.name)+'</b> '+starRow(r.rating,false)+' <span style="color:var(--muted);font-size:12px">'+escHtml(r.date)+'</span><div style="margin-top:4px;line-height:1.5">'+escHtml(r.comment)+'</div></div>').join(""):'<p style="color:var(--muted)">Belum ada ulasan.</p>')}
async function submitReview(){if(!currentUser||!currentAuthorId){openModal("loginModal");return}if(!reviewStars){toast("Pilih dulu bintangnya (1–5).");return}let t=(document.getElementById("reviewText").value||"").trim();if(!t){toast("Tulis dulu ulasannya.");return}if(submitReview._busy)return;submitReview._busy=true;let btn=document.getElementById("reviewSubmitBtn");let old=setBtnBusy(btn,'Mengirim…');try{await apiRequest("/api/reviews",{method:"POST",body:JSON.stringify({novel_id:currentNovel.id,rating:reviewStars,comment:t})});toast("Ulasan terkirim");reviewStars=0;await fetchNovels();openDetail(currentNovel.id)}catch(e){restoreBtn(btn,old);toast("Gagal mengirim ulasan: "+e.message)}finally{submitReview._busy=false}}
/* ===== Novel mirip ===== */
async function renderSimilar(novelId){let box=document.getElementById("similarBox");if(!box)return;try{let list=await apiRequest("/api/novels/"+encodeURIComponent(novelId)+"/similar");if(!list||!list.length){box.innerHTML="";return}box.innerHTML='<h3>Novel Mirip</h3><div class="grid">'+list.map(mapNovel).map(cardHTML).join("")+'</div>'}catch(e){box.innerHTML=""}}
/* ===== Follow penulis ===== */
function updateFollowBtn(n){let b=document.getElementById("followBtn");if(!b||!n)return;if(!n.author_id||n.author_id===currentAuthorId){b.style.display="none";return}b.style.display="";b.disabled=false;let f=followedAuthors.includes(n.author_id);b.textContent=f?"✓ Mengikuti":"Ikuti Penulis";b.classList.toggle("btn-pink",f);b.classList.toggle("btn-ghost",!f)}
async function toggleFollow(){let n=currentNovel;if(!n||!n.author_id)return;if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk mengikuti penulis.");return}if(n.author_id===currentAuthorId){toast("Ini novelmu sendiri.");return}if(toggleFollow._busy)return;toggleFollow._busy=true;let btn=document.getElementById("followBtn");let old=setBtnBusy(btn,'…');try{let r=await apiRequest("/api/follows/toggle",{method:"POST",body:JSON.stringify({author_id:n.author_id})});followedAuthors=r.followed?[...followedAuthors,n.author_id]:followedAuthors.filter(x=>x!==n.author_id);updateFollowBtn(n);toast(r.followed?"Kamu mengikuti "+n.author:"Berhenti mengikuti "+n.author);if(authorPageData&&authorPageData.id===n.author_id){authorPageData.follower_count=r.follower_count;renderAuthorPage()}}catch(e){restoreBtn(btn,old);toast("Gagal: "+e.message)}finally{toggleFollow._busy=false}}
/* ===== Konfirmasi konten dewasa (18+) ===== */
function showMatureGate(n){let m=document.getElementById("matureModal");if(!m){toast("Novel ini mengandung konten dewasa (18+).");return}document.getElementById("matureTitle").textContent=n.title;m.dataset.novelId=n.id;openModal("matureModal")}
function confirmMature(){let m=document.getElementById("matureModal");let id=m?m.dataset.novelId:"";if(!id)return;matureOk[id]=true;try{localStorage.setItem("nara_mature_ok",JSON.stringify(matureOk))}catch(e){}closeModal("matureModal");openDetail(id)}
function cancelMature(){closeModal("matureModal")}
function allNovels(){return novels}function toast(m){let t=document.getElementById('toast');let ic=document.getElementById('toastIcon');if(ic)ic.innerHTML=m.indexOf('Gagal')===0?IC.warn:IC.checkCircle;document.getElementById('toastText').textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),4000)}
function go(p){if(publishNovel._busy){toast("Masih menerbitkan — tunggu sampai selesai.");return}document.querySelectorAll('main > section').forEach(s=>s.classList.add('hidden'));document.getElementById('page-'+p).classList.remove('hidden');document.querySelectorAll('#mainNav button').forEach(b=>b.classList.toggle('active',b.dataset.page===p));window.scrollTo({top:0,behavior:'smooth'});renderAll();if(p==='akun'&&currentAuthorId)loadMyContracts();if(p==='koin')loadCoinPage();if(p==='misi')loadMissions();if(p==='undang')loadReferral();if(p==='royalti'){if(currentAuthorId)loadMyContracts();loadEarnings();}if(p==='karya')renderMyNovels();if(p==='tulis'){updateTulisGate();let fp=document.getElementById('fPenulis');if(fp&&currentUser&&!fp.value)fp.value=currentUser}if(p==='perpustakaan')showLib('bookmark',document.querySelector('#page-perpustakaan .chip'));if(p==='chat'){document.body.classList.add('chat-open');startChat()}else{document.body.classList.remove('chat-open');stopChat()}if(!_fromRoute)pushRoute('/'+p)}
/* ===== Routing: tiap halaman punya URL sendiri + tombol kembali HP ===== */
const ROUTE_PAGES=['beranda','jelajahi','peringkat','event','tulis','perpustakaan','akun','faq','laporkan','penulis','koin','misi','undang','royalti','riwayat','bookmark','lanjutkan','karya','chat'];
let _fromRoute=false;
function routePath(){let p=window.location.pathname.replace(/\/+$/,'');return p==='' ? '/' : p;}
function curDepth(){return (window.history.state&&window.history.state.depth)||0;}
/* ===== Halaman terakhir: tetap di halaman yang sama setelah refresh/reload =====
   Tiap pindah halaman, route terakhir disimpan ke localStorage (fallback:
   sessionStorage). Saat load awal, bila URL-nya '/' atau '/beranda' — mis.
   dibuka dari ikon PWA yang start_url-nya /beranda — halaman terakhir yang
   tersimpan dipulihkan, bukan dipaksa ke Beranda. Route dari URL selalu
   menang bila URL-nya memang halaman yang valid. */
function saveLastRoute(path){try{localStorage.setItem('nara_last_route',path);sessionStorage.setItem('nara_route',path);}catch(e){}}
function readLastRoute(){try{return localStorage.getItem('nara_last_route')||sessionStorage.getItem('nara_route')||null;}catch(e){return null}}
function isRestorableRoute(p){if(!p||typeof p!=='string')return false;let segs=p.split('/').filter(Boolean);if(!segs.length)return false;if(ROUTE_PAGES.indexOf(segs[0])>=0)return true;if((segs[0]==='novel'||segs[0]==='penulis'||segs[0]==='baca')&&segs[1])return true;return false;}
function pushRoute(path){if(path===routePath())return;window.history.pushState({route:path,depth:curDepth()+1},'',path);saveLastRoute(path);}
function replaceRoute(path){window.history.replaceState({route:path,depth:curDepth()},'',path);saveLastRoute(path);}
function closeRouteModal(id){
  if(id==='detailModal'&&document.getElementById('loginModal').classList.contains('open')){closeModal('detailModal');replaceRoute('/beranda');return;}
  if(id==='readerModal'){
    // Tutup HARUS langsung keluar ke detail novel — jangan mundur
    // lewat riwayat bab (dulu: history.back() ke bab sebelumnya).
    stopReadingHeartbeat();
    closeModal('readerModal');
    document.body.style.overflow='';
    if(currentNovel){replaceRoute('/novel/'+currentNovel.id);renderRoute('/novel/'+currentNovel.id);}
    else{replaceRoute('/beranda');renderRoute('/beranda');}
    return;
  }
  closeModal(id);
  document.body.style.overflow='';
  if(curDepth()>0){window.history.back();return;}
  if(id==='detailModal'){replaceRoute('/beranda');renderRoute('/beranda');}
}
/* Tombol Beranda di reader (untuk pengguna PC — tidak ada tombol
   kembali bawaan perangkat): tutup reader lalu langsung ke Beranda,
   tanpa lewat detail novel. Cerminan cabang reader di closeRouteModal. */
function goReaderHome(){stopReadingHeartbeat();closeModal('readerModal');document.body.style.overflow='';replaceRoute('/beranda');renderRoute('/beranda');}
function renderRoute(path){
  _fromRoute=true;
  let cn=document.querySelector('link[rel="canonical"]');if(cn)cn.href='https://novel.sbmedia.my.id'+(path==='/'?'/beranda':path);
  try{
    document.querySelectorAll('.modal.open').forEach(m=>{if(m.id!=='writerModal'&&m.id!=='loginModal')m.classList.remove('open');});
    document.body.style.overflow='';
    let parts=path.split('/').filter(Boolean);
    if(parts.length===0){go('beranda');return;}
    if(parts[0]==='novel'&&parts[1]){go('beranda');openDetail(parts[1]);return;}
    if(parts[0]==='penulis'&&parts[1]){go('penulis');openAuthor(parts[1]);return;}
    if(parts[0]==='baca'&&parts[1]){
      go('beranda');
      let n=allNovels().find(x=>x.id===parts[1])||(searchResults||[]).find(x=>x.id===parts[1]);
      if(n){currentNovel=n;openReader(parts[2]?parseInt(parts[2],10)||0:0);}
      else{apiRequest('/api/novels/'+encodeURIComponent(parts[1])).then(j=>{if(j&&j.id){let one=mapNovel(j);if(!allNovels().some(x=>x.id===one.id))novels.push(one);currentNovel=one;openReader(parts[2]?parseInt(parts[2],10)||0:0);}else toast('Novel tidak ditemukan.');}).catch(()=>toast('Novel tidak ditemukan.'));}
      return;
    }
    if(ROUTE_PAGES.indexOf(parts[0])>=0){go(parts[0]);return;}
    go('beranda');
  }finally{_fromRoute=false;}
}
function routeInitial(){
  /* Sabuk pengaman OAuth: bila query membawa code/error (callback Google
     sedang menunggu), JANGAN replaceRoute apa pun — query dibersihkan oleh
     cleanUrl() di handleGoogleCallback, dan halaman terakhir dipulihkan lagi
     dari sana. Tanpa ini, restore '/akun' menghapus ?code=... sebelum
     callback sempat membacanya (regresi dari fitur tetap-di-halaman-terakhir). */
  let oauthPending=false;
  try{let _q=new URLSearchParams(location.search);oauthPending=_q.has('code')||_q.has('error');}catch(e){}
  /* Kelas oauth-pending di <html> (dipasang skrip inline di <head>) juga
     menandakan callback OAuth: handleGoogleCallback memanggil cleanUrl()
     secara SINKRON di jalur kembali-dini (error / state tak cocok) SEBELUM
     routeInitial sempat membaca query — tanpa cek kelas ini, cabang di
     bawah dilewati dan overlay tidak pernah dihapus (halaman tertahan di
     balik "Memuat…" sampai timeout 10 detik). */
  try{if(document.documentElement.classList.contains('oauth-pending'))oauthPending=true;}catch(e){}
  let saved=null;
  try{saved=sessionStorage.getItem('nara_route');sessionStorage.removeItem('nara_route');}catch(e){}
  if(saved&&!oauthPending){replaceRoute(saved);}
  let p=routePath();
  /* Saat callback OAuth menunggu: langsung render halaman terakhir yang
     tersimpan (mis. /akun) TANPA mengubah URL — query ?code= harus tetap
     utuh, dan user tidak boleh mampir ke Beranda dulu selama menunggu
     penukaran code (butuh detik). renderRoute di sini tidak menyentuh
     history (go() dipanggil dengan _fromRoute=true), jadi query aman.
     Callback sudah menangkap query secara sinkron sebelum routeInitial
     dipanggil, jadi ini ganda-pengaman. */
  if(oauthPending){
    let last=readLastRoute();
    let target=(last&&last!=='/beranda'&&isRestorableRoute(last))?last:'/beranda';
    let tsegs=target.split('/').filter(Boolean);
    /* Kilas Beranda: overlay inline di <head> menyembunyikan konten statis
       sampai halaman tujuan ter-render — hapus kelasnya DI SINI, dalam tugas
       sinkron yang sama SETELAH renderRoute, supaya tidak ada paint di
       antaranya yang menampilkan Beranda. Jangan dihapus di
       handleGoogleCallback (jalan SEBELUM routeInitial). */
    let _reveal=function(){try{document.documentElement.classList.remove('oauth-pending');}catch(e){}};
    /* Bila query sudah dibersihkan lebih dulu oleh cleanUrl() (jalur
       kembali-dini), aman mengganti URL ke target — tidak ada query yang
       harus dilindungi lagi. Bila query masih ada, JANGAN sentuh history. */
    let _queryGone=true;
    try{let _q2=new URLSearchParams(location.search);_queryGone=!_q2.has('code')&&!_q2.has('error');}catch(e){}
    if(_queryGone){replaceRoute(target);}
    if((tsegs[0]==='novel'||tsegs[0]==='baca')&&!novelsLoaded){
      fetchNovels().then(()=>{saveLastRoute(target);renderRoute(target);_reveal();});
    }else{
      renderRoute(target);_reveal();
    }
    return;
  }
  /* Load di '/' atau '/beranda' (mis. dari ikon PWA): pulihkan halaman terakhir. */
  if((p==='/'||p==='/beranda')&&!oauthPending){
    let last=readLastRoute();
    if(last&&last!=='/beranda'&&isRestorableRoute(last)){replaceRoute(last);p=last;}
    else if(p==='/'){replaceRoute('/beranda');renderRoute('/beranda');return;}
  }
  let segs=p.split('/').filter(Boolean);
  /* Tautan dalam (/novel/:id, /baca/:id/:n) dirender LANGSUNG tanpa
     menunggu daftar 30 novel selesai dimuat: openDetail dan cabang
     /baca di renderRoute sudah mengambil novel itu dari server bila
     tidak ada di daftar. Menunggu fetchNovels dulu membuat halaman
     sempat tampil sebagai Beranda (kosong) selama beberapa detik —
     di koneksi lambat pengguna menyangka refresh mengembalikan ke
     Beranda. Daftar 30 novel tetap dimuat di latar oleh rantai init. */
  /* Saat callback OAuth menunggu, jangan timpa halaman terakhir yang
     tersimpan dengan '/' — halaman terakhir dipulihkan lagi setelah callback. */
  if(!oauthPending||p!=='/')saveLastRoute(p);
  renderRoute(p);
}
window.addEventListener('popstate',function(){renderRoute(routePath());});

document.querySelectorAll('#mainNav button').forEach(b=>b.onclick=()=>go(b.dataset.page));
function openModal(id){document.getElementById(id).classList.add('open')}function closeModal(id){document.getElementById(id).classList.remove('open');if(!document.querySelector('.modal.open'))document.body.style.overflow=''}
function toggleTheme(){document.body.classList.toggle('dark');localStorage.setItem('nara_theme',document.body.classList.contains('dark')?'dark':'light');updateThemeIcon();applyReaderSettings()}if(localStorage.getItem('nara_theme')==='dark')document.body.classList.add('dark');updateThemeIcon();
function doSearch(){let g=document.getElementById('globalSearch');let f=document.getElementById('filterSearch');if(f)f.value=g?g.value:'';go('jelajahi');renderAll();triggerExploreSearch();if(f)f.focus();}
/* Pencarian server di halaman Jelajahi: cari judul/penulis ke
   SEMUA novel di server (bukan cuma 30 yang sudah dimuat).
   Kosong -> kembali ke daftar biasa. Gagal -> jatuh kembali
   ke saringan lokal supaya halaman tetap jalan. */
function onExploreSearchInput(){clearTimeout(searchTimer);searchTimer=setTimeout(triggerExploreSearch,300)}
async function triggerExploreSearch(){let f=document.getElementById('filterSearch');let q=(f?f.value:'').trim();if(q===searchQuery&&searchResults!==null){renderAll();return}searchQuery=q;if(!q){searchResults=null;searchHasMore=false;searchTotal=0;searchOffset=0;renderAll();return}let box=document.getElementById('gridExplore');if(box)box.innerHTML='<p style="color:var(--muted)">Mencari &ldquo;'+escHtml(q)+'&rdquo;&hellip;</p>';try{let j=await apiRequest('/api/novels?search='+encodeURIComponent(q)+'&limit='+novelsLimit+'&offset=0');if(q!==searchQuery)return;let n=normalizeNovelList(j);searchResults=(n.list||[]).map(mapNovel);searchTotal=n.total||searchResults.length;searchHasMore=!!n.has_more;searchOffset=0;}catch(e){if(q!==searchQuery)return;searchResults=null;toast('Pencarian server gagal, menampilkan hasil dari novel yang sudah dimuat.')}renderAll()}
document.getElementById('globalSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doSearch()}});
function titleCaseGenre(g){return String(g||'').split(/\s+/).map(w=>w?w.charAt(0).toUpperCase()+w.slice(1).toLowerCase():w).join(' ')}
function getAllGenres(){let m=new Map();allNovels().forEach(n=>(n.genres||[]).forEach(g=>{let k=String(g).toLowerCase().trim();if(k&&!m.has(k))m.set(k,titleCaseGenre(g))}));return [...m.values()].sort((a,b)=>a.localeCompare(b,'id'))}
function renderGenreChips(){let genres=getAllGenres();let h='<button class="chip '+(currentGenreFilter===''?'on':'')+'" onclick="setGenre(\'\')">Semua Genre</button>'+genres.map(g=>'<button class="chip '+(currentGenreFilter===g?'on':'')+'" onclick="setGenre(\''+escHtml(escJsStr(g))+'\')">'+escHtml(g)+'</button>').join('');document.getElementById('genreChipsHome').innerHTML=h;document.getElementById('genreChipsAll').innerHTML=h;let sug=['Fantasi','Romance','Horor','Sci-Fi','Petualangan','Slice of Life','Thriller','Misteri','Komedi','Sejarah','Romansa Kantor','Horor Psikologis','Fantasi Gelap'];document.getElementById('genreSuggest').innerHTML=sug.map(g=>'<button type="button" class="chip" onclick="addGenreSuggest(\''+g+'\')">'+g+' +</button>').join('')}
function setGenre(g){currentGenreFilter=g;renderAll()}function addGenreSuggest(g){let inp=document.getElementById('fGenre');let v=inp.value.split(',').map(s=>s.trim()).filter(Boolean);if(!v.includes(g))v.push(g);inp.value=v.join(', ');updateGenrePreview()}
function updateGenrePreview(){let v=document.getElementById('fGenre').value.split(',').map(s=>s.trim()).filter(Boolean);document.getElementById('genrePreview').innerHTML=v.map(x=>'<span class="tag">'+escHtml(x)+'</span>').join(' ')||'<span style="color:var(--muted);font-size:13px">Preview genre...</span>'}
document.getElementById('fGenre')?.addEventListener('input',updateGenrePreview);
function authorLink(n){if(n.author_username)return '<a class="author-link" href="/penulis/'+escHtml(n.author_username)+'" onclick="event.stopPropagation();openAuthor(\''+escHtml(n.author_username)+'\');return false;">'+escHtml(n.author)+'</a>';return escHtml(n.author)}
function cardHTML(n){let g=(n.genres||[]).slice(0,2).map(x=>'<span class="tag">'+escHtml(x)+"</span>").join("")+((n.genres||[]).length>2?'<span class="tag">+'+((n.genres||[]).length-2)+"</span>":"");let extra="";if(n.pub_status==="draft")extra='<span class="status" style="bottom:34px;background:#6b7280">Draf</span>';else if(n.publish_at&&new Date(n.publish_at).getTime()>Date.now())extra='<span class="status" style="bottom:34px;background:#d97706">Terjadwal '+escHtml(n.publish_at.slice(0,10))+'</span>';else if(n.is_mature)extra='<span class="status" style="bottom:34px;background:#7c3aed">18+</span>';return '<div class="card" onclick="openDetail(\''+n.id+'\')"><div class="cover">'+coverHTML(n,"card")+'<span class="status '+(n.status==="Tamat"?"tamat":"")+'">'+escHtml(n.status)+'</span>'+extra+'</div><div class="card-body"><h3>'+escHtml(n.title)+'</h3>'+(n.is_premium===true?'<span class="tag premium-badge">🪙 Premium</span>':"")+'<div class="author">oleh '+authorLink(n)+'</div><div class="tags">'+g+'</div><div class="meta"><span>'+(n.rating?IC.star+' '+n.rating+' • ':'')+IC.eye+" "+(n.views>=1000?(n.views/1000).toFixed(1)+"rb":n.views)+"</span><span>"+n.chapters+" Bab</span></div></div></div>"}
/* ===== Ticker info beranda =====
   Isi yang JUJUR saja:
   (a) info program royalti — program ini AKAN DATANG, belum ada satu pun
       penerima/kontrak/pembayaran. Jangan pernah menampilkan nama penerima
       royalti atau jumlah hadiah di sini.
   (b) penulis terpopuler dari DATA NYATA (agregasi views per penulis dari
       API /api/novels yang sudah dimuat; tanpa endpoint baru). Peringkat
       memakai total dibaca — sama seperti "Trending Minggu Ini".
   Bila API gagal / belum termuat, hanya bagian (a) yang tampil. */
/* ===== Ticker beranda =====
   Isi ticker HARUS jujur: info program royalti (akan datang, belum ada
   penerima), pengumuman dari data event live, jumlah novel dari data
   live, dan penulis terpopuler dari data baca nyata. Syarat pengajuan
   kontrak royalti (dari pemilik, aturan PER NOVEL): minimal SATU novel
   sudah dibaca 1.000+ kali; tiap novel dinilai sendiri; novel di bawah
   1.000 pembaca tetap gratis, belum bisa dikunci koin. Syarat pengajuan,
   bukan jaminan diterima. JANGAN
   menambahkan nama penerima royalti/hadiah, jumlah hadiah, atau
   tanggal karangan. */
let _tickerHTML='';
let _tickerEvents=null; /* null = belum dimuat, [] = tidak ada event live */
let _tickerEventsLoading=false;
function loadTickerEvents(){
  if(_tickerEvents!==null||_tickerEventsLoading)return;
  _tickerEventsLoading=true;
  fetch(API_BASE+"/events").then(r=>{if(!r.ok)throw new Error('events '+r.status);return r.json()}).then(list=>{_tickerEvents=Array.isArray(list)?list:[];renderTicker()}).catch(()=>{_tickerEvents=[];renderTicker()}).finally(()=>{_tickerEventsLoading=false});
}
/* Aturan isi ticker: hanya info jujur — pengumuman dari data event live,
   rencana sistem royalti (akan datang), jumlah novel dari data live, dan
   penulis terpopuler dari data baca nyata. DILARANG: nama penerima,
   jumlah hadiah karangan, tanggal karangan, klaim siapa pun sudah
   menang/dikontrak/dibayar. Semua variasi kalimat ditampilkan bergiliran
   di track supaya pembaca tidak bosan melihat kalimat yang itu-itu saja. */
function renderTicker(){
  let track=document.getElementById('tickerTrack');if(!track)return;
  loadTickerEvents();
  /* --- (a) Pengumuman event baru: dari data live bila ada, kalau tidak kalimat generik --- */
  let evs=(_tickerEvents&&_tickerEvents.length)?_tickerEvents.filter(e=>e.is_active!==false):[];
  let ev=evs[0]||null, ev2=evs[1]||null;
  /* Periode diambil dari teks body event live (mis. "Periode 1-31 Desember") — bukan karangan. */
  function evPeriode(e){if(!e||!e.body)return '';let m=String(e.body).match(/Periode\s*:?\s*[^.\n]{1,60}/i);return m?m[0].replace(/\s+$/,''):''}
  let info=[];
  if(ev&&ev.title){
    let per=evPeriode(ev);
    info.push('Event baru dibuka: '+ev.title+' — cek halaman Event untuk cara ikutnya.');
    info.push('Ikut '+ev.title+' yuk! Terbitkan novelmu dan raih hadiahnya. Syarat lengkap di halaman Event.');
    info.push(ev.title+' sedang berjalan'+(per?' — '+per:'')+'. Jangan sampai ketinggalan, terbitkan novelmu sekarang.');
    if(ev2&&ev2.title)info.push('Ada juga '+ev2.title+' — semua event bisa kamu ikuti dari halaman Event.');
  } else {
    info.push('Event menulis baru segera dibuka — pantau terus halaman Event.');
    info.push('Event baru lagi disiapkan. Sambil menunggu, terbitkan novelmu dulu!');
    info.push('Ada event baru sebentar lagi — siapkan ceritamu dari sekarang.');
  }
  /* --- (b) Pengumuman pergantian event lama jadi sistem royalti --- */
  info.push('Kabar baik! Event berhadiah akan berubah menjadi sistem royalti — penulis terpilih dikontrak SB_Media dan dibayar dari pembaca.');
  info.push('Mulai nanti bukan cuma hadiah sekali menang: penulis terpilih dapat kontrak royalti dan penghasilan berkelanjutan.');
  info.push('Event lama segera berganti jadi pembagian royalti — tulis yang serius, kontrak hanya untuk penulis terpilih.');
  info.push('Royalti untuk penulis terpilih. Tidak semua novel dikunci koin — yang bagus tetap bisa dibaca gratis.');
  /* --- (b2) Syarat pengajuan kontrak royalti (dari pemilik, koreksi
         2026-12-01 — MENGGANTIKAN "beberapa novel" yang salah): aturan
         PER NOVEL — minimal SATU novel sudah dibaca 1.000+ kali; tiap
         novel dinilai sendiri (10 novel = 10.000 pembaca bila semuanya
         mau masuk sistem koin); novel di bawah 1.000 pembaca TETAP
         gratis, belum bisa dikunci koin. Ini syarat PENGAJUAN, bukan
         jaminan diterima — kontrak tetap hanya untuk penulis terpilih.
         Angka 1.000 adalah syarat dari pemilik, bukan dari data live. --- */
  info.push('Satu novelmu dibaca 1.000+ kali? Novel itu bisa masuk sistem koin dan kamu bisa ajukan kontrak royalti.');
  info.push('Tiap novel dinilai sendiri: tembus 1.000 pembaca, novel itu naik ke sistem koin. Punya 10 novel? Kejar 10.000 pembaca.');
  info.push('Novel di bawah 1.000 pembaca tetap gratis — belum bisa dikunci koin. Kejar dulu seribunya.');
  info.push('Syarat ajukan kontrak royalti: minimal satu novelmu sudah dibaca 1.000+ kali. Pengajuan bukan jaminan, kontrak hanya untuk penulis terpilih.');
  /* --- (b3) Contoh konkret pemilik (2026-12-01): 10 novel, 3 sudah
         capai target → 3 itu bisa diajukan kontrak, 7 sisanya tetap
         FREE sampai capai target. Bahkan penulis yang SUDAH dikontrak
         pun tidak semua novelnya pakai koin — novel yang belum capai
         target tetap gratis (sistem seperti Fizzo). --- */
  info.push('Contoh gampangnya: punya 10 novel dan 3 sudah tembus 1.000 pembaca? 3 novel itu bisa diajukan kontrak — 7 sisanya tetap gratis sampai tembus target.');
  info.push('Sudah dikontrak pun tidak semua novel pakai koin: novel yang belum 1.000 pembaca tetap gratis sampai tembus target.');
  /* --- (c) Info program royalti --- */
  info.push('Tidak semua novel dikunci koin — penulis terpilih berkesempatan dikontrak SB_Media.');
  info.push('Tulis rutin dan raih pembaca — penulis terpopuler tampil di ticker ini.');
  info.push('Royalti bukan untuk semua orang — hanya penulis terpilih yang dikontrak. Buktikan lewat tulisanmu.');
  /* --- (c) Pemenang event diumumkan di sini (janji, bukan klaim) --- */
  info.push('Pemenang event akan diumumkan di sini — pantau terus ticker ini.');
  /* --- (c) Gratis tanpa koin (angka dari data live) --- */
  let total=novelsTotal||(novelsLoaded?allNovels().length:0);
  if(total>0){
    let n=total.toLocaleString('id-ID');
    info.push('Baca gratis — '+n+' novel, tidak semua berbayar.');
    info.push('Baca sepuasnya: '+n+' novel menantimu, tidak semua berbayar.');
  } else {
    info.push('Ratusan novel bisa dibaca gratis.');
    info.push('Baca sepuasnya — tidak semua novel berbayar.');
  }
  info.push('Banyak novel gratis dibaca, tanpa koin.');
  /* --- (c) Ajakan menulis --- */
  info.push('Punya cerita? Terbitkan novel pertamamu gratis.');
  info.push('Ceritamu layak dibaca orang — terbitkan gratis di Nara Novel.');
  info.push('Jangan simpan ceritamu sendiri — tulis dan terbitkan sekarang, gratis.');
  let items=info.map(t=>'<span class="ticker-item"><b>•</b> '+escHtml(t)+'</span>');
  if(novelsLoaded&&allNovels().length){
    let by={};
    allNovels().forEach(n=>{let k=n.author_id||('n:'+n.author);if(!by[k])by[k]={name:n.author,username:n.author_username||null,views:0};by[k].views+=(+n.views||0)});
    let top=Object.values(by).sort((a,b)=>b.views-a.views).slice(0,5);
    if(top.length){
      let list=top.map((a,i)=>{
        let nm=a.username?'<a href="/penulis/'+escHtml(a.username)+'" onclick="event.stopPropagation();openAuthor(\''+escJsStr(a.username)+'\');return false;">'+escHtml(a.name)+'</a>':escHtml(a.name);
        return (i+1)+'. '+nm+' ('+a.views.toLocaleString('id-ID')+' dibaca)';
      }).join(' &nbsp;•&nbsp; ');
      items.push('<span class="ticker-item"><b>★ Penulis Terpopuler Minggu Ini:</b> '+list+'</span>');
    }
  }
  let group='<span class="ticker-group">'+items.join('<span class="ticker-sep">•</span>')+'</span>';
  let html=group+'<span class="ticker-group" aria-hidden="true">'+items.join('<span class="ticker-sep">•</span>')+'</span>';
  if(html===_tickerHTML)return; /* jangan restart animasi bila isi tidak berubah */
  _tickerHTML=html;track.innerHTML=html;
  /* Kecepatan ticker proporsional lebar konten: ~40 px/detik, minimal 120 detik per putaran — supaya sempat dibaca di HP (tanpa hover). */
  var _tg=track.querySelector('.ticker-group');
  if(_tg){var _w=_tg.getBoundingClientRect().width;if(_w>0){track.style.animationDuration=Math.max(_w/40,120)+'s';}}
}

let _footStatsDone=false;
async function renderFooterStats(){
  if(_footStatsDone)return;_footStatsDone=true;
  let el=document.getElementById('footStats');if(!el)return;
  try{
    let authors=new Set(),total=0,off=0;
    for(let p=0;p<5;p++){
      let j=await apiRequest('/api/novels?limit=100&offset='+off);
      let n=normalizeNovelList(j);let list=(n.list||[]).map(mapNovel);
      total=n.total||total;list.forEach(x=>{let k=x.author_username||x.author;if(k)authors.add(k)});
      off+=list.length;if(!n.has_more||!list.length)break;
    }
    el.textContent=total.toLocaleString('id-ID')+' novel • '+authors.size.toLocaleString('id-ID')+' penulis';
  }catch(e){el.style.display='none';}
}
function renderAll(){renderFooterStats();renderGenreChips();renderTicker();if(!novelsLoaded){if(novelsLoadError)showNovelsError();else showNovelSkeletons();updateLoginUI();renderRoyaltyProgress();if(currentUser){renderAccStats();renderMyNovels();renderDashboard()}return;}let q=(document.getElementById('filterSearch')?.value||'').toLowerCase();let fg=(document.getElementById('freeGenreSearch')?.value||'').toLowerCase();let st=document.getElementById('filterStatus')?.value||'';let sort=document.getElementById('filterSort')?.value||'populer';let list=[...allNovels()];let gf=currentGenreFilter.toLowerCase();let matchGenre=n=>(n.genres||[]).some(g=>String(g).toLowerCase()===gf);let trending=list.filter(n=>!gf||matchGenre(n)).sort((a,b)=>b.views-a.views);let _trCards=trending.slice(0,12).map(cardHTML);if(_trCards.length>6)_trCards.splice(6,0,adUnit('home'));document.getElementById('gridTrending').innerHTML=_trCards.join('');document.getElementById('gridNew').innerHTML=list.slice(0,6).map(cardHTML).join('');let exBase=searchResults!==null?searchResults:list;let ex=exBase.filter(n=>{let mq=!q||(n.title||'').toLowerCase().includes(q)||(n.author||'').toLowerCase().includes(q)||(n.genres||[]).join(' ').toLowerCase().includes(q);let mg=!gf||matchGenre(n);let mf=!fg||(n.genres||[]).join(' ').toLowerCase().includes(fg);let ms=!st||n.status===st;return mq&&mg&&mf&&ms});/* sort 'baru' = urutan API (terbaru dulu), jangan di-reverse */if(sort==='rating')ex.sort((a,b)=>b.rating-a.rating);if(sort==='populer')ex.sort((a,b)=>b.views-a.views);document.getElementById('gridExplore').innerHTML=ex.map(cardHTML).join('');document.getElementById('emptyExplore').classList.toggle('hidden',ex.length>0);renderLoadMore(q||fg||gf||st);let ranked=[...list].sort((a,b)=>b.views-a.views);document.getElementById('rankAll').innerHTML=ranked.map((n,i)=>'<div class="rank-item" onclick="openDetail(\''+n.id+'\')"><div class="rank-num">'+(i+1)+'</div>'+coverHTML(n,"rank")+'<div style="flex:1"><b>'+escHtml(n.title)+'</b><div style="font-size:12px;color:var(--muted)">'+escHtml(n.author)+' • '+escHtml((n.genres||[]).join(', '))+'</div><div style="font-size:12px">'+(n.rating?IC.star+' '+n.rating+' • ':'')+IC.eye+' '+n.views+'</div></div></div>').join('');document.getElementById('rankHome').innerHTML=ranked.slice(0,6).map((n,i)=>'<div class="rank-item" onclick="openDetail(\''+n.id+'\')"><div class="rank-num">'+(i+1)+'</div>'+coverHTML(n,"rank")+'<div style="flex:1"><b>'+escHtml(n.title)+'</b><div style="font-size:12px;color:var(--muted)">'+escHtml(n.author)+'</div><div style="font-size:12px">'+(n.rating?IC.star+' '+n.rating+' • ':'')+n.views+' views</div></div></div>').join('');updateLoginUI();renderRoyaltyProgress();if(currentUser){renderAccStats();renderMyNovels();renderDashboard();renderNotifList()}let now=new Date();let y=now.getFullYear();let qs=[new Date(y,2,31),new Date(y,5,30),new Date(y,8,30),new Date(y,11,31)];let nxt=qs.find(d=>d>now)||new Date(y+1,2,31);let cd=document.getElementById('countdown');if(cd)cd.textContent=Math.ceil((nxt-now)/86400000)+' hari'}
function renderLoadMore(filterActive){let html="";if(searchResults!==null){if(searchHasMore){html='<div style="text-align:center;margin:18px 0"><button class="btn btn-ghost" onclick="loadMoreNovels(this)">Muat lagi</button><p style="font-size:12px;color:var(--muted);margin:8px 0 0">Menampilkan '+searchResults.length+' dari '+searchTotal+' hasil untuk &ldquo;'+escHtml(searchQuery)+'&rdquo;</p></div>'}else{html='<p style="text-align:center;font-size:12px;color:var(--muted);margin:18px 0">Menampilkan '+searchResults.length+' dari '+searchTotal+' hasil untuk &ldquo;'+escHtml(searchQuery)+'&rdquo;.</p>'}}else if(novelsHasMore){html='<div style="text-align:center;margin:18px 0"><button class="btn btn-ghost" onclick="loadMoreNovels(this)">Muat lagi</button><p style="font-size:12px;color:var(--muted);margin:8px 0 0">Menampilkan '+novels.length+' dari '+novelsTotal+' novel'+(filterActive?' — filter genre hanya mencari di novel yang sudah dimuat':'')+'</p></div>'}else if(novelsTotal>0){html='<p style="text-align:center;font-size:12px;color:var(--muted);margin:18px 0">Menampilkan semua '+novelsTotal+' novel.</p>'}['loadMoreTrending','loadMoreExplore'].forEach(id=>{let el=document.getElementById(id);if(el)el.innerHTML=html})}
function getProgress(id){try{let p=JSON.parse(localStorage.getItem("nara_progress")||"{}");let v=p?p[id]:null;if(typeof v==="number")return v;if(v&&typeof v.ci==="number")return v.ci;return null}catch(e){return null}}
function getProgressChapterId(id){try{let p=JSON.parse(localStorage.getItem("nara_progress")||"{}");let v=p?p[id]:null;if(v&&typeof v==="object")return v.cid||null;return null}catch(e){return null}}
function progressIndexFor(novel){let cid=getProgressChapterId(novel.id);if(cid&&(novel.parts||[]).length){let i=novel.parts.findIndex(p=>p.id===cid);if(i>=0)return i}return getProgress(novel.id)}
function saveProgress(id,ci,chapterId){try{let p=JSON.parse(localStorage.getItem("nara_progress")||"{}");p[id]={ci:ci,cid:chapterId||null};localStorage.setItem("nara_progress",JSON.stringify(p))}catch(e){}if(currentAuthorId){apiRequest("/api/progress",{method:"POST",keepalive:true,body:JSON.stringify({novel_id:id,chapter_id:chapterId||null,chapter_index:ci})}).catch(()=>{})}}
async function openDetail(id){let n=allNovels().find(x=>x.id===id)||(searchResults||[]).find(x=>x.id===id);if(!n){try{let j=await apiRequest('/api/novels/'+encodeURIComponent(id));if(j&&j.id){n=mapNovel(j);if(!allNovels().some(x=>x.id===n.id))novels.push(n);}}catch(e){}}if(!n)return;currentNovel=n;if(n.is_mature&&!matureOk[n.id]){showMatureGate(n);return}if(!_fromRoute)pushRoute('/novel/'+n.id);history.unshift({id:n.id,title:n.title,at:new Date().toLocaleString("id-ID")});history=history.slice(0,20);localStorage.setItem("nara_history",JSON.stringify(history));if(!n.parts){try{await fetchPartsMeta(n)}catch(e){try{await fetchParts(n)}catch(e2){}}}if(n.is_premium===true)await loadChapterLocks(n);let bm=bookmarks.includes(n.id);let lk=likes.includes(n.id);let parts=(n.parts&&n.parts.length?n.parts:[{title:"Prolog / Bab 1",text:n.content}]);let lr=progressIndexFor(n);let hasProg=lr!==null&&lr>=0&&lr<parts.length;let lastTitle=hasProg?parts[lr].title:"";document.getElementById("detailContent").innerHTML='<div style="display:flex;gap:16px;flex-wrap:wrap">'+coverHTML(n,"detail")+'<div style="flex:1;min-width:220px"><h2 style="margin:0">'+escHtml(n.title)+'</h2>'+(n.is_premium===true?'<span class="tag premium-badge">🪙 Premium</span>':"")+(n.is_mature?'<span class="tag">Konten dewasa (18+)</span>':"")+(n.pub_status==="draft"?'<span class="tag">Draf — hanya kamu yang bisa melihat</span>':"")+'<p style="color:var(--muted)">oleh <b>'+authorLink(n)+"</b> • "+escHtml(n.status)+'</p><div class="tags">'+(n.genres||[]).map(g=>'<span class="tag">'+escHtml(g)+"</span>").join("")+"</div><p>"+(n.rating?IC.star+" "+n.rating+" • ":"")+IC.eye+" "+n.views+" • "+n.chapters+' Bab • SB_Media</p><p style="line-height:1.6">'+escHtml(n.synopsis)+'</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-p" onclick="openReader('+(hasProg?lr:0)+')">'+IC.bookOpen+' '+(hasProg?'Lanjutkan: '+escHtml(lastTitle):'Mulai Baca')+'</button><button class="btn '+(bm?"btn-pink":"btn-ghost")+'" onclick="toggleBookmark(\''+n.id+',this\').then(()=>openDetail(\''+n.id+'\'))">'+(bm?IC.star+" Tersimpan":IC.heart+" Bookmark")+'</button><button class="btn '+(lk?"btn-pink":"btn-ghost")+'" onclick="toggleLike(\''+n.id+',this\').then(()=>openDetail(\''+n.id+'\'))">'+IC.heartFill+' Suka</button><button class="btn btn-ghost" id="followBtn" onclick="toggleFollow()">Ikuti Penulis</button><button class="btn btn-ghost" onclick="reportContent(\'novel\',\''+n.id+'\')">Laporkan</button></div>'+(hasProg?'<p style="color:var(--muted);font-size:13px;margin:10px 0 0">Terakhir dibaca: Bab '+(lr+1)+' dari '+parts.length+'</p>':'')+'</div></div>'+adUnit('detail')+'<h3>Daftar Bagian ('+parts.length+')</h3>'+(n.is_premium===true?premiumSummaryHTML(n):"")+'<div id="detailChapterList"></div><div id="similarBox"></div><h3>Ulasan</h3><div id="reviewBox"></div><h3>Komentar</h3><div id="commentList"></div><div id="replyBar" style="display:none;margin-bottom:8px;font-size:13px;color:var(--muted)"></div><div style="display:flex;gap:8px"><input id="commentInput" placeholder="Tulis komentar... (butuh login)" style="flex:1;padding:10px;border-radius:999px;border:1px solid var(--line)"><button class="btn btn-p" id="commentSendBtn" onclick="addComment()">Kirim</button></div>';document.getElementById("detailChapterList").innerHTML=parts.map((p,i)=>{let wc=(typeof p.wc==="number")?p.wc:(p.text?p.text.trim().split(/\s+/).length:null);let read=lr!==null&&i<lr;let last=i===lr;let wcTxt=wc===null?'':wc+' kata';let marks=(last?' • Terakhir dibaca':'')+(read?' • Sudah dibaca':'');let lk=chapterLockedDisplay(n,i);let le=lk?lockEntry(n,i):null;let leAny=lockEntry(n,i);let opened=!lk&&n.is_premium===true&&leAny&&leAny.unlocked===true&&((typeof leAny.coin_price==="number"&&leAny.coin_price>0)||(typeof leAny.diamond_price==="number"&&leAny.diamond_price>0));let priceTxt=lk?(' • '+escHtml(lockPriceText(le)||'Terkunci')):(opened?' • Sudah dibuka':'');return '<div style="padding:12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;cursor:pointer;display:flex;gap:10px;align-items:center;'+(last?'border-color:var(--purple);':'')+'" onclick="openReader('+i+')">'+(lk?IC.lock:(read?IC.checkCircle:(last?IC.bookOpen:IC.file)))+'<div style="flex:1;min-width:0"><b>'+(i+1)+'. '+escHtml(p.title)+'</b><div style="font-size:12px;color:var(--muted)">'+(wcTxt+marks+priceTxt)+'</div></div></div>'}).join("");openModal("detailModal");renderComments(n.id);renderReviews(n.id);renderSimilar(n.id);updateFollowBtn(n)}
/* ===== Pengaturan reader (tersimpan di perangkat) =====
   Desktop (≥1024px): font dasar 19.5px, kolom 780px, sidebar Daftar Isi.
   HP: font dasar 17.5px, lebar penuh, Daftar Isi jadi drawer.
   Ukuran font yang dipilih user (null = ikut lebar layar) menang
   atas ukuran dasar.
   TEMA: 'putih' berarti IKUT TEMA SITUS — terang saat situs terang,
   gelap saat situs mode malam (body.dark) — kecuali user sudah pernah
   memilih tema reader sendiri lewat panel (themeExplicit), yang selalu
   menang. Dulu reader selalu putih walau situs mode malam, karena
   tema reader dan tema situs dua saklar yang tidak terhubung. */
let readerSettings={size:null,font:'serif',lh:'normal',theme:'putih',width:'normal'};
try{let rs=JSON.parse(localStorage.getItem('nara_reader_settings')||'null');if(rs)readerSettings=Object.assign(readerSettings,rs)}catch(e){}
function saveReaderSettings(){try{localStorage.setItem('nara_reader_settings',JSON.stringify(readerSettings))}catch(e){}}
function readerBaseSize(){return window.innerWidth>=1024?19.5:17.5}
function setOn(id,on){let el=document.getElementById(id);if(el)el.classList.toggle('on',!!on)}
function applyReaderSettings(){
  let m=document.getElementById('readerModal');if(!m)return;
  let box=m.querySelector('.modal-box');if(!box)return;
  let size=readerSettings.size||readerBaseSize();
  box.style.setProperty('--rf-size',size+'px');
  box.style.setProperty('--rf-lh',{rapat:1.6,normal:1.9,lega:2.2}[readerSettings.lh]||1.9);
  box.style.setProperty('--rf-width',readerSettings.width==='lebar'?'1020px':'780px');
  // Kelas tema/font dipasang di #readerModal (bukan .modal-box) karena
  // selector CSS-nya #readerModal.reader-sepia .modal-box dst. Dulu
  // dipasang di box sehingga tema Sepia/Gelap & font Sans TIDAK PERNAH jalan.
  // Tema efektif: 'putih' (default / belum pernah dipilih) mengikuti mode
  // malam situs — situs gelap => reader gelap. Pilihan eksplisit menang.
  let effTheme=readerSettings.theme;
  if(readerSettings.theme==='putih'&&!readerSettings.themeExplicit&&document.body.classList.contains('dark'))effTheme='gelap';
  m.classList.toggle('reader-sepia',effTheme==='sepia');
  m.classList.toggle('reader-dark',effTheme==='gelap');
  m.classList.toggle('reader-sans',readerSettings.font==='sans');
  let fl=document.getElementById('readerFontLabel');if(fl)fl.textContent=Math.round(size);
  setOn('setFontSerif',readerSettings.font==='serif');setOn('setFontSans',readerSettings.font==='sans');
  setOn('setLhRapat',readerSettings.lh==='rapat');setOn('setLhNormal',readerSettings.lh==='normal');setOn('setLhLega',readerSettings.lh==='lega');
  setOn('setThemePutih',effTheme==='putih');setOn('setThemeSepia',effTheme==='sepia');setOn('setThemeGelap',effTheme==='gelap');
  setOn('setWidthNormal',readerSettings.width==='normal');setOn('setWidthLebar',readerSettings.width==='lebar');
}
function readerFontSize(d){let cur=readerSettings.size||readerBaseSize();readerSettings.size=Math.max(14,Math.min(26,cur+d));saveReaderSettings();applyReaderSettings()}
function setReaderFont(f){readerSettings.font=f;saveReaderSettings();applyReaderSettings()}
function setReaderLineHeight(v){readerSettings.lh=v;saveReaderSettings();applyReaderSettings()}
function setReaderTheme(t){readerSettings.theme=t;readerSettings.themeExplicit=true;saveReaderSettings();applyReaderSettings()}
function setReaderWidth(w){readerSettings.width=w;saveReaderSettings();applyReaderSettings()}
function toggleReaderSettings(){document.getElementById('readerSettings').classList.toggle('open')}
function toggleReaderToc(force){
  let m=document.getElementById('readerModal');
  if(window.innerWidth>=1024){
    if(force===false)return;
    if(force===true){m.classList.remove('toc-collapsed');return;}
    m.classList.toggle('toc-collapsed');
  }else{
    let toc=document.getElementById('readerToc');
    let bd=document.getElementById('readerTocBackdrop');
    let open=force!==undefined?force:!toc.classList.contains('open');
    toc.classList.toggle('open',open);
    if(bd)bd.classList.toggle('show',open);
  }
}
function renderReaderToc(parts){
  let box=document.getElementById('readerTocList');if(!box)return;
  box.innerHTML=(parts||[]).map((p,i)=>{let lk=chapterLockedDisplay(currentNovel,i);let e=lk?lockEntry(currentNovel,i):null;return '<button class="reader-toc-item'+(i===currentChapter?' on':'')+'" onclick="openReader('+i+');toggleReaderToc(false)"><span class="toc-num">'+(i+1)+'.</span>'+escHtml(p.title)+(lk?' <span style="color:var(--muted);font-size:12px">'+IC.lock+' '+escHtml(lockPriceText(e)||'Terkunci')+'</span>':'')+'</button>'}).join('')||'<p style="color:var(--muted)">Belum ada bab.</p>';
}
function updateReaderProgress(total){
  let pct=total?Math.round((currentChapter+1)/total*100):0;
  let f=document.getElementById('readerProgFill');if(f)f.style.width=pct+'%';
  let l=document.getElementById('readerProgLabel');if(l)l.textContent='Bab '+(currentChapter+1)+' dari '+total+' • '+pct+'%';
}
async function openReader(ci=0){
  if(!currentNovel)return;
  if(currentNovel.is_mature&&!matureOk[currentNovel.id]){showMatureGate(currentNovel);return}
  closeModal("detailModal");
  document.body.style.overflow='hidden';
  if(!currentNovel.parts){try{await fetchPartsMeta(currentNovel)}catch(e){try{await fetchParts(currentNovel)}catch(e2){}}}
  let parts=(currentNovel.parts&&currentNovel.parts.length?currentNovel.parts:[{title:"Prolog / Bab 1",text:currentNovel.content}]);
  if(ci===null||ci===undefined||ci<0){let pi=progressIndexFor(currentNovel);ci=pi===null?0:pi}
  currentChapter=Math.max(0,Math.min(ci,parts.length-1));
  if(!_fromRoute){
    // Satu entri riwayat per sesi baca: pindah bab MENIMPA entri yang sama
    // (replace), bukan menumpuk — supaya Tutup / Back keluar dari reader,
    // bukan mundur ke bab sebelumnya.
    if(routePath().indexOf('/baca/')===0)replaceRoute('/baca/'+currentNovel.id+'/'+currentChapter);
    else pushRoute('/baca/'+currentNovel.id+'/'+currentChapter);
  }
  await loadChapterLocks(currentNovel);
  let p=parts[currentChapter]||parts[0];
  // Progres HANYA disimpan bila bab benar-benar terbuka dibaca (di akhir
  // openReader, sesudah isi termuat) — bab terkunci tidak boleh jadi
  // "terakhir dibaca", supaya Lanjutkan tidak mentok di layar kunci.
  // Render shell reader dulu (TOC + pengaturan + skeleton "Memuat bab…")
  // supaya tidak ada jeda isi bab lama saat bab baru dimuat, dan supaya
  // TOC/pengaturan tetap ada walau pemuatan bab gagal.
  renderReaderToc(parts);
  updateReaderProgress(parts.length);
  applyReaderSettings();
  let headHtml='<span class="badge">'+escHtml(currentNovel.title)+'</span><h2>'+escHtml(p.title)+'</h2><p class="reader-meta">oleh '+escHtml(currentNovel.author)+' \u2022 '+escHtml((currentNovel.genres||[]).join(", "))+' \u2022 '+escHtml(chapterPriceNote(currentNovel,currentChapter))+'</p>';
  document.getElementById("readerContent").innerHTML='<div class="reader-col">'+headHtml+'<div class="reader" id="readerText"><p style="color:var(--muted)">Memuat bab\u2026</p></div></div>';
  openModal("readerModal");
  let rm0=document.querySelector('.reader-main');if(rm0)rm0.scrollTop=0;
  if(chapterKnownLocked(currentNovel,currentChapter)){await renderChapterLocked(currentNovel,currentChapter,lockEntry(currentNovel,currentChapter));return}
  let offline=false;
  try{await fetchChapter(currentNovel,currentChapter);p=parts[currentChapter]}
  catch(e){
    if(e&&(e.status===402||e.status===401)){let le2=lockEntry(currentNovel,currentChapter);if(e.status===402&&le2){if(typeof e.coin_price==="number")le2.coin_price=e.coin_price;if(typeof e.diamond_price==="number")le2.diamond_price=e.diamond_price}await renderChapterLocked(currentNovel,currentChapter,le2||{coin_price:e.coin_price,diamond_price:e.diamond_price});return}
    toast("Gagal memuat bab: "+e.message);
    if(!p.text){
      document.getElementById("readerContent").innerHTML='<div class="reader-col">'+headHtml+'<div class="reader"><p style="color:var(--muted)">Bab tidak bisa dimuat. Periksa koneksi lalu coba lagi.</p><p><button class="btn btn-p" onclick="openReader('+currentChapter+')">Coba lagi</button></p></div></div>';
      return;
    }
  }
  if(p.fromCache)offline=true;
  if(lastReadNovelId!==currentNovel.id){lastReadNovelId=currentNovel.id;apiRequest("/api/reads/"+encodeURIComponent(currentNovel.id),{method:"POST"}).then(()=>{currentNovel.views=(currentNovel.views||0)+1}).catch(()=>{})}
  let _paras=(p.text||"").split(/\n\s*\n/).map(function(q){return '<p>'+escHtml(q).replace(/\n/g,"<br>")+'</p>'});if(_paras.length>3)_paras.splice(Math.floor(_paras.length/2),0,adUnit('reader'));document.getElementById("readerContent").innerHTML='<div class="reader-col">'+(offline?'<p style="background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;padding:10px 14px;font-size:13px">Mode offline \u2014 bab ini ditampilkan dari simpanan di perangkatmu.</p>':"")+headHtml+'<div class="reader" id="readerText">'+_paras.join('')+'</div></div>';
  if(currentNovel.is_premium===true)markChapterUnlocked(currentNovel,currentChapter);
  saveProgress(currentNovel.id,currentChapter,p&&p.id);
  updateReaderProgress(parts.length);
  applyReaderSettings();
  let rm=document.querySelector('.reader-main');if(rm)rm.scrollTop=0;
  startReadingHeartbeat();
}
function prevChapter(){if(currentChapter>0)openReader(currentChapter-1);else toast('Ini bagian pertama.')}function nextChapter(){let parts=currentNovel.parts||[{}];if(currentChapter<parts.length-1)openReader(currentChapter+1);else toast('Ini bagian terakhir. Terima kasih sudah membaca!')}
async function toggleBookmark(id,btn){if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk bookmark.");return}if(!busyTake('bm-'+id))return;let old=setBtnBusy(btn,'…');try{let r=await apiRequest("/api/bookmarks/toggle",{method:"POST",body:JSON.stringify({author_id:currentAuthorId,novel_id:id})});bookmarks=r.bookmarked?[...bookmarks,id]:bookmarks.filter(x=>x!==id);toast(r.bookmarked?"Bookmark ditambahkan":"Bookmark dihapus.");renderAll()}catch(e){restoreBtn(btn,old);toast("Gagal memperbarui bookmark: "+e.message)}finally{busyDrop('bm-'+id)}}
async function toggleLike(id,btn){if(!currentUser||!currentAuthorId){openModal("loginModal");return}if(!busyTake('lk-'+id))return;let old=setBtnBusy(btn,'…');try{let r=await apiRequest("/api/likes/toggle",{method:"POST",body:JSON.stringify({author_id:currentAuthorId,novel_id:id})});likes=r.liked?[...likes,id]:likes.filter(x=>x!==id);toast(r.liked?"Terima kasih":"Like dihapus.")}catch(e){restoreBtn(btn,old);toast("Gagal memperbarui like: "+e.message)}finally{busyDrop('lk-'+id)}}
async function addComment(){if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk komentar.");return}let v=document.getElementById("commentInput").value.trim();if(!v)return;if(addComment._busy)return;addComment._busy=true;let btn=document.getElementById("commentSendBtn");let old=setBtnBusy(btn,'Mengirim…');try{await apiRequest("/api/comments",{method:"POST",body:JSON.stringify({author_id:currentAuthorId,novel_id:currentNovel.id,content:v,parent_id:replyTo||null})});document.getElementById("commentInput").value="";cancelReply();toast("Komentar terkirim");renderComments(currentNovel.id)}catch(e){toast("Gagal mengirim komentar: "+e.message)}finally{addComment._busy=false;restoreBtn(btn,old)}}
/* HTML satu slide banner — dipakai carousel utama dan banner kedua. */
function bannerSlideHTML(b){
  return '<div class="slide">'+(safeImgUrl(b.image_url)?'<img src="'+safeImgUrl(b.image_url)+'" alt="">':'')+'<div class="slide-content">'+(b.badge?'<span class="badge">'+escHtml(b.badge)+'</span>':'')+'<h2>'+escHtml(b.title).replace(/\n/g,'<br>')+'</h2>'+(b.subtitle?'<p>'+escHtml(b.subtitle)+'</p>':'')+'<div class="slide-actions">'+(b.btn1_text?'<button class="btn btn-pink" onclick="go(\''+escHtml(escJsStr(b.btn1_target))+'\')">'+escHtml(b.btn1_text)+'</button>':'')+(b.btn2_text?'<button class="btn btn-ghost" onclick="go(\''+escHtml(escJsStr(b.btn2_target))+'\')">'+escHtml(b.btn2_text)+'</button>':'')+'</div></div></div>';
}
async function loadSiteBanners(){
  try{
    let r=await fetch(API_BASE+"/banners?placement=all",{cache:"no-store"});if(!r.ok)return;
    let all=await r.json();if(!Array.isArray(all))return;
    let groups={};all.forEach(b=>{let pl=(b.placement||'home');(groups[pl]=groups[pl]||[]).push(b)});
    let list=groups['home']||[];
    if(list.length){
      let sakuraSlide='<div class="slide"><img src="/assets/decor/banner5-sakura-anime.webp"><div class="slide-content"><span class="badge"><svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="none"><ellipse cx="12" cy="6.6" rx="2.5" ry="3.4"/><ellipse cx="12" cy="6.6" rx="2.5" ry="3.4" transform="rotate(72 12 12)"/><ellipse cx="12" cy="6.6" rx="2.5" ry="3.4" transform="rotate(144 12 12)"/><ellipse cx="12" cy="6.6" rx="2.5" ry="3.4" transform="rotate(216 12 12)"/><ellipse cx="12" cy="6.6" rx="2.5" ry="3.4" transform="rotate(288 12 12)"/></svg> MEMBACA DI BAWAH SAKURA</span><h2>Membaca di Bawah<br>Sakura</h2><p>Cerita hangat menanti di bawah kelopak sakura.</p><div class="slide-actions"><button class="btn btn-pink" onclick="go(\'jelajahi\')">Jelajahi Novel</button><button class="btn btn-ghost" onclick="go(\'tulis\')">Tulis Cerita</button></div></div></div>';
      let track=document.getElementById('bannerTrack');
      if(track){track.innerHTML=list.map(bannerSlideHTML).join('')+sakuraSlide;bannerCount=list.length+1;bannerIdx=0;goBanner(0);startBanner();}
    }
    renderBanner2(groups['home-2']||[]);
    applyPageBanners(groups);
  }catch(e){/* banner bawaan tetap tampil */}finally{document.getElementById('banner')?.classList.remove('is-loading')}
}
/* Banner kedua di beranda (placement home-2): carousel sendiri. */
function renderBanner2(list){
  let wrap=document.getElementById('banner2Wrap');
  if(!wrap){
    /* HTML lama tanpa slot banner kedua: buat wadahnya sendiri. */
    let secs=document.querySelectorAll('#page-beranda .section'),anchor=null;
    secs.forEach(s=>{if(!anchor&&(s.textContent||'').indexOf('Peringkat Teratas')>=0)anchor=s;});
    if(!anchor)return;
    wrap=document.createElement('div');wrap.id='banner2Wrap';
    anchor.parentNode.insertBefore(wrap,anchor);
  }
  if(!Array.isArray(list)||!list.length){wrap.innerHTML='';banner2List=[];return;}
  wrap.innerHTML='<div class="banner" id="banner2"><div class="banner-track" id="banner2Track">'+list.map(bannerSlideHTML).join('')+'</div><button class="banner-nav prev" onclick="moveBanner2(-1)">\u2039</button><button class="banner-nav next" onclick="moveBanner2(1)">\u203a</button><div class="dots" id="banner2Dots"></div></div>';
  banner2List=list;banner2Idx=0;goBanner2(0);startBanner2();
  let b2=document.getElementById('banner2');if(b2){b2.addEventListener('mouseenter',()=>clearInterval(banner2Timer));b2.addEventListener('mouseleave',startBanner2);}
}
function renderBanner2Dots(){let d=document.getElementById('banner2Dots');if(!d)return;d.innerHTML=banner2List.map((_,i)=>'<button class="'+(i===banner2Idx?'on':'')+'" onclick="goBanner2('+i+')"></button>').join('')}
function goBanner2(i){let t=document.getElementById('banner2Track');if(!t||!banner2List.length)return;banner2Idx=((i%banner2List.length)+banner2List.length)%banner2List.length;t.style.transform='translateX(-'+(banner2Idx*100)+'%)';renderBanner2Dots()}
function moveBanner2(d){goBanner2(banner2Idx+d)}
function startBanner2(){clearInterval(banner2Timer);if(banner2List.length>1)banner2Timer=setInterval(()=>moveBanner2(1),4000)}
/* Banner tiap halaman (placement jelajahi/peringkat/tulis/...): ganti
   gambar header halaman, atau sisipkan satu kalau halaman itu belum punya. */
function applyPageBanners(groups){
  for(let placement in PAGE_BANNER_TARGETS){
    let list=groups[placement];if(!Array.isArray(list)||!list.length)continue;
    let b=list[0];let img=safeImgUrl(b.image_url);if(!img)continue;
    let page=document.getElementById(PAGE_BANNER_TARGETS[placement]);if(!page)continue;
    let cur=page.querySelector('.page-head-banner');
    if(cur){cur.src=img;cur.alt=String(b.title||'');}
    else{let h=page.querySelector('h2');if(!h)continue;h.insertAdjacentHTML('afterend','<img class="page-head-banner" src="'+escHtml(img)+'" alt="'+escHtml(String(b.title||''))+'">');}
  }
}
/* Pengaturan situs dari CMS: latar (PC/ponsel) + teks yang bisa diubah. */
/* Fallback teks situs untuk halaman HTML lama (tanpa span data-site-text).
   Judul dicari dari teks bawaannya; hanya node teks di dalam h2 yang
   diganti, ikon SVG tetap utuh. Tagline footer dilewati (isinya campuran
   teks + <b>, tidak aman diganti dari teks polos). */
function applySiteTextFallback(st){
  const MAP={'text.home.trending':'Trending Minggu Ini','text.home.new':'Novel Terbaru','text.home.top':'Peringkat Teratas','text.page.jelajahi':'Jelajahi Novel','text.page.peringkat':'Peringkat Novel','text.page.event':'Semua Event','text.page.tulis':'Tulis Novel','text.page.perpustakaan':'Perpustakaan Saya','text.page.akun':'Akun & Pengaturan'};
  document.querySelectorAll('h2').forEach(h=>{
    let t=(h.textContent||'').trim();
    for(let k in MAP){
      if(t===MAP[k]&&typeof st[k]==='string'&&st[k]){
        h.childNodes.forEach(n=>{if(n.nodeType===3&&(n.textContent||'').trim()===MAP[k])n.textContent=' '+st[k];});
      }
    }
  });
  let tl=document.querySelector('.ticker-label');
  if(tl&&typeof st['text.ticker.label']==='string'&&st['text.ticker.label'])tl.textContent=st['text.ticker.label'];
}
async function loadSiteSettings(){
  try{
    let r=await fetch(API_BASE+"/settings",{cache:"no-store"});if(!r.ok)return;
    let j=await r.json();let st=(j&&j.settings)||{};
    siteSettings=st;
    applySiteBackground(st);
    let _spans=document.querySelectorAll('[data-site-text]'),_hit=false;
    _spans.forEach(el=>{
      let k=el.getAttribute('data-site-text');
      if(typeof st[k]==='string'&&st[k]){el.textContent=st[k];_hit=true;}
    });
    if(!_hit)applySiteTextFallback(st);
  }catch(e){/* pengaturan gagal dimuat — situs pakai default */}
}
function applySiteBackground(st){
  let el=document.getElementById('siteBgStyle');
  let d=typeof st.bg_desktop==='string'?st.bg_desktop.trim():'';
  let m=typeof st.bg_mobile==='string'?st.bg_mobile.trim():'';
  if(!d&&!m){if(el)el.remove();document.body.classList.remove('site-bg');return;}
  if(!el){el=document.createElement('style');el.id='siteBgStyle';document.head.appendChild(el);}
  let img=u=>'url("'+String(u).replace(/["\\]/g,'')+'")';
  el.textContent='@media(min-width:721px){body.site-bg{background-image:'+(d?img(d):'none')+';background-size:cover;background-position:center top;background-attachment:fixed}}@media(max-width:720px){body.site-bg{background-image:'+((m||d)?img(m||d):'none')+';background-size:cover;background-position:center top;background-attachment:fixed}}';
  document.body.classList.add('site-bg');
}
async function loadSiteEvents(){
  try{
    let r=await fetch(API_BASE+"/events");if(!r.ok)return;
    let list=await r.json();if(!Array.isArray(list)||!list.length)return;
    let page=document.getElementById('page-event');if(!page)return;
    let info=page.querySelector('.info');if(!info)return;
    let bodyHtml=e=>String(e.body||'').split(/\n\s*\n/).filter(p=>p.trim()).map(p=>'<p>'+escHtml(p.trim()).replace(/\n/g,'<br>')+'</p>').join('');
    let metaHtml=e=>{let m=[];if(e.is_active===true)m.push('Aktif');['date','deadline','start_date','end_date'].forEach(k=>{if(e[k])m.push(String(e[k]))});return m.length?'<div class="event-meta">'+m.map(x=>'<span>'+escHtml(x)+'</span>').join('')+'</div>':''};
    let main=list[0],rest=list.slice(1);
    info.innerHTML='<h3>'+escHtml(main.title)+'</h3>'+metaHtml(main)+bodyHtml(main);
    let el=document.getElementById('eventList');
    if(el)el.innerHTML=rest.map(e=>'<div class="event-card"><h3>'+escHtml(e.title)+'</h3>'+metaHtml(e)+bodyHtml(e)+'</div>').join('');
  }catch(e){/* event bawaan tetap tampil */}
}
function showEventTerms(){openModal('eventTermsModal')}
function renderDots(){document.getElementById('bannerDots').innerHTML=Array.from({length:bannerCount},(_,i)=>i).map(i=>'<button class="'+(i===bannerIdx?'on':'')+'" onclick="goBanner('+i+')"></button>').join('')}
function goBanner(i){bannerIdx=i;document.getElementById('bannerTrack').style.transform='translateX(-'+(bannerIdx*100)+'%)';renderDots()}
function moveBanner(d){goBanner((bannerIdx+d+bannerCount)%bannerCount)}function startBanner(){clearInterval(bannerTimer);bannerTimer=setInterval(()=>moveBanner(1),4000)}
document.getElementById('banner')?.addEventListener('mouseenter',()=>clearInterval(bannerTimer));document.getElementById('banner')?.addEventListener('mouseleave',startBanner);
function updateLoginUI(){updateTulisGate();let btn=document.getElementById("loginBtn");if(currentUser){btn.innerHTML=(safeImgUrl(currentAvatar)?'<img src="'+safeImgUrl(currentAvatar)+'" style="width:22px;height:22px;border-radius:50%;object-fit:cover;vertical-align:-6px"> ':IC.user+" ")+escHtml(currentUser);btn.onclick=()=>go("akun");document.getElementById("akunGuest").classList.add("hidden");document.getElementById("akunUser").classList.remove("hidden");document.getElementById("accNama").value=currentUser;document.getElementById("accBio").value=currentBio;let fp=document.getElementById("fPenulis");if(fp&&!fp.value)fp.value=currentUser}else{btn.innerHTML=IC.user+" Masuk";btn.onclick=()=>openModal("loginModal");document.getElementById("akunGuest").classList.remove("hidden");document.getElementById("akunUser").classList.add("hidden");updateTulisGate()}}
function refreshDetailIfOpen(){if(currentNovel&&document.getElementById('detailModal').classList.contains('open'))openDetail(currentNovel.id)}
async function doRegister(){
  let b=document.getElementById("registerSubmitBtn");
  let n=document.getElementById("loginNama").value.trim();
  let p=document.getElementById("loginPass").value;
  if(!n||!p){toast("Isi Nama dan Kata Sandi dulu.");return}
  if(p.length<6){toast("Kata sandi minimal 6 karakter.");return}
  if(b){b.disabled=true;b.innerHTML=SPIN+" Membuat akun\u2026";}
  try{
    let refCode=null;try{refCode=localStorage.getItem("nara_ref")}catch(e){}
    let sess=await apiRequest("/api/auth/register",{method:"POST",body:JSON.stringify({username:slugUsername(n),display_name:n,password:p,password_confirm:p,ref:refCode||undefined})});
    try{localStorage.removeItem("nara_ref")}catch(e){}
    saveSession(sess);closeModal("loginModal");refreshDetailIfOpen();toast("Akun dibuat! Selamat datang, "+sess.display_name);await loadMyLists();refreshMyNovels();renderAll();loadMyContracts();loadEarnings();loadCoinBalance();
  }catch(e){toast(e.message)}
  finally{if(b){b.disabled=false;b.textContent="Daftar Baru";}}
}
async function doLogin(){
  let b=document.getElementById("loginSubmitBtn");
  let n=document.getElementById("loginNama").value.trim();
  let p=document.getElementById("loginPass").value;
  if(!n||!p){toast("Isi Nama dan Kata Sandi dulu.");return}
  if(b){b.disabled=true;b.innerHTML=SPIN+" Memeriksa\u2026";}
  try{
    let sess=null;
    try{sess=await apiRequest("/api/auth/login",{method:"POST",body:JSON.stringify({username:slugUsername(n),password:p})})}
    catch(e){try{sess=await apiRequest("/api/auth/login",{method:"POST",body:JSON.stringify({username:n.toLowerCase(),password:p})})}catch(e2){toast("Nama / Kata Sandi salah. Jika belum punya akun, klik Daftar Baru.");return}}
    saveSession(sess);closeModal("loginModal");refreshDetailIfOpen();toast("Berhasil masuk sebagai "+sess.display_name);await loadMyLists();refreshMyNovels();renderAll();loadMyContracts();loadEarnings();loadCoinBalance();
  }finally{if(b){b.disabled=false;b.textContent="Masuk";}}
}
function randomState(){let a=new Uint8Array(16);crypto.getRandomValues(a);return [...a].map(b=>b.toString(16).padStart(2,"0")).join("")}
async function loginWithGoogle(){if(loginWithGoogle._busy)return;loginWithGoogle._busy=true;toast("Membuka Google\u2026");let gb=document.getElementById("googleLoginBtn");let oldLabel=gb?gb.innerHTML:null;if(gb){gb.disabled=true;gb.innerHTML=SPIN+" Membuka Google…";}try{let state=randomState();try{sessionStorage.setItem("nara_google_state",state)}catch(e){}let r=await fetch(API_BASE+"/api/auth/google/url?state="+encodeURIComponent(state));let j=null;try{j=await r.json()}catch(e){}if(!r.ok)throw new Error((j&&j.error)||"Login Google belum diaktifkan.");if(!j||!j.url)throw new Error("Login Google belum diaktifkan.");location.href=j.url}catch(e){toast(e.message||"Login Google gagal. Coba lagi.")}finally{loginWithGoogle._busy=false;if(gb){gb.disabled=false;if(oldLabel!==null)gb.innerHTML=oldLabel}}}
/* Pulihkan halaman terakhir setelah callback OAuth selesai — routeInitial
   sengaja melewatkan restore saat query ?code=/?error= masih ada, supaya
   query tidak terhapus sebelum callback membacanya. Dipanggil SETELAH
   cleanUrl(), dan SEBELUM modal apa pun dibuka (renderRoute menutup modal). */
function restoreLastRouteAfterOAuth(){let last=readLastRoute();if(last&&last!=='/beranda'&&isRestorableRoute(last)){let segs=last.split('/').filter(Boolean);let shown=false;if(segs.length===1&&ROUTE_PAGES.indexOf(segs[0])>=0){let sec=document.getElementById('page-'+segs[0]);shown=!!sec&&!sec.classList.contains('hidden');}replaceRoute(last);if(!shown)renderRoute(last);}}
async function handleGoogleCallback(){let q=new URLSearchParams(location.search);let code=q.get("code");let err=q.get("error");let state=q.get("state");let cleanUrl=function(){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}};if(err){cleanUrl();toast("Login Google dibatalkan.");return false}if(!code)return false;let saved=null;try{saved=sessionStorage.getItem("nara_google_state")}catch(e){}try{sessionStorage.removeItem("nara_google_state")}catch(e){}if(!saved||!state||state!==saved){cleanUrl();toast("Login Google gagal. Coba lagi.");return false}let _linking=false;try{_linking=sessionStorage.getItem("nara_google_link")==="1";}catch(e){}toast(_linking?"Menghubungkan Google…":"Masuk dengan Google…");try{let sess=await apiRequest("/api/auth/google",{method:"POST",body:JSON.stringify({code:code,redirect_uri:location.origin+"/"})});saveSession(sess);refreshGoogleLinkUI();cleanUrl();restoreLastRouteAfterOAuth();closeModal("loginModal");refreshDetailIfOpen();await attachReferralIfAny();loadCoinBalance();let linked=false;try{linked=sessionStorage.getItem("nara_google_link")==="1";sessionStorage.removeItem("nara_google_link")}catch(e){}toast(linked?"Akun Google tertaut — lain kali bisa masuk pakai Google walau lupa kata sandi.":"Selamat datang, "+(sess.display_name||sess.username||""));await loadMyLists();refreshMyNovels();renderAll();loadMyContracts();if(linked){openEditProfile();}return true}catch(e){cleanUrl();restoreLastRouteAfterOAuth();toast(e.message||"Login Google gagal. Coba lagi.");return false}}
function sendReport(){let k=document.getElementById('repKategori').value;let t=document.getElementById('repJudul').value.trim();let b=document.getElementById('repIsi').value.trim();if(!t&&!b){toast('Isi judul dan isi laporan dulu.');document.getElementById('repJudul').focus();return}if(!b){toast('Tulis dulu isi laporannya.');document.getElementById('repIsi').focus();return}let who=currentUser?('Pengirim: '+currentUser+(currentUsername?' (@'+currentUsername+')':'')+'\n'):'Pengirim: Tamu (belum login)\n';let subject='[Laporan Nara Novel] '+(k||'Laporan')+(t?': '+t:'');let body=who+'Kategori: '+(k||'-')+'\nJudul: '+(t||'-')+'\nHalaman: '+location.href+'\n\n'+b;window.location.href='mailto:sakurabeatmedia@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);toast('Aplikasi email dibuka — tekan Kirim di email kamu.')}
async function logout(){try{let h={};if(_sess&&_sess.token)h["Authorization"]="Bearer "+_sess.token;await fetch(API_BASE+"/api/auth/logout",{method:"POST",headers:h})}catch(e){}saveSession(null);bookmarks=[];likes=[];followedAuthors=[];notifications=[];updateNotifBadge();let fp=document.getElementById("fPenulis");if(fp)fp.value="";refreshMyNovels();toast("Berhasil keluar. Tetap bisa baca sebagai Tamu.");renderAll()}
async function uploadProfileImage(ev,kind){let f=ev.target.files&&ev.target.files[0];if(!f)return;if(f.size>5*1024*1024){toast('Gambar maksimal 5 MB.');ev.target.value='';return}if(!currentAuthorId){toast('Masuk dulu.');return}let btn=document.getElementById(kind==='avatar'?'avatarBtn':'bannerBtn');let oldLabel=btn?btn.innerHTML:'';try{let url=await apiUploadCover(f,p=>{if(btn)btn.innerHTML='Mengunggah... '+(p<0?'':p+'%')});let body={author_id:currentAuthorId,display_name:currentUser,bio:currentBio};if(kind==='avatar')body.avatar_url=url;else body.banner_url=url;let r=await apiRequest("/api/auth/profile",{method:"PATCH",body:JSON.stringify(body)});let sess=null;try{sess=JSON.parse(localStorage.getItem("nara_session")||"null")}catch(e){}if(sess){if(kind==='avatar')sess.avatar_url=r.avatar_url||url;else sess.banner_url=r.banner_url||url;saveSession(sess)}toast(kind==='avatar'?'Foto profil diperbarui.':'Sampul profil diperbarui.');renderAll()}catch(e){toast('Gagal mengunggah: '+e.message)}finally{if(btn)btn.innerHTML=oldLabel;ev.target.value=''}}
async function saveAccount(){if(!currentAuthorId){toast("Masuk dulu.");return}let nn=document.getElementById("accNama").value.trim();let bio=document.getElementById("accBio").value;let np=document.getElementById("accPassBaru").value;let em=document.getElementById("accEmail")?document.getElementById("accEmail").value.trim():"";try{let profBody={author_id:currentAuthorId,display_name:nn||currentUser,bio:bio,avatar_url:currentAvatar,banner_url:currentBanner};if(em)profBody.email=em;let r=await apiRequest("/api/auth/profile",{method:"PATCH",body:JSON.stringify(profBody)});let sess=null;try{sess=JSON.parse(localStorage.getItem("nara_session")||"null")}catch(e){}if(sess){sess.display_name=r.display_name;sess.bio=r.bio;sess.avatar_url=r.avatar_url||currentAvatar;sess.banner_url=r.banner_url||currentBanner;if(r.email){sess.email=r.email;currentEmail=r.email}saveSession(sess)}if(np){if(np.length<6){toast("Kata sandi baru minimal 6 karakter.");return}await apiRequest("/api/auth/password",{method:"PATCH",body:JSON.stringify({author_id:currentAuthorId,new_password:np})});document.getElementById("accPassBaru").value=""}toast("Pengaturan disimpan");closeModal('editProfileModal');renderAll()}catch(e){toast("Gagal menyimpan: "+e.message)}}
function refreshGoogleLinkUI(){let lg=document.getElementById('linkGoogleBtn');let gs=document.getElementById('googleLinkedNote');if(lg)lg.style.display=hasGoogle?'none':'';if(gs){gs.style.display=hasGoogle?'':'none';if(hasGoogle)gs.textContent='\u2713 Terhubung ke Google: '+(currentEmail||'');}}
function openEditProfile(){document.getElementById('accNama').value=currentUser;document.getElementById('accBio').value=currentBio;let em=document.getElementById('accEmail');if(em){em.value=currentEmail||"";em.disabled=!!currentEmail}refreshGoogleLinkUI();openModal('editProfileModal')}
function previewCover(e){let f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024){toast('Sampul maksimal 5 MB.');e.target.value='';return}coverFile=f;let r=new FileReader();r.onload=()=>{document.getElementById("coverPreview").src=r.result;document.getElementById("coverPreview").style.display="block"};r.readAsDataURL(f)}
function saveDraftDetail(){let d={judul:document.getElementById("fJudul").value,penulis:document.getElementById("fPenulis").value,genre:document.getElementById("fGenre").value,status:document.getElementById("fStatus").value,sinopsis:document.getElementById("fSinopsis").value};localStorage.setItem("nara_draft_detail",JSON.stringify(d));toast("Draf detail disimpan")}
function toStep2(){let judul=document.getElementById('fJudul').value.trim();let sin=document.getElementById('fSinopsis').value.trim();let genre=document.getElementById('fGenre').value.trim();if(!judul||!sin){toast('Judul dan Sinopsis wajib diisi.');return}if(!genre){toast('Genre wajib diisi — bebas isi apa pun.');return}saveDraftDetail();document.getElementById('tulis-page1').classList.add('hidden');document.getElementById('tulis-page2').classList.remove('hidden');document.getElementById('step1Label').classList.remove('on');document.getElementById('step2Label').classList.add('on');document.getElementById('draftTitlePreview').textContent='Novel: '+judul;document.getElementById('draftGenrePreview').textContent='Genre: '+genre+' • Penulis: '+(document.getElementById('fPenulis').value||currentUser||'');renderBagianList()}
function toStep1(){document.getElementById('tulis-page2').classList.add('hidden');document.getElementById('tulis-page1').classList.remove('hidden');document.getElementById('step2Label').classList.remove('on');document.getElementById('step1Label').classList.add('on')}
function countWords(){let t=document.getElementById('fNaskah').value;let w=t.trim()?t.trim().split(/\s+/).length:0;document.getElementById('wordCount').textContent=w+' / 1000 kata • '+t.length+' karakter'}
function renderBagianList(){document.getElementById('bagianList').innerHTML=draftBagian.length?draftBagian.map((b,i)=>'<div style="padding:10px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;display:flex;justify-content:space-between"><span><b>'+escHtml(b.title)+'</b></span><span><button class="btn btn-ghost" onclick="editBagian('+i+')">Edit</button> <button class="btn btn-ghost" onclick="delBagian('+i+')">Hapus</button></span></div>').join(''):'<p style="color:var(--muted)">Belum ada bagian.</p>'}
function addBagian(){let title=document.getElementById('fBagian').value.trim();let text=document.getElementById('fNaskah').value.trim();if(!title){toast('Isi Judul Bagian dulu — bebas Prolog / Bab 1 / apa pun.');return}if(!text){toast('Isi naskah dulu.');return}let w=text.trim()?text.trim().split(/\s+/).length:0;if(w<1000){toast('Bagian minimal 1.000 kata — saat ini baru '+w+' kata.');return}draftBagian.push({title,text});localStorage.setItem('nara_draft_bagian',JSON.stringify(draftBagian));document.getElementById('fBagian').value='';document.getElementById('fNaskah').value='';countWords();renderBagianList();toast('Bagian "'+title+'" disimpan')}
function editBagian(i){let b=draftBagian[i];document.getElementById('fBagian').value=b.title;document.getElementById('fNaskah').value=b.text;draftBagian.splice(i,1);localStorage.setItem('nara_draft_bagian',JSON.stringify(draftBagian));renderBagianList();countWords()}
function delBagian(i){draftBagian.splice(i,1);localStorage.setItem('nara_draft_bagian',JSON.stringify(draftBagian));renderBagianList();toast('Bagian dihapus.')}
async function publishNovel(draft){let isDraft=draft===true;if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk menerbitkan.");return}if(publishNovel._busy)return;publishNovel._busy=true;let isMature=document.getElementById("fMature")?document.getElementById("fMature").checked:false;let publishAt=document.getElementById("fPublishAt")?document.getElementById("fPublishAt").value:"";let pubBtn=document.querySelector('button[onclick="publishNovel()"]');if(pubBtn){pubBtn.disabled=true;pubBtn.innerHTML=SPIN+(isDraft?" Menyimpan draf...":" Menerbitkan...");}let pt=document.getElementById("fBagian").value.trim();let ptx=document.getElementById("fNaskah").value.trim();if(pt&&ptx){draftBagian.push({title:pt,text:ptx});localStorage.setItem("nara_draft_bagian",JSON.stringify(draftBagian));document.getElementById("fBagian").value="";document.getElementById("fNaskah").value="";countWords();renderBagianList()}if(draftBagian.length===0){toast("Tambah minimal 1 bagian dulu.");publishNovel._busy=false;if(pubBtn){pubBtn.disabled=false;pubBtn.innerHTML="Terbitkan Novel "+IC.rocket;}return}for(let b of draftBagian){let w=b.text.trim()?b.text.trim().split(/\s+/).length:0;if(!isDraft&&w<1000){toast('Bagian "'+b.title+'" baru '+w+' kata — minimal 1.000 kata per bagian.');publishNovel._busy=false;if(pubBtn){pubBtn.disabled=false;pubBtn.innerHTML="Terbitkan Novel "+IC.rocket;}return}}let genres=document.getElementById("fGenre").value.split(",").map(x=>x.trim()).filter(Boolean);let title=document.getElementById("fJudul").value.trim();let author=document.getElementById("fPenulis").value.trim()||currentUser;let synopsis=document.getElementById("fSinopsis").value.trim();let status=document.getElementById("fStatus").value==="Tamat"?"Tamat":"Berlanjut";try{let coverUrl=null;if(coverFile){setUpProgress('f',0);coverUrl=await apiUploadCover(coverFile,p=>setUpProgress('f',p));hideUpProgress('f');if(pubBtn)pubBtn.innerHTML=SPIN+" Menerbitkan...";}let nov=await apiRequest("/api/novels",{method:"POST",body:JSON.stringify({author_id:currentAuthorId,author_name:author,title:title,genres:genres,synopsis:synopsis,cover_url:coverUrl,novel_status:status,draft:isDraft,is_mature:isMature,publish_at:publishAt||null,chapters:draftBagian.map(b=>({title:b.title,content:b.text}))})});draftBagian=[];localStorage.removeItem("nara_draft_bagian");localStorage.removeItem("nara_draft_detail");draftDirty=false;draftSaveLabel("");coverFile=null;document.getElementById("fJudul").value="";document.getElementById("fGenre").value="";document.getElementById("fSinopsis").value="";document.getElementById("fBagian").value="";document.getElementById("fNaskah").value="";document.getElementById("coverPreview").style.display="none";document.getElementById("coverPreview").src="";document.getElementById("fCover").value="";updateGenrePreview();toast(isDraft?'Draf "'+title+'" tersimpan. Terbitkan kapan pun dari Perpustakaan.':'Novel "'+title+'" berhasil diterbitkan!');await fetchNovels();publishNovel._busy=false;if(pubBtn){pubBtn.disabled=false;pubBtn.innerHTML="Terbitkan Novel "+IC.rocket;}if(isDraft){serverDraftId=null;go("perpustakaan");let chips=document.querySelectorAll('#page-perpustakaan .chip');if(chips[3])showLib('draf',chips[3])}else{go("perpustakaan")}}catch(e){toast("Gagal menerbitkan: "+e.message)}finally{publishNovel._busy=false;hideUpProgress('f');let pubBtn=document.querySelector('button[onclick="publishNovel()"]');if(pubBtn){pubBtn.disabled=false;pubBtn.innerHTML="Terbitkan Novel "+IC.rocket;}}}
function publishNovelAsDraft(){publishNovel(true)}
function guestCTA(){return '<div class="info" style="margin-top:12px"><b>Masuk dulu yuk.</b><p style="color:var(--muted)">Bookmark, karya, dan riwayatmu tersimpan di akun — masuk dengan Google atau Nama + Kata Sandi supaya tidak hilang saat ganti HP.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-p" onclick="openModal(\'loginModal\')">Masuk / Daftar</button><button class="btn btn-ghost" onclick="go(\'jelajahi\')">Jelajahi Novel</button><button class="btn btn-ghost" onclick="go(\'tulis\')">Tulis Novel</button></div></div>'}
let tulisFormShown=false;
function showTulisForm(){tulisFormShown=true;updateTulisGate()}
function updateTulisGate(){let gate=document.getElementById('tulisGuestGate');if(!gate)return;let showGate=!currentUser&&!tulisFormShown;gate.classList.toggle('hidden',!showGate);let st=document.getElementById('tulisSteps');if(st)st.style.display=showGate?'none':'flex';document.getElementById('tulis-page1').classList.toggle('hidden',showGate);if(showGate)document.getElementById('tulis-page2').classList.add('hidden')}
async function showLib(type,el){if(currentAuthorId){if(type==='bookmark')await loadMyLists();if(type==='karya')await fetchNovels()}document.querySelectorAll('#page-perpustakaan .chip').forEach(c=>c.classList.remove('on'));if(el)el.classList.add('on');let box=document.getElementById('libContent');if(type==='bookmark'){let list=allNovels().filter(n=>bookmarks.includes(n.id));box.innerHTML=list.length?'<div class="grid">'+list.map(cardHTML).join('')+'</div>':(currentUser?'<p style="color:var(--muted)">Belum ada bookmark.</p>':guestCTA())}if(type==='karya'){box.innerHTML=userNovels.length?'<div class="grid">'+userNovels.map(cardHTML).join('')+'</div>':(currentUser?'<p style="color:var(--muted)">Belum ada karya.</p>':guestCTA())}if(type==='riwayat'){box.innerHTML=history.length?history.map(h=>'<div style="padding:12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px">'+IC.bookOpen+' '+escHtml(h.title)+' • '+escHtml(h.at)+'</div>').join(''):'<p style="color:var(--muted)">Belum ada riwayat.</p><button class="btn btn-p" onclick="go(\'jelajahi\')">Jelajahi Novel →</button>'}if(type==='draf'){let html="";if(draftBagian.length){html+='<h3 style="margin-top:0">Draf di perangkat ini</h3>'+draftBagian.map(b=>'<div style="padding:12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px"><b>'+escHtml(b.title)+'</b></div>').join('')+'<button class="btn btn-p" onclick="go(\'tulis\')">Lanjutkan →</button>'}if(currentUser){box.innerHTML='<p style="color:var(--muted)">Memuat draf...</p>';try{let ds=await apiRequest("/api/drafts");if(Array.isArray(ds)&&ds.length){html+='<h3>Draf tersimpan di akun</h3>'+ds.map(d=>'<div style="padding:12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div style="min-width:0"><b>'+escHtml(d.title||"(Tanpa judul)")+'</b><div style="font-size:12px;color:var(--muted)">Terakhir disimpan '+escHtml((d.updated_at||"").slice(0,16).replace("T"," "))+'</div></div><div style="display:flex;gap:6px;flex-shrink:0"><button class="btn btn-p" onclick="loadServerDraft(\''+d.id+'\')">Lanjutkan</button><button class="btn btn-danger" onclick="deleteServerDraft(\''+d.id+',this\')">Hapus</button></div></div>').join("")}else if(!draftBagian.length){html='<p style="color:var(--muted)">Tidak ada draf.</p>'}}catch(e){if(!html)html='<p style="color:var(--muted)">Draf tidak bisa dimuat ('+escHtml(e.message)+'). Draf lokal di perangkat ini tetap tersimpan.</p>'}box.innerHTML=html||'<p style="color:var(--muted)">Tidak ada draf.</p>';return}else{box.innerHTML=html||'<p style="color:var(--muted)">Tidak ada draf.</p>';return}}}
let fontSize=17;function changeFontSize(d=1){fontSize=Math.max(13,Math.min(24,fontSize+d));readerSettings.size=fontSize;saveReaderSettings();applyReaderSettings();document.getElementById('fontLabel').textContent=fontSize<=14?'Kecil':fontSize<=18?'Sedang':'Besar'}
if(draftDetail){document.getElementById('fJudul').value=draftDetail.judul||'';document.getElementById('fPenulis').value=draftDetail.penulis||currentUser||'';document.getElementById('fGenre').value=draftDetail.genre||'';document.getElementById('fSinopsis').value=draftDetail.sinopsis||'';if(draftDetail.cover){document.getElementById('coverPreview').src=draftDetail.cover;document.getElementById('coverPreview').style.display='block'}updateGenrePreview()}
/* ===== Halaman penulis publik (/penulis/<username>) =====
   Hanya info publik: foto, nama, bio, daftar novel terbit,
   jumlah pengikut, total dibaca. TIDAK PERNAH menampilkan draf,
   email, atau data akun lainnya. */
async function openAuthor(username){if(!username)return;if(!_fromRoute)pushRoute('/penulis/'+username);document.querySelectorAll('main > section').forEach(s=>s.classList.add('hidden'));let sec=document.getElementById('page-penulis');if(sec)sec.classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});let box=document.getElementById('authorPageContent');if(box)box.innerHTML='<p style="color:var(--muted)">Memuat profil penulis...</p>';try{let a=await apiRequest("/api/authors/"+encodeURIComponent(username));authorPageData={author:a,novels:[]};try{let j=await apiRequest("/api/novels?author_id="+encodeURIComponent(a.id)+"&limit=30");let n=normalizeNovelList(j);authorPageData.novels=(n.list||[]).map(mapNovel)}catch(e){}renderAuthorPage()}catch(e){if(box)box.innerHTML='<p style="color:var(--muted)">Penulis tidak ditemukan.</p>';toast("Penulis tidak ditemukan.")}}
function renderAuthorPage(){let box=document.getElementById('authorPageContent');if(!box||!authorPageData)return;let a=authorPageData.author;let list=authorPageData.novels||[];let avUrl=safeImgUrl(a.avatar_url);let aVip=(a&&a.vip_level)?(parseInt(a.vip_level,10)||0):0;let aBorder=(a&&a.avatar_border!==undefined&&a.avatar_border!==null)?(parseInt(a.avatar_border,10)||0):0;let aCover=nameCoverKeyFor(aVip,a.badge,(a&&a.name_cover)||null);let bnUrl=safeImgUrl(a.banner_url);let isMe=a.id===currentAuthorId;let following=followedAuthors.includes(a.id);let totalViews=list.reduce((s,n)=>s+(n.views||0),0);if(typeof a.total_reads==="number")totalViews=a.total_reads;box.innerHTML='<div class="profile-banner" style="'+(bnUrl?'background-image:url(&quot;'+bnUrl+'&quot;)':"")+'"></div><div class="profile-head"><div class="avatar-frame-wrap'+frameGlowCls(aBorder)+'"><div class="profile-avatar">'+(avUrl?'<img src="'+avUrl+'" alt="" style="width:100%;height:100%;object-fit:cover">':escHtml((a.display_name||"?").trim().charAt(0).toUpperCase()))+'</div>'+(aBorder>=1&&aBorder<=10?'<img class="avatar-frame" src="'+vipFrameURL(aBorder)+'" alt="Bingkai VIP '+aBorder+'"'+vipFrameStyleAttr(aBorder)+'>':'')+frameShineHTML(aBorder)+'</div>'+profileNameHTML(a,aCover)+'<p class="profile-sub">@'+escHtml(a.username)+(aVip>=1?' '+vipBadgeHTML(aVip):'')+' • '+profileStatusHTML(a.badge)+'</p></div><p class="profile-bio">'+escHtml(a.bio||"Belum ada bio.")+'</p><div class="profile-stats"><div class="acc-stat"><b>'+(a.follower_count||0)+'</b><span>Pengikut</span></div><div class="acc-stat"><b>'+(a.novel_count!==undefined?a.novel_count:list.length)+'</b><span>Novel</span></div><div class="acc-stat"><b>'+totalViews+'</b><span>Total Dibaca</span></div></div><div class="profile-actions">'+(isMe?'<button class="btn btn-ghost" onclick="go(\'akun\')">Ini Akun Saya</button>':'<button class="btn '+(following?"btn-pink":"btn-p")+'" onclick="toggleFollowAuthor(this)">'+(following?"✓ Mengikuti":"Ikuti")+'</button>')+'</div><div class="acc-sec"><div class="acc-sec-head"><h3>Novel oleh '+escHtml(a.display_name||a.username)+'</h3></div>'+(list.length?'<div class="grid">'+list.map(cardHTML).join("")+'</div>':'<p style="color:var(--muted)">Belum ada novel terbit.</p>')+'</div>'}
async function toggleFollowAuthor(btn){if(!authorPageData)return;let a=authorPageData.author;if(!currentUser||!currentAuthorId){openModal("loginModal");toast("Masuk dulu untuk mengikuti penulis.");return}if(a.id===currentAuthorId)return;if(toggleFollowAuthor._busy)return;toggleFollowAuthor._busy=true;let old=setBtnBusy(btn,'…');try{let r=await apiRequest("/api/follows/toggle",{method:"POST",body:JSON.stringify({author_id:a.id})});followedAuthors=r.followed?[...followedAuthors,a.id]:followedAuthors.filter(x=>x!==a.id);authorPageData.author.follower_count=r.follower_count;renderAuthorPage();toast(r.followed?"Kamu mengikuti "+(a.display_name||a.username):"Berhenti mengikuti "+(a.display_name||a.username))}catch(e){restoreBtn(btn,old);toast("Gagal: "+e.message)}finally{toggleFollowAuthor._busy=false}}
/* ===== Draf server + autosave (20 detik + sebelum tutup) ===== */
let draftDirty=false,draftSaveTimer=null;
function collectDraftForm(){let cur={title:(document.getElementById("fBagian")||{}).value||"",text:(document.getElementById("fNaskah")||{}).value||""};return{title:(document.getElementById("fJudul")||{}).value||"",synopsis:(document.getElementById("fSinopsis")||{}).value||"",genre:(document.getElementById("fGenre")||{}).value||"",content:{novel_status:(document.getElementById("fStatus")||{}).value||"Ongoing",chapters:draftBagian,currentPart:cur}}}
function draftSaveLabel(txt){let el=document.getElementById("draftSaveState");if(el)el.textContent=txt}
function markDraftDirty(){draftDirty=true;draftSaveLabel("Ada perubahan belum tersimpan...")}
async function saveServerDraft(){if(!draftDirty||!currentAuthorId)return;draftDirty=false;draftSaveLabel("Menyimpan...");let f=collectDraftForm();if(!f.title&&!f.synopsis&&!draftBagian.length&&!f.content.currentPart.text.trim()){draftSaveLabel("");return}try{let r=await apiRequest("/api/drafts",{method:"POST",body:JSON.stringify({id:serverDraftId,novel_id:null,title:f.title,synopsis:f.synopsis,genre:f.genre,content:f.content})});if(r&&r.id)serverDraftId=r.id;let now=new Date();draftSaveLabel("Tersimpan • "+String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"))}catch(e){draftDirty=true;draftSaveLabel("Gagal tersimpan — tersimpan lokal di perangkat ini.")}}
function initDraftAutosave(){["fJudul","fPenulis","fGenre","fSinopsis","fBagian","fNaskah"].forEach(id=>{let el=document.getElementById(id);if(el&&!el._draftHook){el._draftHook=true;el.addEventListener("input",markDraftDirty)}});if(!draftSaveTimer)draftSaveTimer=setInterval(saveServerDraft,20000);window.addEventListener("beforeunload",()=>{if(draftDirty&&currentAuthorId){try{let f=collectDraftForm();fetch(API_BASE+"/api/drafts",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+(_sess&&_sess.token||"")},body:JSON.stringify({id:serverDraftId,novel_id:null,title:f.title,synopsis:f.synopsis,genre:f.genre,content:f.content}),keepalive:true}).catch(()=>{})}catch(e){}}})}
async function loadServerDraft(id){try{let ds=await apiRequest("/api/drafts");let d=(ds||[]).find(x=>x.id===id);if(!d){toast("Draf tidak ditemukan.");return}serverDraftId=d.id;let c=d.content||{};document.getElementById("fJudul").value=d.title||"";document.getElementById("fGenre").value=d.genre||"";document.getElementById("fSinopsis").value=d.synopsis||"";if(c.novel_status)document.getElementById("fStatus").value=c.novel_status;draftBagian=Array.isArray(c.chapters)?c.chapters:[];localStorage.setItem("nara_draft_bagian",JSON.stringify(draftBagian));if(c.currentPart){document.getElementById("fBagian").value=c.currentPart.title||"";document.getElementById("fNaskah").value=c.currentPart.text||""}updateGenrePreview();countWords();renderBagianList();draftDirty=false;draftSaveLabel("Draf dimuat");go("tulis");toStep1();toast("Draf dibuka — lanjutkan menulis.")}catch(e){toast("Gagal memuat draf: "+e.message)}}
async function deleteServerDraft(id,btn){if(!confirm("Hapus draf ini?"))return;if(!busyTake('del-draft-'+id))return;let old=setBtnBusy(btn,'Menghapus…');try{await apiRequest("/api/drafts/"+encodeURIComponent(id),{method:"DELETE"});if(serverDraftId===id)serverDraftId=null;toast("Draf dihapus.");showLib("draf")}catch(e){restoreBtn(btn,old);toast("Gagal menghapus draf: "+e.message)}finally{busyDrop('del-draft-'+id)}}
/* ===== Akun: email + hubungkan Google (pemulihan kata sandi) ===== */
function linkGoogleAccount(){try{sessionStorage.setItem("nara_google_link","1")}catch(e){}loginWithGoogle()}
function openForgotHelp(){let b=document.getElementById("forgotHelp");if(b)b.classList.toggle("hidden")}

/* ===== VIP: segarkan vip_level/total_topup_rp/avatar_border/vip_next dari
   server sekali saat halaman dimuat. Dilewati bila URL mengandung ?code=
   (callback OAuth sedang jalan — handleGoogleCallback yang mengurus sesi).
   Bila /me gagal (mis. 401), apiRequest menangani seperti biasa. */
async function refreshVipSession(){if(!_sess||!_sess.token)return;if(location.search.indexOf('code=')!==-1)return;try{let me=await apiRequest('/api/auth/me');if(!me)return;let s=Object.assign({},_sess);if(typeof me.vip_level==='number')s.vip_level=me.vip_level;if(me.name_cover!==undefined){s.name_cover=me.name_cover||null;_myNameCover=s.name_cover}if(typeof me.total_topup_rp==='number')s.total_topup_rp=me.total_topup_rp;if(typeof me.avatar_border==='number')s.avatar_border=me.avatar_border;if(me.vip_next!==undefined)s.vip_next=me.vip_next;saveSession(s);let pg=document.getElementById('page-akun');if(pg&&!pg.classList.contains('hidden'))renderAccStats()}catch(e){}}
/* URUTAN PENTING: handleGoogleCallback() HARUS jalan SEBELUM routeInitial().
   Callback membaca ?code=/?state= secara sinkron di baris pertamanya; bila
   routeInitial jalan duluan, restore halaman terakhir (replaceRoute) akan
   menghapus query itu dan callback gagal diam-diam (tidak ada API, toast,
   atau penautan). */
captureRef();let _gcb=handleGoogleCallback();routeInitial();calcRoyalty();refreshVipSession();_gcb.then(()=>{fetchNovels();if(currentAuthorId){loadMyContracts();loadCoinBalance();loadMyLists().then(()=>{renderAll();showLib('bookmark')})}});if('serviceWorker' in navigator){try{navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update().catch(function(){});}).catch(function(){});}catch(e){}}loadSiteSettings();document.getElementById('banner')?.classList.add('is-loading');loadSiteBanners();loadSiteEvents();renderDots();goBanner(0);startBanner();showLib('bookmark');initDraftAutosave();
document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m){if(m.id==='writerModal')closeWriter();else if(m.id==='detailModal'||m.id==='readerModal')closeRouteModal(m.id);else closeModal(m.id)}}))
