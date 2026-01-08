# ExchangePro Platform

Full-stack gerçek zamanlı döviz alım-satım platformu.

## Özellikler
- 🚀 Gerçek zamanlı döviz kurları (TRY bazlı)
- 💰 Alım-Satım işlemleri
- 🔐 Kullanıcı authentication (PocketBase)
- 📊 Modern Glassmorphism UI
- 📱 Responsive tasarım

## Kurulum ve Çalıştırma

### 1. PocketBase Sunucusunu Başlatın
```bash
npm run pocketbase
```
Admin paneli: http://127.0.0.1:8090/_/

> [!IMPORTANT]
> İlk çalışmada `admin@exchange.local` / `AdminPassword123!` bilgilerini kullanarak bir admin hesabı oluşturun.

### 2. Koleksiyonları Oluşturun
PocketBase çalışırken yeni bir terminalde:
```bash
node setup.js
```

### 3. Frontend'i Başlatın
```bash
cd frontend
npm run dev
```
Uygulama: http://localhost:5173/

## Kullanılan Teknolojiler
- **Frontend**: React, Redux Toolkit, Recharts
- **Backend**: PocketBase
- **API**: ExchangeRate API

## Proje Yapısı
- `frontend/` - React uygulaması
- `pocketbase.exe` - Backend sunucusu
- `setup.js` - Database kurulum scripti
- `pb_data/` - Veritabanı dosyaları
