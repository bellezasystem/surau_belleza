// Lapisan data. Antara muka yang sama untuk mod demo (localStorage) dan Firebase.
(() => {
  const K = window.KONFIGURASI;
  const kurang = (baki) => new Error(baki > 0
    ? `Maaf, tinggal ${baki} lot sahaja pada hari ini. Sila kurangkan bilangan lot.`
    : 'Maaf, hari ini baru sahaja penuh. Sila pilih tarikh lain.');

  // ---------- Mod demo ----------
  function demo() {
    const KUNCI = 'surau-belleza-demo-v2';
    const pendengar = [];
    const contohSlip = () => {
      const c = document.createElement('canvas');
      c.width = 480; c.height = 320;
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 320);
      x.fillStyle = '#333'; x.font = '24px sans-serif';
      x.fillText('CONTOH SLIP (data demo)', 90, 165);
      return { jenis: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.7).split(',')[1] };
    };
    function benih() {
      const s = { hari: {}, tajaan: {}, slip: {}, tetapan: { ...K.tetapanAsal } };
      const nama = ['Contoh Penaja A', 'Contoh Penaja B', 'Contoh Penaja C', 'Contoh Penaja D', 'Contoh Penaja E'];
      const isi = [[1, 5], [1, 8], [2, 4], [2, 3], [3, 7], [5, 13], [6, 2], [8, 5], [12, 9],
        [15, 3], [17, 10], [17, 3], [19, 1], [21, 6], [27, 11], [29, 4]];
      isi.forEach(([hari, lot], i) => {
        const id = `SB${String(hari).padStart(2, '0')}-DEMO${i + 10}`;
        const status = i % 4 === 3 ? 'menunggu' : 'disahkan';
        s.tajaan[id] = { hari, lot, jumlah: lot * K.hargaLot, nama: nama[i % 5], telefon: '60125550100',
          emel: '', catatan: '', status, sebab: '', dicipta: Date.now() - (isi.length - i) * 5400000 };
        const k = s.hari[hari] || (s.hari[hari] = { ditempah: 0, sah: 0 });
        k.ditempah += lot;
        if (status === 'disahkan') k.sah += lot;
      });
      return s;
    }
    const baca = () => {
      const t = localStorage.getItem(KUNCI);
      if (t) return JSON.parse(t);
      const s = benih();
      localStorage.setItem(KUNCI, JSON.stringify(s));
      return s;
    };
    const tulis = (s) => {
      try { localStorage.setItem(KUNCI, JSON.stringify(s)); }
      catch { throw new Error('Storan demo penuh. Set semula data demo di halaman admin.'); }
      pendengar.forEach((f) => f());
    };
    const pantau = (pilih) => (cb) => {
      const f = () => cb(pilih(baca()));
      pendengar.push(f);
      f();
    };
    window.addEventListener('storage', () => pendengar.forEach((f) => f()));
    let cbAdmin = () => {};
    return {
      demo: true,
      pantauHari: pantau((s) => s.hari),
      pantauTetapan: pantau((s) => s.tetapan),
      pantauTajaan: pantau((s) => Object.entries(s.tajaan).map(([id, t]) => ({ id, ...t }))),
      async hantar(t, slip) {
        const s = baca();
        const k = T.kiraan(s.hari, t.hari);
        if (k.ditempah + t.lot > K.lotSehari) throw kurang(K.lotSehari - k.ditempah);
        const id = T.rujukanBaru(t.hari);
        s.tajaan[id] = { ...t, jumlah: t.lot * K.hargaLot, status: 'menunggu', sebab: '', dicipta: Date.now() };
        s.slip[id] = slip;
        s.hari[t.hari] = { ...k, ditempah: k.ditempah + t.lot };
        tulis(s);
        return id;
      },
      async slip(id) { return baca().slip[id] || contohSlip(); },
      async tukarStatus(id, status, sebab) {
        const s = baca();
        const t = s.tajaan[id];
        s.hari[t.hari] = T.kiraSemula(T.kiraan(s.hari, t.hari), t.lot, t.status, status);
        Object.assign(t, { status, sebab });
        tulis(s);
      },
      async simpanTetapan(v) { const s = baca(); s.tetapan = v; tulis(s); },
      pantauAdmin(cb) { cbAdmin = cb; cb(sessionStorage.getItem('surau-belleza-admin') ? 'admin' : null); },
      async masuk() { sessionStorage.setItem('surau-belleza-admin', '1'); cbAdmin('admin'); },
      async keluar() { sessionStorage.removeItem('surau-belleza-admin'); cbAdmin(null); },
      async setSemula() { localStorage.removeItem(KUNCI); tulis(baca()); },
    };
  }

  // ---------- Firebase ----------
  async function firebase() {
    const U = 'https://www.gstatic.com/firebasejs/10.14.1/';
    const [A, F, B] = await Promise.all(['app', 'firestore', 'auth']
      .map((m) => import(`${U}firebase-${m}.js`)));
    const app = A.initializeApp(K.firebase);
    const db = F.getFirestore(app);
    const auth = B.getAuth(app);
    const dok = (...p) => F.doc(db, ...p);
    const nombor = (d) => ({ ditempah: d.ditempah, sah: d.sah });
    return {
      demo: false,
      pantauHari: (cb, ralat) => F.onSnapshot(F.collection(db, 'hari'),
        (q) => cb(Object.fromEntries(q.docs.map((d) => [d.id, nombor(d.data())]))), ralat),
      pantauTetapan: (cb, ralat) => F.onSnapshot(dok('tetapan', 'umum'),
        (d) => cb({ ...K.tetapanAsal, ...d.data() }), ralat),
      pantauTajaan: (cb, ralat) => F.onSnapshot(F.collection(db, 'tajaan'),
        (q) => cb(q.docs.map((d) => {
          const t = d.data({ serverTimestamps: 'estimate' });
          return { ...t, id: d.id, dicipta: t.dicipta.toMillis() };
        })), ralat),
      // Tajaan, slip dan kiraan hari ditulis serentak. Peraturan Firestore
      // menolak jika kiraan melebihi 13 atau tidak sepadan dengan tajaan.
      async hantar(t, slip) {
        const id = T.rujukanBaru(t.hari);
        await F.runTransaction(db, async (x) => {
          const rh = dok('hari', String(t.hari));
          const d = await x.get(rh);
          const k = d.exists() ? nombor(d.data()) : { ditempah: 0, sah: 0 };
          if (k.ditempah + t.lot > K.lotSehari) throw kurang(K.lotSehari - k.ditempah);
          x.set(rh, { ditempah: k.ditempah + t.lot, sah: k.sah, akhir: id });
          x.set(dok('tajaan', id), { ...t, jumlah: t.lot * K.hargaLot, status: 'menunggu',
            sebab: '', dicipta: F.serverTimestamp() });
          x.set(dok('slip', id), slip);
        });
        return id;
      },
      async slip(id) {
        const d = await F.getDoc(dok('slip', id));
        if (!d.exists()) throw new Error('Slip tidak ditemui.');
        return d.data();
      },
      tukarStatus: (id, status, sebab) => F.runTransaction(db, async (x) => {
        const rt = dok('tajaan', id);
        const t = (await x.get(rt)).data();
        const rh = dok('hari', String(t.hari));
        const k = nombor((await x.get(rh)).data());
        x.update(rh, T.kiraSemula(k, t.lot, t.status, status));
        x.update(rt, { status, sebab, disemakOleh: auth.currentUser.email, disemakPada: F.serverTimestamp() });
      }),
      simpanTetapan: (v) => F.setDoc(dok('tetapan', 'umum'), v),
      pantauAdmin: (cb) => B.onAuthStateChanged(auth, async (u) => {
        if (!u) return cb(null);
        try {
          const d = await F.getDoc(dok('admin', u.uid));
          if (d.exists()) return cb(u.email);
          cb(null, `Akaun ini belum didaftarkan sebagai admin. UID: ${u.uid}`);
        } catch { cb(null, 'Akaun tidak dapat disemak. Periksa sambungan internet dan cuba lagi.'); }
        B.signOut(auth);
      }),
      async masuk(emel, kata) {
        try { await B.signInWithEmailAndPassword(auth, emel, kata); }
        catch (e) {
          throw new Error(e.code === 'auth/network-request-failed'
            ? 'Tiada sambungan internet.' : 'E-mel atau kata laluan tidak tepat.');
        }
      },
      keluar: () => B.signOut(auth),
    };
  }

  window.bukaData = async () => (K.firebase ? firebase() : demo());
  // Ralat Firebase mempunyai `code`; ralat kita sendiri sudah dalam Bahasa Melayu.
  window.mesejRalat = (e) => {
    if (!e.code) return e.message;
    return e.code === 'unavailable'
      ? 'Tiada sambungan internet. Sila cuba lagi.'
      : `Tidak berjaya disimpan. Sila cuba lagi atau hubungi pihak surau. (${e.code})`;
  };
})();
