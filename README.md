# Tajaan Ihya Ramadhan, Surau Belleza Garden Homes

Setiap hari Ramadhan memerlukan RM1,300, iaitu 13 lot x RM100. Sasaran 30 hari: RM39,000.

- `web/index.html`: penaja (kalendar, pilih lot, maklumat, slip bank). Tidak perlu log masuk.
- `web/admin.html`: admin (dashboard, kalendar, pengesahan, senarai penaja, tetapan).

HTML dan JavaScript biasa, tiada langkah binaan. Jika `firebase` ditukar kepada `null` dalam
`web/konfigurasi.js`, sistem berjalan dalam **mod demo**: buka fail dengan pelayar
dan cuba. Data demo kekal dalam pelayar itu sahaja.

## Peraturan lot

- Lot dipegang sebaik tajaan dihantar (status Menunggu).
- Sahkan: lot dikira sebagai kutipan. Tolak atau batal: lot dibuka semula.
- Tajaan disimpan ikut hari Ramadhan (1-30). Jika tarikh 1 Ramadhan dalam
  Tetapan diubah, semua tajaan beralih bersama.
- Had 13 lot, harga RM100 dan 30 hari ada di `web/konfigurasi.js` **dan** `firestore.rules`.

Projek Firebase semasa: `tajaan-ihya-ramadhan-belleza`. Alamat: https://tajaan-ihya-ramadhan-belleza.web.app (admin: `/admin`).

## Sediakan projek Firebase baharu (jika perlu)

1. Firebase Console: cipta projek baharu (berasingan daripada projek lain).
2. Firestore Database: cipta pangkalan data, kemudian tampal `firestore.rules` di tab Rules.
3. Authentication: hidupkan Email/Password, tambah akaun admin.
4. Firestore: cipta koleksi `admin`, dokumen dengan ID = UID akaun admin (medan `nama`).
5. Project settings > Your apps > Web: salin konfigurasi ke `firebase` dalam `web/konfigurasi.js`.
6. Terbit: push ke GitHub dengan rahsia `FIREBASE_SERVICE_ACCOUNT`.
7. Log masuk admin, buka Tetapan, isi akaun bank surau. Penaja tidak boleh
   menghantar tajaan sebelum akaun bank diisi.
8. Sebelum diumumkan, buat satu tajaan percubaan, sahkan, kemudian batalkan.

Jangan simpan kunci service account (`*.json`) dalam folder ini.
