// Tetapan asas sistem. Nilai lot dan harga juga dikuatkuasakan dalam
// firestore.rules: jika diubah di sini, ubah di sana juga.
window.KONFIGURASI = {
  nama: 'Surau Belleza Garden Homes',
  lotSehari: 13,
  hargaLot: 100,
  bilHari: 30,

  // imej/qr-bayaran.jpg milik akaun ini. QR hanya dipapar jika no. akaun dalam
  // Tetapan masih sama, supaya QR lama tidak kekal selepas akaun ditukar.
  akaunQr: '0200241100165522',

  // Telefon pertanyaan penaja, dipaparkan selepas hantar dan dalam resit.
  telefon: [
    { peranan: 'Pengerusi', no: '011-2957 5929' },
    { peranan: 'Bendahari', no: '016-725 4899' },
  ],

  // Nilai permulaan. Selepas sistem hidup, ubah melalui Admin > Tetapan.
  // 8 Februari 2027 ialah jangkaan 1 Ramadhan 1448H, tertakluk pengumuman rasmi.
  tetapanAsal: { mula: '2027-02-08', bank: 'Bank Simpanan Nasional',
    noAkaun: '0200241100165522', namaAkaun: 'Surau Belleza Garden Homes' },

  // Konfigurasi web Firebase (bukan rahsia; data dijaga oleh firestore.rules).
  // Tukar kepada null untuk MOD DEMO (data contoh, disimpan dalam pelayar ini sahaja).
  firebase: {
    apiKey: 'AIzaSyB_LzpZSzXZYdvdatg8YPca3A1UGrnI13Y',
    authDomain: 'tajaan-ihya-ramadhan-belleza.firebaseapp.com',
    projectId: 'tajaan-ihya-ramadhan-belleza',
    storageBucket: 'tajaan-ihya-ramadhan-belleza.firebasestorage.app',
    messagingSenderId: '975790443926',
    appId: '1:975790443926:web:ea424c76fe1461aec321b7',
  },
};
