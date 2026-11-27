/* ============================================================
   SB_Media — Novel: app.js
   Routing hash (#/), data Supabase-first dengan fallback demo,
   dan semua halaman: Beranda, Jelajahi, Detail, Baca, Tulis,
   Tentang, Pengaturan.
   ------------------------------------------------------------
   KEAMANAN: hanya anon key yang dipakai di browser. Jangan
   pernah menyimpan service_role key di file ini atau di
   localStorage. Status naskah hanya bisa diubah dari server.
   ============================================================ */
'use strict';

/* ---------- Util ---------- */
const $ = (sel, el) => (el || document).querySelector(sel);
const appEl = document.getElementById('app');
const modeBanner = document.getElementById('modeBanner');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function stars(rating) {
  let out = '';
  for (let i = 1; i <= 5; i++) {
    out += i <= Math.round(rating)
      ? '<span aria-hidden="true">&#9733;</span>'
      : '<span class="off" aria-hidden="true">&#9733;</span>';
  }
  return '<span class="stars" role="img" aria-label="Rating ' + rating + ' dari 5">' + out + '</span>';
}
function fmtNum(n) { return Number(n || 0).toLocaleString('id-ID'); }
function avgRating(novel) {
  const r = novel.reviews || [];
  if (!r.length) return 0;
  return r.reduce((a, b) => a + (b.rating || 0), 0) / r.length;
}
function coverStyle(hue) {
  return 'background:linear-gradient(150deg,hsl(' + hue + ',65%,42%),hsl(' + ((hue + 45) % 360) + ',70%,22%))';
}
function para(text) {
  return text.split(/\n\s*\n/).map(p => '<p>' + esc(p.trim()) + '</p>').join('');
}

/* ---------- Konfigurasi Supabase (config.js + Pengaturan) ---------- */
const LS_CONFIG_KEY = 'sbmedia_sb_config';
const LS_LOCAL_KEY = 'sbmedia_local_novels';
const LS_REVIEWS_KEY = 'sbmedia_local_reviews';
const LS_READS_KEY = 'sbmedia_local_reads';

function getConfig() {
  const base = window.SUPABASE_CONFIG || { url: '', anonKey: '' };
  try {
    const saved = JSON.parse(localStorage.getItem(LS_CONFIG_KEY) || 'null');
    if (saved && saved.url) return { url: saved.url, anonKey: saved.anonKey || '' };
  } catch (e) { /* abaikan localStorage rusak */ }
  return { url: (base.url || '').trim(), anonKey: (base.anonKey || '').trim() };
}
function isLive() {
  const c = getConfig();
  return !!(c.url && c.anonKey && window.supabase && window.supabase.createClient);
}
let sbClient = null;
function getClient() {
  if (!isLive()) return null;
  if (!sbClient) {
    const c = getConfig();
    sbClient = window.supabase.createClient(c.url, c.anonKey);
  }
  return sbClient;
}

/* ============================================================
   DATA DEMO — 6 novel contoh (tampil saat Supabase belum
   disambungkan). Setiap novel: 3 bab berisi teks sungguhan
   dan 2-3 ulasan contoh.
   ============================================================ */
