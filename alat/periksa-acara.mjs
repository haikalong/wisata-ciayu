// Pemeriksa acara. Jalankan sebelum menyimpan perubahan:
//   node alat/periksa-acara.mjs            memeriksa saja
//   node alat/periksa-acara.mjs --rapikan  membuang acara yang sudah lewat, mengurutkan, lalu memeriksa
// Keluar dengan kode 1 bila ada yang melanggar aturan; dalam keadaan itu perubahan tidak boleh dipasang.
import {readFileSync, writeFileSync} from "node:fs";
const folder = new URL("../", import.meta.url);
const baca = f => JSON.parse(readFileSync(new URL(f, folder), "utf8"));
const tulis = (f, d) => writeFileSync(new URL(f, folder), JSON.stringify(d, null, 1) + "\n");
const hariIni = process.env.HARI_INI || new Date().toLocaleDateString("sv", {timeZone: "Asia/Jakarta"});
const DAERAH = ["Cirebon", "Indramayu", "Majalengka", "Kuningan"];
const JENIS = ["Anak", "Budaya", "Musik", "Olahraga", "Pameran", "Religi", "Tahun baru", "Lainnya"];
const tampil = baca("acara.json"), periksa = baca("acara-periksa.json");

if (process.argv.includes("--rapikan")) {
  const masih = l => l.filter(a => a.selesai >= hariIni).sort((a, b) => a.mulai.localeCompare(b.mulai) || a.nama.localeCompare(b.nama));
  tampil.acara = masih(tampil.acara);
  periksa.menunggu = masih(periksa.menunggu);
  periksa.ditolak = masih(periksa.ditolak);
  tampil.diperbarui = hariIni;
  tulis("acara.json", tampil);
  tulis("acara-periksa.json", periksa);
}

const galat = [];
const tanggal = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const selisih = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
const kunci = a => a.mulai + "|" + a.nama.toLowerCase().replace(/[^a-z0-9]/g, "");
const WAJIB = ["id", "nama", "mulai", "selesai", "tempat", "daerah", "jenis"];
const TEKS = [...WAJIB, "jam", "harga", "dicek"];
const lihat = new Map();
if (!tanggal(tampil.diperbarui)) galat.push("diperbarui bukan tanggal");
for (const [bagian, daftar, ketat] of [["tampil", tampil.acara, true], ["menunggu", periksa.menunggu, false], ["ditolak", periksa.ditolak, false]]) {
  for (const a of daftar) {
    const g = t => galat.push(`${bagian}: ${a.id || a.nama}: ${t}`);
    for (const k of TEKS) if (typeof a[k] !== "string") g(`${k} harus berupa teks`);
    if (TEKS.some(k => typeof a[k] !== "string")) continue;
    for (const k of WAJIB) if (!a[k].trim()) g(`${k} kosong`);
    for (const k of TEKS) if (/[<>]/.test(a[k]) || a[k].length > 120) g(`${k} memuat tanda < > atau terlalu panjang`);
    if (!tanggal(a.mulai) || !tanggal(a.selesai) || !tanggal(a.dicek)) g("tanggal tidak sah");
    else if (a.selesai < a.mulai) g("selesai sebelum mulai");
    if (a.jam && !/^([01]\d|2[0-3])\.[0-5]\d$/.test(a.jam)) g("jam harus seperti 19.00 atau kosong");
    if (!DAERAH.includes(a.daerah)) g("daerah di luar Ciayumajakuning");
    if (!JENIS.includes(a.jenis)) g("jenis tidak dikenal");
    if (!a.sumber?.nama || !/^https:\/\/[^\s"'<>]+$/.test(a.sumber?.url || "")) g("sumber harus punya nama dan alamat https");
    const s = kunci(a);
    if (lihat.has(s)) g(`ganda dengan ${lihat.get(s)}`);
    lihat.set(s, `${bagian} ${a.id}`);
    if (ketat) {
      if (a.alasan) g("masih punya alasan ditahan");
      if (a.selesai < hariIni) g("sudah lewat, jalankan --rapikan");
      if (selisih(hariIni, a.mulai) > 366) g("lebih dari setahun lagi");
      if (selisih(a.mulai, a.selesai) > 45) g("berlangsung lebih dari 45 hari");
      if (/belum (pasti|diumumkan)|tba|menyusul/i.test(a.tempat)) g("tempat belum pasti");
    } else if (!a.alasan) g("alasan kosong");
  }
}
console.log(`${tampil.acara.length} tampil, ${periksa.menunggu.length} menunggu, ${periksa.ditolak.length} ditolak, hari ini ${hariIni}`);
if (galat.length) { console.error("GAGAL\n" + galat.join("\n")); process.exit(1); }
console.log("Lolos");
