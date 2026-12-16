const DB_KEYS = {
  USERS: "pmb_pengguna",
  PEMASUKAN: "pmb_pemasukan_bulanan",
  PENGELUARAN: "pmb_pengeluaran",
  SESSION: "pmb_session"
};

const NAMA_BULAN = [
  "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

function initSeedData() {
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    localStorage.setItem(
      DB_KEYS.USERS,
      JSON.stringify([
        {
          idPengguna: 1,
          nama: "Muhammad Fadli",
          email: "fadli@umb.ac.id",
          password: "123456"
        }
      ])
    );
  }

  if (!localStorage.getItem(DB_KEYS.PEMASUKAN)) {
    localStorage.setItem(
      DB_KEYS.PEMASUKAN,
      JSON.stringify([
        {
          idPemasukan: 1,
          idPengguna: 1,
          bulan: 12,
          tahun: 2026,
          nominal: 1500000
        }
      ])
    );
  }

  if (!localStorage.getItem(DB_KEYS.PENGELUARAN)) {
    localStorage.setItem(
      DB_KEYS.PENGELUARAN,
      JSON.stringify([
        {
          idPengeluaran: 1,
          idPengguna: 1,
          tanggal: "2026-12-03",
          nominal: 25000,
          kategori: "Jajan & Makan",
          keterangan: "Makan siang di kantin kampus"
        },
        {
          idPengeluaran: 2,
          idPengguna: 1,
          tanggal: "2026-12-07",
          nominal: 40000,
          kategori: "Ongkos Transportasi",
          keterangan: "Isi bensin dan parkir"
        },
        {
          idPengeluaran: 3,
          idPengguna: 1,
          tanggal: "2026-12-10",
          nominal: 35000,
          kategori: "Biaya Praktik & Kuliah",
          keterangan: ""
        }
      ])
    );
  }
}

function getData(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function parseNominal(val) {
  if (typeof val === "number") return val;
  const cleaned = String(val ?? "").replace(/\s+/g, "").replace(",", ".");
  return Number(cleaned);
}

function formatRupiah(angka) {
  return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function showAlert(elementId, message, type = "success") {
  const el = document.getElementById(elementId);
  el.textContent = message;
  el.className = `alert alert-${type}`;
  el.classList.remove("hidden");
}

function hideAlert(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.classList.add("hidden");
}

function openRegisterPage() {
  hideAlert("login-alert");
  hideAlert("register-alert");
  document.getElementById("login-section").classList.add("hidden");
  document.getElementById("register-section").classList.remove("hidden");
}

function openLoginPage() {
  hideAlert("register-alert");
  hideAlert("login-alert");
  document.getElementById("register-section").classList.add("hidden");
  document.getElementById("login-section").classList.remove("hidden");
}

// --- REGISTRASI (FR-01 / UC-01) ---
function kirimDataRegistrasi(nama, email, password) {
  const cleanNama = nama.trim();
  const cleanEmail = email.trim().toLowerCase();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  if (!cleanNama || cleanNama.length < 3 || !emailValid || !password || password.length < 6) {
    return {
      ok: false,
      message: "Registrasi gagal: Nama min. 3 karakter, email valid, dan password min. 6 karakter."
    };
  }

  const users = getData(DB_KEYS.USERS);
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, message: "Registrasi gagal: Email sudah terdaftar." };
  }

  const newUser = {
    idPengguna: users.length ? Math.max(...users.map((u) => u.idPengguna)) + 1 : 1,
    nama: cleanNama,
    email: cleanEmail,
    password
  };
  users.push(newUser);
  saveData(DB_KEYS.USERS, users);
  localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(newUser));

  return { ok: true, user: newUser };
}

function handleRegister(e) {
  e.preventDefault();
  const nama = document.getElementById("reg-nama").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;

  const res = kirimDataRegistrasi(nama, email, password);
  if (!res.ok) {
    showAlert("register-alert", res.message, "error");
    return;
  }

  document.getElementById("form-register").reset();
  hideAlert("register-alert");
  routeAfterAuth();
}