const DEMO_NOVELS = [
  {
    id: 'demo-fantasi', title: 'Pedang Cahaya Arunika', author: 'Rania Kirana',
    genre: 'Fantasi', status: 'Berlanjut', hue: 265, reads: 12840,
    synopsis: 'Arunika, gadis desa yang bekerja sebagai pandai besi, menemukan pedang bercahaya di dalam reruntuhan kuno. Pedang itu memilihnya — dan sejak hari itu, kerajaan yang sedang berperang mengincar nyawanya.',
    chapters: [
      { id: 'demo-fantasi-b1', n: 1, title: 'Pedang di Reruntuhan',
        content: 'Arunika menghapus keringat di dahinya dengan punggung tangan yang sudah menghitam oleh abu tungku. Sudah tiga tahun ia bekerja di bengkel pandai besi milik pamannya, dan setiap hari rasanya sama saja: bunyi palu, percikan api, dan bau besi panas yang menempel di baju sampai malam. Namun hari itu berbeda, karena seorang pedagang tua datang membawa peta lusuh dan tawaran yang tidak masuk akal. Ia ingin Arunika menemaninya ke reruntuhan di utara desa, tempat yang selama ini dihindari semua orang karena katanya dihuni roh penjaga.\n\nArunika sebenarnya ingin menolak. Ia bukan petualang, ia hanya pandai besi yang tangannya lebih hafal palu daripada pedang. Tetapi pedagang itu menyebut nama ayahnya, seorang pandai besi yang hilang sepuluh tahun lalu di tempat yang sama, dan seketika kakinya terasa berat untuk melangkah pergi. Malam harinya, ketika desa sudah sepi dan hanya bunyi jangkrik yang terdengar, ia mengemasi perbekalan seadanya dan menyelipkan sebilah belati kecil di balik ikat pinggangnya.\n\nPerjalanan ke reruntuhan memakan waktu hampir seharian. Jalan setapaknya tertutup semak, dan semakin ke utara, udara terasa semakin dingin meski matahari masih tinggi. Pedagang itu berjalan di depan tanpa banyak bicara, hanya sesekali menoleh untuk memastikan Arunika masih mengikutinya. Ketika akhirnya mereka sampai di gerbang batu yang setengah roboh, Arunika merasakan sesuatu yang aneh: jantungnya berdetak lebih cepat, dan telapak tangannya terasa hangat tanpa sebab yang jelas.\n\nDi tengah reruntuhan itu, tertancap sebuah pedang di atas batu bundar. Bilahnya tidak berkarat sedikit pun, dan ketika Arunika mendekat, pedang itu memancarkan cahaya lembut berwarna keemasan. Pedagang tua itu tersenyum pahit dan berkata bahwa pedang itu sudah menunggu pemiliknya selama seratus tahun. Arunika mengulurkan tangan dengan ragu, dan begitu jemarinya menyentuh gagang pedang, cahaya itu menyebar ke seluruh tubuhnya seperti air hangat yang mengalir.\n\nSuara denting terdengar dari kejauhan, lalu tanah di bawah kaki mereka bergetar pelan. Dari balik pilar-pilar yang runtuh, muncul sosok-sosok berbaju zirah hitam yang matanya menyala merah. Pedagang itu menarik Arunika ke belakang dan berbisik agar ia tidak melepaskan pedang itu apa pun yang terjadi. Arunika menggenggam gagang pedang itu erat-erat, dan untuk pertama kalinya dalam hidupnya, ia merasa bahwa nasibnya tidak lagi ditentukan oleh orang lain.' },
      { id: 'demo-fantasi-b2', n: 2, title: 'Pilihan yang Tidak Bisa Ditolak',
        content: 'Prajurit-prajurit berbaju zirah hitam itu bergerak perlahan, seperti bayangan yang tidak terburu-buru karena tahu mangsanya tidak bisa lari. Arunika menahan napas dan menghitung jumlah mereka: enam orang, semuanya membawa pedang panjang yang ujungnya berasap tipis. Pedagang tua di sampingnya sudah gemetar, tetapi ia tetap berdiri di depan Arunika seperti perisai terakhir yang tersisa.\n\nSalah satu prajurit maju selangkah dan menyebut nama Arunika dengan suara yang berat dan dingin. Ia berkata bahwa pedang cahaya itu adalah milik kerajaan, dan siapa pun yang menyentuhnya harus dibawa menghadap raja. Arunika ingin tertawa mendengar itu, karena pedang itu sudah menunggu seratus tahun di tempat yang bahkan tidak ada di peta kerajaan, tetapi tawanya tertahan ketika ia melihat mata pedagang itu yang penuh ketakutan.\n\nKetika prajurit itu mengulurkan tangan untuk merebut pedang, cahaya keemasan dari bilah pedang tiba-tiba menyala lebih terang. Arunika tidak tahu apa yang ia lakukan — tubuhnya bergerak sendiri, mengangkat pedang dan menangkis serangan pertama dengan gerakan yang bahkan tidak pernah ia pelajari. Denting logam memenuhi reruntuhan, dan untuk sesaat, semua orang terdiam karena pedang seorang gadis pandai besi baru saja menahan pedang seorang prajurit kerajaan tanpa retak sedikit pun.\n\nPertarungan itu singkat tetapi terasa seperti seumur hidup. Arunika berhasil membuat para prajurit itu mundur, bukan karena ia lebih kuat, melainkan karena pedang itu seolah menuntun tangannya ke arah yang tepat. Ketika prajurit terakhir melarikan diri ke dalam hutan, pedagang tua itu terjatuh berlutut dan menangis. Ia mengaku bahwa ia adalah penjaga terakhir pedang itu, dan tugasnya selama ini adalah menunggu orang yang dipilih pedang, lalu membawanya pergi sebelum kerajaan menemukannya.\n\nMalam itu, di bawah langit yang dipenuhi bintang, Arunika akhirnya mengerti bahwa hidupnya yang tenang di bengkel sudah berakhir. Ia bisa memilih untuk kembali ke desa dan berpura-pura tidak pernah terjadi apa-apa, tetapi pedang itu tidak akan melepaskannya, dan kerajaan tidak akan berhenti mencarinya. Dengan suara yang masih bergetar, ia bertanya kepada pedagang tua itu ke mana mereka harus pergi, dan jawaban yang ia terima membuatnya terdiam: ke ibu kota, ke hadapan raja yang sama yang menginginkan pedang itu.' },
      { id: 'demo-fantasi-b3', n: 3, title: 'Jalan Menuju Ibu Kota',
        content: 'Pagi harinya, Arunika dan pedagang tua yang kini ia ketahui bernama Eko itu memulai perjalanan ke ibu kota dengan menyamar sebagai pedagang besi keliling. Mereka membawa gerobak berisi peralatan pandai besi, dan pedang cahaya itu disembunyikan di dasar gerobak, dibungkus kain tebal agar cahayanya tidak terlihat. Setiap kali melewati pos penjagaan, jantung Arunika berdegup kencang, takut ada prajurit yang mengenali wajahnya dari pengumuman yang mungkin sudah disebar.\n\nDi tengah perjalanan, mereka berhenti di sebuah desa kecil untuk beristirahat dan membeli perbekalan. Di warung makan, Arunika mendengar percakapan para pedagang tentang perang yang semakin memburuk di perbatasan utara. Raja dikabarkan sakit, dan para jenderal berebut kekuasaan sementara rakyat biasa yang menanggung akibatnya. Mendengar itu, Arunika mulai bertanya-tanya apakah pedang itu memilihnya bukan untuk berperang, melainkan untuk menghentikan perang itu sendiri.\n\nMalam harinya, ketika Eko sudah tertidur, Arunika duduk sendirian di dekat api unggun dan menatap pedang itu. Cahayanya yang lembut terasa menenangkan, berbeda sekali dengan senjata-senjata yang pernah ia tempa di bengkel pamannya. Ia teringat kata-kata ayahnya dulu, bahwa besi yang baik bukan yang paling tajam, melainkan yang paling jujur — besi yang ditempa untuk melindungi, bukan untuk melukai. Untuk pertama kalinya, ia merasa pedang itu bukan beban, melainkan tanggung jawab yang memang ditujukan padanya.\n\nKeesokan harinya, kabar buruk datang: sebuah rombongan prajurit kerajaan memasuki desa dan memeriksa setiap gerobak yang lewat. Arunika dan Eko tidak punya pilihan selain meninggalkan gerobak dan melarikan diri lewat hutan di belakang desa. Mereka berlari sampai napas terasa terbakar di dada, dan ketika akhirnya berhenti di tepi sungai, Arunika menyadari bahwa pedang itu masih ada di tangannya, cahayanya kini menyala lebih terang dari sebelumnya.\n\nDi seberang sungai, terlihat menara-menara ibu kota yang menjulang di kejauhan, diselimuti kabut pagi. Eko menunjuk ke arah menara tertinggi dan berkata bahwa di sanalah raja berada, dan di sanalah jawaban atas semua pertanyaan Arunika menanti. Arunika mengangguk pelan, mengencangkan genggaman pada pedang itu, dan melangkahkan kakinya ke dalam air sungai yang dingin. Perjalanan yang sebenarnya, ia sadari, baru saja dimulai.' }
    ],
    reviews: [
      { name: 'Dewi Lestari', rating: 5, comment: 'Baru tiga bab tapi dunianya sudah terasa hidup. Arunika bukan tokoh yang langsung hebat, dia belajar sambil jalan. Ditunggu bab berikutnya!', date: '20 Nov 2026' },
      { name: 'Fajar Nugroho', rating: 4, comment: 'Adegan pertarungannya enak dibaca, tidak bertele-tele. Semoga konflik kerajaannya digali lebih dalam lagi.', date: '22 Nov 2026' },
      { name: 'Sari Wulandari', rating: 5, comment: 'Pedang yang memilih pemiliknya itu klise, tapi penulis membawakannya dengan cara yang segar. Saya suka hubungan Arunika dan Eko.', date: '25 Nov 2026' }
    ]
  },
  {
    id: 'demo-romansa', title: 'Hujan di Ujung Senja', author: 'Sinta Maharani',
    genre: 'Romansa', status: 'Berlanjut', hue: 350, reads: 9840,
    synopsis: 'Nadia kembali ke kota kecil tempat ia dibesarkan untuk mengurus rumah peninggalan neneknya. Di sana ia bertemu lagi dengan Bima, cinta pertamanya, yang kini menjadi guru musik di sekolah yang dulu mereka datangi bersama.',
    chapters: [
      { id: 'demo-romansa-b1', n: 1, title: 'Rumah di Ujung Jalan',
        content: 'Hujan turun ketika bus yang ditumpangi Nadia memasuki kota kecil itu, dan bau tanah basah langsung menyambutnya begitu pintu bus terbuka. Sudah tujuh tahun ia tidak kembali ke sini, tujuh tahun sejak ia pergi ke ibu kota dengan koper besar dan janji pada dirinya sendiri untuk tidak menoleh ke belakang. Namun surat dari pengacara itu mengubah segalanya: neneknya telah tiada, dan rumah tua di ujung jalan kini menjadi miliknya.\n\nRumah itu berdiri di ujung jalan yang sama seperti dulu, dengan pagar kayu yang catnya sudah mengelupas dan pohon mangga besar di halaman depan. Nadia berdiri di depan pagar itu cukup lama, memandangi jendela-jendela yang gelap dan atap yang sebagian gentingnya sudah bergeser. Di dalam tasnya ada kunci rumah yang dikirim pengacara, dan di dalam dadanya ada perasaan campur aduk antara rindu dan rasa bersalah karena terlalu lama tidak pulang.\n\nBegitu pintu depan terbuka, aroma kayu tua dan buku-buku lama langsung menyergapnya. Semua masih seperti dulu: meja makan kayu jati, lemari piring yang pintunya sedikit miring, dan piano tua di sudut ruang tamu yang dulu sering dimainkan neneknya. Nadia menyentuh tuts piano itu dengan ujung jari, dan satu nada rendah terdengar pelan, seperti rumah itu sendiri yang sedang menyapanya kembali setelah sekian lama ditinggalkan.\n\nSore harinya, ketika Nadia sedang membersihkan debu di ruang tamu, terdengar ketukan di pintu depan. Di ambang pintu berdiri seorang laki-laki dengan payung basah dan senyum yang sangat ia kenal, meski wajahnya kini lebih dewasa dan rambutnya lebih pendek. Bima, cinta pertamanya semasa sekolah, tetangga yang dulu sering memanjat pohon mangga di halaman rumah ini bersamanya. Ia datang membawa sekotak kue dan kabar bahwa ia kini mengajar musik di sekolah lama mereka.\n\nPercakapan mereka malam itu berlangsung canggung sekaligus hangat, seperti dua orang yang saling mengenal tetapi sudah terlalu lama tidak bertemu. Bima bercerita tentang murid-muridnya, tentang piano sekolah yang sudah rusak, dan tentang betapa kota ini tidak banyak berubah. Nadia mendengarkan sambil sesekali melirik piano tua di sudut ruangan, dan tanpa sadar ia membayangkan bagaimana rasanya jika piano itu dimainkan lagi, di rumah ini, oleh dua orang yang dulu pernah bermimpi bersama.' },
      { id: 'demo-romansa-b2', n: 2, title: 'Lagu yang Tertinggal',
        content: 'Keesokan paginya, Nadia menemukan sebuah buku catatan bersampul cokelat di laci meja neneknya. Di dalamnya ada tulisan tangan neneknya yang rapi, berisi resep masakan, catatan keuangan, dan di halaman-halaman terakhir, lirik-lirik lagu yang tidak pernah ia dengar. Salah satu lirik itu ditulis dengan tinta yang berbeda, lebih baru, dan di bawahnya ada catatan kecil: untuk Nadia dan Bima, semoga kalian menemukan lagu ini lagi.\n\nNadia membawa buku itu ke sekolah tempat Bima mengajar, dan mereka membaca lirik itu bersama di ruang musik yang sepi. Bima mengambil gitar tua dari sudut ruangan dan mencoba memainkan melodi yang menurutnya cocok dengan lirik itu. Nada-nada pertama terdengar ragu, tetapi perlahan-lahan melodi itu menemukan bentuknya, dan Nadia merasa tenggorokannya tercekat karena lagu itu terasa seperti surat yang ditulis khusus untuk mereka berdua.\n\nSelama seminggu berikutnya, mereka menghabiskan sore hari di ruang musik itu, menyusun lagu demi lagu dari lirik-lirik nenek Nadia. Bima yang mengajari Nadia membaca not balok lagi, Nadia yang mengingatkan Bima pada melodi-melodi lama yang pernah mereka mainkan semasa sekolah. Di antara tawa dan perdebatan kecil tentang nada yang tepat, ada sesuatu yang pelan-pelan tumbuh kembali, sesuatu yang dulu pernah ada dan tidak pernah benar-benar hilang.\n\nNamun di tengah kehangatan itu, ada kenyataan yang menunggu Nadia di ibu kota: pekerjaannya, apartemennya, dan kehidupan yang sudah ia bangun selama tujuh tahun. Ia datang ke kota ini hanya untuk mengurus rumah dan menjualnya, bukan untuk tinggal. Setiap kali ia mengingat itu, dadanya terasa sesak, karena semakin lama ia di sini, semakin sulit membayangkan dirinya pergi lagi tanpa menoleh ke belakang.\n\nPada suatu sore yang hujan, ketika lagu mereka hampir selesai, Bima akhirnya bertanya dengan suara pelan apakah Nadia akan tetap tinggal. Nadia tidak langsung menjawab. Ia menatap jendela yang berembun dan mendengarkan bunyi hujan di atap sekolah, lalu berkata bahwa ia belum tahu, tetapi untuk pertama kalinya dalam tujuh tahun, ia merasa seperti sedang berada di rumah.' },
      { id: 'demo-romansa-b3', n: 3, title: 'Keputusan di Stasiun',
        content: 'Hari keberangkatan Nadia akhirnya tiba, dan stasiun kecil di kota itu dipenuhi kabut pagi. Ia sudah mengemasi kopernya, sudah berpamitan dengan tetangga, dan sudah menandatangani surat-surat yang diperlukan untuk rumah itu. Namun langkahnya terasa berat setiap kali ia mencoba berjalan menuju peron, seolah-olah kakinya sendiri tidak setuju dengan keputusan yang sudah ia buat semalam.\n\nBima datang tepat sebelum kereta berangkat, tanpa payung, bajunya basah oleh gerimis. Ia tidak membawa kue atau buku catatan kali ini, hanya sebuah kaset kecil berisi rekaman lagu yang mereka susun bersama. Ia menyerahkan kaset itu kepada Nadia dan berkata bahwa lagu itu milik mereka berdua, dan di mana pun Nadia berada, lagu itu akan selalu mengingatkannya bahwa ada tempat yang menunggunya pulang.\n\nDi dalam kereta, Nadia memejamkan mata dan mendengarkan lagu itu melalui earphone, dan untuk pertama kalinya ia membiarkan dirinya menangis tanpa menahan-nahan. Ia menangis bukan karena sedih semata, melainkan karena akhirnya ia mengerti apa yang selama ini ia cari di ibu kota dan tidak pernah ia temukan: perasaan menjadi bagian dari suatu tempat, dan seseorang yang mengenalnya bukan dari apa yang ia capai, melainkan dari siapa dirinya.\n\nKetika kereta berhenti di stasiun berikutnya, Nadia membuat keputusan yang mengejutkan dirinya sendiri. Ia turun dari kereta dengan kopernya, membeli tiket kembali ke kota kecil itu, dan mengirim pesan singkat kepada Bima: aku pulang, dan kali ini aku tidak akan pergi lagi tanpa alasan yang benar. Balasan Bima datang beberapa detik kemudian, hanya tiga kata, tetapi cukup untuk membuat Nadia tersenyum di tengah stasiun yang ramai: aku menunggumu.\n\nSore itu, ketika Nadia kembali berdiri di depan rumah tua di ujung jalan, hujan sudah berhenti dan langit senja berwarna jingga. Bima sudah menunggunya di depan pagar, dan piano tua di ruang tamu seolah sudah siap dimainkan lagi. Nadia tahu bahwa hidup di kota kecil ini tidak akan mudah, dan akan ada banyak hal yang harus ia bangun dari awal, tetapi untuk pertama kalinya dalam waktu yang lama, ia merasa bahwa ia sedang berjalan ke arah yang benar.' }
    ],
    reviews: [
      { name: 'Ayu Puspita', rating: 5, comment: 'Manis sekali. Lagu peninggalan nenek itu ide yang indah, saya sampai ikut terharu di bab kedua.', date: '18 Nov 2026' },
      { name: 'Rizky Ramadhan', rating: 4, comment: 'Ceritanya pelan tapi hangat, cocok dibaca sebelum tidur. Bima itu tokoh yang sabar banget.', date: '21 Nov 2026' }
    ]
  },
  {
    id: 'demo-misteri', title: 'Surat dari Rumah Tua', author: 'Dimas Prasetyo',
    genre: 'Misteri', status: 'Berlanjut', hue: 210, reads: 7620,
    synopsis: 'Raka, seorang jurnalis muda, menerima surat tanpa nama yang berisi kunci dan alamat sebuah rumah tua. Di dalam rumah itu ia menemukan arsip kasus orang hilang yang sudah tiga puluh tahun tidak terpecahkan.',
    chapters: [
      { id: 'demo-misteri-b1', n: 1, title: 'Surat Tanpa Nama',
        content: 'Amplop itu datang tanpa perangko dan tanpa nama pengirim, hanya alamat kantor redaksi yang ditulis dengan huruf tegak yang rapi. Raka menemukannya di atas meja kerjanya pada Senin pagi, di antara tumpukan surat pembaca dan undangan konferensi pers yang belum ia buka. Di dalam amplop itu ada selembar kertas tipis dan sebuah kunci kuningan yang sudah berkarat di ujungnya.\n\nKertas itu hanya berisi satu alamat dan satu kalimat: rumah di ujung Jalan Kenanga nomor tujuh, datanglah sendiri sebelum akhir bulan. Tidak ada penjelasan lain, tidak ada tanda tangan, tidak ada petunjuk tentang siapa pengirimnya. Raka yang sudah lima tahun bekerja sebagai jurnalis investigasi langsung merasakan firasat yang tidak enak, karena surat seperti ini biasanya berarti dua hal: seseorang ingin kebenaran terungkap, atau seseorang sedang menjebaknya.\n\nIa memeriksa arsip redaksi dan menemukan bahwa alamat itu pernah muncul dalam sebuah berita lama, hampir tiga puluh tahun yang lalu, tentang seorang gadis bernama Laras yang hilang dari rumah itu dan tidak pernah ditemukan. Kasus itu ditutup tanpa kesimpulan, dan keluarga Laras pindah dari kota itu tidak lama setelahnya. Raka merinding ketika menyadari bahwa tanggal pada berita itu sama persis dengan tanggal pada surat yang ia terima, hanya berbeda tiga puluh tahun.\n\nDengan perasaan campur aduk antara penasaran dan waspada, Raka memutuskan untuk pergi ke alamat itu pada sore harinya. Rumah di ujung Jalan Kenanga nomor tujuh ternyata masih berdiri, meski pagarnya sudah berkarat dan halamannya dipenuhi rumput liar. Jendela-jendelanya tertutup rapat dengan tirai yang sudah menguning, dan dari luar, rumah itu tampak seperti tidak berpenghuni selama puluhan tahun.\n\nKunci kuningan itu ternyata cocok dengan gembok pintu depan, dan begitu Raka mendorong pintu itu, engselnya berderit panjang seperti seseorang yang terbangun dari tidur yang sangat lama. Di dalam rumah, udara terasa dingin dan berdebu, tetapi semua perabot masih tertata rapi, seolah-olah penghuninya pergi begitu saja dan tidak pernah kembali. Di atas meja ruang tamu, ada setumpuk surat yang belum dibuka, dan surat yang paling atas ditujukan kepada Raka, dengan namanya ditulis dengan huruf yang sama persis seperti surat pertama.' },
      { id: 'demo-misteri-b2', n: 2, title: 'Arsip yang Disembunyikan',
        content: 'Surat kedua itu berisi daftar nama dan tanggal yang ditulis dengan sangat rapi, seperti catatan seorang arsiparis yang teliti. Raka membacanya berulang kali di bawah cahaya senter, karena listrik rumah itu sudah lama tidak menyala, dan setiap nama dalam daftar itu adalah orang yang pernah tinggal di rumah itu selama tiga puluh tahun terakhir. Di samping beberapa nama ada tanda silang kecil, dan di samping nama Laras ada tanda bintang yang dilingkari dua kali.\n\nDi ruang kerja di lantai atas, Raka menemukan lemari arsip yang terkunci, dan kunci kuningan yang sama ternyata juga membuka lemari itu. Di dalamnya ada puluhan map berisi potongan koran, foto-foto lama, dan catatan tangan tentang kasus orang hilang yang tidak pernah dimuat di media. Semakin dalam ia membaca, semakin jelas bahwa kasus Laras bukanlah kasus tunggal, melainkan bagian dari pola yang lebih besar yang melibatkan beberapa orang yang tinggal di rumah itu pada waktu yang berbeda.\n\nSalah satu foto menarik perhatiannya: foto keluarga yang diambil di halaman rumah itu, dan di antara orang-orang dalam foto itu ada seorang laki-laki yang wajahnya sangat mirip dengan wajah Raka sendiri. Raka membalik foto itu dan menemukan tulisan di belakangnya: ayah dan anak, musim panas terakhir. Jantung Raka berdegup kencang, karena ayahnya tidak pernah bercerita tentang rumah ini, dan tidak pernah menyebut nama Laras sama sekali.\n\nKetika malam semakin larut, Raka mendengar bunyi langkah kaki di lantai bawah, padahal ia yakin pintu depan sudah ia kunci dari dalam. Ia mematikan senternya dan bersembunyi di balik lemari, menahan napas sambil mendengarkan langkah itu naik ke tangga satu per satu. Langkah itu berhenti tepat di depan pintu ruang kerja, dan setelah hening yang terasa sangat lama, terdengar ketukan pelan tiga kali, lalu suara seorang perempuan yang memanggil namanya dengan lembut.\n\nRaka tidak berani menjawab. Ia menunggu sampai langkah itu menjauh dan bunyi pintu depan terdengar lagi, lalu ia keluar dari persembunyiannya dengan tangan gemetar. Di atas meja ruang kerja, ada secangkir teh yang masih hangat, padahal ia tidak pernah membuat teh sejak masuk ke rumah itu. Di bawah cangkir itu ada secarik kertas baru, berisi satu kalimat: kau sudah terlalu dekat, berhentilah sebelum kau menjadi nama berikutnya dalam daftar.' },
      { id: 'demo-misteri-b3', n: 3, title: 'Nama Berikutnya',
        content: 'Pagi harinya, Raka kembali ke kantor redaksi dengan map arsip yang ia bawa dari rumah itu, dan langsung memeriksa catatan lama tentang ayahnya. Ia menemukan bahwa ayahnya pernah menulis serangkaian artikel investigasi tentang rumah di Jalan Kenanga, tetapi artikel-artikel itu tidak pernah diterbitkan karena redaksi saat itu menganggap buktinya tidak cukup kuat. Di antara catatan ayahnya ada satu halaman yang digarisbawahi berkali-kali: rumah itu bukan tempat kejadian, rumah itu adalah pesannya.\n\nRaka mulai memahami bahwa daftar nama itu bukanlah daftar korban semata, melainkan daftar orang-orang yang pernah mencoba mengungkap kebenaran tentang rumah itu. Setiap nama yang diberi tanda silang adalah orang yang berhenti di tengah jalan, entah karena takut, karena diancam, atau karena sesuatu yang lebih buruk. Nama Laras yang diberi tanda bintang adalah nama pertama, dan nama Raka sendiri ternyata sudah tertulis di halaman terakhir daftar itu, dengan tinta yang masih segar.\n\nIa menemui seorang pensiunan polisi yang pernah menangani kasus Laras tiga puluh tahun lalu, dan dari percakapan itu ia mendapat petunjuk penting: ada ruang bawah tanah di rumah itu yang tidak ada dalam denah resmi, dan ruang itu hanya bisa dimasuki lewat pintu tersembunyi di balik lemari arsip. Polisi itu memperingatkan Raka untuk tidak pergi sendirian, tetapi Raka tahu bahwa jika ia membawa orang lain, ia mungkin tidak akan pernah mendapat kesempatan kedua.\n\nMalam itu, Raka kembali ke rumah tua itu dengan membawa kamera, senter cadangan, dan perekam suara. Ia menemukan pintu tersembunyi itu persis seperti yang diceritakan, dan di baliknya ada tangga sempit yang menurun ke dalam kegelapan. Udara di bawah tanah terasa jauh lebih dingin, dan dinding-dindingnya dipenuhi coretan nama dan tanggal, seperti orang-orang yang pernah berada di sana ingin memastikan bahwa mereka pernah ada.\n\nDi ujung ruangan bawah tanah itu, ada sebuah meja kecil dengan sebuah kotak kayu di atasnya. Di dalam kotak itu ada surat terakhir, ditulis oleh Laras sendiri, dan begitu Raka membaca kalimat pertama surat itu, semua kepingan teka-teki yang ia kumpulkan selama ini akhirnya mulai menyatu menjadi satu gambaran yang utuh — dan gambaran itu jauh lebih mengerikan daripada yang pernah ia bayangkan.' }
    ],
    reviews: [
      { name: 'Bagas Wicaksono', rating: 5, comment: 'Misterinya dibangun pelan tapi pasti. Daftar nama itu bikin merinding, saya langsung lanjut ke bab berikutnya tanpa jeda.', date: '19 Nov 2026' },
      { name: 'Larasati Putri', rating: 4, comment: 'Suasananya dapat banget, rumah tuanya terasa nyata. Semoga jawabannya tidak mengecewakan di bab-bab akhir.', date: '23 Nov 2026' },
      { name: 'Andi Kurniawan', rating: 5, comment: 'Jurnalis sebagai tokoh utama itu pilihan yang pas, jadi penyelidikannya terasa masuk akal. Ditunggu kelanjutannya!', date: '26 Nov 2026' }
    ]
  }
];

