# 🎵 Melodia

**Write lyrics with AI in a chat, then turn them into real songs.**
Free to install on phone and laptop (PWA). Users pay per song with credit packs.

- Chat (Claude) — free, with a daily limit; genre / mood / occasion / language settings and one-tap edits
- 1 credit = 1 song generation (Suno, via sunoapi.org) — 2 versions per generation
- New version, instrumental version, extend a song; built-in player; unlimited downloads
- Public share page for every song (a "gift" link for friends)
- Credits are bought through Paddle (USD, worldwide) — can be switched off until you're ready
- If a generation fails, the credit is refunded automatically

```
docs/       → the app (served by GitHub Pages, no build step)
supabase/   → database + server functions (keys live here, never in the app)
```

---

# 🇬🇪 გაშვების ინსტრუქცია

## როგორ მუშაობს

```
ტელეფონი / ლეპტოპი (აპი, GitHub Pages)
        │  შესვლა ელფოსტის კოდით
        ▼
Supabase (შენი სერვერი, უფასო პაკეტი)
  ├─ chat           → Claude (შენი Anthropic key)   — დღიური ლიმიტით
  ├─ generate       → კრედიტს აკლებს → sunoapi.org (შენი Suno key)
  ├─ song-status    → ამოწმებს მზადაა თუ არა; ჩავარდნისას კრედიტს აბრუნებს
  ├─ suno-callback  → Suno აქ გვატყობინებს, რომ სიმღერა მზადაა
  ├─ share          → სიმღერის საჯარო ბმული მეგობრისთვის (song.html)
  └─ paddle-webhook → გადახდის შემდეგ კრედიტებს ამატებს
        ▲
Paddle (გადახდა ბარათით, დოლარში)
```

შენი Claude-ისა და Suno-ს გასაღებები **მხოლოდ Supabase-ში ინახება**. GitHub-ზე არასდროს ჩნდება.

---

## ნაბიჯი 1 — GitHub (აპის განთავსება, უფასო)

1. github.com-ზე შექმენი ახალი **Public** repository, მაგ. `melodia`.
2. ატვირთე ამ არქივის მთელი შიგთავსი (`docs`, `supabase`, `README.md`).
3. Repository → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main`, Folder: **`/docs`** → Save.
4. 1-2 წუთში აპი გაიხსნება მისამართზე: `https://შენი-username.github.io/melodia/`

ამ ეტაპზე აპი **დემო რეჟიმში** იმუშავებს (ნამდვილი შესვლისა და სიმღერების გარეშე). ასე შეგიძლია ნახო, როგორ გამოიყურება.

## ნაბიჯი 2 — Supabase (სერვერი და ბაზა, უფასო)

1. supabase.com → **New project** (რეგიონი: Frankfurt).
2. **SQL Editor → New query** → ჩასვი `supabase/schema.sql`-ის მთელი შიგთავსი → **Run**.
3. **Authentication → Emails → Templates → Magic Link**: ტექსტში ჩაამატე კოდი, რომ მომხმარებელმა 6-ნიშნა კოდი მიიღოს:
   ```
   <h2>Your Melodia login code</h2>
   <p style="font-size:28px;letter-spacing:4px"><b>{{ .Token }}</b></p>
   ```
4. **Authentication → URL Configuration → Site URL**: `https://შენი-username.github.io/melodia/`
5. ⚠️ Supabase-ის ჩაშენებული ფოსტა საათში მხოლოდ რამდენიმე წერილს აგზავნის. რეალური მომხმარებლებისთვის **Authentication → SMTP Settings**-ში ჩართე უფასო Resend (resend.com) ან სხვა SMTP.
6. **Project Settings → API** → დაიმახსოვრე `Project URL` და `anon public` key.

## ნაბიჯი 3 — სერვერის ფუნქციების ატვირთვა