// --- LOGIN (FR-02 / UC-02) ---
function verifikasiLogin(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, message: "Login gagal: Email dan password wajib diisi." };
  }

  const users = getData(DB_KEYS.USERS);
  const user = users.find((u) => u.email === cleanEmail && u.password === password);
  if (!user) {
    return { ok: false, message: "Login gagal: Email atau password salah." };
  }

  localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(user));
  return { ok: true, user };
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  const res = verifikasiLogin(email, password);
  if (!res.ok) {
    showAlert("login-alert", res.message, "error");
    return;
  }

  hideAlert("login-alert");
  routeAfterAuth();
}

function handleLogout() {
  localStorage.removeItem(DB_KEYS.SESSION);
  document.getElementById("app-section").classList.add("hidden");
  document.getElementById("onboarding-section").classList.add("hidden");
  document.getElementById("register-section").classList.add("hidden");
  document.getElementById("login-section").classList.remove("hidden");
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(DB_KEYS.SESSION) || "null");
}

function routeAfterAuth() {
  const user = getCurrentUser();
  if (!user) return;

  const userPemasukan = getData(DB_KEYS.PEMASUKAN).filter((p) => p.idPengguna === user.idPengguna);
  document.getElementById("login-section").classList.add("hidden");
  document.getElementById("register-section").classList.add("hidden");

  if (userPemasukan.length === 0) {
    document.getElementById("app-section").classList.add("hidden");
    document.getElementById("onboarding-section").classList.remove("hidden");
    document.getElementById("btn-kembali-dashboard").classList.add("hidden");
    document.getElementById("onboard-user-name").textContent = user.nama;
    hideAlert("onboarding-alert");
    return;
  }

  document.getElementById("onboarding-section").classList.add("hidden");
  renderApp();
}

function openTambahAnggaranPage() {
  const user = getCurrentUser();
  if (!user) return;

  hideAlert("app-alert");
  hideAlert("onboarding-alert");
  document.getElementById("app-section").classList.add("hidden");
  document.getElementById("onboarding-section").classList.remove("hidden");
  document.getElementById("btn-kembali-dashboard").classList.remove("hidden");
  document.getElementById("onboard-user-name").textContent = user.nama;

  const bulanAktif = Number(document.getElementById("filter-bulan").value) || 12;
  const tahunAktif = Number(document.getElementById("filter-tahun").value) || 2026;
  document.getElementById("onboard-bulan").value = bulanAktif;
  document.getElementById("onboard-tahun").value = tahunAktif;

  const existing = cekPemasukanBulanan(user.idPengguna, bulanAktif, tahunAktif);
  document.getElementById("onboard-nominal").value = existing ? existing.nominal : "";
}

function kembaliKeDashboard() {
  hideAlert("onboarding-alert");
  document.getElementById("onboarding-section").classList.add("hidden");
  const bulanAktif = Number(document.getElementById("filter-bulan").value) || 12;
  const tahunAktif = Number(document.getElementById("filter-tahun").value) || 2026;
  renderApp(bulanAktif, tahunAktif);
}

// --- INPUT PEMASUKAN BULANAN DI AWAL (FR-03 / UC-03) ---
function inputPemasukan(bulan, tahun, nominal) {
  const user = getCurrentUser();
  const b = Number(bulan);
  const t = Number(tahun);
  const n = parseNominal(nominal);

  if (!Number.isInteger(b) || b < 1 || b > 12 || !Number.isInteger(t) || t < 2000 || !Number.isFinite(n) || n <= 0) {
    return { ok: false, message: "Data pemasukan tidak valid. Periksa kembali bulan, tahun, dan nominal." };
  }

  const listPemasukan = getData(DB_KEYS.PEMASUKAN);
  const idx = listPemasukan.findIndex(
    (p) => p.idPengguna === user.idPengguna && p.bulan === b && p.tahun === t
  );

  if (idx >= 0) {
    listPemasukan[idx].nominal = n;
  } else {
    listPemasukan.push({
      idPemasukan: listPemasukan.length ? Math.max(...listPemasukan.map((p) => p.idPemasukan)) + 1 : 1,
      idPengguna: user.idPengguna,
      bulan: b,
      tahun: t,
      nominal: n
    });
  }

  saveData(DB_KEYS.PEMASUKAN, listPemasukan);
  return { ok: true, bulan: b, tahun: t };
}

