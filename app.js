// =============================================
// app.js  — Namaz Tracker Main JavaScript
// =============================================

'use strict';

// ===== APP STATE =====
const App = {
  user: null,
  prayerStatus: { fajr: null, dhuhr: null, asr: null, maghrib: null, isha: null },
  mensActive: false,
  mensDays: 0,
  currentSurah: '1',
  currentAyah: 0,
  currentDuaCat: 'all',
};

// ===== DATA =====
const PRAYERS = [
  {
    id: 'fajr', name: 'ফজর', time: '০৫:১৫ AM',
    icon: `<svg class="prayer-icon" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#e8f5ec" stroke="#c8e0cd"/>
           <path d="M20 28Q12 22 12 16Q12 10 20 10Q28 10 28 16Q28 22 20 28Z" fill="#2d7a3e" opacity="0.4"/>
           <circle cx="20" cy="10" r="3" fill="#c9a227"/>
           <line x1="20" y1="4" x2="20" y2="7" stroke="#c9a227" stroke-width="1.5"/></svg>`
  },
  {
    id: 'dhuhr', name: 'জোহর', time: '১২:৩০ PM',
    icon: `<svg class="prayer-icon" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fdf3d0" stroke="#e8c96a"/>
           <circle cx="20" cy="20" r="8" fill="#c9a227"/>
           <line x1="20" y1="4" x2="20" y2="10" stroke="#c9a227" stroke-width="2"/>
           <line x1="20" y1="30" x2="20" y2="36" stroke="#c9a227" stroke-width="2"/>
           <line x1="4" y1="20" x2="10" y2="20" stroke="#c9a227" stroke-width="2"/>
           <line x1="30" y1="20" x2="36" y2="20" stroke="#c9a227" stroke-width="2"/></svg>`
  },
  {
    id: 'asr', name: 'আসর', time: '০৪:১৫ PM',
    icon: `<svg class="prayer-icon" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fef9e7" stroke="#e8c96a"/>
           <circle cx="27" cy="16" r="7" fill="#c9a227" opacity="0.75"/>
           <line x1="27" y1="4" x2="27" y2="9" stroke="#c9a227" stroke-width="2"/></svg>`
  },
  {
    id: 'maghrib', name: 'মাগরিব', time: '০৬:৪৫ PM',
    icon: `<svg class="prayer-icon" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff3e0" stroke="#ffcc80"/>
           <path d="M28 20C28 16 25 13 20 13C20 24 12 27 12 27Q15 30 20 30Q28 30 28 20Z" fill="#e67e22" opacity="0.65"/></svg>`
  },
  {
    id: 'isha', name: 'ইশা', time: '০৮:১৫ PM',
    icon: `<svg class="prayer-icon" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#e8eaf6" stroke="#c5cae9"/>
           <path d="M24 14C18 14 14 18 14 22C14 26 18 28 22 28C18 28 14 24 14 20C14 16 18 14 24 14Z" fill="#3f51b5" opacity="0.55"/>
           <circle cx="27" cy="13" r="2" fill="#c9a227" opacity="0.8"/>
           <circle cx="31" cy="17" r="1.5" fill="#c9a227" opacity="0.6"/></svg>`
  }
];

const PRAYER_HOURS = { fajr: 5, dhuhr: 12, asr: 16, maghrib: 18, isha: 20 };