/* Novel demo 4-6 ditambahkan ke array yang sama. */
DEMO_NOVELS.push(
  {
    id: 'demo-horor', title: 'Lorong Gelap Asrama', author: 'Maya Anggraini',
    genre: 'Horor', status: 'Berlanjut', hue: 150, reads: 15400,
    synopsis: 'Sinta pindah ke asrama sekolah baru di pinggir hutan. Kamar 13 yang katanya kosong ternyata berpenghuni — dan penghuninya mulai memanggil namanya setiap tengah malam.',
    chapters: [
      { id: 'demo-horor-b1', n: 1, title: 'Kamar Nomor 13',
        content: 'Asrama itu berdiri di pinggir hutan pinus, jauh dari jalan raya, dan bangunannya tampak lebih tua daripada yang terlihat di brosur sekolah. Sinta turun dari mobil ayahnya dengan koper besar dan perasaan yang sulit dijelaskan: separuh bersemangat karena akhirnya bisa tinggal sendiri, separuh lagi tidak nyaman karena udara di sekitar asrama terasa lebih dingin daripada di tempat lain.\n\nIbu asrama yang menyambutnya adalah seorang perempuan paruh baya bernama Bu Ratna, yang senyumnya ramah tetapi matanya tidak pernah benar-benar tersenyum. Ia menyerahkan kunci kamar dan menjelaskan peraturan asrama dengan suara yang tenang: lampu lorong dimatikan pukul sepuluh malam, tidak boleh keluar kamar setelah itu, dan yang paling penting, jangan pernah mengetuk pintu kamar nomor tiga belas.\n\nSinta mendapat kamar nomor dua belas, tepat di sebelah kamar yang dilarang itu. Ketika ia membuka pintu kamarnya, ia menemukan ruangan yang bersih tetapi terasa sempit, dengan satu jendela kecil yang menghadap ke hutan. Dari jendela itu, ia bisa melihat pepohonan pinus yang bergoyang pelan, dan di antara pepohonan itu, ia merasa seperti ada sesuatu yang sedang memperhatikannya.\n\nMalam pertama di asrama, Sinta terbangun sekitar pukul dua dini hari karena mendengar bunyi ketukan pelan dari dinding kamarnya. Ketukan itu berirama, tiga kali, berhenti, lalu tiga kali lagi, seperti seseorang yang sedang mencoba berkomunikasi. Sinta menahan napas dan mendengarkan, dan ketukan itu berhenti begitu saja ketika ia berani bertanya dengan suara pelan siapa di sana.\n\nKeesokan paginya, ketika Sinta bertanya kepada teman sekamarnya tentang bunyi ketukan itu, wajah teman itu langsung pucat. Ia bercerita bahwa kamar nomor tiga belas sudah kosong selama tiga tahun, sejak seorang siswi bernama Nisa menghilang tanpa jejak, dan sejak saat itu, setiap siswi yang tinggal di kamar dua belas selalu mendengar ketukan yang sama pada malam pertama mereka. Sinta mencoba menganggap cerita itu hanya kebetulan dan sugesti belaka, tetapi sepanjang hari itu ia tidak bisa berhenti memikirkan ketukan tersebut, dan setiap kali ia melewati pintu kamar nomor tiga belas, ia merasa udara di sekitarnya menjadi lebih dingin daripada di bagian lorong yang lain.' },
      { id: 'demo-horor-b2', n: 2, title: 'Suara dari Balik Dinding',
        content: 'Malam kedua, ketukan itu kembali, tetapi kali ini lebih jelas dan lebih dekat, seolah-olah berasal dari dalam dinding kamarnya sendiri. Sinta menyalakan lampu belajarnya dan menempelkan telinganya ke dinding, dan yang ia dengar bukanlah ketukan biasa, melainkan suara yang sangat pelan, seperti seseorang yang sedang berbisik dari balik dinding. Suara itu menyebut namanya, berulang kali, dengan nada yang hampir seperti nyanyian.\n\nDengan tangan gemetar, Sinta mengambil ponselnya dan merekam suara itu, tetapi ketika ia memutar ulang rekaman itu keesokan paginya, yang terdengar hanyalah bunyi statis dan dengung listrik. Teman sekamarnya yang mendengar cerita itu menyarankan agar Sinta melapor kepada Bu Ratna, tetapi Sinta ragu, karena ia takut dianggap mengada-ada dan dicap sebagai siswi baru yang terlalu penakut.\n\nDi perpustakaan sekolah, Sinta mencari arsip tentang Nisa, siswi yang menghilang tiga tahun lalu. Ia menemukan satu artikel lama di majalah sekolah yang menyebutkan bahwa Nisa adalah siswi yang pendiam dan suka menulis puisi, dan puisi terakhirnya ditemukan di meja kamarnya, berisi baris-baris tentang lorong gelap dan pintu yang tidak pernah terbuka. Artikel itu tidak menjelaskan apa yang terjadi pada Nisa, hanya menyebutkan bahwa kasusnya ditutup karena tidak ditemukan bukti apa pun.\n\nMalam ketiga, suara bisikan itu berubah menjadi lebih jelas, dan kali ini Sinta bisa mendengar kata-katanya: tolong bukakan pintunya. Sinta menatap pintu kamar nomor tiga belas dari lorong yang gelap, dan untuk pertama kalinya ia menyadari bahwa pintu itu tidak memiliki lubang kunci, hanya gagang pintu yang sudah berkarat. Ia melangkah mendekat dengan jantung berdegup kencang, dan ketika tangannya hampir menyentuh gagang pintu itu, lampu lorong tiba-tiba menyala sendiri.\n\nBu Ratna berdiri di ujung lorong dengan wajah yang sangat serius, dan dengan suara yang tegas ia menyuruh Sinta kembali ke kamarnya. Namun sebelum Sinta berbalik, ia sempat melihat sesuatu yang membuatnya tidak bisa tidur semalaman: dari bawah pintu kamar nomor tiga belas, ada bayangan kaki yang bergerak pelan, seolah-olah seseorang di dalam kamar itu sedang berjalan mondar-mandir menunggu pintu dibuka.' },
      { id: 'demo-horor-b3', n: 3, title: 'Puisi Terakhir Nisa',
        content: 'Keesokan harinya, Sinta memberanikan diri untuk bertanya langsung kepada Bu Ratna tentang Nisa, dan jawaban yang ia terima jauh dari yang ia harapkan. Bu Ratna bercerita bahwa Nisa bukanlah siswi yang menghilang, melainkan siswi yang memilih untuk tidak pernah keluar dari kamar itu, karena ia merasa lebih aman di dalam daripada di luar. Cerita itu terdengar aneh, tetapi cara Bu Ratna menceritakannya dengan mata yang berkaca-kaca membuat Sinta percaya bahwa ada bagian dari cerita itu yang benar.\n\nDi ruang arsip sekolah, Sinta menemukan buku puisi Nisa yang asli, dan di halaman terakhirnya ada puisi yang belum pernah dimuat di majalah sekolah. Puisi itu bercerita tentang seorang gadis yang terjebak di antara dua dunia, dan hanya bisa bebas jika ada seseorang yang berani membacakan puisinya dengan suara keras di depan pintu kamarnya. Sinta membaca puisi itu berulang kali sampai ia hafal, meski setiap baitnya membuat bulu kuduknya berdiri.\n\nMalam itu, tepat pukul dua belas, Sinta berdiri di depan pintu kamar nomor tiga belas dengan buku puisi itu di tangannya. Lorong asrama gelap dan sepi, dan hanya bunyi detak jam dinding yang terdengar. Dengan suara yang bergetar, ia mulai membacakan puisi Nisa, bait demi bait, dan setiap bait yang ia baca, udara di lorong itu terasa semakin dingin, tetapi ketukan dari dalam kamar itu semakin pelan, seolah-olah seseorang di dalamnya sedang mendengarkan dengan tenang.\n\nKetika Sinta sampai pada bait terakhir, gagang pintu kamar itu bergerak sendiri, pelan sekali, lalu berhenti. Sinta menahan napas dan menunggu, tetapi pintu itu tidak terbuka. Yang terjadi justru sebaliknya: dari dalam kamar terdengar suara seorang perempuan yang mengucapkan terima kasih dengan sangat pelan, lalu keheningan yang panjang menyelimuti lorong itu seperti selimut yang akhirnya menutupi sesuatu yang sudah lama tidak bisa tidur.\n\nPagi harinya, ketika Sinta terbangun, ia merasa kamar asramanya terasa berbeda — lebih hangat, lebih tenang, dan ketukan itu tidak pernah terdengar lagi. Namun di atas meja belajarnya ada secarik kertas yang tidak ia ingat pernah ia letakkan di sana, berisi satu baris tulisan tangan yang sangat ia kenal dari buku puisi Nisa: terima kasih sudah membacakannya, sekarang giliranmu yang menulis.' }
    ],
    reviews: [
      { name: 'Rina Marlina', rating: 5, comment: 'Seramnya pas, tidak berlebihan. Ketukan tiga kali itu bikin saya tidak berani baca sendirian tengah malam!', date: '17 Nov 2026' },
      { name: 'Yoga Pratama', rating: 4, comment: 'Atmosfer asramanya kuat banget. Semoga misteri Nisa benar-benar terjawab, jangan digantung.', date: '24 Nov 2026' }
    ]
  },
  {
    id: 'demo-komedi', title: 'Kantor Ajaib Pak Darto', author: 'Agus Wijaya',
    genre: 'Komedi', status: 'Tamat', hue: 45, reads: 11200,
    synopsis: 'Darto, pegawai biasa yang selalu datang terlambat, tiba-tiba diangkat menjadi kepala kantor cabang yang bangunannya menyimpan rahasia: semua peralatan kantor di sana bisa bicara dan punya pendapat sendiri.',
    chapters: [
      { id: 'demo-komedi-b1', n: 1, title: 'Promosi yang Salah Alamat',
        content: 'Darto yakin ada yang salah ketika surat promosi itu sampai di mejanya, karena selama sepuluh tahun bekerja di perusahaan itu, prestasi terbesarnya hanyalah tidak pernah ketahuan tidur siang di gudang arsip. Namun surat itu jelas-jelas menyebut namanya, lengkap dengan gelar barunya: Kepala Kantor Cabang Cempaka, efektif mulai Senin depan. Darto membaca surat itu tiga kali, lalu menelepon bagian personalia untuk memastikan bahwa mereka tidak salah kirim.\n\nBagian personalia menjawab dengan suara yang sangat yakin bahwa tidak ada kesalahan, dan bahkan menambahkan bahwa kantor cabang Cempaka sudah lama menunggu pemimpin baru. Darto tidak berani bertanya lebih jauh, karena ia takut kalau ia bertanya terlalu banyak, mereka akan sadar bahwa mereka memang salah orang dan promosi itu akan dibatalkan. Maka pada Senin pagi, dengan kemeja terbaiknya yang sudah tiga tahun tidak ia pakai, Darto berangkat ke kantor cabang Cempaka.\n\nKantor cabang itu ternyata berada di ujung kota, di sebuah bangunan tua yang catnya sudah mengelupas dan papan namanya miring ke kiri. Di dalam, hanya ada lima pegawai yang menyambutnya dengan tatapan campur aduk antara harapan dan keputusasaan. Seorang pegawai bernama Sari menjelaskan bahwa kantor itu sudah tiga bulan tidak punya kepala, dan selama itu pula semua pekerjaan menumpuk karena tidak ada yang berani mengambil keputusan.\n\nKetika Darto duduk di kursi kepala kantor untuk pertama kalinya, ia mendengar suara pelan yang berkata selamat datang, Pak. Darto menoleh ke kanan dan ke kiri, tetapi tidak ada siapa-siapa di ruangan itu selain dirinya. Ia mengira ia berhalusinasi karena kurang tidur, sampai suara itu terdengar lagi, kali ini dari arah meja, dan dengan sangat sopan memperkenalkan diri sebagai Budi, mesin fotokopi yang sudah bekerja di kantor itu selama dua puluh tahun.\n\nDarto terdiam cukup lama sebelum akhirnya menjawab, dan percakapan pertamanya dengan sebuah mesin fotokopi itu berlangsung lebih masuk akal daripada kebanyakan rapat yang pernah ia ikuti. Budi menjelaskan bahwa semua peralatan kantor di cabang Cempaka bisa bicara, dan mereka sudah lama menunggu seorang kepala kantor yang mau mendengarkan. Darto mengangguk pelan, lalu bertanya satu hal yang paling penting: apakah mesin fotokopi itu juga bisa membuatkan kopi, karena ia sangat membutuhkan kopi saat itu juga.' },
      { id: 'demo-komedi-b2', n: 2, title: 'Rapat dengan Mesin Fotokopi',
        content: 'Rapat pertama Darto sebagai kepala kantor berlangsung di ruang rapat yang kursinya sudah berderit dan papan tulisnya sudah tidak bisa dihapus dengan bersih. Yang membuat rapat itu berbeda dari rapat-rapat sebelumnya adalah pesertanya: selain lima pegawai manusia, ada Budi si mesin fotokopi, Lilis si printer yang suka mengeluh, dan Pak Komputer yang hanya mau bicara lewat pesan error yang muncul di layarnya.\n\nMasalah pertama yang dibahas adalah tumpukan laporan yang belum selesai selama tiga bulan. Sari menjelaskan bahwa laporan itu tidak bisa selesai karena printer selalu macet setiap kali ada yang mencetak lebih dari sepuluh halaman. Lilis si printer langsung membela diri dengan suara yang melengking, mengatakan bahwa ia macet karena tidak ada yang pernah membersihkan rolnya, dan ia sudah meminta tolong selama berbulan-bulan tetapi tidak ada yang mendengarkan.\n\nDarto yang selama ini selalu menghindari konflik di kantor, tiba-tiba menemukan dirinya menjadi penengah antara manusia dan mesin. Ia memutuskan bahwa mulai hari itu, setiap Jumat sore akan ada waktu perawatan peralatan, dan sebagai gantinya, peralatan kantor berjanji untuk tidak mogok di tengah pekerjaan penting. Kesepakatan itu disambut dengan tepuk tangan dari para pegawai dan bunyi bip gembira dari Budi.\n\nNamun masalah kedua jauh lebih rumit: kantor pusat mengirim surat yang meminta laporan keuangan cabang Cempaka dalam waktu dua hari, padahal data keuangan itu tersimpan di dalam Pak Komputer yang sudah tiga hari tidak mau menyala. Darto mendekati Pak Komputer dengan hati-hati dan bertanya apa yang sebenarnya terjadi, dan di layar muncul pesan: saya lelah, saya butuh istirahat, dan saya tidak mau bekerja dengan orang yang tidak pernah mengucapkan terima kasih.\n\nDarto menatap pesan itu cukup lama, lalu melakukan sesuatu yang tidak pernah dilakukan kepala kantor sebelumnya: ia mengucapkan terima kasih kepada Pak Komputer, kepada Budi, kepada Lilis, dan kepada semua pegawai yang hadir. Keesokan paginya, Pak Komputer menyala dengan sendirinya, dan laporan keuangan itu tercetak dengan rapi sebelum tenggat waktu. Darto mulai berpikir bahwa mungkin, hanya mungkin, ia memang orang yang tepat untuk kantor ini.' },
      { id: 'demo-komedi-b3', n: 3, title: 'Kantor Terbaik Se-Kota',
        content: 'Enam bulan setelah Darto menjadi kepala kantor, cabang Cempaka berubah total dan menjadi bahan pembicaraan di seluruh perusahaan. Laporan selalu selesai tepat waktu, pegawai datang dengan semangat, dan bahkan peralatan kantor bekerja lebih baik dari sebelumnya. Kantor pusat yang awalnya tidak pernah memperhatikan cabang itu, tiba-tiba mengirim tim penilai untuk mencari tahu rahasia di balik perubahan tersebut.\n\nTim penilai itu datang dengan kuesioner dan kamera, dan mereka mewawancarai semua pegawai tentang apa yang membuat kantor itu berbeda. Para pegawai menjawab dengan jujur bahwa yang berubah bukanlah gedungnya atau gajinya, melainkan cara kepala kantor mereka mendengarkan semua orang, termasuk peralatan kantor yang selama ini dianggap tidak punya perasaan. Tim penilai itu mencatat jawaban itu dengan wajah bingung, karena mereka tidak pernah mendengar jawaban seperti itu sebelumnya.\n\nPada hari pengumuman, kantor cabang Cempaka dinyatakan sebagai kantor terbaik se-kota, dan Darto diminta naik ke panggung untuk memberikan pidato. Dengan gugup, ia naik ke panggung dan mengucapkan terima kasih kepada semua pegawai, kepada Budi, Lilis, dan Pak Komputer, yang namanya membuat seluruh hadirin tertawa karena mengira Darto sedang bercanda. Darto hanya tersenyum, karena ia tahu bahwa yang ia katakan adalah kebenaran.\n\nSetelah acara itu, Darto kembali ke kantornya dan menemukan sebuah catatan kecil di mejanya, ditulis dengan huruf yang tercetak rapi seperti hasil printer: terima kasih sudah mendengarkan kami, Pak. Sekarang kami akan bekerja lebih keras lagi, karena kami akhirnya merasa menjadi bagian dari kantor ini. Darto menyimpan catatan itu di laci mejanya, di samping surat promosi yang dulu ia kira salah alamat.\n\nMalam itu, ketika semua pegawai sudah pulang dan kantor sudah sepi, Darto duduk di kursinya dan menatap ruangan yang dulu terasa asing baginya. Ia menyadari bahwa promosi itu bukanlah kesalahan, melainkan kesempatan yang datang kepada orang yang tepat pada waktu yang tepat. Dan untuk pertama kalinya dalam sepuluh tahun bekerja, Darto merasa bahwa ia benar-benar berada di tempat yang seharusnya.' }
    ],
    reviews: [
      { name: 'Tono Sudrajat', rating: 5, comment: 'Ngakak dari bab pertama. Mesin fotokopi yang bisa ngomong itu ide paling lucu yang pernah saya baca tahun ini.', date: '15 Nov 2026' },
      { name: 'Fitri Handayani', rating: 5, comment: 'Ringan, lucu, tapi ada pesannya soal mendengarkan orang lain. Saya baca sampai tamat dalam sekali duduk.', date: '20 Nov 2026' },
      { name: 'Eko Saputra', rating: 4, comment: 'Komedinya konsisten sampai akhir. Cocok buat yang lagi penat kerja dan butuh bacaan yang bikin senyum.', date: '27 Nov 2026' }
    ]
  },
  {
    id: 'demo-aksi', title: 'Pelari Malam Jakarta', author: 'Raka Firmansyah',
    genre: 'Aksi', status: 'Berlanjut', hue: 0, reads: 18900,
    synopsis: 'Arif, kurir malam di Jakarta, tanpa sengaja membawa paket yang berisi bukti kejahatan besar. Sejak malam itu, ia diburu di jalanan kota yang tidak pernah tidur.',
    chapters: [
      { id: 'demo-aksi-b1', n: 1, title: 'Paket Terakhir Malam Itu',
        content: 'Jakarta pada pukul dua dini hari tidak pernah benar-benar sepi, dan Arif sudah hafal betul irama kota itu dari atas motornya. Lampu-lampu jalan, klakson yang sesekali terdengar, dan aroma hujan yang baru saja reda menjadi latar dari pekerjaannya sebagai kurir malam. Sudah tiga tahun ia mengantar paket ke seluruh penjuru kota, dan ia bangga karena tidak pernah sekalipun terlambat, tidak peduli seberapa jauh alamatnya atau seberapa buruk cuacanya.\n\nMalam itu, pesanan terakhirnya datang dari sebuah nomor yang tidak dikenal, dengan alamat penjemputan di sebuah gang sempit di daerah kota tua. Pengirimnya adalah seorang laki-laki tua yang terburu-buru, dan ia menyerahkan sebuah tas kecil berwarna hitam dengan pesan yang sangat jelas: antar tas ini ke alamat yang tertera, jangan dibuka, jangan berhenti di tengah jalan, dan jangan bicara dengan siapa pun tentang tas ini. Arif mengangguk tanpa banyak bertanya, karena dalam pekerjaannya, pertanyaan yang terlalu banyak hanya akan memperlambat pengiriman.\n\nNamun di tengah perjalanan, Arif merasakan ada yang tidak beres. Sebuah mobil hitam mengikutinya sejak ia keluar dari gang itu, menjaga jarak tetapi tidak pernah hilang dari kaca spionnya. Arif mencoba mengubah rute, masuk ke jalan-jalan kecil yang hanya ia hafal karena sudah bertahun-tahun mengantar paket di kota ini, tetapi mobil itu tetap mengikutinya dengan sabar, seperti pemburu yang tahu bahwa mangsanya tidak bisa lari selamanya.\n\nKetika Arif berhenti di lampu merah, dua orang laki-laki berbadan besar turun dari mobil itu dan berjalan ke arahnya. Arif tidak menunggu mereka sampai di dekatnya; ia langsung memutar gas motornya dan melaju menembus lampu merah, dengan jantung yang berdegup kencang dan tas hitam itu yang terasa semakin berat di punggungnya. Ia tidak tahu apa isi tas itu, tetapi ia tahu satu hal dengan pasti: apa pun isinya, ada orang yang sangat menginginkannya kembali.\n\nArif melarikan diri ke arah jembatan layang yang sedang sepi, dan di sana ia berhenti sejenak untuk mengatur napas dan memeriksa tas itu dari luar. Tas itu terkunci dengan gembok kecil, dan di sudutnya ada label yang hampir terlepas, bertuliskan satu kata yang membuat darahnya terasa dingin: bukti. Saat itulah Arif menyadari bahwa malam ini bukan malam biasa, dan pekerjaannya sebagai kurir mungkin baru saja berubah menjadi sesuatu yang jauh lebih berbahaya.' },
      { id: 'demo-aksi-b2', n: 2, title: 'Jalanan yang Tidak Pernah Tidur',
        content: 'Arif memutuskan untuk tidak langsung mengantar tas itu ke alamat tujuan, karena ia tidak tahu apakah alamat itu aman atau justru jebakan. Sebagai gantinya, ia pergi ke tempat satu-satunya yang ia percaya: sebuah warung kopi kecil di bawah jembatan yang buka dua puluh empat jam, tempat para pengemudi ojek dan kurir malam biasa berkumpul. Di sana, ia bertemu dengan teman lamanya, Dedi, yang sudah sepuluh tahun bekerja sebagai kurir dan mengenal seluk-beluk jalanan Jakarta lebih baik daripada siapa pun.\n\nDedi mendengarkan cerita Arif dengan wajah yang semakin serius, lalu ia membuka ponselnya dan menunjukkan sebuah berita yang baru saja terbit: seorang pejabat tinggi dikabarkan sedang dicari oleh penyidik karena kasus penggelapan dana yang sangat besar, dan barang bukti utama dalam kasus itu hilang dari gudang penyimpanan pada malam yang sama. Dedi menatap tas hitam itu dan berkata dengan suara pelan bahwa Arif mungkin sedang membawa barang bukti yang dicari oleh banyak orang, baik yang baik maupun yang jahat.\n\nTidak lama setelah itu, dua mobil hitam lainnya berhenti di depan warung kopi itu, dan Arif tahu bahwa ia harus pergi sekarang juga. Dedi memberinya kunci motor cadangannya dan menunjukkan jalan tikus yang bisa membawanya ke arah timur kota tanpa melewati jalan utama. Arif mengucapkan terima kasih dengan singkat, lalu melaju ke dalam kegelapan dengan tas itu yang masih terikat erat di punggungnya.\n\nPengejaran itu berlangsung hampir satu jam, melewati gang-gang sempit, pasar malam yang baru saja tutup, dan jembatan-jembatan kecil yang hanya cukup untuk satu motor. Arif mengandalkan hafalannya tentang jalanan kota, berbelok di tempat-tempat yang tidak terpeta, dan beberapa kali hampir tertangkap ketika mobil-mobil itu mencoba memotong jalannya. Namun setiap kali ia merasa terjebak, ia selalu menemukan jalan keluar, karena kota ini adalah rumahnya, dan ia mengenal setiap sudutnya.\n\nKetika akhirnya Arif berhasil melepaskan diri, ia berhenti di sebuah taman kecil yang sepi dan memeriksa ponselnya. Ada satu pesan baru dari nomor yang tidak dikenal, berisi alamat baru dan perintah untuk mengantar tas itu ke sana sebelum matahari terbit. Arif menatap pesan itu cukup lama, lalu ia menyadari bahwa ia tidak bisa lagi mempercayai siapa pun, bahkan pengirim pesan itu. Mulai malam ini, ia harus memutuskan sendiri ke mana tas itu harus pergi.' },
      { id: 'demo-aksi-b3', n: 3, title: 'Keputusan di Jembatan',
        content: 'Menjelang subuh, Arif berdiri di atas jembatan layang yang sama dengan tempat ia berhenti pertama kali, dan menatap kota Jakarta yang mulai terbangun. Lampu-lampu jalan satu per satu padam, kendaraan mulai ramai, dan di kejauhan, matahari mulai muncul di balik gedung-gedung tinggi. Di tangannya ada tas hitam itu, dan di kepalanya ada dua pilihan yang sama-sama berbahaya: mengantar tas itu kepada orang yang memerintahkannya, atau menyerahkannya kepada pihak yang benar-benar berhak menerimanya.\n\nArif teringat pada ayahnya yang dulu juga bekerja sebagai kurir, dan pesan yang selalu diulang ayahnya: paket yang kita antar bukan sekadar barang, melainkan kepercayaan seseorang. Jika kepercayaan itu disalahgunakan, maka kita ikut bertanggung jawab atas akibatnya. Kata-kata itu terngiang di kepalanya, dan untuk pertama kalinya, Arif merasa bahwa pekerjaannya bukan sekadar mengantar barang dari satu tempat ke tempat lain, melainkan menjaga kepercayaan itu tetap utuh.\n\nIa mengambil keputusan: ia akan mengantar tas itu ke kantor penyidik yang alamatnya ia ketahui dari berita yang ditunjukkan Dedi, bukan ke alamat yang dikirim oleh nomor tak dikenal itu. Keputusan itu berarti ia harus melewati jalanan yang dijaga oleh orang-orang yang memburunya, tetapi ia sudah tidak peduli lagi, karena ia tahu bahwa jika ia menyerahkan tas itu kepada orang yang salah, maka kebenaran akan hilang selamanya.\n\nPerjalanan terakhir itu adalah yang paling menegangkan. Arif melaju dengan kecepatan penuh, melewati lampu merah, berbelok tajam di tikungan, dan sesekali melihat mobil-mobil hitam itu muncul kembali di kaca spionnya. Namun kali ini ia tidak lari tanpa tujuan; ia lari menuju satu tempat yang jelas, dan tujuan itu memberinya keberanian yang tidak ia miliki sebelumnya. Ketika gedung kantor penyidik akhirnya terlihat di ujung jalan, Arif menghela napas panjang dan memacu motornya lebih kencang.\n\nIa tiba di gerbang kantor itu tepat ketika matahari terbit sepenuhnya, dengan tas hitam itu masih utuh di punggungnya dan napas yang tersengal-sengal. Petugas keamanan yang berjaga menatapnya dengan curiga, tetapi ketika Arif menyebutkan isi tas itu dan menunjukkan label bukti yang ada di sudutnya, wajah petugas itu langsung berubah serius. Arif menyerahkan tas itu dengan tangan yang masih gemetar, dan ketika tas itu akhirnya berpindah tangan, ia merasa beban yang selama ini ia pikul semalaman akhirnya terangkat, meski ia tahu bahwa ceritanya belum berakhir di sini.' }
    ],
    reviews: [
      { name: 'Joko Susilo', rating: 5, comment: 'Deg-degan dari awal sampai akhir. Adegan kejar-kejaran di gang Jakarta itu terasa nyata banget, seperti nonton film.', date: '16 Nov 2026' },
      { name: 'Nadia Safitri', rating: 4, comment: 'Arif itu tokoh yang gampang disukai, kurir biasa yang tiba-tiba harus berani. Semoga bab berikutnya lebih dalam soal siapa pengirim tasnya.', date: '22 Nov 2026' },
      { name: 'Hendra Gunawan', rating: 5, comment: 'Aksi yang cepat tapi tetap masuk akal, tidak berlebihan. Jakarta sebagai latarnya juga terasa hidup.', date: '25 Nov 2026' }
    ]
  }
);