function handleOnboardingPemasukan(e) {
  e.preventDefault();
  const bulan = document.getElementById("onboard-bulan").value;
  const tahun = document.getElementById("onboard-tahun").value;
  const nominal = document.getElementById("onboard-nominal").value;

  const res = inputPemasukan(bulan, tahun, nominal);
  if (!res.ok) {
    showAlert("onboarding-alert", res.message, "error");
    return;
  }

  document.getElementById("form-onboarding-pemasukan").reset();
  document.getElementById("onboard-tahun").value = 2026;
  document.getElementById("onboarding-section").classList.add("hidden");
  renderApp(res.bulan, res.tahun);
  showAlert("app-alert", `Pemasukan bulanan ${NAMA_BULAN[res.bulan]} ${res.tahun} berhasil disimpan.`, "success");
}

// --- NAVIGASI DASHBOARD ---
function switchView(viewName) {
  hideAlert("app-alert");
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.classList.add("hidden");
  });
  document.getElementById(`view-${viewName}`).classList.remove("hidden");

  const titles = {
    pengeluaran: [
      "Pencatatan Harian",
      "Catat Pengeluaran",
      "Catat setiap transaksi pengeluaran harian Anda dengan rapi dan terukur."
    ],
    riwayat: [
      "Laporan & Riwayat",
      "Riwayat Pengeluaran",
      "Pantau daftar transaksi, total pengeluaran, dan sisa uang bulanan Anda."
    ]
  };

  document.getElementById("page-eyebrow").textContent = titles[viewName][0];
  document.getElementById("page-title").textContent = titles[viewName][1];
  document.getElementById("page-subtitle").textContent = titles[viewName][2];

  if (viewName === "pengeluaran") {
    renderRecentTransactions();
  }
  if (viewName === "riwayat") {
    const res = lihatRiwayat(
      Number(document.getElementById("filter-bulan").value),
      Number(document.getElementById("filter-tahun").value)
    );
    tampilkanRiwayat(res);
  }
}

// --- MENCATAT PENGELUARAN (FR-04 / UC-04) ---
function cekPemasukanBulanan(idPengguna, bulan, tahun) {
  const listPemasukan = getData(DB_KEYS.PEMASUKAN);
  return listPemasukan.find(
    (p) => p.idPengguna === idPengguna && p.bulan === bulan && p.tahun === tahun
  ) || null;
}

function catatPengeluaran(dataPengeluaran) {
  const user = getCurrentUser();
  const { tanggal, nominal, kategori, keterangan } = dataPengeluaran;
  const numNominal = parseNominal(nominal);
  const cleanKet = (keterangan || "").trim();

  if (!tanggal || !kategori || !Number.isFinite(numNominal) || numNominal <= 0) {
    return { ok: false, message: "Pencatatan gagal: Data pengeluaran tidak valid." };
  }

  const [tahunStr, bulanStr] = tanggal.split("-");
  const tahun = Number(tahunStr);
  const bulan = Number(bulanStr);

  const pemasukan = cekPemasukanBulanan(user.idPengguna, bulan, tahun);
  if (!pemasukan) {
    return {
      ok: false,
      message: `Pencatatan gagal: Pemasukan bulanan untuk ${NAMA_BULAN[bulan]} ${tahun} belum tersedia.`
    };
  }

  const listPengeluaran = getData(DB_KEYS.PENGELUARAN);
  listPengeluaran.push({
    idPengeluaran: listPengeluaran.length ? Math.max(...listPengeluaran.map((k) => k.idPengeluaran)) + 1 : 1,
    idPengguna: user.idPengguna,
    tanggal,
    nominal: numNominal,
    kategori,
    keterangan: cleanKet
  });

  saveData(DB_KEYS.PENGELUARAN, listPengeluaran);
  return { ok: true, bulan, tahun, message: "Pengeluaran berhasil dicatat." };
}

