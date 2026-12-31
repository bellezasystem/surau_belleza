// Butang "Pasang di skrin utama". Android/Chrome: tetingkap pasang pelayar.
// iPhone/iPad tidak menyokongnya, jadi arahan ringkas dipaparkan.
(() => {
  const b = document.getElementById('pasang');
  const terpasang = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!b || terpasang) return;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let acara = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    acara = e;
    b.hidden = false;
  });
  window.addEventListener('appinstalled', () => { b.hidden = true; });
  if (ios) b.hidden = false;
  b.addEventListener('click', async () => {
    if (acara) {
      acara.prompt();
      await acara.userChoice;
      acara = null; // setiap acara hanya boleh digunakan sekali
      b.hidden = true;
    } else if (ios) {
      alert('Tekan butang Kongsi (kotak dengan anak panah ke atas), kemudian pilih "Tambah ke Skrin Utama" (Add to Home Screen).');
    }
  });
})();
