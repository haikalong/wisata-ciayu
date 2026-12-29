{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cari = id => DATA.find(d => d.id === id);
const ik = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const TANDA = ik("simpan");
const daerahCocok = (d, w) => !w || d.daerah.includes(w);
const tombolPilih = (nama, nilai, data, on) => `<button data-${data}="${esc(nilai)}" aria-pressed="${on}">${esc(nama)}</button>`;

// Rencana disimpan di perangkat pengunjung
let rencana = [];
try { rencana = JSON.parse(localStorage.getItem("rencana") || "[]").filter(cari); } catch {}
const simpan = () => { try { localStorage.setItem("rencana", JSON.stringify(rencana)); } catch {} };

// Gambar pengganti bila foto belum ada atau gagal dimuat
const WARNA = {Sejarah:"#b9532f",Religi:"#1f7a78",Budaya:"#8a3560",Danau:"#1d6fa8",Pantai:"#2389a8",Alam:"#2f8357",Edukasi:"#7a6a1f",Keluarga:"#a3561c"};
const ganti = d => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="${WARNA[d.kategori]}"/><circle cx="300" cy="80" r="34" fill="#fff" opacity=".35"/>${[[-40,300,1.5,.22],[90,310,1.7,.3],[-110,340,2,.45]].map(([x,y,s,o]) => `<path transform="translate(${x} ${y-90*s}) scale(${s})" d="M0 90C0 40 50 30 70 50 75-10 165-20 185 35 215 5 275 25 270 70 300 60 320 75 330 90z" fill="#fff" opacity="${o}"/>`).join("")}</svg>`;
const foto = (d, i = 0) => `<span class="foto">${ganti(d)}${d.foto[i] ? `<img src="${esc(d.foto[i].url)}" alt="${esc(d.nama)}" loading="lazy">` : d.ilustrasi ? `<img src="${esc(d.ilustrasi)}" alt="" loading="lazy"><small>Ilustrasi</small>` : "<small>Foto belum tersedia</small>"}</span>`;
document.addEventListener("error", e => {
  if (e.target.matches?.(".foto img")) { const p = e.target.parentNode; e.target.remove(); p.insertAdjacentHTML("beforeend", "<small>Foto gagal dimuat</small>"); }
  else if (e.target.matches?.(".pin img")) e.target.outerHTML = ganti({kategori: "Danau"});
}, true);

const tempat = d => `${d.nama}, ${d.alamat}, ${d.daerah.replace("Kab.", "Kabupaten")}, Jawa Barat`;
const gmaps = d => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(tempat(d));
const tandaSimpan = d => `<button class="simpan" data-simpan="${d.id}" aria-pressed="${rencana.includes(d.id)}" aria-label="Simpan ${esc(d.nama)} ke rencana">${TANDA}</button>`;
const baris = d => `<button class="baris" data-buka="${d.id}">${foto(d)}<span><strong>${esc(d.nama)}</strong><span>${esc(d.kategori)}, ${esc(d.daerah)}</span></span></button>`;

// Beranda
const kartu = d => `<article class="kartu"><button class="buka" data-buka="${d.id}">${foto(d)}<strong>${esc(d.nama)}</strong><span class="ket">${esc(d.daerah)} · ${esc(d.kategori)}</span><span class="ket">${esc(d.tiket || "Belum ada data tiket")}</span></button>${tandaSimpan(d)}</article>`;
const bergambar = d => d.foto.length || d.ilustrasi;
$("#jumlahtempat").textContent = DATA.length;
$("#gunung").innerHTML = ["panyaweuyan", "cicerem", "linggarjati", "darma"].map(cari).map(kartu).join("");
$("#laut").innerHTML = ["karangsong", "biawak", "tirtamaya"].map(cari).map(kartu).join("");
document.querySelectorAll("[data-pilihdaerah]").forEach(b => b.querySelector("small").textContent = DATA.filter(d => daerahCocok(d, b.dataset.pilihdaerah)).length + " tempat");
$("#caridepan").onsubmit = e => { e.preventDefault(); buka({q: e.target.q.value}); e.target.q.blur(); };

// Daftar
const DAERAH = ["Cirebon", "Indramayu", "Majalengka", "Kuningan"];
let kat = "", wil = "";
const daftar = () => {
  const q = $("#q").value.trim().toLowerCase();
  $("#kat").innerHTML = ["", "Alam", "Danau", "Pantai", "Sejarah", "Keluarga", "Budaya", "Religi", "Edukasi"].map(k => tombolPilih(k || "Semua", k, "kat", k === kat)).join("");
  $("#daerah").innerHTML = ["", ...DAERAH].map(w => tombolPilih(w || "Semua daerah", w, "wil", w === wil)).join("");
  const h = DATA.filter(d => (!kat || d.kategori === kat) && daerahCocok(d, wil) && `${d.nama} ${d.alamat} ${d.daerah} ${d.kategori}`.toLowerCase().includes(q));
  const f = h.filter(bergambar), t = h.filter(d => !bergambar(d));
  $("#hitung").textContent = h.length + " tempat";
  $("#grid").innerHTML = f.map(kartu).join("") || (h.length ? "" : `<div class="kosong"><p>Tidak ada tempat yang cocok. Coba kategori atau daerah lain.</p><button class="tombol" data-hapus>Hapus pencarian</button></div>`);
  $("#grid").hidden = !f.length && h.length > 0;
  $("#tanpafoto").hidden = !t.length;
  $("#gridteks").innerHTML = t.map(d => `<li><button class="buka" data-buka="${d.id}"><strong>${esc(d.nama)}</strong><span class="ket">${esc(d.daerah)} · ${esc(d.kategori)}</span><span class="ket">${esc(d.tiket || "Belum ada data tiket")}</span></button>${tandaSimpan(d)}</li>`).join("");
};
const geserKe = b => b?.scrollIntoView({block: "nearest", inline: "center"});
const buka = f => {
  kat = f.kat || ""; wil = f.wil || ""; $("#q").value = f.q || "";
  daftar(); location.hash = "daftar";
};
$("#q").oninput = daftar;

// Acara: acara.json diperbarui otomatis setiap pagi; acara yang sudah lewat disembunyikan di sini juga
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const pecah = s => s.split("-").map(Number);
const tulisTanggal = s => { const [t, b, h] = pecah(s); return `${h} ${BULAN[b - 1]} ${t}`; };
const hariIni = new Date().toLocaleDateString("sv", {timeZone: "Asia/Jakarta"});
const pada = (l, t) => l.filter(a => a.mulai <= t && t <= a.selesai);
const kotak = a => {
  const [, b, h] = pecah(a.mulai), [, b2, h2] = pecah(a.selesai), sama = a.mulai === a.selesai;
  return `<span class="tgl${sama ? "" : " panjang"}"><b>${sama ? h : b === b2 ? `${h}–${h2}` : `${h}/${b}–${h2}/${b2}`}</b>${BULAN[b - 1].slice(0, 3)}</span>`;
};
const rincian = a => `${a.jam ? "Pukul " + esc(a.jam) : "Jam belum pasti"} · ${esc(a.harga || "Harga tidak disebut")}`;
let acara = [], tglPilih = "", wilAcara = "", acaraGagal = false;
const lihatAcara = () => {
  const l = acara.filter(a => !wilAcara || a.daerah === wilAcara), isi = tglPilih ? pada(l, tglPilih) : l;
  const x = $("#hari").scrollLeft, [t, b, h] = pecah(hariIni);
  $("#hari").innerHTML = Array.from({length: 45}, (_, i) => {
    const d = new Date(Date.UTC(t, b - 1, h + i)), s = d.toISOString().slice(0, 10), n = pada(l, s).length;
    return `<button data-tgl="${s}" aria-pressed="${s === tglPilih}" aria-label="${tulisTanggal(s)}, ${n} acara"${n ? ' class="ada"' : ""}><span>${i ? ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][d.getUTCDay()] : "Ini"}</span><b>${d.getUTCDate()}</b></button>`;
  }).join("");
  $("#hari").scrollLeft = x;
  $("#acaradaerah").innerHTML = ["", ...DAERAH].map(w => tombolPilih(w || "Semua daerah", w, "wilacara", w === wilAcara)).join("");
  $("#judulacara").textContent = tglPilih ? tulisTanggal(tglPilih) : isi.length + " acara mendatang";
  $("#semuatanggal").hidden = !tglPilih;
  $("#isiacara").innerHTML = isi.map(a => `<li>${kotak(a)}<div><h3>${esc(a.nama)}</h3><p>${esc(a.tempat)}<br>${esc(a.daerah)} · ${esc(a.jenis)}</p><p class="rinci">${rincian(a)}</p></div><a href="${esc(a.sumber.url)}" target="_blank" rel="noopener" aria-label="Buka sumber ${esc(a.nama)}, ${esc(a.sumber.nama)}">${ik("luar")}</a></li>`).join("")
    || `<li class="kosong"><p><strong>${acaraGagal ? "Daftar acara tidak dapat dimuat" : "Belum ada acara"}</strong></p><p>${acaraGagal ? "Periksa sambungan internet, lalu buka lagi halaman ini." : "Coba tanggal atau daerah lain. Daftar ini diperiksa lagi setiap pagi."}</p></li>`;
};
lihatAcara();
fetch("acara.json", {cache: "no-cache"}).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(j => {
  acara = j.acara.filter(a => a.selesai >= hariIni && /^https:\/\//.test(a.sumber.url)).sort((a, b) => a.mulai.localeCompare(b.mulai) || (a.jam || "99").localeCompare(b.jam || "99"));
  $("#diperbarui").textContent = `Diperbarui ${tulisTanggal(j.diperbarui)}. Pastikan ke penyelenggara sebelum datang.`;
  $("#acaradepan").hidden = !acara.length;
  $("#semuaacara").textContent = acara.length + " acara";
  // Paling banyak dua acara per tanggal, supaya satu malam ramai tidak menutup acara lain
  const per = {}, dekat = acara.filter(a => (per[a.mulai] = (per[a.mulai] || 0) + 1) <= 2).slice(0, 4);
  $("#acaradekat").innerHTML = dekat.map(a => `<a class="acarakartu" href="#acara" data-ketanggal="${a.mulai < hariIni ? hariIni : a.mulai}">${kotak(a)}<span><strong>${esc(a.nama)}</strong><span class="ket">${esc(a.tempat)}</span><span class="rinci">${rincian(a)}</span></span></a>`).join("");
  lihatAcara();
}).catch(() => { acaraGagal = true; lihatAcara(); });

// Detail, dengan Google Maps
const detail = id => {
  const d = cari(id), f = d.foto;
  $("#detail").innerHTML = `<button class="tutup" aria-label="Tutup" autofocus>×</button>
  <div class="geser" tabindex="0" aria-label="Foto ${esc(d.nama)}">${(f.length ? f : [null]).map((p, i) => `<figure>${foto(d, i)}${p ? `<figcaption>${f.length > 1 ? `Foto ${i + 1} dari ${f.length}, geser untuk melihat. ` : ""}<a href="${esc(p.hal)}" target="_blank" rel="noopener">Foto: ${esc(p.oleh)}</a>, ${p.lurl ? `<a href="${esc(p.lurl)}" target="_blank" rel="noopener">${esc(p.lisensi)}</a>` : esc(p.lisensi)}, Wikimedia Commons</figcaption>` : ""}</figure>`).join("")}</div>
  <div class="badan"><div><h2 id="judul">${esc(d.nama)}</h2><p class="ket">${esc(d.kategori)} · ${esc(d.alamat)}, ${esc(d.daerah)}</p><p>${esc(d.deskripsi)}</p>
  <dl><div>${ik("tiket")}<dt>Tiket (perkiraan)</dt><dd>${esc(d.tiket || "Belum diketahui")}</dd></div><div>${ik("jam")}<dt>Jam buka (perkiraan)</dt><dd>${esc(d.jam || "Belum diketahui")}</dd></div><div>${ik("pin")}<dt>Titik lokasi</dt><dd>${{titik: "Pasti", desa: "Perkiraan desa"}[d.presisi] || "Belum ada"}</dd></div></dl>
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