function handleCatatPengeluaran(e) {
  e.preventDefault();
  const tanggal = document.getElementById("keluar-tanggal").value;
  const kategori = document.getElementById("keluar-kategori").value;
  const nominal = document.getElementById("keluar-nominal").value;
  const keterangan = document.getElementById("keluar-keterangan").value;

  const res = catatPengeluaran({ tanggal, nominal, kategori, keterangan });
  if (!res.ok) {
    showAlert("app-alert", res.message, "error");
    return;
  }

  document.getElementById("form-pengeluaran").reset();
  document.getElementById("keluar-tanggal").value = tanggal;
  updateDashboardSummary(res.bulan, res.tahun);
  renderRecentTransactions();
  showAlert("app-alert", res.message, "success");
}

// --- MELIHAT RIWAYAT PENGELUARAN (FR-05 / UC-05) ---
function hitungTotalPengeluaran(items) {
  return items.reduce((sum, item) => sum + Number(item.nominal || 0), 0);
}

function hitungSisaUang(nominalPemasukan, totalPengeluaran) {
  return Number(nominalPemasukan || 0) - Number(totalPengeluaran || 0);
}

function lihatRiwayat(bulan, tahun) {
  const user = getCurrentUser();
  const b = Number(bulan);
  const t = Number(tahun);

  const pemasukanObj = cekPemasukanBulanan(user.idPengguna, b, t);
  const nominalPemasukan = pemasukanObj ? Number(pemasukanObj.nominal) : 0;

  const items = getData(DB_KEYS.PENGELUARAN).filter((k) => {
    if (k.idPengguna !== user.idPengguna) return false;
    const [y, m] = k.tanggal.split("-").map(Number);
    return y === t && m === b;
  });

  const totalPengeluaran = hitungTotalPengeluaran(items);
  const sisaUang = hitungSisaUang(nominalPemasukan, totalPengeluaran);

  return {
    bulan: b,
    tahun: t,
    found: items.length > 0,
    items,
    nominalPemasukan,
    totalPengeluaran,
    sisaUang
  };
}

function updateDashboardSummary(bulan, tahun) {
  const res = lihatRiwayat(bulan, tahun);

  document.getElementById("topbar-periode").textContent = `${NAMA_BULAN[bulan]} ${tahun}`;
  document.getElementById("sidebar-sisa-uang").textContent = formatRupiah(res.sisaUang);
  document.getElementById("sidebar-pemasukan-val").textContent = formatRupiah(res.nominalPemasukan);
  document.getElementById("sidebar-keluar-val").textContent = formatRupiah(res.totalPengeluaran);

  document.getElementById("dash-pemasukan").textContent = formatRupiah(res.nominalPemasukan);
  document.getElementById("dash-total-pengeluaran").textContent = formatRupiah(res.totalPengeluaran);
  document.getElementById("dash-sisa-uang").textContent = formatRupiah(res.sisaUang);
  document.getElementById("dash-jumlah-transaksi").textContent = `${res.items.length} transaksi tercatat`;

  const persenTerpakai = res.nominalPemasukan > 0
    ? Math.min(100, Math.round((res.totalPengeluaran / res.nominalPemasukan) * 100))
    : 0;
  const persenSisa = Math.max(0, 100 - persenTerpakai);

  document.getElementById("sidebar-progress-bar").style.width = `${persenTerpakai}%`;
  document.getElementById("sidebar-persen-pill").textContent = `Sisa ${persenSisa}%`;
  document.getElementById("dash-persen-sisa").textContent = `${persenSisa}% dana masih tersedia`;

  const topKatEl = document.getElementById("sidebar-top-kategori");
  const topKatNomEl = document.getElementById("sidebar-top-kategori-nominal");

  if (!res.items.length) {
    topKatEl.textContent = "Belum ada transaksi";
    topKatNomEl.textContent = "Rp 0 • 0 transaksi";
  } else {
    const grouped = {};
    res.items.forEach((item) => {
      if (!grouped[item.kategori]) grouped[item.kategori] = { total: 0, count: 0 };
      grouped[item.kategori].total += Number(item.nominal || 0);
      grouped[item.kategori].count += 1;
    });

    const topEntry = Object.entries(grouped).sort((a, b) => b[1].total - a[1].total)[0];
    topKatEl.textContent = topEntry[0];
    topKatNomEl.textContent = `${formatRupiah(topEntry[1].total)} • ${topEntry[1].count} transaksi`;
  }
}