/* ---------- Penyimpanan lokal (mode demo) ---------- */
function loadLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }
  catch (e) { return fallback; }
}
function saveLocal(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* penuh / privat */ }
}
function allNovelsLocal() {
  const extra = loadLocal(LS_LOCAL_KEY, []);
  const reviewsExtra = loadLocal(LS_REVIEWS_KEY, {});
  const readsExtra = loadLocal(LS_READS_KEY, {});
  const merged = DEMO_NOVELS.map(n => {
    const copy = JSON.parse(JSON.stringify(n));
    copy.reviews = (copy.reviews || []).concat(reviewsExtra[n.id] || []);
    copy.reads = (copy.reads || 0) + (readsExtra[n.id] || 0);
    return copy;
  });
  return merged.concat(extra.map(n => {
    const copy = JSON.parse(JSON.stringify(n));
    copy.reviews = (copy.reviews || []).concat(reviewsExtra[n.id] || []);
    copy.reads = (copy.reads || 0) + (readsExtra[n.id] || 0);
    return copy;
  }));
}
function findNovelLocal(id) { return allNovelsLocal().find(n => n.id === id) || null; }

/* ---------- Lapisan data: Supabase dulu, demo sebagai cadangan ---------- */
async function fetchNovels() {
  const client = getClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('novels').select('*, chapters(id, chapter_number, title), reviews(id, reviewer_name, rating, comment, created_at)')
        .eq('status', 'approved').order('created_at', { ascending: false });
      if (error) throw error;
      if (data && data.length) {
        return data.map(n => ({
          id: n.id, title: n.title, author: n.author_name, genre: n.genre,
          synopsis: n.synopsis, status: n.novel_status || 'Berlanjut',
          hue: n.cover_hue || 210, reads: n.read_count || 0,
          chapters: (n.chapters || []).sort((a, b) => a.chapter_number - b.chapter_number)
            .map(c => ({ id: c.id, n: c.chapter_number, title: c.title, content: '' })),
          reviews: (n.reviews || []).map(r => ({ name: r.reviewer_name, rating: r.rating, comment: r.comment, date: (r.created_at || '').slice(0, 10) }))
        }));
      }
      // Supabase terhubung tapi belum ada novel yang disetujui:
      // tampilkan daftar kosong, bukan data demo.
      return [];
    } catch (e) {
      console.warn('Supabase gagal, memakai data demo:', e);
    }
  }
  return allNovelsLocal();
}

