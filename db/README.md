# Database Setup — Postgres Lokal + Drizzle ORM

Stack:
- **Postgres 18** (lokal)
- **Drizzle ORM** untuk schema + migrasi + query type-safe
- **Auth.js (NextAuth v5)** dengan Credentials provider, password di-hash bcrypt

---

## 1. Start service Postgres

Postgres 18 sudah terinstal tapi service-nya belum aktif. Jalankan sekali:

```bash
# (Fedora) inisialisasi cluster jika belum pernah
sudo postgresql-setup --initdb

# enable supaya auto-start di boot, lalu start sekarang
sudo systemctl enable --now postgresql

# cek status
systemctl status postgresql --no-pager
```

> Kalau sudah pernah init, langsung `sudo systemctl start postgresql`.

## 2. Bikin database & user

```bash
sudo -u postgres psql
```

Lalu di prompt `psql`:

```sql
CREATE USER resto_user WITH PASSWORD 'resto_pass';
CREATE DATABASE restaurant_db OWNER resto_user;
GRANT ALL PRIVILEGES ON DATABASE restaurant_db TO resto_user;
\q
```

Test koneksi:

```bash
psql "postgresql://resto_user:resto_pass@localhost:5432/restaurant_db" -c "select version();"
```

Kalau gagal `peer authentication failed`, edit `/var/lib/pgsql/data/pg_hba.conf` dan ubah baris `host all all 127.0.0.1/32 ident` jadi `md5` atau `scram-sha-256`, lalu reload: `sudo systemctl reload postgresql`.

## 3. Jalankan migrasi Drizzle

```bash
# generate file SQL migrasi dari db/schema.ts
npm run db:generate

# apply ke database
npm run db:migrate
```

Atau, cara cepat untuk development (langsung sync schema ke DB tanpa file migrasi):

```bash
npm run db:push
```

## 4. Seed user demo (kasir + dapur)

```bash
npm run db:seed
```

Akan bikin 2 user untuk testing login:

| Email | Password | Role |
|---|---|---|
| `kasir@resto.local` | `password123` | kasir |
| `dapur@resto.local` | `password123` | dapur |

## 5. Cek koneksi dari Next.js

```bash
npm run dev
```

Buka <http://localhost:3000> — halaman akan menampilkan badge **"Postgres connected"** + versi Postgres-nya.

## 6. (Opsional) Drizzle Studio

GUI ringan untuk explore data:

```bash
npm run db:studio
```

Buka URL yang ditampilkan (biasanya <https://local.drizzle.studio>).

---

## Struktur file

```
resto_app/
├── db/
│   ├── schema.ts        ← definisi 7 tabel + enum + tabel users
│   ├── seed.ts          ← bikin user kasir/dapur demo
│   ├── migrations/      ← file SQL hasil drizzle-kit generate (auto-generated)
│   └── README.md        ← ini
├── lib/
│   └── db/index.ts      ← Pool pg + Drizzle wrapper, di-export sebagai `db`
├── drizzle.config.ts    ← config drizzle-kit
├── auth.ts              ← Auth.js config (Credentials + JWT + role)
├── middleware.ts        ← protect /kasir + /dapur
└── app/api/auth/[...nextauth]/route.ts  ← Auth.js handler
```

## Variabel env

`.env.local`:

```
DATABASE_URL=postgresql://resto_user:resto_pass@localhost:5432/restaurant_db
AUTH_SECRET=<string acak panjang>
AUTH_TRUST_HOST=true
```

Generate AUTH_SECRET:

```bash
openssl rand -base64 32
```