const QURAN_DATA = {
  '1': {
    name: 'আল-ফাতিহা',
    ayahs: [
      { ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', tr: 'Bismillahir Rahmanir Rahim', bn: 'পরম করুণাময় অতি দয়ালু আল্লাহর নামে।' },
      { ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', tr: 'Alhamdu lillahi Rabbil aalamin', bn: 'সকল প্রশংসা আল্লাহর জন্য, যিনি সমগ্র জগতের প্রতিপালক।' },
      { ar: 'الرَّحْمَٰنِ الرَّحِيمِ', tr: 'Ar-Rahmanir Rahim', bn: 'যিনি পরম করুণাময়, অতি দয়ালু।' },
      { ar: 'مَالِكِ يَوْمِ الدِّينِ', tr: 'Maliki yawmid din', bn: 'যিনি বিচার দিনের মালিক।' },
      { ar: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', tr: 'Iyyaka nabudu wa iyyaka nastaeen', bn: 'আমরা কেবল আপনারই ইবাদত করি এবং কেবল আপনারই সাহায্য চাই।' },
      { ar: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', tr: 'Ihdinas siratal mustaqeem', bn: 'আমাদেরকে সরল পথ দেখান।' },
      { ar: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', tr: 'Siratallazina an amta alaihim, ghairil maghdubi alaihim waladdallin', bn: 'তাদের পথ, যাদের উপর আপনি অনুগ্রহ করেছেন; তাদের পথ নয় যারা ক্রোধের পাত্র এবং যারা পথভ্রষ্ট।' }
    ]
  },
  '112': {
    name: 'আল-ইখলাস',
    ayahs: [
      { ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ', tr: 'Qul huwallahu ahad', bn: 'বলুন, তিনিই আল্লাহ, একমাত্র।' },
      { ar: 'اللَّهُ الصَّمَدُ', tr: 'Allahus samad', bn: 'আল্লাহ অমুখাপেক্ষী।' },
      { ar: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', tr: 'Lam yalid wa lam yulad', bn: 'তিনি কাউকে জন্ম দেননি এবং তাঁকেও কেউ জন্ম দেয়নি।' },
      { ar: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', tr: 'Wa lam yakun lahu kufuwan ahad', bn: 'এবং তাঁর কোনো সমকক্ষ নেই।' }
    ]
  },
  '113': {
    name: 'আল-ফালাক',
    ayahs: [
      { ar: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', tr: 'Qul auzu birabill falaq', bn: 'বলুন, আমি আশ্রয় নিচ্ছি ঊষার রবের কাছে।' },
      { ar: 'مِن شَرِّ مَا خَلَقَ', tr: 'Min sharri ma khalaq', bn: 'তাঁর সৃষ্ট সকল জিনিসের অনিষ্ট থেকে।' },
      { ar: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', tr: 'Wa min sharri ghasiqin iza waqab', bn: 'রাতের অন্ধকারের অনিষ্ট থেকে যখন তা ঘনিয়ে আসে।' },
      { ar: 'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', tr: 'Wa min sharrin naffasati fil uqad', bn: 'গিঁটে ফুঁ-দানকারীদের অনিষ্ট থেকে।' },
      { ar: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', tr: 'Wa min sharri hasidin iza hasad', bn: 'হিংসুকের অনিষ্ট থেকে যখন সে হিংসা করে।' }
    ]
  },
  '114': {
    name: 'আন-নাস',
    ayahs: [
      { ar: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', tr: 'Qul auzu birabbin nas', bn: 'বলুন, আমি আশ্রয় নিচ্ছি মানুষের রবের কাছে।' },
      { ar: 'مَلِكِ النَّاسِ', tr: 'Malikin nas', bn: 'মানুষের অধিপতির।' },
      { ar: 'إِلَٰهِ النَّاسِ', tr: 'Ilahin nas', bn: 'মানুষের ইলাহ।' },
      { ar: 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', tr: 'Min sharril waswasil khannas', bn: 'আত্মগোপনকারী কুমন্ত্রণাদাতার অনিষ্ট থেকে।' },
      { ar: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', tr: 'Allazi yuwaswisu fi sudurin nas', bn: 'যে মানুষের অন্তরে কুমন্ত্রণা দেয়।' },
      { ar: 'مِنَ الْجِنَّةِ وَالنَّاسِ', tr: 'Minal jinnati wan nas', bn: 'জিন ও মানুষের মধ্য থেকে।' }
    ]
  }
};

const DUA_DATA = {
  all: [
    { title: 'ঘুমানোর আগের দুআ', ar: 'بِسْمِكَ اللَّهُمَّ أَحْيَا وَأَمُوتُ', tr: 'Bismika Allahumma ahya wa amuut', bn: '"আপনার নামে, হে আল্লাহ, আমি জীবিত থাকি ও মৃত্যুবরণ করি।"' },
    { title: 'ঘুম থেকে জাগার দুআ', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', tr: "Alhamdu lillahil lazhi ahyana ba'da ma amatana wa ilaihin nushur", bn: '"সকল প্রশংসা আল্লাহর জন্য যিনি আমাদের মৃত্যুর পরে জীবন দিয়েছেন।"' },
    { title: 'ক্ষমা চাওয়ার দুআ', ar: 'رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا', tr: 'Rabbana ighfir lana zunubana wa israfana fi amrina', bn: '"হে আমাদের রব, আমাদের গুনাহ এবং আমাদের সীমালঙ্ঘন ক্ষমা করুন।"' },
    { title: 'খাবার আগের দুআ', ar: 'بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ', tr: 'Bismillahi wa ala barakatillah', bn: '"আল্লাহর নামে এবং আল্লাহর বরকতের সাথে।"' },
    { title: 'বাড়ি থেকে বের হওয়ার দুআ', ar: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: "Bismillahi tawakkaltu 'alallahi wa la hawla wa la quwwata illa billah", bn: '"আল্লাহর নামে, আল্লাহর উপর ভরসা করলাম।"' }
  ],
  morning: [
    { title: 'সকালের দুআ', ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ', tr: 'Asbahnaa wa asbahal mulku lillah', bn: '"আমরা সকালে উঠলাম এবং সমগ্র রাজত্ব আল্লাহর।"' },
    { title: 'সকালের তাসবিহ', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Subhanallaahi wa bihamdih', bn: '"আল্লাহ পবিত্র এবং তাঁরই প্রশংসা।"' }
  ],
  evening: [
    { title: 'সন্ধ্যার দুআ', ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ', tr: 'Amsaynaa wa amsal mulku lillah', bn: '"আমরা সন্ধ্যায় প্রবেশ করলাম এবং সমগ্র রাজত্ব আল্লাহর।"' },
    { title: 'সন্ধ্যার জিকির', ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', tr: 'Auzu bikalimatillahit tammati min sharri ma khalaq', bn: '"আল্লাহর পরিপূর্ণ কালিমার আশ্রয় নিচ্ছি তাঁর সৃষ্টির অনিষ্ট থেকে।"' }
  ],
  namaz: [
    { title: 'নামাজের আগের দুআ', ar: 'اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ', tr: 'Allahumma baaid bayni wa bayna khatayaya', bn: '"হে আল্লাহ, আমার ও আমার পাপসমূহের মধ্যে দূরত্ব তৈরি করুন।"' }
  ],
  others: [
    { title: 'বিপদের দুআ', ar: 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ', tr: "Inna lillahi wa inna ilayhi raji'un", bn: '"নিশ্চয়ই আমরা আল্লাহর এবং তাঁর কাছেই ফিরে যাব।"' },
    { title: 'মসজিদে প্রবেশের দুআ', ar: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', tr: 'Allahumma iftah li abwaba rahmatik', bn: '"হে আল্লাহ, আমার জন্য আপনার রহমতের দ্বার খুলে দিন।"' }
  ]
};

const DUA_CATS = [
  { id: 'all',     label: 'সব দুআ',  svg: `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>` },
  { id: 'morning', label: 'সকালের', svg: `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path stroke-linecap="round" stroke-width="2" d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>` },
  { id: 'evening', label: 'সন্ধ্যার', svg: `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>` },
  { id: 'namaz',   label: 'নামাজের', svg: `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21h18M5 21V7l8-4 8 4v14"/></svg>` },
  { id: 'others',  label: 'অন্যান্য', svg: `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h.01M12 12h.01M19 12h.01"/></svg>` },
];

// =============================================
// UTILITY
// =============================================
function $(id) { return document.getElementById(id); }
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $(id).classList.add('active');
}
function showMsg(boxId, text, type = 'error') {
  const box = $(boxId);
  box.textContent = text;
  box.className = `msg-box ${type} show`;
  setTimeout(() => box.classList.remove('show'), 4000);
}
async function api(url, data) {
  const form = new FormData();
  Object.entries(data).forEach(([k, v]) => form.append(k, v));
  const res  = await fetch(url, { method: 'POST', body: form });
  return res.json();
}

// =============================================
// SESSION CHECK ON LOAD
// =============================================
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await api('auth.php', { action: 'check' });
    if (res.success) {
      App.user = res.user;
      afterLogin();
    }
  } catch (_) {}
  initQuranPage();
  initDuaPage();
});

// =============================================
// AUTH — REGISTER
// =============================================
function selectGender(g) {
  App.gender = g;
  $('btn-male').classList.toggle('selected', g === 'male');
  $('btn-female').classList.toggle('selected', g === 'female');
}

async function doRegister() {
  const name   = $('reg-name').value.trim();
  const email  = $('reg-email').value.trim();
  const pass   = $('reg-pass').value;
  const pass2  = $('reg-pass2').value;
  const gender = App.gender;

  if (!name)               return showMsg('reg-msg', 'নাম লিখুন।');
  if (!email)              return showMsg('reg-msg', 'ইমেইল লিখুন।');
  if (pass.length < 6)     return showMsg('reg-msg', 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর।');
  if (pass !== pass2)      return showMsg('reg-msg', 'পাসওয়ার্ড দুটি মিলছে না।');
  if (!gender)             return showMsg('reg-msg', 'লিঙ্গ নির্বাচন করুন।');

  const btn = $('reg-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span>';

  try {
    const res = await api('auth.php', { action: 'register', full_name: name, email, password: pass, confirm_pass: pass2, gender });
    if (res.success) {
      App.user = res.user;
      afterLogin();
    } else {
      showMsg('reg-msg', res.message);
    }
  } catch (_) {
    showMsg('reg-msg', 'সার্ভার সংযোগ ব্যর্থ।');
  } finally {
    btn.disabled = false;
    btn.textContent = 'রেজিস্ট্রেশন করুন';
  }
}

// =============================================
// AUTH — LOGIN
// =============================================
async function doLogin() {
  const email = $('login-email').value.trim();
  const pass  = $('login-pass').value;

  if (!email || !pass) return showMsg('login-msg', 'ইমেইল ও পাসওয়ার্ড দিন।');

  const btn = $('login-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span>';

  try {
    const res = await api('auth.php', { action: 'login', email, password: pass });
    if (res.success) {
      App.user = res.user;
      afterLogin();
    } else {
      showMsg('login-msg', res.message);
    }
  } catch (_) {
    showMsg('login-msg', 'সার্ভার সংযোগ ব্যর্থ।');
  } finally {
    btn.disabled = false;
    btn.textContent = 'লগইন করুন';
  }
}

// =============================================
// AUTH — LOGOUT
// =============================================
async function doLogout() {
  await api('auth.php', { action: 'logout' });
  App.user = null;
  App.mensActive = false;
  App.mensDays = 0;
  App.prayerStatus = { fajr: null, dhuhr: null, asr: null, maghrib: null, isha: null };
  $('btn-male').classList.remove('selected');
  $('btn-female').classList.remove('selected');
  showPage('page-register');
}

// =============================================
// AFTER LOGIN SETUP
// =============================================
function afterLogin() {
  updateDisplayName();
  setupNamazPage();
  updateProfilePage();
  loadTodayPrayers();
  showPage('page-namaz');
}

function updateDisplayName() {
  const n = App.user?.name ?? '';
  const el = $('display-name');
  if (el) el.textContent = n;
  const greet = $('greeting-name');
  if (greet) greet.textContent = 'আস-সালামু আলাইকুম, ' + n;
}

// =============================================
// NAMAZ PAGE
// =============================================
function setupNamazPage() {
  updateDisplayName();
  const banner = $('mens-banner');
  if (App.user?.gender === 'female') {
    banner.classList.add('show');
    buildDaysGrid();
  } else {
    banner.classList.remove('show');
  }
}

async function loadTodayPrayers() {
  try {
    const res = await api('prayer.php', { action: 'get_today' });
    if (res.success) {
      App.prayerStatus = res.prayers;
      if (res.menstruation) {
        App.mensActive = true;
        App.mensDays   = res.menstruation.duration_days;
        const toggle = $('mens-toggle');
        if (toggle) toggle.classList.add('on');
        const grid = $('days-grid');
        if (grid) grid.classList.add('show');
        buildDaysGrid();
      }
    }
  } catch (_) {}
  renderPrayerList();
  updateProgress();
}

// Toggle menstruation on/off
function toggleMenstruation() {
  App.mensActive = !App.mensActive;
  $('mens-toggle').classList.toggle('on', App.mensActive);
  const grid = $('days-grid');
  const info = $('mens-info-text');

  if (App.mensActive) {
    grid.classList.add('show');
    info.style.display = 'none';
  } else {
    grid.classList.remove('show');
    App.mensDays = 0;
    info.style.display = 'none';
    document.querySelectorAll('.day-chip').forEach(c => c.classList.remove('selected'));
    // Remove from server
    api('prayer.php', { action: 'remove_menstruation', start_date: today() }).catch(() => {});
  }
  renderPrayerList();
  updateProgress();
}

function buildDaysGrid() {
  const grid = $('days-grid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let d = 1; d <= 10; d++) {
    const chip = document.createElement('button');
    chip.className = 'day-chip' + (App.mensDays === d ? ' selected' : '');
    chip.textContent = d + ' দিন';
    chip.onclick = () => selectMensDays(d);
    grid.appendChild(chip);
  }
}

async function selectMensDays(d) {
  App.mensDays = d;
  buildDaysGrid();
  const info = $('mens-info-text');
  info.style.display = 'block';
  info.textContent = d + ' দিনের মাসিক সাইকেল — এই দিনগুলোর নামাজ হলুদ চিহ্নে দেখানো হবে।';

  // Save to server
  try {
    await api('prayer.php', { action: 'mark_menstruation', days: d, start_date: today() });
    await loadTodayPrayers();
  } catch (_) {
    renderPrayerList();
    updateProgress();
  }
}

function renderPrayerList() {
  const list = $('prayer-list');
  if (!list) return;
  list.innerHTML = '';
  const now = new Date();
  const hour = now.getHours();

  PRAYERS.forEach(p => {
    const item     = document.createElement('div');
    const isMens   = App.mensActive && App.mensDays > 0;
    const status   = App.prayerStatus[p.id];
    const isPast   = hour > PRAYER_HOURS[p.id] + 1;
    item.className = 'prayer-item' + (isMens ? ' mens-mode' : '');

    let sc = '', svgTick = '', svgCross = '', svgMens = '';
    svgTick  = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>`;
    svgCross = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"/></svg>`;
    svgMens  = svgTick;

    let circleContent = '';
    if (isMens) {
      sc = 'menstruation'; circleContent = svgMens;
    } else if (status === 'done') {
      sc = 'done'; circleContent = svgTick;
    } else if (status === 'missed' || (status === null && isPast)) {
      sc = 'missed'; circleContent = svgCross;
    }

    item.innerHTML = `
      ${p.icon}
      <div class="prayer-info">
        <div class="name">${p.name}</div>
        <div class="time">${p.time}</div>
      </div>
      <div class="status-circle ${sc}">${circleContent}</div>
    `;

    if (!isMens) {
      item.onclick = () => togglePrayer(p.id);
    }
    list.appendChild(item);
  });
}

async function togglePrayer(id) {
  const current = App.prayerStatus[id];
  const newStatus = current === 'done' ? 'missed' : 'done';
  App.prayerStatus[id] = newStatus;
  renderPrayerList();
  updateProgress();

  // Save to server (fire and forget)
  api('prayer.php', { action: 'update_prayer', prayer: id, status: newStatus, date: today() }).catch(() => {});
}

function updateProgress() {
  const done  = Object.values(App.prayerStatus).filter(v => v === 'done').length;
  const pct   = Math.round((done / 5) * 100);
  const pctEl = $('pct-text');
  const fillEl = $('progress-fill');
  const labelEl = $('progress-label');
  if (pctEl)   pctEl.textContent = pct + '%';
  if (fillEl)  fillEl.style.width = pct + '%';
  if (labelEl) labelEl.textContent = done + ' / ৫ নামাজ আদায় হয়েছে';
}

function today() {
  return new Date().toISOString().split('T')[0];
}

// =============================================
// QURAN PAGE
// =============================================
function initQuranPage() {
  loadSurah();
}

function loadSurah() {
  const sid = $('surah-select').value;
  App.currentSurah = sid;
  App.currentAyah  = 0;
  const data = QURAN_DATA[sid] || QURAN_DATA['1'];
  const ayahSel = $('ayah-select');
  ayahSel.innerHTML = '';
  data.ayahs.forEach((_, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = i + 1;
    ayahSel.appendChild(opt);
  });
  renderMainAyah();
  renderAyahList();
}

function loadAyah() {
  App.currentAyah = parseInt($('ayah-select').value);
  renderMainAyah();
}

function renderMainAyah() {
  const data = QURAN_DATA[App.currentSurah] || QURAN_DATA['1'];
  const a    = data.ayahs[App.currentAyah];
  $('main-ayah-display').innerHTML = `
    <div class="ayah-number-badge">${App.currentAyah + 1}</div>
    <div class="arabic-text">${a.ar}</div>
    <div class="transliteration">${a.tr}</div>
    <div class="translation">${a.bn}</div>
  `;
}

function renderAyahList() {
  const data = QURAN_DATA[App.currentSurah] || QURAN_DATA['1'];
  const list = $('ayah-list');
  list.innerHTML = '';
  data.ayahs.forEach((a, i) => {
    const div = document.createElement('div');
    div.className = 'ayah-mini';
    div.innerHTML = `<div class="num">${i + 1}</div><div class="ar">${a.ar}</div>`;
    div.onclick = () => { App.currentAyah = i; $('ayah-select').value = i; renderMainAyah(); };
    list.appendChild(div);
  });
}

function prevAyah() {
  if (App.currentAyah > 0) { App.currentAyah--; $('ayah-select').value = App.currentAyah; renderMainAyah(); }
}
function nextAyah() {
  const data = QURAN_DATA[App.currentSurah] || QURAN_DATA['1'];
  if (App.currentAyah < data.ayahs.length - 1) { App.currentAyah++; $('ayah-select').value = App.currentAyah; renderMainAyah(); }
}

// =============================================
// DUA PAGE
// =============================================
function initDuaPage() {
  const sidebar = $('dua-sidebar');
  sidebar.innerHTML = '';
  DUA_CATS.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'dua-cat-btn' + (cat.id === 'all' ? ' active' : '');
    btn.innerHTML = cat.svg + `<span>${cat.label}</span>`;
    btn.onclick = () => {
      App.currentDuaCat = cat.id;
      document.querySelectorAll('.dua-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderDuaList();
    };
    sidebar.appendChild(btn);
  });
  renderDuaList();
}

function renderDuaList() {
  const list = $('dua-list');
  list.innerHTML = '';
  const duas = DUA_DATA[App.currentDuaCat] || DUA_DATA.all;
  duas.forEach(dua => {
    const card = document.createElement('div');
    card.className = 'dua-card';
    card.innerHTML = `
      <div class="dua-card-header">
        <h3>${dua.title}</h3>
        <svg class="bm-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
      </div>
      <div class="dua-arabic">${dua.ar}</div>
      <div class="dua-transliteration">${dua.tr}</div>
      <div class="dua-translation">${dua.bn}</div>
    `;
    list.appendChild(card);
  });
}

// =============================================
// PROFILE PAGE
// =============================================
function updateProfilePage() {
  if (!App.user) return;
  const init = App.user.name.charAt(0).toUpperCase();
  $('profile-avatar').textContent = init;
  $('profile-name-disp').textContent = App.user.name;
  $('profile-email-disp').textContent = App.user.email;
}

// =============================================
// NAVIGATION
// =============================================
function goToPage(which) {
  const map = { home: 'page-namaz', quran: 'page-quran', namaz: 'page-namaz', dua: 'page-dua', profile: 'page-profile' };
  showPage(map[which] || 'page-namaz');
}