// Peta: mula-mula satu penanda per wilayah, lalu tempat-tempatnya setelah wilayah dipilih
const WILAYAH = ["Kota Cirebon", "Kab. Cirebon", "Indramayu", "Majalengka", "Kuningan"];
const LETAK = {"Kota Cirebon": [-6.75, 108.62], "Kab. Cirebon": [-6.62, 108.38], Indramayu: [-6.45, 108.17], Majalengka: [-6.85, 108.19], Kuningan: [-7.0, 108.53]};
let map, lapis, garis, tanda = [], wilPeta = "";
// Pin yang bertumpuk digeser sedikit; titik dan garis kecil menunjukkan letak aslinya
const renggang = () => {
  garis.clearLayers();
  const P = tanda.map(m => ({m, a: map.latLngToLayerPoint(m.getLatLng()), x: 0, y: 0}));
  P.forEach((p, i) => { p.x = p.a.x + i * .01; p.y = p.a.y; });
  for (let n = 0; n < 200; n++) for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) {
    const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y, r = Math.hypot(dx, dy);
    if (r < 46) { const g = (46 - r) / 2 / r; a.x += dx * g; a.y += dy * g; b.x -= dx * g; b.y -= dy * g; }
  }
  P.forEach(({m, a, x, y}) => {
    const e = m.getElement();
    e.style.marginLeft = x - a.x - 22 + "px"; e.style.marginTop = y - a.y - 22 + "px";
    if (Math.hypot(x - a.x, y - a.y) < 3) return;
    L.polyline([m.getLatLng(), map.layerPointToLatLng([x, y])], {color: "#0f2340", weight: 1.5, interactive: false}).addTo(garis);
    L.circleMarker(m.getLatLng(), {radius: 4, color: "#fff", weight: 1.5, fillColor: "#0f2340", fillOpacity: 1, interactive: false}).addTo(garis);
  });
};
const lihatPeta = () => {
  $("#wilayahpeta").innerHTML = ["", ...WILAYAH].map(w => tombolPilih(w || "Semua", w, "wilpeta", w === wilPeta)).join("");
  const isi = DATA.filter(d => !wilPeta || d.daerah === wilPeta), ada = isi.filter(d => d.lat != null), tanpa = isi.length - ada.length;
  $("#legenda").textContent = wilPeta ? "Tepi putus-putus: letak perkiraan di tingkat desa." + (tanpa ? ` ${tanpa} tempat belum punya titik.` : "") : "Ketuk salah satu wilayah untuk melihat tempatnya.";
  $("#daftarpeta").innerHTML = isi.map(baris).join("");
  $("#daftarpeta").scrollTo(0, 0);
  if (!map) return;
  lapis.clearLayers(); garis.clearLayers(); tanda = [];
  if (!wilPeta) {
    WILAYAH.forEach(w => {
      const d = DATA.filter(d => d.daerah === w);
      L.marker(LETAK[w], {alt: `${w}, ${d.length} tempat`, icon: L.divIcon({className: "kumpul", iconSize: [104, 78], html: `<b>${d.length}</b><span>${w}</span>`})}).addTo(lapis).on("click", () => pilihWilayah(w));
    });
    map.fitBounds(Object.values(LETAK), {paddingTopLeft: [104, 104], paddingBottomRight: [56, 48]});
    return;
  }
  tanda = ada.map(d => L.marker([d.lat, d.lon], {alt: d.nama, title: d.nama + (d.presisi === "desa" ? " (perkiraan tingkat desa)" : ""), riseOnHover: true, icon: L.divIcon({className: "pin " + d.presisi, iconSize: [44, 44], html: bergambar(d) ? `<img src="${esc(d.foto[0]?.url || d.ilustrasi)}" alt="">` : `<span style="background:${WARNA[d.kategori]}">${esc(d.nama.replace(/^(Pantai|Curug|Situ|Bukit|Desa Wisata|Kolam Renang|Kampung|Makam|Hutan Kera) /, "")[0])}</span>`})}).addTo(lapis).on("click", () => detail(d.id)));
  map.fitBounds(ada.map(d => [d.lat, d.lon]), {paddingTopLeft: [60, 90], paddingBottomRight: [40, 40], maxZoom: 14});
  renggang();
};
const pilihWilayah = w => { wilPeta = w; lihatPeta(); geserKe($("#wilayahpeta [aria-pressed=true]")); };
const bukaPeta = () => {
  if (map) return map.invalidateSize();
  if (window.L) {
    map = L.map("map");
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
    lapis = L.layerGroup().addTo(map); garis = L.layerGroup().addTo(map);
    map.on("zoomend", renggang);
  } else $("#map").textContent = "Peta tidak dapat dimuat.";
  lihatPeta();
};