async function fetchChapterContent(novelId, chapterId) {
  const client = getClient();
  if (client) {
    try {
      const { data, error } = await client.from('chapters').select('content').eq('id', chapterId).single();
      if (error) throw error;
      return data ? data.content : '';
    } catch (e) { console.warn('Gagal memuat isi bab dari Supabase:', e); }
  }
  const novel = findNovelLocal(novelId);
  const ch = novel ? novel.chapters.find(c => c.id === chapterId) : null;
  return ch ? ch.content : '';
}

async function incrementReads(novelId) {
  const client = getClient();
  if (client) {
    try { await client.rpc('increment_novel_reads', { p_novel_id: novelId }); return; }
    catch (e) { /* lanjut ke hitungan lokal */ }
  }
  const reads = loadLocal(LS_READS_KEY, {});
  reads[novelId] = (reads[novelId] || 0) + 1;
  saveLocal(LS_READS_KEY, reads);
}

async function submitReview(novelId, review) {
  const client = getClient();
  if (client) {
    const { error } = await client.from('reviews').insert({
      novel_id: novelId, reviewer_name: review.name, rating: review.rating,
      comment: review.comment, status: 'approved'
    });
    if (error) throw error;
    return;
  }
  const all = loadLocal(LS_REVIEWS_KEY, {});
  (all[novelId] = all[novelId] || []).push(review);
  saveLocal(LS_REVIEWS_KEY, all);
}

