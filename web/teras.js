// Fungsi asas yang dikongsi oleh halaman penaja dan admin.
(() => {
  const K = window.KONFIGURASI;
  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos',
    'September', 'Oktober', 'November', 'Disember'];
  const SEL = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => SEL[c]);
  const rm = (n) => 'RM' + Number(n).toLocaleString('en-MY');
  const kiraan = (peta, h) => peta[h] || { ditempah: 0, sah: 0 };

  // Tempahan disimpan ikut hari Ramadhan (1-30), bukan tarikh Masihi. Jika
  // tarikh mula berubah selepas pengumuman, semua tarikh beralih bersama.
  function tarikhHari(mula, h) {
    const [t, b, d] = mula.split('-').map(Number);
    return new Date(t, b - 1, d + h - 1);
  }
  const pendek = (d) => `${d.getDate()} ${BULAN[d.getMonth()].slice(0, 3)}`;
  const penuh = (d) => `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
  const masa = (ms) => {
    const d = new Date(ms);
    return `${pendek(d)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  function sudahLepas(d) {
    const k = new Date();
    return d < new Date(k.getFullYear(), k.getMonth(), k.getDate());
  }

  // Grid kalendar bermula Isnin. `sel(h, tarikh)` memulangkan HTML setiap hari.
  function kalendar(mula, sel) {
    const kosong = (tarikhHari(mula, 1).getDay() + 6) % 7;
    const kepala = [1, 2, 3, 4, 5, 6, 0]
      .map((i) => `<div class="kepala">${i ? HARI[i].slice(0, 3) : 'Ahd'}</div>`).join('');
    let isi = '<div></div>'.repeat(kosong);
    for (let h = 1; h <= K.bilHari; h++) isi += sel(h, tarikhHari(mula, h));
    return kepala + isi;
  }

  // 012-345 6789 / +60123456789 -> 60123456789. Null jika tidak sah.
  function normalTelefon(s) {
    let n = String(s).replace(/\D/g, '');
    if (n.startsWith('0')) n = '6' + n;
    return /^60\d{8,10}$/.test(n) ? n : null;
  }

  // Rujukan tanpa huruf/angka yang mudah keliru (0/O, 1/I/L).
  function rujukanBaru(h) {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const r = crypto.getRandomValues(new Uint8Array(6));
    return `SB${String(h).padStart(2, '0')}-` + [...r].map((x) => A[x % A.length]).join('');
  }

  // Slip disimpan dalam Firestore (had 1 MB sedokumen), jadi gambar dimampatkan.
  const HAD_SLIP = 850000; // panjang base64
  const bacaBase64 = (blob) => new Promise((ok, gagal) => {
    const f = new FileReader();
    f.onload = () => ok(f.result.split(',')[1]);
    f.onerror = () => gagal(new Error('Fail tidak dapat dibaca.'));
    f.readAsDataURL(blob);
  });
  async function sediaSlip(fail) {
    if (fail.type === 'application/pdf') {
      const data = await bacaBase64(fail);
      if (data.length > HAD_SLIP) throw new Error('PDF terlalu besar (had 600 KB). Muat naik tangkap layar slip.');
      return { jenis: 'application/pdf', data };
    }
    if (!fail.type.startsWith('image/')) throw new Error('Sila pilih gambar atau PDF.');
    const alamat = URL.createObjectURL(fail);
    const g = new Image();
    try {
      await new Promise((ok, gagal) => { g.onload = ok; g.onerror = gagal; g.src = alamat; });
    } catch {
      throw new Error('Gambar ini tidak dapat dibuka. Cuba tangkap layar slip (JPG atau PNG).');
    } finally { URL.revokeObjectURL(alamat); }
    for (const [sisi, mutu] of [[1600, 0.8], [1300, 0.7], [1000, 0.6]]) {
      const s = Math.min(1, sisi / Math.max(g.width, g.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(g.width * s));
      c.height = Math.max(1, Math.round(g.height * s));
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(g, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', mutu).split(',')[1];
      if (data.length <= HAD_SLIP) return { jenis: 'image/jpeg', data };
    }
    throw new Error('Gambar terlalu besar. Cuba tangkap layar slip.');
  }

  // Perubahan kiraan hari apabila status bertukar. Melontar jika lot tidak cukup.
  function kiraSemula(k, lot, lama, baharu) {
    const pegang = (s) => (s === 'ditolak' ? 0 : lot);
    const sah = (s) => (s === 'disahkan' ? lot : 0);
    const r = {
      ditempah: k.ditempah - pegang(lama) + pegang(baharu),
      sah: k.sah - sah(lama) + sah(baharu),
    };
    if (r.ditempah > K.lotSehari) {
      throw new Error(`Lot tidak mencukupi. Tinggal ${K.lotSehari - k.ditempah} lot kosong pada hari ini.`);
    }
    return r;
  }

  window.T = { esc, rm, kiraan, tarikhHari, pendek, penuh, masa, sudahLepas, kalendar,
    normalTelefon, rujukanBaru, sediaSlip, kiraSemula };
})();
