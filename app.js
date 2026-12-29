{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cari = id => DATA.find(d => d.id === id);
const TANDA = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';

// Rencana disimpan di perangkat pengunjung
let rencana = [];
try { rencana = JSON.parse(localStorage.getItem("rencana") || "[]").filter(cari); } catch {}
const simpan = () => { try { localStorage.setItem("rencana", JSON.stringify(rencana)); } catch {} };

// Gambar pengganti bila foto belum ada atau gagal dimuat
const WARNA = {Sejarah:"#b9532f",Religi:"#1f7a78",Budaya:"#8a3560",Danau:"#1d6fa8",Pantai:"#2389a8",Alam:"#2f8357",Edukasi:"#7a6a1f"};
const ganti = d => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="${WARNA[d.kategori]}"/><circle cx="300" cy="80" r="34" fill="#fff" opacity=".35"/>${[[-40,300,1.5,.22],[90,310,1.7,.3],[-110,340,2,.45]].map(([x,y,s,o]) => `<path transform="translate(${x} ${y-90*s}) scale(${s})" d="M0 90C0 40 50 30 70 50 75-10 165-20 185 35 215 5 275 25 270 70 300 60 320 75 330 90z" fill="#fff" opacity="${o}"/>`).join("")}</svg>`;
const foto = (d, i = 0) => `<span class="foto">${ganti(d)}${d.foto[i] ? `<img src="${esc(d.foto[i].url)}" alt="${esc(d.nama)}" loading="lazy">` : "<small>Foto belum tersedia</small>"}</span>`;
document.addEventListener("error", e => {
  if (e.target.matches?.(".foto img")) { const p = e.target.parentNode; e.target.remove(); p.insertAdjacentHTML("beforeend", "<small>Foto gagal dimuat</small>"); }
  else if (e.target.matches?.(".pin img")) e.target.outerHTML = ganti({kategori: "Danau"});
}, true);

const tempat = d => `${d.nama}, ${d.alamat}, ${d.daerah.replace("Kab.", "Kabupaten")}, Jawa Barat`;
const gmaps = d => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(tempat(d));
const tandaSimpan = d => `<button class="simpan" data-simpan="${d.id}" aria-pressed="${rencana.includes(d.id)}" aria-label="Simpan ${esc(d.nama)} ke rencana">${TANDA}</button>`;
const baris = d => `<button class="baris" data-buka="${d.id}">${foto(d)}<span><strong>${esc(d.nama)}</strong><span>${esc(d.kategori)}, ${esc(d.daerah)}</span></span></button>`;

// Daftar
let kat = "";
$("#daerah").innerHTML += [...new Set(DATA.map(d => d.daerah))].map(x => `<option>${esc(x)}</option>`).join("");
$("#kat").innerHTML = ["", ...new Set(DATA.map(d => d.kategori))].map(k => `<button data-kat="${k}" aria-pressed="${!k}">${k || "Semua"}</button>`).join("");
const daftar = () => {
  const q = $("#q").value.trim().toLowerCase(), w = $("#daerah").value;
  const h = DATA.filter(d => (!kat || d.kategori === kat) && (!w || d.daerah === w) && `${d.nama} ${d.alamat} ${d.daerah} ${d.kategori}`.toLowerCase().includes(q));
  $("#hitung").textContent = h.length + " tempat";
  $("#grid").innerHTML = h.map(d => `<article class="kartu"><button class="buka" data-buka="${d.id}">${foto(d)}<strong>${esc(d.nama)}</strong><span class="ket">${esc(d.alamat)}, ${esc(d.daerah)}</span><span class="ket">${esc(d.tiket || "Harga belum diketahui")}</span></button>${tandaSimpan(d)}</article>`).join("")
    || `<div class="kosong"><p>Tidak ada tempat yang cocok.</p><button class="tombol" data-hapus>Hapus pencarian</button></div>`;
};
$("#q").oninput = $("#daerah").onchange = daftar;

// Detail, dengan Google Maps
const detail = id => {
  const d = cari(id), f = d.foto;
  $("#detail").innerHTML = `<button class="tutup" aria-label="Tutup" autofocus>×</button>
  <div class="geser" tabindex="0" aria-label="Foto ${esc(d.nama)}">${(f.length ? f : [null]).map((p, i) => `<figure>${foto(d, i)}${p ? `<figcaption>${f.length > 1 ? `Foto ${i + 1} dari ${f.length}, geser untuk melihat. ` : ""}<a href="${esc(p.hal)}" target="_blank" rel="noopener">Foto: ${esc(p.oleh)}</a>, ${p.lurl ? `<a href="${esc(p.lurl)}" target="_blank" rel="noopener">${esc(p.lisensi)}</a>` : esc(p.lisensi)}, Wikimedia Commons</figcaption>` : ""}</figure>`).join("")}</div>
  <div class="badan"><div><h2 id="judul">${esc(d.nama)}</h2><p class="ket">${esc(d.alamat)}, ${esc(d.daerah)}</p><p>${esc(d.deskripsi)}</p>
  <dl><div><dt>Tiket (perkiraan)</dt><dd>${esc(d.tiket || "Belum diketahui")}</dd></div><div><dt>Jam buka (perkiraan)</dt><dd>${esc(d.jam || "Belum diketahui")}</dd></div></dl>
  ${d.catatan ? `<p class="catat">${esc(d.catatan)}</p>` : ""}
  <p class="sumber">${esc(d.status)}. Rujukan: ${d.sumber.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nama)}</a>`).join(", ")}</p></div>
  <div class="gmaps"><iframe title="Google Maps ${esc(d.nama)}" src="https://www.google.com/maps?q=${encodeURIComponent(tempat(d))}&hl=id&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
  <div class="aksi"><a class="tombol" href="${gmaps(d)}" target="_blank" rel="noopener">Buka di Google Maps</a><button class="tombol dua" data-simpan="${d.id}" data-teks aria-pressed="${rencana.includes(d.id)}">${rencana.includes(d.id) ? "Hapus dari rencana" : "Simpan ke rencana"}</button></div></div></div>`;
  // Satu entri riwayat, supaya tombol kembali ponsel menutup detail, bukan keluar dari website
  if (!$("#detail").open) { $("#detail").showModal(); history.pushState({detail: 1}, ""); document.documentElement.classList.add("kunci"); }
  $("#detail").scrollTop = 0;
};
$("#detail").onclose = () => {
  $("#detail").innerHTML = "";
  document.documentElement.classList.remove("kunci");
  if (history.state?.detail) history.back();
};
addEventListener("popstate", () => { if (!history.state?.detail && $("#detail").open) $("#detail").close(); });
if (history.state?.detail) history.replaceState(null, "");