კომპიუტერზე დააყენე Supabase CLI (https://supabase.com/docs/guides/cli), შემდეგ პროექტის საქაღალდეში:

```bash
supabase login
supabase init                      # თუ გკითხავს, უბრალოდ Enter
supabase link --project-ref შენი-project-ref     # URL-ში https://XXXX.supabase.co → XXXX

supabase secrets set \
  ANTHROPIC_API_KEY="sk-ant-..." \
  SUNO_API_KEY="sunoapi.org-ის key" \
  ALLOWED_ORIGIN="https://შენი-username.github.io" \
  CHAT_DAILY_LIMIT_FREE=30 \
  CHAT_DAILY_LIMIT_PAID=150

supabase functions deploy chat generate song-status
supabase functions deploy suno-callback paddle-webhook share --no-verify-jwt
```

## ⏸ გადახდის გარეშე დაწყება (ახლანდელი რეჟიმი)

`docs/config.js`-ში `PAYMENTS_ENABLED: false` წერია: ყიდვის ღილაკები დამალულია, დანარჩენი ყველაფერი მუშაობს. **ნაბიჯი 4 (Paddle) ჯერ გამოტოვე.**

კრედიტებს ამ დროს შენ თვითონ ამატებ: Supabase → **Table Editor → profiles** → სასურველ მომხმარებელს `credits` სვეტში ჩაუწერე რიცხვი (მაგ. 20) → Save.
ან ყველა ახალ მომხმარებელს ავტომატურად მიეცი საჩუქარი: `schema.sql`-ში `values (new.id, 0)` → `values (new.id, 3)` და ხელახლა გაუშვი.

როცა გადახდისთვის მზად იქნები, გაიარე ნაბიჯი 4 და `PAYMENTS_ENABLED: true` დააყენე. სხვა არაფერი იცვლება.

არასავალდებულო პარამეტრები: `CLAUDE_MODEL` (ნაგულისხმევი `claude-sonnet-5-5`; იაფისთვის `claude-haiku-5-5`), `SUNO_MODEL` (ნაგულისხმევი `V6`).

Anthropic key: console.anthropic.com → API Keys (ბალანსი შეავსე Billing-ში).

## ნაბიჯი 4 — Paddle (გადახდები)

1. paddle.com-ზე დარეგისტრირდი. **ჯერ Sandbox** (sandbox-vendors.paddle.com): იქ ყველაფერს ნამდვილი ფულის გარეშე შეამოწმებ.
2. **Catalog → Products → New product**: „Song credits“ → დაამატე 3 **one-time** ფასი (მაგ. $2.99, $7.99, $17.99). თითოეულს ექნება ID `pri_...`.
3. **Developer tools → Authentication → Client-side tokens** → შექმენი token (`test_...` / `live_...`).
4. **Developer tools → Notifications → New destination**:
   - URL: `https://XXXX.supabase.co/functions/v1/paddle-webhook`
   - Events: `transaction.completed`
   - შენახვის შემდეგ დააკოპირე **Secret key**.
5. Secret-ები სერვერზე (ID-ები შენით ჩაანაცვლე; რიცხვი = რამდენ კრედიტს იძლევა):
   ```bash
   supabase secrets set \
     PADDLE_WEBHOOK_SECRET="pdl_ntfset_..." \
     CREDIT_PACKS='{"pri_AAA":5,"pri_BBB":15,"pri_CCC":40}'
   ```
6. Sandbox-ში სატესტო ბარათი: `4242 4242 4242 4242`, ნებისმიერი მომავალი თარიღი, CVC `100`.

**ნამდვილ გადახდებზე გადასვლამდე:** Paddle ამოწმებს შენს ბიზნესს და საიტს. დაგჭირდება ინდმეწარმის რეგისტრაცია (ან კომპანია), საბანკო ანგარიში ფულის მისაღებად, და საიტზე **Terms, Privacy, Refund Policy** გვერდები. Paddle ხშირად `github.io`-ს მსგავს მისამართს არ იღებს, ამიტომ შეიძლება საკუთარი დომენი დაგჭირდეს (~$10/წელი; GitHub Pages-ს მარტივად მიებმება).

## ნაბიჯი 5 — აპის დაკავშირება

GitHub-ზე გახსენი `docs/config.js` → ✏️ Edit → შეავსე:

```js
SUPABASE_URL: "https://XXXX.supabase.co",
SUPABASE_ANON_KEY: "eyJ...",          // anon public — ეს საჯაროა, პრობლემა არაა
PADDLE_ENV: "sandbox",                 // ნამდვილზე: "production"
PADDLE_CLIENT_TOKEN: "test_...",
PACKS: [
  { priceId: "pri_AAA", credits: 5,  price: "$2.99" },
  { priceId: "pri_BBB", credits: 15, price: "$7.99", best: true },
  { priceId: "pri_CCC", credits: 40, price: "$17.99" },
],
```

Commit → 1 წუთში აპი უკვე ნამდვილ რეჟიმში მუშაობს.

> ყოველი ცვლილების შემდეგ `docs/sw.js`-ში `VERSION` გაზარდე (`melodia-v4`…), რომ მომხმარებლებს განახლება ჩამოუვიდეთ.
>
> სერვერის კოდის განახლებისას `schema.sql` თავიდან გაუშვი (უსაფრთხოა, არსებულ მონაცემებს არ შლის) და ფუნქციები ხელახლა ატვირთე (ნაბიჯი 3-ის ბოლო ორი ბრძანება).

## აპის დაყენება მომხმარებლისთვის

- **Android / Chrome:** საიტის გახსნა → მენიუ ⋮ → **Install app**
- **iPhone / Safari:** Share ⬆️ → **Add to Home Screen**
- **ლეპტოპი (Chrome/Edge):** მისამართის ზოლში ⬇ **Install** ხატულა

---

## 💵 ფასის დათვლა

Paddle ყოველ გადახდაზე **5% + $0.50**-ს იტოვებს (გადასახადების ჩათვლით).
ერთი სიმღერის თვითღირებულება = sunoapi.org-ზე ერთი გენერაციის ფასი + ცოტა Claude.

მაგალითი, $7.99 / 15 სიმღერა: Paddle ≈ $0.90 → შენ რჩება ≈ $7.09 → $0.47 ერთ სიმღერაზე.
გამოაკელი sunoapi.org-ის ფასი. ეს შენი მოგებაა ერთ სიმღერაზე. ფასები `config.js`-ში და Paddle-ში ერთნაირი უნდა იყოს.

ახალ მომხმარებლებს უფასო საჩუქრად სიმღერა თუ გინდა: `schema.sql`-ში `values (new.id, 0)` → `values (new.id, 1)`.

## ⚠️ ცნობილი რისკები

- **sunoapi.org არაოფიციალური შუამავალია.** შეამოწმე, ნებას რთავენ თუ არა გადაყიდვას, და Suno-ს წესები გენერირებული სიმღერების კომერციულ გამოყენებაზე.
- **სიმღერების მუდმივი შენახვა:** მზა სიმღერის mp3 ავტომატურად კოპირდება შენს Supabase Storage-ში (`songs` bucket), ამიტომ ჩამოტვირთვა მაშინაც მუშაობს, როცა პროვაიდერის ბმული ვადაგასულია. ყოველი მომხმარებელი მხოლოდ თავის ფაილებს ხედავს. უფასო პაკეტში 1 GB-ია (დაახლ. 250–300 სიმღერა, ორ-ორი ვერსიით). მეტისთვის Supabase Pro დაგჭირდება ($25/თვე, 100 GB). შენახვის გამორთვა: `supabase secrets set STORE_AUDIO=false`.
- **Paddle-ის refund/chargeback** კრედიტებს ავტომატურად არ აკლებს. საჭიროების შემთხვევაში ხელით: Supabase → Table editor → `profiles`.

## ფაილები

| ფაილი | რას აკეთებს |
|---|---|
| `docs/index.html`, `app.js`, `style.css` | აპი: შესვლა, ჩატი, გენერაცია, პლეერი, ბიბლიოთეკა, ყიდვა (EN/KA) |
| `docs/song.html` | გაზიარებული სიმღერის საჯარო გვერდი (საჩუქრის ბმული) |
| `docs/config.js` | შენი საჯარო პარამეტრები |
| `docs/sw.js`, `manifest.webmanifest`, `icons/` | ტელეფონსა და ლეპტოპზე აპად დაყენება |
| `supabase/schema.sql` | ცხრილები, კრედიტები, ლიმიტები, უსაფრთხოება |
| `supabase/functions/*` | სერვერის ლოგიკა (Claude, Suno, გაზიარება, Paddle) |

## ✨ რა შეუძლია აპს

**ტექსტის წერა (უფასო):** ჟანრის, განწყობის, შემთხვევისა (დაბადების დღე, ქორწილი, 14 თებერვალი…) და ენის არჩევა; სწრაფი ღილაკები მზა ტექსტის ქვეშ: სხვა ვერსია, უფრო მოკლე, უფრო ემოციური, უფრო სასაცილო, უკეთესი მისაღერი; ქართული ტექსტის სპეციალური წესები (რიტმი, რითმა, ბუნებრივი ენა).

**სიმღერა (1 კრედიტი):** 2 ვერსია ერთ გენერაციაზე; ახალი ვერსია იმავე ტექსტით; ინსტრუმენტალური ვერსია; სიმღერის გაგრძელება; ყდის სურათი; ჩაშენებული პლეერი; შეუზღუდავი ჩამოტვირთვა mp3-ად.

**ჩაშენებული ავტორი-გამყიდველი:** Claude პროფესიონალი ტექსტების ავტორია და ამავდროულად პატიოსანი გამყიდველი. ყოველი საუბრიდან სწავლობს მომხმარებელს (`user_memory` ცხრილი): გემოვნებას, ადამიანებს, ვისთვისაც წერს, მათ მნიშვნელოვან თარიღებს და როგორ ურჩევნია საუბარი. როცა სიმღერა მზადდება, მოკლედ ულოცავს და ერთ ბუნებრივ შემდეგ ნაბიჯს სთავაზობს (გაზიარება, სხვა ჟანრის ვერსია, სიმღერა სხვა ადამიანისთვის ან მოახლოებული თარიღისთვის). ზეწოლა, ყალბი ფასდაკლებები და „მხოლოდ დღეს“ აკრძალულია. მომხმარებელს მენიუში შეუძლია ნახოს, რა იცის მასზე Melodia-მ, და ერთი ღილაკით წაშალოს. მეხსიერებას იაფი მოდელი ანახლებს (`CLAUDE_MEMORY_MODEL`, ნაგულისხმევად `claude-haiku-5-5`).

**გაზიარება:** ერთი ღილაკი → ტელეფონზე იხსნება გაზიარების მენიუ (WhatsApp, Messenger…), კომპიუტერზე ბმული კოპირდება. მეგობარი ხედავს ლამაზ „საჩუქრის“ გვერდს პლეერით, ტექსტით და ღილაკით „შექმენი შენი სიმღერა“.