function renderRecentTransactions() {
  const bulan = Number(document.getElementById("filter-bulan").value);
  const tahun = Number(document.getElementById("filter-tahun").value);
  const res = lihatRiwayat(bulan, tahun);
  const container = document.getElementById("recent-list-container");

  if (!res.items.length) {
    container.innerHTML = `<div class="empty-state">Belum ada catatan pengeluaran pada periode ini. Mulai catat pengeluaran pertama Anda di samping.</div>`;
    return;
  }

  const recent = [...res.items].reverse().slice(0, 5);
  container.innerHTML = recent
    .map(
      (item) => `
      <div class="recent-item">
        <div class="recent-meta">
          <strong>${item.kategori}${item.keterangan ? " • " + item.keterangan : ""}</strong>
          <small>${item.tanggal}</small>
        </div>
        <span class="recent-amount">-${formatRupiah(item.nominal)}</span>
      </div>`
    )
    .join("");
}

function tampilkanRiwayat(res) {
  document.getElementById("label-periode-riwayat").textContent = `${NAMA_BULAN[res.bulan]} ${res.tahun}`;
  document.getElementById("out-pemasukan").textContent = formatRupiah(res.nominalPemasukan);
  document.getElementById("out-total-pengeluaran").textContent = formatRupiah(res.totalPengeluaran);
  document.getElementById("out-sisa-uang").textContent = formatRupiah(res.sisaUang);

  const emptyMsg = document.getElementById("riwayat-empty-msg");
  const tableWrapper = document.getElementById("riwayat-table-wrapper");
  const tbody = document.getElementById("table-riwayat-body");

  if (!res.found) {
    emptyMsg.classList.remove("hidden");
    tableWrapper.classList.add("hidden");
    tbody.innerHTML = "";
    return;
  }

  emptyMsg.classList.add("hidden");
  tableWrapper.classList.remove("hidden");
  tbody.innerHTML = res.items
    .map(
      (item, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${item.tanggal}</td>
        <td><span class="badge-kat">${item.kategori}</span></td>
        <td>${item.keterangan || "-"}</td>
        <td class="text-right"><strong>${formatRupiah(item.nominal)}</strong></td>
      </tr>`
    )
    .join("");
}

function handleFilterRiwayat(e) {
  e.preventDefault();
  const bulan = Number(document.getElementById("filter-bulan").value);
  const tahun = Number(document.getElementById("filter-tahun").value);
  const res = lihatRiwayat(bulan, tahun);
  tampilkanRiwayat(res);
  updateDashboardSummary(bulan, tahun);
}

function renderApp(defaultBulan, defaultTahun) {
  const user = getCurrentUser();
  if (!user) return;

  const userPemasukan = getData(DB_KEYS.PEMASUKAN).filter((p) => p.idPengguna === user.idPengguna);
  const latestPemasukan = userPemasukan[userPemasukan.length - 1];

  const activeBulan = defaultBulan || (latestPemasukan ? latestPemasukan.bulan : 12);
  const activeTahun = defaultTahun || (latestPemasukan ? latestPemasukan.tahun : 2026);

  document.getElementById("login-section").classList.add("hidden");
  document.getElementById("register-section").classList.add("hidden");
  document.getElementById("onboarding-section").classList.add("hidden");
  document.getElementById("app-section").classList.remove("hidden");

  document.getElementById("display-user-name").textContent = user.nama;
  document.getElementById("display-user-email").textContent = user.email;
  document.getElementById("user-avatar-initial").textContent = user.nama.charAt(0).toUpperCase();

  document.getElementById("filter-bulan").value = activeBulan;
  document.getElementById("filter-tahun").value = activeTahun;

  const paddedMonth = String(activeBulan).padStart(2, "0");
  document.getElementById("keluar-tanggal").value = `${activeTahun}-${paddedMonth}-13`;

  updateDashboardSummary(activeBulan, activeTahun);
  switchView("pengeluaran");
}

initSeedData();
if (getCurrentUser()) {
  routeAfterAuth();
}