// Rencana
const lihatRencana = () => {
  const r = rencana.map(cari);
  // Google Maps membatasi titik singgah, jadi rute memakai maksimal 9 tempat setelah titik awal pengguna
  const t = r.slice(0, 9).map(tempat);
  // Perkiraan memakai angka pertama pada data tiket (harga dewasa, hari biasa)
  const harga = r.map(d => /^gratis/i.test(d.tiket) ? 0 : +(d.tiket.match(/Rp([\d.]+)/)?.[1].replaceAll(".", "") ?? NaN));
  const kosong = harga.filter(isNaN).length;
  $("#ringkas").textContent = r.length ? `${r.length} tempat · tiket mulai sekitar Rp${harga.filter(x => !isNaN(x)).reduce((a, b) => a + b, 0).toLocaleString("id-ID")} per orang${kosong ? `, ${kosong} tempat belum ada harganya` : ""}` : "Belum ada tempat tersimpan";
  $("#isirencana").innerHTML = r.length ? `<ol>${r.map((d, i) => `<li>${baris(d)}<button class="urut" data-naik="${i}" ${i ? "" : "disabled"} aria-label="Naikkan ${esc(d.nama)}">${ik("naik")}</button><button class="urut" data-simpan="${d.id}" aria-label="Hapus ${esc(d.nama)}">${ik("x")}</button></li>`).join("")}</ol>
  <div class="aksi"><a class="tombol" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(t.at(-1))}${t.length > 1 ? "&waypoints=" + encodeURIComponent(t.slice(0, -1).join("|")) : ""}">Buka rute di Google Maps</a></div>${r.length > 9 ? '<p class="sumber">Rute memuat 9 tempat pertama.</p>' : ""}`
  : `<div class="kosong"><p>Tekan tanda buku pada tempat yang ingin dikunjungi, lalu rutenya bisa dibuka di Google Maps.</p><a class="tombol" href="#daftar">Cari tempat</a></div>`;
};

