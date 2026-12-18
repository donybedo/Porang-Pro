# PorangPro

Aplikasi monitoring pertanian porang. Arsitektur:

- **Backend**: Google Apps Script + Google Sheets (`apps-script/Code.gs`)
- **Frontend**: situs statis di Vercel (`vercel/`), memanggil backend lewat JSON API

## 1. Deploy backend (Apps Script)

1. Buka script.google.com, buat project baru, dan tempelkan isi `apps-script/Code.gs`.
   Tambahkan juga file HTML `Index` jika ingin versi Apps Script tetap berjalan.
2. Di Project Settings, isi Script Property `PORANGPRO_SETUP_KEY` (kunci untuk membuat admin pertama).
3. Deploy > New deployment > Type: Web app.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Salin URL deployment (berakhiran `/exec`).
5. Setiap kali `Code.gs` diubah, buat deployment baru (Manage deployments > New version), lalu gunakan URL yang sama.

## 2. Isi URL di frontend

Edit `vercel/config.js`:

```js
window.PORANGPRO_API_URL = "https://script.google.com/macros/s/AKfycbxsdxzOJhZwHHKE5irfH20ojds7lDi71XPwY5IT2JTa1vAul3JmeeLUWbtvwjuqc3OA/exec";
```

## 3. Push ke GitHub

```bash
cd porangpro
git init
git add .
git commit -m "PorangPro: backend Apps Script + frontend Vercel"
git branch -M main
git remote add origin https://github.com/<username>/porangpro.git
git push -u origin main
```

Catatan: file `index.html`, `config.js`, dan `gas-shim.js` berada di folder `vercel/`.
Pada langkah Vercel, atur **Root Directory** ke `vercel`.

## 4. Deploy ke Vercel

1. vercel.com > Add New > Project > impor repositori GitHub.
2. Root Directory: `vercel`. Framework Preset: Other. Tidak perlu build command.
3. Deploy.

## Keamanan

- Hanya 22 fungsi publik di `Code.gs` yang dapat dipanggil lewat API (daftar `API_FUNCTIONS`).
- Semua fungsi data tetap memerlukan token sesi, sama seperti sebelumnya.
- Login dibatasi 5 percobaan per 15 menit per username.
- Endpoint Apps Script bersifat publik. Jangan menyimpan kunci rahasia di frontend.
