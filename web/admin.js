(async () => {
  const K = window.KONFIGURASI;
  const $ = (id) => document.getElementById(id);
  const MENU = { dashboard: 'Dashboard', kalendar: 'Kalendar', pengesahan: 'Pengesahan', penaja: 'Penaja', tetapan: 'Tetapan' };
  const STATUS = { menunggu: 'Menunggu', disahkan: 'Disahkan', ditolak: 'Ditolak' };
  let D, kiraan = null, tetapan = null, tajaan = null, dipantau = false, ralatMuat = false;
  let cari = '', tapis = '', url = null;

  const tab = () => (MENU[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard');
  const tarikh = (h) => T.tarikhHari(tetapan.mula, h);
  const lencana = (s) => `<span class="lencana ${s}">${STATUS[s]}</span>`;
  const semuaHari = () => Array.from({ length: K.bilHari }, (_, i) => i + 1);
  const menunggu = () => tajaan.filter((t) => t.status === 'menunggu').sort((a, b) => a.dicipta - b.dicipta);
  // Dua warna: disahkan dan menunggu.
  const bar = (k) => `<i class="bar"><i style="width:${k.sah / K.lotSehari * 100}%"></i><i class="tunggu" style="width:${(k.ditempah - k.sah) / K.lotSehari * 100}%"></i></i>`;
  const petunjuk = '<p class="petunjuk"><span><i></i>Disahkan</span><span><i class="tunggu"></i>Menunggu pengesahan</span><span><i class="kosong"></i>Kosong</span></p>';
  const ringkas = (k) => `${k.sah} disahkan, ${k.ditempah - k.sah} menunggu, ${K.lotSehari - k.ditempah} kosong`;

  const jadual = (senarai) => `<div class="skrol"><table><thead><tr><th>Hari</th><th>Penaja</th><th>Lot</th><th>Jumlah</th><th>Status</th><th></th></tr></thead><tbody>
    ${senarai.map((t) => `<tr><td><b>${t.hari} Ramadhan</b><small>${T.pendek(tarikh(t.hari))}</small></td>
      <td>${T.esc(t.nama)}<small>${T.esc(t.telefon)}</small></td><td>${t.lot}</td><td>${T.rm(t.jumlah)}</td>
      <td>${lencana(t.status)}</td><td><button type="button" data-buka="${T.esc(t.id)}">${t.status === 'menunggu' ? 'Semak' : 'Lihat'}</button></td></tr>`).join('')}
    </tbody></table></div>`;

  const paparan = {
    dashboard() {
      const jum = semuaHari().reduce((a, h) => {
        const k = T.kiraan(kiraan, h);
        return { sah: a.sah + k.sah, tempah: a.tempah + k.ditempah, penuh: a.penuh + (k.sah >= K.lotSehari ? 1 : 0) };
      }, { sah: 0, tempah: 0, penuh: 0 });
      const semua = K.lotSehari * K.bilHari;
      const tunggu = menunggu().length;
      const kurang = semuaHari().filter((h) => !T.sudahLepas(tarikh(h)) && T.kiraan(kiraan, h).ditempah < K.lotSehari).slice(0, 5);
      return `<h1>Dashboard tajaan</h1>
        <div class="angka">
          <div class="besar"><span>Tajaan disahkan</span><strong>${T.rm(jum.sah * K.hargaLot)}</strong>
            <small>${(jum.sah / semua * 100).toFixed(1)}% daripada sasaran ${T.rm(semua * K.hargaLot)}</small></div>
          <div><span>Menunggu pengesahan</span><strong>${T.rm((jum.tempah - jum.sah) * K.hargaLot)}</strong>
            <small>${tunggu ? `<a href="#pengesahan">${tunggu} tajaan perlu disemak</a>` : 'Tiada yang perlu disemak'}</small></div>
          <div><span>Lot disahkan</span><strong>${jum.sah}</strong><small>daripada ${semua} lot</small></div>
          <div><span>Hari ditaja penuh</span><strong>${jum.penuh}</strong><small>daripada ${K.bilHari} hari</small></div>
        </div>
        <div class="dua">
          <section><h2>Lot ditaja setiap hari</h2>${petunjuk}
            <div class="carta">${semuaHari().map((h) => {
              const k = T.kiraan(kiraan, h);
              return `<button type="button" data-hari="${h}" title="${h} Ramadhan: ${ringkas(k)}" aria-label="${h} Ramadhan: ${ringkas(k)}">
                <b>${h} Ramadhan</b>${bar(k)}<span>${k.ditempah}/${K.lotSehari}</span></button>`;
            }).join('')}</div></section>
          <section><h2>Hari terdekat yang belum penuh</h2>
            ${kurang.length ? `<ul class="senarai">${kurang.map((h) => {
              const b = K.lotSehari - T.kiraan(kiraan, h).ditempah;
              return `<li><button type="button" data-hari="${h}"><span><b>${h} Ramadhan</b><small>${T.penuh(tarikh(h))}</small></span>
                <span><b>${b} lot</b><small>${T.rm(b * K.hargaLot)} lagi</small></span></button></li>`;
            }).join('')}</ul>` : '<p class="lembut">Semua hari yang berbaki telah ditempah penuh.</p>'}</section>
        </div>`;
    },
    kalendar: () => `<h1>Kalendar tajaan</h1><p class="lembut">Tekan mana-mana hari untuk melihat penajanya.</p>${petunjuk}
      <div class="kalendar luas">${T.kalendar(tetapan.mula, (h, d) => {
        const k = T.kiraan(kiraan, h);
        return `<button type="button" class="hari" data-hari="${h}" aria-label="${h} Ramadhan, ${T.penuh(d)}: ${ringkas(k)}">
          <b>${h}</b><small>${T.pendek(d)}</small>${bar(k)}<span>${k.ditempah}/${K.lotSehari}</span></button>`;
      })}</div>`,
    pengesahan() {
      const s = menunggu();
      return `<h1>Pengesahan tajaan</h1>${s.length
        ? `<p class="lembut">${s.length} tajaan menunggu, yang paling lama di atas.</p>${jadual(s)}`
        : '<p class="lembut">Tiada tajaan yang menunggu pengesahan.</p>'}`;
    },
    penaja: () => `<h1>Senarai penaja</h1>
      <div class="tapisan"><div><label for="cari">Cari</label><input id="cari" type="search" placeholder="Nama, telefon atau no. rujukan" value="${T.esc(cari)}"></div>
      <div><label for="tapis">Status</label><select id="tapis"><option value="">Semua</option>
        ${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === tapis ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <button type="button" id="csv">Muat turun CSV</button></div><div id="hasil">${hasil()}</div>`,
    tetapan: () => `<h1>Tetapan</h1><form id="borangTetapan" class="panel sempit">
      <label for="mula">Tarikh 1 Ramadhan</label><input id="mula" type="date" required value="${T.esc(tetapan.mula)}">
      <p class="lembut kecil">Tajaan disimpan ikut hari Ramadhan. Jika tarikh ini diubah, semua tajaan beralih bersama.</p>
      <label for="bank">Nama bank</label><input id="bank" required maxlength="60" value="${T.esc(tetapan.bank)}">
      <label for="noAkaun">No. akaun</label><input id="noAkaun" required inputmode="numeric" maxlength="30" value="${T.esc(tetapan.noAkaun)}">
      <label for="namaAkaun">Nama pemegang akaun</label><input id="namaAkaun" required maxlength="100" value="${T.esc(tetapan.namaAkaun)}">
      <p id="mesejTetapan" role="status"></p><button class="utama">Simpan tetapan</button></form>`,
  };

  function ditapis() {
    const q = cari.trim().toLowerCase();
    const digit = q.replace(/\D/g, '').replace(/^0/, '');
    return tajaan.filter((t) => (!tapis || t.status === tapis)
      && (!q || t.nama.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)
        || (/^[\d\s+-]+$/.test(q) && digit && t.telefon.includes(digit))))
      .sort((a, b) => a.hari - b.hari || a.dicipta - b.dicipta);
  }
  function hasil() {
    const s = ditapis();
    const j = s.filter((t) => t.status !== 'ditolak').reduce((a, t) => a + t.jumlah, 0);
    return s.length ? `<p class="lembut">${s.length} rekod, ${T.rm(j)} (tidak termasuk yang ditolak)</p>${jadual(s)}`
      : '<p class="lembut">Tiada rekod sepadan.</p>';
  }

  function lukis(paksa) {
    if (ralatMuat) {
      $('kandungan').innerHTML = '<p class="ralat">Data tidak dapat dimuatkan. Periksa internet dan muat semula halaman.</p>';
      return;
    }
    if (!kiraan || !tetapan || !tajaan) { $('kandungan').innerHTML = '<p class="lembut">Memuatkan…</p>'; return; }
    const n = menunggu().length;
    $('nav').innerHTML = Object.entries(MENU).map(([k, v]) =>
      `<a href="#${k}" ${k === tab() ? 'aria-current="page"' : ''}>${v}${k === 'pengesahan' && n ? ` <b>${n}</b>` : ''}</a>`).join('');
    // Kemas kini data masa nyata tidak boleh memadam apa yang sedang ditaip.
    if (!paksa && tab() === 'tetapan' && $('borangTetapan')) return;
    if (!paksa && tab() === 'penaja' && $('hasil')) { $('hasil').innerHTML = hasil(); return; }
    $('kandungan').innerHTML = paparan[tab()]();
  }

  function dialog(html) {
    $('dialog').innerHTML = `${html}<button type="button" class="tutup" data-tutup>Tutup</button>`;
    if (!$('dialog').open) $('dialog').showModal();
  }

  function bukaHari(h) {
    const k = T.kiraan(kiraan, h);
    const s = tajaan.filter((t) => t.hari === h && t.status !== 'ditolak').sort((a, b) => a.dicipta - b.dicipta);
    dialog(`<h2 id="dTajuk">${h} Ramadhan</h2><p class="lembut">${T.penuh(tarikh(h))}</p>${bar(k)}<p>${ringkas(k)}</p>
      ${s.length ? `<ul class="senarai">${s.map((t) => `<li><button type="button" data-buka="${T.esc(t.id)}">
        <span><b>${T.esc(t.nama)}</b><small>${t.lot} lot, ${T.rm(t.jumlah)}</small></span>${lencana(t.status)}</button></li>`).join('')}</ul>`
        : '<p class="lembut">Belum ada penaja.</p>'}`);
  }

  // Pautan WhatsApp dengan mesej resit siap ditulis; admin sendiri yang menekan hantar.
  function pautanResit(t) {
    const mesej = `*RESIT TAJAAN IHYA RAMADHAN*
${K.nama}

Assalamualaikum ${t.nama.replace(/\s+/g, ' ')},

Bayaran tajaan tuan/puan telah diterima dan disahkan.

No. rujukan: ${t.id}
Tarikh tajaan: ${t.hari} Ramadhan (${T.penuh(tarikh(t.hari))})
Bilangan lot: ${t.lot} lot x ${T.rm(K.hargaLot)}
Jumlah: *${T.rm(t.jumlah)}*

Terima kasih atas sumbangan tuan/puan bagi juadah berbuka, moreh dan program Ihya Ramadhan yang lain. Semoga Allah SWT membalasnya dengan ganjaran yang berlipat ganda.${K.telefon.length ? `\n\nPertanyaan:\n${K.telefon.map((x) => `${x.peranan}: ${x.no}`).join('\n')}` : ''}`;
    return `https://wa.me/${encodeURIComponent(t.telefon)}?text=${encodeURIComponent(mesej)}`;
  }

  function bukaTajaan(id) {
    const t = tajaan.find((x) => x.id === id);
    if (!t) return;
    dialog(`<h2 id="dTajuk">${T.esc(t.nama)}</h2>${lencana(t.status)}
      <dl><dt>No. rujukan</dt><dd>${T.esc(t.id)}</dd>
      <dt>Hari</dt><dd>${t.hari} Ramadhan, ${T.penuh(tarikh(t.hari))}</dd>
      <dt>Tajaan</dt><dd><b>${t.lot} lot, ${T.rm(t.jumlah)}</b></dd>
      <dt>Telefon</dt><dd><a href="https://wa.me/${encodeURIComponent(t.telefon)}" target="_blank" rel="noopener">${T.esc(t.telefon)} (WhatsApp)</a></dd>
      ${t.emel ? `<dt>E-mel</dt><dd>${T.esc(t.emel)}</dd>` : ''}
      ${t.catatan ? `<dt>Catatan</dt><dd>${T.esc(t.catatan)}</dd>` : ''}
      <dt>Dihantar</dt><dd>${T.masa(t.dicipta)}</dd>
      ${t.sebab ? `<dt>Sebab ditolak</dt><dd>${T.esc(t.sebab)}</dd>` : ''}
      ${t.disemakOleh ? `<dt>Disemak oleh</dt><dd>${T.esc(t.disemakOleh)}</dd>` : ''}</dl>
      <div id="slip" class="slip"><p class="lembut">Memuatkan slip…</p></div>
      <p class="ralat" id="ralatD" role="alert" hidden></p>
      <div class="tindakan">
        ${t.status === 'disahkan' ? `<a class="butang resit" id="resit" href="${T.esc(pautanResit(t))}" target="_blank" rel="noopener">Resit WhatsApp</a>` : ''}
        ${t.status !== 'disahkan' ? `<button type="button" class="utama" data-status="disahkan" data-id="${T.esc(id)}">Sahkan tajaan</button>` : ''}
        ${t.status !== 'ditolak' ? `<button type="button" class="bahaya" id="mulaTolak">${t.status === 'disahkan' ? 'Batalkan tajaan' : 'Tolak'}</button>` : ''}
      </div>
      <div id="kotakTolak" hidden><label for="sebab">Sebab (${t.lot} lot ini akan dibuka semula)</label>
        <input id="sebab" maxlength="200"><button type="button" class="bahaya" data-status="ditolak" data-id="${T.esc(id)}">Ya, teruskan</button></div>`);
    const kotak = $('slip');
    D.slip(id).then((s) => {
      if (!kotak.isConnected) return;
      const bait = Uint8Array.from(atob(s.data), (c) => c.charCodeAt(0));
      const jenis = s.jenis === 'application/pdf' ? 'application/pdf' : 'image/jpeg';
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob([bait], { type: jenis }));
      kotak.innerHTML = `${jenis === 'image/jpeg' ? `<img src="${url}" alt="Slip bank">` : ''}
        <a href="${url}" target="_blank" rel="noopener">Buka slip ${jenis === 'image/jpeg' ? 'dalam saiz penuh' : '(PDF)'}</a>`;
    }).catch((e) => { kotak.innerHTML = `<p class="ralat">${T.esc(mesejRalat(e))}</p>`; });
  }

  // Awalan ' menghalang Excel daripada membaca nilai sebagai formula.
  const medan = (v) => {
    const s = String(v ?? '');
    return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  function muatTurunCsv() {
    const baris = [['No. rujukan', 'Hari Ramadhan', 'Tarikh', 'Nama', 'Telefon', 'E-mel', 'Lot', 'Jumlah (RM)', 'Status', 'Catatan'],
      ...ditapis().map((t) => [t.id, t.hari, T.penuh(tarikh(t.hari)), t.nama, t.telefon, t.emel, t.lot, t.jumlah, STATUS[t.status], t.catatan])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + baris.map((b) => b.map(medan).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = 'penaja-surau-belleza.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.hari) bukaHari(Number(b.dataset.hari));
    else if (b.dataset.buka) bukaTajaan(b.dataset.buka);
    else if ('tutup' in b.dataset) $('dialog').close();
    else if (b.id === 'csv') muatTurunCsv();
    else if (b.id === 'mulaTolak') { $('kotakTolak').hidden = false; b.hidden = true; $('sebab').focus(); }
    else if (b.dataset.status) {
      const sebab = b.dataset.status === 'ditolak' ? $('sebab').value.trim() : '';
      const ralat = (m) => { $('ralatD').textContent = m; $('ralatD').hidden = !m; };
      if (b.dataset.status === 'ditolak' && !sebab) { ralat('Sila isi sebab.'); $('sebab').focus(); return; }
      b.disabled = true;
      try {
        await D.tukarStatus(b.dataset.id, b.dataset.status, sebab);
        if (!b.isConnected || !$('dialog').open) return;
        // Selepas disahkan, terus tawarkan resit. Data langsung mungkin belum sampai.
        const t = b.dataset.status === 'disahkan' && tajaan.find((x) => x.id === b.dataset.id);
        if (t) { t.status = 'disahkan'; t.sebab = ''; bukaTajaan(t.id); $('resit').focus(); } else $('dialog').close();
      } catch (x) { ralat(mesejRalat(x)); b.disabled = false; }
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'cari') cari = e.target.value;
    else if (e.target.id === 'tapis') tapis = e.target.value;
    else return;
    $('hasil').innerHTML = hasil();
  });
  document.addEventListener('submit', async (e) => {
    if (e.target.method === 'dialog') return;
    e.preventDefault();
    if (e.target.id === 'borangTetapan') {
      const v = Object.fromEntries(['mula', 'bank', 'noAkaun', 'namaAkaun'].map((k) => [k, $(k).value.trim()]));
      try { await D.simpanTetapan(v); $('mesejTetapan').textContent = 'Tetapan disimpan.'; }
      catch (x) { $('mesejTetapan').textContent = mesejRalat(x); }
    } else if (e.target.id === 'borangMasuk') {
      $('butangMasuk').disabled = true;
      $('ralatMasuk').hidden = true;
      try { await D.masuk($('emel').value.trim(), $('kata').value); $('kata').value = ''; }
      catch (x) { $('ralatMasuk').textContent = x.message; $('ralatMasuk').hidden = false; }
      $('butangMasuk').disabled = false;
    }
  });
  window.addEventListener('hashchange', () => { lukis(true); scrollTo(0, 0); });

  try { D = await bukaData(); }
  catch {
    $('log').hidden = false;
    $('ralatMasuk').textContent = 'Sistem tidak dapat dimuatkan. Periksa internet dan muat semula halaman.';
    $('ralatMasuk').hidden = false;
    return;
  }
  if (D.demo) {
    $('demo').hidden = false;
    $('medanMasuk').hidden = true;
    $('butangMasuk').textContent = 'Masuk sebagai admin demo';
    $('setSemula').onclick = () => D.setSemula();
  }
  $('keluar').onclick = async () => { await D.keluar(); location.reload(); };
  D.pantauAdmin((siapa, mesej) => {
    $('log').hidden = !!siapa;
    $('app').hidden = !siapa;
    if (mesej) { $('ralatMasuk').textContent = mesej; $('ralatMasuk').hidden = false; }
    if (!siapa || dipantau) return;
    dipantau = true;
    const gagal = () => { ralatMuat = true; lukis(true); };
    D.pantauTetapan((t) => { tetapan = t; lukis(); }, gagal);
    D.pantauHari((k) => { kiraan = k; lukis(); }, gagal);
    D.pantauTajaan((t) => { tajaan = t; lukis(); }, gagal);
  });
})();