async function submitNovel(form) {
  const client = getClient();
  if (client) {
    const { data, error } = await client.from('novels').insert({
      title: form.title, author_name: form.author, author_email: form.email,
      genre: form.genre, synopsis: form.synopsis, status: 'pending',
      novel_status: 'Berlanjut', cover_hue: Math.floor(Math.random() * 360)
    }).select('id').single();
    if (error) throw error;
    const { error: chErr } = await client.from('chapters').insert({
      novel_id: data.id, chapter_number: 1, title: form.chapterTitle,
      content: form.chapterContent, status: 'pending'
    });
    if (chErr) throw chErr;
    return;
  }
  const extra = loadLocal(LS_LOCAL_KEY, []);
  extra.push({
    id: 'local-' + Date.now(), title: form.title, author: form.author,
    genre: form.genre, synopsis: form.synopsis, status: 'Menunggu Kurasi',
    hue: Math.floor(Math.random() * 360), reads: 0,
    chapters: [{ id: 'local-ch-' + Date.now(), n: 1, title: form.chapterTitle, content: form.chapterContent }],
    reviews: []
  });
  saveLocal(LS_LOCAL_KEY, extra);
}

/* ---------- Rendering: kartu & daftar ---------- */
let NOVELS_CACHE = [];
let browseState = { q: '', genre: 'Semua', status: 'Semua' };
const GENRES = ['Semua', 'Fantasi', 'Romansa', 'Misteri', 'Horor', 'Komedi', 'Aksi'];

function novelCard(n) {
  const rating = avgRating(n);
  return '<article class="novel-card">' +
    '<a href="#/novel/' + esc(n.id) + '" aria-label="Buka ' + esc(n.title) + '">' +
    '<div class="cover" style="' + coverStyle(n.hue) + '">' +
    '<span class="cover-genre">' + esc(n.genre) + '</span>' +
    '<span class="cover-title">' + esc(n.title) + '</span></div></a>' +
    '<div class="card-body"><h3><a href="#/novel/' + esc(n.id) + '">' + esc(n.title) + '</a></h3>' +
    '<p class="card-author">oleh ' + esc(n.author) + '</p>' +
    '<p class="card-synopsis">' + esc(n.synopsis) + '</p>' +
    '<div class="card-meta">' +
    '<span class="badge ' + (n.status === 'Tamat' ? 'badge-done' : n.status === 'Menunggu Kurasi' ? 'badge-pending' : 'badge-ongoing') + '">' + esc(n.status) + '</span>' +
    '<span class="badge badge-genre">' + esc(n.genre) + '</span>' +
    '<span>' + stars(rating) + ' ' + (rating ? rating.toFixed(1) : '-') + '</span>' +
    '<span>&#128065; ' + fmtNum(n.reads) + ' dibaca</span>' +
    '<span>' + (n.chapters ? n.chapters.length : 0) + ' bab</span>' +
    '</div></div></article>';
}

function setActiveNav(route) {
  document.querySelectorAll('[data-route]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-route') === route);
  });
  const nav = document.getElementById('mainNav');
  if (nav) nav.classList.remove('open');
  const ham = document.getElementById('hamburger');
  if (ham) ham.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}

function updateModeBanner() {
  if (isLive()) {
    modeBanner.className = 'mode-banner live';
    modeBanner.innerHTML = '&#10003; Terhubung ke Supabase — menampilkan data sungguhan. <a href="#/pengaturan">Pengaturan</a>';
  } else {
    modeBanner.className = 'mode-banner';
    modeBanner.innerHTML = 'Mode Demo — sambungkan Supabase untuk data sungguhan. <a href="#/pengaturan">Sambungkan Supabase</a>';
  }
}

/* ---------- Halaman: Beranda ---------- */
async function renderHome() {
  setActiveNav('home');
  const novels = await fetchNovels();
  NOVELS_CACHE = novels;
  const sorted = [...novels].sort((a, b) => (b.reads || 0) - (a.reads || 0));
  const popular = sorted.slice(0, 4);
  const newest = [...novels].sort((a, b) => (b.id || '').localeCompare(a.id || '')).slice(0, 4);
  appEl.innerHTML =
    '<section class="hero"><div>' +
    '<h1>Baca novel, <em>tulis novelmu</em> — semua gratis.</h1>' +
    '<p>SB_Media membuka pintu bagi penulis baru. Baca karya-karya pilihan, beri ulasanmu, dan kirim naskahmu sendiri. <strong>Jika beruntung, novel Anda akan diadaptasi.</strong></p>' +
    '<div class="hero-actions">' +
    '<a class="btn btn-primary" href="#/jelajahi">Mulai Membaca</a>' +
    '<a class="btn btn-ghost" href="#/tulis">Tulis Novel</a></div></div>' +
    '<aside class="hero-side"><h2>Bagaimana cara kerjanya?</h2><ol>' +
    '<li>Tulis dan kirim naskahmu lewat formulir <strong>Tulis Novel</strong>.</li>' +
    '<li>Tim SB_Media memeriksa naskahmu. Sertakan <strong>email</strong> agar bisa dihubungi.</li>' +
    '<li>Naskah terpilih tampil di website dan dibaca pengunjung lain.</li>' +
    '<li>Jika beruntung, novelmu akan diadaptasi oleh SB_Media.</li>' +
    '</ol><p class="hero-note">Kontak resmi SB_Media hanya melalui email sakurabeatmedia@gmail.com.</p></aside>' +
    '</section>' +
    '<h2 class="section-title">Paling Banyak Dibaca</h2>' +
    (popular.length ? '<div class="novel-grid">' + popular.map(novelCard).join('') + '</div>' : '<p class="empty">Belum ada novel yang tampil.</p>') +
    '<h2 class="section-title">Terbaru</h2>' +
    (newest.length ? '<div class="novel-grid">' + newest.map(novelCard).join('') + '</div>' : '') +
    '<p style="text-align:center;margin-top:28px"><a class="btn btn-dark" href="#/jelajahi">Lihat Semua Novel &rarr;</a></p>';
}

