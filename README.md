# accountsnif

Cloudflare Worker + D1 ile gelen genel metni kaydeden basit API.

## Kurulum

```bash
npm install
npx wrangler d1 create accountsnif-db
```

`wrangler.toml` icindeki `database_id` alanini Wrangler'in verdigi ID ile degistir.

Migration calistirma:

```bash
npx wrangler d1 migrations apply accountsnif-db --local
npx wrangler d1 migrations apply accountsnif-db --remote
```

Lokal calistirma:

```bash
npm run dev
```

Deploy:

```bash
npm run deploy
```

## API

Saglik kontrolu:

```bash
curl http://localhost:8787/health
```

Metin kaydetme:

```bash
curl -X POST http://localhost:8787/records \
  -H "content-type: application/json" \
  -d '{"text":"kaydedilecek metin"}'
```

Basarili cevap:

```json
{
  "ok": true,
  "id": 1
}
```

API sadece `text` alanini kabul eder. Ek alan gonderilirse istek reddedilir.