// Peta semua lokasi
let map;
const pin = {};
const bukaPeta = () => {
  $("#daftarpeta").innerHTML = DATA.map(baris).join("");
  if (map) return map.invalidateSize();
  if (!window.L) { $("#map").textContent = "Peta tidak dapat dimuat."; return; }
  map = L.map("map");
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  const ada = DATA.filter(d => d.lat != null);
  ada.forEach(d => {
    pin[d.id] = L.marker([d.lat, d.lon], {alt: d.nama, title: d.nama + (d.presisi === "desa" ? " (perkiraan tingkat desa)" : ""), icon: L.divIcon({className: "pin " + d.presisi, iconSize: [46, 46], html: d.foto[0] ? `<img src="${esc(d.foto[0].url)}" alt="">` : ganti(d)})}).addTo(map).on("click", () => detail(d.id));
  });
  map.fitBounds(ada.map(d => [d.lat, d.lon]), {padding: [30, 30]});
};

// Rencana
const lihatRencana = () => {
  const r = rencana.map(cari);
  // Google Maps membatasi titik singgah, jadi rute memakai maksimal 9 tempat setelah titik awal pengguna
  const t = r.slice(0, 9).map(tempat);
  $("#isirencana").innerHTML = r.length ? `<ol>${r.map((d, i) => `<li>${baris(d)}<button class="urut" data-naik="${i}" ${i ? "" : "disabled"} aria-label="Naikkan ${esc(d.nama)}">↑</button><button class="urut" data-simpan="${d.id}" aria-label="Hapus ${esc(d.nama)}">×</button></li>`).join("")}</ol>
  <div class="aksi"><a class="tombol" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(t.at(-1))}${t.length > 1 ? "&waypoints=" + encodeURIComponent(t.slice(0, -1).join("|")) : ""}">Buka rute di Google Maps</a></div>${r.length > 9 ? '<p class="sumber">Rute memuat 9 tempat pertama.</p>' : ""}`
  : `<div class="kosong"><p>Belum ada tempat tersimpan. Tekan tanda buku pada tempat yang ingin dikunjungi, lalu rutenya bisa dibuka di Google Maps.</p><a class="tombol" href="#beranda">Cari tempat</a></div>`;
};

const segar = () => { $("#jml").textContent = rencana.length || ""; lihatRencana(); };
document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (e.target === $("#detail")) return $("#detail").close();
  if (!b) return;
  const s = b.dataset;
  if (b.className === "tutup") $("#detail").close();
  else if (s.simpan) {
    rencana = rencana.includes(s.simpan) ? rencana.filter(x => x !== s.simpan) : [...rencana, s.simpan];
    simpan(); segar();
    const ya = rencana.includes(s.simpan);
    document.querySelectorAll(`[data-simpan="${s.simpan}"][aria-pressed]`).forEach(x => { x.setAttribute("aria-pressed", ya); if ("teks" in x.dataset) x.textContent = ya ? "Hapus dari rencana" : "Simpan ke rencana"; });
  }
  else if (s.naik) { const i = +s.naik; [rencana[i - 1], rencana[i]] = [rencana[i], rencana[i - 1]]; simpan(); segar(); }
  else if ("kat" in s) { kat = s.kat; document.querySelectorAll("[data-kat]").forEach(x => x.setAttribute("aria-pressed", x === b)); daftar(); }
  else if ("hapus" in s) { $("#q").value = $("#daerah").value = ""; $('[data-kat=""]').click(); }
  else if (s.buka) {
    const d = cari(s.buka);
    if (b.closest("#daftarpeta") && map && d.lat != null) map.setView([d.lat, d.lon], 13);
    detail(s.buka);
  }
});

const rute = () => {
  const v = ["peta", "rencana"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "beranda";
  if ($("#detail").open) $("#detail").close();
  document.querySelectorAll("main").forEach(m => m.hidden = m.id !== v);
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.body.classList.toggle("peta-aktif", v === "peta");
  scrollTo(0, 0);
  if (v === "peta") bukaPeta();
};
addEventListener("hashchange", rute);
daftar(); segar(); rute();

// Pemasangan ke layar utama
const terpasang = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const tampil = el => { $("#pasang").hidden = el.hidden = false; };
let ajakan;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); ajakan = e; tampil($("#tombolpasang")); });
$("#tombolpasang").onclick = async () => { await ajakan?.prompt(); $("#pasang").hidden = true; };
if (!terpasang && (/iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1))) tampil($("#carapasang"));
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