/* ---------- Halaman: Jelajahi ---------- */
async function renderBrowse() {
  setActiveNav('browse');
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  appEl.innerHTML =
    '<div class="page-head"><h1>Jelajahi Novel</h1><p>Cari berdasarkan judul, penulis, atau genre. Klik kartu novel untuk membaca sinopsis, daftar bab, dan ulasan pembaca.</p></div>' +
    '<div class="browse-layout"><aside class="filters"><h2>Filter</h2>' +
    '<div class="filter-group"><label for="fStatus">Status</label>' +
    '<select id="fStatus"><option>Semua</option><option>Berlanjut</option><option>Tamat</option></select></div>' +
    '<div class="filter-group"><label>Genre</label><div class="genre-chips" id="genreChips">' +
    GENRES.map(g => '<button class="chip' + (browseState.genre === g ? ' active' : '') + '" data-genre="' + esc(g) + '">' + esc(g) + '</button>').join('') +
    '</div></div></aside>' +
    '<div><div class="search-bar"><input id="fSearch" type="search" placeholder="Cari judul atau penulis…" value="' + esc(browseState.q) + '" aria-label="Cari novel"></div>' +
    '<div id="browseResults"></div></div></div>';

  const statusSel = $('#fStatus');
  statusSel.value = browseState.status;
  function applyFilters() {
    browseState.q = ($('#fSearch').value || '').trim().toLowerCase();
    browseState.status = statusSel.value;
    const list = novels.filter(n => {
      const okQ = !browseState.q || n.title.toLowerCase().includes(browseState.q) || n.author.toLowerCase().includes(browseState.q);
      const okG = browseState.genre === 'Semua' || n.genre === browseState.genre;
      const okS = browseState.status === 'Semua' || n.status === browseState.status;
      return okQ && okG && okS;
    });
    $('#browseResults').innerHTML = list.length
      ? '<p style="color:var(--muted)">Menampilkan ' + list.length + ' novel.</p><div class="novel-grid">' + list.map(novelCard).join('') + '</div>'
      : '<p class="empty">Tidak ada novel yang cocok dengan pencarianmu. Coba kata kunci atau genre lain.</p>';
  }
  $('#fSearch').addEventListener('input', applyFilters);
  statusSel.addEventListener('change', applyFilters);
  document.querySelectorAll('#genreChips .chip').forEach(ch => {
    ch.addEventListener('click', () => {
      browseState.genre = ch.getAttribute('data-genre');
      document.querySelectorAll('#genreChips .chip').forEach(c => c.classList.toggle('active', c === ch));
      applyFilters();
    });
  });
  applyFilters();
}

/* ---------- Halaman: Detail Novel ---------- */
async function renderDetail(id) {
  setActiveNav('browse');
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const novel = novels.find(n => String(n.id) === String(id));
  if (!novel) {
    appEl.innerHTML = '<p class="empty">Novel tidak ditemukan. <a href="#/jelajahi">Kembali ke Jelajahi</a></p>';
    return;
  }
  const rating = avgRating(novel);
  const first = novel.chapters && novel.chapters[0];
  appEl.innerHTML =
    '<p><a href="#/jelajahi">&larr; Kembali ke Jelajahi</a></p>' +
    '<div class="detail-layout"><div class="cover detail-cover" style="' + coverStyle(novel.hue) + '">' +
    '<span class="cover-genre">' + esc(novel.genre) + '</span><span class="cover-title">' + esc(novel.title) + '</span></div>' +
    '<div class="detail-info"><h1>' + esc(novel.title) + '</h1>' +
    '<p class="detail-meta">oleh <strong>' + esc(novel.author) + '</strong> &middot; ' + esc(novel.genre) + ' &middot; ' + esc(novel.status) + '</p>' +
    '<div>' + stars(rating) + ' <strong>' + (rating ? rating.toFixed(1) : '-') + '</strong> dari ' + (novel.reviews || []).length + ' ulasan</div>' +
    '<div class="stat-row"><div class="stat"><b>' + fmtNum(novel.reads) + '</b><span>Pembaca</span></div>' +
    '<div class="stat"><b>' + (novel.chapters ? novel.chapters.length : 0) + '</b><span>Bab</span></div>' +
    '<div class="stat"><b>' + (novel.reviews || []).length + '</b><span>Ulasan</span></div></div>' +
    '<p>' + esc(novel.synopsis) + '</p>' +
    '<div class="detail-actions">' +
    (first ? '<a class="btn btn-primary" href="#/baca/' + esc(novel.id) + '/' + esc(first.id) + '">Mulai Membaca Bab 1</a>' : '') +
    '<a class="btn btn-outline" href="#/tulis">Tulis Novel Sendiri</a></div>' +
    '<h2 class="section-title">Daftar Bab</h2>' +
    '<ul class="chapter-list">' + (novel.chapters || []).map(c =>
      '<li><a href="#/baca/' + esc(novel.id) + '/' + esc(c.id) + '"><span><span class="ch-num">Bab ' + c.n + '</span> — ' + esc(c.title) + '</span><span>&rarr;</span></a></li>'
    ).join('') + '</ul>' +
    '<h2 class="section-title">Ulasan Pembaca</h2>' +
    '<div id="reviewList">' + (novel.reviews || []).map(r =>
      '<div class="review"><div class="review-head"><b>' + esc(r.name) + '</b><span>' + stars(r.rating) + '</span><time>' + esc(r.date || '') + '</time></div><p>' + esc(r.comment) + '</p></div>'
    ).join('') + '</div>' +
    '<form class="review-form" id="reviewForm"><h3>Tulis Ulasanmu</h3>' +
    '<div class="form-row"><label for="rvName">Nama <span class="req">*</span></label><input id="rvName" required maxlength="60" placeholder="Namamu"></div>' +
    '<div class="form-row"><label for="rvRating">Rating <span class="req">*</span></label><select id="rvRating"><option value="5">5 — Sangat bagus</option><option value="4">4 — Bagus</option><option value="3">3 — Cukup</option><option value="2">2 — Kurang</option><option value="1">1 — Tidak suka</option></select></div>' +
    '<div class="form-row"><label for="rvComment">Ulasan <span class="req">*</span></label><textarea id="rvComment" required maxlength="1000" placeholder="Apa yang kamu suka dari novel ini?"></textarea></div>' +
    '<p id="rvMsg"></p><button class="btn btn-primary" type="submit">Kirim Ulasan</button></form>' +
    '</div></div>';

  $('#reviewForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#rvName').value.trim();
    const comment = $('#rvComment').value.trim();
    const ratingVal = parseInt($('#rvRating').value, 10);
    const msg = $('#rvMsg');
    if (!name || !comment) { msg.textContent = 'Nama dan ulasan wajib diisi.'; msg.style.color = '#8c1d1d'; return; }
    try {
      await submitReview(novel.id, { name, rating: ratingVal, comment, date: new Date().toISOString().slice(0, 10) });
      msg.textContent = 'Terima kasih! Ulasanmu sudah terkirim.';
      msg.style.color = '#14532d';
      e.target.reset();
      setTimeout(() => renderDetail(id), 800);
    } catch (err) {
      msg.textContent = 'Gagal mengirim ulasan. Coba lagi sebentar lagi.';
      msg.style.color = '#8c1d1d';
    }
  });
}

/* ---------- Halaman: Baca Bab ---------- */
let readerFont = 1.12;
async function renderReader(novelId, chapterId) {
  setActiveNav('browse');
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const novel = novels.find(n => String(n.id) === String(novelId));
  if (!novel) { appEl.innerHTML = '<p class="empty">Novel tidak ditemukan.</p>'; return; }
  const idx = (novel.chapters || []).findIndex(c => String(c.id) === String(chapterId));
  const ch = idx >= 0 ? novel.chapters[idx] : null;
  if (!ch) { appEl.innerHTML = '<p class="empty">Bab tidak ditemukan.</p>'; return; }
  incrementReads(novel.id);
  const content = await fetchChapterContent(novel.id, ch.id);
  const prev = idx > 0 ? novel.chapters[idx - 1] : null;
  const next = idx < novel.chapters.length - 1 ? novel.chapters[idx + 1] : null;
  appEl.innerHTML =
    '<p><a href="#/novel/' + esc(novel.id) + '">&larr; ' + esc(novel.title) + '</a></p>' +
    '<div class="reader-toolbar"><span><strong>' + esc(novel.title) + '</strong> — Bab ' + ch.n + '</span>' +
    '<div class="font-controls"><span>Ukuran huruf:</span>' +
    '<button type="button" id="fontDown" aria-label="Perkecil huruf">A-</button>' +
    '<button type="button" id="fontUp" aria-label="Perbesar huruf">A+</button></div></div>' +
    '<article class="reader-body"><h1>' + esc(ch.title) + '</h1>' +
    '<p class="reader-sub">Bab ' + ch.n + ' &middot; ' + esc(novel.title) + ' &middot; oleh ' + esc(novel.author) + '</p>' +
    '<div class="reader-text" id="readerText" style="font-size:' + readerFont + 'rem">' + (content ? para(content) : '<p>Isi bab belum tersedia.</p>') + '</div></article>' +
    '<div class="reader-nav">' +
    (prev ? '<a class="btn btn-outline" href="#/baca/' + esc(novel.id) + '/' + esc(prev.id) + '">&larr; Bab ' + prev.n + ': ' + esc(prev.title) + '</a>' : '<span></span>') +
    (next ? '<a class="btn btn-primary" href="#/baca/' + esc(novel.id) + '/' + esc(next.id) + '">Bab ' + next.n + ': ' + esc(next.title) + ' &rarr;</a>' : '<a class="btn btn-outline" href="#/novel/' + esc(novel.id) + '">Kembali ke Detail</a>') +
    '</div>';
  $('#fontDown').addEventListener('click', () => { readerFont = Math.max(0.95, readerFont - 0.12); $('#readerText').style.fontSize = readerFont + 'rem'; });
  $('#fontUp').addEventListener('click', () => { readerFont = Math.min(1.5, readerFont + 0.12); $('#readerText').style.fontSize = readerFont + 'rem'; });
}

