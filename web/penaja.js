(async () => {
  const K = window.KONFIGURASI;
  const $ = (id) => document.getElementById(id);
  let D, kiraan = null, tetapan = null, pilih = null, slip = null, nomborSlip = 0;

  const baki = (h) => K.lotSehari - T.kiraan(kiraan, h).ditempah;
  const tutup = (h) => baki(h) <= 0 || T.sudahLepas(T.tarikhHari(tetapan.mula, h));
  function ralat(m) {
    $('ralat').textContent = m || '';
    $('ralat').hidden = !m;
  }

  function lukis() {
    if (!kiraan || !tetapan) return;
    const hujung = [1, K.bilHari].map((h) => T.pendek(T.tarikhHari(tetapan.mula, h)));
    $('julat').textContent = `${hujung[0]} hingga ${hujung[1]}, tertakluk kepada pengumuman rasmi tarikh Ramadhan.`;
    const fokus = document.activeElement?.dataset?.h;
    $('kalendar').innerHTML = T.kalendar(tetapan.mula, (h, d) => {
      const b = baki(h);
      const lepas = T.sudahLepas(d);
      const teks = lepas ? 'Lepas' : b <= 0 ? 'Penuh' : `${b} lot`;
      return `<button type="button" class="hari ${b <= 0 ? 'penuh' : ''}" data-h="${h}" ${tutup(h) ? 'disabled' : ''}
        aria-pressed="${h === pilih}" aria-label="${h} Ramadhan, ${T.penuh(d)}, ${b > 0 && !lepas ? b + ' lot kosong' : teks}">
        <b>${h}</b><small>${T.pendek(d)}</small>
        <i class="bar"><i style="width:${(K.lotSehari - b) / K.lotSehari * 100}%"></i></i><span>${teks}</span></button>`;
    });
    if (fokus) $('kalendar').querySelector(`[data-h="${fokus}"]`)?.focus();
    if (pilih) lukisBorang();
  }

  function lukisBorang() {
    const b = baki(pilih);
    $('tarikhPilih').textContent = `${pilih} Ramadhan`;
    $('baki').innerHTML = `${T.penuh(T.tarikhHari(tetapan.mula, pilih))}
      <span>Lot Telah Ditempah: <b>${K.lotSehari - b}</b></span>
      <span>Lot Masih Belum Ditempah: <b>${b}</b></span>
      ${b > 0 ? '' : '<span>Hari ini sudah penuh. Sila pilih tarikh lain.</span>'}`;
    $('lot').max = Math.max(1, b);
    $('semua').hidden = b < 2;
    $('semua').textContent = `Taja semua ${b} lot`;
    const ada = tetapan.noAkaun;
    $('bank').innerHTML = ada
      ? `<span>${T.esc(tetapan.bank)}</span><strong>${T.esc(tetapan.noAkaun)}</strong><span>${T.esc(tetapan.namaAkaun)}</span>
         <button type="button" class="pautan" id="salin">Salin no. akaun</button>`
      : '<span>No. akaun surau belum ditetapkan oleh admin.</span>';
    $('qr').hidden = !ada || ada.replace(/\D/g, '') !== K.akaunQr;
    // Penaja sebenar tidak boleh menghantar selagi akaun bank belum ada.
    $('hantar').disabled = b <= 0 || (!ada && !D.demo);
    kira();
  }

  function kira() {
    const n = Number($('lot').value);
    const ok = Number.isInteger(n) && n >= 1 && n <= baki(pilih);
    $('jumlah').textContent = ok ? T.rm(n * K.hargaLot) : '–';
    $('jumlahQr').textContent = ok ? T.rm(n * K.hargaLot) : 'tajaan anda';
    $('tolak').disabled = n <= 1;
    $('tambah').disabled = n >= baki(pilih);
    return ok ? n : null;
  }
  const setLot = (n) => {
    $('lot').value = Math.min(Math.max(1, n || 1), Math.max(1, baki(pilih)));
    kira();
  };

  $('kalendar').addEventListener('click', (e) => {
    const s = e.target.closest('.hari');
    if (!s || s.disabled) return;
    pilih = Number(s.dataset.h);
    $('belum').hidden = $('siap').hidden = true;
    $('borang').hidden = false;
    ralat();
    lukis();
    setLot(Number($('lot').value));
    if (matchMedia('(max-width: 899px)').matches) {
      $('tarikhPilih').focus({ preventScroll: true });
      $('panel').scrollIntoView({ block: 'start' });
    }
  });
  $('tolak').onclick = () => setLot(Number($('lot').value) - 1);
  $('tambah').onclick = () => setLot(Number($('lot').value) + 1);
  $('semua').onclick = () => setLot(baki(pilih));
  $('lot').oninput = kira;
  $('bank').addEventListener('click', async (e) => {
    if (e.target.id !== 'salin') return;
    try {
      await navigator.clipboard.writeText(tetapan.noAkaun);
      e.target.textContent = 'Disalin';
    } catch { e.target.textContent = 'Tidak dapat disalin'; }
  });

  function kosongkanSlip() {
    slip = null;
    $('slip').value = '';
    $('labelSlip').textContent = 'Muat naik slip bank';
    $('pratonton').hidden = true;
  }
  $('slip').onchange = async () => {
    const f = $('slip').files[0];
    if (!f) return;
    const n = ++nomborSlip;
    ralat();
    kosongkanSlip();
    $('labelSlip').textContent = 'Menyediakan slip…';
    try {
      const s = await T.sediaSlip(f);
      if (n !== nomborSlip) return; // fail lain telah dipilih
      slip = s;
      $('labelSlip').textContent = `Slip dipilih: ${f.name}. Tukar`;
      if (s.jenis === 'image/jpeg') {
        $('pratonton').src = `data:image/jpeg;base64,${s.data}`;
        $('pratonton').hidden = false;
      }
    } catch (e) {
      if (n !== nomborSlip) return;
      kosongkanSlip();
      ralat(e.message);
    }
  };

  $('borang').onsubmit = async (e) => {
    e.preventDefault();
    ralat();
    const lot = kira();
    const nama = $('nama').value.trim();
    const telefon = T.normalTelefon($('telefon').value);
    const emel = $('emel').value.trim();
    const gagal = (id, m) => { ralat(m); $(id).focus(); };
    if (!lot) return gagal('lot', `Bilangan lot mesti antara 1 dan ${baki(pilih)}.`);
    if (nama.length < 3) return gagal('nama', 'Sila isi nama penuh.');
    if (!telefon) return gagal('telefon', 'No. telefon tidak sah. Contoh: 012-345 6789.');
    if (!$('emel').checkValidity()) return gagal('emel', 'Alamat e-mel tidak sah.');
    if (!slip) return gagal('slip', 'Sila muat naik slip bank.');
    const hari = pilih;
    $('hantar').disabled = true;
    $('hantar').textContent = 'Menghantar…';
    try {
      const id = await D.hantar({ hari, lot, nama, telefon, emel, catatan: $('catatan').value.trim() }, slip);
      $('siap').innerHTML = `<h2 tabindex="-1">Terima kasih, ${T.esc(nama)}</h2>
        <p>Tajaan anda telah diterima dan sedang menunggu pengesahan admin surau.</p>
        <dl><dt>No. rujukan</dt><dd><strong>${id}</strong></dd>
        <dt>Tarikh</dt><dd>${hari} Ramadhan<br>${T.penuh(T.tarikhHari(tetapan.mula, hari))}</dd>
        <dt>Tajaan</dt><dd>${lot} lot, ${T.rm(lot * K.hargaLot)}</dd></dl>
        <p class="lembut">Simpan no. rujukan ini (tangkap layar) untuk sebarang pertanyaan.</p>
        <p>Pihak surau akan mengemukakan resit rasmi bagi setiap bayaran tajaan melalui aplikasi WhatsApp atau alamat e-mel yang telah diberikan oleh pihak penaja.</p>
        <p>Sekiranya pihak tuan/puan tidak menerima resit rasmi tersebut, sila hubungi pihak surau${K.telefon.length ? ` melalui nombor telefon berikut untuk tindakan lanjut:</p>
        <p class="hubungi">${K.telefon.map((x) => `${x.peranan}: <a href="tel:+${T.normalTelefon(x.no)}">${x.no}</a>`).join('<br>')}` : '.'}</p>
        <button type="button" class="utama" id="lagi">Taja tarikh lain</button>`;
      pilih = null;
      kosongkanSlip();
      $('lot').value = 1;
      $('catatan').value = '';
      $('borang').hidden = true;
      $('siap').hidden = false;
      $('siap').querySelector('h2').focus();
      $('lagi').onclick = () => {
        $('siap').hidden = true;
        $('belum').hidden = false;
        $('kalendar').scrollIntoView({ block: 'center' });
      };
      lukis();
    } catch (x) {
      ralat(mesejRalat(x));
    } finally {
      $('hantar').textContent = 'Hantar tajaan';
      $('hantar').disabled = false;
      if (pilih) lukisBorang();
    }
  };

  const gagalMuat = () => {
    if (!kiraan || !tetapan) {
      $('kalendar').innerHTML = '<p class="ralat memuat">Kalendar tidak dapat dimuatkan. Periksa internet dan muat semula halaman.</p>';
    }
  };
  try {
    D = await bukaData();
    $('demo').hidden = !D.demo;
    D.pantauTetapan((t) => { tetapan = t; lukis(); }, gagalMuat);
    D.pantauHari((k) => { kiraan = k; lukis(); }, gagalMuat);
  } catch { gagalMuat(); }
})();
