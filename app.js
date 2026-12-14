// Menu lipat untuk ponsel. Tanpa JavaScript, menu tetap tampil.
document.documentElement.classList.add('js');
const tombolMenu = document.querySelector('.btn-menu');
const menu = document.getElementById('menu');

function aturMenu(buka) {
  tombolMenu.setAttribute('aria-expanded', String(buka));
  menu.classList.toggle('buka', buka);
}

tombolMenu.addEventListener('click', () =>
  aturMenu(tombolMenu.getAttribute('aria-expanded') !== 'true'));

menu.addEventListener('click', e => { if (e.target.closest('a')) aturMenu(false); });

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('buka')) {
    aturMenu(false);
    tombolMenu.focus(); // kembalikan fokus ke tombol
  }
});

// Internasionalisasi: semua teks diambil dari lang/id.json dan lang/en.json
const pilihBahasa = document.getElementById('bahasa');
const formulir = document.getElementById('formulir');
const statusPesan = document.getElementById('status');
const isian = [...formulir.querySelectorAll('input, select')];
let kamus = {};
let namaTerdaftar = '';

function formatLokal(kode) {
  const locale = kode === 'id' ? 'id-ID' : 'en-US';
  const tanggal = document.getElementById('tanggal');
  tanggal.textContent = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })
    .format(new Date(tanggal.dateTime));
  const biaya = document.getElementById('biaya');
  biaya.textContent = new Intl.NumberFormat(locale,
    { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(biaya.dataset.nilai);
}

// Menampilkan ulang pesan galat dan pesan berhasil sesuai bahasa aktif
function tampilkanPesan() {
  isian.forEach(el => {
    document.getElementById(el.id + '-galat').textContent = kamus[el.dataset.galat] ?? '';
  });
  statusPesan.textContent = namaTerdaftar
    ? (kamus.sukses ?? '').replace('{nama}', () => namaTerdaftar) : '';
}

async function gantiBahasa(kode) {
  try {
    const respons = await fetch(`lang/${kode}.json`);
    if (!respons.ok) throw new Error(respons.status);
    kamus = await respons.json();
  } catch (galat) {
    console.error('Berkas bahasa gagal dimuat (jalankan lewat server):', galat);
    pilihBahasa.value = document.documentElement.lang;
    return;
  }
  document.documentElement.lang = kode;
  pilihBahasa.value = kode;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = kamus[el.dataset.i18n]);
  document.querySelectorAll('[data-i18n-alt]').forEach(el => el.alt = kamus[el.dataset.i18nAlt]);
  document.querySelectorAll('[data-i18n-label]').forEach(el =>
    el.setAttribute('aria-label', kamus[el.dataset.i18nLabel]));
  formatLokal(kode);
  tampilkanPesan();
  try { localStorage.setItem('bahasa', kode); } catch {}
}

// Validasi: mengembalikan kunci pesan galat, atau '' bila benar
function periksa(el) {
  const nilai = el.value.trim();
  if (!nilai) return 'errWajib';
  if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai)) return 'errEmail';
  if (el.type === 'tel' && !/^\+?\d{9,15}$/.test(nilai.replace(/[\s-]/g, ''))) return 'errPonsel';
  return '';
}

formulir.addEventListener('submit', e => {
  e.preventDefault();
  isian.forEach(el => {
    el.dataset.galat = periksa(el);
    el.setAttribute('aria-invalid', String(Boolean(el.dataset.galat)));
  });
  const salah = isian.find(el => el.dataset.galat);
  namaTerdaftar = salah ? '' : document.getElementById('nama').value.trim();
  tampilkanPesan();
  if (salah) salah.focus();
  else formulir.reset();
});

pilihBahasa.addEventListener('change', e => gantiBahasa(e.target.value));

let tersimpan = 'id';
try { tersimpan = localStorage.getItem('bahasa') === 'en' ? 'en' : 'id'; } catch {}
gantiBahasa(tersimpan);