/* ---------- Halaman: Tulis Novel ---------- */
function renderWrite() {
  setActiveNav('write');
  appEl.innerHTML =
    '<div class="page-head"><h1>Tulis Novel</h1><p>Kirim naskah novelmu ke SB_Media. Naskah diperiksa dulu sebelum tampil di website.</p></div>' +
    '<div class="lucky-box"><b>&#10024; Jika beruntung, novel Anda akan diadaptasi.</b>' +
    '<p>Novel terpilih akan diadaptasi oleh SB_Media. Penulis yang terpilih akan dihubungi lewat email yang ditinggalkan di formulir ini.</p></div>' +
    '<form class="form-card" id="writeForm" novalidate>' +
    '<div id="writeMsg"></div>' +
    '<div class="form-row"><label for="wTitle">Judul Novel <span class="req">*</span></label><input id="wTitle" required maxlength="120" placeholder="Contoh: Pedang Cahaya Arunika"></div>' +
    '<div class="form-row two"><div><label for="wAuthor">Nama Penulis <span class="req">*</span></label><input id="wAuthor" required maxlength="80" placeholder="Namamu"></div>' +
    '<div><label for="wEmail">Email Penulis <span class="req">*</span></label><input id="wEmail" type="email" required maxlength="120" placeholder="nama@email.com"><p class="hint">Wajib diisi — email ini dipakai untuk menghubungimu jika naskahmu terpilih.</p></div></div>' +
    '<div class="form-row"><label for="wGenre">Genre <span class="req">*</span></label><select id="wGenre"><option>Fantasi</option><option>Romansa</option><option>Misteri</option><option>Horor</option><option>Komedi</option><option>Aksi</option><option>Lainnya</option></select></div>' +
    '<div class="form-row"><label for="wSynopsis">Sinopsis <span class="req">*</span></label><textarea id="wSynopsis" required maxlength="1000" placeholder="Ceritakan novelmu dalam beberapa kalimat: tokohnya siapa, konfliknya apa, dan kenapa pembaca harus membacanya."></textarea></div>' +
    '<div class="form-row"><label for="wChapterTitle">Judul Bab Pertama <span class="req">*</span></label><input id="wChapterTitle" required maxlength="120" placeholder="Contoh: Pedang di Reruntuhan"></div>' +
    '<div class="form-row"><label for="wChapter">Isi Bab Pertama <span class="req">*</span></label><textarea id="wChapter" required style="min-height:220px" placeholder="Tulis isi bab pertamamu di sini. Pisahkan paragraf dengan baris kosong."></textarea><p class="hint">Kirim bab pertama dulu — cukup untuk penilaian awal. Bab berikutnya bisa dikirim setelah naskahmu terpilih.</p></div>' +
    '<button class="btn btn-primary" type="submit">Kirim Naskah</button>' +
    '<div class="anti-fraud"><b>&#9888; Waspada penipuan.</b> Kontak resmi SB_Media hanya melalui email <strong>sakurabeatmedia@gmail.com</strong>. SB_Media tidak pernah meminta biaya apa pun dan tidak pernah menghubungi penulis dari alamat email lain.</div>' +
    '</form>';

  $('#writeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#writeMsg');
    const form = {
      title: $('#wTitle').value.trim(), author: $('#wAuthor').value.trim(),
      email: $('#wEmail').value.trim(), genre: $('#wGenre').value,
      synopsis: $('#wSynopsis').value.trim(),
      chapterTitle: $('#wChapterTitle').value.trim(),
      chapterContent: $('#wChapter').value.trim()
    };
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email);
    if (!form.title || !form.author || !form.synopsis || !form.chapterTitle || !form.chapterContent) {
      msg.innerHTML = '<div class="form-error">Semua kolom bertanda * wajib diisi.</div>'; return;
    }
    if (!emailOk) {
      msg.innerHTML = '<div class="form-error">Email tidak valid. Periksa lagi alamat emailmu — email ini wajib, karena di sinilah kamu akan dihubungi jika naskahmu terpilih.</div>'; return;
    }
    try {
      await submitNovel(form);
      NOVELS_CACHE = [];
      msg.innerHTML = '<div class="form-ok"><strong>Naskahmu sudah terkirim.</strong> Tim SB_Media akan memeriksanya. Jika beruntung, novelmu akan diadaptasi dan kamu akan dihubungi lewat email <strong>' + esc(form.email) + '</strong>.</div>';
      e.target.reset();
      window.scrollTo(0, 0);
    } catch (err) {
      msg.innerHTML = '<div class="form-error">Gagal mengirim naskah. Periksa sambungan Supabase di menu Pengaturan, lalu coba lagi.</div>';
    }
  });
}

/* ---------- Halaman: Tentang / Cara Kerja ---------- */
function renderAbout() {
  setActiveNav('about');
  appEl.innerHTML =
    '<div class="page-head"><h1>Tentang SB_Media Novel</h1><p>Tempat membaca novel pilihan dan mengirim naskah untuk penulis baru.</p></div>' +
    '<div class="about-grid">' +
    '<div class="about-card"><h2>Apa itu SB_Media Novel?</h2><p>SB_Media adalah penerbit dan rumah kreatif dari Batam. Selain menerbitkan buku belajar dan buku akademik di Google Play Books, SB_Media membuka pintu bagi penulis novel baru melalui website ini.</p><p>Semua novel di sini bisa dibaca gratis. Penulis bisa mengirim naskahnya, pembaca bisa memberi ulasan, dan naskah yang bagus mendapat kesempatan diadaptasi.</p></div>' +
    '<div class="about-card"><h2>Cara Kerja</h2><ol class="steps">' +
    '<li><strong>Tulis.</strong> Isi formulir Tulis Novel: judul, nama, email, genre, sinopsis, dan bab pertama.</li>' +
    '<li><strong>Kurasi.</strong> Tim SB_Media memeriksa naskah yang masuk. Naskah yang lolos tampil di website.</li>' +
    '<li><strong>Dibaca &amp; diulas.</strong> Pengunjung membaca naskahmu dan memberi rating serta ulasan. Jumlah pembaca dan ulasan menjadi sinyal naskah mana yang bagus.</li>' +
    '<li><strong>Jika beruntung, novel Anda akan diadaptasi.</strong> Penulis terpilih dihubungi lewat email.</li>' +
    '</ol></div>' +
    '<div class="about-card"><h2>Untuk Penulis</h2><p>Kirim bab pertama, sinopsis, dan email yang aktif. Kamu tidak perlu menunggu novelmu selesai untuk mengirim — cukup bab pertama yang kuat. Pastikan naskahmu karya orisinalmu sendiri.</p></div>' +
    '<div class="about-card"><h2>Untuk Pembaca</h2><p>Baca novel gratis, beri rating bintang 1–5 dan ulasan jujurmu. Ulasanmu membantu penulis berkembang dan membantu SB_Media memilih naskah yang layak diadaptasi.</p></div>' +
    '</div>' +
    '<div class="anti-fraud" style="margin-top:20px"><b>&#9888; Waspada penipuan.</b> Kontak resmi SB_Media hanya melalui email <strong>sakurabeatmedia@gmail.com</strong>. Jika ada yang menghubungi dan mengatasnamakan SB_Media dari alamat lain, itu bukan dari kami.</div>';
}

/* ---------- Halaman: Pengaturan (Sambungkan Supabase) ---------- */
function renderSettings() {
  setActiveNav('settings');
  const c = getConfig();
  appEl.innerHTML =
    '<div class="page-head"><h1>Pengaturan — Sambungkan Supabase</h1><p>Website ini menyimpan data novel di Supabase. Tanpa sambungan, website berjalan dalam Mode Demo.</p></div>' +
    '<div class="settings-card">' +
    '<p>Status saat ini: <span class="status-pill ' + (isLive() ? 'status-live' : 'status-demo') + '">' + (isLive() ? 'Terhubung ke Supabase' : 'Mode Demo') + '</span></p>' +
    '<div class="warn-box"><strong>Penting:</strong> yang dimasukkan di sini hanya <strong>anon key</strong> (kunci publik). <strong>Jangan pernah</strong> memasukkan <strong>service_role key</strong> — kunci itu setara akses penuh ke database dan tidak boleh ada di website.</div>' +
    '<form id="sbForm"><div class="form-row"><label for="sbUrl">Supabase Project URL</label><input id="sbUrl" type="url" placeholder="https://xyzcompany.supabase.co" value="' + esc(c.url) + '"></div>' +
    '<div class="form-row"><label for="sbKey">Supabase Anon Key</label><input id="sbKey" type="text" autocomplete="off" placeholder="eyJhbGciOiJIUzI1NiIs…" value="' + esc(c.anonKey) + '"></div>' +
    '<p id="sbMsg"></p>' +
    '<button class="btn btn-primary" type="submit">Simpan &amp; Sambungkan</button> ' +
    '<button class="btn btn-outline" type="button" id="sbClear">Putuskan (Kembali ke Mode Demo)</button> ' +
    '<button class="btn btn-outline" type="button" id="sbTest">Uji Sambungan</button></form>' +
    '<h3 style="margin-top:28px">Langkah-langkah</h3><ol>' +
    '<li>Jalankan <code>supabase.sql</code> di Supabase &gt; SQL Editor.</li>' +
    '<li>Salin <strong>Project URL</strong> dan <strong>anon key</strong> dari Settings &gt; API.</li>' +
    '<li>Tempel di atas, klik Simpan, lalu muat ulang halaman.</li></ol></div>';

  $('#sbForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = $('#sbUrl').value.trim();
    const key = $('#sbKey').value.trim();
    if (!url || !key) { $('#sbMsg').textContent = 'URL dan anon key wajib diisi.'; return; }
    saveLocal(LS_CONFIG_KEY, { url, anonKey: key });
    sbClient = null; NOVELS_CACHE = [];
    updateModeBanner();
    $('#sbMsg').textContent = 'Tersimpan. Memuat ulang…';
    setTimeout(() => location.hash = '#/', 600);
  });
  $('#sbClear').addEventListener('click', () => {
    try { localStorage.removeItem(LS_CONFIG_KEY); } catch (e) { /* abaikan */ }
    sbClient = null; NOVELS_CACHE = [];
    updateModeBanner();
    renderSettings();
  });
  $('#sbTest').addEventListener('click', async () => {
    const msg = $('#sbMsg');
    const url = $('#sbUrl').value.trim();
    const key = $('#sbKey').value.trim();
    if (!url || !key || !window.supabase) { msg.textContent = 'Isi URL dan anon key dulu.'; return; }
    msg.textContent = 'Menguji…';
    try {
      const test = window.supabase.createClient(url, key);
      const { error } = await test.from('novels').select('id').limit(1);
      msg.textContent = error ? 'Gagal: ' + error.message : 'Berhasil terhubung ke Supabase.';
    } catch (err) { msg.textContent = 'Gagal: ' + err.message; }
  });
}

/* ---------- Router ---------- */
function route() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/').filter(Boolean);
  const page = parts[0] || '';
  if (page === '') return renderHome();
  if (page === 'jelajahi') return renderBrowse();
  if (page === 'novel' && parts[1]) return renderDetail(decodeURIComponent(parts[1]));
  if (page === 'baca' && parts[1] && parts[2]) return renderReader(decodeURIComponent(parts[1]), decodeURIComponent(parts[2]));
  if (page === 'tulis') return renderWrite();
  if (page === 'tentang') return renderAbout();
  if (page === 'pengaturan') return renderSettings();
  appEl.innerHTML = '<p class="empty">Halaman tidak ditemukan. <a href="#/">Kembali ke Beranda</a></p>';
}

/* ---------- Inisialisasi ---------- */
document.getElementById('hamburger').addEventListener('click', () => {
  const nav = document.getElementById('mainNav');
  const open = nav.classList.toggle('open');
  document.getElementById('hamburger').setAttribute('aria-expanded', open ? 'true' : 'false');
});
window.addEventListener('hashchange', route);
updateModeBanner();
route();