const segar = () => { $("#jml").textContent = rencana.length || ""; lihatRencana(); };
document.addEventListener("click", e => {
  const b = e.target.closest("button"), a = e.target.closest("[data-ketanggal]");
  if (e.target === $("#detail")) return $("#detail").close();
  if (a) { tglPilih = a.dataset.ketanggal; wilAcara = ""; lihatAcara(); return; }
  if (e.target.closest("#semuaacara, nav a")) { tglPilih = ""; lihatAcara(); return; }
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
  else if ("kat" in s || "wil" in s) {
    const [g, k] = "kat" in s ? ["#kat", "kat"] : ["#daerah", "wil"], x = $(g).scrollLeft;
    if (k === "kat") kat = s.kat; else wil = s.wil;
    daftar(); $(g).scrollLeft = x;
    const n = $(g + " [aria-pressed=true]"); n.focus({preventScroll: true}); geserKe(n);
  }
  else if ("hapus" in s) { kat = wil = $("#q").value = ""; daftar(); }
  else if (s.pilihdaerah) buka({wil: s.pilihdaerah});
  else if (s.pilihkat) buka({kat: s.pilihkat});
  else if (s.tgl) { tglPilih = tglPilih === s.tgl ? "" : s.tgl; lihatAcara(); $(`[data-tgl="${s.tgl}"]`).focus({preventScroll: true}); }
  else if (b.id === "semuatanggal") { tglPilih = ""; lihatAcara(); }
  else if ("wilacara" in s) { const x = $("#acaradaerah").scrollLeft; wilAcara = s.wilacara; lihatAcara(); $("#acaradaerah").scrollLeft = x; const n = $("#acaradaerah [aria-pressed=true]"); n.focus({preventScroll: true}); geserKe(n); }
  else if ("wilpeta" in s) { pilihWilayah(s.wilpeta); $("#wilayahpeta [aria-pressed=true]").focus({preventScroll: true}); }
  else if (s.buka) {
    const d = cari(s.buka);
    if (b.closest("#daftarpeta") && map && d.lat != null) map.setView([d.lat, d.lon], 13);
    detail(s.buka);
  }
});

const rute = () => {
  const v = ["daftar", "acara", "peta", "rencana"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "beranda";
  if ($("#detail").open) $("#detail").close();
  document.querySelectorAll("main").forEach(m => m.hidden = m.id !== v);
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.body.dataset.layar = v;
  scrollTo(0, 0);
  if (v === "daftar") { geserKe($("#kat [aria-pressed=true]")); geserKe($("#daerah [aria-pressed=true]")); scrollTo(0, 0); }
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
