/* Villa Rudolf — homepage behaviour. Vanilla JS, no framework.
   Re-implements the Claude Design handoff prototype (.dc runtime NOT ported).
   T translation object is ported verbatim from the prototype; the Stripe note
   is replaced (v1 has no Stripe) and a localized placeholder label added. */
'use strict';

/* ============================ KOŘEN WEBU (jazykové verze) ============================
   Homepage existuje ve čtyřech adresářích: / (česky), /de/, /pl/, /en/ — statické stránky
   vyrábí tools/gen-jazyky.mjs. Na /de/ by relativní cesta 'media/…' vedla do /de/media/,
   proto má jazyková stránka <html data-root="../"> a každá cesta k fotce, panoramatu nebo
   knihovně, kterou skládá tenhle skript, jde přes vrUrl(). Na „/" je kořen prázdný. */
const VR_ROOT = (document.documentElement && document.documentElement.getAttribute('data-root')) || '';
function vrUrl(p) { return !p || /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(p) ? p : VR_ROOT + p; }

/* ============================ CENÍK ============================ */
/* Ceny za noc a minimální počet nocí NEJSOU tady, ale v ceníku
   villa-rudolf-portal/docs/cenik.json (potvrzen Pavlem 21. 9. 2026) — jediný zdroj
   pravdy pro všechny kanály. Web je přímý kanál: cena = čistý výnos, bez provize
   (13 400 mimo sezónu, 14 900 léto a zima, 16 400 zimní špičky, 18 000 Vánoce,
   20 000 Silvestr; min. 2 noci, o svátcích 3, v létě 5, Vánoce a Silvestr 6).
   Blok CENIK:START … CENIK:END přepisuje `node tools/gen-cenik-web.mjs <cesta k portálu>`
   (zároveň ceny ve statickém HTML homepage). Ručně se upravují jen poplatky pod blokem.
   Do 8. 10. 2026 tu byly ceny opsané z e-chalup (11 900 / 12 900, víkendová sazba)
   a web tak nabízel přímo levněji, než platí ceník. */
const VR_PRICING = {
  /* CENIK:START — vygenerováno příkazem `node tools/gen-cenik-web.mjs <villa-rudolf-portal>`
     z docs/cenik.json verze 2026-09-21 dne 2026-10-08. NEUPRAVOVAT RUČNĚ: ceník se mění v cenik.json
     a tenhle blok se přegeneruje. periods = noci od–do včetně (cena za noc, min. nocí podle noci příjezdu),
     levels = přehled pro ceník nad kalendářem, seasons = záloha pro noci za koncem periods. */
  periods: [
    { from: '2026-10-08', to: '2026-12-18', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2026-12-19', to: '2027-01-01', name: 'vanoce', nightly: 18000, minNights: 6 },
    { from: '2027-01-02', to: '2027-02-05', name: 'zimni', nightly: 14900, minNights: 2 },
    { from: '2027-02-06', to: '2027-02-12', name: 'spicka', nightly: 16400, minNights: 2 },
    { from: '2027-02-13', to: '2027-02-19', name: 'zimni', nightly: 14900, minNights: 2 },
    { from: '2027-02-20', to: '2027-02-26', name: 'spicka', nightly: 16400, minNights: 2 },
    { from: '2027-02-27', to: '2027-03-13', name: 'zimni', nightly: 14900, minNights: 2 },
    { from: '2027-03-14', to: '2027-03-24', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2027-03-25', to: '2027-04-03', name: 'svatky', nightly: 14900, minNights: 3 },
    { from: '2027-04-04', to: '2027-04-23', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2027-04-24', to: '2027-05-08', name: 'svatky', nightly: 14900, minNights: 3 },
    { from: '2027-05-09', to: '2027-06-25', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2027-06-26', to: '2027-09-03', name: 'letni', nightly: 14900, minNights: 5 },
    { from: '2027-09-04', to: '2027-10-22', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2027-10-23', to: '2027-11-05', name: 'svatky', nightly: 14900, minNights: 3 },
    { from: '2027-11-06', to: '2027-12-17', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2027-12-18', to: '2027-12-24', name: 'vanoce', nightly: 18000, minNights: 6 },
    { from: '2027-12-25', to: '2027-12-31', name: 'silvestr', nightly: 20000, minNights: 6 },
    { from: '2028-01-01', to: '2028-01-07', name: 'spicka', nightly: 16400, minNights: 3 },
    { from: '2028-01-08', to: '2028-02-25', name: 'zimni', nightly: 14900, minNights: 2 },
    { from: '2028-02-26', to: '2028-03-03', name: 'spicka', nightly: 16400, minNights: 2 },
    { from: '2028-03-04', to: '2028-03-18', name: 'zimni', nightly: 14900, minNights: 2 },
    { from: '2028-03-19', to: '2028-04-07', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2028-04-08', to: '2028-04-22', name: 'svatky', nightly: 14900, minNights: 3 },
    { from: '2028-04-23', to: '2028-04-28', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2028-04-29', to: '2028-05-06', name: 'svatky', nightly: 14900, minNights: 3 },
    { from: '2028-05-07', to: '2028-06-30', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2028-07-01', to: '2028-09-01', name: 'letni', nightly: 14900, minNights: 5 },
    { from: '2028-09-02', to: '2028-12-22', name: 'mimo', nightly: 13400, minNights: 2 },
    { from: '2028-12-23', to: '2029-01-05', name: 'vanoce', nightly: 18000, minNights: 6 },
    { from: '2029-01-06', to: '2029-01-10', name: 'zimni', nightly: 15500, minNights: 2 },
  ],
  levels: {
    mimo: { nightly: 13400, minNights: 2 },
    zimni: { nightly: 14900, minNights: 2 },
    svatky: { nightly: 14900, minNights: 3 },
    letni: { nightly: 14900, minNights: 5 },
    spicka: { nightly: 16400, minNights: 2 },
    vanoce: { nightly: 18000, minNights: 6 },
    silvestr: { nightly: 20000, minNights: 6 },
  },
  seasons: [
    { name: 'letni', from: '07-01', to: '08-31', nightly: 14900, minNights: 5 },
    { name: 'zimni', from: '01-01', to: '02-28', nightly: 14900, minNights: 2 },
    { name: 'mimo', nightly: 13400, minNights: 2 },
  ],
  /* CENIK:END */
  cleaning: 3500,            // úklid a prádlo za pobyt (Kč)
  cityTaxAdultNight: 25,     // městský poplatek na dospělého a noc (Kč)
  petPerStay: 500,           // pes / domácí mazlíček za pobyt (Kč)
  bond: 5000,                // vratná kauce (Kč) — jen informace, nepočítá se do ceny
  depositPct: 30,            // záloha v % z celkové ceny (splatná až po potvrzení)
  maxGuests: 22,             // maximální počet hostů (dospělí + děti)
  maxPets: 5,                // horní mez číselníku mazlíčků ve formuláři
};

/* Které léto právě prodáváme a které je (téměř) plné.
   VĚDOMĚ ručně — ať web nikdy sám netvrdí něco, co neplatí.
   Ověřeno 21. 7. 2026 proti kalendáři obsazenosti (history.json):
   léto 2026 bylo obsazené ze 71 % (hlavní sezóna VI–IX ze 77 %), volné zbývaly
   jen jednotlivé kratší termíny → formulace „téměř obsazeno", NE „plně obsazeno".
   Poznámka se sama přestane zobrazovat po datu noteUntil. */
const VR_SEASON_NOTE = { summerYear: 2027, almostFullYear: 2026, noteUntil: '2026-11-01' };

/* Orientační přepočet měn pro cizojazyčné verze webu. Ceny se vždy platí v CZK;
   € / zł se ukazují jen jako přibližný odhad. Pevné kurzy — upravit zde. */
const VR_FX = { EUR: 25, PLN: 5.9 };

/* ============================ Supabase (žádost o pobyt → RPC vr_request) ============================ */
/* Veřejný anon klíč (chráněný RLS) — stejný jako v průvodci / guest portálu / check-inu.
   Zápis jde JEN přes SECURITY DEFINER funkci public.vr_request; přímý select je RLS zakázán. */
const VR_SUPABASE = {
  URL: 'https://fpknbrzbqpalguajskut.supabase.co',
  ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZwa25icnpicXBhbGd1YWpza3V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczMDEyMTAsImV4cCI6MjA5Mjg3NzIxMH0.goat1c7Y1YnpTq7_XyMD3LROElkVI6E27f0B3EG8btA',
};

/* ============================ RECENZE + HODNOCENÍ — jediný editovatelný blok ============================ */
/* VŠECHNA data hodnocení a recenzí na webu se upravují ZDE. Po každé kontrole ratingů
   aktualizuj `checkedAt` (ISO datum) — zobrazí se jako „ověřeno DD. M. YYYY".
   Recenze jsou SKUTEČNÉ, veřejně ověřené citace (Airbnb / Booking.com / Google Maps).
   quote = originál v jazyce recenze; quote_cs = český překlad (null = originál je česky).
   NIKDY neměň smysl citace; zkrácení je vyznačeno „…". */
const VR_REVIEWS = {
  checkedAt: '2026-10-08',
  platforms: [
    /* Google je SKRYTÝ (hidden: true) — rozhodnutí Pavla 8. 10. 2026. Na Mapách je zatím
       jen nenárokovaný profil „Rudolfův dvůr" (4,4 z 53, i s recenzemi z doby bývalého
       majitele); dřívější „5,0 (20)" s ním nesouhlasilo a odkaz vedl právě na něj.
       Vrátit (smazat hidden, opravit čísla), až bude profil nárokovaný a přejmenovaný
       na Villa Rudolf. Citace z Googlu v pásu recenzí zůstávají, jsou skutečné. */
    { key: 'google',  name: 'Google',      rating: 4.4, outOf: 5,  count: 53, hidden: true, url: 'https://maps.google.com/?cid=10066458681396873296' },
    { key: 'airbnb',  name: 'Airbnb',      rating: 5.0, outOf: 5,  count: 8,  url: 'https://www.airbnb.com/rooms/1122389326464885565' },
    { key: 'booking', name: 'Booking.com', rating: 9.7, outOf: 10, count: 18, url: 'https://www.booking.com/hotel/cz/villa-with-a-covered-pool-park-and-playground.html' },
  ],
  items: [
    { author: 'Ryan', platform: 'airbnb', lang: 'en',
      quote: "I stayed at Pavel's place with a huge group of friends and it was the perfect accommodation! … We fit a ton of people comfortably and never felt crowded … everything was spotless.",
      quote_cs: "Bydleli jsme u Pavla s obrovskou partou přátel a bylo to dokonalé ubytování! … Pohodlně jsme se vešli všichni a nikdy jsme se necítili nahusto … všechno bylo bez poskvrnky." },
    { author: 'Torsten', platform: 'booking', lang: 'de', pool: true,
      quote: "Rundum sehr gut. Der Pool, die Sauna, die Küche, die Zimmeraufteilung – super. Die Betten waren, wie von allen neun Personen bestätigt, sehr gut. Pavel war immer erreichbar…",
      quote_cs: "Vynikající celkově. Bazén, sauna, kuchyň i uspořádání pokoje byly skvělé. Jak potvrdilo všech devět z nás, postele byly velmi pohodlné. Pavel byl vždy k dispozici…" },
    { author: 'Marta', platform: 'booking', lang: 'pl',
      quote: "Duża, wyposażona kuchnia oraz czyste przestrzenie idealnie dla dużej grupy. Dodatkowe atrakcje – sauna, stół bilardowy, wieszak na odzież narciarską – strzał w 10 na zimowe wyjazdy!",
      quote_cs: "Velká, plně vybavená kuchyň a čisté prostory jsou ideální pro velkou skupinu. Sauna, kulečníkový stůl a věšák na lyžařské oblečení jsou perfektním doplňkem zimního pobytu!" },
    { author: 'Evžen', platform: 'booking', lang: 'cs',
      quote: "Moc se nám tu líbilo. Ubytování bylo krásné, čisté a velmi dobře vybavené. … Majitel byl naprosto úžasný - velmi milý, ochotný a ve všem nám pomohl. Komunikace byla perfektní.",
      quote_cs: null },
    { author: 'Martina', platform: 'google', lang: 'cs', pool: true,
      quote: "Perfektní servis, skvělé zázemí, ochotný majitel, spousta výletů pro každé počasí a všechny věkové kategorie, bazén se dá využít i za deště - super výhoda!",
      quote_cs: null },
    { author: 'Grzegorz', platform: 'google', lang: 'pl',
      quote: null,
      quote_cs: "Velmi pěkné místo, prostorné pokoje, čisté a dobře udržované, velká kuchyň, plně vybavená, ideální pro větší skupinu. Bylo nás 18 lidí a bylo to velmi relaxační. … Navíc je tam sauna." },
  ],
};
/* ============================ Kontakt (patička) ============================ */
/* Telefon hostitele. Zobrazí se v patičce jako klikací tel: odkaz jen tehdy,
   když je vyplněný — když je prázdný, řádek s telefonem se vůbec nevykreslí. */
const VR_CONTACT = {
  email: 'rezervace@villarudolf.com',
  address: 'Luční 519, 542 24 Svoboda nad Úpou', // stejně jako ve schema.org a na /info/
  phone: '+420 775 220 785', // doplní majitel — prázdné '' = řádek skrytý
};

/* POČTY VÝLETŮ V OKRUZÍCH (sekce Lokalita).
   Jediný zdroj pravdy je katalog průvodce — trips.json, pole `zone`:
     villa = pěšky od brány · near = do 30 minut autem · far = na celý den.
   Načítá se za běhu (a kešuje na 6 h); hodnoty níže jsou POUZE fallback,
   když se fetch nepovede nebo běží web bez sítě. */
/* Katalog plánovače = trips.json + lokální doplňky z assets/planner.js
   (dnes jeden: RK masáže, zóna villa). Aby počty na homepage souhlasily
   s tím, co plánovač reálně ukáže, přičítáme je i tady. */
const VR_LOCAL_EXTRA = { foot: 1, car: 0, day: 0 };
/* Fallback = LETNÍ stav katalogu k 10/2026 (42 cílů + 1 lokální doplněk), shodně
   s text-villa-rudolf.md, kap. 3: 43 výletů — 9 pěšky, 27 do 30 minut autem, 7 na celý den.
   Používá se, když se katalog nepodaří stáhnout, a ve statických jazykových
   stránkách pro roboty (tools/gen-jazyky.mjs); jinak se počty dopočítají pro
   aktuální sezónu z živých dat (viz loadTripCounts). */
const VR_TRIP_COUNTS = { foot: 9, car: 27, day: 7, total: 43 };
const TRIPS_URL = 'https://pavelkubiznak.github.io/villa-rudolf-portal/data/trips.json';
const TRIPS_CACHE_KEY = 'vr_trips_v3';   // v3 = keš slim katalogu, ne hotových počtů
const TRIPS_TTL = 21600000; // 6 h

/* ============================ FAKTA O DOMĚ — JEDINÝ ZDROJ PRAVDY ============================
   Každé číslo o domě žije JEN tady. Do textů se dosazuje zástupným znakem
   {klic} — stejným mechanismem, jakým se do textů dostávají počty výletů ({n}).
   Když se něco změní (přibude lůžko, ubude koupelna), opravuje se JEN tahle
   konstanta a projeví se to všude: v <title>, v meta popisku, v rychlých
   faktech, v sekci „Za bránou", v rozpisu lůžek i v bloku před formulářem.
   NIKDY nepiš číslo natvrdo do překladu — ve čtyřech jazycích se to rozejde.

   KDE SE Z NÍ DOSAZUJE (kontrolní list):
     meta.title, meta.desc … <title> a popisek ve výsledcích vyhledávání
     hero.h1 …………………………… hlavní nadpis
     facts.* ……………………………… rychlá fakta pod heroem (#vr-facts v index.html)
     statement.stats ……………… číselný panel sekce „Za bránou už jste jen vy"
     bedrooms.note ………………… podnadpis sekce Ložnice a lůžka
     skupina.desc ………………… odstavec „Vaše parta, ať je jakkoli velká"
     prebook.facts ………………… blok „Co potřebujete vědět před rezervací"
   ========================================================================== */
const VR_FACTS = {
  loznice: 7,             // ložnic
  koupelny: 5,            // koupelen a WC
  luzka: 22,              // lůžek celkem
  luzkaDetail: '19 + 3',  // z toho 19 pevných + 3 přistýlky (slovo doplní překlad)
  plocha: 257,            // m² obytné plochy
  pozemek: 4500,          // m² oploceného pozemku (potvrzeno majitelem i inzerátem)
  minHostu: 6,            // dolní hranice skupiny, na kterou dům dává smysl
  maxHostu: 22,           // maximum hostů (= VR_PRICING.maxGuests)
};
/* Oddělovač tisíců podle jazyka — 4 500 / 4,500 / 4.500. */
const VR_NUM_SEP = { cs: '\u00a0', en: ',', de: '.', pl: '\u00a0', nl: '.', fr: '\u00a0' };
/* Výlety, info, podmínky a průvodce hosta mají vlastní slovníky jen v těchto jazycích.
   Z nizozemské a francouzské homepage se proto otevírají anglicky (stejnou mapu má
   tools/gen-jazyky.mjs pro Časté dotazy). */
const VR_SUB_LANGS = ['cs', 'en', 'de', 'pl'];
function vrSubLang(lang) { return VR_SUB_LANGS.indexOf(lang) >= 0 ? lang : 'en'; }
function factValue(key) {
  const v = VR_FACTS[key];
  if (v == null) return '';
  if (typeof v !== 'number') return String(v);
  if (v < 1000) return String(v);
  const sep = VR_NUM_SEP[state.lang] || VR_NUM_SEP.cs;
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}
/* Nejnižší cena za noc z ceníku (mimo sezónu) — pro „celý dům od …". */
function vrCenaOd() {
  const L = VR_PRICING.levels || {};
  const all = Object.keys(L).map((k) => L[k].nightly).concat((VR_PRICING.seasons || []).map((x) => x.nightly));
  return Math.min.apply(null, all);
}
/* Dosadí {klic} z VR_FACTS do libovolného řetězce. Navíc umí {petFee} a {cenaOd} —
   poplatek za mazlíčka a nejnižší cenu za noc bere z VR_PRICING, aby se částka
   nemusela psát do překladů ve čtyřech jazycích ručně a nerozešla se s kalkulačkou.
   Neznámé zástupné znaky (např. {n} u počtů výletů) nechává být — o ty se
   stará applyTripCounts(). */
function fillFacts(str) {
  if (typeof str !== 'string' || str.indexOf('{') < 0) return str;
  return str.replace(/\{([a-zA-Z]+)\}/g, (m, k) => {
    if (k === 'petFee') return fmtM(VR_PRICING.petPerStay);
    if (k === 'cenaOd') { const n = vrCenaOd(), fx = fxLine(n, state.lang); return fmtM(n) + (fx ? ' (' + fx + ')' : ''); }
    return Object.prototype.hasOwnProperty.call(VR_FACTS, k) ? factValue(k) : m;
  });
}

/* ============================ Translations (verbatim from prototype) ============================ */
const T = {
  cs: {
    photoSoon: 'Fotku doplníme',
    meta: {
      /* Sezónně NEUTRÁLNÍ a faktově husté — musí fungovat v lednu i v červenci
         a nesmí začínat bazénem (v zimě popisuje zavřené zařízení). Čísla se
         dosazují z VR_FACTS. Titulek do ~60 znaků, popisek do ~155. */
      title: 'Villa Rudolf – celý dům pro {minHostu}–{maxHostu} osob, {loznice} ložnic | Krkonoše',
      desc: 'Celý dům i pozemek jen pro vaši skupinu {minHostu}–{maxHostu} osob ve Svobodě nad Úpou. {loznice} ložnic, {koupelny} koupelen, {pozemek} m² pozemku, sauna, lyžárna. Lyžování i bazén sezónně.',
      locale: 'cs_CZ',
    },
    nav: { dum: 'Dům', loznice: 'Interiér', lyzovani: 'Lyžování', vybaveni: 'Vybavení', galerie: 'Galerie', ohniste: 'Ohniště', lokalita: 'Lokalita', vylety: 'Výlety', info: 'Praktické info', cta: 'Rezervovat termín' },
    aria: { sections: 'Sekce', season: 'Sezóna', menu: 'Menu', close: 'Zavřít', interior: 'Interiér — projeďte fotky, klepnutím zvětšíte', prev: 'Předchozí', next: 'Další', prevMonths: 'Předchozí měsíce', nextMonths: 'Další měsíce', gallery: 'Galerie' },
    hero: {
      eyebrow: 'Celý dům jen pro vaši skupinu · Krkonoše',
      eyebrowWinter: 'Lyžování za rohem · Krkonoše',
      h1: 'Soukromá vila v Krkonoších pro {minHostu}–{maxHostu} hostů',
      sub: 'Celé to místo — dům i rozlehlý pozemek — je <em>jen vaše</em>.',
      subWinter: 'Lyžování hned za rohem — <em>skibus u domu</em>, Černá hora 4 km.',
      ctaSec: 'Prohlédnout dům', badge: 'Volné termíny 2026', video: 'Přehrát video',
      summer: 'Léto', winter: 'Zima',
      nightLine: 'Setmělo se. Ohniště, gabiony i bazén se rozsvítily samy — večer tady teprve začíná.',
    },
    /* Rychlá fakta pod heroem (#vr-facts v index.html). Ověřeno z platform
       listingu Villa Rudolf — čísla se dosazují z VR_FACTS, needitovat je tady.
       wellnessSummer / wellnessWinter je SEZÓNNĚ DĚLENÝ SLOT: bazén přes zimu
       není vyhřívaný a nesmí vzbudit dojem, že bude v provozu. */
    facts: {
      loznice:        { k: '{loznice}', v: 'ložnic' },
      koupelny:       { k: '{koupelny}', v: 'koupelen a WC' },
      luzka:          { k: '{luzka}', v: 'lůžek — {luzkaDetail} přistýlky' },
      plocha:         { k: '{plocha} m²', v: 'obytná plocha' },
      wellnessSummer: { k: 'Bazén + sauna', v: 'krytý vyhřívaný bazén a privátní sauna' },
      wellnessWinter: { k: 'Sauna + lyžárna', v: 'privátní sauna, lyžárna přímo v domě' },
      parking:        { k: 'Vlastní parkoviště', v: 'na pozemku hned u vchodu, za vlastní bránou' },
    },
    /* `avg` a `allReviews` ZANIKLY (7/2026): průměr napříč škálami majitel
       zrušil a tlačítko na #recenze nemá kam vést — chipy jsou samy odkazem. */
    ratings: { eyebrow: 'Hodnocení hostů', reviewsWord: 'recenzí', verified: 'ověřeno' },
    direct: {
      badge: '<b>Přímá rezervace = nejlepší cena.</b> O 5 % výhodněji než na platformách. Osobní přístup a férové storno podmínky.',
      book: '<b>Přímá rezervace = nejlepší cena.</b> O 5 % výhodněji než na platformách. Osobní přístup a férové storno podmínky.',
      sidebar: 'Přímá rezervace — o 5 % výhodněji než na platformách.',
    },
    statement: {
      eyebrow: 'Celý areál jen pro vás',
      title: 'Za bránou už jste jen vy.',
      lead: 'Nerezervujete si pokoje v domě, kde bydlí ještě někdo další. Berete si celý pozemek — dům, oplocený park, saunu, altán i ohniště. <span class="vr-sm-hide">Žádná recepce, žádní cizí lidé u snídaně, žádné čekání, až se uvolní sauna.</span>',
      /* Čísla z VR_FACTS. Lůžka ani ložnice se tu ZÁMĚRNĚ neopakují — jsou
         v rychlých faktech kousek nad tím; tenhle panel je o výlučnosti. */
      stats: [
        { num: '{pozemek} m²', label: 'oploceného parku jen pro vaši skupinu' },
        { num: '1 stůl', label: 'dost velký na to, aby si u něj sedla celá parta najednou' },
        { num: '1 skupina', label: 'v areálu je vždycky jen jedna, nikdy dvě najednou' },
        { num: '0', label: 'prostor sdílených s cizími lidmi' },
      ],
    },
    band: { eyebrow: 'Jeden večer tady' },
    /* ===================== VYBAVENÍ — JEDEN SEZNAM, DVĚ ŘAZENÍ =====================
       Oddělený blok „A k tomu celoročně" je zrušen; položky mají jediné znění
       a pořadí jim dává CSS `order` podle sezóny (viz .vr-amen v site.css):
         zima: lyžárna → sauna → kuchyně → ohniště → altán → kulečník → apartmá
         léto: bazén → altán → hřiště → sauna → kuchyně → ohniště → kulečník → apartmá
       Texty jsou CELOROČNÍ (vrstva A): žádné sezónní slovo. Sezónnost je
       vlastností DAT (data-season-only v HTML), ne věty v textu — právě proto
       už nemůže vzniknout další „bazén v mrazu". */
    amenities: {
      eyebrow: 'Vybavení', title: 'Komfort, který drží skupinu pohromadě', drop: 'Přetáhněte sem fotku',
      items: {
        pool:     { tag: 'Wellness', name: 'Zastřešený vyhřívaný bazén', desc: 'Bazén pod střechou s ohřevem vody — v letní sezóně v provozu za každého počasí, i když venku prší. Po koupeli rovnou do sauny.' },
        skiroom:  { tag: 'Lyžování', name: 'Lyžárna', desc: 'Samostatná místnost jen na lyže a boty: stojany na lyže a snowboardy, držáky na boty a omyvatelná podlaha. Mokré vybavení zůstane dole a nemusí do pokojů — v zimě je to nejčastější otázka, kterou dostáváme.' },
        sauna:    { tag: 'Wellness', name: 'Privátní finská sauna', desc: 'Finská sauna jen pro vaši skupinu, s předsálím a sprchou. Žádné sdílení, žádné časové sloty.' },
        kitchen:  { tag: 'Společně', name: 'Kuchyně a stůl pro celou skupinu', desc: 'Plně vybavená kuchyně a velký dřevěný stůl, u kterého se sejdete všichni najednou.' },
        firepit:  { tag: 'Venkovní život', name: 'Ohniště s gabionovou stěnou', desc: 'Nově dokončené otevřené ohniště pojme celou skupinu. Po setmění se samo nasvítí — teplo pod širým nebem.' },
        altan:    { tag: 'Venkovní život', name: 'Velký altán se dvěma grily', desc: 'Kryté posezení se dvěma velkými elektrickými grily a stolem, kam se vejde celá skupina najednou. Střecha drží, ať prší, nebo sněží.' },
        hriste:   { tag: 'Pro rodiny', name: 'Dětské hřiště', desc: 'Prolézačky, skluzavka, houpačky a lanové prvky, k tomu trampolína a stolní tenis. Děti mají svůj prostor na dohled od altánu.' },
        billiard: { tag: 'Uvnitř', name: 'Kulečník', desc: 'Kulečníkový stůl v apartmá Suite — na líné odpoledne i na turnaj po večeři.' },
        lounge:   { tag: 'Uvnitř', name: 'Obývací část apartmá', desc: 'Dlouhá sedací souprava pod trámy a velký stůl — vlastní společenský prostor apartmá Suite.' },
      },
    },
    /* Sekce se od 7/2026 jmenuje podle toho, co v ní OPRAVDU je. Majitel:
       „Nám to vlastně přerostlo ve fotky veškerých interiérů, a když tam máš
       kuchyni a to, tak už to úplně nesedí." Karusel dnes veze pokoje,
       koupelny, kuchyň, podkroví, saunu i wellness — název „Ložnice a lůžka"
       sliboval míň, než sekce ukazuje. Rozpis lůžek pod karuselem si vzal
       podnadpis „Kde se u nás vyspíte" (interior.rosterTitle) — je to
       rozhodovací tabulka pro organizátora skupiny a musí být k nalezení. */
    bedrooms: {
      eyebrow: 'Interiéry',
      title: 'Dům zevnitř',
      note: '{loznice} ložnic, {koupelny} koupelen, velká kuchyň, sauna i wellness — projděte si celý dům na fotkách.',
      noBunk: 'Žádné patrové postele — klidnější spaní i pro rodiče s malými dětmi.',
      rooms: [
        { name: 'Apartmá Suite', cap: 'až 10 hostů', beds: '3 ložnice s manželskými postelemi, 2 samostatná lůžka a 1 lůžko s výsuvným druhým lůžkem · vlastní kuchyně a kulečník · koupelna' },
        { name: 'Pokoj 1', cap: '2 hosté', beds: 'Manželská postel · koupelna' },
        { name: 'Pokoj 2', cap: 'až 4 hosté', beds: 'Manželská postel a 2 samostatná lůžka (jedno plnohodnotná přistýlka) · koupelna' },
        { name: 'Pokoj 3', cap: 'až 4 hosté', beds: 'Manželská postel a 2 samostatná lůžka (jedno plnohodnotná přistýlka) · koupelna' },
        { name: 'Pokoj 4', cap: '2 hosté', beds: 'Manželská postel · koupelna' },
      ],
    },
    interior: {
      hint: 'Táhněte myší nebo prstem · klepnutím zvětšíte',
      open360: 'Otevřít ve 360° prohlídce domu',
      showOnPlan: 'Zobrazit na plánu',
      rosterTitle: 'Kde se u nás vyspíte',
      rosterNote: '{luzka} lůžek — {luzkaDetail} přistýlky. Rozpis, podle kterého rozdělíte partu do pokojů.',
      items: { kitchen: 'Kuchyně a jídelna', suite: 'Apartmá Suite', room1: 'Pokoj 1', room2: 'Pokoj 2', room3: 'Pokoj 3', room4: 'Pokoj 4', sauna: 'Finská sauna', wellness: 'Wellness a sprcha', bath: 'Sprcha u sauny', bath2: 'Koupelna – Pokoj 2', bath3: 'Koupelna – Pokoj 3', bath4: 'Koupelna – Pokoj 4' },
    },
    /* ===================== Plán domu (interaktivní půdorysy) =====================
       Vlastní zjednodušené schéma domu (překresleno z podkladů, NE originály),
       čtyři patra jako přepínatelné půdorysy. Klik na místnost otevře její fotky
       (stejný lightbox jako karusel). Popisky jsou GUEST jména (Pokoj 1–4,
       Apartmá…), ne technická čísla z podkladů — host chce vědět „kde je pokoj 1". */
    plan: {
      eyebrow: 'Plán domu',
      title: 'Kde co v domě najdete',
      note: 'Klepněte na místnost — ukážeme vám její fotky. Nahoře přepnete patro.',
      hint: 'Klepnutím na pojmenovanou místnost otevřete její fotky · nahoře přepnete patro',
      levelsLabel: 'Patra domu',
      floors: { basement: 'Suterén', ground: 'Přízemí', floor1: '1. patro', attic: 'Podkroví' },
      r: {
        hall: 'Vstupní hala', corridor: 'Chodba', stairs: 'Schodiště', storage: 'Sklad',
        kitchen: 'Kuchyň s jídelnou', bath: 'Koupelna', wc: 'WC',
        room1: 'Pokoj 1', room2: 'Pokoj 2', room3: 'Pokoj 3', room4: 'Pokoj 4',
        sauna: 'Sauna a wellness', ski: 'Lyžárna', boiler: 'Technická místnost',
        aptLiving: 'Apartmá — obývací část', aptKitchen: 'Kuchyně apartmá',
        aptHall: 'Chodbička apartmá', aptBath: 'Koupelna apartmá', aptWc: 'WC apartmá',
        aptBedA: 'Apartmá — ložnice A', aptBedB: 'Apartmá — ložnice B', aptBedC: 'Apartmá — ložnice C',
      },
      open: 'Otevřít fotky',
      orient: 'Orientační plán',
    },
    ohniste: {
      eyebrow: 'Nová dominanta', caption: 'Detail ohniště a gabionové stěny',
      title: 'Ohniště s gabionovou stěnou, které večer ožívá',
      body: 'Nově dokončené otevřené ohniště pojme celou skupinu. Masivní gabionová stěna s ním tvoří jeden celek a po setmění se automaticky nasvítí — světla se sama rozsvěcují i zhasínají. Centrum večerů pod širým nebem.',
    },
    skupina: {
      eyebrow: 'Vaše parta, ať je jakkoli velká',
      big: 'Šest kamarádů na motorkách, nebo sraz dvaceti dvou. Místo si pokaždé vezme celou partu.',
      desc: 'Nestavíme to na čísle. Pohodlně tu přespí až {maxHostu} lidí, ale stejně dobře sem sednou rodina, parta přátel i menší skupina — celý dům a celý pozemek je vždycky jen váš.',
    },
    /* ===================== JEN ZIMA — „Lyžování odsud" (#lyzovani) =====================
       Zdroj: strukturální rešerše okolních areálů, ověřeno 7/2026.
       DO TÉTO VĚTVE NIKDY NEPIŠ: ceny skipasů, jízdní řády, provozní a otevírací
       doby, počty aktuálně otevřených vleků, „skibus zdarma" jako tvrdé tvrzení,
       „zelené sjezdovky" (všechny tři ve Svobodě jsou MODRÉ), konkrétní dny
       a časy večerního lyžování ani počet areálů na skipas jako tvrdé číslo —
       provozovatel si v těchto údajích na vlastním webu protiřečí a zastaralý
       údaj je horší než žádný (host podle něj plánuje den).
       Čísla u vleků a sjezdovek jsou INSTALOVANÝ stav, ne garance provozu. */
    ski: {
      eyebrow: 'Lyžování · SkiResort Černá hora – Pec',
      title: 'Lyžování odsud',
      note: 'Uvádíme jen to, co se nemění mezi sezónami. Ceny, jízdní řády a provozní doby najdete u provozovatele.',
      local: {
        tag: '1,9 km od domu',
        name: 'Lyžařský areál přímo ve Svobodě nad Úpou',
        desc: 'Nejbližší sjezdovky nejsou „někde v horách" — jsou ve stejném městě jako dům. Autem tam jste za pět minut, pěšky do půl hodiny. Je to nejmenší areál resortu a přesně proto se hodí na první lyžování dětí a začátečníků, zatímco zbytek party vyrazí na velké svahy.',
        specs: [
          'modré (lehké) sjezdovky, každá zhruba 350 m',
          'vleky — lanovka tu není',
          'autem od domu — 1,9 km po silnici',
        ],
        school: 'V areálu je lyžařská škola, půjčovna vybavení i dětský pojízdný koberec.',
        snow: 'Poctivě: je to nejníže položený areál resortu (zhruba 530–600 m), takže jeho provoz stojí a padá se sněhem a zasněžováním a sezóna tu bývá kratší než výš v horách. Než na něj postavíte celý pobyt, ověřte si, že jede.',
      },
      resorts: {
        title: 'Jeden skipas, několik areálů',
        lead: 'Dům leží v oblasti SkiResortu ČERNÁ HORA – PEC, kde podle provozovatele platí jeden skipas napříč několika areály. Dojezdy autem ze Svobody nad Úpou:',
      },
      rows: {
        cernaHora: 'největší areál resortu',
        velkaUpa: 'dětský park u dolní stanice lanovky',
        cernyDul: 'horský přejezd přes sedlo — klikatá silnice, počítejte s rezervou',
        pec: 'druhý největší areál, sjezdovky všech obtížností',
        malaUpa: 'provozuje jiná společnost, platnost skipasu si ověřte',
      },
      notes: {
        connect: { t: 'Areály na sebe nenavazují sjezdovkami',
          b: 'Nečekejte propojený areál. Jediné lyžařské propojení je SkiTour z Černé hory do Pece — funguje jen jedním směrem a na dvou ze čtyř úseků vás táhne rolba; zpátky se jede skibusem. Mezi ostatními areály se přejíždí autem nebo skibusem, spojuje je společný skipas.' },
        skibus: { t: 'Dá se lyžovat i bez auta',
          b: 'Páteřní skibus SkiResortu zastavuje přímo ve Svobodě nad Úpou — mimo jiné Maršov II, Maršov I, Sokolovna, autobusové nádraží a hotel PROM. Rozsah linek i podmínky přepravy se mezi sezónami mění, ověřte si je u provozovatele.' },
        evening: { t: 'Večerní lyžování',
          b: 'V sezóně se vypisuje na uměle osvětlených sjezdovkách; nejdelší z nich je Protěž na Černé hoře — podle provozovatele 1,6 km. Konkrétní dny a časy se mění, aktuální rozpis mívá provozovatel.' },
      },
      plan: {
        title: 'Když se nelyžuje',
        lead: 'Ve větší partě se vždycky někdo lyžovat nechystá — a ze sedmi nocí bývají lyžařské čtyři až pět. Tohle je zbytek programu.',
        tiles: [
          { n: 'Aquacentrum Janské Lázně', m: 'krytý bazén, pěšky od domu' },
          { n: 'Běžecké stopy', m: 'nástupy u Černé hory, ≈ 4 km autem' },
          { n: 'Sklárna Harrachov', m: 'prohlídka v teple, autem ≈ 50 min' },
          { n: 'Pevnost Stachelberg', m: 'podzemí opevnění u Trutnova' },
          { n: 'Aquapark Karpacz (PL)', m: 'velký krytý aquapark, autem ≈ 45 min' },
        ],
      },
      cta: 'Zimní cíle v plánovači',
      ctaSub: 'Mapa, filtry a tip na konkrétní den — bez registrace.',
    },
    lokalita: {
      eyebrow: 'Lokalita · Svoboda nad Úpou',
      title: 'V horách, ne na konci světa.',
      lead: 'Stojíme ve Svobodě nad Úpou, 150 metrů od centra — obchod, restaurace, vlak i autobus zvládnete pěšky. A Sněžka je odsud dvacet minut autem.',
      leadWinter: 'Skibus do SkiResortu Černá hora–Pec staví 200 metrů od brány — k vlekům se dostanete bez auta a bez hledání parkování. Auto pak může stát celý týden na jednom místě přímo na pozemku. Aktuální tarif a jízdní řád najdete u provozovatele.',
      /* PÁS ČÍSEL „od dveří" MÁ DVĚ SADY. Majitel o té původní v LÉTĚ:
         „150 metrů do centra Svobody, 200 metrů k zastávce skibusu — to je
         jim v létě úplně jedno. Praha přibližně dvě hodiny, Vratislav,
         Drážďany tři hodiny — taky. Sjezdovka 4 kilometry, to je na letní
         stránce úplně zbytečný."
         V létě proto zůstalo jen centrum (pěší dostupnost platí celoročně)
         a přibyla letní čísla, která už web publikuje jinde — na mapě
         a v okruzích výletů: Sněžka, Janské Lázně, Trutnov. Nová tvrzení
         se tu NEVYMÝŠLEJÍ. Dojezdy z metropolí nezmizely úplně, smrskly se
         na jediný nenápadný řádek arriveCarSummer v bloku „Než dorazíte".
         ZIMNÍ sada (doorstep níž) se NEMĚNÍ — tam je skibus to hlavní. */
      doorstepSummer: [
        { num: '150 m', label: 'do centra Svobody — obchod, restaurace i nádraží pěšky' },
        { num: '20 min', label: 'autem pod Sněžku — nahoru lanovkou, nebo po svých' },
        { num: '4 km', label: 'Janské Lázně — Stezka korunami stromů a lanovka na Černou horu' },
        { num: '11 km', label: 'Trutnov — koupaliště, lezecká stěna a velké nákupy' },
      ],
      /* Zimní sada — skibus a sjezdovky jsou tu to hlavní. */
      doorstep: [
        { num: '150 m', label: 'do centra Svobody — asi dvě minuty pěšky' },
        { num: '200 m', label: 'k zastávce skibusu — necelé tři minuty pěšky' },
        { num: '2 h', label: 'přibližně z Prahy i z Vratislavi, z Drážďan tři hodiny' },
        { num: '4 km', label: 'na sjezdovky Černá hora — skibus staví u domu' },
      ],
      mapTitle: ['{n} ověřený výlet ve třech okruzích', '{n} ověřené výlety ve třech okruzích', '{n} ověřených výletů ve třech okruzích'],
      mapNote: 'Vzdálenosti na mapě odpovídají skutečnosti, terén je kreslený. Kroužek kolem vily má poloměr tři kilometry vzdušnou čarou.',
      legend: '◆ Villa Rudolf · ○ kam dojdete pěšky · ┄ hranice s Polskem · časy a vzdálenosti jsou po silnici',
      mapAlt: 'Kreslená mapa okolí: Villa Rudolf ve Svobodě nad Úpou, Sněžka, Janské Lázně, Pec pod Sněžkou, Trutnov a hranice s Polskem.',
      rings: [
        { name: 'Pěšky od brány', count: ['{n} cíl', '{n} cíle', '{n} cílů'],
          body: 'Janské Lázně a Stezka korunami stromů, krytý bazén Aquacentrum, lamatreking na rodinné farmě, farmapark Muchomůrka, pohádkové Do Krakonošova, adventure minigolf i střelnice. Na žádný z nich nepotřebujete auto.',
          link: 'Ukázat v plánovači →' },
        { name: 'Do 30 minut autem', count: ['{n} cíl', '{n} cíle', '{n} cílů'],
          body: 'Sněžka lanovkou nebo pěšky, Černá hora kabinkou, Obří důl i s kočárkem, bobová dráha v Peci, rozhledny, bukový prales Rýchory, koupaliště i lezecká stěna v Trutnově.',
          link: 'Ukázat v plánovači →' },
        { name: 'Na celý den', count: ['{n} cíl', '{n} cíle', '{n} cílů'],
          body: 'Adršpašské skály, Safari Park Dvůr Králové, sklárna Harrachov s Mumlavskými vodopády a aquapark Tropikana v polském Karpaczi — na ten si vezměte doklady i dětem.',
          link: 'Ukázat v plánovači →' },
      ],
      arrive: [
        { id: 'praha', k: 'Praha', v: 'přibližně 2 hodiny autem' },
        { id: 'wroclaw', k: 'Vratislav (PL)', v: 'přibližně 2 hodiny autem' },
        { id: 'dresden', k: 'Drážďany', v: 'přibližně 3 hodiny autem' },
        { id: 'train', k: 'Vlakem', v: 'nádraží Svoboda nad Úpou, k domu pěšky' },
        { id: 'bus', k: 'Autobusem', v: 'zastávka ve městě, k domu pěšky' },
        { id: 'skibus', k: 'Skibus', v: 'zastávka 200 m od brány; tarif ověřte u provozovatele' },
        { id: 'parking', k: 'Parkování', v: 'přímo na pozemku, za bránou' },
      ],
      /* V zimě se vlak a autobus slévají do JEDNOHO řádku — nemažeme je
         (vždycky někdo dojíždí zvlášť), jen jim bereme vizuální váhu. */
      arriveTransitWinter: { id: 'transit', k: 'Vlak a autobus', v: 'nádraží i zastávka ve městě, k domu pěšky' },
      /* V LÉTĚ se tři řádky dojezdů (Praha / Vratislav / Drážďany) slévají
         do jednoho nenápadného. Majitel je v letní verzi nechtěl mít nahoře
         v pásu čísel; nechat je zmizet úplně by ale okradlo hosta o odpověď
         na „kolik to je z Prahy", kterou si stejně někdo hledá. */
      arriveCarSummer: { id: 'car', k: 'Autem', v: 'z Prahy i z Vratislavi přibližně 2 hodiny, z Drážďan 3' },
      mapLabels: {
        villa: 'Villa Rudolf', villaSub: 'Svoboda nad Úpou',
        snezka: 'Sněžka', snezkaMeta: '1603 m',
        pec: 'Pec pod Sněžkou', pecMeta: '13 km',
        cernaHora: 'Černá hora', cernaHoraMeta: 'sjezdovky 4 km',
        janskeLazne: 'Janské Lázně', janskeLazneMeta: '4 km',
        trutnov: 'Trutnov', trutnovMeta: '11 km',
        hmarsov: 'Horní Maršov', obriDul: 'Obří důl', rychory: 'Rýchory', mladeBuky: 'Mladé Buky',
        upa: 'Úpa', polsko: 'POLSKO', ring: 'PĚŠKY OD BRÁNY',
        praha: 'Praha ≈ 2 h', vratislav: 'Vratislav ≈ 2 h', drazdany: 'Drážďany ≈ 3 h',
        adrspach: 'Adršpašské skály 45 min', safari: 'Safari Dvůr Králové 30 min',
        scale: '0 — 2 km', north: 'S',
      },
    },
    tour: {
      eyebrow: 'Projděte si dům i pozemek',
      title: 'Rozhlédněte se uvnitř i venku — celých 360°',
      hint: 'Chyťte a táhněte myší nebo prstem. Dole přepínáte místnosti, scény se i samy střídají.',
      drag: 'Chyť a otáčej',
      scenes: [
        { name: 'Zasněžený dvůr', desc: 'Dvůr po vydatném sněžení — projetá cesta mezi zapadanými smrky, rampouchy na střeše a místo, kam zaparkuje celá skupina.' },
        { name: 'Vstupní hala', desc: 'Vstupní hala se šedou stěrkou, vysokým botníkem a zrcadlem — odtud se jde do jídelny i do pokojů v přízemí.' },
        { name: 'Vchod a schodiště', desc: 'Pohled od vchodových dveří: pár schodů do haly s botníkem a schodiště do patra.' },
        { name: 'Hlavní jídelna s kuchyní', desc: 'Společná kuchyně s dlouhým dřevěným stolem pro celou skupinu, obrazem letadla přes celou stěnu, linkou a velkými okny do zahrady — hlavní společenský prostor domu.' },
        { name: 'Pokoj 1 (2 lůžka)', desc: 'Manželská postel s podsvíceným čelem, kropenatá tapeta se čtyřmi obrazy, pracovní stůl a arkýř se třemi okny do zahrady. Vlastní koupelna.' },
        { name: 'Pokoj 1 — koupelna', desc: 'Koupelna Pokoje 1 — sprchový kout, umyvadlo se zrcadlovou skříňkou a toaleta.' },
        { name: 'Pokoj 2 (3+1 lůžko)', desc: 'Manželská postel a samostatné lůžko, nad ním šestidílný obraz, šedá tkaná tapeta za podsvíceným čelem, pracovní stůl a dvě okna. Vlastní koupelna hned vedle.' },
        { name: 'Pokoj 2 — koupelna', desc: 'Koupelna Pokoje 2 — čtvrtkruhový sprchový kout, umyvadlo na dřevěné skříňce se zrcadlem, toaleta a vyhřívaný žebřík na ručníky.' },
        { name: 'Pokoj 3 (3+1 lůžko)', desc: 'Manželská postel a samostatné lůžko, šest obrazů a zlatá listová tapeta za podsvíceným čelem. Vlastní koupelna přímo z pokoje.' },
        { name: 'Pokoj 3 — obrazy nad lůžkem', desc: 'Týž Pokoj 3 zblízka: šest obrazů nad samostatným lůžkem, stolek s orchidejí a okno do zahrady.' },
        { name: 'Pokoj 3 — koupelna', desc: 'Koupelna Pokoje 3 — sprchový kout, umyvadlo a okno do zahrady.' },
        { name: 'Chodba v 1. patře', desc: 'Podesta hlavního schodiště se šedou stěrkou, vestavěnými skříněmi a trojicí oken — odtud vedou dveře do pokoje i do apartmá.' },
        { name: 'Pokoj 4 (2 lůžka)', desc: 'Manželská postel v klenuté nice mezi dřevěnými sloupy, obrazy, pracovní stůl a okno s dřevěným parapetem. Vlastní koupelna.' },
        { name: 'Pokoj 4 — pracovní stůl a obrazy', desc: 'Týž Pokoj 4 od pracovního stolu: velké obrazy zblízka, postel v nice a okno se závěsy.' },
        { name: 'Pokoj 4 — koupelna', desc: 'Koupelna Pokoje 4 — sprchový kout, umyvadlo, toaleta a pračka.' },
        { name: 'Apartmá — obývací část', desc: 'Vlastní obývák apartmá Suite: velký stůl, dlouhá sedací souprava pod trámy, televize a schody do podkrovních ložnic.' },
        { name: 'Apartmá — kulečník', desc: 'Obývací část apartmá s kulečníkovým stolem, v pozadí dlouhá sedací souprava a schody do podkroví.' },
        { name: 'Apartmá — kuchyně', desc: 'Plnohodnotná kuchyně apartmá s troubou, myčkou a kompletním nádobím — apartmá má vlastní zázemí a nemusí se dělit o hlavní kuchyni.' },
        { name: 'Apartmá — ložnice A', desc: 'První ze tří ložnic apartmá, v 1. patře: manželská postel, obrazy na stěnách a geometrická tapeta za podsvíceným čelem.' },
        { name: 'Apartmá — koupelna', desc: 'Vlastní koupelna apartmá v 1. patře — prosklený sprchový kout, umyvadlo se zrcadlovou skříňkou a okno do zasněžené zahrady. Dřevěný obklad ladí se zbytkem apartmá.' },
        { name: 'Apartmá — WC', desc: 'Samostatné WC apartmá — závěsná toaleta s dřevěným obkladem za mísou, malé okno a vyhřívaný radiátor. Oddělené od koupelny, takže apartmá nemusí nic sdílet.' },
        { name: 'Podkroví — podesta apartmá', desc: 'Podesta na vrcholu schodiště apartmá pod šikmými stropy — dřevěné zábradlí, střešní okno se zasněženými horami a dveře do dvou podkrovních ložnic.' },
        { name: 'Apartmá — ložnice B', desc: 'Podkrovní ložnice apartmá — manželská postel a samostatné lůžko s výsuvným druhým lůžkem pod šikmým stropem, komoda a noční stolek. Apartmá má díky ní 10 lůžek.' },
        { name: 'Apartmá — ložnice C', desc: 'Největší podkrovní ložnice apartmá: manželská postel a dvě samostatná lůžka pod šikmým stropem, vikýřové okno.' },
        { name: 'Wellness u sauny', desc: 'Předsálí sauny — lavice na vychladnutí, sprcha a vstup do finské sauny. Celé jen pro vaši skupinu.' },
        { name: 'Finská sauna', desc: 'Uvnitř vyhřáté finské sauny — lavice ze světlého dřeva a kamna.' },
        { name: 'Lyžárna', desc: 'Samostatná lyžárna v suterénu — stojany na lyže a snowboardy a držáky na boty. Vybavení zůstane dole a nemusí do pokojů.' },
        { name: 'Zahrada v zimě', desc: 'Zasněžená zahrada od altánu k domu — vzrostlé smrky, prošlapané cestičky a hory nad střechami.' },
        { name: 'Altán s grily', desc: 'Týž altán jako v létě, jen pod sněhem: krov z masivního dřeva, dva velké elektrické grily a otevřené strany do zahrady.' },
      ],
      scenesSummer: [
        { name: 'Příjezd k vile', desc: 'Plocha za bránou, kam zaparkuje celá skupina, a dům na konci příjezdovky mezi vzrostlými stromy.' },
        { name: 'Zahrada s bazénem', desc: 'Pohled přes trávník na dům, zastřešený bazén s řadou lehátek a gabionové ohniště pod svahem.' },
        { name: 'Zahrada s krytým bazénem', desc: 'Zastřešený vyhřívaný bazén s řadou lehátek hned u domu, kolem dokola vlastní trávník.' },
        { name: 'Terasa s posezením', desc: 'Terasa z dubových fošen nad gabionovou zdí — stůl pro celou partu a výhled na altán a hory.' },
        { name: 'Altán s grily', desc: 'Pod krovem z masivního dřeva: dlouhý stůl, dva velké elektrické grily a otevřené strany do zahrady.' },
        { name: 'Dětské hřiště', desc: 'Prolézačka, skluzavka, houpačky a lanové prvky na dohled od domu — děti mají svůj kout uvnitř pozemku.' },
        { name: 'Terasa s ohništěm večer', desc: 'Po setmění se gabiony i schody nasvítí samy — křesílka u ohniště a v pozadí svítící bazén.' },
      ],
      groupsLabel: 'Skupiny scén', groupAll: 'Vše',
      stripLabel: 'Scény 360° prohlídky', stripPrev: 'Předchozí náhledy', stripNext: 'Další náhledy',
      groups: { ground: 'Přízemí', floor1: '1. patro', floor2: 'Podkroví', basement: 'Suterén', extSummer: 'Exteriér léto', extWinter: 'Exteriér zima' },
      backPhotos: 'Zpět na fotky ({room})', backPlan: 'Zpět na plán domu', backClose: 'Zavřít návrat',
    },
    gallery: { eyebrow: 'Galerie', title: 'Dům, pozemek, okolí', note: 'Všechny fotky ({n}) · klepnutím zvětšíte' },
    vylety: {
      eyebrow: 'Plánovač výletů', title: 'Hory začínají za dveřmi', note: 'Vybíráme podle sezóny · {n} ověřených cílů do hodiny od domu.', drop: 'Sem přijde fotka z výletu', cta: 'Otevřít plánovač výletů', ctaSub: 'Bez registrace. Mapa, filtry i tip na konkrétní den.',
      /* SEKCE #vylety JE JEN LETNÍ — a od 7/2026 to platí i pro obsah karet.
         Majitel: „Ne v tom mít bobovky a sjezdovky a lyžování v okolí, když se
         bavíme o letní stránce." Vypadly proto karty „Lyžování v okolí"
         a „Bobovky a stezky"; nahradily je letní cíle, které web publikuje
         i v okruzích lokality a ke kterým máme skutečnou letní fotku
         (media/trips/*). Do téhle čtveřice NIKDY nedávej zimní program —
         zimní ekvivalent je exkluzivní sekce #lyzovani. */
      items: [
        { tag: 'Celoročně', name: 'Sněžka', desc: 'Nejvyšší hora Česka — pěšky po hřebenech, nebo lanovkou z Pece pod Sněžkou.' },
        { tag: 'Turistika', name: 'Hřebenovky a vodopády', desc: 'Značené trasy od pohodových okruhů po celodenní přechody. Mumlavský vodopád zvládnou i děti.' },
        { tag: 'Nenáročné', name: 'Černohorské rašeliniště', desc: 'Dřevěné chodníky přes horské rašeliniště na Černé hoře. Nahoru kabinkovou lanovkou, pak procházka po rovině.' },
        { tag: 'S dětmi', name: 'Stezka korunami stromů', desc: 'Vyhlídková stezka nad Janskými Lázněmi — v okruhu cílů, na které nepotřebujete auto.' },
      ],
    },
    book: {
      summary: 'Vaše rezervace', pick: 'Vyberte termín v kalendáři',
      total: 'Celkem', deposit: 'Záloha 30 %',
      cleaning: 'Úklidový poplatek', cityTax: 'Městský poplatek',
      depositReq: 'Záloha %P% % po potvrzení',
      minStay: '%S% přijímáme pobyty od %N% nocí. Vyberte prosím delší termín.',
      guestMax: 'Maximálně %N% hostů (dospělí + děti dohromady).',
      pay: 'Odeslat žádost o pobyt', stripeNote: 'Žádost je nezávazná — nic neplatíte. Termín potvrdíme osobně a poté zašleme platební odkaz na zálohu.',
      consent: 'Odesláním žádosti berete na vědomí <a href="/podminky/" target="_blank" rel="noopener">ubytovací podmínky a zpracování osobních údajů</a>.',
      free: 'Volno', booked: 'Obsazeno', chosen: 'Váš pobyt', checkoutOnly: 'pouze odjezd', demo: 'Ukázková dostupnost — napojíme na rezervační systém',
      availFail: 'Dostupnost se nepodařilo načíst.',
      priceHeading: 'Ceník', pricePerNight: '/ noc', priceMin: 'min.',
      weekendRate: 'Víkendová cena',
      priceSummerFull: 'Léto %Y% je téměř obsazené — volné jsou už jen jednotlivé termíny.',
      priceMinN: 'min. %N%', priceHolidayMin: 'o svátcích %N%',
      /* Popisky úrovní ceníku (VR_PRICING.levels). Čísla sem nepatří, dosadí je kód. */
      priceLevels: {
        mimo: { name: 'Mimo sezónu', range: 'všechny ostatní termíny' },
        zimni: { name: 'Zima a svátky', range: 'leden až polovina března, Velikonoce, dny kolem 1. května, přelom října a listopadu' },
        letni: { name: 'Léto', range: 'konec června až začátek září' },
        spicka: { name: 'Zimní špičky', range: 'vybrané týdny v únoru a na začátku ledna' },
        vanoce: { name: 'Vánoce', range: 'týden se Štědrým dnem' },
        silvestr: { name: 'Silvestr', range: 'týden se Silvestrem' },
      },
      priceCityTax: 'Městský poplatek %A% za dospělou osobu a noc (děti neplatí)',
      pricePet: 'Pes / domácí mazlíček %P% za pobyt',
      priceBond: 'Vratná kauce %B% — úklid se z ní odečítá',
      petFee: 'Pes / domácí mazlíček',
      priceCleaning: 'Úklid (jednorázově)', priceDeposit: 'Záloha %P% % až po potvrzení termínu', priceFxNote: '',
      sending: 'Odesílám…', prevMonths: 'Předchozí měsíce', nextMonths: 'Další měsíce',
      okTitle: 'Žádost přijata',
      okBody: 'Ozveme se vám do 24 hodin. Nic zatím neplatíte — termín potvrdíme osobně e-mailem.',
      okAgain: 'Odeslat další žádost',
      errRequired: 'Vyplňte prosím e-mail a vyberte platný termín.',
      errEmail: 'Zkontrolujte prosím e-mailovou adresu.',
      errRate: 'Přijali jsme příliš mnoho žádostí. Zkuste to prosím později nebo nám napište e-mail.',
      errGeneric: 'Odeslání se nezdařilo. Zkuste to prosím znovu, nebo nám napište na rezervace@villarudolf.com.',
    },
    video: { eyebrow: 'Video', title: 'Prohlédněte si vilu na videu', note: 'Video běží samo a bez zvuku. Titulky jsou přímo v obraze; zvuk zapnete tlačítkem a posunout se můžete na časové ose.', summer: 'Dům, zahrada, bazén a příjezd', winter: 'Prohlídka domu, sauna a skibus', start: 'Přehrát video', soundOn: 'Zapnout zvuk', soundOff: 'Vypnout zvuk', onYoutube: 'Přehrát na YouTube' },
    share: { eyebrow: 'Ze života vily', title: 'Jak to u nás vypadá', body: 'Nakoukněte do každodenního života vily na našem Instagramu — proměny ročních období, večery u ohně i momenty našich hostů. A jestli jste u nás byli, označte @villarudolfretreat a #villarudolf, ať vaše fotky uvidí i další.', ig: 'Sledovat na Instagramu' },
    cta: {
      eyebrow: 'Rezervace', title: 'Rezervujte celý dům pro svou skupinu',
      body: 'Vyberte v kalendáři příjezd a odjezd, uvidíte rozpis ceny a pošlete nám nezávaznou žádost o pobyt. Termín vám osobně potvrdíme.',
      lblAdults: 'Dospělí', lblChildren: 'Děti', lblPets: 'Mazlíčci',
      lblName: 'Jméno', phName: 'Vaše jméno',
      lblEmail: 'E-mail', phEmail: 'vas@email.cz',
      lblPhone: 'Telefon / WhatsApp', phPhone: '+420… (nepovinné)',
      lblMessage: 'Zpráva pro hostitele', phMessage: 'Cokoli, co bychom měli vědět — počet dětí, čas příjezdu, přání… (nepovinné)',
    },
    mail: { subject: 'Villa Rudolf — žádost o pobyt', dates: 'Termín', nights: 'Počet nocí', breakdown: 'Rozpis ceny', cleaning: 'Úklidový poplatek', cityTax: 'Městský poplatek', guests: 'Hosté', adults: 'Dospělí', children: 'Děti', pets: 'Domácí mazlíčci', total: 'Celkem', deposit: 'Záloha 30 % (po potvrzení)', from: 'Kontaktní e-mail', phone: 'Telefon / WhatsApp', greeting: 'Dobrý den, rád(a) bych požádal(a) o pobyt ve Villa Rudolf v tomto termínu:' },
    footer: { tagline: 'Soukromé horské sídlo pro velké skupiny v srdci Krkonoš.', langLabel: 'Jazyk', contact: 'Kontakt', rights: '© 2026 Villa Rudolf', social: 'Sledujte nás', host: 'Pavel — váš hostitel', region: 'Krkonoše, Česko', formerly: 'Dříve Rudolfův dvůr.', terms: 'Ubytovací podmínky a ochrana údajů', guide: 'Plánovač výletů', faq: 'Časté dotazy', proKoho: 'Pro koho' },
    /* Lišta „tahle stránka je i v …" (langSuggest) — text v jazyce, KTERÝ se nabízí. */
    langbar: { text: 'Tuhle stránku máme i v češtině.', go: 'Česky' },
    prebook: {
      title: 'Co potřebujete vědět před rezervací', link: 'Vše praktické →',
      facts: [
        { k: 'Kapacita', v: '{minHostu}–{maxHostu} hostů v {loznice} ložnicích' },
        { k: 'Cena', v: 'Celý dům od {cenaOd} za noc' },
        { k: 'Soukromí', v: 'Celý dům i pozemek jen pro vaši skupinu' },
        { k: 'Příjezd / odjezd', v: 'Check-in od 15:00 · check-out do 10:00' },
        { k: 'Mazlíčci', v: 'Pes vítán — {petFee} za pobyt a zvíře' },
        { k: 'Parkování', v: 'Vlastní parkoviště na pozemku u vchodu, zdarma' },
        { k: 'Lyžování', v: 'Sjezdovky přímo ve Svobodě · skibus zdarma 200 m od brány' },
        { k: 'Internet', v: 'Rychlá Wi-Fi v domě i na celém pozemku' },
      ],
    },
  },

  en: {
    photoSoon: 'Photo coming soon',
    meta: {
      title: 'Villa Rudolf – whole house for {minHostu}–{maxHostu}, {loznice} bedrooms | Krkonoše',
      desc: 'Whole house and grounds for a group of {minHostu}–{maxHostu} in Svoboda nad Úpou, Krkonoše. {loznice} bedrooms, {koupelny} bathrooms, {pozemek} m², sauna, ski room. Skiing and pool in season.',
      locale: 'en_GB',
    },
    nav: { dum: 'The House', loznice: 'Interior', lyzovani: 'Skiing', vybaveni: 'Amenities', galerie: 'Gallery', ohniste: 'Fire Pit', lokalita: 'Location', vylety: 'Trips', info: 'Guest info', cta: 'Book dates' },
    aria: { sections: 'Sections', season: 'Season', menu: 'Menu', close: 'Close', interior: 'Interior — swipe through the photos, tap to enlarge', prev: 'Previous', next: 'Next', prevMonths: 'Previous months', nextMonths: 'Next months', gallery: 'Gallery' },
    hero: {
      eyebrow: 'The whole house, just for your group · Krkonoše',
      eyebrowWinter: 'Skiing just around the corner · Krkonoše',
      h1: 'A private villa in the Krkonoše mountains for {minHostu}–{maxHostu} guests',
      sub: 'The whole place — the house and its sweeping grounds — is <em>yours alone</em>.',
      subWinter: 'Skiing just around the corner — <em>ski bus at the door</em>, Černá hora 4 km.',
      ctaSec: 'Explore the house', badge: 'Open dates 2026', video: 'Play video',
      summer: 'Summer', winter: 'Winter',
      nightLine: 'Night has fallen. The fire pit, gabion wall and pool have lit themselves — the evening is just beginning.',
    },
    facts: {
      loznice:        { k: '{loznice}', v: 'bedrooms' },
      koupelny:       { k: '{koupelny}', v: 'bathrooms & WCs' },
      luzka:          { k: '{luzka}', v: 'beds — {luzkaDetail} extra' },
      plocha:         { k: '{plocha} m²', v: 'living area' },
      wellnessSummer: { k: 'Pool + sauna', v: 'covered heated pool and private sauna' },
      wellnessWinter: { k: 'Sauna + ski room', v: 'private sauna, ski room inside the house' },
      parking:        { k: 'Private parking', v: 'on the grounds by the door, behind your own gate' },
    },
    ratings: { eyebrow: 'Guest ratings', reviewsWord: 'reviews', verified: 'verified' },
    direct: {
      badge: '<b>Book direct = best price.</b> 5% better than the platforms. Personal service and fair cancellation terms.',
      book: '<b>Book direct = best price.</b> 5% better than the platforms. Personal service and fair cancellation terms.',
      sidebar: 'Booking direct — 5% better than the platforms.',
    },
    statement: {
      eyebrow: 'The whole estate, only yours',
      title: 'Past the gate, it\'s just you.',
      lead: 'You are not booking rooms in a house where somebody else is staying too. You take the whole place — the house, the fenced grounds, the sauna, the gazebo and the fire pit. <span class="vr-sm-hide">No reception desk, no strangers at breakfast, no waiting for the sauna to free up.</span>',
      stats: [
        { num: '{pozemek} m²', label: 'of fenced grounds for your group alone' },
        { num: '1 table', label: 'big enough for the whole party to sit down at once' },
        { num: '1 group', label: 'there is only ever one on the estate, never two at once' },
        { num: '0', label: 'spaces shared with strangers' },
      ],
    },
    band: { eyebrow: 'One evening here' },
    /* ===================== VYBAVENÍ — JEDEN SEZNAM, DVĚ ŘAZENÍ =====================
       Oddělený blok „A k tomu celoročně" je zrušen; položky mají jediné znění
       a pořadí jim dává CSS `order` podle sezóny (viz .vr-amen v site.css):
         zima: lyžárna → sauna → kuchyně → ohniště → altán → kulečník → apartmá
         léto: bazén → altán → hřiště → sauna → kuchyně → ohniště → kulečník → apartmá
       Texty jsou CELOROČNÍ (vrstva A): žádné sezónní slovo. Sezónnost je
       vlastností DAT (data-season-only v HTML), ne věty v textu — právě proto
       už nemůže vzniknout další „bazén v mrazu". */
    amenities: {
      eyebrow: 'Amenities', title: 'Comfort that keeps a group together', drop: 'Drop a photo here',
      items: {
        pool:     { tag: 'Wellness', name: 'Covered heated pool', desc: 'A heated pool under a roof — open right through the summer season in any weather, rain included. Straight from the water into the sauna.' },
        skiroom:  { tag: 'Skiing', name: 'Ski room', desc: 'A separate room just for skis and boots: racks for skis and snowboards, boot holders and a washable floor. Wet gear stays downstairs and never goes into the bedrooms — in winter this is the question we get most often.' },
        sauna:    { tag: 'Wellness', name: 'Private Finnish sauna', desc: 'A Finnish sauna for your group alone, with an anteroom and a shower. No sharing, no time slots.' },
        kitchen:  { tag: 'Together', name: 'Kitchen and a table for everyone', desc: 'A fully equipped kitchen and a big wooden table that seats the whole group at once.' },
        firepit:  { tag: 'Outdoor life', name: 'Fire pit with a gabion wall', desc: 'A newly finished open fire pit that takes the whole group. After dark it lights itself — warmth under an open sky.' },
        altan:    { tag: 'Outdoor life', name: 'Large gazebo with two grills', desc: 'Covered seating with two large electric grills and a table big enough for everyone at once. The roof holds, whether it rains or snows.' },
        hriste:   { tag: 'For families', name: 'Playground', desc: 'Climbing frames, a slide, swings and rope elements, plus a trampoline and table tennis. The kids get their own corner within sight of the gazebo.' },
        billiard: { tag: 'Indoors', name: 'Billiards', desc: 'A billiard table in the Apartment Suite — for a lazy afternoon or a tournament after dinner.' },
        lounge:   { tag: 'Indoors', name: 'Suite living area', desc: 'A long sofa under the beams and a big table — the Apartment Suite has its own social space.' },
      },
    },
    bedrooms: {
      eyebrow: 'Interiors',
      title: 'Inside the house',
      note: '{loznice} bedrooms, {koupelny} bathrooms, a large kitchen, sauna and wellness — walk through the whole house in photos.',
      noBunk: 'No bunk beds — a calmer night, ideal for parents with small children too.',
      rooms: [
        { name: 'Apartment Suite', cap: 'up to 10 guests', beds: '3 bedrooms with double beds, 2 single beds and 1 bed with a pull-out second bed · own kitchen and billiard table · bathroom' },
        { name: 'Room 1', cap: '2 guests', beds: 'Double bed · bathroom' },
        { name: 'Room 2', cap: 'up to 4 guests', beds: 'Double bed and 2 separate beds (one a full-size extra bed) · bathroom' },
        { name: 'Room 3', cap: 'up to 4 guests', beds: 'Double bed and 2 separate beds (one a full-size extra bed) · bathroom' },
        { name: 'Room 4', cap: '2 guests', beds: 'Double bed · bathroom' },
      ],
    },
    interior: {
      hint: 'Drag with mouse or finger · tap to enlarge',
      open360: 'Open in the 360° house tour',
      showOnPlan: 'Show on the floor plan',
      rosterTitle: 'Where you’ll sleep',
      rosterNote: '{luzka} beds — {luzkaDetail} extra beds. The layout you’ll split the group by.',
      items: { kitchen: 'Kitchen & dining', suite: 'Apartment Suite', room1: 'Bedroom 1', room2: 'Bedroom 2', room3: 'Bedroom 3', room4: 'Bedroom 4', sauna: 'Finnish sauna', wellness: 'Wellness & shower', bath: 'Shower by the sauna', bath2: 'Bathroom – Room 2', bath3: 'Bathroom – Room 3', bath4: 'Bathroom – Room 4' },
    },
    plan: {
      eyebrow: 'House plan',
      title: 'Where everything is',
      note: 'Tap a room — we’ll show you its photos. Switch floors above.',
      hint: 'Tap a labelled room to open its photos · switch floors above',
      levelsLabel: 'House floors',
      floors: { basement: 'Basement', ground: 'Ground floor', floor1: 'First floor', attic: 'Attic' },
      r: {
        hall: 'Entrance hall', corridor: 'Corridor', stairs: 'Stairs', storage: 'Storage',
        kitchen: 'Kitchen & dining', bath: 'Bathroom', wc: 'WC',
        room1: 'Room 1', room2: 'Room 2', room3: 'Room 3', room4: 'Room 4',
        sauna: 'Sauna & wellness', ski: 'Ski room', boiler: 'Utility room',
        aptLiving: 'Apartment — living area', aptKitchen: 'Apartment kitchen',
        aptHall: 'Apartment hallway', aptBath: 'Apartment bathroom', aptWc: 'Apartment WC',
        aptBedA: 'Apartment — bedroom A', aptBedB: 'Apartment — bedroom B', aptBedC: 'Apartment — bedroom C',
      },
      open: 'Open photos',
      orient: 'Reference plan',
    },
    ohniste: {
      eyebrow: 'New centrepiece', caption: 'Detail of the fire pit and gabion wall',
      title: 'A fire pit with a gabion wall that comes alive at night',
      body: 'The newly finished open fire pit holds the whole group. A massive gabion wall forms a single composition with it and lights up automatically after dark — the lights switch on and off on their own. The heart of open-air evenings.',
    },
    skupina: {
      eyebrow: 'Your group, whatever its size',
      big: 'Six friends on motorbikes, or a reunion of twenty-two. The place always takes the whole party.',
      desc: 'It isn’t about the number. Up to {maxHostu} sleep here in comfort, but a family, a circle of friends or a smaller group fit just as well — the whole house and grounds are always yours alone.',
    },
    /* ===================== JEN ZIMA — „Lyžování odsud" (#lyzovani) =====================
       Zdroj: strukturální rešerše okolních areálů, ověřeno 7/2026.
       DO TÉTO VĚTVE NIKDY NEPIŠ: ceny skipasů, jízdní řády, provozní a otevírací
       doby, počty aktuálně otevřených vleků, „skibus zdarma" jako tvrdé tvrzení,
       „zelené sjezdovky" (všechny tři ve Svobodě jsou MODRÉ), konkrétní dny
       a časy večerního lyžování ani počet areálů na skipas jako tvrdé číslo —
       provozovatel si v těchto údajích na vlastním webu protiřečí a zastaralý
       údaj je horší než žádný (host podle něj plánuje den).
       Čísla u vleků a sjezdovek jsou INSTALOVANÝ stav, ne garance provozu. */
    ski: {
      eyebrow: 'Skiing · SkiResort Černá hora – Pec',
      title: 'Skiing from here',
      note: 'We only publish what does not change between seasons. Prices, timetables and opening hours are with the operator.',
      local: {
        tag: '1.9 km from the house',
        name: 'A ski area right in Svoboda nad Úpou',
        desc: 'The nearest slopes are not "somewhere up in the mountains" — they are in the same small town as the house. Five minutes by car, under half an hour on foot. It is the smallest area in the resort, and that is exactly why it suits children and first-timers while the rest of the group heads for the big slopes.',
        specs: [
          'blue (easy) runs, each about 350 m',
          'lifts — there is no cable car here',
          'by car from the house — 1.9 km by road',
        ],
        school: 'The area has a ski school, an equipment rental and a magic carpet for children.',
        snow: 'Honestly: this is the lowest-lying area in the resort (roughly 530–600 m), so it depends entirely on snow and snowmaking and its season tends to be shorter than higher up. Before you build a whole stay around it, check that it is running.',
      },
      resorts: {
        title: 'One ski pass, several areas',
        lead: 'The house sits in the SkiResort ČERNÁ HORA – PEC area, where, according to the operator, a single ski pass covers several ski areas. Driving times from Svoboda nad Úpou:',
      },
      rows: {
        cernaHora: 'the largest area in the resort',
        velkaUpa: "children's park at the bottom lift station",
        cernyDul: 'a mountain crossing over a saddle — winding road, allow extra time',
        pec: 'the second largest area, runs of every grade',
        malaUpa: 'run by a different company — check that your pass is valid',
      },
      notes: {
        connect: { t: 'The areas are not linked by pistes',
          b: 'Do not expect one connected ski area. The only skiing link is the SkiTour from Černá hora to Pec — it works in one direction only and on two of its four sections a snowcat tows you; you come back by ski bus. Between the other areas you drive or take the ski bus; what joins them is the shared pass.' },
        skibus: { t: 'You can ski without a car',
          b: 'The SkiResort trunk ski bus stops right in Svoboda nad Úpou — among others Maršov II, Maršov I, Sokolovna, the bus station and Hotel PROM. The number of lines and the terms of carriage change from season to season, so check them with the operator.' },
        evening: { t: 'Night skiing',
          b: 'In season it runs on floodlit pistes; the longest of them is Protěž on Černá hora — 1.6 km according to the operator. The exact days and times change, so look for the current schedule at the operator.' },
      },
      plan: {
        title: 'When nobody is skiing',
        lead: 'In a larger group somebody always skips the skiing — and out of seven nights, four or five are realistically ski days. This is the rest of the programme.',
        tiles: [
          { n: 'Aquacentrum Janské Lázně', m: 'indoor pool, walking distance' },
          { n: 'Cross-country trails', m: 'trailheads by Černá hora, ≈ 4 km by car' },
          { n: 'Harrachov glassworks', m: 'a tour in the warm, ≈ 50 min by car' },
          { n: 'Stachelberg fortress', m: 'underground fortifications near Trutnov' },
          { n: 'Karpacz water park (PL)', m: 'large indoor water park, ≈ 45 min by car' },
        ],
      },
      cta: 'Winter trips in the planner',
      ctaSub: 'Map, filters and a tip for a particular day — no sign-up.',
    },
    lokalita: {
      eyebrow: 'Location · Svoboda nad Úpou',
      title: 'In the mountains, not at the end of the world.',
      lead: 'We are in Svoboda nad Úpou, 150 metres from the centre — shop, restaurant, train and bus are all within walking distance. And Sněžka is twenty minutes away by car.',
      leadWinter: 'The ski bus to SkiResort Černá hora–Pec stops 200 metres from the gate — you reach the lifts without the car and without hunting for a parking space. The car can then stay put on the grounds all week. Current fares and timetables are published by the operator.',
      /* Letní sada — viz komentář u české větve (doorstepSummer). */
      doorstepSummer: [
        { num: '150 m', label: 'to the centre of Svoboda — shop, restaurant and station on foot' },
        { num: '20 min', label: 'by car to Sněžka — up by cable car, or on your own two feet' },
        { num: '4 km', label: 'Janské Lázně — the Treetop Walk and the Černá hora cable car' },
        { num: '11 km', label: 'Trutnov — outdoor pool, climbing wall and the big shops' },
      ],
      /* Zimní sada — skibus a sjezdovky jsou tu to hlavní. */
      doorstep: [
        { num: '150 m', label: 'to the centre of Svoboda — about a two-minute walk' },
        { num: '200 m', label: 'to the ski-bus stop — under three minutes on foot' },
        { num: '2 h', label: 'roughly from Prague and from Wrocław, three from Dresden' },
        { num: '4 km', label: 'to the Černá hora slopes — the ski bus stops by the house' },
      ],
      mapTitle: ['{n} tried-and-tested trip in three rings', '{n} tried-and-tested trips in three rings'],
      mapNote: 'Distances on the map are true to life; the terrain is drawn by hand. The ring around the villa has a radius of three kilometres as the crow flies.',
      legend: '◆ Villa Rudolf · ○ within walking distance · ┄ the Polish border · times and distances are by road',
      mapAlt: 'A hand-drawn map of the area: Villa Rudolf in Svoboda nad Úpou, Sněžka, Janské Lázně, Pec pod Sněžkou, Trutnov and the Polish border.',
      rings: [
        { name: 'On foot from the gate', count: ['{n} destination', '{n} destinations'],
          body: 'Janské Lázně and the Treetop Walk, the Aquacentrum indoor pool, llama trekking at a family farm, the Muchomůrka farm park, the Do Krakonošova fairy-tale exhibition, adventure minigolf and a shooting range. Not one of them needs a car.',
          link: 'See it in the planner →' },
        { name: 'Within a 30-minute drive', count: ['{n} destination', '{n} destinations'],
          body: 'Sněžka by cable car or on foot, Černá hora by gondola, Obří důl even with a pushchair, the bobsled track in Pec, lookout towers, the Rýchory beech forest, the lido and the climbing wall in Trutnov.',
          link: 'See it in the planner →' },
        { name: 'A full day out', count: ['{n} destination', '{n} destinations'],
          body: 'The Adršpach rock town, Safari Park Dvůr Králové, the Harrachov glassworks with the Mumlava waterfalls, and the Tropikana aquapark in Karpacz, Poland — take everyone\'s ID for that one, children included.',
          link: 'See it in the planner →' },
      ],
      arrive: [
        { id: 'praha', k: 'Prague', v: 'roughly 2 hours by car' },
        { id: 'wroclaw', k: 'Wrocław (PL)', v: 'roughly 2 hours by car' },
        { id: 'dresden', k: 'Dresden', v: 'roughly 3 hours by car' },
        { id: 'train', k: 'By train', v: 'Svoboda nad Úpou station, then a short walk' },
        { id: 'bus', k: 'By bus', v: 'a stop in town, then a short walk' },
        { id: 'skibus', k: 'Ski bus', v: 'stop 200 m from the gate; check fares with the operator' },
        { id: 'parking', k: 'Parking', v: 'on the grounds, behind the gate' },
      ],
      arriveTransitWinter: { id: 'transit', k: 'Train & bus', v: 'station and stop in town, then a short walk' },
      arriveCarSummer: { id: 'car', k: 'By car', v: 'roughly 2 hours from Prague and Wrocław, 3 from Dresden' },
      mapLabels: {
        villa: 'Villa Rudolf', villaSub: 'Svoboda nad Úpou',
        snezka: 'Sněžka', snezkaMeta: '1603 m',
        pec: 'Pec pod Sněžkou', pecMeta: '13 km',
        cernaHora: 'Černá hora', cernaHoraMeta: 'ski slopes 4 km',
        janskeLazne: 'Janské Lázně', janskeLazneMeta: '4 km',
        trutnov: 'Trutnov', trutnovMeta: '11 km',
        hmarsov: 'Horní Maršov', obriDul: 'Obří důl', rychory: 'Rýchory', mladeBuky: 'Mladé Buky',
        upa: 'Úpa', polsko: 'POLAND', ring: 'WALKING DISTANCE',
        praha: 'Prague ≈ 2 h', vratislav: 'Wrocław ≈ 2 h', drazdany: 'Dresden ≈ 3 h',
        adrspach: 'Adršpach Rocks 45 min', safari: 'Safari Dvůr Králové 30 min',
        scale: '0 — 2 km', north: 'N',
      },
    },
    tour: {
      eyebrow: 'Step inside & out',
      title: 'Look around inside and out — in full 360°',
      hint: 'Grab and drag with mouse or finger. Switch rooms below; the scenes also drift on their own.',
      drag: 'Grab to look',
      scenes: [
        { name: 'Snowy courtyard', desc: 'The courtyard after heavy snowfall — a cleared track between laden spruces, icicles along the roof and room for the whole group to park.' },
        { name: 'Entrance hall', desc: 'The entrance hall with grey plaster walls, a tall boot rack and a mirror — the dining room and the ground-floor bedrooms both open from here.' },
        { name: 'Front door and stairs', desc: 'The view from the front door: a few steps up to the hall with the boot rack, and the staircase to the first floor.' },
        { name: 'Main kitchen & dining room', desc: 'The shared kitchen with a long wooden table for the whole group, an aeroplane picture across the wall, kitchen units and big windows to the garden — the social heart of the house.' },
        { name: 'Room 1 (2 beds)', desc: 'A double bed with a backlit headboard, mottled wallpaper with four pictures, a desk and a bay of three windows onto the garden. Its own bathroom.' },
        { name: 'Room 1 — bathroom', desc: 'Room 1’s bathroom — shower enclosure, basin with a mirror cabinet and a toilet.' },
        { name: 'Room 2 (3+1 beds)', desc: 'A double bed and a single with a six-part picture above it, grey woven wallpaper behind the backlit headboard, a desk and two windows. Its own bathroom next door.' },
        { name: 'Room 2 — bathroom', desc: 'Room 2’s bathroom — a quadrant shower enclosure, a basin on a wooden vanity with a mirror, a toilet and a heated towel ladder.' },
        { name: 'Room 3 (3+1 beds)', desc: 'A double bed and a single, six pictures and gold-leaf wallpaper behind the backlit headboard. Its own bathroom straight off the room.' },
        { name: 'Room 3 — the pictures above the bed', desc: 'The same Room 3 up close: six pictures above the single bed, a side table with an orchid and the window onto the garden.' },
        { name: 'Room 3 — bathroom', desc: 'Room 3’s bathroom — shower enclosure, basin and a window to the garden.' },
        { name: 'First-floor landing', desc: 'The main staircase landing with grey plaster walls, fitted wardrobes and three windows — doors lead on to a bedroom and to the Suite.' },
        { name: 'Room 4 (2 beds)', desc: 'A double bed in a vaulted alcove between timber posts, pictures, a desk and a window with a wooden sill. Its own bathroom.' },
        { name: 'Room 4 — desk and pictures', desc: 'The same Room 4 from the desk: the large pictures up close, the bed in its alcove and the curtained window.' },
        { name: 'Room 4 — bathroom', desc: 'Room 4’s bathroom — shower enclosure, basin, toilet and a washing machine.' },
        { name: 'Suite — living area', desc: 'The Apartment Suite’s own lounge: a big table, a long sofa under the beams, a TV and the stairs up to the attic bedrooms.' },
        { name: 'Suite — billiards', desc: 'The Suite’s living area with the billiard table, the long sofa and the stairs to the attic behind it.' },
        { name: 'Suite — kitchen', desc: 'The Suite’s own full kitchen with an oven, a dishwasher and complete tableware — the apartment is self-contained and doesn’t share the main kitchen.' },
        { name: 'Suite — bedroom A', desc: 'The first of the Suite’s three bedrooms, on the first floor: a double bed, pictures on the walls and geometric wallpaper behind the backlit headboard.' },
        { name: 'Suite — bathroom', desc: 'The Suite’s own first-floor bathroom — a glass shower enclosure, a vanity with a mirror cabinet and a window onto the snowy garden. The wood-look tiling matches the rest of the apartment.' },
        { name: 'Suite — WC', desc: 'The Suite’s separate toilet — a wall-hung WC with a wood-panel accent, a small window and a heated radiator. Kept apart from the bathroom, so the apartment never has to share.' },
        { name: 'Attic — Suite landing', desc: 'The landing at the top of the Suite’s attic stairs under the sloping ceilings — a wooden banister, a skylight framing the snowy mountains and doors into the two attic bedrooms.' },
        { name: 'Suite — bedroom B', desc: 'An attic bedroom of the Suite — a double bed and a single with a pull-out second bed under the sloping ceiling, a chest of drawers and a bedside table. It is what takes the Suite to 10 beds.' },
        { name: 'Suite — bedroom C', desc: 'The Suite’s largest attic bedroom: a double bed and two singles under the sloping ceiling, and a dormer window.' },
        { name: 'Wellness by the sauna', desc: 'The room in front of the sauna — a bench to cool down on, a shower and the door into the Finnish sauna. All yours alone.' },
        { name: 'Inside the sauna', desc: 'Inside the heated Finnish sauna — pale timber benches and the stove.' },
        { name: 'Ski room', desc: 'A ski room of its own downstairs — racks for skis and snowboards and holders for boots. The kit stays down here instead of in the bedrooms.' },
        { name: 'The garden in winter', desc: 'The snowbound garden from the gazebo back to the house — tall spruces, trodden paths and the mountains above the roofs.' },
        { name: 'The gazebo with the grills', desc: 'The same gazebo as in summer, only under snow: a solid timber roof, two large electric grills and open sides onto the garden.' },
      ],
      scenesSummer: [
        { name: 'Arriving at the villa', desc: 'The parking area behind the gate with room for the whole group, and the house at the end of the drive among tall trees.' },
        { name: 'Garden and pool', desc: 'Across the lawn to the house, the covered pool with its row of loungers and the gabion fire pit below the slope.' },
        { name: 'The covered pool', desc: 'The covered heated pool and its row of sun loungers, right by the house and ringed by your own lawn.' },
        { name: 'The wooden deck', desc: 'An oak deck above the gabion wall — a table for the whole group, looking out to the gazebo and the hills.' },
        { name: 'The gazebo with the grills', desc: 'Under a solid timber roof: the long table, two large electric grills and open sides onto the garden.' },
        { name: 'The playground', desc: 'A climbing frame, a slide, swings and rope elements in sight of the house — the children have their own corner inside the grounds.' },
        { name: 'The fire pit after dark', desc: 'Once the sun is down the gabions and steps light themselves — chairs around the fire pit, the glowing pool behind.' },
      ],
      groupsLabel: 'Scene groups', groupAll: 'All',
      stripLabel: '360° tour scenes', stripPrev: 'Previous thumbnails', stripNext: 'Next thumbnails',
      groups: { ground: 'Ground floor', floor1: 'First floor', floor2: 'Attic', basement: 'Basement', extSummer: 'Outside — summer', extWinter: 'Outside — winter' },
      backPhotos: 'Back to {room} photos', backPlan: 'Back to the floor plan', backClose: 'Dismiss',
    },
    gallery: { eyebrow: 'Gallery', title: 'The house, grounds, surroundings', note: 'All photos ({n}) · click to enlarge' },
    vylety: {
      eyebrow: 'Trip planner', title: 'The mountains start at the door', note: 'We pick by season · {n} verified places within an hour of the house.', drop: 'A trip photo goes here', cta: 'Open the trip planner', ctaSub: 'No sign-up. Map, filters and a tip for a specific day.',
      items: [
        { tag: 'Year-round', name: 'Sněžka', desc: 'The highest peak in Czechia — hike the ridges, or take the cable car from Pec pod Sněžkou.' },
        { tag: 'Hiking', name: 'Ridge trails & waterfalls', desc: 'Marked routes from easy loops to full-day traverses. The Mumlava waterfall works with kids too.' },
        { tag: 'Easy going', name: 'Černá hora peat bog', desc: 'Boardwalks across a mountain peat bog on Černá hora. Up by cabin lift, then a level walk.' },
        { tag: 'With kids', name: 'The Treetop Walk', desc: 'A walkway above Janské Lázně — in the ring of places you can reach without the car.' },
      ],
    },
    book: {
      summary: 'Your stay', pick: 'Pick your dates in the calendar',
      total: 'Total', deposit: '30% deposit',
      cleaning: 'Cleaning fee', cityTax: 'City tax',
      depositReq: '%P%% deposit after confirmation',
      minStay: '%S% we accept stays from %N% nights. Please pick a longer range.',
      guestMax: 'Up to %N% guests (adults + children combined).',
      pay: 'Send stay request', stripeNote: 'This request is non-binding — you pay nothing now. We’ll confirm the dates personally and then send a payment link for the deposit.',
      consent: 'By sending this request you acknowledge our <a href="/en/podminky/" target="_blank" rel="noopener">booking terms and the processing of your personal data</a>.',
      free: 'Available', booked: 'Booked', chosen: 'Your stay', checkoutOnly: 'checkout only', demo: 'Sample availability — will connect to the booking system',
      availFail: 'Availability could not be loaded.',
      priceHeading: 'Price list', pricePerNight: '/ night', priceMin: 'min.',
      weekendRate: 'Weekend rate',
      priceSummerFull: 'Summer %Y% is almost fully booked — only a few dates are left.',
      priceMinN: 'min. %N%', priceHolidayMin: '%N% on public holidays',
      priceLevels: {
        mimo: { name: 'Off-season', range: 'all other dates' },
        zimni: { name: 'Winter and holidays', range: 'January to mid-March, Easter, the days around 1 May, late October to early November' },
        letni: { name: 'Summer', range: 'late June to early September' },
        spicka: { name: 'Winter peak weeks', range: 'selected weeks in February and early January' },
        vanoce: { name: 'Christmas', range: 'the week with Christmas Eve' },
        silvestr: { name: 'New Year', range: 'the week with New Year’s Eve' },
      },
      priceCityTax: 'City tax %A% per adult per night (children exempt)',
      pricePet: 'Dog / pet %P% per stay',
      priceBond: 'Refundable deposit %B% — the cleaning fee is deducted from it',
      petFee: 'Dog / pet',
      priceCleaning: 'Cleaning (one-off)', priceDeposit: '%P%% deposit, only after we confirm your dates', priceFxNote: 'approximate, paid in CZK',
      sending: 'Sending…', prevMonths: 'Previous months', nextMonths: 'Next months',
      okTitle: 'Request received',
      okBody: 'We’ll get back to you within 24 hours. You pay nothing yet — we confirm the dates personally by email.',
      okAgain: 'Send another request',
      errRequired: 'Please enter your email and pick a valid date range.',
      errEmail: 'Please check your email address.',
      errRate: 'We received too many requests. Please try again later or email us.',
      errGeneric: 'Sending failed. Please try again, or email us at rezervace@villarudolf.com.',
    },
    video: { eyebrow: 'Video', title: 'See the villa on video', note: 'The video plays on its own, without sound. Subtitles are part of the picture; switch the sound on with the button and use the timeline to skip around.', summer: 'House, garden, pool & arrival', winter: 'House tour, sauna & ski bus', start: 'Play video', soundOn: 'Sound on', soundOff: 'Mute', onYoutube: 'Watch on YouTube' },
    share: { eyebrow: 'Life at the villa', title: 'See what it’s really like', body: 'Take a look at everyday life at the villa on our Instagram — the change of seasons, evenings by the fire and moments from our guests. And if you’ve stayed with us, tag @villarudolfretreat and #villarudolf so others can see your photos too.', ig: 'Follow on Instagram' },
    cta: {
      eyebrow: 'Booking', title: 'Book the whole house for your group',
      body: 'Pick arrival and departure in the calendar, see the price breakdown and send us a non-binding stay request. We’ll confirm your dates personally.',
      lblAdults: 'Adults', lblChildren: 'Children', lblPets: 'Pets',
      lblName: 'Name', phName: 'Your name',
      lblEmail: 'Email', phEmail: 'you@email.com',
      lblPhone: 'Phone / WhatsApp', phPhone: '+420… (optional)',
      lblMessage: 'Message to the host', phMessage: 'Anything we should know — number of children, arrival time, requests… (optional)',
    },
    mail: { subject: 'Villa Rudolf — stay request', dates: 'Dates', nights: 'Nights', breakdown: 'Price breakdown', cleaning: 'Cleaning fee', cityTax: 'City tax', guests: 'Guests', adults: 'Adults', children: 'Children', pets: 'Pets', total: 'Total', deposit: '30% deposit (after confirmation)', from: 'Contact email', phone: 'Phone / WhatsApp', greeting: 'Hello, I’d like to request a stay at Villa Rudolf for these dates:' },
    footer: { tagline: 'A private mountain estate for large groups in the heart of Krkonoše.', langLabel: 'Language', contact: 'Contact', rights: '© 2026 Villa Rudolf', social: 'Follow us', host: 'Pavel — your host', region: 'Krkonoše, Czechia', formerly: 'Formerly Rudolfův dvůr.', terms: 'Booking terms & privacy', guide: 'Trip planner', faq: 'FAQ', proKoho: 'Who it’s for' },
    /* Lišta „tahle stránka je i v …" (langSuggest) — text v jazyce, KTERÝ se nabízí. */
    langbar: { text: 'This page is also available in English.', go: 'English' },
    prebook: {
      title: 'What to know before you book', link: 'All the practical info →',
      facts: [
        { k: 'Capacity', v: '{minHostu}–{maxHostu} guests across {loznice} bedrooms' },
        { k: 'Price', v: 'The whole house from {cenaOd} a night' },
        { k: 'Privacy', v: 'The whole house and grounds, just your group' },
        { k: 'Check-in / out', v: 'Check-in from 15:00 · check-out by 10:00' },
        { k: 'Pets', v: 'Dogs welcome — {petFee} per stay, per animal' },
        { k: 'Parking', v: 'Free, right on the property behind the gate' },
        { k: 'Skiing', v: 'Slopes right here in Svoboda · free ski bus 200 m from the gate' },
        { k: 'Internet', v: 'Fast Wi-Fi in the house and across the grounds' },
      ],
    },
  },

  de: {
    photoSoon: 'Foto folgt',
    meta: {
      title: 'Villa Rudolf – ganzes Haus für {minHostu}–{maxHostu} Gäste, {loznice} Schlafzimmer | Riesengebirge',
      desc: 'Ganzes Haus und Grundstück nur für eure Gruppe von {minHostu}–{maxHostu} in Svoboda nad Úpou. {loznice} Schlafzimmer, {koupelny} Bäder, {pozemek} m², Sauna, Skiraum. Ski und Pool saisonal.',
      locale: 'de_DE',
    },
    nav: { dum: 'Das Haus', loznice: 'Innenräume', lyzovani: 'Skifahren', vybaveni: 'Ausstattung', galerie: 'Galerie', ohniste: 'Feuerstelle', lokalita: 'Lage', vylety: 'Ausflüge', info: 'Gäste-Infos', cta: 'Termin buchen' },
    aria: { sections: 'Abschnitte', season: 'Saison', menu: 'Menü', close: 'Schließen', interior: 'Innenräume — Fotos durchblättern, zum Vergrößern tippen', prev: 'Zurück', next: 'Weiter', prevMonths: 'Vorherige Monate', nextMonths: 'Nächste Monate', gallery: 'Galerie' },
    hero: {
      eyebrow: 'Das ganze Haus, nur für eure Gruppe · Riesengebirge',
      eyebrowWinter: 'Skifahren gleich um die Ecke · Riesengebirge',
      h1: 'Eine private Villa im Riesengebirge für {minHostu}–{maxHostu} Gäste',
      sub: 'Der ganze Ort — Haus und weitläufiges Grundstück — gehört <em>nur euch</em>.',
      subWinter: 'Skifahren gleich um die Ecke — <em>Skibus am Haus</em>, Černá hora 4 km.',
      ctaSec: 'Haus ansehen', badge: 'Freie Termine 2026', video: 'Video abspielen',
      summer: 'Sommer', winter: 'Winter',
      nightLine: 'Es ist dunkel geworden. Feuerstelle, Gabionenwand und Pool leuchten von selbst — der Abend fängt gerade erst an.',
    },
    facts: {
      loznice:        { k: '{loznice}', v: 'Schlafzimmer' },
      koupelny:       { k: '{koupelny}', v: 'Bäder & WCs' },
      luzka:          { k: '{luzka}', v: 'Betten — {luzkaDetail} Zusatz' },
      plocha:         { k: '{plocha} m²', v: 'Wohnfläche' },
      wellnessSummer: { k: 'Pool + Sauna', v: 'überdachter beheizter Pool und private Sauna' },
      wellnessWinter: { k: 'Sauna + Skiraum', v: 'private Sauna, Skiraum direkt im Haus' },
      parking:        { k: 'Eigener Parkplatz', v: 'auf dem Grundstück direkt am Eingang, hinter dem eigenen Tor' },
    },
    ratings: { eyebrow: 'Gästebewertungen', reviewsWord: 'Bewertungen', verified: 'geprüft' },
    direct: {
      badge: '<b>Direkt buchen = bester Preis.</b> 5 % günstiger als über die Plattformen. Persönlicher Service und faire Stornobedingungen.',
      book: '<b>Direkt buchen = bester Preis.</b> 5 % günstiger als über die Plattformen. Persönlicher Service und faire Stornobedingungen.',
      sidebar: 'Direkt buchen — 5 % günstiger als über die Plattformen.',
    },
    statement: {
      eyebrow: 'Das ganze Anwesen nur für euch',
      title: 'Hinter dem Tor seid ihr unter euch.',
      lead: 'Ihr bucht keine Zimmer in einem Haus, in dem noch jemand anderes wohnt. Ihr nehmt das ganze Grundstück — das Haus, den eingezäunten Park, Sauna, Pavillon und Feuerstelle. <span class="vr-sm-hide">Keine Rezeption, keine Fremden beim Frühstück, kein Warten, bis die Sauna frei wird.</span>',
      stats: [
        { num: '{pozemek} m²', label: 'eingezäunter Park nur für eure Gruppe' },
        { num: '1 Tisch', label: 'groß genug für die ganze Runde auf einmal' },
        { num: '1 Gruppe', label: 'auf dem Anwesen ist immer nur eine, nie zwei gleichzeitig' },
        { num: '0', label: 'Räume, die ihr mit Fremden teilt' },
      ],
    },
    band: { eyebrow: 'Ein Abend hier' },
    /* ===================== VYBAVENÍ — JEDEN SEZNAM, DVĚ ŘAZENÍ =====================
       Oddělený blok „A k tomu celoročně" je zrušen; položky mají jediné znění
       a pořadí jim dává CSS `order` podle sezóny (viz .vr-amen v site.css):
         zima: lyžárna → sauna → kuchyně → ohniště → altán → kulečník → apartmá
         léto: bazén → altán → hřiště → sauna → kuchyně → ohniště → kulečník → apartmá
       Texty jsou CELOROČNÍ (vrstva A): žádné sezónní slovo. Sezónnost je
       vlastností DAT (data-season-only v HTML), ne věty v textu — právě proto
       už nemůže vzniknout další „bazén v mrazu". */
    amenities: {
      eyebrow: 'Ausstattung', title: 'Komfort, der die Gruppe zusammenhält', drop: 'Foto hierher ziehen',
      items: {
        pool:     { tag: 'Wellness', name: 'Überdachter beheizter Pool', desc: 'Ein beheizter Pool unter dem Dach — in der Sommersaison bei jedem Wetter nutzbar, auch wenn es draußen regnet. Aus dem Wasser direkt in die Sauna.' },
        skiroom:  { tag: 'Skifahren', name: 'Skiraum', desc: 'Ein eigener Raum nur für Ski und Schuhe: Ständer für Ski und Snowboards, Schuhhalter und ein abwaschbarer Boden. Nasse Ausrüstung bleibt unten und muss nicht in die Zimmer — im Winter ist das die häufigste Frage, die wir bekommen.' },
        sauna:    { tag: 'Wellness', name: 'Private finnische Sauna', desc: 'Eine finnische Sauna nur für eure Gruppe, mit Vorraum und Dusche. Kein Teilen, keine Zeitfenster.' },
        kitchen:  { tag: 'Gemeinsam', name: 'Küche und ein Tisch für alle', desc: 'Eine voll ausgestattete Küche und ein großer Holztisch, an dem die ganze Gruppe auf einmal sitzt.' },
        firepit:  { tag: 'Draußen', name: 'Feuerstelle mit Gabionenwand', desc: 'Die neu fertiggestellte offene Feuerstelle fasst die ganze Gruppe. Nach Einbruch der Dunkelheit leuchtet sie von selbst — Wärme unter freiem Himmel.' },
        altan:    { tag: 'Draußen', name: 'Großer Pavillon mit zwei Grills', desc: 'Überdachte Sitzplätze mit zwei großen Elektrogrills und einem Tisch, an dem die ganze Gruppe auf einmal Platz hat. Das Dach hält, ob es regnet oder schneit.' },
        hriste:   { tag: 'Für Familien', name: 'Spielplatz', desc: 'Klettergerüst, Rutsche, Schaukeln und Seilelemente, dazu Trampolin und Tischtennis. Die Kinder haben ihre Ecke in Sichtweite des Pavillons.' },
        billiard: { tag: 'Drinnen', name: 'Billard', desc: 'Ein Billardtisch im Apartment Suite — für einen faulen Nachmittag oder ein Turnier nach dem Abendessen.' },
        lounge:   { tag: 'Drinnen', name: 'Wohnbereich des Apartments', desc: 'Eine lange Sitzgruppe unter den Balken und ein großer Tisch — das Apartment Suite hat seinen eigenen Aufenthaltsraum.' },
      },
    },
    bedrooms: {
      eyebrow: 'Innenräume',
      title: 'Das Haus von innen',
      note: '{loznice} Schlafzimmer, {koupelny} Bäder, große Küche, Sauna und Wellness — das ganze Haus in Fotos.',
      noBunk: 'Keine Etagenbetten — ruhigerer Schlaf, auch ideal für Eltern mit kleinen Kindern.',
      rooms: [
        { name: 'Apartment Suite', cap: 'bis zu 10 Gäste', beds: '3 Schlafzimmer mit Doppelbetten, 2 Einzelbetten und 1 Bett mit ausziehbarem Zweitbett · eigene Küche und Billardtisch · Bad' },
        { name: 'Zimmer 1', cap: '2 Gäste', beds: 'Doppelbett · Bad' },
        { name: 'Zimmer 2', cap: 'bis zu 4 Gäste', beds: 'Doppelbett und 2 Einzelbetten (eines ein vollwertiges Zustellbett) · Bad' },
        { name: 'Zimmer 3', cap: 'bis zu 4 Gäste', beds: 'Doppelbett und 2 Einzelbetten (eines ein vollwertiges Zustellbett) · Bad' },
        { name: 'Zimmer 4', cap: '2 Gäste', beds: 'Doppelbett · Bad' },
      ],
    },
    interior: {
      hint: 'Mit Maus oder Finger ziehen · zum Vergrößern tippen',
      open360: 'In der 360°-Haustour öffnen',
      showOnPlan: 'Im Grundriss zeigen',
      rosterTitle: 'Wo ihr schlaft',
      rosterNote: '{luzka} Betten — {luzkaDetail} Zustellbetten. Die Aufteilung, nach der ihr die Gruppe verteilt.',
      items: { kitchen: 'Küche & Essbereich', suite: 'Apartment Suite', room1: 'Zimmer 1', room2: 'Zimmer 2', room3: 'Zimmer 3', room4: 'Zimmer 4', sauna: 'Finnische Sauna', wellness: 'Wellness & Dusche', bath: 'Dusche an der Sauna', bath2: 'Bad – Zimmer 2', bath3: 'Bad – Zimmer 3', bath4: 'Bad – Zimmer 4' },
    },
    plan: {
      eyebrow: 'Grundriss',
      title: 'Wo im Haus was liegt',
      note: 'Tippt auf einen Raum — wir zeigen euch die Fotos. Oben wechselt ihr die Etage.',
      hint: 'Auf einen beschrifteten Raum tippen für Fotos · Etage oben wechseln',
      levelsLabel: 'Etagen',
      floors: { basement: 'Untergeschoss', ground: 'Erdgeschoss', floor1: '1. Etage', attic: 'Dachgeschoss' },
      r: {
        hall: 'Eingangshalle', corridor: 'Flur', stairs: 'Treppe', storage: 'Abstellraum',
        kitchen: 'Küche mit Essbereich', bath: 'Bad', wc: 'WC',
        room1: 'Zimmer 1', room2: 'Zimmer 2', room3: 'Zimmer 3', room4: 'Zimmer 4',
        sauna: 'Sauna & Wellness', ski: 'Skiraum', boiler: 'Technikraum',
        aptLiving: 'Apartment — Wohnbereich', aptKitchen: 'Apartment-Küche',
        aptHall: 'Apartment-Flur', aptBath: 'Apartment-Bad', aptWc: 'Apartment-WC',
        aptBedA: 'Apartment — Schlafzimmer A', aptBedB: 'Apartment — Schlafzimmer B', aptBedC: 'Apartment — Schlafzimmer C',
      },
      open: 'Fotos öffnen',
      orient: 'Orientierungsplan',
    },
    ohniste: {
      eyebrow: 'Neues Herzstück', caption: 'Detail der Feuerstelle und Gabionenwand',
      title: 'Eine Feuerstelle mit Gabionenwand, die abends zum Leben erwacht',
      body: 'Die neu fertiggestellte offene Feuerstelle fasst die ganze Gruppe. Eine massive Gabionenwand bildet mit ihr eine Einheit und wird nach Einbruch der Dunkelheit automatisch beleuchtet — die Lichter gehen von selbst an und aus. Das Zentrum der Abende unter freiem Himmel.',
    },
    skupina: {
      eyebrow: 'Eure Gruppe, egal wie groß',
      big: 'Sechs Freunde auf Motorrädern oder ein Treffen mit zweiundzwanzig. Der Ort fasst immer die ganze Runde.',
      desc: 'Es geht nicht um die Zahl. Bis zu {maxHostu} schlafen hier bequem, aber eine Familie, ein Freundeskreis oder eine kleinere Gruppe passen genauso gut — das ganze Haus und Grundstück gehören immer nur euch.',
    },
    /* ===================== JEN ZIMA — „Lyžování odsud" (#lyzovani) =====================
       Zdroj: strukturální rešerše okolních areálů, ověřeno 7/2026.
       DO TÉTO VĚTVE NIKDY NEPIŠ: ceny skipasů, jízdní řády, provozní a otevírací
       doby, počty aktuálně otevřených vleků, „skibus zdarma" jako tvrdé tvrzení,
       „zelené sjezdovky" (všechny tři ve Svobodě jsou MODRÉ), konkrétní dny
       a časy večerního lyžování ani počet areálů na skipas jako tvrdé číslo —
       provozovatel si v těchto údajích na vlastním webu protiřečí a zastaralý
       údaj je horší než žádný (host podle něj plánuje den).
       Čísla u vleků a sjezdovek jsou INSTALOVANÝ stav, ne garance provozu. */
    ski: {
      eyebrow: 'Skifahren · SkiResort Černá hora – Pec',
      title: 'Skifahren von hier aus',
      note: 'Wir veröffentlichen nur, was sich zwischen den Saisons nicht ändert. Preise, Fahrpläne und Öffnungszeiten hat der Betreiber.',
      local: {
        tag: '1,9 km vom Haus',
        name: 'Ein Skigebiet direkt in Svoboda nad Úpou',
        desc: 'Die nächsten Pisten liegen nicht „irgendwo in den Bergen" — sie liegen im selben Städtchen wie das Haus. Mit dem Auto fünf Minuten, zu Fuß unter einer halben Stunde. Es ist das kleinste Gebiet des Resorts, und genau deshalb passt es für Kinder und Anfänger, während der Rest der Gruppe an die großen Hänge fährt.',
        specs: [
          'blaue (leichte) Pisten, je rund 350 m',
          'Schlepplifte — eine Seilbahn gibt es hier nicht',
          'mit dem Auto vom Haus — 1,9 km über die Straße',
        ],
        school: 'Im Gebiet gibt es eine Skischule, einen Verleih und ein Förderband für Kinder.',
        snow: 'Ehrlich gesagt: Es ist das am tiefsten gelegene Gebiet des Resorts (etwa 530–600 m), sein Betrieb hängt also ganz an Schnee und Beschneiung und die Saison ist kürzer als weiter oben. Bevor ihr den ganzen Aufenthalt darauf baut, prüft bitte, ob es läuft.',
      },
      resorts: {
        title: 'Ein Skipass, mehrere Skigebiete',
        lead: 'Das Haus liegt im Gebiet des SkiResorts ČERNÁ HORA – PEC, wo laut Betreiber ein Skipass in mehreren Skigebieten gilt. Fahrzeiten mit dem Auto ab Svoboda nad Úpou:',
      },
      rows: {
        cernaHora: 'das größte Gebiet des Resorts',
        velkaUpa: 'Kinderpark an der Talstation',
        cernyDul: 'Gebirgsübergang über einen Sattel — kurvige Straße, plant Reserve ein',
        pec: 'das zweitgrößte Gebiet, Pisten aller Schwierigkeiten',
        malaUpa: 'anderer Betreiber — bitte die Gültigkeit des Skipasses prüfen',
      },
      notes: {
        connect: { t: 'Die Gebiete sind nicht per Piste verbunden',
          b: 'Erwartet kein zusammenhängendes Skigebiet. Die einzige Skiverbindung ist die SkiTour von der Černá hora nach Pec — sie funktioniert nur in eine Richtung, und auf zwei von vier Abschnitten zieht euch eine Pistenraupe; zurück geht es mit dem Skibus. Zwischen den übrigen Gebieten fährt man mit dem Auto oder dem Skibus, verbunden sind sie durch den gemeinsamen Skipass.' },
        skibus: { t: 'Skifahren geht auch ohne Auto',
          b: 'Der Hauptlinien-Skibus des SkiResorts hält direkt in Svoboda nad Úpou — unter anderem Maršov II, Maršov I, Sokolovna, Busbahnhof und Hotel PROM. Linienumfang und Beförderungsbedingungen ändern sich von Saison zu Saison, bitte beim Betreiber prüfen.' },
        evening: { t: 'Nachtskilauf',
          b: 'In der Saison wird er auf beleuchteten Pisten angeboten; die längste davon ist die Protěž an der Černá hora — laut Betreiber 1,6 km. Konkrete Tage und Zeiten ändern sich, den aktuellen Plan hat der Betreiber.' },
      },
      plan: {
        title: 'Wenn nicht Ski gefahren wird',
        lead: 'In einer größeren Gruppe fährt immer jemand nicht Ski — und von sieben Nächten sind realistisch vier bis fünf Skitage. Das hier ist der Rest des Programms.',
        tiles: [
          { n: 'Aquacentrum Janské Lázně', m: 'Hallenbad, zu Fuß erreichbar' },
          { n: 'Loipen', m: 'Einstiege an der Černá hora, ≈ 4 km mit dem Auto' },
          { n: 'Glashütte Harrachov', m: 'Führung im Warmen, ≈ 50 Min. mit dem Auto' },
          { n: 'Festung Stachelberg', m: 'unterirdische Befestigung bei Trutnov' },
          { n: 'Aquapark Karpacz (PL)', m: 'großes Hallenbad-Erlebnisbad, ≈ 45 Min. mit dem Auto' },
        ],
      },
      cta: 'Winterziele im Planer',
      ctaSub: 'Karte, Filter und ein Tipp für einen konkreten Tag — ohne Anmeldung.',
    },
    lokalita: {
      eyebrow: 'Lage · Svoboda nad Úpou',
      title: 'In den Bergen, nicht am Ende der Welt.',
      lead: 'Wir stehen in Svoboda nad Úpou, 150 Meter vom Zentrum — Laden, Restaurant, Bahn und Bus schafft ihr zu Fuß. Und die Schneekoppe ist zwanzig Autominuten entfernt.',
      leadWinter: 'Der Skibus zum SkiResort Černá hora–Pec hält 200 Meter vom Tor — zu den Liften kommt ihr ohne Auto und ohne Parkplatzsuche. Das Auto kann dann die ganze Woche auf dem Grundstück stehen bleiben. Aktuellen Tarif und Fahrplan veröffentlicht der Betreiber.',
      /* Letní sada — viz komentář u české větve (doorstepSummer). */
      doorstepSummer: [
        { num: '150 m', label: 'ins Zentrum von Svoboda — Laden, Restaurant und Bahnhof zu Fuß' },
        { num: '20 min', label: 'mit dem Auto zur Schneekoppe — hinauf per Seilbahn oder zu Fuß' },
        { num: '4 km', label: 'Janské Lázně — Baumwipfelpfad und Gondel auf die Černá hora' },
        { num: '11 km', label: 'Trutnov — Freibad, Kletterwand und die großen Geschäfte' },
      ],
      /* Zimní sada — skibus a sjezdovky jsou tu to hlavní. */
      doorstep: [
        { num: '150 m', label: 'ins Zentrum von Svoboda — etwa zwei Minuten zu Fuß' },
        { num: '200 m', label: 'zur Skibus-Haltestelle — keine drei Minuten zu Fuß' },
        { num: '2 h', label: 'rund aus Prag und aus Breslau, drei aus Dresden' },
        { num: '4 km', label: 'zu den Pisten der Černá hora — der Skibus hält am Haus' },
      ],
      mapTitle: ['{n} erprobter Ausflug in drei Ringen', '{n} erprobte Ausflüge in drei Ringen'],
      mapNote: 'Die Entfernungen auf der Karte stimmen, das Gelände ist gezeichnet. Der Ring um die Villa hat drei Kilometer Radius Luftlinie.',
      legend: '◆ Villa Rudolf · ○ zu Fuß erreichbar · ┄ Grenze zu Polen · Zeiten und Entfernungen gelten auf der Straße',
      mapAlt: 'Gezeichnete Karte der Umgebung: Villa Rudolf in Svoboda nad Úpou, Schneekoppe, Janské Lázně, Pec pod Sněžkou, Trutnov und die Grenze zu Polen.',
      rings: [
        { name: 'Zu Fuß vom Tor', count: ['{n} Ziel', '{n} Ziele'],
          body: 'Janské Lázně und der Baumwipfelpfad, das Hallenbad Aquacentrum, Lamatrekking auf einer Familienfarm, der Farmapark Muchomůrka, die Märchenausstellung Do Krakonošova, Adventure-Minigolf und ein Schießstand. Für keines davon braucht ihr das Auto.',
          link: 'Im Planer ansehen →' },
        { name: 'Bis 30 Autominuten', count: ['{n} Ziel', '{n} Ziele'],
          body: 'Die Schneekoppe per Seilbahn oder zu Fuß, die Černá hora per Gondel, der Obří důl auch mit Kinderwagen, die Sommerrodelbahn in Pec, Aussichtstürme, der Buchenurwald Rýchory, Freibad und Kletterwand in Trutnov.',
          link: 'Im Planer ansehen →' },
        { name: 'Für einen ganzen Tag', count: ['{n} Ziel', '{n} Ziele'],
          body: 'Die Adersbacher Felsenstadt, der Safari-Park Dvůr Králové, die Glashütte Harrachov mit den Mumlava-Wasserfällen und der Aquapark Tropikana im polnischen Karpacz — dorthin die Ausweise mitnehmen, auch für die Kinder.',
          link: 'Im Planer ansehen →' },
      ],
      arrive: [
        { id: 'praha', k: 'Prag', v: 'rund 2 Stunden mit dem Auto' },
        { id: 'wroclaw', k: 'Breslau (PL)', v: 'rund 2 Stunden mit dem Auto' },
        { id: 'dresden', k: 'Dresden', v: 'rund 3 Stunden mit dem Auto' },
        { id: 'train', k: 'Mit der Bahn', v: 'Bahnhof Svoboda nad Úpou, zu Fuß zum Haus' },
        { id: 'bus', k: 'Mit dem Bus', v: 'Haltestelle im Ort, zu Fuß zum Haus' },
        { id: 'skibus', k: 'Skibus', v: 'Haltestelle 200 m vom Tor; Tarif beim Betreiber prüfen' },
        { id: 'parking', k: 'Parken', v: 'direkt auf dem Grundstück, hinter dem Tor' },
      ],
      arriveTransitWinter: { id: 'transit', k: 'Bahn & Bus', v: 'Bahnhof und Haltestelle im Ort, zu Fuß zum Haus' },
      arriveCarSummer: { id: 'car', k: 'Mit dem Auto', v: 'rund 2 Stunden aus Prag und Breslau, 3 aus Dresden' },
      mapLabels: {
        villa: 'Villa Rudolf', villaSub: 'Svoboda nad Úpou',
        snezka: 'Schneekoppe', snezkaMeta: '1603 m',
        pec: 'Pec pod Sněžkou', pecMeta: '13 km',
        cernaHora: 'Černá hora', cernaHoraMeta: 'Pisten 4 km',
        janskeLazne: 'Janské Lázně', janskeLazneMeta: '4 km',
        trutnov: 'Trutnov', trutnovMeta: '11 km',
        hmarsov: 'Horní Maršov', obriDul: 'Obří důl', rychory: 'Rýchory', mladeBuky: 'Mladé Buky',
        upa: 'Úpa', polsko: 'POLEN', ring: 'ZU FUSS VOM TOR',
        praha: 'Prag ≈ 2 h', vratislav: 'Breslau ≈ 2 h', drazdany: 'Dresden ≈ 3 h',
        adrspach: 'Adersbacher Felsen 45 Min.', safari: 'Safari Dvůr Králové 30 Min.',
        scale: '0 — 2 km', north: 'N',
      },
    },
    tour: {
      eyebrow: 'Drinnen & draußen',
      title: 'Schaut euch drinnen und draußen um — in vollem 360°',
      hint: 'Mit Maus oder Finger greifen und ziehen. Räume unten wechseln; die Szenen wechseln auch von selbst.',
      drag: 'Greifen & umsehen',
      scenes: [
        { name: 'Verschneiter Hof', desc: 'Der Hof nach starkem Schneefall — eine freigefahrene Spur zwischen verschneiten Fichten, Eiszapfen am Dach und Platz für die Autos der ganzen Gruppe.' },
        { name: 'Eingangshalle', desc: 'Die Eingangshalle mit grauem Wandputz, hohem Schuhregal und Spiegel — von hier geht es in den Essbereich und zu den Zimmern im Erdgeschoss.' },
        { name: 'Eingang und Treppe', desc: 'Blick von der Haustür: ein paar Stufen hinauf zur Halle mit dem Schuhregal und die Treppe ins Obergeschoss.' },
        { name: 'Hauptküche mit Essbereich', desc: 'Die gemeinsame Küche mit langem Holztisch für die ganze Gruppe, einem Flugzeugbild über die ganze Wand, Küchenzeile und großen Fenstern zum Garten — das gesellige Herz des Hauses.' },
        { name: 'Zimmer 1 (2 Betten)', desc: 'Doppelbett mit beleuchtetem Kopfteil, gesprenkelte Tapete mit vier Bildern, Schreibtisch und ein Erker mit drei Fenstern zum Garten. Eigenes Bad.' },
        { name: 'Zimmer 1 — Bad', desc: 'Das Bad von Zimmer 1 — Duschkabine, Waschbecken mit Spiegelschrank und WC.' },
        { name: 'Zimmer 2 (3+1 Betten)', desc: 'Doppelbett und Einzelbett mit einem sechsteiligen Bild darüber, graue Webtapete hinter dem beleuchteten Kopfteil, Schreibtisch und zwei Fenster. Eigenes Bad nebenan.' },
        { name: 'Zimmer 2 — Bad', desc: 'Das Bad von Zimmer 2 — Viertelkreis-Duschkabine, Waschbecken auf Holzunterschrank mit Spiegel, WC und beheizter Handtuchhalter.' },
        { name: 'Zimmer 3 (3+1 Betten)', desc: 'Doppelbett und Einzelbett, sechs Bilder und goldene Blättertapete hinter dem beleuchteten Kopfteil. Eigenes Bad direkt vom Zimmer.' },
        { name: 'Zimmer 3 — Bilder über dem Bett', desc: 'Dasselbe Zimmer 3 aus der Nähe: sechs Bilder über dem Einzelbett, ein Tischchen mit Orchidee und das Fenster zum Garten.' },
        { name: 'Zimmer 3 — Bad', desc: 'Das Bad von Zimmer 3 — Duschkabine, Waschbecken und ein Fenster zum Garten.' },
        { name: 'Flur im 1. Obergeschoss', desc: 'Der Treppenabsatz mit grauem Wandputz, Einbauschränken und drei Fenstern — von hier führen Türen ins Zimmer und ins Apartment.' },
        { name: 'Zimmer 4 (2 Betten)', desc: 'Doppelbett in einer gewölbten Nische zwischen Holzsäulen, Bilder, Schreibtisch und ein Fenster mit Holzfensterbank. Eigenes Bad.' },
        { name: 'Zimmer 4 — Schreibtisch und Bilder', desc: 'Dasselbe Zimmer 4 vom Schreibtisch aus: die großen Bilder aus der Nähe, das Bett in der Nische und das Fenster mit Vorhängen.' },
        { name: 'Zimmer 4 — Bad', desc: 'Das Bad von Zimmer 4 — Duschkabine, Waschbecken, WC und Waschmaschine.' },
        { name: 'Apartment — Wohnbereich', desc: 'Der eigene Wohnbereich der Suite: ein großer Tisch, eine lange Sitzgruppe unter den Balken, TV und die Treppe zu den Dachzimmern.' },
        { name: 'Apartment — Billard', desc: 'Der Wohnbereich der Suite mit dem Billardtisch, dahinter die lange Sitzgruppe und die Treppe ins Dachgeschoss.' },
        { name: 'Apartment — Küche', desc: 'Die eigene, voll ausgestattete Küche der Suite mit Backofen, Spülmaschine und komplettem Geschirr — das Apartment versorgt sich selbst und teilt die Hauptküche nicht.' },
        { name: 'Apartment — Schlafzimmer A', desc: 'Das erste der drei Schlafzimmer der Suite, im 1. Obergeschoss: Doppelbett, Bilder an den Wänden und geometrische Tapete hinter dem beleuchteten Kopfteil.' },
        { name: 'Apartment — Bad', desc: 'Das eigene Bad der Suite im 1. Obergeschoss — verglaste Dusche, Waschtisch mit Spiegelschrank und ein Fenster zum verschneiten Garten. Die Holzoptik passt zum übrigen Apartment.' },
        { name: 'Apartment — WC', desc: 'Das separate WC der Suite — Wand-WC mit Holzakzent, kleines Fenster und Heizkörper. Vom Bad getrennt, damit das Apartment nichts teilen muss.' },
        { name: 'Dachgeschoss — Treppenabsatz der Suite', desc: 'Der Treppenabsatz oben an der Suite-Treppe unter den Schrägen — Holzgeländer, Dachfenster mit Blick auf die verschneiten Berge und Türen zu den beiden Dachschlafzimmern.' },
        { name: 'Apartment — Schlafzimmer B', desc: 'Ein Dachschlafzimmer der Suite — Doppelbett und Einzelbett mit ausziehbarem Zweitbett unter der Schräge, Kommode und Nachttisch. Damit kommt die Suite auf 10 Betten.' },
        { name: 'Apartment — Schlafzimmer C', desc: 'Das größte Dachschlafzimmer der Suite: Doppelbett und zwei Einzelbetten unter der Schräge und ein Gaubenfenster.' },
        { name: 'Wellness an der Sauna', desc: 'Der Raum vor der Sauna — Bank zum Abkühlen, Dusche und die Tür in die finnische Sauna. Ganz allein für eure Gruppe.' },
        { name: 'In der Sauna', desc: 'Im Inneren der geheizten finnischen Sauna — helle Holzbänke und der Ofen.' },
        { name: 'Skiraum', desc: 'Ein eigener Skiraum im Untergeschoss — Ständer für Ski und Snowboards und Halterungen für Skischuhe. Die Ausrüstung bleibt unten statt in den Zimmern.' },
        { name: 'Garten im Winter', desc: 'Der verschneite Garten vom Pavillon zurück zum Haus — hohe Fichten, ausgetretene Pfade und die Berge über den Dächern.' },
        { name: 'Pavillon mit Grills', desc: 'Derselbe Pavillon wie im Sommer, nur unter Schnee: massives Holzdach, zwei große Elektrogrills und offene Seiten in den Garten.' },
      ],
      scenesSummer: [
        { name: 'Ankunft an der Villa', desc: 'Der Stellplatz hinter dem Tor, auf dem die ganze Gruppe parkt, und das Haus am Ende der Zufahrt zwischen hohen Bäumen.' },
        { name: 'Garten mit Pool', desc: 'Über den Rasen zum Haus, der überdachte Pool mit seiner Liegenreihe und die Feuerstelle aus Gabionen unter dem Hang.' },
        { name: 'Überdachter Pool', desc: 'Der überdachte beheizte Pool mit Liegenreihe direkt am Haus, ringsum euer eigener Rasen.' },
        { name: 'Holzterrasse', desc: 'Eine Eichenterrasse über der Gabionenwand — ein Tisch für die ganze Gruppe mit Blick auf Pavillon und Berge.' },
        { name: 'Pavillon mit Grills', desc: 'Unter massivem Holzdach: der lange Tisch, zwei große Elektrogrills und offene Seiten in den Garten.' },
        { name: 'Spielplatz', desc: 'Klettergerüst, Rutsche, Schaukeln und Seilelemente in Sichtweite des Hauses — die Kinder haben ihre eigene Ecke auf dem Grundstück.' },
        { name: 'Feuerstelle am Abend', desc: 'Nach Sonnenuntergang leuchten Gabionen und Stufen von selbst — Sessel um die Feuerstelle, dahinter der beleuchtete Pool.' },
      ],
      groupsLabel: 'Szenengruppen', groupAll: 'Alle',
      stripLabel: 'Szenen der 360°-Tour', stripPrev: 'Vorherige Vorschaubilder', stripNext: 'Nächste Vorschaubilder',
      groups: { ground: 'Erdgeschoss', floor1: '1. Obergeschoss', floor2: 'Dachgeschoss', basement: 'Untergeschoss', extSummer: 'Außen — Sommer', extWinter: 'Außen — Winter' },
      backPhotos: 'Zurück zu den Fotos ({room})', backPlan: 'Zurück zum Grundriss', backClose: 'Schließen',
    },
    gallery: { eyebrow: 'Galerie', title: 'Haus, Grundstück, Umgebung', note: 'Alle Fotos ({n}) · zum Vergrößern klicken' },
    vylety: {
      eyebrow: 'Ausflugsplaner', title: 'Die Berge beginnen vor der Tür', note: 'Wir wählen nach Saison · {n} geprüfte Ziele bis zu einer Stunde vom Haus.', drop: 'Hier kommt ein Ausflugsfoto', cta: 'Ausflugsplaner öffnen', ctaSub: 'Ohne Registrierung. Karte, Filter und ein Tipp für einen konkreten Tag.',
      items: [
        { tag: 'Ganzjährig', name: 'Schneekoppe', desc: 'Der höchste Gipfel Tschechiens — zu Fuß über die Kämme oder mit der Seilbahn ab Pec pod Sněžkou.' },
        { tag: 'Wandern', name: 'Kammwege & Wasserfälle', desc: 'Markierte Routen von leichten Runden bis zu Tagestouren. Der Mumlava-Wasserfall klappt auch mit Kindern.' },
        { tag: 'Gemütlich', name: 'Hochmoor auf der Černá hora', desc: 'Bohlenwege über ein Bergmoor auf der Černá hora. Hinauf mit der Gondel, dann ein ebener Spaziergang.' },
        { tag: 'Mit Kindern', name: 'Baumwipfelpfad', desc: 'Der Wipfelpfad über Janské Lázně — im Ring der Ziele, für die ihr kein Auto braucht.' },
      ],
    },
    book: {
      summary: 'Euer Aufenthalt', pick: 'Wählt den Termin im Kalender',
      total: 'Gesamt', deposit: '30 % Anzahlung',
      cleaning: 'Endreinigung', cityTax: 'Kurtaxe',
      depositReq: '%P% % Anzahlung nach Bestätigung',
      minStay: '%S% nehmen wir Aufenthalte ab %N% Nächten an. Bitte wählt einen längeren Zeitraum.',
      guestMax: 'Bis zu %N% Gäste (Erwachsene + Kinder zusammen).',
      pay: 'Aufenthaltsanfrage senden', stripeNote: 'Die Anfrage ist unverbindlich — ihr zahlt jetzt nichts. Wir bestätigen den Termin persönlich und senden danach einen Zahlungslink für die Anzahlung.',
      consent: 'Mit dem Absenden der Anfrage akzeptiert ihr die <a href="/de/podminky/" target="_blank" rel="noopener">Buchungsbedingungen und die Verarbeitung eurer personenbezogenen Daten</a>.',
      free: 'Frei', booked: 'Belegt', chosen: 'Euer Aufenthalt', checkoutOnly: 'nur Abreise', demo: 'Beispielverfügbarkeit — wird ans Buchungssystem angebunden',
      availFail: 'Verfügbarkeit konnte nicht geladen werden.',
      priceHeading: 'Preisliste', pricePerNight: '/ Nacht', priceMin: 'min.',
      weekendRate: 'Wochenendpreis',
      priceSummerFull: 'Der Sommer %Y% ist fast ausgebucht — es sind nur noch einzelne Termine frei.',
      priceMinN: 'mind. %N%', priceHolidayMin: 'an Feiertagen %N%',
      priceLevels: {
        mimo: { name: 'Nebensaison', range: 'alle übrigen Termine' },
        zimni: { name: 'Winter und Feiertage', range: 'Januar bis Mitte März, Ostern, die Tage um den 1. Mai, Ende Oktober bis Anfang November' },
        letni: { name: 'Sommer', range: 'Ende Juni bis Anfang September' },
        spicka: { name: 'Winter-Spitzenwochen', range: 'ausgewählte Wochen im Februar und Anfang Januar' },
        vanoce: { name: 'Weihnachten', range: 'die Woche mit Heiligabend' },
        silvestr: { name: 'Silvester', range: 'die Woche mit Silvester' },
      },
      priceCityTax: 'Kurtaxe %A% pro Erwachsenen und Nacht (Kinder frei)',
      pricePet: 'Hund / Haustier %P% pro Aufenthalt',
      priceBond: 'Rückzahlbare Kaution %B% — die Endreinigung wird davon abgezogen',
      petFee: 'Hund / Haustier',
      priceCleaning: 'Endreinigung (einmalig)', priceDeposit: '%P%% Anzahlung, erst nach Bestätigung des Termins', priceFxNote: 'ca.-Werte, Zahlung in CZK',
      sending: 'Senden…', prevMonths: 'Vorherige Monate', nextMonths: 'Nächste Monate',
      okTitle: 'Anfrage erhalten',
      okBody: 'Wir melden uns innerhalb von 24 Stunden. Ihr zahlt noch nichts — wir bestätigen den Termin persönlich per E-Mail.',
      okAgain: 'Weitere Anfrage senden',
      errRequired: 'Bitte gebt eure E-Mail an und wählt einen gültigen Zeitraum.',
      errEmail: 'Bitte prüft eure E-Mail-Adresse.',
      errRate: 'Wir haben zu viele Anfragen erhalten. Bitte versucht es später erneut oder schreibt uns eine E-Mail.',
      errGeneric: 'Senden fehlgeschlagen. Bitte versucht es erneut oder schreibt an rezervace@villarudolf.com.',
    },
    video: { eyebrow: 'Video', title: 'Seht euch die Villa im Video an', note: 'Das Video läuft von selbst und ohne Ton. Die Untertitel sind fest im Bild; den Ton schaltet ihr per Taste ein, springen könnt ihr über die Zeitleiste.', summer: 'Haus, Garten, Pool & Anreise', winter: 'Hausführung, Sauna & Skibus', start: 'Video abspielen', soundOn: 'Ton einschalten', soundOff: 'Ton aus', onYoutube: 'Auf YouTube ansehen' },
    share: { eyebrow: 'Leben in der Villa', title: 'So sieht es bei uns aus', body: 'Werft auf unserem Instagram einen Blick in den Alltag der Villa — der Wechsel der Jahreszeiten, Abende am Feuer und Momente unserer Gäste. Und wenn ihr bei uns wart, markiert @villarudolfretreat und #villarudolf, damit auch andere eure Fotos sehen.', ig: 'Auf Instagram folgen' },
    cta: {
      eyebrow: 'Buchung', title: 'Bucht das ganze Haus für eure Gruppe',
      body: 'Wählt An- und Abreise im Kalender, seht die Preisaufstellung und sendet uns eine unverbindliche Aufenthaltsanfrage. Wir bestätigen euren Termin persönlich.',
      lblAdults: 'Erwachsene', lblChildren: 'Kinder', lblPets: 'Haustiere',
      lblName: 'Name', phName: 'Euer Name',
      lblEmail: 'E-Mail', phEmail: 'du@email.de',
      lblPhone: 'Telefon / WhatsApp', phPhone: '+420… (optional)',
      lblMessage: 'Nachricht an den Gastgeber', phMessage: 'Was wir wissen sollten — Kinderzahl, Ankunftszeit, Wünsche… (optional)',
    },
    mail: { subject: 'Villa Rudolf — Aufenthaltsanfrage', dates: 'Termin', nights: 'Nächte', breakdown: 'Preisaufstellung', cleaning: 'Endreinigung', cityTax: 'Kurtaxe', guests: 'Gäste', adults: 'Erwachsene', children: 'Kinder', pets: 'Haustiere', total: 'Gesamt', deposit: '30 % Anzahlung (nach Bestätigung)', from: 'Kontakt-E-Mail', phone: 'Telefon / WhatsApp', greeting: 'Guten Tag, ich möchte einen Aufenthalt in der Villa Rudolf zu diesem Termin anfragen:' },
    footer: { tagline: 'Ein privates Berganwesen für große Gruppen im Herzen des Riesengebirges.', langLabel: 'Sprache', contact: 'Kontakt', rights: '© 2026 Villa Rudolf', social: 'Folgt uns', host: 'Pavel — euer Gastgeber', region: 'Riesengebirge, Tschechien', formerly: 'Früher Rudolfův dvůr.', terms: 'Buchungsbedingungen & Datenschutz', guide: 'Ausflugsplaner', faq: 'Häufige Fragen', proKoho: 'Für wen' },
    /* Lišta „tahle stránka je i v …" (langSuggest) — text v jazyce, KTERÝ se nabízí. */
    langbar: { text: 'Diese Seite gibt es auch auf Deutsch.', go: 'Deutsch' },
    prebook: {
      title: 'Was ihr vor der Buchung wissen solltet', link: 'Alle Praxis-Infos →',
      facts: [
        { k: 'Kapazität', v: '{minHostu}–{maxHostu} Gäste in {loznice} Schlafzimmern' },
        { k: 'Preis', v: 'Das ganze Haus ab {cenaOd} pro Nacht' },
        { k: 'Privatsphäre', v: 'Ganzes Haus und Grundstück, nur für eure Gruppe' },
        { k: 'Check-in / -out', v: 'Check-in ab 15:00 · Check-out bis 10:00' },
        { k: 'Haustiere', v: 'Hunde willkommen — {petFee} pro Aufenthalt und Tier' },
        { k: 'Parken', v: 'Kostenlos direkt auf dem Grundstück hinter dem Tor' },
        { k: 'Skifahren', v: 'Pisten direkt in Svoboda · kostenloser Skibus 200 m vom Tor' },
        { k: 'Internet', v: 'Schnelles WLAN im Haus und auf dem ganzen Grundstück' },
      ],
    },
  },

  pl: {
    photoSoon: 'Zdjęcie wkrótce',
    meta: {
      title: 'Villa Rudolf – cały dom dla {minHostu}–{maxHostu} osób, {loznice} sypialni | Karkonosze',
      desc: 'Cały dom i posesja tylko dla grupy {minHostu}–{maxHostu} osób w Svobodzie nad Úpą. {loznice} sypialni, {koupelny} łazienek, {pozemek} m², sauna, narciarnia. Narty i basen sezonowo.',
      locale: 'pl_PL',
    },
    nav: { dum: 'Dom', loznice: 'Wnętrza', lyzovani: 'Narty', vybaveni: 'Udogodnienia', galerie: 'Galeria', ohniste: 'Palenisko', lokalita: 'Lokalizacja', vylety: 'Wycieczki', info: 'Informacje praktyczne', cta: 'Zarezerwuj termin' },
    aria: { sections: 'Sekcje', season: 'Sezon', menu: 'Menu', close: 'Zamknij', interior: 'Wnętrza — przewiń zdjęcia, dotknij, aby powiększyć', prev: 'Poprzednie', next: 'Następne', prevMonths: 'Poprzednie miesiące', nextMonths: 'Następne miesiące', gallery: 'Galeria' },
    hero: {
      eyebrow: 'Cały dom tylko dla waszej grupy · Karkonosze',
      eyebrowWinter: 'Narty tuż za rogiem · Karkonosze',
      h1: 'Prywatna willa w Karkonoszach dla {minHostu}–{maxHostu} gości',
      sub: 'Całe to miejsce — dom i rozległa posesja — jest <em>tylko wasze</em>.',
      subWinter: 'Narty tuż za rogiem — <em>skibus przy domu</em>, Černá hora 4 km.',
      ctaSec: 'Zobacz dom', badge: 'Wolne terminy 2026', video: 'Odtwórz wideo',
      summer: 'Lato', winter: 'Zima',
      nightLine: 'Zapadła noc. Palenisko, ściana gabionowa i basen zapaliły się same — wieczór dopiero się zaczyna.',
    },
    facts: {
      loznice:        { k: '{loznice}', v: 'sypialni' },
      koupelny:       { k: '{koupelny}', v: 'łazienek i WC' },
      luzka:          { k: '{luzka}', v: 'miejsc — {luzkaDetail} dostawki' },
      plocha:         { k: '{plocha} m²', v: 'powierzchnia' },
      wellnessSummer: { k: 'Basen + sauna', v: 'kryty ogrzewany basen i prywatna sauna' },
      wellnessWinter: { k: 'Sauna + narciarnia', v: 'prywatna sauna, narciarnia w domu' },
      parking:        { k: 'Własny parking', v: 'na posesji tuż przy wejściu, za własną bramą' },
    },
    ratings: { eyebrow: 'Oceny gości', reviewsWord: 'recenzji', verified: 'zweryfikowano' },
    direct: {
      badge: '<b>Rezerwacja bezpośrednia = najlepsza cena.</b> O 5% taniej niż na platformach. Osobiste podejście i uczciwe warunki anulacji.',
      book: '<b>Rezerwacja bezpośrednia = najlepsza cena.</b> O 5% taniej niż na platformach. Osobiste podejście i uczciwe warunki anulacji.',
      sidebar: 'Rezerwacja bezpośrednia — o 5% taniej niż na platformach.',
    },
    statement: {
      eyebrow: 'Cały teren tylko dla was',
      title: 'Za bramą jesteście tylko wy.',
      lead: 'Nie rezerwujecie pokoi w domu, w którym mieszka jeszcze ktoś inny. Bierzecie całą posesję — dom, ogrodzony park, saunę, altanę i palenisko. <span class="vr-sm-hide">Żadnej recepcji, żadnych obcych przy śniadaniu, żadnego czekania, aż zwolni się sauna.</span>',
      stats: [
        { num: '{pozemek} m²', label: 'ogrodzonego parku tylko dla waszej grupy' },
        { num: '1 stół', label: 'na tyle duży, że siada przy nim cała ekipa naraz' },
        { num: '1 grupa', label: 'na terenie jest zawsze tylko jedna, nigdy dwie naraz' },
        { num: '0', label: 'przestrzeni dzielonych z obcymi' },
      ],
    },
    band: { eyebrow: 'Jeden wieczór tutaj' },
    /* ===================== VYBAVENÍ — JEDEN SEZNAM, DVĚ ŘAZENÍ =====================
       Oddělený blok „A k tomu celoročně" je zrušen; položky mají jediné znění
       a pořadí jim dává CSS `order` podle sezóny (viz .vr-amen v site.css):
         zima: lyžárna → sauna → kuchyně → ohniště → altán → kulečník → apartmá
         léto: bazén → altán → hřiště → sauna → kuchyně → ohniště → kulečník → apartmá
       Texty jsou CELOROČNÍ (vrstva A): žádné sezónní slovo. Sezónnost je
       vlastností DAT (data-season-only v HTML), ne věty v textu — právě proto
       už nemůže vzniknout další „bazén v mrazu". */
    amenities: {
      eyebrow: 'Wyposażenie', title: 'Komfort, który trzyma grupę razem', drop: 'Przeciągnij tu zdjęcie',
      items: {
        pool:     { tag: 'Wellness', name: 'Zadaszony podgrzewany basen', desc: 'Basen pod dachem z podgrzewaną wodą — w sezonie letnim czynny przy każdej pogodzie, nawet gdy pada. Po kąpieli prosto do sauny.' },
        skiroom:  { tag: 'Narty', name: 'Narciarnia', desc: 'Osobne pomieszczenie tylko na narty i buty: stojaki na narty i deski, wieszaki na buty i zmywalna podłoga. Mokry sprzęt zostaje na dole i nie trafia do pokoi — zimą to pytanie, które dostajemy najczęściej.' },
        sauna:    { tag: 'Wellness', name: 'Prywatna sauna fińska', desc: 'Sauna fińska tylko dla waszej grupy, z przedsionkiem i prysznicem. Bez dzielenia, bez okienek czasowych.' },
        kitchen:  { tag: 'Razem', name: 'Kuchnia i stół dla całej grupy', desc: 'W pełni wyposażona kuchnia i duży drewniany stół, przy którym zmieścicie się wszyscy naraz.' },
        firepit:  { tag: 'Na zewnątrz', name: 'Palenisko ze ścianą gabionową', desc: 'Nowo ukończone otwarte palenisko mieści całą grupę. Po zmroku podświetla się samo — ciepło pod gołym niebem.' },
        altan:    { tag: 'Na zewnątrz', name: 'Duża altana z dwoma grillami', desc: 'Zadaszone miejsce z dwoma dużymi grillami elektrycznymi i stołem, przy którym zmieści się cała grupa naraz. Dach trzyma, czy pada deszcz, czy śnieg.' },
        hriste:   { tag: 'Dla rodzin', name: 'Plac zabaw', desc: 'Drabinki, zjeżdżalnia, huśtawki i elementy linowe, do tego trampolina i stół do ping-ponga. Dzieci mają swój kąt w zasięgu wzroku od altany.' },
        billiard: { tag: 'W środku', name: 'Bilard', desc: 'Stół bilardowy w apartamencie Suite — na leniwe popołudnie i na turniej po kolacji.' },
        lounge:   { tag: 'W środku', name: 'Część dzienna apartamentu', desc: 'Długa kanapa pod belkami i duży stół — apartament Suite ma własną przestrzeń wspólną.' },
      },
    },
    bedrooms: {
      eyebrow: 'Wnętrza',
      title: 'Dom od środka',
      note: '{loznice} sypialni, {koupelny} łazienek, duża kuchnia, sauna i wellness — cały dom na zdjęciach.',
      noBunk: 'Bez łóżek piętrowych — spokojniejszy sen, także dla rodziców z małymi dziećmi.',
      rooms: [
        { name: 'Apartament Suite', cap: 'do 10 gości', beds: '3 sypialnie z łóżkami małżeńskimi, 2 pojedyncze łóżka i 1 łóżko z wysuwanym drugim · własna kuchnia i stół bilardowy · łazienka' },
        { name: 'Pokój 1', cap: '2 gości', beds: 'Łóżko małżeńskie · łazienka' },
        { name: 'Pokój 2', cap: 'do 4 gości', beds: 'Łóżko małżeńskie i 2 osobne łóżka (jedno pełnowymiarowa dostawka) · łazienka' },
        { name: 'Pokój 3', cap: 'do 4 gości', beds: 'Łóżko małżeńskie i 2 osobne łóżka (jedno pełnowymiarowa dostawka) · łazienka' },
        { name: 'Pokój 4', cap: '2 gości', beds: 'Łóżko małżeńskie · łazienka' },
      ],
    },
    interior: {
      hint: 'Przeciągnij myszą lub palcem · dotknij, aby powiększyć',
      open360: 'Otwórz w spacerze 360° po domu',
      showOnPlan: 'Pokaż na planie',
      rosterTitle: 'Gdzie będziecie spać',
      rosterNote: '{luzka} miejsc do spania — {luzkaDetail} dostawki. Rozkład, według którego podzielicie grupę.',
      items: { kitchen: 'Kuchnia i jadalnia', suite: 'Apartament Suite', room1: 'Pokój 1', room2: 'Pokój 2', room3: 'Pokój 3', room4: 'Pokój 4', sauna: 'Sauna fińska', wellness: 'Wellness i prysznic', bath: 'Prysznic przy saunie', bath2: 'Łazienka – Pokój 2', bath3: 'Łazienka – Pokój 3', bath4: 'Łazienka – Pokój 4' },
    },
    plan: {
      eyebrow: 'Plan domu',
      title: 'Gdzie co znajdziecie',
      note: 'Kliknij pomieszczenie — pokażemy zdjęcia. Piętro zmienisz powyżej.',
      hint: 'Kliknij oznaczone pomieszczenie, aby otworzyć zdjęcia · piętro zmienisz powyżej',
      levelsLabel: 'Piętra domu',
      floors: { basement: 'Suterena', ground: 'Parter', floor1: '1. piętro', attic: 'Poddasze' },
      r: {
        hall: 'Hol wejściowy', corridor: 'Korytarz', stairs: 'Schody', storage: 'Schowek',
        kitchen: 'Kuchnia z jadalnią', bath: 'Łazienka', wc: 'WC',
        room1: 'Pokój 1', room2: 'Pokój 2', room3: 'Pokój 3', room4: 'Pokój 4',
        sauna: 'Sauna i wellness', ski: 'Narciarnia', boiler: 'Pomieszczenie techniczne',
        aptLiving: 'Apartament — część dzienna', aptKitchen: 'Kuchnia apartamentu',
        aptHall: 'Korytarzyk apartamentu', aptBath: 'Łazienka apartamentu', aptWc: 'WC apartamentu',
        aptBedA: 'Apartament — sypialnia A', aptBedB: 'Apartament — sypialnia B', aptBedC: 'Apartament — sypialnia C',
      },
      open: 'Otwórz zdjęcia',
      orient: 'Plan orientacyjny',
    },
    ohniste: {
      eyebrow: 'Nowy element', caption: 'Detal paleniska i ściany gabionowej',
      title: 'Palenisko ze ścianą gabionową, które ożywa nocą',
      body: 'Nowo ukończone otwarte palenisko pomieści całą grupę. Masywna ściana gabionowa tworzy z nim jedną całość i po zmroku podświetla się automatycznie — światła same się zapalają i gasną. Centrum wieczorów pod gołym niebem.',
    },
    skupina: {
      eyebrow: 'Wasza grupa, niezależnie od wielkości',
      big: 'Sześciu kolegów na motocyklach albo zjazd dwudziestu dwóch. Miejsce zawsze pomieści całą ekipę.',
      desc: 'Nie chodzi o liczbę. Wygodnie śpi tu do {maxHostu} osób, ale rodzina, grono przyjaciół czy mniejsza grupa zmieszczą się równie dobrze — cały dom i posesja są zawsze tylko wasze.',
    },
    /* ===================== JEN ZIMA — „Lyžování odsud" (#lyzovani) =====================
       Zdroj: strukturální rešerše okolních areálů, ověřeno 7/2026.
       DO TÉTO VĚTVE NIKDY NEPIŠ: ceny skipasů, jízdní řády, provozní a otevírací
       doby, počty aktuálně otevřených vleků, „skibus zdarma" jako tvrdé tvrzení,
       „zelené sjezdovky" (všechny tři ve Svobodě jsou MODRÉ), konkrétní dny
       a časy večerního lyžování ani počet areálů na skipas jako tvrdé číslo —
       provozovatel si v těchto údajích na vlastním webu protiřečí a zastaralý
       údaj je horší než žádný (host podle něj plánuje den).
       Čísla u vleků a sjezdovek jsou INSTALOVANÝ stav, ne garance provozu. */
    ski: {
      eyebrow: 'Narty · SkiResort Černá hora – Pec',
      title: 'Narty stąd',
      note: 'Podajemy tylko to, co nie zmienia się z sezonu na sezon. Ceny, rozkłady i godziny otwarcia są u operatora.',
      local: {
        tag: '1,9 km od domu',
        name: 'Ośrodek narciarski w samej Svobodzie nad Úpou',
        desc: 'Najbliższe stoki nie są „gdzieś w górach" — są w tym samym miasteczku co dom. Autem pięć minut, pieszo niecałe pół godziny. To najmniejszy ośrodek resortu i właśnie dlatego pasuje na pierwsze narty dzieci i początkujących, kiedy reszta ekipy jedzie na duże stoki.',
        specs: [
          'niebieskie (łatwe) stoki, każdy około 350 m',
          'wyciągi orczykowe — kolei linowej tu nie ma',
          'autem od domu — 1,9 km drogą',
        ],
        school: 'W ośrodku działa szkółka narciarska, wypożyczalnia sprzętu i taśma dla dzieci.',
        snow: 'Uczciwie: to najniżej położony ośrodek resortu (mniej więcej 530–600 m), więc jego praca zależy od śniegu i naśnieżania, a sezon bywa krótszy niż wyżej w górach. Zanim oprzecie na nim cały pobyt, sprawdźcie, czy działa.',
      },
      resorts: {
        title: 'Jeden skipas, kilka ośrodków',
        lead: 'Dom leży w rejonie SkiResortu ČERNÁ HORA – PEC, gdzie według operatora jeden skipas obowiązuje w kilku ośrodkach. Dojazdy autem ze Svobody nad Úpou:',
      },
      rows: {
        cernaHora: 'największy ośrodek resortu',
        velkaUpa: 'strefa dziecięca przy dolnej stacji kolei',
        cernyDul: 'górski przejazd przez przełęcz — kręta droga, doliczcie zapas czasu',
        pec: 'drugi co do wielkości ośrodek, stoki wszystkich trudności',
        malaUpa: 'prowadzi go inna spółka — sprawdźcie ważność skipasu',
      },
      notes: {
        connect: { t: 'Ośrodki nie łączą się stokami',
          b: 'Nie liczcie na połączony ośrodek. Jedyne narciarskie połączenie to SkiTour z Černej hory do Pecu — działa tylko w jedną stronę, a na dwóch z czterech odcinków ciągnie was ratrak; z powrotem jedzie się skibusem. Między pozostałymi ośrodkami przejeżdża się autem albo skibusem, łączy je wspólny skipas.' },
        skibus: { t: 'Da się jeździć bez auta',
          b: 'Główna linia skibusu SkiResortu zatrzymuje się w samej Svobodzie nad Úpou — m.in. Maršov II, Maršov I, Sokolovna, dworzec autobusowy i hotel PROM. Liczba linii i warunki przewozu zmieniają się z sezonu na sezon, sprawdźcie je u przewoźnika.' },
        evening: { t: 'Jazda wieczorna',
          b: 'W sezonie odbywa się na oświetlonych stokach; najdłuższy z nich to Protěž na Černej horze — według operatora 1,6 km. Konkretne dni i godziny się zmieniają, aktualny plan ma operator.' },
      },
      plan: {
        title: 'Kiedy się nie jeździ',
        lead: 'W większej ekipie zawsze ktoś nie jeździ — a z siedmiu nocy realnie cztery do pięciu są narciarskie. To jest reszta programu.',
        tiles: [
          { n: 'Aquacentrum Janské Lázně', m: 'kryty basen, pieszo od domu' },
          { n: 'Trasy biegowe', m: 'wejścia przy Černej horze, ≈ 4 km autem' },
          { n: 'Huta szkła Harrachov', m: 'zwiedzanie w cieple, autem ≈ 50 min' },
          { n: 'Twierdza Stachelberg', m: 'podziemia fortyfikacji koło Trutnova' },
          { n: 'Aquapark Karpacz (PL)', m: 'duży kryty aquapark, autem ≈ 45 min' },
        ],
      },
      cta: 'Zimowe cele w planerze',
      ctaSub: 'Mapa, filtry i podpowiedź na konkretny dzień — bez rejestracji.',
    },
    lokalita: {
      eyebrow: 'Lokalizacja · Svoboda nad Úpou',
      title: 'W górach, a nie na końcu świata.',
      lead: 'Stoimy w Svobodzie nad Úpou, 150 metrów od centrum — sklep, restauracja, pociąg i autobus są w zasięgu spaceru. A Śnieżka jest stąd dwadzieścia minut samochodem.',
      leadWinter: 'Skibus do SkiResortu Černá hora–Pec zatrzymuje się 200 metrów od bramy — pod wyciągi dostaniecie się bez auta i bez szukania parkingu. Samochód może potem stać cały tydzień na terenie posesji. Aktualną taryfę i rozkład publikuje przewoźnik.',
      /* Letní sada — viz komentář u české větve (doorstepSummer). */
      doorstepSummer: [
        { num: '150 m', label: 'do centrum Svobody — sklep, restauracja i dworzec pieszo' },
        { num: '20 min', label: 'samochodem pod Śnieżkę — na górę kolejką albo pieszo' },
        { num: '4 km', label: 'Janské Lázně — ścieżka w koronach drzew i kolejka na Černą horę' },
        { num: '11 km', label: 'Trutnov — basen, ścianka wspinaczkowa i duże zakupy' },
      ],
      /* Zimní sada — skibus a sjezdovky jsou tu to hlavní. */
      doorstep: [
        { num: '150 m', label: 'do centrum Svobody — jakieś dwie minuty pieszo' },
        { num: '200 m', label: 'do przystanku skibusu — niecałe trzy minuty pieszo' },
        { num: '2 h', label: 'mniej więcej z Pragi i z Wrocławia, trzy z Drezna' },
        { num: '4 km', label: 'na stoki Černej hory — skibus staje przy domu' },
      ],
      mapTitle: ['{n} sprawdzona wycieczka w trzech kręgach', '{n} sprawdzone wycieczki w trzech kręgach', '{n} sprawdzonych wycieczek w trzech kręgach'],
      mapNote: 'Odległości na mapie są prawdziwe, teren jest rysowany. Krąg wokół willi ma promień trzech kilometrów w linii prostej.',
      legend: '◆ Villa Rudolf · ○ dokąd dojdziecie pieszo · ┄ granica z Polską · czasy i odległości liczone drogą',
      mapAlt: 'Rysowana mapa okolicy: Villa Rudolf w Svobodzie nad Úpou, Śnieżka, Janské Lázně, Pec pod Sněžkou, Trutnov i granica z Polską.',
      rings: [
        { name: 'Pieszo od bramy', count: ['{n} cel', '{n} cele', '{n} celów'],
          body: 'Janské Lázně i Ścieżka w koronach drzew, kryty basen Aquacentrum, trekking z lamami na rodzinnej farmie, farmapark Muchomůrka, bajkowa ekspozycja Do Krakonošova, adventure minigolf i strzelnica. Do żadnego z nich nie potrzebujecie auta.',
          link: 'Pokaż w planerze →' },
        { name: 'Do 30 minut samochodem', count: ['{n} cel', '{n} cele', '{n} celów'],
          body: 'Śnieżka kolejką lub pieszo, Černá hora gondolą, Obří důl nawet z wózkiem, tor saneczkowy w Pecu, wieże widokowe, bukowa puszcza Rýchory, kąpielisko i ścianka wspinaczkowa w Trutnovie.',
          link: 'Pokaż w planerze →' },
        { name: 'Na cały dzień', count: ['{n} cel', '{n} cele', '{n} celów'],
          body: 'Adršpašské skały, Safari Park Dvůr Králové, huta szkła Harrachov z wodospadami Mumlavy i aquapark Tropikana w Karpaczu — tam weźcie dokumenty także dla dzieci.',
          link: 'Pokaż w planerze →' },
      ],
      arrive: [
        { id: 'praha', k: 'Praga', v: 'około 2 godziny samochodem' },
        { id: 'wroclaw', k: 'Wrocław', v: 'około 2 godziny samochodem' },
        { id: 'dresden', k: 'Drezno', v: 'około 3 godziny samochodem' },
        { id: 'train', k: 'Pociągiem', v: 'stacja Svoboda nad Úpou, do domu pieszo' },
        { id: 'bus', k: 'Autobusem', v: 'przystanek w miasteczku, do domu pieszo' },
        { id: 'skibus', k: 'Skibus', v: 'przystanek 200 m od bramy; taryfę sprawdźcie u przewoźnika' },
        { id: 'parking', k: 'Parking', v: 'na terenie posesji, za bramą' },
      ],
      arriveTransitWinter: { id: 'transit', k: 'Pociąg i autobus', v: 'stacja i przystanek w miasteczku, do domu pieszo' },
      arriveCarSummer: { id: 'car', k: 'Samochodem', v: 'z Pragi i z Wrocławia około 2 godziny, z Drezna 3' },
      mapLabels: {
        villa: 'Villa Rudolf', villaSub: 'Svoboda nad Úpou',
        snezka: 'Śnieżka', snezkaMeta: '1603 m',
        pec: 'Pec pod Sněžkou', pecMeta: '13 km',
        cernaHora: 'Černá hora', cernaHoraMeta: 'stoki 4 km',
        janskeLazne: 'Janské Lázně', janskeLazneMeta: '4 km',
        trutnov: 'Trutnov', trutnovMeta: '11 km',
        hmarsov: 'Horní Maršov', obriDul: 'Obří důl', rychory: 'Rýchory', mladeBuky: 'Mladé Buky',
        upa: 'Úpa', polsko: 'POLSKA', ring: 'PIESZO OD BRAMY',
        praha: 'Praga ≈ 2 h', vratislav: 'Wrocław ≈ 2 h', drazdany: 'Drezno ≈ 3 h',
        adrspach: 'Adršpašskie skały 45 min', safari: 'Safari Dvůr Králové 30 min',
        scale: '0 — 2 km', north: 'N',
      },
    },
    tour: {
      eyebrow: 'W środku i na zewnątrz',
      title: 'Rozejrzyj się w środku i na zewnątrz — w pełnym 360°',
      hint: 'Chwyć i przeciągnij myszą lub palcem. Pokoje przełączasz poniżej; sceny zmieniają się też same.',
      drag: 'Chwyć i obracaj',
      scenes: [
        { name: 'Zaśnieżony dziedziniec', desc: 'Dziedziniec po obfitych opadach — przejezdna droga wśród ośnieżonych świerków, sople na dachu i miejsce dla samochodów całej grupy.' },
        { name: 'Hol wejściowy', desc: 'Hol wejściowy z szarym tynkiem, wysoką szafką na buty i lustrem — stąd wchodzi się do jadalni i do pokoi na parterze.' },
        { name: 'Wejście i schody', desc: 'Widok od drzwi wejściowych: kilka stopni do holu z szafką na buty i schody na piętro.' },
        { name: 'Główna kuchnia z jadalnią', desc: 'Wspólna kuchnia z długim drewnianym stołem dla całej grupy, obrazem samolotu na całej ścianie, zabudową i dużymi oknami na ogród — towarzyskie serce domu.' },
        { name: 'Pokój 1 (2 łóżka)', desc: 'Łóżko podwójne z podświetlanym zagłówkiem, cętkowana tapeta z czterema obrazami, biurko i wykusz z trzema oknami na ogród. Własna łazienka.' },
        { name: 'Pokój 1 — łazienka', desc: 'Łazienka Pokoju 1 — kabina prysznicowa, umywalka z szafką lustrzaną i toaleta.' },
        { name: 'Pokój 2 (3+1 łóżka)', desc: 'Łóżko podwójne i pojedyncze z sześcioczęściowym obrazem nad nim, szara tkana tapeta za podświetlanym zagłówkiem, biurko i dwa okna. Własna łazienka obok.' },
        { name: 'Pokój 2 — łazienka', desc: 'Łazienka Pokoju 2 — ćwierćkolista kabina prysznicowa, umywalka na drewnianej szafce z lustrem, toaleta i podgrzewana drabinka na ręczniki.' },
        { name: 'Pokój 3 (3+1 łóżka)', desc: 'Łóżko podwójne i pojedyncze, sześć obrazów i złota tapeta w liście za podświetlanym zagłówkiem. Własna łazienka prosto z pokoju.' },
        { name: 'Pokój 3 — obrazy nad łóżkiem', desc: 'Ten sam Pokój 3 z bliska: sześć obrazów nad łóżkiem pojedynczym, stolik z orchideą i okno na ogród.' },
        { name: 'Pokój 3 — łazienka', desc: 'Łazienka Pokoju 3 — kabina prysznicowa, umywalka i okno do ogrodu.' },
        { name: 'Korytarz na 1. piętrze', desc: 'Spocznik głównych schodów z szarym tynkiem, zabudowanymi szafami i trzema oknami — stąd drzwi do pokoju i do apartamentu.' },
        { name: 'Pokój 4 (2 łóżka)', desc: 'Łóżko podwójne w sklepionej wnęce między drewnianymi słupami, obrazy, biurko i okno z drewnianym parapetem. Własna łazienka.' },
        { name: 'Pokój 4 — biurko i obrazy', desc: 'Ten sam Pokój 4 od strony biurka: duże obrazy z bliska, łóżko we wnęce i okno z zasłonami.' },
        { name: 'Pokój 4 — łazienka', desc: 'Łazienka Pokoju 4 — kabina prysznicowa, umywalka, toaleta i pralka.' },
        { name: 'Apartament — część dzienna', desc: 'Własny salon apartamentu Suite: duży stół, długa sofa pod belkami, telewizor i schody do sypialni na poddaszu.' },
        { name: 'Apartament — bilard', desc: 'Część dzienna apartamentu ze stołem bilardowym, w tle długa sofa i schody na poddasze.' },
        { name: 'Apartament — kuchnia', desc: 'Własna, w pełni wyposażona kuchnia apartamentu z piekarnikiem, zmywarką i kompletem naczyń — apartament jest samodzielny i nie dzieli głównej kuchni.' },
        { name: 'Apartament — sypialnia A', desc: 'Pierwsza z trzech sypialni apartamentu, na 1. piętrze: łóżko podwójne, obrazy na ścianach i geometryczna tapeta za podświetlanym zagłówkiem.' },
        { name: 'Apartament — łazienka', desc: 'Własna łazienka apartamentu na 1. piętrze — przeszklona kabina prysznicowa, umywalka z szafką z lustrem i okno na ośnieżony ogród. Okładzina w drewnie spójna z resztą apartamentu.' },
        { name: 'Apartament — WC', desc: 'Osobne WC apartamentu — wisząca toaleta z drewnianym akcentem, małe okno i grzejnik. Oddzielone od łazienki, więc apartament niczego nie musi dzielić.' },
        { name: 'Poddasze — podest apartamentu', desc: 'Podest na szczycie schodów apartamentu pod skosami — drewniana balustrada, okno dachowe z widokiem na ośnieżone góry i drzwi do dwóch sypialni na poddaszu.' },
        { name: 'Apartament — sypialnia B', desc: 'Poddaszowa sypialnia apartamentu — łóżko podwójne i pojedyncze z wysuwanym drugim łóżkiem pod skosem, komoda i stolik nocny. Dzięki niemu apartament ma 10 miejsc do spania.' },
        { name: 'Apartament — sypialnia C', desc: 'Największa poddaszowa sypialnia apartamentu: łóżko podwójne i dwa pojedyncze pod skosem oraz okno w lukarnie.' },
        { name: 'Wellness przy saunie', desc: 'Przedsionek sauny — ława do ochłonięcia, prysznic i wejście do sauny fińskiej. Tylko dla waszej grupy.' },
        { name: 'We wnętrzu sauny', desc: 'W środku nagrzanej sauny fińskiej — jasne drewniane ławy i piec.' },
        { name: 'Narciarnia', desc: 'Osobna narciarnia w piwnicy — stojaki na narty i deski oraz uchwyty na buty. Sprzęt zostaje na dole, a nie w pokojach.' },
        { name: 'Ogród zimą', desc: 'Zaśnieżony ogród od altany po dom — wysokie świerki, wydeptane ścieżki i góry nad dachami.' },
        { name: 'Altana z grillami', desc: 'Ta sama altana co latem, tylko pod śniegiem: masywny drewniany dach, dwa duże grille elektryczne i otwarte boki na ogród.' },
      ],
      scenesSummer: [
        { name: 'Podjazd do willi', desc: 'Plac za bramą, na którym zaparkuje cała grupa, i dom na końcu podjazdu wśród wysokich drzew.' },
        { name: 'Ogród z basenem', desc: 'Przez trawnik na dom, zadaszony basen z rzędem leżaków i palenisko z gabionów pod skarpą.' },
        { name: 'Zadaszony basen', desc: 'Podgrzewany basen pod zadaszeniem z rzędem leżaków tuż przy domu, dookoła własny trawnik.' },
        { name: 'Drewniany taras', desc: 'Taras z dębowych desek nad ścianą z gabionów — stół dla całej ekipy i widok na altanę oraz góry.' },
        { name: 'Altana z grillami', desc: 'Pod masywnym drewnianym dachem: długi stół, dwa duże grille elektryczne i otwarte boki na ogród.' },
        { name: 'Plac zabaw', desc: 'Drabinki, zjeżdżalnia, huśtawki i elementy linowe w zasięgu wzroku od domu — dzieci mają swój kąt na terenie posesji.' },
        { name: 'Palenisko wieczorem', desc: 'Po zmroku gabiony i schody podświetlają się same — fotele przy palenisku, a w tle rozświetlony basen.' },
      ],
      groupsLabel: 'Grupy scen', groupAll: 'Wszystko',
      stripLabel: 'Sceny spaceru 360°', stripPrev: 'Poprzednie miniatury', stripNext: 'Następne miniatury',
      groups: { ground: 'Parter', floor1: '1. piętro', floor2: 'Poddasze', basement: 'Piwnica', extSummer: 'Na zewnątrz — lato', extWinter: 'Na zewnątrz — zima' },
      backPhotos: 'Powrót do zdjęć ({room})', backPlan: 'Powrót do planu domu', backClose: 'Zamknij',
    },
    gallery: { eyebrow: 'Galeria', title: 'Dom, posesja, okolica', note: 'Wszystkie zdjęcia ({n}) · kliknij, by powiększyć' },
    vylety: {
      eyebrow: 'Planer wycieczek', title: 'Góry zaczynają się za drzwiami', note: 'Wybieramy według sezonu · {n} sprawdzonych celów do godziny od domu.', drop: 'Tu trafi zdjęcie z wycieczki', cta: 'Otwórz planer wycieczek', ctaSub: 'Bez rejestracji. Mapa, filtry i tip na konkretny dzień.',
      items: [
        { tag: 'Cały rok', name: 'Śnieżka', desc: 'Najwyższy szczyt Czech — pieszo graniami albo kolejką z Pecu pod Śnieżką.' },
        { tag: 'Turystyka', name: 'Szlaki grzbietowe i wodospady', desc: 'Znakowane trasy od spokojnych pętli po całodniowe przejścia. Wodospad Mumlawy da się przejść z dziećmi.' },
        { tag: 'Na spokojnie', name: 'Torfowisko na Černej horze', desc: 'Drewniane kładki przez górskie torfowisko na Černej horze. Na górę kolejką gondolową, potem spacer po płaskim.' },
        { tag: 'Z dziećmi', name: 'Ścieżka w koronach drzew', desc: 'Ścieżka widokowa nad Janskimi Lázněmi — w kręgu celów, do których nie trzeba auta.' },
      ],
    },
    book: {
      summary: 'Wasz pobyt', pick: 'Wybierz termin w kalendarzu',
      total: 'Razem', deposit: 'Zaliczka 30%',
      cleaning: 'Opłata za sprzątanie', cityTax: 'Opłata miejscowa',
      depositReq: 'Zaliczka %P%% po potwierdzeniu',
      minStay: '%S% przyjmujemy pobyty od %N% nocy. Wybierz dłuższy termin.',
      guestMax: 'Maksymalnie %N% gości (dorośli + dzieci razem).',
      pay: 'Wyślij prośbę o pobyt', stripeNote: 'Prośba jest niezobowiązująca — teraz nic nie płacisz. Termin potwierdzimy osobiście, a potem wyślemy link do płatności zaliczki.',
      consent: 'Wysyłając prośbę, akceptujesz <a href="/pl/podminky/" target="_blank" rel="noopener">warunki pobytu i przetwarzanie danych osobowych</a>.',
      free: 'Wolne', booked: 'Zajęte', chosen: 'Wasz pobyt', checkoutOnly: 'tylko wyjazd', demo: 'Przykładowa dostępność — podłączymy system rezerwacji',
      availFail: 'Nie udało się wczytać dostępności.',
      priceHeading: 'Cennik', pricePerNight: '/ noc', priceMin: 'min.',
      weekendRate: 'Cena weekendowa',
      priceSummerFull: 'Lato %Y% jest prawie w całości zarezerwowane — wolne są już tylko pojedyncze terminy.',
      priceMinN: 'min. %N%', priceHolidayMin: 'w święta %N%',
      priceLevels: {
        mimo: { name: 'Poza sezonem', range: 'pozostałe terminy' },
        zimni: { name: 'Zima i święta', range: 'od stycznia do połowy marca, Wielkanoc, majówka, przełom października i listopada' },
        letni: { name: 'Lato', range: 'od końca czerwca do początku września' },
        spicka: { name: 'Szczyt zimowy', range: 'wybrane tygodnie w lutym i na początku stycznia' },
        vanoce: { name: 'Boże Narodzenie', range: 'tydzień z Wigilią' },
        silvestr: { name: 'Sylwester', range: 'tydzień z Sylwestrem' },
      },
      priceCityTax: 'Opłata miejscowa %A% za osobę dorosłą i noc (dzieci nie płacą)',
      pricePet: 'Pies / zwierzę %P% za pobyt',
      priceBond: 'Zwrotna kaucja %B% — sprzątanie jest z niej potrącane',
      petFee: 'Pies / zwierzę',
      priceCleaning: 'Sprzątanie (jednorazowo)', priceDeposit: 'Zaliczka %P%% dopiero po potwierdzeniu terminu', priceFxNote: 'orientacyjnie, płatność w CZK',
      sending: 'Wysyłam…', prevMonths: 'Poprzednie miesiące', nextMonths: 'Następne miesiące',
      okTitle: 'Prośba przyjęta',
      okBody: 'Odezwiemy się w ciągu 24 godzin. Na razie nic nie płacisz — termin potwierdzimy osobiście e-mailem.',
      okAgain: 'Wyślij kolejną prośbę',
      errRequired: 'Podaj e-mail i wybierz prawidłowy termin.',
      errEmail: 'Sprawdź adres e-mail.',
      errRate: 'Otrzymaliśmy zbyt wiele próśb. Spróbuj później lub napisz do nas e-mail.',
      errGeneric: 'Wysłanie nie powiodło się. Spróbuj ponownie lub napisz na rezervace@villarudolf.com.',
    },
    video: { eyebrow: 'Wideo', title: 'Zobacz willę na wideo', note: 'Wideo odtwarza się samo i bez dźwięku. Napisy są wtopione w obraz; dźwięk włączysz przyciskiem, a przewiniesz na osi czasu.', summer: 'Dom, ogród, basen i przyjazd', winter: 'Zwiedzanie domu, sauna i skibus', start: 'Odtwórz wideo', soundOn: 'Włącz dźwięk', soundOff: 'Wyłącz dźwięk', onYoutube: 'Obejrzyj na YouTube' },
    share: { eyebrow: 'Życie w willi', title: 'Zobacz, jak jest u nas naprawdę', body: 'Zajrzyj do codziennego życia willi na naszym Instagramie — zmiana pór roku, wieczory przy ogniu i chwile naszych gości. A jeśli u nas byliście, oznaczcie @villarudolfretreat i #villarudolf, żeby wasze zdjęcia zobaczyli też inni.', ig: 'Obserwuj na Instagramie' },
    cta: {
      eyebrow: 'Rezerwacja', title: 'Zarezerwuj cały dom dla swojej grupy',
      body: 'Wybierz w kalendarzu przyjazd i wyjazd, zobacz rozpiskę ceny i wyślij nam niezobowiązującą prośbę o pobyt. Termin potwierdzimy osobiście.',
      lblAdults: 'Dorośli', lblChildren: 'Dzieci', lblPets: 'Zwierzęta',
      lblName: 'Imię', phName: 'Wasze imię',
      lblEmail: 'E-mail', phEmail: 'ty@email.pl',
      lblPhone: 'Telefon / WhatsApp', phPhone: '+420… (opcjonalnie)',
      lblMessage: 'Wiadomość do gospodarza', phMessage: 'Cokolwiek, co powinniśmy wiedzieć — liczba dzieci, godzina przyjazdu, życzenia… (opcjonalnie)',
    },
    mail: { subject: 'Villa Rudolf — prośba o pobyt', dates: 'Termin', nights: 'Noce', breakdown: 'Rozpiska ceny', cleaning: 'Opłata za sprzątanie', cityTax: 'Opłata miejscowa', guests: 'Goście', adults: 'Dorośli', children: 'Dzieci', pets: 'Zwierzęta', total: 'Razem', deposit: 'Zaliczka 30% (po potwierdzeniu)', from: 'E-mail kontaktowy', phone: 'Telefon / WhatsApp', greeting: 'Dzień dobry, chciałbym/chciałabym poprosić o pobyt w Villa Rudolf w tym terminie:' },
    footer: { tagline: 'Prywatna górska rezydencja dla dużych grup w sercu Karkonoszy.', langLabel: 'Język', contact: 'Kontakt', rights: '© 2026 Villa Rudolf', social: 'Obserwuj nas', host: 'Pavel — wasz gospodarz', region: 'Karkonosze, Czechy', formerly: 'Dawniej Rudolfův dvůr.', terms: 'Warunki pobytu i prywatność', guide: 'Planer wycieczek', faq: 'Częste pytania', proKoho: 'Dla kogo' },
    /* Lišta „tahle stránka je i v …" (langSuggest) — text v jazyce, KTERÝ se nabízí. */
    langbar: { text: 'Ta strona jest też po polsku.', go: 'Polski' },
    prebook: {
      title: 'Co warto wiedzieć przed rezerwacją', link: 'Wszystkie informacje praktyczne →',
      facts: [
        { k: 'Pojemność', v: '{minHostu}–{maxHostu} gości w {loznice} sypialniach' },
        { k: 'Cena', v: 'Cały dom od {cenaOd} za noc' },
        { k: 'Prywatność', v: 'Cały dom i teren tylko dla Waszej grupy' },
        { k: 'Zameldowanie / wym.', v: 'Zameldowanie od 15:00 · wymeldowanie do 10:00' },
        { k: 'Zwierzęta', v: 'Psy mile widziane — {petFee} za pobyt i zwierzę' },
        { k: 'Parking', v: 'Za darmo na terenie, za bramą' },
        { k: 'Narty', v: 'Stoki w samej Svobodzie · bezpłatny skibus 200 m od bramy' },
        { k: 'Internet', v: 'Szybkie Wi-Fi w domu i na całym terenie' },
      ],
    },
  },

  nl: {
    photoSoon: 'Foto volgt',
    meta: {
      title: 'Villa Rudolf – het hele huis voor {minHostu}–{maxHostu} personen, {loznice} slaapkamers | Reuzengebergte',
      desc: 'Het hele huis en terrein voor jullie groep van {minHostu}–{maxHostu} personen in Svoboda nad Úpou, Reuzengebergte. {loznice} slaapkamers, {koupelny} badkamers, {pozemek} m² terrein, sauna, skiruimte. Skiën en zwemmen in het seizoen.',
      locale: 'nl_NL',
    },
    nav: { dum: 'Het huis', loznice: 'Interieur', lyzovani: 'Skiën', vybaveni: 'Voorzieningen', galerie: 'Foto’s', ohniste: 'Vuurplaats', lokalita: 'Ligging', vylety: 'Uitstapjes', info: 'Praktische info', cta: 'Reserveren' },
    aria: { sections: 'Onderdelen', season: 'Seizoen', menu: 'Menu', close: 'Sluiten', interior: 'Interieur — blader door de foto’s, tik om te vergroten', prev: 'Vorige', next: 'Volgende', prevMonths: 'Vorige maanden', nextMonths: 'Volgende maanden', gallery: 'Fotogalerij' },
    hero: {
      eyebrow: 'Het hele huis, alleen voor jullie groep · Reuzengebergte',
      eyebrowWinter: 'Skiën om de hoek · Reuzengebergte',
      h1: 'Een privévilla in het Reuzengebergte (Krkonoše) voor {minHostu}–{maxHostu} gasten',
      sub: 'De hele plek — het huis en het weidse terrein — is <em>alleen van jullie</em>.',
      subWinter: 'Skiën om de hoek — <em>skibus vlak bij het huis</em>, Černá hora 4 km.',
      ctaSec: 'Bekijk het huis', badge: 'Vrije data 2026', video: 'Video afspelen',
      summer: 'Zomer', winter: 'Winter',
      nightLine: 'Het is donker geworden. De vuurplaats, de schanskorfmuur en het zwembad lichten vanzelf op — de avond begint hier pas.',
    },
    facts: {
      loznice:        { k: '{loznice}', v: 'slaapkamers' },
      koupelny:       { k: '{koupelny}', v: 'badkamers & toiletten' },
      luzka:          { k: '{luzka}', v: 'bedden — {luzkaDetail} extra' },
      plocha:         { k: '{plocha} m²', v: 'woonoppervlak' },
      wellnessSummer: { k: 'Zwembad + sauna', v: 'verwarmd zwembad met overkapping en privésauna' },
      wellnessWinter: { k: 'Sauna + skiruimte', v: 'privésauna, skiruimte in het huis zelf' },
      parking:        { k: 'Eigen parkeerplaats', v: 'op het terrein bij de ingang, achter jullie eigen poort' },
    },
    ratings: { eyebrow: 'Beoordelingen van gasten', reviewsWord: 'beoordelingen', verified: 'gecontroleerd op' },
    direct: {
      badge: '<b>Direct boeken = beste prijs.</b> 5% voordeliger dan via de platforms. Persoonlijk contact en eerlijke annuleringsvoorwaarden.',
      book: '<b>Direct boeken = beste prijs.</b> 5% voordeliger dan via de platforms. Persoonlijk contact en eerlijke annuleringsvoorwaarden.',
      sidebar: 'Direct boeken — 5% voordeliger dan via de platforms.',
    },
    statement: {
      eyebrow: 'Het hele terrein, alleen voor jullie',
      title: 'Achter de poort zijn jullie onder elkaar.',
      lead: 'Jullie boeken geen kamers in een huis waar ook anderen logeren. Jullie huren de hele plek — het huis, het omheinde terrein, de sauna, het paviljoen en de vuurplaats. <span class="vr-sm-hide">Geen receptie, geen vreemden aan het ontbijt, geen wachten tot de sauna vrij is.</span>',
      stats: [
        { num: '{pozemek} m²', label: 'omheind terrein, alleen voor jullie groep' },
        { num: '1 tafel', label: 'groot genoeg om met de hele groep tegelijk aan te zitten' },
        { num: '1 groep', label: 'er is altijd maar één groep op het terrein, nooit twee tegelijk' },
        { num: '0', label: 'ruimtes die jullie met vreemden delen' },
      ],
    },
    band: { eyebrow: 'Een avond hier' },
    amenities: {
      eyebrow: 'Voorzieningen', title: 'Comfort dat de groep bij elkaar houdt', drop: 'Sleep hier een foto naartoe',
      items: {
        pool:     { tag: 'Wellness', name: 'Verwarmd zwembad met overkapping', desc: 'Een verwarmd zwembad onder een dak — het hele zomerseizoen open, bij elk weer, ook als het regent. Uit het water zo de sauna in.' },
        skiroom:  { tag: 'Skiën', name: 'Skiruimte', desc: 'Een aparte ruimte alleen voor ski’s en schoenen: rekken voor ski’s en snowboards, houders voor skischoenen en een afwasbare vloer. Natte spullen blijven beneden en hoeven niet mee naar de slaapkamers — daar vragen gasten in de winter het vaakst naar.' },
        sauna:    { tag: 'Wellness', name: 'Eigen Finse sauna', desc: 'Een Finse sauna alleen voor jullie groep, met een voorruimte en een douche. Je deelt hem met niemand en er zijn geen tijdsloten.' },
        kitchen:  { tag: 'Samen', name: 'Keuken en een tafel voor iedereen', desc: 'Een volledig uitgeruste keuken en een grote houten tafel waar de hele groep tegelijk aan kan zitten.' },
        firepit:  { tag: 'Buitenleven', name: 'Vuurplaats met schanskorfmuur', desc: 'Een pas aangelegde open vuurplaats waar de hele groep omheen past. Als het donker wordt, licht hij vanzelf op — warmte onder de blote hemel.' },
        altan:    { tag: 'Buitenleven', name: 'Groot paviljoen met twee grills', desc: 'Een overdekte zitplek met twee grote elektrische grills en een tafel waar iedereen tegelijk aan past. Onder het dak blijf je droog, of het nu regent of sneeuwt.' },
        hriste:   { tag: 'Voor gezinnen', name: 'Speeltuin', desc: 'Klimrekken, een glijbaan, schommels en touwelementen, plus een trampoline en tafeltennis. De kinderen hebben hun eigen hoek, goed te zien vanuit het paviljoen.' },
        billiard: { tag: 'Binnen', name: 'Biljart', desc: 'Een biljarttafel in het appartement Suite — voor een luie middag of een toernooi na het eten.' },
        lounge:   { tag: 'Binnen', name: 'Woongedeelte van de Suite', desc: 'Een lange bank onder de balken en een grote tafel — het appartement Suite heeft zijn eigen ruimte om samen te zitten.' },
      },
    },
    bedrooms: {
      eyebrow: 'Interieur',
      title: 'Het huis van binnen',
      note: '{loznice} slaapkamers, {koupelny} badkamers, een grote keuken, sauna en wellness — bekijk het hele huis op foto’s.',
      noBunk: 'Geen stapelbedden — rustiger slapen, ook ideaal voor ouders met kleine kinderen.',
      rooms: [
        { name: 'Appartement Suite', cap: 'tot 10 gasten', beds: '3 slaapkamers met tweepersoonsbedden, 2 eenpersoonsbedden en 1 bed met onderschuifbed · eigen keuken en biljarttafel · badkamer' },
        { name: 'Kamer 1', cap: '2 gasten', beds: 'Tweepersoonsbed · badkamer' },
        { name: 'Kamer 2', cap: 'tot 4 gasten', beds: 'Tweepersoonsbed en 2 losse bedden (waarvan één een volwaardig bijzetbed) · badkamer' },
        { name: 'Kamer 3', cap: 'tot 4 gasten', beds: 'Tweepersoonsbed en 2 losse bedden (waarvan één een volwaardig bijzetbed) · badkamer' },
        { name: 'Kamer 4', cap: '2 gasten', beds: 'Tweepersoonsbed · badkamer' },
      ],
    },
    interior: {
      hint: 'Sleep met muis of vinger · tik om te vergroten',
      open360: 'Openen in de 360°-rondleiding door het huis',
      showOnPlan: 'Toon op de plattegrond',
      rosterTitle: 'Waar jullie slapen',
      rosterNote: '{luzka} bedden — {luzkaDetail} bijzetbedden. Het overzicht waarmee jullie de groep over de kamers verdelen.',
      items: { kitchen: 'Keuken & eetkamer', suite: 'Appartement Suite', room1: 'Kamer 1', room2: 'Kamer 2', room3: 'Kamer 3', room4: 'Kamer 4', sauna: 'Finse sauna', wellness: 'Wellness & douche', bath: 'Douche bij de sauna', bath2: 'Badkamer – Kamer 2', bath3: 'Badkamer – Kamer 3', bath4: 'Badkamer – Kamer 4' },
    },
    plan: {
      eyebrow: 'Plattegrond',
      title: 'Waar je alles vindt',
      note: 'Tik op een ruimte — dan laten we je de foto’s zien. Bovenaan wissel je van verdieping.',
      hint: 'Tik op een ruimte met een naam om de foto’s te openen · bovenaan wissel je van verdieping',
      levelsLabel: 'Verdiepingen',
      floors: { basement: 'Souterrain', ground: 'Begane grond', floor1: 'Eerste verdieping', attic: 'Zolder' },
      r: {
        hall: 'Entreehal', corridor: 'Gang', stairs: 'Trap', storage: 'Berging',
        kitchen: 'Keuken & eetkamer', bath: 'Badkamer', wc: 'Toilet',
        room1: 'Kamer 1', room2: 'Kamer 2', room3: 'Kamer 3', room4: 'Kamer 4',
        sauna: 'Sauna & wellness', ski: 'Skiruimte', boiler: 'Technische ruimte',
        aptLiving: 'Appartement — woongedeelte', aptKitchen: 'Keuken appartement',
        aptHall: 'Gang appartement', aptBath: 'Badkamer appartement', aptWc: 'Toilet appartement',
        aptBedA: 'Appartement — slaapkamer A', aptBedB: 'Appartement — slaapkamer B', aptBedC: 'Appartement — slaapkamer C',
      },
      open: 'Foto’s openen',
      orient: 'Indicatieve plattegrond',
    },
    ohniste: {
      eyebrow: 'Nieuw middelpunt', caption: 'Detail van de vuurplaats en de schanskorfmuur',
      title: 'Een vuurplaats met schanskorfmuur die ’s avonds tot leven komt',
      body: 'De pas aangelegde open vuurplaats is groot genoeg voor de hele groep. Een massieve schanskorfmuur vormt er één geheel mee en wordt automatisch verlicht zodra het donker wordt — de lampen gaan vanzelf aan en uit. Het hart van de avonden onder de blote hemel.',
    },
    skupina: {
      eyebrow: 'Jullie groep, hoe groot ook',
      big: 'Zes vrienden op de motor, of een reünie van tweeëntwintig. Er is altijd plek voor het hele gezelschap.',
      desc: 'Het draait niet om het aantal. Er slapen hier comfortabel tot {maxHostu} mensen, maar een gezin, een vriendengroep of een kleinere groep past er net zo goed — het hele huis en terrein zijn altijd alleen van jullie.',
    },
    ski: {
      eyebrow: 'Skiën · SkiResort Černá hora – Pec',
      title: 'Skiën vanaf hier',
      note: 'We vermelden alleen wat niet per seizoen verandert. Prijzen, dienstregelingen en openingstijden vind je bij de exploitant.',
      local: {
        tag: '1,9 km van het huis',
        name: 'Een skigebied in Svoboda nad Úpou zelf',
        desc: 'De dichtstbijzijnde pistes liggen niet ‘ergens in de bergen’ — ze liggen in hetzelfde stadje als het huis. Vijf minuten met de auto, nog geen half uur te voet. Het is het kleinste gebied van het resort, en juist daarom geschikt voor kinderen en beginners, terwijl de rest van de groep naar de grote hellingen gaat.',
        specs: [
          'blauwe (makkelijke) pistes, elk zo’n 350 m',
          'sleepliften — een kabelbaan is er niet',
          'met de auto vanaf het huis — 1,9 km over de weg',
        ],
        school: 'In het gebied vind je een skischool, materiaalverhuur en een lopende band voor kinderen.',
        snow: 'Eerlijk gezegd: dit is het laagst gelegen gebied van het resort (zo’n 530–600 m), dus het staat of valt met sneeuw en kunstsneeuw, en het seizoen is hier meestal korter dan hoger in de bergen. Kijk eerst of het open is voordat jullie er een heel verblijf omheen plannen.',
      },
      resorts: {
        title: 'Eén skipas, meerdere gebieden',
        lead: 'Het huis ligt in het gebied van SkiResort ČERNÁ HORA – PEC, waar volgens de exploitant één skipas geldt voor meerdere skigebieden. Rijtijden vanuit Svoboda nad Úpou:',
      },
      rows: {
        cernaHora: 'het grootste gebied van het resort',
        velkaUpa: 'kinderpark bij het dalstation van de lift',
        cernyDul: 'bergovergang over een zadel — bochtige weg, reken op extra tijd',
        pec: 'het op één na grootste gebied, pistes van elk niveau',
        malaUpa: 'andere exploitant — check of je skipas er geldig is',
      },
      notes: {
        connect: { t: 'De gebieden zijn niet via pistes verbonden',
          b: 'Verwacht geen aaneengesloten skigebied. De enige verbinding op ski’s is de SkiTour van de Černá hora naar Pec — die werkt maar in één richting en op twee van de vier stukken trekt een pistenbully je mee; terug ga je met de skibus. Tussen de andere gebieden rijd je met de auto of neem je de skibus; wat ze verbindt, is de gezamenlijke skipas.' },
        skibus: { t: 'Skiën kan ook zonder auto',
          b: 'De skibus op de hoofdlijn van het SkiResort stopt in Svoboda nad Úpou zelf — onder meer bij Maršov II, Maršov I, Sokolovna, het busstation en Hotel PROM. Het aantal lijnen en de vervoersvoorwaarden veranderen per seizoen, dus check ze bij de exploitant.' },
        evening: { t: 'Avondskiën',
          b: 'In het seizoen kan dat op verlichte pistes; de langste daarvan is de Protěž op de Černá hora — volgens de exploitant 1,6 km. De precieze dagen en tijden wisselen, dus kijk voor het actuele schema bij de exploitant.' },
      },
      plan: {
        title: 'Als er niet geskied wordt',
        lead: 'In een grotere groep is er altijd wel iemand die niet skiet — en van zeven nachten zijn er realistisch gezien vier of vijf skidagen. Dit is de rest van het programma.',
        tiles: [
          { n: 'Aquacentrum Janské Lázně', m: 'binnenzwembad, op loopafstand' },
          { n: 'Langlaufloipes', m: 'startpunten bij de Černá hora, ≈ 4 km met de auto' },
          { n: 'Glasblazerij Harrachov', m: 'rondleiding binnen in de warmte, ≈ 50 min met de auto' },
          { n: 'Fort Stachelberg', m: 'ondergrondse vestingwerken bij Trutnov' },
          { n: 'Waterpark Karpacz (PL)', m: 'groot overdekt waterpark, ≈ 45 min met de auto' },
        ],
      },
      cta: 'Winteruitstapjes in de planner',
      ctaSub: 'Kaart, filters en een tip voor een bepaalde dag — zonder aanmelden.',
    },
    lokalita: {
      eyebrow: 'Ligging · Svoboda nad Úpou',
      title: 'In de bergen, niet aan het eind van de wereld.',
      lead: 'We zitten in Svoboda nad Úpou, 150 meter van het centrum — winkel, restaurant, trein en bus zijn allemaal op loopafstand. En naar de Sněžka is het twintig minuten met de auto.',
      leadWinter: 'De skibus naar SkiResort Černá hora–Pec stopt 200 meter van de poort — je komt bij de liften zonder auto en zonder een parkeerplek te zoeken. De auto kan dan de hele week op het terrein blijven staan. Actuele tarieven en dienstregelingen vind je bij de exploitant.',
      doorstepSummer: [
        { num: '150 m', label: 'naar het centrum van Svoboda — winkel, restaurant en station te voet' },
        { num: '20 min', label: 'met de auto naar de Sněžka — omhoog met de kabelbaan of op eigen kracht' },
        { num: '4 km', label: 'Janské Lázně — het boomkroonpad en de gondelbaan naar de Černá hora' },
        { num: '11 km', label: 'Trutnov — openluchtzwembad, klimwand en grote winkels' },
      ],
      doorstep: [
        { num: '150 m', label: 'naar het centrum van Svoboda — zo’n twee minuten lopen' },
        { num: '200 m', label: 'naar de skibushalte — nog geen drie minuten lopen' },
        { num: '2 uur', label: 'ongeveer vanuit Praag en vanuit Wrocław, drie vanuit Dresden' },
        { num: '4 km', label: 'naar de pistes van de Černá hora — de skibus stopt bij het huis' },
      ],
      mapTitle: ['{n} uitgeprobeerd uitstapje in drie kringen', '{n} uitgeprobeerde uitstapjes in drie kringen'],
      mapNote: 'De afstanden op de kaart kloppen met de werkelijkheid; het terrein is met de hand getekend. De cirkel rond de villa heeft een straal van drie kilometer hemelsbreed.',
      legend: '◆ Villa Rudolf · ○ op loopafstand · ┄ de Poolse grens · tijden en afstanden gelden over de weg',
      mapAlt: 'Een met de hand getekende kaart van de omgeving: Villa Rudolf in Svoboda nad Úpou, de Sněžka, Janské Lázně, Pec pod Sněžkou, Trutnov en de Poolse grens.',
      rings: [
        { name: 'Te voet vanaf de poort', count: ['{n} bestemming', '{n} bestemmingen'],
          body: 'Janské Lázně en het boomkroonpad, het binnenzwembad Aquacentrum, wandelen met lama’s op een familieboerderij, het boerderijpark Muchomůrka, de sprookjestentoonstelling Do Krakonošova, avonturengolf en een schietbaan. Voor geen van alle heb je een auto nodig.',
          link: 'Bekijk in de planner →' },
        { name: 'Tot 30 minuten met de auto', count: ['{n} bestemming', '{n} bestemmingen'],
          body: 'De Sněžka met de kabelbaan of te voet, de Černá hora met de gondelbaan, Obří důl zelfs met een kinderwagen, de rodelbaan in Pec, uitkijktorens, het beukenoerbos van Rýchory, het openluchtzwembad en de klimwand in Trutnov.',
          link: 'Bekijk in de planner →' },
        { name: 'Een hele dag uit', count: ['{n} bestemming', '{n} bestemmingen'],
          body: 'De rotsstad Adršpach, Safaripark Dvůr Králové, de glasblazerij van Harrachov met de watervallen van de Mumlava, en het waterpark Tropikana in het Poolse Karpacz — neem daar voor iedereen een identiteitsbewijs mee, ook voor de kinderen.',
          link: 'Bekijk in de planner →' },
      ],
      arrive: [
        { id: 'praha', k: 'Praag', v: 'ongeveer 2 uur met de auto' },
        { id: 'wroclaw', k: 'Wrocław (PL)', v: 'ongeveer 2 uur met de auto' },
        { id: 'dresden', k: 'Dresden', v: 'ongeveer 3 uur met de auto' },
        { id: 'train', k: 'Met de trein', v: 'station Svoboda nad Úpou, dan een kort stukje lopen' },
        { id: 'bus', k: 'Met de bus', v: 'halte in het stadje, dan een kort stukje lopen' },
        { id: 'skibus', k: 'Skibus', v: 'halte 200 m van de poort; check de tarieven bij de exploitant' },
        { id: 'parking', k: 'Parkeren', v: 'op het terrein zelf, achter de poort' },
      ],
      arriveTransitWinter: { id: 'transit', k: 'Trein & bus', v: 'station en halte in het stadje, dan een kort stukje lopen' },
      arriveCarSummer: { id: 'car', k: 'Met de auto', v: 'ongeveer 2 uur vanuit Praag en Wrocław, 3 vanuit Dresden' },
      mapLabels: {
        villa: 'Villa Rudolf', villaSub: 'Svoboda nad Úpou',
        snezka: 'Sněžka', snezkaMeta: '1603 m',
        pec: 'Pec pod Sněžkou', pecMeta: '13 km',
        cernaHora: 'Černá hora', cernaHoraMeta: 'pistes 4 km',
        janskeLazne: 'Janské Lázně', janskeLazneMeta: '4 km',
        trutnov: 'Trutnov', trutnovMeta: '11 km',
        hmarsov: 'Horní Maršov', obriDul: 'Obří důl', rychory: 'Rýchory', mladeBuky: 'Mladé Buky',
        upa: 'Úpa', polsko: 'POLEN', ring: 'OP LOOPAFSTAND',
        praha: 'Praag ≈ 2 uur', vratislav: 'Wrocław ≈ 2 uur', drazdany: 'Dresden ≈ 3 uur',
        adrspach: 'Rotsstad Adršpach 45 min', safari: 'Safaripark Dvůr Králové 30 min',
        scale: '0 — 2 km', north: 'N',
      },
    },
    tour: {
      eyebrow: 'Binnen & buiten',
      title: 'Kijk rond, binnen en buiten — helemaal in 360°',
      hint: 'Pak vast en sleep met muis of vinger. Onderaan wissel je van ruimte; de scènes wisselen ook vanzelf.',
      drag: 'Pak vast om rond te kijken',
      scenes: [
        { name: 'Besneeuwd erf', desc: 'Het erf na flinke sneeuwval — een vrijgereden spoor tussen sparren vol sneeuw, ijspegels langs het dak en plek om met de hele groep te parkeren.' },
        { name: 'Entreehal', desc: 'De entreehal met grijs stucwerk, een hoog schoenenrek en een spiegel — van hieruit kom je in de eetkamer en in de kamers op de begane grond.' },
        { name: 'Voordeur en trap', desc: 'Uitzicht vanaf de voordeur: een paar treden naar de hal met het schoenenrek en de trap naar de eerste verdieping.' },
        { name: 'Grote keuken & eetkamer', desc: 'De gezamenlijke keuken met een lange houten tafel voor de hele groep, een vliegtuigschilderij over de hele muur, een keukenblok en grote ramen naar de tuin — het hart van het huis, waar iedereen samenkomt.' },
        { name: 'Kamer 1 (2 bedden)', desc: 'Een tweepersoonsbed met verlicht hoofdbord, gespikkeld behang met vier schilderijen, een bureau en een erker met drie ramen naar de tuin. Eigen badkamer.' },
        { name: 'Kamer 1 — badkamer', desc: 'De badkamer van Kamer 1 — douchecabine, wastafel met spiegelkast en een toilet.' },
        { name: 'Kamer 2 (3+1 bedden)', desc: 'Een tweepersoonsbed en een eenpersoonsbed met een zesdelig schilderij erboven, grijs geweven behang achter het verlichte hoofdbord, een bureau en twee ramen. Eigen badkamer ernaast.' },
        { name: 'Kamer 2 — badkamer', desc: 'De badkamer van Kamer 2 — een kwartronde douchecabine, een wastafel op een houten badmeubel met spiegel, een toilet en een handdoekradiator.' },
        { name: 'Kamer 3 (3+1 bedden)', desc: 'Een tweepersoonsbed en een eenpersoonsbed, zes schilderijen en goudkleurig behang met bladmotief achter het verlichte hoofdbord. Eigen badkamer, direct vanuit de kamer.' },
        { name: 'Kamer 3 — schilderijen boven het bed', desc: 'Dezelfde Kamer 3 van dichtbij: zes schilderijen boven het eenpersoonsbed, een tafeltje met een orchidee en het raam naar de tuin.' },
        { name: 'Kamer 3 — badkamer', desc: 'De badkamer van Kamer 3 — douchecabine, wastafel en een raam naar de tuin.' },
        { name: 'Overloop eerste verdieping', desc: 'De overloop van de hoofdtrap met grijs stucwerk, inbouwkasten en drie ramen — van hier gaan deuren naar een kamer en naar het appartement Suite.' },
        { name: 'Kamer 4 (2 bedden)', desc: 'Een tweepersoonsbed in een gewelfde nis tussen houten stijlen, schilderijen, een bureau en een raam met houten vensterbank. Eigen badkamer.' },
        { name: 'Kamer 4 — bureau en schilderijen', desc: 'Dezelfde Kamer 4 vanaf het bureau: de grote schilderijen van dichtbij, het bed in de nis en het raam met gordijnen.' },
        { name: 'Kamer 4 — badkamer', desc: 'De badkamer van Kamer 4 — douchecabine, wastafel, toilet en een wasmachine.' },
        { name: 'Suite — woongedeelte', desc: 'De eigen woonkamer van het appartement Suite: een grote tafel, een lange bank onder de balken, een tv en de trap naar de slaapkamers op zolder.' },
        { name: 'Suite — biljart', desc: 'Het woongedeelte van de Suite met de biljarttafel, daarachter de lange bank en de trap naar de zolder.' },
        { name: 'Suite — keuken', desc: 'De eigen, volwaardige keuken van de Suite, met oven, vaatwasser en compleet servies — het appartement is zelfstandig en hoeft de grote keuken niet te delen.' },
        { name: 'Suite — slaapkamer A', desc: 'De eerste van de drie slaapkamers van de Suite, op de eerste verdieping: een tweepersoonsbed, schilderijen aan de muren en geometrisch behang achter het verlichte hoofdbord.' },
        { name: 'Suite — badkamer', desc: 'De eigen badkamer van de Suite op de eerste verdieping — een glazen douchecabine, een wastafelmeubel met spiegelkast en een raam naar de besneeuwde tuin. De tegels in houtlook passen bij de rest van het appartement.' },
        { name: 'Suite — toilet', desc: 'Het aparte toilet van de Suite — een hangtoilet met een houten wandaccent, een klein raam en een radiator. Los van de badkamer, zodat het appartement niets hoeft te delen.' },
        { name: 'Zolder — overloop van de Suite', desc: 'De overloop boven aan de zoldertrap van de Suite, onder de schuine plafonds — een houten trapleuning, een dakraam met uitzicht op de besneeuwde bergen en deuren naar de twee zolderslaapkamers.' },
        { name: 'Suite — slaapkamer B', desc: 'Een zolderslaapkamer van de Suite — een tweepersoonsbed en een eenpersoonsbed met onderschuifbed onder het schuine plafond, een ladekast en een nachtkastje. Hierdoor komt de Suite op 10 bedden.' },
        { name: 'Suite — slaapkamer C', desc: 'De grootste zolderslaapkamer van de Suite: een tweepersoonsbed en twee eenpersoonsbedden onder het schuine plafond, en een dakkapel.' },
        { name: 'Wellness bij de sauna', desc: 'De voorruimte van de sauna — een bank om af te koelen, een douche en de deur naar de Finse sauna. Helemaal voor jullie alleen.' },
        { name: 'In de sauna', desc: 'Binnen in de verwarmde Finse sauna — banken van licht hout en de kachel.' },
        { name: 'Skiruimte', desc: 'Een eigen skiruimte beneden — rekken voor ski’s en snowboards en houders voor skischoenen. De spullen blijven hier beneden in plaats van in de slaapkamers.' },
        { name: 'De tuin in de winter', desc: 'De besneeuwde tuin, vanaf het paviljoen terug naar het huis — hoge sparren, platgelopen paadjes en de bergen boven de daken.' },
        { name: 'Het paviljoen met de grills', desc: 'Hetzelfde paviljoen als in de zomer, maar dan onder de sneeuw: een stevig dak van massief hout, twee grote elektrische grills en open zijden naar de tuin.' },
      ],
      scenesSummer: [
        { name: 'Aankomst bij de villa', desc: 'De parkeerplaats achter de poort, met plek voor de hele groep, en het huis aan het eind van de oprit tussen hoge bomen.' },
        { name: 'Tuin en zwembad', desc: 'Zicht over het gazon op het huis, het zwembad met overkapping en een rij ligbedden, en de vuurplaats van schanskorven onder aan de helling.' },
        { name: 'Het zwembad met overkapping', desc: 'Het verwarmde zwembad met overkapping en een rij ligbedden, vlak bij het huis, met rondom jullie eigen gazon.' },
        { name: 'Het houten terras', desc: 'Een terras van eikenhout boven de schanskorfmuur — een tafel voor de hele groep, met uitzicht op het paviljoen en de bergen.' },
        { name: 'Het paviljoen met de grills', desc: 'Onder een stevig dak van massief hout: de lange tafel, twee grote elektrische grills en open zijden naar de tuin.' },
        { name: 'De speeltuin', desc: 'Een klimrek, een glijbaan, schommels en touwelementen in het zicht van het huis — de kinderen hebben hun eigen hoek binnen het terrein.' },
        { name: 'De vuurplaats ’s avonds', desc: 'Als de zon onder is, lichten de schanskorven en de treden vanzelf op — stoelen rond de vuurplaats en daarachter het verlichte zwembad.' },
      ],
      groupsLabel: 'Scènegroepen', groupAll: 'Alles',
      stripLabel: 'Scènes van de 360°-rondleiding', stripPrev: 'Vorige miniaturen', stripNext: 'Volgende miniaturen',
      groups: { ground: 'Begane grond', floor1: 'Eerste verdieping', floor2: 'Zolder', basement: 'Souterrain', extSummer: 'Buiten — zomer', extWinter: 'Buiten — winter' },
      backPhotos: 'Terug naar de foto’s ({room})', backPlan: 'Terug naar de plattegrond', backClose: 'Sluiten',
    },
    gallery: { eyebrow: 'Foto’s', title: 'Huis, terrein, omgeving', note: 'Alle foto’s ({n}) · klik om te vergroten' },
    vylety: {
      eyebrow: 'Uitstapjesplanner', title: 'De bergen beginnen bij de voordeur', note: 'We kiezen per seizoen · {n} uitgeprobeerde bestemmingen binnen een uur van het huis.', drop: 'Hier komt een foto van een uitstapje', cta: 'Open de uitstapjesplanner', ctaSub: 'Zonder aanmelden. Kaart, filters en een tip voor een bepaalde dag.',
      items: [
        { tag: 'Het hele jaar', name: 'Sněžka', desc: 'De hoogste berg van Tsjechië — te voet over de kammen, of met de kabelbaan vanuit Pec pod Sněžkou.' },
        { tag: 'Wandelen', name: 'Kamwandelingen & watervallen', desc: 'Gemarkeerde routes, van makkelijke rondjes tot dagtochten. De waterval van de Mumlava is ook met kinderen goed te doen.' },
        { tag: 'Rustig aan', name: 'Hoogveen op de Černá hora', desc: 'Vlonderpaden over een hoogveen op de Černá hora. Omhoog met de gondelbaan, dan een vlakke wandeling.' },
        { tag: 'Met kinderen', name: 'Het boomkroonpad', desc: 'Een uitkijkpad boven Janské Lázně — in de kring van bestemmingen die je zonder auto bereikt.' },
      ],
    },
    book: {
      summary: 'Jullie verblijf', pick: 'Kies jullie periode in de kalender',
      total: 'Totaal', deposit: '30% aanbetaling',
      cleaning: 'Eindschoonmaak', cityTax: 'Toeristenbelasting',
      depositReq: '%P%% aanbetaling na bevestiging',
      minStay: '%S% verhuren we het huis vanaf %N% nachten. Kies een langere periode.',
      guestMax: 'Maximaal %N% gasten (volwassenen en kinderen samen).',
      pay: 'Aanvraag versturen', stripeNote: 'Deze aanvraag is vrijblijvend — je betaalt nu nog niets. We bevestigen de data persoonlijk en sturen daarna een betaallink voor de aanbetaling.',
      consent: 'Met het versturen van deze aanvraag neem je kennis van onze <a href="/nl/podminky/" target="_blank" rel="noopener">boekingsvoorwaarden en de verwerking van je persoonsgegevens</a>.',
      free: 'Vrij', booked: 'Bezet', chosen: 'Jullie verblijf', checkoutOnly: 'alleen vertrek', demo: 'Voorbeeld van de beschikbaarheid — wordt gekoppeld aan het boekingssysteem',
      availFail: 'De beschikbaarheid kon niet worden geladen.',
      priceHeading: 'Prijslijst', pricePerNight: '/ nacht', priceMin: 'min.',
      weekendRate: 'Weekendprijs',
      priceSummerFull: 'De zomer van %Y% is bijna volgeboekt — er zijn nog maar een paar data vrij.',
      priceMinN: 'min. %N%', priceHolidayMin: 'tijdens feestdagen %N%',
      priceLevels: {
        mimo: { name: 'Laagseizoen', range: 'alle overige periodes' },
        zimni: { name: 'Winter en feestdagen', range: 'januari tot half maart, Pasen, de dagen rond 1 mei, eind oktober tot begin november' },
        letni: { name: 'Zomer', range: 'eind juni tot begin september' },
        spicka: { name: 'Piekweken winter', range: 'bepaalde weken in februari en begin januari' },
        vanoce: { name: 'Kerst', range: 'de week met kerstavond' },
        silvestr: { name: 'Oud en nieuw', range: 'de week met oudejaarsavond' },
      },
      priceCityTax: 'Toeristenbelasting %A% per volwassene per nacht (kinderen vrijgesteld)',
      pricePet: 'Hond / huisdier %P% per verblijf',
      priceBond: 'Borg %B% (terugbetaalbaar) — de eindschoonmaak wordt ermee verrekend',
      petFee: 'Hond / huisdier',
      priceCleaning: 'Eindschoonmaak (eenmalig)', priceDeposit: '%P%% aanbetaling, pas nadat we jullie data hebben bevestigd', priceFxNote: 'bij benadering, betaling in CZK',
      sending: 'Versturen…', prevMonths: 'Vorige maanden', nextMonths: 'Volgende maanden',
      okTitle: 'Aanvraag ontvangen',
      okBody: 'We reageren binnen 24 uur. Je betaalt nog niets — we bevestigen de data persoonlijk per e-mail.',
      okAgain: 'Nog een aanvraag versturen',
      errRequired: 'Vul je e-mailadres in en kies een geldige periode.',
      errEmail: 'Controleer je e-mailadres.',
      errRate: 'We hebben te veel aanvragen ontvangen. Probeer het later opnieuw of stuur ons een e-mail.',
      errGeneric: 'Versturen is niet gelukt. Probeer het opnieuw of mail ons op rezervace@villarudolf.com.',
    },
    video: { eyebrow: 'Video', title: 'Bekijk de villa op video', note: 'De video speelt vanzelf af, zonder geluid. De ondertitels zitten in het beeld; het geluid zet je aan met de knop en via de tijdlijn spring je naar een ander moment.', summer: 'Huis, tuin, zwembad & aankomst', winter: 'Rondleiding door het huis, sauna & skibus', start: 'Video afspelen', soundOn: 'Geluid aan', soundOff: 'Geluid uit', onYoutube: 'Bekijken op YouTube' },
    share: { eyebrow: 'Het leven in de villa', title: 'Zo ziet het er bij ons echt uit', body: 'Kijk mee in het dagelijkse leven van de villa op ons Instagram-account — de wisseling van de seizoenen, avonden bij het vuur en momenten van onze gasten. En als jullie bij ons zijn geweest, tag dan @villarudolfretreat en #villarudolf, zodat anderen jullie foto’s ook zien.', ig: 'Volg ons op Instagram' },
    cta: {
      eyebrow: 'Reserveren', title: 'Boek het hele huis voor jullie groep',
      body: 'Kies aankomst en vertrek in de kalender, bekijk de prijsopbouw en stuur ons een vrijblijvende aanvraag. We bevestigen jullie data persoonlijk.',
      lblAdults: 'Volwassenen', lblChildren: 'Kinderen', lblPets: 'Huisdieren',
      lblName: 'Naam', phName: 'Je naam',
      lblEmail: 'E-mail', phEmail: 'naam@email.nl',
      lblPhone: 'Telefoon / WhatsApp', phPhone: '+420… (optioneel)',
      lblMessage: 'Bericht aan de gastheer', phMessage: 'Alles wat we moeten weten — aantal kinderen, aankomsttijd, wensen… (optioneel)',
    },
    mail: { subject: 'Villa Rudolf — aanvraag voor een verblijf', dates: 'Periode', nights: 'Nachten', breakdown: 'Prijsopbouw', cleaning: 'Eindschoonmaak', cityTax: 'Toeristenbelasting', guests: 'Gasten', adults: 'Volwassenen', children: 'Kinderen', pets: 'Huisdieren', total: 'Totaal', deposit: '30% aanbetaling (na bevestiging)', from: 'E-mailadres', phone: 'Telefoon / WhatsApp', greeting: 'Hallo, ik wil graag een verblijf in Villa Rudolf aanvragen voor deze periode:' },
    footer: { tagline: 'Een privévilla voor grote groepen in het hart van het Reuzengebergte.', langLabel: 'Taal', contact: 'Contact', rights: '© 2026 Villa Rudolf', social: 'Volg ons', host: 'Pavel — jullie gastheer', region: 'Reuzengebergte, Tsjechië', formerly: 'Voorheen Rudolfův dvůr.', terms: 'Boekingsvoorwaarden & privacy', guide: 'Uitstapjesplanner', faq: 'Veelgestelde vragen', proKoho: 'Voor wie' },
    /* Lišta „tahle stránka je i v …" (langSuggest) — text v jazyce, KTERÝ se nabízí. */
    langbar: { text: 'Deze pagina is ook beschikbaar in het Nederlands.', go: 'Nederlands' },
    prebook: {
      title: 'Goed om te weten voordat je boekt', link: 'Alle praktische info →',
      facts: [
        { k: 'Capaciteit', v: '{minHostu}–{maxHostu} gasten in {loznice} slaapkamers' },
        { k: 'Prijs', v: 'Het hele huis vanaf {cenaOd} per nacht' },
        { k: 'Privacy', v: 'Het hele huis en terrein, alleen voor jullie groep' },
        { k: 'Inchecken / uitchecken', v: 'Inchecken vanaf 15.00 uur · uitchecken uiterlijk 10.00 uur' },
        { k: 'Huisdieren', v: 'Honden welkom — {petFee} per verblijf, per dier' },
        { k: 'Parkeren', v: 'Gratis, op het terrein zelf, achter de poort' },
        { k: 'Skiën', v: 'Pistes in Svoboda zelf · gratis skibus op 200 m van de poort' },
        { k: 'Internet', v: 'Snelle wifi in het huis en op het hele terrein' },
      ],
    },
  },

  fr: {
    photoSoon: 'Photo à venir',
    meta: {
      title: 'Villa Rudolf – toute la maison pour {minHostu} à {maxHostu} personnes, {loznice} chambres | Monts des Géants (Krkonoše)',
      desc: 'La maison entière et son terrain, rien que pour votre groupe de {minHostu} à {maxHostu} personnes, à Svoboda nad Úpou, dans les Monts des Géants. {loznice} chambres, {koupelny} salles de bains, {pozemek} m² de terrain, sauna, local à skis. Ski et piscine selon la saison.',
      locale: 'fr_FR',
    },
    nav: { dum: 'La maison', loznice: 'Intérieur', lyzovani: 'Ski', vybaveni: 'Équipements', galerie: 'Galerie', ohniste: 'Coin feu', lokalita: 'Emplacement', vylety: 'Excursions', info: 'Infos pratiques', cta: 'Réserver' },
    aria: { sections: 'Sections', season: 'Saison', menu: 'Menu', close: 'Fermer', interior: 'Intérieur — faites défiler les photos, touchez pour agrandir', prev: 'Précédent', next: 'Suivant', prevMonths: 'Mois précédents', nextMonths: 'Mois suivants', gallery: 'Galerie' },
    hero: {
      eyebrow: 'Toute la maison, rien que pour votre groupe · Monts des Géants',
      eyebrowWinter: 'Le ski à deux pas · Monts des Géants',
      h1: 'Une villa privée dans les Monts des Géants (Krkonoše) pour {minHostu} à {maxHostu} personnes',
      sub: 'Tout le domaine — la maison et son vaste terrain — est <em>rien qu’à vous</em>.',
      subWinter: 'Le ski à deux pas — <em>skibus près de la maison</em>, Černá hora à 4 km.',
      ctaSec: 'Découvrir la maison', badge: 'Dates libres 2026', video: 'Lire la vidéo',
      summer: 'Été', winter: 'Hiver',
      nightLine: 'La nuit est tombée. Le coin feu, le mur en gabions et la piscine se sont allumés tout seuls — ici, la soirée ne fait que commencer.',
    },
    facts: {
      loznice:        { k: '{loznice}', v: 'chambres' },
      koupelny:       { k: '{koupelny}', v: 'salles de bains et WC' },
      luzka:          { k: '{luzka}', v: 'couchages — {luzkaDetail} d’appoint' },
      plocha:         { k: '{plocha} m²', v: 'surface habitable' },
      wellnessSummer: { k: 'Piscine + sauna', v: 'piscine couverte et chauffée, sauna privé' },
      wellnessWinter: { k: 'Sauna + local à skis', v: 'sauna privé, local à skis dans la maison' },
      parking:        { k: 'Parking privé', v: 'sur le terrain, juste à l’entrée, derrière votre propre portail' },
    },
    ratings: { eyebrow: 'Avis des voyageurs', reviewsWord: 'avis', verified: 'vérifié le' },
    direct: {
      badge: '<b>Réservation directe = meilleur prix.</b> 5 % moins cher qu’en passant par les plateformes. Un contact personnel et des conditions d’annulation équitables.',
      book: '<b>Réservation directe = meilleur prix.</b> 5 % moins cher qu’en passant par les plateformes. Un contact personnel et des conditions d’annulation équitables.',
      sidebar: 'Réservation directe — 5 % moins cher qu’en passant par les plateformes.',
    },
    statement: {
      eyebrow: 'Tout le domaine, rien que pour vous',
      title: 'Passé le portail, vous êtes entre vous.',
      lead: 'Vous ne réservez pas de chambres dans une maison où logent aussi d’autres personnes. Vous prenez tout le domaine — la maison, le parc clôturé, le sauna, l’abri couvert et le coin feu. <span class="vr-sm-hide">Pas de réception, pas d’inconnus au petit-déjeuner, pas besoin d’attendre que le sauna se libère.</span>',
      stats: [
        { num: '{pozemek} m²', label: 'de parc clôturé, rien que pour votre groupe' },
        { num: '1 table', label: 'assez grande pour que tout le monde s’y assoie en même temps' },
        { num: '1 groupe', label: 'toujours un seul sur le domaine, jamais deux à la fois' },
        { num: '0', label: 'espace partagé avec des inconnus' },
      ],
    },
    band: { eyebrow: 'Une soirée ici' },
    amenities: {
      eyebrow: 'Équipements', title: 'Un confort qui rassemble tout le groupe', drop: 'Déposez une photo ici',
      items: {
        pool:     { tag: 'Bien-être', name: 'Piscine couverte et chauffée', desc: 'Une piscine chauffée, sous un toit — ouverte pendant toute la saison d’été, par tous les temps, même quand il pleut. Après la baignade, direction le sauna.' },
        skiroom:  { tag: 'Ski', name: 'Local à skis', desc: 'Une pièce à part, rien que pour les skis et les chaussures : des râteliers pour les skis et les snowboards, des supports pour les chaussures et un sol lavable. Le matériel mouillé reste en bas et ne monte jamais dans les chambres — en hiver, c’est la question qu’on nous pose le plus souvent.' },
        sauna:    { tag: 'Bien-être', name: 'Sauna finlandais privé', desc: 'Un sauna finlandais rien que pour votre groupe, avec vestiaire et douche. Pas de partage, pas de créneaux horaires.' },
        kitchen:  { tag: 'Ensemble', name: 'Cuisine et table pour tout le groupe', desc: 'Une cuisine entièrement équipée et une grande table en bois où tout le groupe s’installe en même temps.' },
        firepit:  { tag: 'Vie au grand air', name: 'Coin feu avec mur en gabions', desc: 'Un coin feu ouvert, tout juste terminé, où tout le groupe trouve sa place. À la nuit tombée, il s’éclaire tout seul — de la chaleur à la belle étoile.' },
        altan:    { tag: 'Vie au grand air', name: 'Grand abri couvert avec deux barbecues', desc: 'Un coin repas couvert avec deux grands barbecues électriques et une table assez grande pour tout le monde à la fois. Le toit tient bon, qu’il pleuve ou qu’il neige.' },
        hriste:   { tag: 'Pour les familles', name: 'Aire de jeux', desc: 'Des jeux d’escalade, un toboggan, des balançoires et des jeux de cordes, plus un trampoline et une table de ping-pong. Les enfants ont leur propre coin, visible depuis l’abri couvert.' },
        billiard: { tag: 'À l’intérieur', name: 'Billard', desc: 'Une table de billard dans l’appartement Suite — pour un après-midi tranquille ou un tournoi en soirée.' },
        lounge:   { tag: 'À l’intérieur', name: 'Séjour de la Suite', desc: 'Un long canapé sous les poutres et une grande table — l’appartement Suite a son propre espace pour se retrouver.' },
      },
    },
    bedrooms: {
      eyebrow: 'Intérieurs',
      title: 'À l’intérieur de la maison',
      note: '{loznice} chambres, {koupelny} salles de bains, une grande cuisine, un sauna et un espace bien-être — parcourez toute la maison en photos.',
      noBunk: 'Pas de lits superposés — un sommeil plus paisible, y compris pour les parents de jeunes enfants.',
      rooms: [
        { name: 'Appartement Suite', cap: 'jusqu’à 10 personnes', beds: '3 chambres avec lits doubles, 2 lits simples et 1 lit gigogne · sa propre cuisine et un billard · salle de bains' },
        { name: 'Chambre 1', cap: '2 personnes', beds: 'Lit double · salle de bains' },
        { name: 'Chambre 2', cap: 'jusqu’à 4 personnes', beds: 'Lit double et 2 lits simples (dont un lit d’appoint de taille normale) · salle de bains' },
        { name: 'Chambre 3', cap: 'jusqu’à 4 personnes', beds: 'Lit double et 2 lits simples (dont un lit d’appoint de taille normale) · salle de bains' },
        { name: 'Chambre 4', cap: '2 personnes', beds: 'Lit double · salle de bains' },
      ],
    },
    interior: {
      hint: 'Faites glisser avec la souris ou le doigt · touchez pour agrandir',
      open360: 'Ouvrir dans la visite 360° de la maison',
      showOnPlan: 'Voir sur le plan',
      rosterTitle: 'Où vous dormirez',
      rosterNote: '{luzka} couchages — {luzkaDetail} d’appoint. Le détail pour répartir le groupe dans les chambres.',
      items: { kitchen: 'Cuisine et salle à manger', suite: 'Appartement Suite', room1: 'Chambre 1', room2: 'Chambre 2', room3: 'Chambre 3', room4: 'Chambre 4', sauna: 'Sauna finlandais', wellness: 'Espace bien-être et douche', bath: 'Douche près du sauna', bath2: 'Salle de bains – Chambre 2', bath3: 'Salle de bains – Chambre 3', bath4: 'Salle de bains – Chambre 4' },
    },
    plan: {
      eyebrow: 'Plan de la maison',
      title: 'Où se trouve chaque pièce',
      note: 'Touchez une pièce — nous vous montrons ses photos. Changez d’étage juste au-dessus.',
      hint: 'Touchez une pièce nommée pour voir ses photos · changez d’étage au-dessus',
      levelsLabel: 'Étages de la maison',
      floors: { basement: 'Sous-sol', ground: 'Rez-de-chaussée', floor1: '1er étage', attic: 'Combles' },
      r: {
        hall: 'Hall d’entrée', corridor: 'Couloir', stairs: 'Escalier', storage: 'Débarras',
        kitchen: 'Cuisine et salle à manger', bath: 'Salle de bains', wc: 'WC',
        room1: 'Chambre 1', room2: 'Chambre 2', room3: 'Chambre 3', room4: 'Chambre 4',
        sauna: 'Sauna et bien-être', ski: 'Local à skis', boiler: 'Local technique',
        aptLiving: 'Suite — séjour', aptKitchen: 'Suite — cuisine',
        aptHall: 'Suite — couloir', aptBath: 'Suite — salle de bains', aptWc: 'Suite — WC',
        aptBedA: 'Suite — chambre A', aptBedB: 'Suite — chambre B', aptBedC: 'Suite — chambre C',
      },
      open: 'Voir les photos',
      orient: 'Plan indicatif',
    },
    ohniste: {
      eyebrow: 'Nouvelle pièce maîtresse', caption: 'Détail du coin feu et du mur en gabions',
      title: 'Un coin feu avec mur en gabions qui s’anime le soir',
      body: 'Le coin feu ouvert, tout juste terminé, accueille tout le groupe. Un mur massif en gabions forme un ensemble avec lui et s’éclaire automatiquement à la tombée de la nuit — les lumières s’allument et s’éteignent toutes seules. Le cœur des soirées à la belle étoile.',
    },
    skupina: {
      eyebrow: 'Votre groupe, quelle que soit sa taille',
      big: 'Six amis à moto ou des retrouvailles à vingt-deux. Le lieu accueille toujours toute la bande.',
      desc: 'Ce n’est pas une question de nombre. Jusqu’à {maxHostu} personnes dorment ici confortablement, mais une famille, une bande d’amis ou un groupe plus petit y trouvent tout aussi bien leur place — la maison et tout le terrain sont toujours rien qu’à vous.',
    },
    ski: {
      eyebrow: 'Ski · SkiResort Černá hora – Pec',
      title: 'Skier depuis la villa',
      note: 'Nous ne publions que ce qui ne change pas d’une saison à l’autre. Tarifs, horaires et heures d’ouverture : à consulter auprès de l’exploitant.',
      local: {
        tag: '1,9 km de la maison',
        name: 'Un domaine skiable à Svoboda nad Úpou même',
        desc: 'Les pistes les plus proches ne sont pas quelque part là-haut dans la montagne : elles sont dans la même petite ville que la maison. Cinq minutes en voiture, moins d’une demi-heure à pied. C’est le plus petit domaine du SkiResort, et c’est justement pour ça qu’il convient aux enfants et aux débutants qui découvrent le ski, pendant que le reste du groupe part sur les grandes pistes.',
        specs: [
          'pistes bleues (faciles), d’environ 350 m chacune',
          'téléskis — pas de télésiège ni de télécabine ici',
          'en voiture depuis la maison — 1,9 km par la route',
        ],
        school: 'Sur place : une école de ski, une location de matériel et un tapis roulant pour les enfants.',
        snow: 'Honnêtement : c’est le domaine le plus bas du SkiResort (environ 530–600 m). Il dépend donc entièrement de l’enneigement, naturel et artificiel, et sa saison est souvent plus courte que plus haut en montagne. Avant d’organiser tout votre séjour autour de lui, vérifiez qu’il est ouvert.',
      },
      resorts: {
        title: 'Un seul forfait, plusieurs domaines',
        lead: 'La maison se trouve dans la zone du SkiResort ČERNÁ HORA – PEC, où, selon l’exploitant, un seul forfait est valable dans plusieurs domaines skiables. Temps de trajet en voiture depuis Svoboda nad Úpou :',
      },
      rows: {
        cernaHora: 'le plus grand domaine du SkiResort',
        velkaUpa: 'espace enfants au départ de la remontée',
        cernyDul: 'passage de montagne par un col — route sinueuse, prévoyez de la marge',
        pec: 'le deuxième plus grand domaine, pistes de tous niveaux',
        malaUpa: 'géré par une autre société — vérifiez la validité de votre forfait',
      },
      notes: {
        connect: { t: 'Les domaines ne sont pas reliés par les pistes',
          b: 'Ne vous attendez pas à un domaine d’un seul tenant. La seule liaison à skis est le SkiTour de Černá hora à Pec — il ne fonctionne que dans un sens et, sur deux de ses quatre tronçons, c’est une dameuse qui vous tracte ; le retour se fait en skibus. Entre les autres domaines, on circule en voiture ou en skibus ; ce qui les relie, c’est le forfait commun.' },
        skibus: { t: 'On peut skier sans voiture',
          b: 'La ligne principale de skibus du SkiResort s’arrête à Svoboda nad Úpou même — notamment à Maršov II, Maršov I, Sokolovna, à la gare routière et à l’hôtel PROM. Le nombre de lignes et les conditions de transport changent d’une saison à l’autre : vérifiez-les auprès de l’exploitant.' },
        evening: { t: 'Ski nocturne',
          b: 'En saison, il se pratique sur des pistes éclairées ; la plus longue est la Protěž, sur Černá hora — 1,6 km selon l’exploitant. Les jours et horaires exacts changent : consultez le programme à jour auprès de l’exploitant.' },
      },
      plan: {
        title: 'Quand on ne skie pas',
        lead: 'Dans un grand groupe, il y a toujours quelqu’un qui ne skie pas — et sur sept nuits, on skie en général quatre ou cinq jours. Voici le reste du programme.',
        tiles: [
          { n: 'Aquacentrum Janské Lázně', m: 'piscine intérieure, accessible à pied' },
          { n: 'Pistes de ski de fond', m: 'départs près de Černá hora, ≈ 4 km en voiture' },
          { n: 'Verrerie de Harrachov', m: 'visite au chaud, ≈ 50 min en voiture' },
          { n: 'Fort de Stachelberg', m: 'fortifications souterraines près de Trutnov' },
          { n: 'Parc aquatique de Karpacz (PL)', m: 'grand complexe aquatique couvert, ≈ 45 min en voiture' },
        ],
      },
      cta: 'Les excursions d’hiver dans le planificateur',
      ctaSub: 'Carte, filtres et une idée pour un jour précis — sans inscription.',
    },
    lokalita: {
      eyebrow: 'Emplacement · Svoboda nad Úpou',
      title: 'À la montagne, pas au bout du monde.',
      lead: 'Nous sommes à Svoboda nad Úpou, à 150 mètres du centre — magasin, restaurant, train et bus, tout est accessible à pied. Et la Sněžka est à vingt minutes en voiture.',
      leadWinter: 'Le skibus pour le SkiResort Černá hora–Pec s’arrête à 200 mètres du portail — vous rejoignez les remontées sans voiture et sans chercher de place de parking. La voiture peut ensuite rester garée sur le terrain toute la semaine. Les tarifs et horaires à jour sont publiés par l’exploitant.',
      doorstepSummer: [
        { num: '150 m', label: 'jusqu’au centre de Svoboda — magasin, restaurant et gare à pied' },
        { num: '20 min', label: 'en voiture jusqu’au pied de la Sněžka — on monte en téléphérique ou à pied' },
        { num: '4 km', label: 'Janské Lázně — le Sentier des cimes et la télécabine de Černá hora' },
        { num: '11 km', label: 'Trutnov — piscine en plein air, mur d’escalade et grandes surfaces' },
      ],
      doorstep: [
        { num: '150 m', label: 'jusqu’au centre de Svoboda — environ deux minutes à pied' },
        { num: '200 m', label: 'jusqu’à l’arrêt du skibus — moins de trois minutes à pied' },
        { num: '2 h', label: 'environ depuis Prague et depuis Wrocław, trois depuis Dresde' },
        { num: '4 km', label: 'jusqu’aux pistes de Černá hora — le skibus s’arrête près de la maison' },
      ],
      mapTitle: ['{n} excursion testée, en trois cercles', '{n} excursions testées, en trois cercles'],
      mapNote: 'Les distances sur la carte sont réelles, le relief est dessiné à la main. Le cercle autour de la villa a un rayon de trois kilomètres à vol d’oiseau.',
      legend: '◆ Villa Rudolf · ○ accessible à pied · ┄ frontière polonaise · temps et distances par la route',
      mapAlt: 'Carte des environs dessinée à la main : Villa Rudolf à Svoboda nad Úpou, la Sněžka, Janské Lázně, Pec pod Sněžkou, Trutnov et la frontière polonaise.',
      rings: [
        { name: 'À pied depuis le portail', count: ['{n} lieu', '{n} lieux'],
          body: 'Janské Lázně et le Sentier des cimes, la piscine intérieure Aquacentrum, une balade avec des lamas dans une ferme familiale, la ferme pédagogique Muchomůrka, l’exposition de contes Do Krakonošova, un minigolf aventure et un stand de tir. Tous sont accessibles sans voiture.',
          link: 'Voir dans le planificateur →' },
        { name: 'À moins de 30 minutes en voiture', count: ['{n} lieu', '{n} lieux'],
          body: 'La Sněžka en téléphérique ou à pied, Černá hora en télécabine, Obří důl même avec une poussette, la luge d’été de Pec, des tours panoramiques, la hêtraie primaire de Rýchory, la piscine en plein air et le mur d’escalade de Trutnov.',
          link: 'Voir dans le planificateur →' },
        { name: 'Pour une journée entière', count: ['{n} lieu', '{n} lieux'],
          body: 'Les rochers d’Adršpach, le Safari Park de Dvůr Králové, la verrerie de Harrachov avec les chutes de la Mumlava, et le parc aquatique Tropikana à Karpacz, en Pologne — pour celui-là, emportez les papiers d’identité de tout le monde, enfants compris.',
          link: 'Voir dans le planificateur →' },
      ],
      arrive: [
        { id: 'praha', k: 'Prague', v: 'environ 2 heures en voiture' },
        { id: 'wroclaw', k: 'Wrocław (PL)', v: 'environ 2 heures en voiture' },
        { id: 'dresden', k: 'Dresde', v: 'environ 3 heures en voiture' },
        { id: 'train', k: 'En train', v: 'gare de Svoboda nad Úpou, puis à pied jusqu’à la maison' },
        { id: 'bus', k: 'En bus', v: 'arrêt en ville, puis à pied jusqu’à la maison' },
        { id: 'skibus', k: 'Skibus', v: 'arrêt à 200 m du portail ; vérifiez le tarif auprès de l’exploitant' },
        { id: 'parking', k: 'Parking', v: 'directement sur le terrain, derrière le portail' },
      ],
      arriveTransitWinter: { id: 'transit', k: 'Train et bus', v: 'gare et arrêt en ville, puis à pied jusqu’à la maison' },
      arriveCarSummer: { id: 'car', k: 'En voiture', v: 'environ 2 heures depuis Prague et Wrocław, 3 depuis Dresde' },
      mapLabels: {
        villa: 'Villa Rudolf', villaSub: 'Svoboda nad Úpou',
        snezka: 'Sněžka', snezkaMeta: '1603 m',
        pec: 'Pec pod Sněžkou', pecMeta: '13 km',
        cernaHora: 'Černá hora', cernaHoraMeta: 'pistes 4 km',
        janskeLazne: 'Janské Lázně', janskeLazneMeta: '4 km',
        trutnov: 'Trutnov', trutnovMeta: '11 km',
        hmarsov: 'Horní Maršov', obriDul: 'Obří důl', rychory: 'Rýchory', mladeBuky: 'Mladé Buky',
        upa: 'Úpa', polsko: 'POLOGNE', ring: 'ACCESSIBLE À PIED',
        praha: 'Prague ≈ 2 h', vratislav: 'Wrocław ≈ 2 h', drazdany: 'Dresde ≈ 3 h',
        adrspach: 'Rochers d’Adršpach 45 min', safari: 'Safari de Dvůr Králové 30 min',
        scale: '0 — 2 km', north: 'N',
      },
    },
    tour: {
      eyebrow: 'Parcourez la maison et le terrain',
      title: 'Regardez autour de vous, dedans comme dehors — à 360°',
      hint: 'Attrapez l’image et faites-la glisser avec la souris ou le doigt. Changez de pièce en bas ; les scènes défilent aussi toutes seules.',
      drag: 'Glissez pour regarder',
      scenes: [
        { name: 'La cour sous la neige', desc: 'La cour après de fortes chutes de neige — une voie dégagée entre les épicéas chargés de neige, des glaçons le long du toit et de la place pour garer les voitures de tout le groupe.' },
        { name: 'Hall d’entrée', desc: 'Le hall d’entrée aux murs en enduit gris, avec un grand meuble à chaussures et un miroir — c’est d’ici qu’on rejoint la salle à manger et les chambres du rez-de-chaussée.' },
        { name: 'Entrée et escalier', desc: 'La vue depuis la porte d’entrée : quelques marches vers le hall et son meuble à chaussures, et l’escalier vers l’étage.' },
        { name: 'Cuisine principale et salle à manger', desc: 'La cuisine commune avec une longue table en bois pour tout le groupe, un tableau d’avion sur tout le mur, les meubles de cuisine et de grandes fenêtres sur le jardin — le cœur convivial de la maison.' },
        { name: 'Chambre 1 (2 couchages)', desc: 'Un lit double avec tête de lit rétroéclairée, un papier peint moucheté orné de quatre tableaux, un bureau et un bow-window à trois fenêtres sur le jardin. Salle de bains privée.' },
        { name: 'Chambre 1 — salle de bains', desc: 'La salle de bains de la Chambre 1 — cabine de douche, lavabo avec armoire à miroir et WC.' },
        { name: 'Chambre 2 (3+1 couchages)', desc: 'Un lit double et un lit simple surmonté d’un tableau en six parties, un papier peint tissé gris derrière la tête de lit rétroéclairée, un bureau et deux fenêtres. Salle de bains privée juste à côté.' },
        { name: 'Chambre 2 — salle de bains', desc: 'La salle de bains de la Chambre 2 — cabine de douche quart de cercle, lavabo sur meuble en bois avec miroir, WC et sèche-serviettes.' },
        { name: 'Chambre 3 (3+1 couchages)', desc: 'Un lit double et un lit simple, six tableaux et un papier peint à motif de feuilles dorées derrière la tête de lit rétroéclairée. Salle de bains privée, accessible directement depuis la chambre.' },
        { name: 'Chambre 3 — les tableaux au-dessus du lit', desc: 'La même Chambre 3 de près : six tableaux au-dessus du lit simple, une petite table avec une orchidée et la fenêtre sur le jardin.' },
        { name: 'Chambre 3 — salle de bains', desc: 'La salle de bains de la Chambre 3 — cabine de douche, lavabo et fenêtre sur le jardin.' },
        { name: 'Palier du 1er étage', desc: 'Le palier de l’escalier principal aux murs en enduit gris, avec placards intégrés et trois fenêtres — des portes mènent à une chambre et à la Suite.' },
        { name: 'Chambre 4 (2 couchages)', desc: 'Un lit double dans une alcôve voûtée entre des poteaux en bois, des tableaux, un bureau et une fenêtre avec rebord en bois. Salle de bains privée.' },
        { name: 'Chambre 4 — bureau et tableaux', desc: 'La même Chambre 4 depuis le bureau : les grands tableaux de près, le lit dans son alcôve et la fenêtre à rideaux.' },
        { name: 'Chambre 4 — salle de bains', desc: 'La salle de bains de la Chambre 4 — cabine de douche, lavabo, WC et lave-linge.' },
        { name: 'Suite — séjour', desc: 'Le séjour de l’appartement Suite : une grande table, un long canapé sous les poutres, une télévision et l’escalier vers les chambres sous les combles.' },
        { name: 'Suite — billard', desc: 'Le séjour de la Suite avec la table de billard, le long canapé et l’escalier vers les combles au fond.' },
        { name: 'Suite — cuisine', desc: 'La cuisine de la Suite, entièrement équipée, avec four, lave-vaisselle et vaisselle complète — l’appartement est autonome et ne partage pas la cuisine principale.' },
        { name: 'Suite — chambre A', desc: 'La première des trois chambres de la Suite, au 1er étage : un lit double, des tableaux aux murs et un papier peint géométrique derrière la tête de lit rétroéclairée.' },
        { name: 'Suite — salle de bains', desc: 'La salle de bains de la Suite, au 1er étage — douche vitrée, meuble vasque avec armoire à miroir et fenêtre sur le jardin enneigé. Le revêtement effet bois s’accorde avec le reste de l’appartement.' },
        { name: 'Suite — WC', desc: 'Les WC de la Suite — WC suspendu avec un habillage en bois derrière la cuvette, une petite fenêtre et un radiateur. Ils sont à part de la salle de bains, et l’appartement n’a ainsi rien à partager.' },
        { name: 'Combles — palier de la Suite', desc: 'Le palier en haut de l’escalier de la Suite, sous les plafonds mansardés — une rampe en bois, une fenêtre de toit qui cadre les montagnes enneigées et les portes des deux chambres sous les combles.' },
        { name: 'Suite — chambre B', desc: 'Une chambre de la Suite sous les combles — un lit double et un lit gigogne sous le plafond mansardé, une commode et une table de chevet. C’est grâce à elle que la Suite compte 10 couchages.' },
        { name: 'Suite — chambre C', desc: 'La plus grande chambre de la Suite sous les combles : un lit double et deux lits simples sous le plafond mansardé, et une lucarne.' },
        { name: 'Espace bien-être près du sauna', desc: 'La pièce devant le sauna — un banc pour se rafraîchir, une douche et la porte du sauna finlandais. Rien que pour votre groupe.' },
        { name: 'Dans le sauna', desc: 'À l’intérieur du sauna finlandais chauffé — banquettes en bois clair et poêle.' },
        { name: 'Local à skis', desc: 'Un local à skis à part, au sous-sol — des râteliers pour les skis et les snowboards et des supports pour les chaussures. Le matériel reste en bas au lieu de finir dans les chambres.' },
        { name: 'Le jardin en hiver', desc: 'Le jardin enneigé, de l’abri couvert jusqu’à la maison — de grands épicéas, des sentiers tracés dans la neige et les montagnes au-dessus des toits.' },
        { name: 'L’abri couvert et ses barbecues', desc: 'Le même abri couvert qu’en été, mais sous la neige : une charpente en bois massif, deux grands barbecues électriques et des côtés ouverts sur le jardin.' },
      ],
      scenesSummer: [
        { name: 'Arrivée à la villa', desc: 'Le parking derrière le portail, où tout le groupe peut se garer, et la maison au bout de l’allée, entre de grands arbres.' },
        { name: 'Jardin et piscine', desc: 'La maison vue de l’autre côté de la pelouse, la piscine couverte avec sa rangée de transats et le coin feu en gabions au pied du talus.' },
        { name: 'La piscine couverte', desc: 'La piscine couverte et chauffée, avec sa rangée de transats, tout près de la maison et entourée de votre propre pelouse.' },
        { name: 'La terrasse en bois', desc: 'Une terrasse en chêne au-dessus du mur en gabions — une table pour tout le groupe, avec vue sur l’abri couvert et les montagnes.' },
        { name: 'L’abri couvert et ses barbecues', desc: 'Sous une charpente en bois massif : la longue table, deux grands barbecues électriques et des côtés ouverts sur le jardin.' },
        { name: 'L’aire de jeux', desc: 'Un jeu d’escalade, un toboggan, des balançoires et des jeux de cordes, visibles depuis la maison — les enfants ont leur coin à eux, à l’intérieur du terrain.' },
        { name: 'Le coin feu à la nuit tombée', desc: 'Une fois le soleil couché, les gabions et les marches s’illuminent tout seuls — des fauteuils autour du feu et, derrière, la piscine éclairée.' },
      ],
      groupsLabel: 'Groupes de scènes', groupAll: 'Toutes',
      stripLabel: 'Scènes de la visite 360°', stripPrev: 'Miniatures précédentes', stripNext: 'Miniatures suivantes',
      groups: { ground: 'Rez-de-chaussée', floor1: '1er étage', floor2: 'Combles', basement: 'Sous-sol', extSummer: 'Extérieur — été', extWinter: 'Extérieur — hiver' },
      backPhotos: 'Retour aux photos ({room})', backPlan: 'Retour au plan', backClose: 'Fermer',
    },
    gallery: { eyebrow: 'Galerie', title: 'La maison, le terrain, les environs', note: 'Toutes les photos ({n}) · cliquez pour agrandir' },
    vylety: {
      eyebrow: 'Planificateur d’excursions', title: 'La montagne commence au pas de la porte', note: 'Sélection selon la saison · {n} lieux testés à moins d’une heure de la maison.', drop: 'Ici, une photo d’excursion', cta: 'Ouvrir le planificateur d’excursions', ctaSub: 'Sans inscription. Carte, filtres et une idée pour un jour précis.',
      items: [
        { tag: 'Toute l’année', name: 'Sněžka', desc: 'Le plus haut sommet de Tchéquie — à pied par les crêtes, ou en téléphérique depuis Pec pod Sněžkou.' },
        { tag: 'Randonnée', name: 'Sentiers de crête et cascades', desc: 'Des itinéraires balisés, des boucles faciles aux traversées d’une journée entière. Même les enfants vont jusqu’à la cascade de la Mumlava.' },
        { tag: 'Facile', name: 'La tourbière de Černá hora', desc: 'Des caillebotis à travers une tourbière d’altitude, sur Černá hora. On monte en télécabine, puis on se promène à plat.' },
        { tag: 'Avec des enfants', name: 'Le Sentier des cimes', desc: 'Une passerelle au-dessus de Janské Lázně — dans le cercle des lieux accessibles sans voiture.' },
      ],
    },
    book: {
      summary: 'Votre séjour', pick: 'Choisissez vos dates dans le calendrier',
      total: 'Total', deposit: 'Acompte de 30 %',
      cleaning: 'Frais de ménage', cityTax: 'Taxe de séjour',
      depositReq: 'Acompte de %P% % après confirmation',
      minStay: '%S%, nous acceptons les séjours à partir de %N% nuits. Merci de choisir une période plus longue.',
      guestMax: 'Jusqu’à %N% personnes (adultes et enfants compris).',
      pay: 'Envoyer la demande de séjour', stripeNote: 'Cette demande est sans engagement — vous ne payez rien maintenant. Nous confirmons les dates personnellement, puis nous vous envoyons un lien de paiement pour l’acompte.',
      consent: 'En envoyant cette demande, vous prenez connaissance de nos <a href="/fr/podminky/" target="_blank" rel="noopener">conditions de réservation et du traitement de vos données personnelles</a>.',
      free: 'Libre', booked: 'Réservé', chosen: 'Votre séjour', checkoutOnly: 'départ uniquement', demo: 'Disponibilités d’exemple — à relier au système de réservation',
      availFail: 'Impossible de charger les disponibilités.',
      priceHeading: 'Tarifs', pricePerNight: '/ nuit', priceMin: 'min.',
      weekendRate: 'Tarif week-end',
      priceSummerFull: 'L’été %Y% est presque complet — il ne reste que quelques dates.',
      priceMinN: 'min. %N%', priceHolidayMin: '%N% les jours fériés',
      priceLevels: {
        mimo: { name: 'Hors saison', range: 'toutes les autres dates' },
        zimni: { name: 'Hiver et jours fériés', range: 'de janvier à mi-mars, Pâques, les jours autour du 1er mai, de fin octobre à début novembre' },
        letni: { name: 'Été', range: 'de fin juin à début septembre' },
        spicka: { name: 'Haute saison d’hiver', range: 'certaines semaines de février et début janvier' },
        vanoce: { name: 'Noël', range: 'la semaine du 24 décembre' },
        silvestr: { name: 'Nouvel An', range: 'la semaine du 31 décembre' },
      },
      priceCityTax: 'Taxe de séjour %A% par adulte et par nuit (les enfants ne paient pas)',
      pricePet: 'Chien / animal %P% par séjour',
      priceBond: 'Caution remboursable %B% — les frais de ménage en sont déduits',
      petFee: 'Chien / animal',
      priceCleaning: 'Ménage (forfait unique)', priceDeposit: 'Acompte de %P% %, seulement après confirmation de vos dates', priceFxNote: 'montants indicatifs, paiement en CZK',
      sending: 'Envoi…', prevMonths: 'Mois précédents', nextMonths: 'Mois suivants',
      okTitle: 'Demande reçue',
      okBody: 'Nous vous répondons sous 24 heures. Vous ne payez rien pour l’instant — nous confirmons les dates personnellement par e-mail.',
      okAgain: 'Envoyer une autre demande',
      errRequired: 'Merci d’indiquer votre e-mail et de choisir des dates valides.',
      errEmail: 'Merci de vérifier votre adresse e-mail.',
      errRate: 'Nous avons reçu trop de demandes. Merci de réessayer plus tard ou de nous écrire par e-mail.',
      errGeneric: 'L’envoi a échoué. Merci de réessayer ou de nous écrire à rezervace@villarudolf.com.',
    },
    video: { eyebrow: 'Vidéo', title: 'Découvrez la villa en vidéo', note: 'La vidéo démarre toute seule, sans le son. Les sous-titres sont incrustés dans l’image ; activez le son avec le bouton et naviguez avec la barre de lecture.', summer: 'Maison, jardin, piscine et arrivée', winter: 'Visite de la maison, sauna et skibus', start: 'Lire la vidéo', soundOn: 'Activer le son', soundOff: 'Couper le son', onYoutube: 'Voir sur YouTube' },
    share: { eyebrow: 'La vie à la villa', title: 'À quoi ressemble la vie ici', body: 'Jetez un œil au quotidien de la villa sur notre Instagram — le fil des saisons, les soirées au coin du feu et des moments partagés par nos hôtes. Et si vous avez séjourné chez nous, identifiez @villarudolfretreat et ajoutez #villarudolf pour que d’autres voient aussi vos photos.', ig: 'Suivre sur Instagram' },
    cta: {
      eyebrow: 'Réservation', title: 'Réservez toute la maison pour votre groupe',
      body: 'Choisissez l’arrivée et le départ dans le calendrier, consultez le détail du prix et envoyez-nous une demande de séjour sans engagement. Nous vous confirmons les dates personnellement.',
      lblAdults: 'Adultes', lblChildren: 'Enfants', lblPets: 'Animaux',
      lblName: 'Nom', phName: 'Votre nom',
      lblEmail: 'E-mail', phEmail: 'vous@email.fr',
      lblPhone: 'Téléphone / WhatsApp', phPhone: '+420… (facultatif)',
      lblMessage: 'Message à l’hôte', phMessage: 'Tout ce que nous devrions savoir — nombre d’enfants, heure d’arrivée, souhaits… (facultatif)',
    },
    mail: { subject: 'Villa Rudolf — demande de séjour', dates: 'Dates', nights: 'Nuits', breakdown: 'Détail du prix', cleaning: 'Frais de ménage', cityTax: 'Taxe de séjour', guests: 'Personnes', adults: 'Adultes', children: 'Enfants', pets: 'Animaux', total: 'Total', deposit: 'Acompte de 30 % (après confirmation)', from: 'E-mail de contact', phone: 'Téléphone / WhatsApp', greeting: 'Bonjour, je souhaiterais faire une demande de séjour à la Villa Rudolf pour les dates suivantes :' },
    footer: { tagline: 'Un domaine de montagne privé pour les grands groupes, au cœur des Monts des Géants.', langLabel: 'Langue', contact: 'Contact', rights: '© 2026 Villa Rudolf', social: 'Suivez-nous', host: 'Pavel — votre hôte', region: 'Monts des Géants, Tchéquie', formerly: 'Anciennement Rudolfův dvůr.', terms: 'Conditions de réservation et confidentialité', guide: 'Planificateur d’excursions', faq: 'Questions fréquentes', proKoho: 'Pour qui' },
    /* Lišta „tahle stránka je i v …" (langSuggest) — text v jazyce, KTERÝ se nabízí. */
    langbar: { text: 'Cette page existe aussi en français.', go: 'Français' },
    prebook: {
      title: 'À savoir avant de réserver', link: 'Toutes les infos pratiques →',
      facts: [
        { k: 'Capacité', v: '{minHostu} à {maxHostu} personnes dans {loznice} chambres' },
        { k: 'Prix', v: 'Toute la maison à partir de {cenaOd} la nuit' },
        { k: 'Intimité', v: 'Toute la maison et le terrain, rien que pour votre groupe' },
        { k: 'Arrivée / départ', v: 'Arrivée à partir de 15 h · départ au plus tard à 10 h' },
        { k: 'Animaux', v: 'Chiens bienvenus — {petFee} par séjour et par animal' },
        { k: 'Parking', v: 'Gratuit, directement sur le terrain, derrière le portail' },
        { k: 'Ski', v: 'Pistes à Svoboda même · skibus gratuit à 200 m du portail' },
        { k: 'Internet', v: 'Wi-Fi rapide dans la maison et sur tout le terrain' },
      ],
    },
  },
};

/* ============================ State + helpers ============================ */
const state = { lang: 'cs', season: 'leto', scrolled: false, scene: 0, panoGroup: 'all', lb: -1, lbList: [], selStart: 0, selEnd: 0, mob: false, calOffset: 0 };
/* Kalendář: okno 2 měsíců lze posouvat 0 .. CAL_MAX_OFFSET (dnešek .. +18 měsíců). */
const CAL_MAX_OFFSET = 17;
/* Ceny řídí VR_PRICING (nahoře v souboru). */
/* Kontaktní e-mail NEPATŘÍ sem. Veřejná adresa je rezervace@villarudolf.com;
   VR_CONTACT.email z ní řídí jen patičku homepage, jinde na webu je vysázená
   natvrdo (seznam míst viz MAPA-SYSTEMU.md). Dřív tu žila druhá konstanta
   s majitelovou soukromou Gmail adresou; nic ji nepoužívalo a odporovala
   tomu, co web ukazuje v patičce. Novou adresu nezakládat. */
/* ===================== 360° scény =====================
   Scény jsou SEZÓNNÍ: zima = celý dům + zasněžený pozemek, léto = pozemek za
   letního podvečera. Pořadí musí přesně odpovídat T[lang].tour.scenes /
   tour.scenesSummer a PANO_GROUPS.

   IDENTITA MÍSTNOSTÍ JE OVĚŘENÁ, ne odhadnutá: každé panorama je spárované
   s majitelovou vlastní keypano prohlídkou (stažené cube-face dlaždice →
   stejná projekce → shoda tapet, oken, dveří i dekorací), zápis v
   vr-pano-mapovani.md. Odtud i zařazení do pater (PANO_GROUPS) — je to
   majitelovo vlastní rozdělení z jeho prohlídky, ne naše domněnka.

   `room3` a `room3b` jsou TÝŽ Pokoj 3 ze dvou stanovišť — `room3b` (out_371) je
   pohled ke druhému oknu s výhledem na prosklený tunel nad bazénem. Identitu
   potvrdil majitel osobně nad fotkami („Všechno je to pokoj číslo 3. Je to
   v přízemí."); sedí i s fotkami: otevřenými dveřmi je odtud vidět vstupní hala
   s dřevěným botníkem — týž prostor jako scény `hall` a `shoerack`. Popisky obou
   scén proto začínají „Pokoj 3", aby v pruhu náhledů nevypadaly jako dva pokoje.

   Stejný vzor má `room4` a `room4b` (out_355) — TÝŽ Pokoj 4 ze dvou stanovišť:
   `room4` je pohled z prostředka pokoje na postel v klenuté nice, `room4b` (od
   12/2026) stojí u pracovního stolu a dívá se na obrazy; `room3b` ukazuje obrazy
   nad samostatným lůžkem. Nové snímky interiéru a scéna `apt-billiard`: 14.–16. 12. 2026. Identitu potvrzuje shoda pevných znaků (mramorovaná tapeta
   v nice, podsvícené laťkové čelo, dřevěné sloupy, obrázek hory, okénko
   v hrázděné stěně) — viz vr-pano-mapovani.md, sekce 4.6.
   Panorama pořizujeme 4096×2048 (2:1) — 4096 je strop MAX_TEXTURE_SIZE pro
   WebGL1 na starších mobilech, výš nejít. */
const PANO_SETS = {
  zima: ['courtyard', 'hall', 'shoerack', 'dining', 'room1', 'bath1', 'room2', 'bath2',
         'room3', 'room3b', 'bath3',
         'corridor', 'room4', 'room4b', 'bath4', 'apt-living', 'apt-billiard', 'apt-kitchen', 'apt-bed-a',
         'apt-bath', 'apt-wc',
         'attic-corridor', 'apt-bed-b', 'apt-bed-c',
         'wellness', 'sauna', 'skiroom', 'garden', 'gazebo'],
  leto: ['s_arrival', 's_garden', 's_pool', 's_terrace', 's_pergola', 's_playground', 's_firepit'],
};
/* Skupina (patro) každé scény — stejné pořadí jako PANO_SETS. Klíče → popisky
   v T[lang].tour.groups. Menu skupin se skryje, když má sezóna jen jednu.
   apt-bath + apt-wc (koupelna a WC apartmá) patří k apartmá v 1. patře;
   attic-corridor (podesta) je vstup do podkrovních ložnic apartmá (floor2). */
const PANO_GROUPS = {
  zima: ['extWinter', 'ground', 'ground', 'ground', 'ground', 'ground', 'ground', 'ground',
         'ground', 'ground', 'ground',
         'floor1', 'floor1', 'floor1', 'floor1', 'floor1', 'floor1', 'floor1', 'floor1',
         'floor1', 'floor1',
         'floor2', 'floor2', 'floor2',
         'basement', 'basement', 'basement', 'extWinter', 'extWinter'],
  leto: ['extSummer', 'extSummer', 'extSummer', 'extSummer', 'extSummer', 'extSummer', 'extSummer'],
};
const GROUP_ORDER = ['ground', 'floor1', 'floor2', 'basement', 'extSummer', 'extWinter'];
function panoFiles() { return PANO_SETS[state.season] || PANO_SETS.leto; }
function panoGroups() { return PANO_GROUPS[state.season] || PANO_GROUPS.leto; }
/* Skupiny, které v aktuální sezóně skutečně mají scény (v pořadí GROUP_ORDER). */
function seasonGroups() { const g = panoGroups(); return GROUP_ORDER.filter((k) => g.indexOf(k) >= 0); }
/* Indexy scén viditelných v pruhu náhledů podle zvolené skupiny. */
function visibleScenes() {
  const g = panoGroups();
  const all = g.map((_, i) => i);
  if (state.panoGroup === 'all') return all;
  const sel = all.filter((i) => g[i] === state.panoGroup);
  return sel.length ? sel : all;
}
function tourScenes() {
  const t = tt();
  const s = state.season === 'zima' ? t.tour.scenes : (t.tour.scenesSummer || t.tour.scenes);
  return s || [];
}

/* Per-pano horizontal start point (fraction 0–1 across the equirect image; 0.5 =
   image centre). Mapped to camera yaw in loadPano() so the viewer first faces
   the described subject. */
const PANO_YAWF = {
  courtyard: 0.72, hall: 0.75, shoerack: 0.50, dining: 0.12, room1: 0.25, bath1: 0.88,
  room2: 0.50, bath2: 0.68, room3: 0.50, room3b: 0.56, bath3: 0.62,
  corridor: 0.00, room4: 0.50, room4b: 0.54, bath4: 0.22, 'apt-living': 0.50, 'apt-billiard': 0.50, 'apt-kitchen': 0.75,
  'apt-bed-a': 0.50, 'apt-bath': 0.46, 'apt-wc': 0.48, 'attic-corridor': 0.80,
  'apt-bed-b': 0.50, 'apt-bed-c': 0.62,
  wellness: 0.50, sauna: 0.25, skiroom: 0.86, garden: 0.25, gazebo: 0.29,
  s_arrival: 0.5, s_garden: 0.75, s_pool: 0.32, s_terrace: 0.12, s_pergola: 0.5, s_playground: 0.72, s_firepit: 0.25,
};
/* Interiérový karusel odkazuje na scény ID-čkem, ne pořadím — jinak by každé
   vložení nové scény tiše rozhodilo tlačítka „Prohlédnout ve 360°". */
function panoIdx(id) { return PANO_SETS.zima.indexOf(id); }

/* GALERIE — VŠECHNY FOTKY, ŽÁDNÉ FILTRY (majitel, 7/2026):
   „ta galerie — dům, pozemek a okolí, léto, zima, večer, interiér… já bych tady
   nechal vše, vůbec bych to nekomplikoval těma filtrama. Udělal bych z toho
   takový trošku Instagram. Ty fotky by tady mohly být všechny, srovnaný,
   a kdo má zájem, dojde až sem, klikne a bude si je prohlížet."

   Pořadí NENÍ náhodné — je to prohlídka: dům a pozemek → bazén a terasa →
   společné prostory → wellness → ložnice a koupelny → zima → večer a noc.
   f = plná fotka (1600 px, otevře se v lightboxu). Náhled je hotový čtverec
   512×512 ve media/gallery/sq/ pod stejným názvem souboru — mřížka tedy stahuje
   ~46 kB na dlaždici, ne 300kB master.

   ROZŠÍŘENÍ (majitel, 7/2026, druhé kolo): „Galerii bych určitě chtěl rozšířit —
   teďka tam dej těch 31 (nikde nepoužitých fotek), já se na to kouknu; pokud je
   to dobrý, necháme, pokud ne, udělám složku s fotkami, které chci." Proto tu
   teď JSOU i dřív vyřazené záběry (noční drony aerial/areal-night, denní i noční
   varianty ohniště, altánu a bazénu, výřezy pozadí sekcí tile-*, starší záběry
   pokojů room1-corner/room2-lamps/room4-beams i wellness am-/int-wellness) —
   ať si majitel sám rozhodne, co nechat. Nekurátorujeme, jen řadíme tematicky.
   Ze 31 nepoužitých souborů se sem nedostalo jen 6 miniatur media/photos/*_t.jpg —
   to jsou zmenšeniny gallery1–6, jejichž plné verze v galerii už jsou. */
const GALLERY = [
  { f: 'media/gallery/01-house-summer.jpg', alt: 'Villa Rudolf z rozlehlé zahrady — hrázděný štít, veranda a terasa' },
  { f: 'media/gallery/summer-house.jpg', alt: 'Vedlejší budova areálu s houpacími sítěmi a příjezdovou cestou v létě' },
  { f: 'media/photos/exterior.jpg', alt: 'Zahrada s houpacími sítěmi a vedlejší budovou areálu z čelního pohledu' },
  { f: 'media/gallery/summer-drive.jpg', alt: 'Příjezdová cesta k vile mezi vzrostlými stromy v létě' },
  { f: 'media/gallery/02-playground-house.jpg', alt: 'Dům z boku s lanovým mostem a prolézačkou dětského hřiště' },
  { f: 'media/sections/tile-playground.jpg', alt: 'Vila s dřevěným lanovým mostem dětského hřiště v popředí' },
  { f: 'media/gallery/pergola-exterior.jpg', alt: 'Dřevěný altán na travnaté ploše pozemku v létě' },
  { f: 'media/photos/pergola.jpg', alt: 'Dřevěný altán se židlemi proti podzimnímu lesu' },
  { f: 'media/sections/tile-pergola.jpg', alt: 'Dřevěný altán na kraji zahrady mezi vzrostlými stromy' },
  { f: 'media/gallery/05-pergola-autumn.jpg', alt: 'Altán z boku na podzim proti žluto-oranžovému listí' },
  { f: 'media/gallery/pergola-view.jpg', alt: 'Uvnitř altánu — dlouhý stůl a židle pod krovem' },
  { f: 'media/photos/gallery1.jpg', alt: 'Uvnitř altánu — dlouhý stůl a židle pod dřevěným krovem s grilem' },
  { f: 'media/photos/gallery3.jpg', alt: 'Posezení v altánu s výhledem na vilu mezi stromy' },
  { f: 'media/photos/gallery5.jpg', alt: 'Pohled z altánu k vile přes zahradu s dětským hřištěm' },
  { f: 'media/photos/season-summer.jpg', alt: 'Terasa u bazénu s lehátky a vila pod dramatickou letní oblohou' },
  { f: 'media/gallery/03-pool-hall-exterior.jpg', alt: 'Prosklená hala bazénu zvenčí a řada lehátek na trávníku' },
  { f: 'media/gallery/pool-storm.jpg', alt: 'Bazén a dům pod bouřkovými mraky' },
  { f: 'media/gallery/07-gabion-pool-day.jpg', alt: 'Gabionová opěrná zeď, trávník a zastřešený bazén ve dne' },
  { f: 'media/sections/tile-firepit.jpg', alt: 'Gabionová terasa s ohništěm a dřevěným molem u bazénu ve dne' },
  { f: 'media/gallery/04-terrace-loungers.jpg', alt: 'Terasa u bazénu s perspektivní řadou lehátek' },
  { f: 'media/gallery/pool-sunbeds.jpg', alt: 'Vila se zastřešeným bazénem a řadou lehátek na trávníku' },
  { f: 'media/photos/gallery2.jpg', alt: 'Prosklené zastřešení bazénu a pískovcová terasa s lehátky' },
  { f: 'media/photos/gallery4.jpg', alt: 'Zastřešený bazén s lehátky na terase a vilou v pozadí' },
  { f: 'media/sections/am-pool-open.jpg', alt: 'Bazén s odsunutým zastřešením v letním dni' },
  { f: 'media/gallery/pool-day.jpg', alt: 'Vyhřívaný bazén pod prosklenou halou' },
  { f: 'media/sections/tile-pool.jpg', alt: 'Hladina vyhřívaného bazénu s lehátky a vilou za ním' },
  { f: 'media/gallery/17-pool-hall-interior.jpg', alt: 'Zastřešený bazén — symetrický pohled prosklenou halou' },
  { f: 'media/rooms/kitchen-day-1.jpg', alt: 'Společná kuchyně ve dne — dlouhý dřevěný stůl, linka a tři okna do zahrady' },
  { f: 'media/rooms/kitchen-day-2.jpg', alt: 'Jídelní stůl pro celou skupinu, obraz letadla přes celou stěnu a velká lednice' },
  { f: 'media/rooms/kitchen-day-3.jpg', alt: 'Dlouhý stůl s dřevěnými židlemi pod sedmidílným obrazem letadla' },
  { f: 'media/rooms/kitchen-day-4.jpg', alt: 'Pohled podél jídelního stolu se svíčkou k oknům do zasněžené zahrady' },
  { f: 'media/rooms/kitchen-day-5.jpg', alt: 'Jídelní stůl, lednice a kuchyňská linka s troubou' },
  { f: 'media/rooms/kitchen-evening-1.jpg', alt: 'Společná kuchyně večer — dlouhý stůl a modrý soumrak za okny' },
  { f: 'media/rooms/kitchen-evening-2.jpg', alt: 'Jídelna večer — stůl se svíčkami a obraz letadla na stěně' },
  { f: 'media/rooms/hall-1.jpg', alt: 'Vstupní hala — botník, zrcadlo a dveře do kuchyně a pokoje' },
  { f: 'media/rooms/hall-2.jpg', alt: 'Vstupní hala se šedou stěrkou, vysokým botníkem a zrcadlem' },
  { f: 'media/rooms/hall-3.jpg', alt: 'Schodiště do prvního patra a vchodové dveře' },
  { f: 'media/rooms/hall-4.jpg', alt: 'Pohled od vchodu do haly se schodištěm a botníkem' },
  { f: 'media/rooms/landing-1.jpg', alt: 'Chodba v prvním patře — tři okna nad schodištěm a lavice' },
  { f: 'media/rooms/landing-2.jpg', alt: 'Zábradlí schodiště v prvním patře a vchod do apartmá' },
  { f: 'media/rooms/landing-3.jpg', alt: 'Vestavěné skříně na chodbě v prvním patře' },
  { f: 'media/rooms/suite-1.jpg', alt: 'Obývací část apartmá — stůl s židlemi, sedací souprava a schody do podkroví' },
  { f: 'media/rooms/suite-2.jpg', alt: 'Apartmá — velký stůl a vlastní kuchyně v pozadí' },
  { f: 'media/rooms/suite-3.jpg', alt: 'Apartmá — sedací souprava, dřevěný sloup a okna do zahrady' },
  { f: 'media/rooms/suite-billiard-1.jpg', alt: 'Kulečníkový stůl v apartmá u oken do zasněžené zahrady' },
  { f: 'media/rooms/suite-billiard-2.jpg', alt: 'Kulečník v apartmá se sedací soupravou a schodištěm v pozadí' },
  { f: 'media/rooms/suite-billiard-3.jpg', alt: 'Kulečníkové koule připravené ke hře' },
  { f: 'media/sections/playground.jpg', alt: 'Dětský koutek s hracím kobercem a hračkami' },
  { f: 'media/gallery/sauna-hall.jpg', alt: 'Předsíň wellness — vstup do finské sauny a lavice' },
  { f: 'media/gallery/18-sauna-inside.jpg', alt: 'Uvnitř finské sauny — lavice ze světlého dřeva a kamna' },
  { f: 'media/sections/am-wellness.jpg', alt: 'Wellness — vstup do finské sauny a sprchový kout s obklady' },
  { f: 'media/sections/int-wellness.jpg', alt: 'Wellness z druhé strany — sauna, sprcha a lavice na dlažbě' },
  { f: 'media/sections/int-bath.jpg', alt: 'Sprchový kout u sauny s obkladem v hnědém tónu' },
  { f: 'media/rooms/room1-1.jpg', alt: 'Pokoj 1 — manželská postel s podsvíceným čelem, čtyři obrazy a okno do zahrady' },
  { f: 'media/rooms/room1-2.jpg', alt: 'Pokoj 1 — postel, dubová skříň a pracovní stůl' },
  { f: 'media/rooms/room1-3.jpg', alt: 'Pokoj 1 — arkýř se třemi okny do zasněžené zahrady' },
  { f: 'media/rooms/room1-4.jpg', alt: 'Pokoj 1 — výhled z postele do zimní zahrady' },
  { f: 'media/rooms/room1-5.jpg', alt: 'Pokoj 1 — čtyři obrazy na kropenaté tapetě' },
  { f: 'media/rooms/room2-1.jpg', alt: 'Pokoj 2 — šestidílný obraz nad samostatným lůžkem a dvě okna' },
  { f: 'media/rooms/room2-2.jpg', alt: 'Pokoj 2 — manželská postel, velká skříň a vlastní koupelna' },
  { f: 'media/rooms/room2-3.jpg', alt: 'Pokoj 2 — celý pokoj s manželskou postelí a samostatným lůžkem' },
  { f: 'media/rooms/room2-4.jpg', alt: 'Pokoj 2 — pohled z postele k obrazům a oknu' },
  { f: 'media/rooms/room3-1.jpg', alt: 'Pokoj 3 — šest obrazů nad samostatným lůžkem a okno do zasněžené zahrady' },
  { f: 'media/rooms/room3-2.jpg', alt: 'Pokoj 3 — manželská postel, samostatné lůžko a vlastní koupelna' },
  { f: 'media/rooms/room3-3.jpg', alt: 'Pokoj 3 — zlatá listová tapeta za podsvíceným čelem postele' },
  { f: 'media/rooms/room4-1.jpg', alt: 'Pokoj 4 — manželská postel v nice mezi dřevěnými sloupy' },
  { f: 'media/rooms/room4-2.jpg', alt: 'Pokoj 4 — svíčka na parapetu, postel a pracovní stůl' },
  { f: 'media/rooms/room4-3.jpg', alt: 'Pokoj 4 — pracovní stůl, obrazy a dveře do vlastní koupelny' },
  { f: 'media/rooms/suite-bedroom-1.jpg', alt: 'Ložnice apartmá v prvním patře — manželská postel, obrazy a okno se závěsy' },
  { f: 'media/rooms/suite-bedroom-2.jpg', alt: 'Ložnice apartmá — geometrická tapeta za podsvíceným čelem postele' },
  { f: 'media/gallery/15-ensuite-bathroom.jpg', alt: 'Koupelna u pokoje — sprchový kout a umyvadlo na dubové skříňce' },
  { f: 'media/sections/bath-room2.jpg', alt: 'Koupelna s rohovým sprchovým koutem a umyvadlem' },
  { f: 'media/sections/bath-room3.jpg', alt: 'Koupelna s WC, žebříkovým radiátorem a dubovou skříňkou' },
  { f: 'media/gallery/11-winter-day.jpg', alt: 'Villa Rudolf v plném zimním slunci pod zasněženými stromy' },
  { f: 'media/gallery/winter-snow.jpg', alt: 'Zasněžená zahrada a vila mezi vzrostlými stromy' },
  { f: 'media/gallery/12-winter-garden.jpg', alt: 'Pohled přes zasněženou zahradu na vilu mezi vysokými smrky' },
  { f: 'media/gallery/winter-forest.jpg', alt: 'Zasněžená cesta a smrkový les u vily' },
  { f: 'media/gallery/13-frozen-apples.jpg', alt: 'Jabloň se zmrzlými jablky ve sněhu v protisvětle' },
  { f: 'media/gallery/09-estate-blue-hour.jpg', alt: 'Celý pozemek z patra za modré hodiny — bazén, ohniště, altán a stodola' },
  { f: 'media/gallery/firepit-sunset.jpg', alt: 'Ohniště a bazén při západu slunce nad hřebeny' },
  { f: 'media/gallery/firepit-dusk.jpg', alt: 'Areál za soumraku — nasvícený zastřešený bazén, ohniště a altán' },
  { f: 'media/gallery/08-firepit-night.jpg', alt: 'Ohniště v noci — kruh křesílek a gabiony prosvětlené LED' },
  { f: 'media/gallery/06-pergola-night.jpg', alt: 'Altán v noci — nasvícený vnitřek svítí teple do tmy' },
  { f: 'media/gallery/pergola-night.jpg', alt: 'Altán v noci nasvícený zevnitř na tmavé zahradě' },
  { f: 'media/gallery/pool-night.jpg', alt: 'Nasvícená hala bazénu a dům po setmění' },
  { f: 'media/photos/gallery6.jpg', alt: 'Vila a modře prosvícený bazén po setmění s řadou lehátek' },
  { f: 'media/gallery/aerial-night.jpg', alt: 'Letecký noční pohled na areál — prosvícený bazén a nasvícené cesty' },
  { f: 'media/gallery/areal-night.jpg', alt: 'Noční letecký záběr celého areálu — svítící bazén a altán' },
  { f: 'media/rooms/window-candle.jpg', alt: 'Svíčka na okenním parapetu a zasněžená zahrada za soumraku' },
  { f: 'media/sections/evening-window.jpg', alt: 'Pohled z domu na nasvícený bazén po setmění' },
  { f: 'media/gallery/10-winter-night-framed.jpg', alt: 'Vila v noci rámovaná zasněženými větvemi, teplé světlo na sněhu' },
  { f: 'media/gallery/winter-night.jpg', alt: 'Zimní noc — zasněžená cesta a nasvícený bazén' },
  { f: 'media/gallery/winter-night-close.jpg', alt: 'Vila v zimní noci pod měsícem, teplá okna ve sněhu' },
];
/* Popisky fotek galerie v ostatních jazycích webu (od 17. 10. 2026) — klíč = název souboru.
   Přeloženo z českého alt ve GALLERY; nový obrázek v GALLERY potřebuje i řádek sem, jinak se
   v cizím jazyce ukáže český popisek a gen-jazyky.mjs odmítne stránku zapsat (zbylá čeština).
   Staticky je do stránek kreslí tools/gen-jazyky.mjs přes renderGallery() — AI roboti je tak čtou. */
const GALLERY_ALT = {
  en: {
    '01-house-summer.jpg': 'Villa Rudolf from the large garden — half-timbered gable, porch and terrace',
    'summer-house.jpg': 'The outbuilding with hammocks and the driveway in summer',
    'exterior.jpg': 'The garden with hammocks and the outbuilding from the front',
    'summer-drive.jpg': 'The driveway to the villa between mature trees in summer',
    '02-playground-house.jpg': 'The house from the side with the rope bridge and climbing frame of the playground',
    'tile-playground.jpg': 'The villa with the wooden rope bridge of the playground in front',
    'pergola-exterior.jpg': 'The wooden gazebo on the lawn in summer',
    'pergola.jpg': 'The wooden gazebo with chairs against the autumn forest',
    'tile-pergola.jpg': 'The wooden gazebo at the edge of the garden among mature trees',
    '05-pergola-autumn.jpg': 'The gazebo from the side in autumn against yellow and orange leaves',
    'pergola-view.jpg': 'Inside the gazebo — a long table and chairs under the roof beams',
    'gallery1.jpg': 'Inside the gazebo — a long table and chairs under the wooden roof beams, with a grill',
    'gallery3.jpg': 'Seating in the gazebo with a view of the villa between the trees',
    'gallery5.jpg': 'View from the gazebo to the villa across the garden with the playground',
    'season-summer.jpg': 'The pool terrace with sun loungers and the villa under a dramatic summer sky',
    '03-pool-hall-exterior.jpg': 'The glazed pool cover from outside and a row of sun loungers on the lawn',
    'pool-storm.jpg': 'The pool and the house under storm clouds',
    '07-gabion-pool-day.jpg': 'The gabion retaining wall, the lawn and the covered pool by day',
    'tile-firepit.jpg': 'The gabion terrace with the fire pit and the wooden deck by the pool by day',
    '04-terrace-loungers.jpg': 'The pool terrace with a long row of sun loungers',
    'pool-sunbeds.jpg': 'The villa with the covered pool and a row of sun loungers on the lawn',
    'gallery2.jpg': 'The glazed pool cover and the sandstone terrace with sun loungers',
    'gallery4.jpg': 'The covered pool with sun loungers on the terrace and the villa behind',
    'am-pool-open.jpg': 'The pool with its cover slid open on a summer day',
    'pool-day.jpg': 'The heated pool under the glazed cover',
    'tile-pool.jpg': 'The water of the heated pool with sun loungers and the villa behind',
    '17-pool-hall-interior.jpg': 'The covered pool — a symmetrical view through the glazed cover',
    'playground.jpg': 'A children’s corner with a play mat and toys',
    'sauna-hall.jpg': 'The wellness lobby — entrance to the Finnish sauna and a bench',
    '18-sauna-inside.jpg': 'Inside the Finnish sauna — light wooden benches and the stove',
    'am-wellness.jpg': 'Wellness — entrance to the Finnish sauna and a tiled shower',
    'int-wellness.jpg': 'Wellness from the other side — sauna, shower and a bench on the tiles',
    'int-bath.jpg': 'The shower by the sauna with brown-toned tiles',
    '15-ensuite-bathroom.jpg': 'A room’s own bathroom — shower and a washbasin on an oak cabinet',
    'bath-room2.jpg': 'A bathroom with a corner shower and a washbasin',
    'bath-room3.jpg': 'A bathroom with WC, a ladder radiator and an oak cabinet',
    '11-winter-day.jpg': 'Villa Rudolf in full winter sun under snow-covered trees',
    'winter-snow.jpg': 'The snow-covered garden and the villa between mature trees',
    '12-winter-garden.jpg': 'A view across the snowy garden to the villa between tall spruces',
    'winter-forest.jpg': 'A snowy path and the spruce forest by the villa',
    '13-frozen-apples.jpg': 'An apple tree with frozen apples in the snow, backlit',
    '09-estate-blue-hour.jpg': 'The whole grounds from upstairs at blue hour — pool, fire pit, gazebo and barn',
    'firepit-sunset.jpg': 'The fire pit and the pool at sunset over the ridges',
    'firepit-dusk.jpg': 'The grounds at dusk — the lit covered pool, the fire pit and the gazebo',
    '08-firepit-night.jpg': 'The fire pit at night — a ring of armchairs and gabions lit by LEDs',
    '06-pergola-night.jpg': 'The gazebo at night — the lit interior glows warmly into the dark',
    'pergola-night.jpg': 'The gazebo at night, lit from inside in the dark garden',
    'pool-night.jpg': 'The lit pool cover and the house after dark',
    'gallery6.jpg': 'The villa and the blue-lit pool after dark with a row of sun loungers',
    'aerial-night.jpg': 'An aerial night view of the grounds — the glowing pool and lit paths',
    'areal-night.jpg': 'An aerial night shot of the whole grounds — the glowing pool and gazebo',
    'evening-window.jpg': 'A view from the house of the lit pool after dark',
    '10-winter-night-framed.jpg': 'The villa at night framed by snowy branches, warm light on the snow',
    'winter-night.jpg': 'A winter night — the snowy path and the lit pool',
    'winter-night-close.jpg': 'The villa on a winter night under the moon, warm windows in the snow',
    'kitchen-day-1.jpg': 'The shared kitchen by day — a long wooden table, kitchen units and three windows onto the garden',
    'kitchen-day-2.jpg': 'The dining table for the whole group, an aeroplane picture across the wall and a large fridge',
    'kitchen-day-3.jpg': 'The long table with wooden chairs under a seven-part picture of an aeroplane',
    'kitchen-day-4.jpg': 'A view along the dining table with a candle to the windows onto the snowy garden',
    'kitchen-day-5.jpg': 'The dining table, the fridge and the kitchen units with an oven',
    'kitchen-evening-1.jpg': 'The shared kitchen in the evening — the long table and blue dusk outside the windows',
    'kitchen-evening-2.jpg': 'The dining room in the evening — the table with candles and the aeroplane picture on the wall',
    'hall-1.jpg': 'The entrance hall — boot rack, mirror and doors to the kitchen and a bedroom',
    'hall-2.jpg': 'The entrance hall with grey plaster walls, a tall boot rack and a mirror',
    'hall-3.jpg': 'The staircase to the first floor and the front door',
    'hall-4.jpg': 'A view from the front door into the hall with the staircase and boot rack',
    'landing-1.jpg': 'The first-floor landing — three windows above the staircase and a bench',
    'landing-2.jpg': 'The staircase railing on the first floor and the door to the Apartment Suite',
    'landing-3.jpg': 'Fitted wardrobes on the first-floor landing',
    'suite-1.jpg': 'The living area of the Apartment Suite — a table with chairs, a long sofa and the stairs to the attic',
    'suite-2.jpg': 'The Apartment Suite — the big table and its own kitchen behind',
    'suite-3.jpg': 'The Apartment Suite — the long sofa, a timber post and windows onto the garden',
    'suite-billiard-1.jpg': 'The billiard table in the Apartment Suite by the windows onto the snowy garden',
    'suite-billiard-2.jpg': 'The billiard table in the Apartment Suite with the sofa and staircase behind',
    'suite-billiard-3.jpg': 'Billiard balls set up for a game',
    'suite-bedroom-1.jpg': 'The Suite’s first-floor bedroom — a double bed, pictures and a curtained window',
    'suite-bedroom-2.jpg': 'The Suite’s bedroom — geometric wallpaper behind the backlit headboard',
    'room1-1.jpg': 'Room 1 — a double bed with a backlit headboard, four pictures and a window onto the garden',
    'room1-2.jpg': 'Room 1 — the bed, an oak wardrobe and a desk',
    'room1-3.jpg': 'Room 1 — a bay of three windows onto the snowy garden',
    'room1-4.jpg': 'Room 1 — the view from the bed to the winter garden',
    'room1-5.jpg': 'Room 1 — four pictures on the mottled wallpaper',
    'room2-1.jpg': 'Room 2 — a six-part picture above the single bed and two windows',
    'room2-2.jpg': 'Room 2 — a double bed, a large wardrobe and its own bathroom',
    'room2-3.jpg': 'Room 2 — the whole room with a double and a single bed',
    'room2-4.jpg': 'Room 2 — the view from the bed to the pictures and the window',
    'room3-1.jpg': 'Room 3 — six pictures above the single bed and a window onto the snowy garden',
    'room3-2.jpg': 'Room 3 — a double bed, a single bed and its own bathroom',
    'room3-3.jpg': 'Room 3 — gold-leaf wallpaper behind the backlit headboard',
    'room4-1.jpg': 'Room 4 — a double bed in an alcove between timber posts',
    'room4-2.jpg': 'Room 4 — a candle on the windowsill, the bed and a desk',
    'room4-3.jpg': 'Room 4 — a desk, pictures and the door to its own bathroom',
    'window-candle.jpg': 'A candle on the windowsill and the snowy garden at dusk',
  },
  de: {
    '01-house-summer.jpg': 'Die Villa Rudolf vom weitläufigen Garten aus — Fachwerkgiebel, Veranda und Terrasse',
    'summer-house.jpg': 'Das Nebengebäude mit Hängematten und der Zufahrt im Sommer',
    'exterior.jpg': 'Der Garten mit Hängematten und dem Nebengebäude von vorn',
    'summer-drive.jpg': 'Die Zufahrt zur Villa zwischen alten Bäumen im Sommer',
    '02-playground-house.jpg': 'Das Haus von der Seite mit Seilbrücke und Klettergerüst des Spielplatzes',
    'tile-playground.jpg': 'Die Villa mit der hölzernen Seilbrücke des Spielplatzes im Vordergrund',
    'pergola-exterior.jpg': 'Der Holzpavillon auf der Wiese im Sommer',
    'pergola.jpg': 'Der Holzpavillon mit Stühlen vor dem Herbstwald',
    'tile-pergola.jpg': 'Der Holzpavillon am Gartenrand zwischen alten Bäumen',
    '05-pergola-autumn.jpg': 'Der Pavillon von der Seite im Herbst vor gelb-orangem Laub',
    'pergola-view.jpg': 'Im Pavillon — ein langer Tisch und Stühle unter dem Dachstuhl',
    'gallery1.jpg': 'Im Pavillon — ein langer Tisch und Stühle unter dem hölzernen Dachstuhl, mit Grill',
    'gallery3.jpg': 'Sitzplätze im Pavillon mit Blick auf die Villa zwischen den Bäumen',
    'gallery5.jpg': 'Blick vom Pavillon zur Villa über den Garten mit dem Spielplatz',
    'season-summer.jpg': 'Die Poolterrasse mit Liegen und die Villa unter dramatischem Sommerhimmel',
    '03-pool-hall-exterior.jpg': 'Die verglaste Poolüberdachung von außen und eine Reihe Liegen auf der Wiese',
    'pool-storm.jpg': 'Pool und Haus unter Gewitterwolken',
    '07-gabion-pool-day.jpg': 'Die Gabionen-Stützmauer, die Wiese und der überdachte Pool bei Tag',
    'tile-firepit.jpg': 'Die Gabionen-Terrasse mit Feuerstelle und Holzsteg am Pool bei Tag',
    '04-terrace-loungers.jpg': 'Die Poolterrasse mit einer langen Reihe Liegen',
    'pool-sunbeds.jpg': 'Die Villa mit überdachtem Pool und einer Reihe Liegen auf der Wiese',
    'gallery2.jpg': 'Die verglaste Poolüberdachung und die Sandsteinterrasse mit Liegen',
    'gallery4.jpg': 'Der überdachte Pool mit Liegen auf der Terrasse und der Villa dahinter',
    'am-pool-open.jpg': 'Der Pool mit geöffneter Überdachung an einem Sommertag',
    'pool-day.jpg': 'Der beheizte Pool unter der verglasten Überdachung',
    'tile-pool.jpg': 'Die Wasseroberfläche des beheizten Pools mit Liegen und der Villa dahinter',
    '17-pool-hall-interior.jpg': 'Der überdachte Pool — symmetrischer Blick durch die verglaste Überdachung',
    'playground.jpg': 'Eine Kinderecke mit Spielteppich und Spielzeug',
    'sauna-hall.jpg': 'Der Vorraum des Wellnessbereichs — Eingang zur finnischen Sauna und Bank',
    '18-sauna-inside.jpg': 'In der finnischen Sauna — Bänke aus hellem Holz und der Ofen',
    'am-wellness.jpg': 'Wellness — Eingang zur finnischen Sauna und geflieste Dusche',
    'int-wellness.jpg': 'Wellness von der anderen Seite — Sauna, Dusche und Bank auf den Fliesen',
    'int-bath.jpg': 'Die Dusche an der Sauna mit Fliesen in Brauntönen',
    '15-ensuite-bathroom.jpg': 'Das Bad eines Zimmers — Dusche und Waschbecken auf einem Eichenschrank',
    'bath-room2.jpg': 'Ein Bad mit Eckdusche und Waschbecken',
    'bath-room3.jpg': 'Ein Bad mit WC, Handtuchheizkörper und Eichenschrank',
    '11-winter-day.jpg': 'Die Villa Rudolf in voller Wintersonne unter verschneiten Bäumen',
    'winter-snow.jpg': 'Der verschneite Garten und die Villa zwischen alten Bäumen',
    '12-winter-garden.jpg': 'Blick über den verschneiten Garten auf die Villa zwischen hohen Fichten',
    'winter-forest.jpg': 'Ein verschneiter Weg und der Fichtenwald an der Villa',
    '13-frozen-apples.jpg': 'Ein Apfelbaum mit gefrorenen Äpfeln im Schnee im Gegenlicht',
    '09-estate-blue-hour.jpg': 'Das ganze Grundstück von oben zur blauen Stunde — Pool, Feuerstelle, Pavillon und Scheune',
    'firepit-sunset.jpg': 'Feuerstelle und Pool bei Sonnenuntergang über den Bergkämmen',
    'firepit-dusk.jpg': 'Das Grundstück in der Dämmerung — beleuchteter überdachter Pool, Feuerstelle und Pavillon',
    '08-firepit-night.jpg': 'Die Feuerstelle bei Nacht — ein Kreis aus Sesseln und von LEDs beleuchtete Gabionen',
    '06-pergola-night.jpg': 'Der Pavillon bei Nacht — das beleuchtete Innere strahlt warm in die Dunkelheit',
    'pergola-night.jpg': 'Der Pavillon bei Nacht, von innen beleuchtet im dunklen Garten',
    'pool-night.jpg': 'Die beleuchtete Poolüberdachung und das Haus nach Einbruch der Dunkelheit',
    'gallery6.jpg': 'Die Villa und der blau beleuchtete Pool nach Einbruch der Dunkelheit mit einer Reihe Liegen',
    'aerial-night.jpg': 'Luftaufnahme des Grundstücks bei Nacht — der leuchtende Pool und beleuchtete Wege',
    'areal-night.jpg': 'Nächtliche Luftaufnahme des ganzen Grundstücks — leuchtender Pool und Pavillon',
    'evening-window.jpg': 'Blick aus dem Haus auf den beleuchteten Pool nach Einbruch der Dunkelheit',
    '10-winter-night-framed.jpg': 'Die Villa bei Nacht, eingerahmt von verschneiten Ästen, warmes Licht auf dem Schnee',
    'winter-night.jpg': 'Winternacht — der verschneite Weg und der beleuchtete Pool',
    'winter-night-close.jpg': 'Die Villa in einer Winternacht unter dem Mond, warme Fenster im Schnee',
    'kitchen-day-1.jpg': 'Die gemeinsame Küche bei Tag — langer Holztisch, Küchenzeile und drei Fenster zum Garten',
    'kitchen-day-2.jpg': 'Esstisch für die ganze Gruppe, ein Flugzeugbild über die ganze Wand und ein großer Kühlschrank',
    'kitchen-day-3.jpg': 'Der lange Tisch mit Holzstühlen unter einem siebenteiligen Flugzeugbild',
    'kitchen-day-4.jpg': 'Blick über den Esstisch mit Kerze zu den Fenstern in den verschneiten Garten',
    'kitchen-day-5.jpg': 'Esstisch, Kühlschrank und Küchenzeile mit Backofen',
    'kitchen-evening-1.jpg': 'Die gemeinsame Küche am Abend — langer Tisch und blaue Dämmerung vor den Fenstern',
    'kitchen-evening-2.jpg': 'Der Essbereich am Abend — Tisch mit Kerzen und das Flugzeugbild an der Wand',
    'hall-1.jpg': 'Die Eingangshalle — Schuhregal, Spiegel und Türen zur Küche und zu einem Zimmer',
    'hall-2.jpg': 'Die Eingangshalle mit grauem Wandputz, hohem Schuhregal und Spiegel',
    'hall-3.jpg': 'Die Treppe ins erste Obergeschoss und die Haustür',
    'hall-4.jpg': 'Blick von der Haustür in die Halle mit Treppe und Schuhregal',
    'landing-1.jpg': 'Der Flur im ersten Obergeschoss — drei Fenster über der Treppe und eine Bank',
    'landing-2.jpg': 'Das Treppengeländer im ersten Obergeschoss und der Eingang zum Apartment',
    'landing-3.jpg': 'Einbauschränke im Flur des ersten Obergeschosses',
    'suite-1.jpg': 'Wohnbereich des Apartments — Tisch mit Stühlen, Sitzgruppe und Treppe ins Dachgeschoss',
    'suite-2.jpg': 'Das Apartment — großer Tisch und die eigene Küche dahinter',
    'suite-3.jpg': 'Das Apartment — Sitzgruppe, Holzsäule und Fenster zum Garten',
    'suite-billiard-1.jpg': 'Der Billardtisch im Apartment an den Fenstern zum verschneiten Garten',
    'suite-billiard-2.jpg': 'Billard im Apartment, dahinter Sitzgruppe und Treppe',
    'suite-billiard-3.jpg': 'Billardkugeln, bereit zum Spiel',
    'suite-bedroom-1.jpg': 'Schlafzimmer des Apartments im ersten Obergeschoss — Doppelbett, Bilder und Fenster mit Vorhängen',
    'suite-bedroom-2.jpg': 'Schlafzimmer des Apartments — geometrische Tapete hinter dem beleuchteten Kopfteil',
    'room1-1.jpg': 'Zimmer 1 — Doppelbett mit beleuchtetem Kopfteil, vier Bilder und Fenster zum Garten',
    'room1-2.jpg': 'Zimmer 1 — Bett, Eichenschrank und Schreibtisch',
    'room1-3.jpg': 'Zimmer 1 — Erker mit drei Fenstern zum verschneiten Garten',
    'room1-4.jpg': 'Zimmer 1 — Blick vom Bett in den winterlichen Garten',
    'room1-5.jpg': 'Zimmer 1 — vier Bilder auf der gesprenkelten Tapete',
    'room2-1.jpg': 'Zimmer 2 — sechsteiliges Bild über dem Einzelbett und zwei Fenster',
    'room2-2.jpg': 'Zimmer 2 — Doppelbett, großer Schrank und eigenes Bad',
    'room2-3.jpg': 'Zimmer 2 — das ganze Zimmer mit Doppelbett und Einzelbett',
    'room2-4.jpg': 'Zimmer 2 — Blick vom Bett zu den Bildern und zum Fenster',
    'room3-1.jpg': 'Zimmer 3 — sechs Bilder über dem Einzelbett und Fenster zum verschneiten Garten',
    'room3-2.jpg': 'Zimmer 3 — Doppelbett, Einzelbett und eigenes Bad',
    'room3-3.jpg': 'Zimmer 3 — goldene Blättertapete hinter dem beleuchteten Kopfteil',
    'room4-1.jpg': 'Zimmer 4 — Doppelbett in einer Nische zwischen Holzsäulen',
    'room4-2.jpg': 'Zimmer 4 — Kerze auf der Fensterbank, Bett und Schreibtisch',
    'room4-3.jpg': 'Zimmer 4 — Schreibtisch, Bilder und Tür zum eigenen Bad',
    'window-candle.jpg': 'Kerze auf der Fensterbank und der verschneite Garten in der Dämmerung',
  },
  pl: {
    '01-house-summer.jpg': 'Villa Rudolf od strony dużego ogrodu — szczyt z muru pruskiego, weranda i taras',
    'summer-house.jpg': 'Budynek gospodarczy z hamakami i podjazd latem',
    'exterior.jpg': 'Ogród z hamakami i budynek gospodarczy od frontu',
    'summer-drive.jpg': 'Podjazd do willi między starymi drzewami latem',
    '02-playground-house.jpg': 'Dom z boku z mostem linowym i drabinkami placu zabaw',
    'tile-playground.jpg': 'Willa z drewnianym mostem linowym placu zabaw na pierwszym planie',
    'pergola-exterior.jpg': 'Drewniana altana na trawniku latem',
    'pergola.jpg': 'Drewniana altana z krzesłami na tle jesiennego lasu',
    'tile-pergola.jpg': 'Drewniana altana na skraju ogrodu wśród starych drzew',
    '05-pergola-autumn.jpg': 'Altana z boku jesienią na tle żółto-pomarańczowych liści',
    'pergola-view.jpg': 'Wnętrze altany — długi stół i krzesła pod więźbą',
    'gallery1.jpg': 'Wnętrze altany — długi stół i krzesła pod drewnianą więźbą, z grillem',
    'gallery3.jpg': 'Miejsca do siedzenia w altanie z widokiem na willę między drzewami',
    'gallery5.jpg': 'Widok z altany na willę przez ogród z placem zabaw',
    'season-summer.jpg': 'Taras przy basenie z leżakami i willa pod dramatycznym letnim niebem',
    '03-pool-hall-exterior.jpg': 'Przeszklone zadaszenie basenu z zewnątrz i rząd leżaków na trawniku',
    'pool-storm.jpg': 'Basen i dom pod burzowymi chmurami',
    '07-gabion-pool-day.jpg': 'Mur oporowy z gabionów, trawnik i zadaszony basen za dnia',
    'tile-firepit.jpg': 'Taras z gabionów z paleniskiem i drewnianym pomostem przy basenie za dnia',
    '04-terrace-loungers.jpg': 'Taras przy basenie z długim rzędem leżaków',
    'pool-sunbeds.jpg': 'Willa z zadaszonym basenem i rzędem leżaków na trawniku',
    'gallery2.jpg': 'Przeszklone zadaszenie basenu i taras z piaskowca z leżakami',
    'gallery4.jpg': 'Zadaszony basen z leżakami na tarasie i willą w tle',
    'am-pool-open.jpg': 'Basen z odsuniętym zadaszeniem w letni dzień',
    'pool-day.jpg': 'Podgrzewany basen pod przeszklonym zadaszeniem',
    'tile-pool.jpg': 'Tafla podgrzewanego basenu z leżakami i willą w tle',
    '17-pool-hall-interior.jpg': 'Zadaszony basen — symetryczny widok przez przeszklone zadaszenie',
    'playground.jpg': 'Kącik dla dzieci z matą do zabawy i zabawkami',
    'sauna-hall.jpg': 'Przedsionek strefy wellness — wejście do sauny fińskiej i ławka',
    '18-sauna-inside.jpg': 'Wnętrze sauny fińskiej — ławy z jasnego drewna i piec',
    'am-wellness.jpg': 'Wellness — wejście do sauny fińskiej i wyłożony płytkami prysznic',
    'int-wellness.jpg': 'Wellness z drugiej strony — sauna, prysznic i ławka na płytkach',
    'int-bath.jpg': 'Prysznic przy saunie z płytkami w odcieniach brązu',
    '15-ensuite-bathroom.jpg': 'Łazienka przy pokoju — prysznic i umywalka na dębowej szafce',
    'bath-room2.jpg': 'Łazienka z narożnym prysznicem i umywalką',
    'bath-room3.jpg': 'Łazienka z WC, grzejnikiem drabinkowym i dębową szafką',
    '11-winter-day.jpg': 'Villa Rudolf w pełnym zimowym słońcu pod ośnieżonymi drzewami',
    'winter-snow.jpg': 'Ośnieżony ogród i willa między starymi drzewami',
    '12-winter-garden.jpg': 'Widok przez ośnieżony ogród na willę między wysokimi świerkami',
    'winter-forest.jpg': 'Ośnieżona droga i świerkowy las przy willi',
    '13-frozen-apples.jpg': 'Jabłoń z zamarzniętymi jabłkami w śniegu pod światło',
    '09-estate-blue-hour.jpg': 'Cała posesja z piętra o niebieskiej godzinie — basen, palenisko, altana i stodoła',
    'firepit-sunset.jpg': 'Palenisko i basen o zachodzie słońca nad grzbietami',
    'firepit-dusk.jpg': 'Posesja o zmierzchu — oświetlony zadaszony basen, palenisko i altana',
    '08-firepit-night.jpg': 'Palenisko nocą — krąg foteli i gabiony podświetlone LED',
    '06-pergola-night.jpg': 'Altana nocą — oświetlone wnętrze ciepło świeci w ciemność',
    'pergola-night.jpg': 'Altana nocą, oświetlona od środka w ciemnym ogrodzie',
    'pool-night.jpg': 'Oświetlone zadaszenie basenu i dom po zmroku',
    'gallery6.jpg': 'Willa i niebiesko podświetlony basen po zmroku z rzędem leżaków',
    'aerial-night.jpg': 'Nocny widok posesji z lotu ptaka — świecący basen i oświetlone ścieżki',
    'areal-night.jpg': 'Nocne ujęcie z lotu ptaka całej posesji — świecący basen i altana',
    'evening-window.jpg': 'Widok z domu na oświetlony basen po zmroku',
    '10-winter-night-framed.jpg': 'Willa nocą w ramie ośnieżonych gałęzi, ciepłe światło na śniegu',
    'winter-night.jpg': 'Zimowa noc — ośnieżona droga i oświetlony basen',
    'winter-night-close.jpg': 'Willa w zimową noc pod księżycem, ciepłe okna w śniegu',
    'kitchen-day-1.jpg': 'Wspólna kuchnia w dzień — długi drewniany stół, zabudowa i trzy okna na ogród',
    'kitchen-day-2.jpg': 'Stół dla całej grupy, obraz samolotu na całej ścianie i duża lodówka',
    'kitchen-day-3.jpg': 'Długi stół z drewnianymi krzesłami pod siedmioczęściowym obrazem samolotu',
    'kitchen-day-4.jpg': 'Widok wzdłuż stołu ze świecą na okna i zaśnieżony ogród',
    'kitchen-day-5.jpg': 'Stół, lodówka i zabudowa kuchenna z piekarnikiem',
    'kitchen-evening-1.jpg': 'Wspólna kuchnia wieczorem — długi stół i niebieski zmierzch za oknami',
    'kitchen-evening-2.jpg': 'Jadalnia wieczorem — stół ze świecami i obraz samolotu na ścianie',
    'hall-1.jpg': 'Hol wejściowy — szafka na buty, lustro i drzwi do kuchni i pokoju',
    'hall-2.jpg': 'Hol wejściowy z szarym tynkiem, wysoką szafką na buty i lustrem',
    'hall-3.jpg': 'Schody na pierwsze piętro i drzwi wejściowe',
    'hall-4.jpg': 'Widok od wejścia na hol ze schodami i szafką na buty',
    'landing-1.jpg': 'Korytarz na pierwszym piętrze — trzy okna nad schodami i ławka',
    'landing-2.jpg': 'Balustrada schodów na pierwszym piętrze i wejście do apartamentu',
    'landing-3.jpg': 'Szafy w zabudowie na korytarzu pierwszego piętra',
    'suite-1.jpg': 'Część dzienna apartamentu — stół z krzesłami, sofa i schody na poddasze',
    'suite-2.jpg': 'Apartament — duży stół i własna kuchnia w tle',
    'suite-3.jpg': 'Apartament — sofa, drewniany słup i okna na ogród',
    'suite-billiard-1.jpg': 'Stół bilardowy w apartamencie przy oknach na zaśnieżony ogród',
    'suite-billiard-2.jpg': 'Bilard w apartamencie, w tle sofa i schody',
    'suite-billiard-3.jpg': 'Bile przygotowane do gry',
    'suite-bedroom-1.jpg': 'Sypialnia apartamentu na pierwszym piętrze — łóżko podwójne, obrazy i okno z zasłonami',
    'suite-bedroom-2.jpg': 'Sypialnia apartamentu — geometryczna tapeta za podświetlanym zagłówkiem',
    'room1-1.jpg': 'Pokój 1 — łóżko podwójne z podświetlanym zagłówkiem, cztery obrazy i okno na ogród',
    'room1-2.jpg': 'Pokój 1 — łóżko, dębowa szafa i biurko',
    'room1-3.jpg': 'Pokój 1 — wykusz z trzema oknami na zaśnieżony ogród',
    'room1-4.jpg': 'Pokój 1 — widok z łóżka na zimowy ogród',
    'room1-5.jpg': 'Pokój 1 — cztery obrazy na cętkowanej tapecie',
    'room2-1.jpg': 'Pokój 2 — sześcioczęściowy obraz nad łóżkiem pojedynczym i dwa okna',
    'room2-2.jpg': 'Pokój 2 — łóżko podwójne, duża szafa i własna łazienka',
    'room2-3.jpg': 'Pokój 2 — cały pokój z łóżkiem podwójnym i pojedynczym',
    'room2-4.jpg': 'Pokój 2 — widok z łóżka na obrazy i okno',
    'room3-1.jpg': 'Pokój 3 — sześć obrazów nad łóżkiem pojedynczym i okno na zaśnieżony ogród',
    'room3-2.jpg': 'Pokój 3 — łóżko podwójne, pojedyncze i własna łazienka',
    'room3-3.jpg': 'Pokój 3 — złota tapeta w liście za podświetlanym zagłówkiem',
    'room4-1.jpg': 'Pokój 4 — łóżko podwójne we wnęce między drewnianymi słupami',
    'room4-2.jpg': 'Pokój 4 — świeca na parapecie, łóżko i biurko',
    'room4-3.jpg': 'Pokój 4 — biurko, obrazy i drzwi do własnej łazienki',
    'window-candle.jpg': 'Świeca na parapecie i zaśnieżony ogród o zmierzchu',
  },
  nl: {
    '01-house-summer.jpg': 'Villa Rudolf vanuit de grote tuin — vakwerkgevel, veranda en terras',
    'summer-house.jpg': 'Het bijgebouw met hangmatten en de oprit in de zomer',
    'exterior.jpg': 'De tuin met hangmatten en het bijgebouw van voren',
    'summer-drive.jpg': 'De oprit naar de villa tussen oude bomen in de zomer',
    '02-playground-house.jpg': 'Het huis van opzij met de touwbrug en het klimrek van de speeltuin',
    'tile-playground.jpg': 'De villa met de houten touwbrug van de speeltuin op de voorgrond',
    'pergola-exterior.jpg': 'Het houten paviljoen op het gras in de zomer',
    'pergola.jpg': 'Het houten paviljoen met stoelen tegen het herfstbos',
    'tile-pergola.jpg': 'Het houten paviljoen aan de rand van de tuin tussen oude bomen',
    '05-pergola-autumn.jpg': 'Het paviljoen van opzij in de herfst tegen geeloranje bladeren',
    'pergola-view.jpg': 'In het paviljoen — een lange tafel en stoelen onder de dakspanten',
    'gallery1.jpg': 'In het paviljoen — een lange tafel en stoelen onder de houten dakspanten, met grill',
    'gallery3.jpg': 'Zitplekken in het paviljoen met zicht op de villa tussen de bomen',
    'gallery5.jpg': 'Zicht vanuit het paviljoen op de villa over de tuin met de speeltuin',
    'season-summer.jpg': 'Het zwembadterras met ligbedden en de villa onder een dramatische zomerlucht',
    '03-pool-hall-exterior.jpg': 'De glazen overkapping van het zwembad van buiten en een rij ligbedden op het gras',
    'pool-storm.jpg': 'Het zwembad en het huis onder onweerswolken',
    '07-gabion-pool-day.jpg': 'De keermuur van schanskorven, het gras en het overkapte zwembad overdag',
    'tile-firepit.jpg': 'Het terras van schanskorven met vuurplaats en houten vlonder bij het zwembad overdag',
    '04-terrace-loungers.jpg': 'Het zwembadterras met een lange rij ligbedden',
    'pool-sunbeds.jpg': 'De villa met het overkapte zwembad en een rij ligbedden op het gras',
    'gallery2.jpg': 'De glazen overkapping van het zwembad en het zandstenen terras met ligbedden',
    'gallery4.jpg': 'Het overkapte zwembad met ligbedden op het terras en de villa erachter',
    'am-pool-open.jpg': 'Het zwembad met opengeschoven overkapping op een zomerdag',
    'pool-day.jpg': 'Het verwarmde zwembad onder de glazen overkapping',
    'tile-pool.jpg': 'Het water van het verwarmde zwembad met ligbedden en de villa erachter',
    '17-pool-hall-interior.jpg': 'Het overkapte zwembad — symmetrisch zicht door de glazen overkapping',
    'playground.jpg': 'Een kinderhoek met speelkleed en speelgoed',
    'sauna-hall.jpg': 'De voorruimte van de wellness — ingang van de Finse sauna en een bank',
    '18-sauna-inside.jpg': 'In de Finse sauna — banken van licht hout en de kachel',
    'am-wellness.jpg': 'Wellness — ingang van de Finse sauna en een betegelde douche',
    'int-wellness.jpg': 'Wellness van de andere kant — sauna, douche en een bank op de tegels',
    'int-bath.jpg': 'De douche bij de sauna met tegels in bruintinten',
    '15-ensuite-bathroom.jpg': 'De badkamer bij een kamer — douche en wastafel op een eikenhouten kastje',
    'bath-room2.jpg': 'Een badkamer met hoekdouche en wastafel',
    'bath-room3.jpg': 'Een badkamer met wc, handdoekradiator en eikenhouten kastje',
    '11-winter-day.jpg': 'Villa Rudolf in de volle winterzon onder besneeuwde bomen',
    'winter-snow.jpg': 'De besneeuwde tuin en de villa tussen oude bomen',
    '12-winter-garden.jpg': 'Zicht over de besneeuwde tuin op de villa tussen hoge sparren',
    'winter-forest.jpg': 'Een besneeuwd pad en het sparrenbos bij de villa',
    '13-frozen-apples.jpg': 'Een appelboom met bevroren appels in de sneeuw, in tegenlicht',
    '09-estate-blue-hour.jpg': 'Het hele terrein van boven tijdens het blauwe uur — zwembad, vuurplaats, paviljoen en schuur',
    'firepit-sunset.jpg': 'De vuurplaats en het zwembad bij zonsondergang boven de bergkammen',
    'firepit-dusk.jpg': 'Het terrein in de schemering — het verlichte overkapte zwembad, de vuurplaats en het paviljoen',
    '08-firepit-night.jpg': 'De vuurplaats ’s nachts — een kring van stoelen en schanskorven verlicht met leds',
    '06-pergola-night.jpg': 'Het paviljoen ’s nachts — het verlichte interieur gloeit warm in het donker',
    'pergola-night.jpg': 'Het paviljoen ’s nachts, van binnen verlicht in de donkere tuin',
    'pool-night.jpg': 'De verlichte overkapping van het zwembad en het huis na het donker',
    'gallery6.jpg': 'De villa en het blauw verlichte zwembad na het donker met een rij ligbedden',
    'aerial-night.jpg': 'Luchtfoto van het terrein ’s nachts — het oplichtende zwembad en verlichte paden',
    'areal-night.jpg': 'Nachtelijke luchtfoto van het hele terrein — het oplichtende zwembad en paviljoen',
    'evening-window.jpg': 'Zicht vanuit het huis op het verlichte zwembad na het donker',
    '10-winter-night-framed.jpg': 'De villa ’s nachts omlijst door besneeuwde takken, warm licht op de sneeuw',
    'winter-night.jpg': 'Winternacht — het besneeuwde pad en het verlichte zwembad',
    'winter-night-close.jpg': 'De villa in een winternacht onder de maan, warme ramen in de sneeuw',
    'kitchen-day-1.jpg': 'De gezamenlijke keuken overdag — een lange houten tafel, een keukenblok en drie ramen naar de tuin',
    'kitchen-day-2.jpg': 'De eettafel voor de hele groep, een vliegtuigschilderij over de hele muur en een grote koelkast',
    'kitchen-day-3.jpg': 'De lange tafel met houten stoelen onder een zevendelig vliegtuigschilderij',
    'kitchen-day-4.jpg': 'Uitzicht langs de eettafel met een kaars naar de ramen en de besneeuwde tuin',
    'kitchen-day-5.jpg': 'De eettafel, de koelkast en het keukenblok met oven',
    'kitchen-evening-1.jpg': 'De gezamenlijke keuken in de avond — de lange tafel en blauwe schemering achter de ramen',
    'kitchen-evening-2.jpg': 'De eetkamer in de avond — de tafel met kaarsen en het vliegtuigschilderij aan de muur',
    'hall-1.jpg': 'De entreehal — schoenenrek, spiegel en deuren naar de keuken en een kamer',
    'hall-2.jpg': 'De entreehal met grijs stucwerk, een hoog schoenenrek en een spiegel',
    'hall-3.jpg': 'De trap naar de eerste verdieping en de voordeur',
    'hall-4.jpg': 'Uitzicht vanaf de voordeur naar de hal met trap en schoenenrek',
    'landing-1.jpg': 'De overloop op de eerste verdieping — drie ramen boven de trap en een bankje',
    'landing-2.jpg': 'De trapleuning op de eerste verdieping en de deur naar het appartement',
    'landing-3.jpg': 'Inbouwkasten op de overloop van de eerste verdieping',
    'suite-1.jpg': 'Het woongedeelte van het appartement — een tafel met stoelen, een lange bank en de trap naar de zolder',
    'suite-2.jpg': 'Het appartement — de grote tafel en de eigen keuken erachter',
    'suite-3.jpg': 'Het appartement — de lange bank, een houten stijl en ramen naar de tuin',
    'suite-billiard-1.jpg': 'De biljarttafel in het appartement bij de ramen naar de besneeuwde tuin',
    'suite-billiard-2.jpg': 'Biljart in het appartement met de bank en de trap erachter',
    'suite-billiard-3.jpg': 'Biljartballen klaar voor een spel',
    'suite-bedroom-1.jpg': 'De slaapkamer van het appartement op de eerste verdieping — een tweepersoonsbed, schilderijen en een raam met gordijnen',
    'suite-bedroom-2.jpg': 'De slaapkamer van het appartement — geometrisch behang achter het verlichte hoofdbord',
    'room1-1.jpg': 'Kamer 1 — een tweepersoonsbed met verlicht hoofdbord, vier schilderijen en een raam naar de tuin',
    'room1-2.jpg': 'Kamer 1 — het bed, een eikenhouten kast en een bureau',
    'room1-3.jpg': 'Kamer 1 — een erker met drie ramen naar de besneeuwde tuin',
    'room1-4.jpg': 'Kamer 1 — uitzicht vanaf het bed op de wintertuin',
    'room1-5.jpg': 'Kamer 1 — vier schilderijen op het gespikkelde behang',
    'room2-1.jpg': 'Kamer 2 — een zesdelig schilderij boven het eenpersoonsbed en twee ramen',
    'room2-2.jpg': 'Kamer 2 — een tweepersoonsbed, een grote kast en een eigen badkamer',
    'room2-3.jpg': 'Kamer 2 — de hele kamer met een tweepersoonsbed en een eenpersoonsbed',
    'room2-4.jpg': 'Kamer 2 — uitzicht vanaf het bed op de schilderijen en het raam',
    'room3-1.jpg': 'Kamer 3 — zes schilderijen boven het eenpersoonsbed en een raam naar de besneeuwde tuin',
    'room3-2.jpg': 'Kamer 3 — een tweepersoonsbed, een eenpersoonsbed en een eigen badkamer',
    'room3-3.jpg': 'Kamer 3 — goudkleurig behang met bladmotief achter het verlichte hoofdbord',
    'room4-1.jpg': 'Kamer 4 — een tweepersoonsbed in een nis tussen houten stijlen',
    'room4-2.jpg': 'Kamer 4 — een kaars op de vensterbank, het bed en een bureau',
    'room4-3.jpg': 'Kamer 4 — een bureau, schilderijen en de deur naar de eigen badkamer',
    'window-candle.jpg': 'Een kaars op de vensterbank en de besneeuwde tuin bij schemering',
  },
  fr: {
    '01-house-summer.jpg': 'La Villa Rudolf depuis le grand jardin — pignon à colombages, véranda et terrasse',
    'summer-house.jpg': 'La dépendance avec ses hamacs et l’allée en été',
    'exterior.jpg': 'Le jardin avec les hamacs et la dépendance, vue de face',
    'summer-drive.jpg': 'L’allée vers la villa entre de grands arbres en été',
    '02-playground-house.jpg': 'La maison de côté avec le pont de cordes et la structure d’escalade de l’aire de jeux',
    'tile-playground.jpg': 'La villa avec le pont de cordes en bois de l’aire de jeux au premier plan',
    'pergola-exterior.jpg': 'L’abri en bois sur la pelouse en été',
    'pergola.jpg': 'L’abri en bois avec ses chaises devant la forêt d’automne',
    'tile-pergola.jpg': 'L’abri en bois au bord du jardin parmi de grands arbres',
    '05-pergola-autumn.jpg': 'L’abri de côté en automne devant le feuillage jaune et orange',
    'pergola-view.jpg': 'Sous l’abri — une longue table et des chaises sous la charpente',
    'gallery1.jpg': 'Sous l’abri — une longue table et des chaises sous la charpente en bois, avec le barbecue',
    'gallery3.jpg': 'Coin repas sous l’abri avec vue sur la villa entre les arbres',
    'gallery5.jpg': 'Vue de l’abri vers la villa à travers le jardin et l’aire de jeux',
    'season-summer.jpg': 'La terrasse de la piscine avec les transats et la villa sous un ciel d’été spectaculaire',
    '03-pool-hall-exterior.jpg': 'La couverture vitrée de la piscine vue de l’extérieur et une rangée de transats sur la pelouse',
    'pool-storm.jpg': 'La piscine et la maison sous des nuages d’orage',
    '07-gabion-pool-day.jpg': 'Le mur de soutènement en gabions, la pelouse et la piscine couverte de jour',
    'tile-firepit.jpg': 'La terrasse en gabions avec le coin feu et le ponton en bois près de la piscine, de jour',
    '04-terrace-loungers.jpg': 'La terrasse de la piscine avec une longue rangée de transats',
    'pool-sunbeds.jpg': 'La villa avec la piscine couverte et une rangée de transats sur la pelouse',
    'gallery2.jpg': 'La couverture vitrée de la piscine et la terrasse en grès avec les transats',
    'gallery4.jpg': 'La piscine couverte, les transats sur la terrasse et la villa à l’arrière-plan',
    'am-pool-open.jpg': 'La piscine avec la couverture ouverte un jour d’été',
    'pool-day.jpg': 'La piscine chauffée sous la couverture vitrée',
    'tile-pool.jpg': 'Le plan d’eau de la piscine chauffée avec les transats et la villa derrière',
    '17-pool-hall-interior.jpg': 'La piscine couverte — vue symétrique sous la couverture vitrée',
    'playground.jpg': 'Un coin enfants avec tapis de jeu et jouets',
    'sauna-hall.jpg': 'Le vestiaire du coin bien-être — entrée du sauna finlandais et banc',
    '18-sauna-inside.jpg': 'À l’intérieur du sauna finlandais — bancs en bois clair et poêle',
    'am-wellness.jpg': 'Bien-être — entrée du sauna finlandais et douche carrelée',
    'int-wellness.jpg': 'Le coin bien-être de l’autre côté — sauna, douche et banc sur le carrelage',
    'int-bath.jpg': 'La douche près du sauna, carrelage aux tons bruns',
    '15-ensuite-bathroom.jpg': 'La salle de bains d’une chambre — douche et lavabo sur un meuble en chêne',
    'bath-room2.jpg': 'Une salle de bains avec douche d’angle et lavabo',
    'bath-room3.jpg': 'Une salle de bains avec WC, radiateur sèche-serviettes et meuble en chêne',
    '11-winter-day.jpg': 'La Villa Rudolf en plein soleil d’hiver sous les arbres enneigés',
    'winter-snow.jpg': 'Le jardin enneigé et la villa entre les grands arbres',
    '12-winter-garden.jpg': 'Vue sur la villa à travers le jardin enneigé, entre de hauts épicéas',
    'winter-forest.jpg': 'Un chemin enneigé et la forêt d’épicéas près de la villa',
    '13-frozen-apples.jpg': 'Un pommier aux pommes gelées dans la neige, à contre-jour',
    '09-estate-blue-hour.jpg': 'Tout le terrain vu de l’étage à l’heure bleue — piscine, coin feu, abri et grange',
    'firepit-sunset.jpg': 'Le coin feu et la piscine au coucher du soleil sur les crêtes',
    'firepit-dusk.jpg': 'Le terrain au crépuscule — piscine couverte éclairée, coin feu et abri',
    '08-firepit-night.jpg': 'Le coin feu la nuit — un cercle de fauteuils et des gabions éclairés par des LED',
    '06-pergola-night.jpg': 'L’abri la nuit — l’intérieur éclairé brille chaleureusement dans l’obscurité',
    'pergola-night.jpg': 'L’abri la nuit, éclairé de l’intérieur dans le jardin sombre',
    'pool-night.jpg': 'La couverture de la piscine éclairée et la maison à la nuit tombée',
    'gallery6.jpg': 'La villa et la piscine éclairée en bleu à la nuit tombée, avec une rangée de transats',
    'aerial-night.jpg': 'Vue aérienne de nuit du terrain — la piscine lumineuse et les allées éclairées',
    'areal-night.jpg': 'Prise de vue aérienne nocturne de tout le terrain — piscine et abri illuminés',
    'evening-window.jpg': 'Vue de la maison sur la piscine éclairée à la nuit tombée',
    '10-winter-night-framed.jpg': 'La villa la nuit encadrée de branches enneigées, lumière chaude sur la neige',
    'winter-night.jpg': 'Nuit d’hiver — le chemin enneigé et la piscine éclairée',
    'winter-night-close.jpg': 'La villa par une nuit d’hiver sous la lune, fenêtres chaleureuses dans la neige',
    'kitchen-day-1.jpg': 'La cuisine commune de jour — une longue table en bois, les meubles de cuisine et trois fenêtres sur le jardin',
    'kitchen-day-2.jpg': 'La table pour tout le groupe, un tableau d’avion sur tout le mur et un grand réfrigérateur',
    'kitchen-day-3.jpg': 'La longue table et ses chaises en bois sous un tableau d’avion en sept parties',
    'kitchen-day-4.jpg': 'Vue le long de la table, avec une bougie, vers les fenêtres et le jardin enneigé',
    'kitchen-day-5.jpg': 'La table, le réfrigérateur et les meubles de cuisine avec four',
    'kitchen-evening-1.jpg': 'La cuisine commune le soir — la longue table et le crépuscule bleu derrière les fenêtres',
    'kitchen-evening-2.jpg': 'La salle à manger le soir — la table avec des bougies et le tableau d’avion au mur',
    'hall-1.jpg': 'Le hall d’entrée — meuble à chaussures, miroir et portes vers la cuisine et une chambre',
    'hall-2.jpg': 'Le hall d’entrée aux murs en enduit gris, avec un grand meuble à chaussures et un miroir',
    'hall-3.jpg': 'L’escalier vers le premier étage et la porte d’entrée',
    'hall-4.jpg': 'Vue depuis l’entrée sur le hall, l’escalier et le meuble à chaussures',
    'landing-1.jpg': 'Le palier du premier étage — trois fenêtres au-dessus de l’escalier et un banc',
    'landing-2.jpg': 'La rampe de l’escalier au premier étage et l’entrée de l’appartement',
    'landing-3.jpg': 'Placards intégrés sur le palier du premier étage',
    'suite-1.jpg': 'Le séjour de l’appartement — une table et ses chaises, un long canapé et l’escalier vers les combles',
    'suite-2.jpg': 'L’appartement — la grande table et sa propre cuisine au fond',
    'suite-3.jpg': 'L’appartement — le long canapé, un poteau en bois et les fenêtres sur le jardin',
    'suite-billiard-1.jpg': 'La table de billard de l’appartement, près des fenêtres sur le jardin enneigé',
    'suite-billiard-2.jpg': 'Le billard de l’appartement, avec le canapé et l’escalier au fond',
    'suite-billiard-3.jpg': 'Les boules de billard prêtes pour une partie',
    'suite-bedroom-1.jpg': 'La chambre de l’appartement au premier étage — un lit double, des tableaux et une fenêtre à rideaux',
    'suite-bedroom-2.jpg': 'La chambre de l’appartement — papier peint géométrique derrière la tête de lit rétroéclairée',
    'room1-1.jpg': 'Chambre 1 — un lit double à tête de lit rétroéclairée, quatre tableaux et une fenêtre sur le jardin',
    'room1-2.jpg': 'Chambre 1 — le lit, une armoire en chêne et un bureau',
    'room1-3.jpg': 'Chambre 1 — un bow-window à trois fenêtres sur le jardin enneigé',
    'room1-4.jpg': 'Chambre 1 — la vue depuis le lit sur le jardin en hiver',
    'room1-5.jpg': 'Chambre 1 — quatre tableaux sur le papier peint moucheté',
    'room2-1.jpg': 'Chambre 2 — un tableau en six parties au-dessus du lit simple et deux fenêtres',
    'room2-2.jpg': 'Chambre 2 — un lit double, une grande armoire et une salle de bains privée',
    'room2-3.jpg': 'Chambre 2 — toute la pièce, avec un lit double et un lit simple',
    'room2-4.jpg': 'Chambre 2 — la vue depuis le lit vers les tableaux et la fenêtre',
    'room3-1.jpg': 'Chambre 3 — six tableaux au-dessus du lit simple et une fenêtre sur le jardin enneigé',
    'room3-2.jpg': 'Chambre 3 — un lit double, un lit simple et une salle de bains privée',
    'room3-3.jpg': 'Chambre 3 — papier peint à feuilles dorées derrière la tête de lit rétroéclairée',
    'room4-1.jpg': 'Chambre 4 — un lit double dans une alcôve entre des poteaux en bois',
    'room4-2.jpg': 'Chambre 4 — une bougie sur le rebord de la fenêtre, le lit et un bureau',
    'room4-3.jpg': 'Chambre 4 — un bureau, des tableaux et la porte de la salle de bains privée',
    'window-candle.jpg': 'Une bougie sur le rebord de la fenêtre et le jardin enneigé au crépuscule',
  },
};
/* Fotky karet „Kam na výlet" (pořadí = vylety.items). JEN skutečné snímky z repa —
   žádné AI/stažené fotky. Sněžka/hory, letní cesta lesem, lyžování, hřiště pro děti. */
/* Fotky ke kartám sekce #vylety. Sekce je JEN LETNÍ, takže tu nesmí být zimní
   záběr — dvě takové tu do 7/2026 byly (winter-forest, winter-snow) a patřily
   ke kartám o lyžování, které majitel z letní stránky nechal odstranit.
   Pořadí odpovídá pořadí v t.vylety.items. */
const TRIP_IMAGES = [
  'media/trips/snezka-cablecar.jpg',
  'media/gallery/summer-drive.jpg',
  'media/trips/cernohorske-raseliniste.jpg',
  'media/trips/baumwipfelpfad.jpg',
];

function tt() { return T[state.lang] || T.cs; }
function resolve(obj, path) { return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj); }
function $(sel, root) { return (root || document).querySelector(sel); }
function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function el(tag, attrs, kids) {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'class') n.className = attrs[k];
    else if (k === 'text') n.textContent = attrs[k];
    else if (k === 'html') n.innerHTML = attrs[k];
    else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
    else n.setAttribute(k, attrs[k]);
  }
  if (kids) (Array.isArray(kids) ? kids : [kids]).forEach((c) => c != null && n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  return n;
}
const slotIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"></rect><circle cx="8.5" cy="10" r="1.6"></circle><path d="M21 16l-5-5-9 9"></path></svg>';
function slot(label) { return el('div', { class: 'vr-slot', html: slotIcon() + '<span>' + label + '</span>' }); }

/* ============================ i18n text application ============================ */
function setTexts() {
  const t = tt();
  $all('[data-t]').forEach((n) => {
    const v = resolve(t, n.getAttribute('data-t'));
    if (typeof v === 'string') n.textContent = fillFacts(v);
  });
  $all('[data-t-ph]').forEach((n) => {
    const v = resolve(t, n.getAttribute('data-t-ph'));
    if (typeof v === 'string') n.setAttribute('placeholder', fillFacts(v));
  });
  // aria-label ovládacích prvků (lightbox, karusel, kalendář, menu) — čtečky
  // obrazovky v EN/DE/PL nemají slyšet česky
  $all('[data-t-aria]').forEach((n) => {
    const v = resolve(t, n.getAttribute('data-t-aria'));
    if (typeof v === 'string') n.setAttribute('aria-label', fillFacts(v));
  });
  // trusted, first-party HTML strings (e.g. hero sub with <em> accent)
  $all('[data-t-html]').forEach((n) => {
    const v = resolve(t, n.getAttribute('data-t-html'));
    if (typeof v === 'string') n.innerHTML = fillFacts(v);
  });
  applyVideoAria();
  applyGalleryNote();  // „Všechny fotky ({n})" — počet do poznámky galerie
  applyTripCounts();   // {n} v okruzích a v nadpisu mapy (plurály podle jazyka)
  renderArrive();      // blok „Než dorazíte"
  document.documentElement.lang = state.lang;
}

/* ============================ Dynamic list renders ============================ */
/* RYCHLÁ FAKTA POD HEREM se od 7/2026 nevykreslují z JS — jsou staticky
   v index.html (#vr-facts) s klíči facts.* a čísla se do nich dosazují
   z VR_FACTS. Důvod: text, který ve stránce fyzicky není, se neindexuje,
   a sezónní wellness dlaždice tam proto musí být v obou zněních naráz
   (léto: bazén + sauna, zima: sauna + lyžárna — bazén v zimě nejede). */

/* Datum ověření hodnocení — lokalizovaný formát z VR_REVIEWS.checkedAt (ISO). */
function fmtCheckedAt(iso) {
  const p = String(iso).split('-'); if (p.length !== 3) return iso;
  const y = +p[0], m = +p[1], d = +p[2];
  if (state.lang === 'en') {
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] || m;
    return mon + ' ' + d + ', ' + y;
  }
  if (MON_SHORT[state.lang]) return d + ' ' + (MON_SHORT[state.lang][m - 1] || m) + ' ' + y; // nl / fr: 9 okt. 2026
  return d + '. ' + m + '. ' + y; // cs / de / pl
}

/* Řádek hodnocení (Google / Airbnb / Booking.com) + poznámka „ověřeno …".
   TOHLE JE ZÁROVEŇ NÁHRADA ZA ZRUŠENÉ TLAČÍTKO „Zobrazit všechny recenze":
   každý chip je proklik na profil dané platformy, kde host uvidí VŠECHNY
   recenze — a to i mnohem víc, než jich kdy bylo ve zrušené sekci #recenze.
   Každá platforma si drží SVOU ŠKÁLU (5★ / 10 bodů), nic se nepřepočítává. */
function renderRatings() {
  const t = tt();
  const host = $('#vr-ratings'); if (!host) return; host.innerHTML = '';
  host.appendChild(el('span', { class: 'vr-eyebrow vr-ratings-eyebrow', text: t.ratings.eyebrow }));
  const row = el('div', { class: 'vr-ratings-row' });
  VR_REVIEWS.platforms.filter((p) => !p.hidden).forEach((p) => {
    const dec = state.lang === 'en' ? '.' : ',';
    const num = p.rating.toFixed(1).replace('.', dec);
    const scoreTxt = p.outOf === 5 ? num : num + '/10';
    const link = el('a', {
      class: 'vr-rating', href: p.url, target: '_blank', rel: 'noopener noreferrer',
      'aria-label': p.name + ' ' + scoreTxt + ' (' + p.count + ' ' + t.ratings.reviewsWord + ')',
    }, [
      el('span', { class: 'vr-rating-plat', text: p.name }),
      el('span', { class: 'vr-rating-score' }, [
        el('b', { text: scoreTxt }),
        p.outOf === 5 ? el('i', { class: 'vr-star', 'aria-hidden': 'true', text: '★' }) : null,
      ]),
      el('span', { class: 'vr-rating-count', text: '(' + p.count + ' ' + t.ratings.reviewsWord + ')' }),
      el('span', { class: 'vr-rating-arrow', 'aria-hidden': 'true', text: '↗' }),
    ]);
    row.appendChild(link);
  });
  host.appendChild(row);
  host.appendChild(el('div', { class: 'vr-ratings-note', text: t.ratings.verified + ' ' + fmtCheckedAt(VR_REVIEWS.checkedAt) }));
}

/* Zvolí text recenze pro aktuální UI jazyk:
   – vlastní jazyk recenze → originál; cs → český překlad (jinak originál);
   – ostatní → originál (krátké citace), případně český překlad jako fallback. */
function reviewText(r) {
  const L = state.lang;
  if (r.lang === L && r.quote) return r.quote;
  if (L === 'cs') return r.quote_cs || r.quote;
  return r.quote || r.quote_cs;
}
function platformByKey(k) { return VR_REVIEWS.platforms.find((p) => p.key === k) || {}; }
/* Citace, které stojí na bazénu (`pool: true`), se v ZIMĚ nezobrazují — bazén
   v zimě nejede a recenze začínající „Der Pool…" by vyrobila přesně to
   očekávání, které se při příjezdu rozbije. Nikdy ne na nulu: i po odfiltrování
   zbývají čtyři, a pojezd si sadu stejně několikrát zopakuje. */
function reviewsForSeason() {
  return VR_REVIEWS.items.filter((r) => !(state.season === 'zima' && r.pool));
}
/* Spodní sekce „Co říkají hosté" (#recenze) BYLA ZRUŠENA (7/2026, majitel):
   duplikovala pás pod heroem a stejně odkazovala na platformy. Jediné místo,
   kde recenze na webu žijí, je teď pojezd v pásu — viz renderTrustBand(). */

/* ============================ VIDEO: PŘEHRÁVAČ V PLOŠE ============================
   Majitel (7/2026): „Ten YouTube button vypadá dost hrozně. Co kdybychom ho dali
   úplně pryč, nechali to video přehrávat… chybí tam ty titulky… byl by tam čudlík
   na to, že by se zapnul zvuk… a ještě možnost to přehrát přímo v YouTube.
   A mohl by tam být ještě slider."

   Volba cesty: youtube-nocookie iframe, ne vlastní přehrávač nad mp4.
   · Titulky jsou VYPÁLENÉ v obraze, takže stačí neořezávat snímek (CSS 16:9).
   · Časová osa (slider), hlasitost i celoobrazovka = nativní controls=1.
     Fungují i s vypnutým naším JS a na všech platformách stejně.
   · Zdrojová videa mají 7:36 (116 MB) a 10:33 (74 MB). Vlastní hosting by
     znamenal desítky MB v repu bez adaptivní kvality — proti smyslu zadání
     („ať u toho lidi zůstanou"), protože na mobilních datech by se to nerozjelo.

   ŠETRNOST (nic se nenačte předem):
   · iframe vzniká teprve při vstupu plochy do viewportu (IntersectionObserver).
   · Mimo viewport se přehrávání pauzuje (postMessage pauseVideo).
   · prefers-reduced-motion / spořič dat / displej pod 640 px → žádný autoplay:
     zůstane poster a tlačítko „Přehrát video". Do kliknutí neodejde na YouTube
     jediný požadavek.
   · Přepnutí sezóny zbourá iframe skryté sezóny, aby nehrál na pozadí. */

const YT_ORIGIN = 'https://www.youtube-nocookie.com';
const VID_ICONS = {
  /* reproduktor přeškrtnutý = teď je ticho, klik zapne zvuk */
  off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.2-3.9v2.1l2.1 2.1c.1-.1.1-.2.1-.3zM19 12c0 .9-.2 1.7-.5 2.4l1.5 1.5A7.9 7.9 0 0 0 21 12a8 8 0 0 0-6.7-7.9v2.1C17 6.8 19 9.2 19 12zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.7l4.3 4.3c-.7.5-1.4.9-2.3 1.1v2.1c1.4-.2 2.6-.8 3.7-1.6l2 2 1.3-1.3-8.7-8.7L4.3 3zM12 4 9.9 6.1 12 8.2V4z"/></svg>',
  /* reproduktor s vlnami = zvuk hraje, klik ho vypne */
  on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05A4.47 4.47 0 0 0 16.5 12zM14 3.23v2.06A7 7 0 0 1 14 18.7v2.06A9 9 0 0 0 14 3.23z"/></svg>',
};

/* Autoplay smí jen tam, kde nikoho nepřekvapí a nestojí data. */
function vidAutoAllowed() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.innerWidth && window.innerWidth < 640) return false;
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType || ''))) return false;
  } catch (e) {}
  return true;
}
/* Příkaz do přehrávače (dokumentované postMessage rozhraní enablejsapi=1). */
function vidCmd(box, func, args) {
  const f = box && box.querySelector('iframe');
  if (!f || !f.contentWindow) return;
  try {
    f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), YT_ORIGIN);
  } catch (e) {}
}
function vidLabel(box) {
  const l = vidPart(box, '.vr-vid-label');
  return (l && l.textContent) || 'Villa Rudolf';
}
/* Čudlík na zvuk i popisek leží v liště POD plochou, tedy vedle .vr-vidbox
   uvnitř téhož .vr-vid — hledá se proto od společného rodiče. */
function vidPart(box, sel) {
  const wrap = box && box.closest('.vr-vid');
  return wrap ? wrap.querySelector(sel) : null;
}
/* Přepíše text i ikonu čudlíku podle toho, co zrovna platí. */
function vidSyncSound(box) {
  const btn = vidPart(box, '.vr-vid-sound'); if (!btn) return;
  const t = tt(), v = t.video || {};
  const on = btn.getAttribute('data-sound') === 'on';
  const tx = btn.querySelector('.vr-vid-sound-tx');
  const ic = btn.querySelector('.vr-vid-sound-ic');
  const label = on ? (v.soundOff || 'Mute') : (v.soundOn || 'Sound on');
  if (tx) { tx.textContent = label; tx.setAttribute('data-t', on ? 'video.soundOff' : 'video.soundOn'); }
  if (ic) ic.innerHTML = on ? VID_ICONS.on : VID_ICONS.off;
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.setAttribute('aria-label', label + ' — ' + vidLabel(box));
}
/* Vloží přehrávač. muted=true → tichý autoplay při doscrollování;
   muted=false → uživatel sám klikl na „Přehrát video", takže zvuk rovnou hraje. */
function vidMount(box, muted) {
  if (!box || box.dataset.mounted === '1') return;
  const id = box.getAttribute('data-yt'); if (!id) return;
  const slot = box.querySelector('.vr-vid-slot'); if (!slot) return;
  box.dataset.mounted = '1';
  const p = [
    'autoplay=1', 'mute=' + (muted ? '1' : '0'), 'playsinline=1',
    'controls=1',            // časová osa, hlasitost, celoobrazovka — nativní
    'rel=0', 'modestbranding=1', 'enablejsapi=1',
    'origin=' + encodeURIComponent(location.origin),
  ].join('&');
  const frame = el('iframe', {
    src: YT_ORIGIN + '/embed/' + id + '?' + p,
    title: vidLabel(box),
    allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
    allowfullscreen: '', frameborder: '0', loading: 'lazy',
  });
  slot.appendChild(frame);
  const start = box.querySelector('.vr-vid-start'); if (start) start.setAttribute('hidden', '');
  const sound = vidPart(box, '.vr-vid-sound');
  if (sound) { sound.setAttribute('data-sound', muted ? 'off' : 'on'); sound.removeAttribute('hidden'); vidSyncSound(box); }
  /* Přihlášení k odběru stavu přehrávače — jen kvůli tomu, aby čudlík neříkal
     „Zapnout zvuk", když si ho host mezitím pustil nativním ovládáním. */
  frame.addEventListener('load', () => {
    try {
      frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: id, channel: 'widget' }), YT_ORIGIN);
    } catch (e) {}
  });
}
function vidUnmount(box) {
  if (!box) return;
  const slot = box.querySelector('.vr-vid-slot'); if (slot) slot.innerHTML = '';
  delete box.dataset.mounted; delete box.dataset.autopaused; delete box.dataset.ytState;
  const sound = vidPart(box, '.vr-vid-sound');
  if (sound) { sound.setAttribute('hidden', ''); sound.setAttribute('data-sound', 'off'); }
  const start = box.querySelector('.vr-vid-start');
  if (start && !vidAutoAllowed()) start.removeAttribute('hidden');
}
/* Sezóna se přepnula → zbourat přehrávač té, která zmizela (jinak hraje pod
   stránkou dál). Skrytá plocha má hidden i display:none, takže IO ji nevzkřísí. */
function vidResetHidden() {
  $all('.vr-vid').forEach((v) => {
    if (v.hasAttribute('hidden')) {
      const box = v.querySelector('.vr-vidbox');
      if (box && box.dataset.mounted === '1') vidUnmount(box);
    }
  });
}
function wireVideos() {
  const boxes = $all('.vr-vidbox[data-yt]');
  if (!boxes.length) return;
  const auto = vidAutoAllowed();
  boxes.forEach((box) => {
    const start = box.querySelector('.vr-vid-start');
    const sound = vidPart(box, '.vr-vid-sound');
    if (start) {
      if (!auto) start.removeAttribute('hidden');
      start.addEventListener('click', () => vidMount(box, false));  // gesto = smí i zvuk
    }
    if (sound) {
      sound.addEventListener('click', () => {
        const on = sound.getAttribute('data-sound') === 'on';
        sound.setAttribute('data-sound', on ? 'off' : 'on');
        vidCmd(box, on ? 'mute' : 'unMute');
        if (!on) vidCmd(box, 'setVolume', [100]);
        vidSyncSound(box);
      });
    }
  });
  if (!auto) return;                                   // poster + tlačítko, nic víc
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const box = en.target;
      if (en.isIntersecting) {
        if (box.dataset.mounted !== '1') { vidMount(box, true); return; }
        // Rozjet znovu jen to, co jsme sami uspali. Když si host video zastavil,
        // odscrolloval a vrátil se, nesmí mu to skočit zpátky do přehrávání.
        if (box.dataset.autopaused === '1') { delete box.dataset.autopaused; vidCmd(box, 'playVideo'); }
      } else if (box.dataset.mounted === '1') {
        const st = box.dataset.ytState;                 // '' = přehrávač mlčí, chováme se konzervativně
        if (st === '' || st === undefined || st === '1' || st === '3') {
          vidCmd(box, 'pauseVideo');                    // mimo obraz nemá co hrát
          box.dataset.autopaused = '1';
        }
      }
    });
  }, { threshold: 0.35 });
  boxes.forEach((box) => io.observe(box));
  /* Zprávy z přehrávače. Zajímají nás dvě pole: `muted` (ať čudlík neříká
     „Zapnout zvuk", když si ho host mezitím pustil nativním ovládáním)
     a `playerState` (ať víme, jestli video zastavil host, nebo my). */
  if (!window.__vrVidMsg) {
    window.__vrVidMsg = true;
    window.addEventListener('message', (e) => {
      if (e.origin !== YT_ORIGIN || typeof e.data !== 'string') return;
      let d; try { d = JSON.parse(e.data); } catch (err) { return; }
      const info = d && d.info; if (!info) return;
      $all('.vr-vidbox[data-yt]').forEach((box) => {
        const f = box.querySelector('iframe');
        if (!f || f.contentWindow !== e.source) return;
        if (info.playerState != null) box.dataset.ytState = String(info.playerState);
        if (info.muted != null) {
          const sound = vidPart(box, '.vr-vid-sound'); if (!sound) return;
          const want = (info.muted === true || info.muted === 'true') ? 'off' : 'on';
          if (sound.getAttribute('data-sound') !== want) { sound.setAttribute('data-sound', want); vidSyncSound(box); }
        }
      });
    });
  }
}
/* Lokalizace čudlíku (text se mění podle stavu, takže data-t sám nestačí). */
function applyVideoAria() {
  $all('.vr-vidbox[data-yt]').forEach((box) => {
    vidSyncSound(box);
    const start = box.querySelector('.vr-vid-start');
    if (start) start.setAttribute('aria-label', ((tt().video && tt().video.start) || 'Play') + ': ' + vidLabel(box));
    const frame = box.querySelector('iframe');
    if (frame) frame.setAttribute('title', vidLabel(box));
  });
}

/* Blok vzdáleností pro sekci Lokalita (ilustrativní mapa je statická v HTML). */
/* ---------- Lokalita: počty výletů, okruhy, „Než dorazíte", sezónní lead ---------- */
/* Plurál: čeština a polština mají tři tvary (1 / 2–4 / 5+), ostatní dva. Francouzština
   bere jednotné číslo i pro nulu („0 destination"). */
function pluralForm(lang, n) {
  if (lang === 'cs') return n === 1 ? 0 : (n >= 2 && n <= 4 ? 1 : 2);
  if (lang === 'fr') return n <= 1 ? 0 : 1;
  if (lang === 'pl') {
    if (n === 1) return 0;
    const d = n % 10, h = n % 100;
    return (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) ? 1 : 2;
  }
  return n === 1 ? 0 : 1;
}
/* Prvky s data-tpl + data-count nesou šablonu s {n} (řetězec nebo pole tvarů). */
function applyTripCounts() {
  const t = tt();
  $all('[data-tpl][data-count]').forEach((n) => {
    const v = resolve(t, n.getAttribute('data-tpl'));
    const key = n.getAttribute('data-count');
    const num = VR_TRIP_COUNTS[key] != null ? VR_TRIP_COUNTS[key] : VR_TRIP_COUNTS.total;
    let tpl = v;
    if (Array.isArray(v)) tpl = v[Math.min(pluralForm(state.lang, num), v.length - 1)];
    if (typeof tpl !== 'string') return;
    n.textContent = fillFacts(tpl.replace('{n}', String(num)));
  });
}
/* Blok „Než dorazíte". KAŽDÁ SEZÓNA MÁ JINÉ PRIORITY (verdikt, bod e):

   ZIMA — host řeší skibus, parkování a cestu autem. Vlak a autobus se slévají
   do jednoho řádku (nemažou se, vždycky někdo dojíždí zvlášť) a Drážďany
   vypadnou. Ne však na německé verzi: Sasko je reálný zdrojový trh německých
   skupin a tam ta vzdálenost rozhoduje nejvíc (verdikt, chyba č. 13 — „mazat
   Drážďany všude" je chyba, řeší se to variantou, ne mazáním).

   LÉTO (7/2026, majitel) — skibus pryč (v létě nejezdí) a tři řádky dojezdů
   z metropolí se slévají do jediného nenápadného „Autem" na konci seznamu.
   Ten řádek je poslední místo na webu, kde dojezd z Prahy a Vratislavi ještě
   stojí; z pásu čísel nad mapou v létě zmizel úplně. */
function renderArrive() {
  const t = tt();
  const host = $('#vr-lok-arrive'); if (!host) return; host.innerHTML = '';
  const L = t.lokalita || {};
  let rows = (L.arrive || []).slice();
  if (state.season === 'zima') {
    rows = rows.filter((r) => !(r.id === 'dresden' && state.lang !== 'de'));
    const tw = L.arriveTransitWinter;
    if (tw) {
      const at = rows.findIndex((r) => r.id === 'train');
      rows = rows.filter((r) => r.id !== 'train' && r.id !== 'bus');
      if (at >= 0) rows.splice(at, 0, tw);
    }
    // Skibus a parkování nahoru; zbytek si drží pořadí (Array#sort je stabilní).
    const rank = { skibus: 0, parking: 1 };
    rows.sort((a, b) => (rank[a.id] != null ? rank[a.id] : 9) - (rank[b.id] != null ? rank[b.id] : 9));
  } else {
    // LÉTO: skibus v létě nejezdí, tak ho tu nikdo nehledá. A tři samostatné
    // řádky dojezdů (Praha / Vratislav / Drážďany) majitel v letní verzi
    // nechtěl — slévají se do jednoho nenápadného řádku „Autem" úplně dole.
    // Nemažou se úplně: „kolik to je z Prahy" je pořád legitimní otázka.
    rows = rows.filter((r) => r.id !== 'skibus' && r.id !== 'praha' && r.id !== 'wroclaw' && r.id !== 'dresden');
    if (L.arriveCarSummer) rows.push(L.arriveCarSummer);
  }
  rows.forEach((r) => {
    host.appendChild(el('div', { class: 'vr-lok-arrive-row' }, [
      el('dt', { text: r.k }), el('dd', { text: r.v }),
    ]));
  });
}
/* Lead sekce Lokalita je SEZÓNNĚ DĚLENÝ SLOT — obě znění (lokalita.lead /
   lokalita.leadWinter) jsou staticky v index.html a přepínají se stylem. */
/* Živé počty z katalogu průvodce. Selhání je bezbolestné — zůstanou fallback čísla.
   POČTY JSOU SEZÓNNÍ: katalog nese u části cílů pole `seasons` (["summer"] /
   ["winter"]), a plánovač podle něj filtruje. Kdyby homepage počítala všechny
   záznamy, ukazovala by v zimě číslo, které plánovač nikdy nezobrazí. Proto se
   tady používá TÁŽ podmínka jako v assets/planner.js (seasonOk) a počty se
   přepočítají i při přepnutí sezóny. Žádné číslo o katalogu nesmí být natvrdo
   v textu ani v <title> — vždycky by bylo v jedné ze sezón špatně. */
function tripSeasonOk(tr) {
  const s = tr && tr.seasons;
  if (!Array.isArray(s) || !s.length) return true;   // bez značky = celoročně
  return s.indexOf(state.season === 'zima' ? 'winter' : 'summer') >= 0;
}
let TRIPS_RAW = null;   // slim katalog {zone, seasons} — drží se kvůli přepnutí sezóny
function countTrips(trips) {
  const c = { foot: 0, car: 0, day: 0, total: 0 };
  trips.filter(tripSeasonOk).forEach((tr) => {
    if (tr.zone === 'villa') c.foot++;
    else if (tr.zone === 'near') c.car++;
    else if (tr.zone === 'far') c.day++;
  });
  c.foot += VR_LOCAL_EXTRA.foot; c.car += VR_LOCAL_EXTRA.car; c.day += VR_LOCAL_EXTRA.day;
  c.total = c.foot + c.car + c.day;
  return c;
}
/* Přepočítá počty pro AKTUÁLNÍ sezónu (volá se i ze setSeason). */
function applySeasonTripCounts() {
  if (!Array.isArray(TRIPS_RAW) || !TRIPS_RAW.length) { applyTripCounts(); return; }
  const c = countTrips(TRIPS_RAW);
  if (!c.total) { applyTripCounts(); return; }
  VR_TRIP_COUNTS.foot = c.foot; VR_TRIP_COUNTS.car = c.car;
  VR_TRIP_COUNTS.day = c.day; VR_TRIP_COUNTS.total = c.total;
  applyTripCounts();
}
function loadTripCounts() {
  const apply = (list) => {
    if (!Array.isArray(list) || !list.length) return;
    TRIPS_RAW = list;
    applySeasonTripCounts();
  };
  try {
    const raw = localStorage.getItem(TRIPS_CACHE_KEY);
    if (raw) {
      const c = JSON.parse(raw);
      if (c && Date.now() - c.at < TRIPS_TTL && Array.isArray(c.list)) { apply(c.list); return; }
    }
  } catch (e) {}
  if (typeof fetch !== 'function') return;
  fetch(TRIPS_URL, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const trips = d && (Array.isArray(d) ? d : d.trips);
      if (!Array.isArray(trips) || !trips.length) return;
      // Do keše jde jen to, co pro počty potřebujeme (zóna + sezónní značka).
      const list = trips.map((tr) => ({ zone: tr.zone, seasons: tr.seasons }));
      if (!countTrips(list).total) return; // neznámý formát → ponech fallback
      try { localStorage.setItem(TRIPS_CACHE_KEY, JSON.stringify({ at: Date.now(), list: list })); } catch (e) {}
      apply(list);
    })
    .catch(() => {});
}

/* VYBAVENÍ SE UŽ Z JS NEVYKRESLUJE.
   Od 7/2026 je celý seznam staticky v index.html (#vr-amen) jako JEDEN zdroj
   položek; sezónní pořadí i velikost karet dává CSS `order` (viz .vr-amen
   v site.css), sezónně neplatné položky schová [data-season-only].
   Důvod: text, který ve stránce fyzicky není, se neindexuje — a hlavně tím
   zmizel oddělený blok „A k tomu celoročně", ve kterém byla zahrabaná LYŽÁRNA.
   BAZÉN JE V ZIMĚ MIMO PROVOZ (majitel 7/2026: „v zimě ho tam vůbec nedávej,
   ať nemají pocit, že přijedou a budou mít bazén") — jeho karta má proto
   data-season-only="leto" a v zimě se vůbec nevykreslí. */

/* Ložnice a lůžka — přehledná mřížka karet (Suite jako široká featured karta +
   4 pokoje). Data potvrzena majitelem; u Suite se drží střízlivé „3 ložnice
   s manželskými postelemi, až 10 hostů" (zbylá lůžka se nevymýšlejí). */
const bedIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17v-6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v6"></path><path d="M2 17h20"></path><path d="M2 20v-3M22 20v-3"></path><path d="M6 9V7.5A1.5 1.5 0 0 1 7.5 6h9A1.5 1.5 0 0 1 18 7.5V9"></path></svg>';
const guestsIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path></svg>';
/* ===================== Interiérový karusel (#loznice) =====================
   Majitel: „hover vypadá klikatelně, klikneš a nic. Chci nekonečný karusel a aby
   z něj pěkně vystoupila 360." Sekce je teď tažný NEKONEČNÝ karusel interiéru
   (pokoje + kuchyně + sauna + wellness + koupelny + podkroví). Klik → lightbox;
   kde existuje zimní 360° scéna, i tlačítko „Prohlédnout ve 360°". Ovládání:
   myš (drag), trackpad/kolečko, dotyk, šipky i klávesnice; při prefers-reduced-
   motion žádné auto-posouvání. Rozpis lůžek zůstává jako textový blok pod ním.
   Fotky VÝHRADNĚ z lednové sady 2026 (generace interiérů se nemíchá).
   pano = ID scény v ZIMNÍ 360° sadě (PANO_SETS.zima), kde daný prostor existuje.
   Schválně ID, ne pořadí: vkládání nových scén do prohlídky nesmí tiše přehodit
   tlačítka „Prohlédnout ve 360°" na jiné místnosti (což se stalo).

   PŘIŘAZENÍ POKOJŮ (opraveno): dřívější rozdělení vzniklo odhadem podle tapet.
   Nově je každá fotka spárovaná s panoramatem, jehož identitu potvrzuje
   majitelova vlastní keypano prohlídka (vr-pano-mapovani.md), a s majitelovými
   per-pokoj složkami fotek (Villa Rudolf_web size/3_VR_Room 1 … 1_VR_Suite):
     Pokoj 1  = kropenatá tapeta, arkýř se třemi okny     → pano IMG…406
     Pokoj 2  = šedá tkaná tapeta, pracovní stůl, obrazy  → pano IMG…424 (`room2`)
     Pokoj 3  = zlaté palmové listy, vlastní koupelna     → pano IMG…415 (`room3`)
     Pokoj 4  = mramorová nika mezi dřevěnými sloupy      → pano IMG…431 (`room4`)
     Apartmá  = obývák se „stromovými" sloupy + ložnice   → pano out_344 (`apt-living`)
   Fotky dřív vedené jako „Pokoj 2" jsou ve skutečnosti Pokoj 1 a fotky vedené
   jako „Apartmá" jsou Pokoj 2 — obě sady jsou proto přeznačené.
   Koupelna Pokoje 2 už má vlastní panorama (`bath2`, IMG…377 — shodné s
   majitelovou keypano scénou „Bedroom no. 2 bathroom"), takže tlačítko do 360°
   u ní zase svítí. */
/* gal = MALÁ GALERIE daného pokoje (majitel: „u každého pokoje máme víc fotek,
   které bysme tam mohli dodat"). První položka je vždy fotka z karty. */
const INTERIOR = [
  { k: 'kitchen',  img: 'media/rooms/kitchen-day-1.jpg',  pano: 'dining',
    gal: ['media/rooms/kitchen-day-1.jpg', 'media/rooms/kitchen-day-2.jpg', 'media/rooms/kitchen-day-3.jpg', 'media/rooms/kitchen-day-4.jpg', 'media/rooms/kitchen-day-5.jpg', 'media/rooms/kitchen-evening-1.jpg', 'media/rooms/kitchen-evening-2.jpg'] },
  { k: 'suite',    img: 'media/rooms/suite-1.jpg',  pano: 'apt-living',
    gal: ['media/rooms/suite-1.jpg', 'media/rooms/suite-2.jpg', 'media/rooms/suite-3.jpg', 'media/rooms/suite-billiard-1.jpg', 'media/rooms/suite-billiard-2.jpg', 'media/rooms/suite-billiard-3.jpg', 'media/rooms/suite-bedroom-1.jpg', 'media/rooms/suite-bedroom-2.jpg'],
    galPano: { 'media/rooms/suite-billiard-1.jpg': 'apt-billiard', 'media/rooms/suite-billiard-2.jpg': 'apt-billiard', 'media/rooms/suite-billiard-3.jpg': 'apt-billiard',
               'media/rooms/suite-bedroom-1.jpg': 'apt-bed-a', 'media/rooms/suite-bedroom-2.jpg': 'apt-bed-a' } },
  { k: 'room1',    img: 'media/rooms/room1-1.jpg',      pano: 'room1',
    gal: ['media/rooms/room1-1.jpg', 'media/rooms/room1-2.jpg', 'media/rooms/room1-3.jpg', 'media/rooms/room1-4.jpg', 'media/rooms/room1-5.jpg', 'media/sections/bath-room1.jpg'],
    /* Koupelna Pokoje 1 nemá vlastní kartu (v lednové sadě není samostatná fotka).
       Tenhle záběr je z profi sady a vizuálně SEDÍ s 360 scénou bath1 (týž
       čtvrtkruhový sprchový kout, terrazzo obklad, dřevěné umyvadlo se zrcadlovou
       skříňkou) — proto má vlastní štítek a jeho 360 tlačítko míří na bath1, ne
       na room1. Per-fotku override drží galPano/galTag. */
    galPano: { 'media/sections/bath-room1.jpg': 'bath1' },
    galTag:  { 'media/sections/bath-room1.jpg': 'Bathroom — Room 1' } },
  { k: 'room2',    img: 'media/rooms/room2-1.jpg',      pano: 'room2',
    gal: ['media/rooms/room2-1.jpg', 'media/rooms/room2-2.jpg', 'media/rooms/room2-3.jpg', 'media/rooms/room2-4.jpg', 'media/sections/bath-room2.jpg'] },
  { k: 'bath2',    img: 'media/sections/bath-room2.jpg',   pano: 'bath2' },   // koupelna Pokoje 2
  { k: 'room3',    img: 'media/rooms/room3-1.jpg',      pano: 'room3',
    gal: ['media/rooms/room3-1.jpg', 'media/rooms/room3-2.jpg', 'media/rooms/room3-3.jpg', 'media/sections/bath-room3.jpg'] },
  { k: 'bath3',    img: 'media/sections/bath-room3.jpg',   pano: 'bath3' },   // koupelna Pokoje 3
  { k: 'room4',    img: 'media/rooms/room4-1.jpg',      pano: 'room4',
    gal: ['media/rooms/room4-1.jpg', 'media/rooms/room4-2.jpg', 'media/rooms/room4-3.jpg', 'media/sections/bath-room4.jpg'] },
  { k: 'bath4',    img: 'media/sections/bath-room4.jpg',   pano: 'bath4' },   // koupelna Pokoje 4
  /* SAUNA / WELLNESS / SPRCHA U SAUNY tu ZÁMĚRNĚ NEJSOU (verdikt, bod a).
     Byly zároveň tady i v sekci Vybavení — a am-wellness.jpg s int-wellness.jpg
     je prakticky týž záběr předsálí sauny. Skutečná duplicita na stránce nebyly
     sekce, ale FOTKY, takže se přesunuly do vybavení (karta „Privátní finská
     sauna" používá int-sauna.jpg) a tenhle karusel je teď opravdu jen o tom,
     kde se spí a kde se koupe. Do 360° prohlídky se scény sauna/wellness
     nesahalo — tam zůstávají. */
];
/* Štítek místnosti přímo NA fotce (karta i lightbox). Majitel: „bylo by dobrý,
   kdyby u každý na každý fotce bylo přímo označení, co to je za pokoj. Asi by to
   stačilo anglicky pro všechny verze." → JEDEN anglický řetězec pro všechny
   jazykové mutace (schváleno majitelem), takže se NEpřekládá přes i18n. */
const ROOM_EN = {
  kitchen: 'Kitchen & dining', suite: 'Suite',
  room1: 'Room 1', room2: 'Room 2', room3: 'Room 3', room4: 'Room 4',
  bath2: 'Bathroom — Room 2', bath3: 'Bathroom — Room 3', bath4: 'Bathroom — Room 4',
  sauna: 'Sauna', wellness: 'Wellness', bath: 'Wellness shower',
};
/* Mapa fotka → štítek. Nejdřív fotky z karet (ty určují jméno prostoru), teprve
   pak fotky z malých galerií — díky tomu má koupelna schovaná v galerii pokoje
   svůj vlastní štítek („Bathroom — Room 3"), ne jméno pokoje. */
const ROOM_LABEL_BY_SRC = (() => {
  const m = {};
  INTERIOR.forEach((it) => { if (it.img && ROOM_EN[it.k]) m[it.img] = ROOM_EN[it.k]; });
  INTERIOR.forEach((it) => (it.gal || []).forEach((s) => { if (!m[s] && ROOM_EN[it.k]) m[s] = ROOM_EN[it.k]; }));
  return m;
})();
const roomTag = (src, k) => ROOM_LABEL_BY_SRC[src] || ROOM_EN[k] || '';
/* Odznak „360" na kartě smí svítit jen tam, kde scéna s tím ID opravdu je. */
const has360 = (it) => it && it.pano != null && panoIdx(it.pano) >= 0;

const zoomIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="M20.5 20.5 16 16M11 8v6M8 11h6"></path></svg>';
const spinIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="10" ry="4.6"></ellipse><path d="M6.5 13.5A6 6 0 0 0 17.5 13.5"></path><path d="M16 10.4 17.7 13l-2.9.5"></path></svg>';
/* Špendlík — obousměrné provázání „fotka → plán domu". */
const pinIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.6 12 21 12 21Z"></path><circle cx="12" cy="10.6" r="2.3"></circle></svg>';
/* Mapa interiérové karty (klíč místnosti) → cíl v Plánu domu (act hotspotu).
   Apartmá vede na svůj obývací pokoj (apt-living, 1. patro); ostatní na svůj
   vlastní hotspot. Slouží k reverznímu skoku „fotka → plán". */
const PLAN_ACT_BY_ROOM = {
  kitchen: 'int:kitchen', suite: 'apt:apt-living',
  room1: 'int:room1', room2: 'int:room2', room3: 'int:room3', room4: 'int:room4',
  bath2: 'int:bath2', bath3: 'int:bath3', bath4: 'int:bath4',
};
const planActForRoom = (k) => PLAN_ACT_BY_ROOM[k] || null;

function interiorLbList() { return INTERIOR.map((it) => ({ src: it.img, pano: it.pano, tag: roomTag(it.img, it.k), plan: planActForRoom(it.k) })); }
/* Klik na kartu: má-li prostor víc fotek, otevře se jeho MALÁ GALERIE (šipky
   i Esc jedou jen po ní). Tlačítko „Prohlédnout ve 360°" visí u všech fotek
   pokoje, ať nezmizí při prolistování. Karta s jednou fotkou se chová jako dřív
   — otevře celý interiér, aby šlo listovat dál. */
function interiorLbFor(idx) {
  const it = INTERIOR[idx];
  if (it && it.gal && it.gal.length > 1) {
    const name = (tt().interior && tt().interior.items && tt().interior.items[it.k]) || '';
    const plan = planActForRoom(it.k);
    return { list: it.gal.map((src) => ({
      src: src,
      pano: (it.galPano && it.galPano[src]) || it.pano,   // per-fotku override 360 cíle (koupelna P1 → bath1)
      name: name,
      tag: (it.galTag && it.galTag[src]) || roomTag(src, it.k),
      plan: plan,
    })), start: 0 };
  }
  return { list: interiorLbList(), start: idx };
}

function buildInteriorCard(it, idx) {
  const t = tt();
  const name = (t.interior && t.interior.items && t.interior.items[it.k]) || '';
  const planKey = planActForRoom(it.k);
  return el('button', { type: 'button', class: 'vr-car-card', 'data-idx': String(idx), 'aria-label': name }, [
    el('img', { src: vrUrl(it.img), alt: name + ' — Villa Rudolf', loading: 'lazy', decoding: 'async', width: '900', height: '1200' }),
    // anglický štítek místnosti přímo na fotce (aria-hidden: čtečka už má aria-label karty)
    el('span', { class: 'vr-car-tag', 'aria-hidden': 'true', text: roomTag(it.img, it.k) }),
    // špendlík „ukázat na plánu" — pointer-only zkratka; klávesnice/čtečka jde
    // přes lightbox, kde je stejný odkaz jako plnohodnotné tlačítko
    planKey ? el('span', { class: 'vr-car-pin', 'data-plan': planKey, 'aria-hidden': 'true', html: pinIcon() }) : null,
    el('span', { class: 'vr-car-badge' + (has360(it) ? ' is360' : ''), 'aria-hidden': 'true', html: has360(it) ? spinIcon() : zoomIcon() }),
    el('span', { class: 'vr-car-cap' }, [el('span', { 'data-t': 'interior.items.' + it.k, text: name })]),
  ]);
}

let interiorBuilt = false;
function renderBedrooms() {
  if (interiorBuilt) return;   // postaví se jednou; texty (data-t) obnoví setTexts()
  const track = $('#vr-car-track');
  if (!track) return;
  interiorBuilt = true;
  const COPIES = 3;            // 3 kopie = plný buffer na obou stranách pro plynulou smyčku
  for (let c = 0; c < COPIES; c++) INTERIOR.forEach((it, i) => track.appendChild(buildInteriorCard(it, i)));
  setupCarousel(track);
  buildRoster($('#vr-roster'));
}

/* ROZPIS LŮŽEK JE ROZHODOVACÍ TABULKA, NE DEKORACE (verdikt, bod a).
   Organizátor podle něj dělí lidi do pokojů a kopíruje ho do skupinového chatu,
   takže musí zůstat zřetelně označeným blokem s VLASTNÍ KOTVOU (#rozpis)
   a položkou v menu (nav.loznice → #loznice). Nikdy ho nerozpouštěj mezi
   dlaždice vybavení — pak přijde e-mail místo rezervace.

   Od 7/2026 nese vlastní podnadpis „Kde se u nás vyspíte" — nadpis celé sekce
   se přejmenoval na „Dům zevnitř" (karusel dávno veze i kuchyň, saunu
   a koupelny), takže slib o spaní se přesunul přesně sem, kde ho web plní. */
function buildRoster(host) {
  if (!host) return;
  const t = tt(); host.innerHTML = '';
  host.appendChild(el('h3', { id: 'rozpis', class: 'vr-roster-title', 'data-t': 'interior.rosterTitle', text: (t.interior && t.interior.rosterTitle) || '' }));
  const note = t.interior && t.interior.rosterNote;
  if (note) host.appendChild(el('p', { class: 'vr-roster-note', 'data-t': 'interior.rosterNote', text: fillFacts(note) }));
  const list = el('dl', { class: 'vr-roster-list' });
  (t.bedrooms.rooms || []).forEach((r, i) => {
    list.appendChild(el('div', { class: 'vr-roster-row' }, [
      el('span', { class: 'vr-roster-ic', 'aria-hidden': 'true', html: bedIcon() }),
      el('dt', {}, [
        el('b', { 'data-t': 'bedrooms.rooms.' + i + '.name', text: r.name }),
        el('span', { class: 'vr-roster-cap', 'data-t': 'bedrooms.rooms.' + i + '.cap', text: r.cap }),
      ]),
      el('dd', { 'data-t': 'bedrooms.rooms.' + i + '.beds', text: r.beds }),
    ]));
  });
  host.appendChild(list);
}

function setupCarousel(track) {
  const car = track.parentElement, per = INTERIOR.length;
  let P = 0, dragging = false, moved = 0, startX = 0, startScroll = 0, lastInteract = 0;
  const measure = () => {
    const kids = track.children;
    if (kids.length < per * 2) { P = 0; return; }
    P = kids[per].offsetLeft - kids[0].offsetLeft;
  };
  const wrap = () => {
    if (P <= 0) return;
    const s = track.scrollLeft;
    if (s >= 2 * P) track.scrollLeft = s - P;
    else if (s < P) track.scrollLeft = s + P;
  };
  const bump = () => { lastInteract = Date.now(); };
  measure();
  track.scrollLeft = P || 0;   // start v prostřední kopii
  window.addEventListener('resize', () => { measure(); wrap(); });
  $all('img', track).forEach((im) => { if (!im.complete) im.addEventListener('load', measure, { once: true }); });
  track.addEventListener('scroll', wrap, { passive: true });

  // auto-drift (zleva doprava), pauza při interakci; reduced-motion → vypnuto
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hover = false, last = 0;
  const tick = (ts) => {
    requestAnimationFrame(tick);
    const dt = last ? ts - last : 16; last = ts;
    if (reduce || hover || dragging || Date.now() - lastInteract < 2600) return;
    track.scrollLeft += Math.min(dt, 40) * 0.02; wrap();
  };
  if (!reduce) requestAnimationFrame(tick);
  car.addEventListener('mouseenter', () => { hover = true; });
  car.addEventListener('mouseleave', () => { hover = false; });

  /* Myš drag (dotyk necháme nativnímu scrollu). ZÁMĚRNĚ BEZ setPointerCapture:
     pointer capture přesměroval i následný `click` na track, takže v delegované
     obsluze vyšlo e.target = track a closest('.vr-car-card') = null → klik na
     kartu se tiše zahodil (majitel: „klikneš a nic"). Drag proto držíme přes
     window listenery, které si po skončení gesta zase odregistrujeme. */
  let pid = null, startY = 0;
  const onDragMove = (e) => {
    if (!dragging || (pid !== null && e.pointerId !== pid)) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx), Math.abs(e.clientY - startY));
    track.scrollLeft = startScroll - dx; wrap(); bump();
  };
  const endDrag = (e) => {
    if (!dragging) return;
    if (e && pid !== null && e.pointerId != null && e.pointerId !== pid) return;
    dragging = false; pid = null; track.classList.remove('dragging');
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', endDrag);
    window.removeEventListener('pointercancel', endDrag);
  };
  track.addEventListener('pointerdown', (e) => {
    moved = 0;                                  // reset i pro dotyk, ať nezůstane starý drag
    if (e.pointerType === 'touch') return;
    if (e.button != null && e.button !== 0) return;
    dragging = true; pid = e.pointerId; startX = e.clientX; startY = e.clientY; startScroll = track.scrollLeft;
    track.classList.add('dragging');
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  });
  track.addEventListener('touchstart', bump, { passive: true });
  track.addEventListener('touchmove', () => { bump(); wrap(); }, { passive: true });

  // kolečko/trackpad → vodorovně
  track.addEventListener('wheel', (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    track.scrollLeft += d; wrap(); bump(); e.preventDefault();
  }, { passive: false });

  // šipky (tlačítka) + klávesnice
  const step = () => Math.max(220, Math.round(car.clientWidth * 0.5));
  const go = (dir) => { bump(); track.scrollBy({ left: dir * step(), behavior: 'smooth' }); };
  const pv = $('#vr-car-prev'), nx = $('#vr-car-next');
  if (pv) pv.addEventListener('click', () => go(-1));
  if (nx) nx.addEventListener('click', () => go(1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
  });

  /* Klik na kartu → lightbox. Kartu resolvujeme třemi cestami, ať nikdy
     nepropadne: e.target → elementFromPoint (pojistka, kdyby cíl přebral jiný
     prvek) → aktivní prvek (Enter/Space na <button>, kde clientX/Y jsou 0).
     Drag potlačíme až od 10 px — myš při běžném kliknutí mikroskopicky ujede. */
  track.addEventListener('click', (e) => {
    // Špendlík na kartě → reverzní skok do plánu (přednost před lightboxem).
    const pin = (e.target && e.target.closest) ? e.target.closest('.vr-car-pin') : null;
    if (pin && track.contains(pin)) {
      e.preventDefault();
      if (moved > 10) return;                 // byl to drag, ne klik
      planShowFrom(pin.getAttribute('data-plan'));
      return;
    }
    let card = (e.target && e.target.closest) ? e.target.closest('.vr-car-card') : null;
    if (!card && (e.clientX || e.clientY)) {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      card = (hit && hit.closest) ? hit.closest('.vr-car-card') : null;
    }
    const kb = !e.detail && !e.clientX && !e.clientY;   // klávesnice: Enter/Space
    if (!card && kb) {
      const act = document.activeElement;
      card = (act && act.closest) ? act.closest('.vr-car-card') : null;
    }
    if (!card || !track.contains(card)) return;
    if (!kb && moved > 10) { e.preventDefault(); return; }
    const g = interiorLbFor(+card.getAttribute('data-idx'));
    lbOpen(g.list, g.start);
  });
}

/* ===================== Interaktivní půdorysy domu (Plán domu) =====================
   PODKLAD: 3D axonometrické rendery od Jiřího Hanouska (majitel má od autora
   POVOLENÍ je použít). Zpracované pro web: oříznutá textová legenda + patička,
   ODSTRANĚNÝ vodoznak „JIŘÍ HANOUSEK / REALITNÍ SLUŽBY PRO NÁROČNÉ" (LaMa
   inpainting; masku vodoznaku jsme našli přes shodu napříč všemi 4 patry — jediná
   struktura společná všem renderům), odstraněná původní čísla místností, zmenšeno
   na 1600 px. Nasazují se JEN tyto zpracované verze, originály ne.

   Přes render leží NAŠE popisky (guest jména) a klikací hotspoty. Souřadnice jsou
   v ‰ ŠÍŘKY renderu (x 0–1000, y 0–Hpm, Hpm = h/w·1000), takže sedí bez ohledu na
   zobrazenou velikost.

   POZOR — čísla v původních renderech NEJSOU naše názvy. Závazné mapování majitele:
   Přízemí:  04=Pokoj 1, 05=jeho koupelna, 03=Kuchyň, 06=Pokoj 2, 07=jeho koupelna,
             08=Pokoj 3, 09=jeho koupelna, 01=hala.
   1. patro: 08=Pokoj 4, 09=jeho koupelna, 06=Apartmá obývací, 07=Apartmá ložnice A,
             05=kuchyňka ap., 04=koupelna ap., 03=WC ap., 02=chodbička, 01=hala.
   Podkroví: 02=Apartmá ložnice B, 03=Apartmá ložnice C, 01=chodba.
   Suterén:  render je STARÝ stav — 01+02 jsou dnes SPOJENÉ = „Sauna a wellness",
             v místnosti 03 je u kotle „Lyžárna". Proto u suterénu poznámka
             „orientační plán". */

const PLAN_KEYS = ['ground', 'floor1', 'attic', 'basement'];
let planFloor = 'ground';
/* Cache-buster pro renderované půdorysy — mění se při retuši (odstranění „JH"
   obrazovek), aby vrácení hosté dostali novou verzi i při stejném názvu souboru. */
const PLAN_V = '?v=53';

/* Hotspot: lab = klíč do plan.r, x/y v ‰ šířky renderu, act = akce po kliknutí
   (null = jen popisek — hala, WC, technické zázemí). */
const PLAN_DATA = {
  ground: { img: 'media/plan/ground.webp', w: 1600, h: 1535, spots: [
    { lab: 'kitchen', x: 323, y: 319, act: 'int:kitchen' },
    { lab: 'room2',   x: 486, y: 185, act: 'int:room2' },
    { lab: 'bath',    x: 665, y: 150, act: 'int:bath2' },
    { lab: 'room3',   x: 722, y: 326, act: 'int:room3' },
    { lab: 'bath',    x: 790, y: 451, act: 'int:bath3' },
    { lab: 'room1',   x: 398, y: 733, act: 'int:room1' },
    { lab: 'bath',    x: 296, y: 536 },
    { lab: 'hall',    x: 498, y: 485, act: 'pano:hall' },
  ] },
  floor1: { img: 'media/plan/floor1.webp', w: 1600, h: 1343, spots: [
    { lab: 'aptLiving', x: 590, y: 239, act: 'apt:apt-living' },
    { lab: 'aptBedA',   x: 360, y: 314, act: 'apt:apt-bed-a' },
    { lab: 'aptKitchen',x: 854, y: 331, act: 'apt:apt-kitchen' },
    { lab: 'room4',     x: 254, y: 453, act: 'int:room4' },
    { lab: 'bath',      x: 408, y: 685, act: 'int:bath4' },
    { lab: 'corridor',  x: 597, y: 424, act: 'pano:corridor' },
    { lab: 'aptBath',   x: 766, y: 439, act: 'pano:apt-bath' },
    { lab: 'aptWc',     x: 709, y: 511, act: 'pano:apt-wc' },
    { lab: 'hall',      x: 509, y: 513 },
  ] },
  attic: { img: 'media/plan/attic.webp', w: 1600, h: 1355, spots: [
    { lab: 'aptBedB',  x: 708, y: 248, act: 'apt:apt-bed-b' },
    { lab: 'aptBedC',  x: 309, y: 519, act: 'apt:apt-bed-c' },
    { lab: 'corridor', x: 541, y: 400, act: 'pano:attic-corridor' },
  ] },
  basement: { img: 'media/plan/basement.webp', w: 1600, h: 2031, orient: true, spots: [
    { lab: 'ski',   x: 636, y: 371, act: 'gal:ski' },
    { lab: 'sauna', x: 444, y: 856, act: 'gal:sauna' },
  ] },
};

/* Galerie pro místnosti mimo interiérový karusel (sauna+wellness, lyžárna). */
const PLAN_GAL = {
  sauna: { imgs: ['media/sections/int-sauna.jpg', 'media/gallery/18-sauna-inside.jpg', 'media/gallery/sauna-hall.jpg', 'media/sections/am-wellness.jpg', 'media/sections/int-wellness.jpg'], pano: 'wellness', tag: 'Sauna & wellness', nameKey: 'sauna' },
  ski:   { imgs: ['media/sections/am-skiroom.jpg'], pano: 'skiroom', tag: 'Ski room', nameKey: 'ski' },
};

function planEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function planOpenInterior(key) {
  const idx = INTERIOR.findIndex((it) => it.k === key); if (idx < 0) return;
  const it = INTERIOR[idx];
  if (it.gal && it.gal.length > 1) { const g = interiorLbFor(idx); lbOpen(g.list, g.start); return; }
  const name = (tt().interior && tt().interior.items && tt().interior.items[key]) || '';
  lbOpen([{ src: it.img, pano: it.pano, name: name, tag: roomTag(it.img, key), plan: planActForRoom(key) }], 0);
}
/* Apartmá: všechny místnosti apartmá ukazují fotky apartmá (karta „suite"),
   ale tlačítko do 360° míří na KONKRÉTNÍ scénu té místnosti (pano override). */
function planOpenApt(pano) {
  const idx = INTERIOR.findIndex((it) => it.k === 'suite'); if (idx < 0) return;
  const it = INTERIOR[idx];
  const name = (tt().interior && tt().interior.items && tt().interior.items.suite) || '';
  const src = (it.gal && it.gal.length) ? it.gal : [it.img];
  lbOpen(src.map((s) => ({ src: s, pano: pano, name: name, tag: ROOM_EN.suite, plan: 'apt:' + pano })), 0);
}
function planOpenGal(key) {
  const g = PLAN_GAL[key]; if (!g) return;
  const name = (tt().plan && tt().plan.r && tt().plan.r[g.nameKey]) || '';
  lbOpen(g.imgs.map((s) => ({ src: s, pano: g.pano, name: name, tag: g.tag, plan: 'gal:' + key })), 0);
}
/* Prostory bez fotogalerie (vstupní hala, chodby, koupelna/WC apartmá) skáčou
   z hotspotu PŘÍMO do své 360° scény — stejný mechanismus jako „Otevřít ve 360°".
   Origin si openTourScene zapamatuje, takže se z ní host vrátí chipem
   „Zpět na plán domu" (act = klíč hotspotu → planShowFrom umí patro i zvýraznění). */
function planOpenPano(sceneId, act) {
  const idx = panoIdx(sceneId); if (idx < 0) return;
  openTourScene(idx, { kind: 'plan', act: act });
}
function planDoAct(act) {
  if (!act) return;
  const i = act.indexOf(':'); if (i < 0) return;
  const kind = act.slice(0, i), val = act.slice(i + 1);
  if (kind === 'int') planOpenInterior(val);
  else if (kind === 'apt') planOpenApt(val);
  else if (kind === 'gal') planOpenGal(val);
  else if (kind === 'pano') planOpenPano(val, act);
}

/* ===================== Reverzní skok: fotka → plán domu =====================
   Majitel chtěl „trošku víc spojit samostatnou místnost s fotkami a 360, aby se
   to provázalo logicky." Z lightboxu (i z karty karuselu) vede odkaz zpět DO
   plánu: zavře lightbox, přepne správné patro, doscrolluje k plánu a hotspot
   místnosti krátce zapulzuje ember obrysem (~2 s). */
function planLocate(act) {
  if (!act) return null;
  for (let f = 0; f < PLAN_KEYS.length; f++) {
    const key = PLAN_KEYS[f], spots = (PLAN_DATA[key] && PLAN_DATA[key].spots) || [];
    for (let s = 0; s < spots.length; s++) { if (spots[s].act === act) return { floor: key }; }
  }
  return null;
}
function planPulse(floor, act) {
  const panel = document.getElementById('vr-plan-panel-' + floor); if (!panel) return;
  const spot = panel.querySelector('.vr-plan-spot[data-act="' + act + '"]'); if (!spot) return;
  spot.classList.remove('vr-plan-pulse');
  void spot.offsetWidth;                 // restart animace
  spot.classList.add('vr-plan-pulse');
  setTimeout(() => spot.classList.remove('vr-plan-pulse'), 2300);
}
function planShowFrom(act) {
  const loc = planLocate(act); if (!loc) return;
  if (state.lb >= 0) lbSet(-1);          // zavři lightbox, pokud je otevřený
  planSelect(loc.floor);                 // přepni na správné patro
  const host = $('#vr-plan');
  if (host) host.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'center' });
  setTimeout(() => planPulse(loc.floor, act), prefersReduced() ? 60 : 520);
}

function planSpotHTML(sp, floor, t) {
  const rr = (t.plan && t.plan.r) || {};
  const name = rr[sp.lab] || sp.lab;
  const Hpm = floor.h / floor.w * 1000;
  const left = (sp.x / 10).toFixed(2);
  const top = (sp.y / Hpm * 100).toFixed(2);
  const style = 'left:' + left + '%;top:' + top + '%';
  if (sp.act) {
    // Prostory bez galerie (act 'pano:…') otevřou rovnou 360° scénu — čtečce to
    // řekni přesně, ne „Otevřít fotky".
    const isPano = sp.act.indexOf('pano:') === 0;
    const openTxt = (isPano && t.interior && t.interior.open360) || (t.plan && t.plan.open) || 'Open';
    return '<button type="button" class="vr-plan-spot is-click" style="' + style + '" data-act="' + sp.act + '" aria-label="' + planEsc(name + ' — ' + openTxt) + '">'
      + '<span class="vr-plan-dot" aria-hidden="true"></span><span class="vr-plan-name">' + planEsc(name) + '</span></button>';
  }
  return '<span class="vr-plan-spot is-static" style="' + style + '"><span class="vr-plan-name">' + planEsc(name) + '</span></span>';
}

function planFigureHTML(key, floor, t) {
  const alt = (t.plan && t.plan.floors && t.plan.floors[key]) || '';
  const spots = floor.spots.map((s) => planSpotHTML(s, floor, t)).join('');
  const orient = (floor.orient && t.plan && t.plan.orient)
    ? '<span class="vr-plan-orient">' + planEsc(t.plan.orient) + '</span>' : '';
  return '<figure class="vr-plan-fig" style="aspect-ratio:' + floor.w + '/' + floor.h + '">'
    + '<img class="vr-plan-img" src="' + vrUrl(floor.img) + PLAN_V + '" alt="' + planEsc(alt) + '" loading="lazy" decoding="async" width="' + floor.w + '" height="' + floor.h + '">'
    + spots + orient + '</figure>';
}

/* Přepínač pater má dvě podoby (obě jsou tablist s role="tab"):
   A = textové taby, B = řada čtyř plovoucích modelů (majitelův návrh, nasazeno).
   Volba je 'b'; pro porovnání jde přepnout ?planvar=a. */
function planVariant() {
  try { const q = new URLSearchParams(location.search).get('planvar'); if (q === 'a' || q === 'b') return q; } catch (e) {}
  return 'b';
}

function planSelect(k) {
  if (PLAN_KEYS.indexOf(k) < 0) return;
  planFloor = k;
  const host = $('#vr-plan'); if (!host) return;
  $all('[role="tab"]', host).forEach((b) => {
    const on = b.getAttribute('data-floor') === k;
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.setAttribute('tabindex', on ? '0' : '-1');
  });
  $all('.vr-plan-panel', host).forEach((pn) => {
    if (pn.id === 'vr-plan-panel-' + k) pn.removeAttribute('hidden'); else pn.setAttribute('hidden', '');
  });
}

/* Varianta A — textové taby (stejný jazyk jako .vrp-group). */
function planTabsHTML(p) {
  let h = '<div class="vr-plan-tabs" role="tablist" aria-label="' + planEsc(p.levelsLabel || '') + '">';
  PLAN_KEYS.forEach((k) => {
    const on = k === planFloor;
    h += '<button class="vr-plan-tab" type="button" role="tab" id="vr-plan-tab-' + k + '" data-floor="' + k + '"'
      + ' aria-selected="' + (on ? 'true' : 'false') + '" aria-controls="vr-plan-panel-' + k + '" tabindex="' + (on ? '0' : '-1') + '">'
      + planEsc((p.floors && p.floors[k]) || k) + '</button>';
  });
  return h + '</div>';
}

/* Varianta B — čtyři vyříznuté rendery vedle sebe jako plovoucí modely.
   Náhled = jen patro (bez chipů); klik ho vybere a zvětší dole do aktivního
   stavu s klikacími chipy. Popisek pod každým modelem. */
function planThumbsHTML(p) {
  let h = '<div class="vr-plan-thumbs" role="tablist" aria-label="' + planEsc(p.levelsLabel || '') + '">';
  PLAN_KEYS.forEach((k) => {
    const on = k === planFloor;
    h += '<button class="vr-plan-thumb" type="button" role="tab" id="vr-plan-tab-' + k + '" data-floor="' + k + '"'
      + ' aria-selected="' + (on ? 'true' : 'false') + '" aria-controls="vr-plan-panel-' + k + '" tabindex="' + (on ? '0' : '-1') + '">'
      + '<span class="vr-plan-thumb-fig"><img class="vr-plan-thumb-img" src="' + vrUrl(PLAN_DATA[k].img) + PLAN_V + '" alt="" loading="lazy" decoding="async" width="' + PLAN_DATA[k].w + '" height="' + PLAN_DATA[k].h + '"></span>'
      + '<span class="vr-plan-thumb-lab">' + planEsc((p.floors && p.floors[k]) || k) + '</span></button>';
  });
  return h + '</div>';
}

function renderPlan() {
  const host = $('#vr-plan'); if (!host) return;
  const t = tt(); const p = t.plan || {};
  if (PLAN_KEYS.indexOf(planFloor) < 0) planFloor = 'ground';
  const variant = planVariant();
  host.setAttribute('data-variant', variant);
  let html = '<div class="vr-plan-head">'
    + '<span class="vr-eyebrow" data-t="plan.eyebrow">' + planEsc(p.eyebrow || '') + '</span>'
    + '<h3 class="vr-plan-title" data-t="plan.title">' + planEsc(p.title || '') + '</h3>'
    + '<p class="vr-plan-note" data-t="plan.note">' + planEsc(p.note || '') + '</p>'
    + '</div>';
  if (variant === 'b') html += '<div class="vr-plan-b">';
  html += (variant === 'b') ? planThumbsHTML(p) : planTabsHTML(p);
  html += '<div class="vr-plan-stage">';
  PLAN_KEYS.forEach((k) => {
    const on = k === planFloor;
    html += '<div class="vr-plan-panel" role="tabpanel" id="vr-plan-panel-' + k + '" aria-labelledby="vr-plan-tab-' + k + '"' + (on ? '' : ' hidden') + '>'
      + planFigureHTML(k, PLAN_DATA[k], t) + '</div>';
  });
  html += '</div><p class="vr-plan-hint" data-t="plan.hint">' + planEsc(p.hint || '') + '</p>';
  if (variant === 'b') html += '</div>';
  host.innerHTML = html;

  const tabs = $all('[role="tab"]', host);
  tabs.forEach((b) => b.addEventListener('click', () => planSelect(b.getAttribute('data-floor'))));
  const tablist = $('[role="tablist"]', host);
  if (tablist) tablist.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
    let i = tabs.indexOf(document.activeElement); if (i < 0) i = 0;
    if (e.key === 'ArrowLeft') i = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'ArrowRight') i = (i + 1) % tabs.length;
    else if (e.key === 'Home') i = 0; else i = tabs.length - 1;
    planSelect(tabs[i].getAttribute('data-floor')); tabs[i].focus(); e.preventDefault();
  });
  host.addEventListener('click', (e) => {
    const g = e.target.closest && e.target.closest('.vr-plan-spot.is-click'); if (!g) return;
    planDoAct(g.getAttribute('data-act'));
  });
  host.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    const g = e.target.closest && e.target.closest('.vr-plan-spot.is-click'); if (!g) return;
    e.preventDefault(); planDoAct(g.getAttribute('data-act'));
  });
}

/* Skok z lightboxu do 360°: interiérové scény žijí jen v ZIMNÍ sadě, takže
   přepneme na zimu, zrušíme filtr skupin (ať je scéna vidět i v pruhu),
   nastavíme scénu, doskrolujeme k prohlídce a načteme pano.
   POŘADÍ: nejdřív renderThumbs() (postaví pruh), teprve pak renderScene() —
   ten totiž doroluje AKTIVNÍ náhled do pruhu, a musí k tomu už existovat.
   Dřív bylo pořadí opačné, takže se scéna sice načetla správně, ale její
   náhled mohl zůstat schovaný za okrajem pruhu. */
/* ===================== Návratový chip z 360° prohlídky =====================
   Majitel: „z fotek pokoje se do 360 dostanu — parádní — ale zpátky snadná cesta
   není." Když host skočí do prohlídky z lightboxu pokoje NEBO z hotspotu na plánu
   domu, zapamatujeme PŮVOD (tourReturn) a nad scénou ukážeme plovoucí chip, který
   ho vrátí přesně tam (lightbox té fotky / plán se zvýrazněným patrem). Chip zmizí,
   jakmile se host pustí do běžného prohlížení — přepne skupinu (setPanoGroup),
   sezónu (setSeason) nebo se posune o 2+ scény dál ručně (goScene). Křížkem se dá
   zavřít bez návratu.
     origin = { kind:'photos', lbList, lbIdx, label }   // zpět do lightboxu pokoje
            | { kind:'plan',   act }                     // zpět na plán domu (hotspot) */
let tourReturn = null, tourReturnSteps = 0;
function tourReturnLabelText() {
  const t = (tt().tour) || {};
  if (!tourReturn) return '';
  if (tourReturn.kind === 'plan') return t.backPlan || 'Zpět na plán domu';
  return (t.backPhotos || 'Zpět na fotky ({room})').replace('{room}', tourReturn.label || '');
}
function renderTourReturn() {
  const host = document.getElementById('vrpReturn'); if (!host) return;
  if (!tourReturn) { host.hidden = true; return; }
  const lab = document.getElementById('vrpReturnLabel');
  if (lab) lab.textContent = tourReturnLabelText();
  const x = document.getElementById('vrpReturnClose');
  if (x) x.setAttribute('aria-label', (tt().tour && tt().tour.backClose) || 'Zavřít');
  host.hidden = false;
  // Nápověda „chyť a otáčej" sedí u horního okraje stejně jako chip — schovej ji,
  // ať se nepřekrývají.
  const d = document.getElementById('vrpDrag'); if (d) d.style.opacity = '0';
}
function clearTourReturn() { tourReturn = null; renderTourReturn(); }
/* Ruční posun o scénu: první krok chip nechá (zvědavost), od druhého už je to
   běžné prohlížení → chip pryč. */
function tourReturnStep() {
  if (!tourReturn) return;
  tourReturnSteps++;
  if (tourReturnSteps >= 2) clearTourReturn();
}
function doTourReturn() {
  const r = tourReturn; if (!r) return;
  clearTourReturn();
  if (r.kind === 'plan') { planShowFrom(r.act); return; }
  // photos: doscrolluj ke karuselu (ať je po zavření lightboxu kontext) a otevři
  // lightbox pokoje na téže fotce.
  const sec = document.getElementById('loznice');
  if (sec) sec.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
  lbOpen(r.lbList || [], r.lbIdx || 0);
}

function openTourScene(idx, origin) {
  panoSkipIntro = true;      // cílený skok na scénu → žádný nájezd
  if (state.season !== 'zima') setSeason('zima');   // setSeason() přitom smaže starý tourReturn
  state.panoGroup = 'all';
  state.scene = idx;
  // Zapamatuj si PŮVOD skoku — AŽ po setSeason (to by ho jinak smazalo).
  tourReturn = origin || null; tourReturnSteps = 0; renderTourReturn();
  renderPanoGroups(); renderThumbs(); renderScene();
  ensureThree(initPano);
  const jump = () => { if (loadPano) loadPano(idx); };
  jump(); setTimeout(jump, 380);
  // Majitel: přistát ROVNOU na scéně co nejvíc na fullscreen, ne na nadpisu
  // sekce. Stage je vysoký min(96vh,…), takže jeho horní hranu srovnáme těsně
  // pod sticky lištu — scéna pak vyplní prakticky celý viewport.
  const stage = document.getElementById('vrpStage');
  const target = stage || document.getElementById('interier');
  if (target) {
    const nav = document.querySelector('.vr-nav');
    const navH = nav ? nav.getBoundingClientRect().height : 72;
    const y = window.scrollY + target.getBoundingClientRect().top - navH - 4;
    window.scrollTo({ top: Math.max(0, y), behavior: prefersReduced() ? 'auto' : 'smooth' });
  }
  // Pruh se rozloží až po přepnutí sezóny/skupiny — dorolování zopakuj, až
  // bude mít strip finální šířku (jinak by scrollLeft počítal ze starého stavu).
  setTimeout(() => { syncStripArrows(); scrollThumbIntoView(false); }, 420);
}

/* Přepnutí scény z pruhu náhledů i z menu skupin. */
function goScene(i) {
  panoLastInteract = Date.now();
  if (state.scene === i) return;
  state.scene = i; renderScene();
  if (loadPano) loadPano(i);
  tourReturnStep();     // ruční posun scény → po 2. kroku návratový chip zmizí
}

/* ===================== Menu skupin (pater) =====================
   Majitel chtěl „malý menu jako na keypanu — exteriéry, interiéry, první patro,
   druhý patro". Skupiny jsou majitelovo VLASTNÍ rozdělení z jeho prohlídky
   (PANO_GROUPS). Je to ovládání JEDNÉ sekce, ne druhá úroveň záložek: chipy
   jen filtrují pruh náhledů a skočí na první scénu skupiny. Skupiny bez scén
   v aktuální sezóně se nezobrazí; když sezóna vystačí s jednou skupinou
   (léto = jen exteriéry), menu se skryje celé. */
function renderPanoGroups() {
  const host = $('#vr-pano-groups'); if (!host) return;
  const t = tt();
  const keys = seasonGroups();
  host.innerHTML = '';
  if (keys.length < 2) { host.hidden = true; return; }
  host.hidden = false;
  host.setAttribute('aria-label', (t.tour && t.tour.groupsLabel) || '');
  const mk = (key, label) => el('button', {
    class: 'vrp-group', type: 'button', 'data-group': key,
    'data-active': state.panoGroup === key ? 'true' : 'false',
    'aria-pressed': state.panoGroup === key ? 'true' : 'false',
    text: label,
    onclick: () => setPanoGroup(key),
  });
  host.appendChild(mk('all', (t.tour && t.tour.groupAll) || 'Vše'));
  keys.forEach((k) => host.appendChild(mk(k, (t.tour && t.tour.groups && t.tour.groups[k]) || k)));
}

function setPanoGroup(key) {
  panoLastInteract = Date.now();
  clearTourReturn();    // přepnutí skupiny = běžné prohlížení → návratový chip pryč
  state.panoGroup = key;
  $all('#vr-pano-groups .vrp-group').forEach((b) => {
    const on = b.getAttribute('data-group') === key;
    b.setAttribute('data-active', on ? 'true' : 'false');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const vis = visibleScenes();
  renderThumbs();
  if (vis.indexOf(state.scene) < 0) goScene(vis[0]);
  else renderScene();
  const strip = $('#vr-thumbs'); if (strip) strip.scrollLeft = 0;
}

/* Klávesnice v menu skupin: šipky posouvají fokus po chipech (Enter/Space
   aktivuje nativně, chip je <button>). */
function setupPanoGroupKeys() {
  const host = $('#vr-pano-groups'); if (!host) return;
  host.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
    const bs = $all('.vrp-group', host); if (!bs.length) return;
    let i = bs.indexOf(document.activeElement); if (i < 0) i = 0;
    if (e.key === 'ArrowLeft') i = (i - 1 + bs.length) % bs.length;
    else if (e.key === 'ArrowRight') i = (i + 1) % bs.length;
    else if (e.key === 'Home') i = 0;
    else i = bs.length - 1;
    bs[i].focus(); e.preventDefault();
  });
}

function renderThumbs() {
  const host = $('#vr-thumbs'); if (!host) return; host.innerHTML = '';
  const files = panoFiles();
  const list = tourScenes();
  visibleScenes().forEach((i) => {
    const s = list[i]; if (!s) return;
    const b = el('button', {
      class: 'vrp-thumb', type: 'button', 'data-idx': String(i),
      'data-active': i === state.scene ? 'true' : 'false',
      onclick: () => goScene(i),
    }, [el('img', { src: vrUrl('media/pano/' + files[i] + '_t.jpg'), alt: s.name, loading: 'lazy', decoding: 'async', width: '512', height: '256' }), el('span', { text: s.name })]);
    host.appendChild(b);
  });
  syncStripArrows();
}

/* ===================== ŠIPKY U PRUHU NÁHLEDŮ =====================
   Majitel žádal podruhé: „u sekce ‚Rozhlédněte se uvnitř i venku celých 360°',
   dole, jak je ta nabídka se sliderem — bylo by dobrý, kdyby tam byly šipky
   doleva a doprava, aby si to mohli posunout." Chová se to stejně jako šipky
   u karuselu ložnic: posun o ~jednu obrazovku náhledů, na krajích šipka zhasne
   (a nedá se na ni kliknout), klávesnice jede přes ArrowLeft/ArrowRight, dotyk
   a tažení zůstávají nativní. Když se do pruhu vejde všechno, obě šipky zmizí.
   Stav drží data-atributy na .vrp-striprail, takže CSS řeší i okrajový fade —
   z pruhu je na první pohled vidět, že pokračuje. */
function stripStep() {
  const strip = $('#vr-thumbs'); if (!strip) return 240;
  return Math.max(200, Math.round(strip.clientWidth * 0.85));
}
function syncStripArrows() {
  const rail = $('.vrp-striprail'), strip = $('#vr-thumbs');
  if (!rail || !strip) return;
  const max = strip.scrollWidth - strip.clientWidth;
  rail.setAttribute('data-scrollable', max > 4 ? 'true' : 'false');
  rail.setAttribute('data-start', strip.scrollLeft <= 2 ? 'true' : 'false');
  rail.setAttribute('data-end', strip.scrollLeft >= max - 2 ? 'true' : 'false');
}
function setupThumbStrip() {
  const rail = $('.vrp-striprail'), strip = $('#vr-thumbs');
  if (!rail || !strip || rail.dataset.wired) return;
  rail.dataset.wired = '1';
  const go = (dir) => strip.scrollBy({ left: dir * stripStep(), behavior: prefersReduced() ? 'auto' : 'smooth' });
  const pv = $('#vr-strip-prev'), nx = $('#vr-strip-next');
  if (pv) pv.addEventListener('click', () => go(-1));
  if (nx) nx.addEventListener('click', () => go(1));
  strip.addEventListener('scroll', syncStripArrows, { passive: true });
  window.addEventListener('resize', syncStripArrows);
  // Klávesnice: šipky posouvají pruh, když je fokus na některém náhledu.
  // (Náhledy jsou <button>, takže vlastní tab-stop pruh nepotřebuje.)
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
  });
  syncStripArrows();
}
/* Lokalizované popisky pruhu a jeho šipek. */
function applyStripAria() {
  const t = tt().tour || {};
  const set = (sel, v) => { const n = $(sel); if (n && v) n.setAttribute('aria-label', v); };
  set('#vr-thumbs', t.stripLabel);
  set('#vr-strip-prev', t.stripPrev);
  set('#vr-strip-next', t.stripNext);
}
/* Aktivní náhled dorolujeme do pruhu vodorovně (ne scrollIntoView — ten by
   škubl i svisle). Důležité při skoku z lightboxu ložnice: scéna se má
   v pruhu ukázat, ne zůstat schovaná za okrajem. */
function scrollThumbIntoView(smooth) {
  const strip = $('#vr-thumbs'); if (!strip) return;
  const b = strip.querySelector('.vrp-thumb[data-active="true"]'); if (!b) return;
  const l = b.offsetLeft, r = l + b.offsetWidth;
  const vs = strip.scrollLeft, ve = vs + strip.clientWidth;
  const beh = (smooth && !prefersReduced()) ? 'smooth' : 'auto';
  if (l < vs + 8) strip.scrollTo({ left: Math.max(0, l - 16), behavior: beh });
  else if (r > ve - 8) strip.scrollTo({ left: r - strip.clientWidth + 16, behavior: beh });
}

function renderScene() {
  const list = tourScenes();
  const sc = state.scene;
  const s = list[sc] || list[0]; if (!s) return;
  $('#vrp-capname').textContent = s.name;
  $('#vr-scene-name').textContent = s.name;
  $('#vr-scene-desc').textContent = s.desc;
  const pad = (n) => (n < 10 ? '0' + n : '' + n);
  /* Číslování odpovídá tomu, co je vidět v pruhu (tj. i zvolené skupině). */
  const vis = visibleScenes();
  const at = vis.indexOf(sc);
  $('#vr-scene-idx').textContent = pad((at < 0 ? 0 : at) + 1);
  $('#vr-scene-count').textContent = pad(vis.length);
  $all('#vr-thumbs .vrp-thumb').forEach((b) => b.setAttribute('data-active', +b.getAttribute('data-idx') === sc ? 'true' : 'false'));
  scrollThumbIntoView(true);
}

/* Sekce „Co vás čeká v každé sezóně" (#sezony) ZANIKLA (7/2026, majitel):
   „Ti, co přijedou na léto, hledají léto, ti, co na zimu, hledají zimu."
   Sezónnost drží celý web sám (data-season) — druhá sekce o tomtéž nebyla
   k ničemu. Nezakládej ji znovu. */

function renderTrips() {
  const t = tt();
  const host = $('#vr-vyl'); host.innerHTML = '';
  t.vylety.items.forEach((it, i) => {
    const art = el('article');
    const src = TRIP_IMAGES[i];
    if (src) art.appendChild(el('img', { src: vrUrl(src), alt: it.name, loading: 'lazy', width: '1200', height: '800' }));
    art.appendChild(el('span', { class: 'vr-tag', text: it.tag }));
    art.appendChild(el('h3', { text: it.name }));
    art.appendChild(el('p', { text: it.desc }));
    host.appendChild(art);
  });
}

/* ============================ Galerie (všechny fotky + lightbox) ============================
   Bez filtrů a bez sezónního předvýběru — jeden souvislý list, jak si majitel
   přál. Mřížka je rychlá i při stovce položek: dlaždice je čtvercový 512px
   náhled s loading="lazy" a pevným width/height (žádný CLS), plná fotka se
   stahuje teprve v lightboxu. */
function galSquare(f) { return vrUrl('media/gallery/sq/' + f.slice(f.lastIndexOf('/') + 1)); }
function renderGallery() {
  const host = $('#vr-gal'); if (!host) return;
  host.innerHTML = '';
  const lbList = GALLERY.map((g) => ({ src: g.f }));
  const frag = document.createDocumentFragment();
  const alty = GALLERY_ALT[state.lang] || {};
  GALLERY.forEach((g, i) => frag.appendChild(el('img', {
    src: galSquare(g.f), alt: alty[g.f.slice(g.f.lastIndexOf('/') + 1)] || g.alt, loading: 'lazy', decoding: 'async',
    width: '512', height: '512',
    onclick: () => lbOpen(lbList, i),
  })));
  host.appendChild(frag);
  applyGalleryNote();
}
/* Poznámka v hlavičce nese počet — „Všechny fotky (54)" je konkrétnější slib
   než holé „Galerie" a rovnou říká, že se pod tím nic neschovává. Běží i ze
   setTexts(), aby počet přežil přepnutí jazyka. */
function applyGalleryNote() {
  const note = $('.vr-gal-head .vr-sec-note');
  const tpl = (tt().gallery || {}).note;
  if (note && typeof tpl === 'string') note.textContent = tpl.replace('{n}', GALLERY.length);
}

/* ============================ Booking calendar ============================ */
/* Real availability. Booked nights come from the shared booking calendar's
   public history feed (villa-booking-calendar). PRIVACY: only start/end dates
   are ever read, cached or rendered — guest names and platforms are never
   touched. `end` is the departure day, so occupied nights are start..end-1. */
const AVAIL_URL = 'https://pavelkubiznak.github.io/villa-booking-calendar/data/history.json';
const AVAIL_CACHE_KEY = 'vr_avail_v2';
const AVAIL_TTL = 3600000; // 1 h
let BOOKED = new Set();      // integer day-keys (YYYYMMDD) of occupied nights
let availStatus = 'loading'; // 'loading' | 'ok' | 'fail'

function dkey(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function parseISO(s) { const p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
/* Add every occupied night [start .. end-1] to the blocked set. */
function addNights(startStr, endStr) {
  const end = parseISO(endStr);
  for (let d = parseISO(startStr); d < end; d.setDate(d.getDate() + 1)) BOOKED.add(dkey(d));
}
function buildBooked(pairs) {
  BOOKED = new Set();
  pairs.forEach((p) => { try { addNights(p.s, p.e); } catch (e) {} });
}
/* Reduce the raw feed to future-only {s,e} date pairs — guest/platform dropped
   here so personal data never reaches the set, the cache, or the DOM. */
function slimFuture(records) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const out = [];
  records.forEach((r) => {
    if (!r || !r.start || !r.end) return;
    // Duch (stale, pobyt teprve má proběhnout) vypadl z feedu kanálu — zrušená
    // rezervace nebo prošlé předběžné schválení. Neblokuje, stejně jako v /sprava/.
    if (r.stale === true) return;
    if (parseISO(r.end) > today) out.push({ s: r.start, e: r.end });
  });
  return out;
}
/* Obsazenost přichází asynchronně; host mohl termín naklikat dřív, než
   dorazila. Kolizi s obsazenými nocemi je pak potřeba zrušit, jinak by se
   odeslala žádost na termín, který kalendář vzápětí vykreslí jako obsazený. */
function revalidateSelection() {
  const s0 = state.selStart, s1 = state.selEnd;
  if (!s0) return;
  if (BOOKED.has(s0) || (s1 && rangeBlocked(s0, s1))) {
    state.selStart = 0; state.selEnd = 0;
    renderBookingPanel();
  }
}
function loadAvailability() {
  try {
    const raw = sessionStorage.getItem(AVAIL_CACHE_KEY);
    if (raw) {
      const c = JSON.parse(raw);
      if (c && c.t && (Date.now() - c.t) < AVAIL_TTL && Array.isArray(c.pairs)) {
        buildBooked(c.pairs); availStatus = 'ok';
        revalidateSelection(); renderCalendar(); updateAvailNote(); return;
      }
    }
  } catch (e) {}
  fetch(AVAIL_URL, { cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then((records) => {
      const pairs = slimFuture(Array.isArray(records) ? records : []);
      buildBooked(pairs); availStatus = 'ok';
      try { sessionStorage.setItem(AVAIL_CACHE_KEY, JSON.stringify({ t: Date.now(), pairs: pairs })); } catch (e) {}
      revalidateSelection(); renderCalendar(); updateAvailNote();
    })
    .catch(() => { availStatus = 'fail'; BOOKED = new Set(); renderCalendar(); updateAvailNote(); });
}
function updateAvailNote() {
  const n = $('#vr-avail-note'); if (!n) return;
  n.textContent = availStatus === 'fail' ? (tt().book.availFail || '') : '';
}
function toD(k) { return new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100); }
function rangeBlocked(a, b) {
  let d = toD(a); const end = toD(b);
  while (true) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    if (d >= end) return false;
    if (BOOKED.has(dkey(d))) return true;
  }
}
/* Den před day-key k (YYYYMMDD). */
function prevKey(k) { const d = toD(k); d.setDate(d.getDate() - 1); return dkey(d); }
/* „Pouze odjezd" (checkout-only): den je obsazená noc (v BOOKED), ale předchozí den
   je volný → je to PRVNÍ noc nějaké rezervace, tedy něčí příjezd. Odjíždějící host
   tu žádnou noc netráví (ráno odjíždí), takže takový den je pro nového hosta
   použitelný jako DEN ODJEZDU. Tím se dá poptat celý volný týden mezi dvěma pobyty. */
function isCheckoutOnly(k) { return BOOKED.has(k) && !BOOKED.has(prevKey(k)); }
function pickDay(k) {
  const s0 = state.selStart, s1 = state.selEnd;
  if (isCheckoutOnly(k)) {
    // checkout-only den nelze použít jako příjezd — jen jako odjezd k rozpracovanému
    // volnému rozsahu (příjezd s0 zvolen, noci s0..k-1 volné). Jinak klik ignorujeme.
    if (s0 && !s1 && k > s0 && !rangeBlocked(s0, k)) { state.selEnd = k; }
    renderCalendar(); renderBookingPanel();
    return;
  }
  if (!s0 || s1 || k <= s0) { state.selStart = k; state.selEnd = 0; }
  else if (rangeBlocked(s0, k)) { state.selStart = k; state.selEnd = 0; }
  else { state.selEnd = k; }
  renderCalendar(); renderBookingPanel();
}
const MN_ALL = {
  cs: ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  pl: ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'],
  nl: ['Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni', 'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'],
  fr: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
};
const DW_ALL = {
  cs: ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'], en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], pl: ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'],
  nl: ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'],
  fr: ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'],
};
/* Krátké názvy měsíců pro datum „ověřeno 9 okt. 2026" (fmtCheckedAt) — jazyky, které píšou den, měsíc slovem a rok. */
const MON_SHORT = {
  nl: ['jan.', 'feb.', 'mrt.', 'apr.', 'mei', 'jun.', 'jul.', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'],
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
};
const NBf = {
  cs: (n) => (n === 1 ? 'noc' : n < 5 ? 'noci' : 'nocí'),
  en: (n) => (n === 1 ? 'night' : 'nights'),
  de: (n) => (n === 1 ? 'Nacht' : 'Nächte'),
  pl: (n) => (n === 1 ? 'noc' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'noce' : 'nocy'),
  nl: (n) => (n === 1 ? 'nacht' : 'nachten'),
  fr: (n) => (n <= 1 ? 'nuit' : 'nuits'),
};
/* Skloňování slova „dospělý" pro řádek městského poplatku. */
const ADf = {
  cs: (n) => (n === 1 ? 'dospělý' : n < 5 ? 'dospělí' : 'dospělých'),
  en: (n) => (n === 1 ? 'adult' : 'adults'),
  de: (n) => (n === 1 ? 'Erwachsener' : 'Erwachsene'),
  pl: (n) => (n === 1 ? 'dorosły' : 'dorosłych'),
  nl: (n) => (n === 1 ? 'volwassene' : 'volwassenen'),
  fr: (n) => (n <= 1 ? 'adulte' : 'adultes'),
};
/* Lokalizované názvy sezón — pro řádky rozpisu (víc sezón v jednom pobytu). */
/* Názvy úseků ceníku (name v VR_PRICING.periods) — generuje je tools/gen-cenik-web.mjs. */
const SEASON_LABEL = {
  cs: { letni: 'letní sezóna', zimni: 'zimní sezóna', mimo: 'mimo sezónu', svatky: 'svátky', spicka: 'zimní špička', vanoce: 'Vánoce', silvestr: 'Silvestr' },
  en: { letni: 'summer', zimni: 'winter', mimo: 'off-season', svatky: 'holidays', spicka: 'winter peak', vanoce: 'Christmas', silvestr: 'New Year' },
  de: { letni: 'Sommer', zimni: 'Winter', mimo: 'Nebensaison', svatky: 'Feiertage', spicka: 'Winter-Spitze', vanoce: 'Weihnachten', silvestr: 'Silvester' },
  pl: { letni: 'sezon letni', zimni: 'sezon zimowy', mimo: 'poza sezonem', svatky: 'święta', spicka: 'szczyt zimowy', vanoce: 'Boże Narodzenie', silvestr: 'Sylwester' },
  nl: { letni: 'zomer', zimni: 'winter', mimo: 'laagseizoen', svatky: 'feestdagen', spicka: 'winterpiek', vanoce: 'kerst', silvestr: 'oud en nieuw' },
  fr: { letni: 'été', zimni: 'hiver', mimo: 'hors saison', svatky: 'jours fériés', spicka: 'haute saison d’hiver', vanoce: 'Noël', silvestr: 'Nouvel An' },
};
/* Úvod věty o minimální délce pobytu (vkládá se za %S% v book.minStay). */
const SEASON_IN = {
  cs: { letni: 'V létě', zimni: 'V zimě', mimo: 'Mimo hlavní sezónu', svatky: 'O svátcích', spicka: 'V zimní špičce', vanoce: 'O Vánocích', silvestr: 'Na Silvestra' },
  en: { letni: 'In summer', zimni: 'In winter', mimo: 'Outside peak season', svatky: 'Over public holidays', spicka: 'In the winter peak weeks', vanoce: 'Over Christmas', silvestr: 'Over New Year' },
  de: { letni: 'Im Sommer', zimni: 'Im Winter', mimo: 'Außerhalb der Hauptsaison', svatky: 'An Feiertagen', spicka: 'In den Winter-Spitzenwochen', vanoce: 'Über Weihnachten', silvestr: 'Über Silvester' },
  pl: { letni: 'Latem', zimni: 'Zimą', mimo: 'Poza sezonem', svatky: 'W święta', spicka: 'W szczycie zimowym', vanoce: 'W Boże Narodzenie', silvestr: 'W Sylwestra' },
  nl: { letni: 'In de zomer', zimni: 'In de winter', mimo: 'Buiten het hoogseizoen', svatky: 'Tijdens feestdagen', spicka: 'In de piekweken van de winter', vanoce: 'Met kerst', silvestr: 'Met oud en nieuw' },
  fr: { letni: 'En été', zimni: 'En hiver', mimo: 'Hors saison', svatky: 'Les jours fériés', spicka: 'En haute saison d’hiver', vanoce: 'À Noël', silvestr: 'Au Nouvel An' },
};

/* ---------- Ceník: výpočet nabídky (čisté funkce, bez DOM) ---------- */
/* Úseky ceníku jako čísla YYYYMMDD, ať se dají přímo porovnat s day-key. */
const VR_PERIODS = (VR_PRICING.periods || []).map((p) => Object.assign({}, p, {
  a: +p.from.replace(/-/g, ''), b: +p.to.replace(/-/g, ''),
}));
/* Do kterého úseku ceníku spadá noc s daným day-key (YYYYMMDD)? Nejdřív úseky
   vygenerované z cenik.json (konkrétní data, svátky, špičky, Vánoce), za jejich
   koncem záloha podle měsíců (seasons). */
function vrSeasonForKey(k) {
  for (const p of VR_PERIODS) if (k >= p.a && k <= p.b) return p;
  const mm = Math.floor(k / 100) % 100, dd = k % 100;
  const md = (mm < 10 ? '0' + mm : '' + mm) + '-' + (dd < 10 ? '0' + dd : '' + dd);
  for (const s of VR_PRICING.seasons) {
    if (!s.from || !s.to) continue;
    if (s.from <= s.to) { if (md >= s.from && md <= s.to) return s; }
    else if (md >= s.from || md <= s.to) return s; // sezóna přes Nový rok (12-20 → 03-15)
  }
  return VR_PRICING.seasons.find((s) => !s.from || !s.to) || VR_PRICING.seasons[VR_PRICING.seasons.length - 1];
}
/* Projde každou noc pobytu [příjezd .. odjezd-1]. */
function vrEachNight(s0, s1, fn) {
  let d = toD(s0); const end = toD(s1);
  while (d < end) { fn(dkey(d)); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); }
}
/* Kompletní rozpis ceny pro rozsah a počet hostů. Cena každé noci se počítá
   dle sezóny té konkrétní noci (pobyt přes rozhraní sezón se sečte správně).
   Krátký (1noční) pobyt je povolen jen mimo sezónu, za sazbu shortStayNightly. */
function computeQuote(s0, s1, adults, children, pets) {
  const nights = (s0 && s1) ? Math.round((toD(s1) - toD(s0)) / 86400000) : 0;
  adults = Math.max(0, adults | 0); children = Math.max(0, children | 0); pets = Math.max(0, pets | 0);
  const q = {
    nights: nights, adults: adults, children: children, pets: pets, groups: [],
    accommodation: 0, cleaning: 0, cityTax: 0, petFee: 0, total: 0, deposit: 0,
    valid: false, reason: 'no-range', arrival: null, minNights: 0, weekend: false,
    guestOver: (adults + children) > VR_PRICING.maxGuests, noAdults: adults < 1,
  };
  if (nights <= 0) return q;
  const arrival = vrSeasonForKey(s0);
  q.arrival = arrival; q.minNights = arrival.minNights || 1;

  // Ceny po nocích podle sezóny KAŽDÉ noci (pobyt přes rozhraní sezón se sečte správně).
  const order = [], map = {};
  vrEachNight(s0, s1, (k) => {
    const s = vrSeasonForKey(k), id = s.name + '|' + s.nightly;
    if (!map[id]) { map[id] = { name: s.name, rate: s.nightly, nights: 0, subtotal: 0 }; order.push(id); }
    map[id].nights++; map[id].subtotal += s.nightly;
  });
  order.forEach((n) => q.groups.push(map[n]));

  /* Víkendová sazba za 2 noci (příjezd v pátek nebo v sobotu, obě noci v jedné
     sezóně). Ceník od 9/2026 žádnou nemá (úseky nenesou weekend2), větev zůstává
     pro případ, že by se do cenik.json vrátila. Uplatní se jen když je pro hosta výhodnější. */
  if (nights === 2 && q.groups.length === 1) {
    const dow = toD(s0).getDay(); // 5 = pátek, 6 = sobota
    const w = arrival.weekend2;
    if ((dow === 5 || dow === 6) && w && w < q.groups[0].subtotal) {
      q.groups[0].subtotal = w; q.groups[0].weekend = true; q.weekend = true;
    }
  }

  q.accommodation = q.groups.reduce((a, g) => a + g.subtotal, 0);
  q.cleaning = VR_PRICING.cleaning;
  // Městský poplatek platí jen DOSPĚLÍ; děti se nepočítají.
  q.cityTax = Math.round(adults * nights * VR_PRICING.cityTaxAdultNight);
  // Pes / domácí mazlíček — jednorázově za pobyt, za každé zvíře.
  q.petFee = pets * VR_PRICING.petPerStay;
  q.total = q.accommodation + q.cleaning + q.cityTax + q.petFee;
  q.deposit = Math.round(q.total * VR_PRICING.depositPct / 100);
  q.valid = nights >= q.minNights;
  q.reason = q.valid ? 'ok' : 'min-stay';
  return q;
}

function fmtM(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Kč'; }
function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
/* Orientační přepočet CZK → €/zł pro cizojazyčné verze (cs → null, platí se v CZK). */
function fxLine(czk, lang) {
  if (lang === 'en' || lang === 'de' || lang === 'nl' || lang === 'fr') return '≈ ' + fmtNum(Math.round(czk / VR_FX.EUR / 5) * 5) + ' €';
  if (lang === 'pl') return '≈ ' + fmtNum(Math.round(czk / VR_FX.PLN / 10) * 10) + ' zł';
  return null;
}
function fmtK(k) { return (k % 100) + '. ' + (Math.floor(k / 100) % 100) + '.'; }
function nightsCount() {
  const s0 = state.selStart, s1 = state.selEnd;
  return s0 && s1 ? Math.round((toD(s1) - toD(s0)) / 86400000) : 0;
}

/* Posun 2měsíčního okna kalendáře (‹ ›), v mezích 0 .. CAL_MAX_OFFSET. */
function shiftCal(dir) {
  const next = Math.max(0, Math.min(CAL_MAX_OFFSET, state.calOffset + dir));
  if (next === state.calOffset) return;
  state.calOffset = next;
  renderCalendar();
}
function updateCalNav() {
  const prev = $('#vr-cal-prev'), next = $('#vr-cal-next'); if (!prev || !next) return;
  const atStart = state.calOffset <= 0, atEnd = state.calOffset >= CAL_MAX_OFFSET;
  prev.disabled = atStart; prev.setAttribute('aria-disabled', atStart ? 'true' : 'false');
  next.disabled = atEnd; next.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
  const t = tt();
  prev.setAttribute('aria-label', t.book.prevMonths || 'Prev');
  next.setAttribute('aria-label', t.book.nextMonths || 'Next');
}
function renderCalendar() {
  const lang = state.lang;
  const MN = MN_ALL[lang] || MN_ALL.cs;
  const DW = DW_ALL[lang] || DW_ALL.cs;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const s0 = state.selStart, s1 = state.selEnd;
  const host = $('#vr-cal'); if (!host) return; host.innerHTML = '';
  [0, 1].forEach((off) => {
    // okno posunuté o state.calOffset měsíců od aktuálního měsíce
    const base = new Date(today.getFullYear(), today.getMonth() + state.calOffset + off, 1);
    const y2 = base.getFullYear(), m = base.getMonth();
    const lead = (base.getDay() + 6) % 7;
    const dim = new Date(y2, m + 1, 0).getDate();
    const monthEl = el('div');
    monthEl.appendChild(el('div', { class: 'vr-cal-title', text: MN[m] + ' ' + y2 }));
    const grid = el('div', { class: 'vr-cal-grid' });
    DW.forEach((w) => grid.appendChild(el('div', { class: 'vr-dow', text: w })));
    for (let i = 0; i < lead; i++) grid.appendChild(el('button', { class: 'vr-day', type: 'button', 'data-st': 'e', tabindex: '-1', 'aria-hidden': 'true' }));
    for (let dd = 1; dd <= dim; dd++) {
      const k = y2 * 10000 + (m + 1) * 100 + dd;
      const isPast = new Date(y2, m, dd) < today;
      const bk = BOOKED.has(k);
      // checkout-only: obsazený den, jehož předchozí den je volný (něčí příjezd) →
      // pro nového hosta použitelný jako den odjezdu (Airbnb „half-shaded" den).
      const checkoutOnly = !isPast && bk && !BOOKED.has(prevKey(k));
      let st = isPast ? 'p' : (bk ? (checkoutOnly ? 'c' : 'b') : 'f');
      if (st === 'f') { if (k === s0 || k === s1) st = 's'; else if (s0 && s1 && k > s0 && k < s1) st = 'r'; }
      else if (st === 'c' && k === s1) st = 's'; // vybraný den odjezdu = konec pobytu
      const attrs = { class: 'vr-day', type: 'button', 'data-st': st, text: String(dd) };
      if (st !== 'p' && st !== 'b' && st !== 'e') attrs.onclick = () => pickDay(k);
      grid.appendChild(el('button', attrs));
    }
    monthEl.appendChild(grid);
    host.appendChild(monthEl);
  });
  updateCalNav();
  updateAvailNote();
}

/* Jeden řádek rozpisu: popisek vlevo, částka vpravo. */
function rowEl(label, value, cls) {
  return el('div', { class: 'row' + (cls ? ' ' + cls : '') }, [
    el('span', { class: 'k', text: label }), el('span', { class: 'v', text: value }),
  ]);
}
function readGuests() {
  return {
    adults: parseInt(($('#vr-adults') || {}).value, 10) || 0,
    children: parseInt(($('#vr-children') || {}).value, 10) || 0,
    pets: parseInt(($('#vr-pets') || {}).value, 10) || 0,
  };
}
/* Srovná hodnoty do mezí (dospělí 1..max, děti 0..max-1, mazlíčci 0..maxPets).
   Překročení součtu dospělí+děti se neupravuje tvrdě — jen se ukáže hláška
   a odeslání se zablokuje. */
function clampGuests() {
  const a = $('#vr-adults'), c = $('#vr-children'), p = $('#vr-pets');
  if (a && c) {
    let av = parseInt(a.value, 10), cv = parseInt(c.value, 10);
    if (isNaN(av)) av = 1; if (isNaN(cv)) cv = 0;
    a.value = Math.max(1, Math.min(VR_PRICING.maxGuests, av));
    c.value = Math.max(0, Math.min(VR_PRICING.maxGuests - 1, cv));
  }
  if (p) {
    let pv = parseInt(p.value, 10); if (isNaN(pv)) pv = 0;
    p.value = String(Math.max(0, Math.min(VR_PRICING.maxPets, pv)));
  }
}
/* Ceník nad kalendářem. Ceny a minima z VR_PRICING.levels (generuje
   tools/gen-cenik-web.mjs z cenik.json), popisky období z t.book.priceLevels.
   Svátky mají zimní cenu a delší minimum, proto se ukazují v řádku zimy.
   U cizojazyčných verzí přidá přibližný přepočet €/zł. Česká verze téhož bloku
   je staticky v index.html (#vr-priceblock) pro roboty bez JavaScriptu. */
const PRICE_LEVEL_ORDER = ['mimo', 'zimni', 'letni', 'spicka', 'vanoce', 'silvestr'];
function renderPriceBlock() {
  const host = $('#vr-priceblock'); if (!host) return;
  const t = tt(), lang = state.lang;
  const L = VR_PRICING.levels || {}, PL = t.book.priceLevels || {};
  const nb = (n) => n + ' ' + (NBf[lang] || NBf.cs)(n);
  host.innerHTML = '';
  host.appendChild(el('div', { class: 'vr-priceblock-h', text: t.book.priceHeading }));
  const rows = el('div', { class: 'vr-priceblock-rows' });
  const showNote = new Date() < new Date(VR_SEASON_NOTE.noteUntil);
  PRICE_LEVEL_ORDER.forEach((key) => {
    const lv = L[key], txt = PL[key];
    if (!lv || !txt) return;
    // U léta ukazujeme rok, který právě prodáváme (majitel: „letní sezóna 2027").
    const name = key === 'letni' ? txt.name + ' ' + VR_SEASON_NOTE.summerYear : txt.name;
    let meta = (t.book.priceMinN || '').replace('%N%', nb(lv.minNights));
    if (key === 'zimni' && L.svatky && L.svatky.minNights !== lv.minNights) {
      meta += ', ' + (t.book.priceHolidayMin || '').replace('%N%', nb(L.svatky.minNights));
    }
    const fx = fxLine(lv.nightly, lang);
    if (fx) meta += ' · ' + fx + ' ' + t.book.pricePerNight;
    const seasonCell = el('span', { class: 'vr-priceblock-season' }, [
      el('b', { text: name }),
      txt.range ? el('span', { class: 'vr-priceblock-range', text: txt.range }) : null,
      // „Léto 2026 je téměř obsazené" — ověřeno proti reálné obsazenosti.
      (key === 'letni' && showNote && t.book.priceSummerFull)
        ? el('span', { class: 'vr-priceblock-note', text: (t.book.priceSummerFull || '').replace('%Y%', VR_SEASON_NOTE.almostFullYear) })
        : null,
    ].filter(Boolean));
    rows.appendChild(el('div', { class: 'vr-priceblock-row' }, [
      seasonCell,
      el('span', { class: 'vr-priceblock-val' }, [
        el('b', { text: fmtM(lv.nightly) + ' ' + t.book.pricePerNight }),
        el('span', { class: 'vr-priceblock-min', text: meta }),
      ]),
    ]));
  });
  host.appendChild(rows);
  const foot = el('div', { class: 'vr-priceblock-foot' });
  const clFx = fxLine(VR_PRICING.cleaning, lang);
  foot.appendChild(el('span', { text: t.book.priceCleaning + ' ' + fmtM(VR_PRICING.cleaning) + (clFx ? ' (' + clFx + ')' : '') }));
  foot.appendChild(el('span', { text: (t.book.priceCityTax || '').replace('%A%', fmtM(VR_PRICING.cityTaxAdultNight)) }));
  foot.appendChild(el('span', { text: (t.book.pricePet || '').replace('%P%', fmtM(VR_PRICING.petPerStay)) }));
  foot.appendChild(el('span', { text: (t.book.priceBond || '').replace('%B%', fmtM(VR_PRICING.bond)) }));
  foot.appendChild(el('span', { text: (t.book.priceDeposit || '').replace('%P%', VR_PRICING.depositPct) }));
  if (t.book.priceFxNote) foot.appendChild(el('span', { class: 'vr-priceblock-fx', text: t.book.priceFxNote }));
  host.appendChild(foot);
}
function renderBookingPanel() {
  const t = tt(), lang = state.lang;
  const s0 = state.selStart, s1 = state.selEnd;
  const nights = nightsCount();
  const yr = s0 ? Math.floor((s1 || s0) / 10000) : 0;
  $('#vr-sel-label').textContent = s0 ? fmtK(s0) + ' — ' + (s1 ? fmtK(s1) : '…') + ' ' + yr : t.book.pick;
  $('#vr-sel-nights').textContent = nights ? '· ' + nights + ' ' + (NBf[lang] || NBf.cs)(nights) : '';

  const g = readGuests();
  const q = computeQuote(s0, s1, g.adults, g.children, g.pets);
  const brk = $('#vr-breakdown'), note = $('#vr-minstay'), gnote = $('#vr-guestnote'), btn = $('#vr-pay');
  if (!brk) return; // panel ještě není v DOM

  // upozornění na překročení kapacity hostů
  if (q.guestOver) { gnote.style.display = ''; gnote.textContent = (t.book.guestMax || '').replace('%N%', VR_PRICING.maxGuests); }
  else gnote.style.display = 'none';

  if (q.nights <= 0) {
    brk.style.display = 'none'; brk.innerHTML = '';
    note.style.display = 'none';
  } else if (!q.valid) {
    // pod minimální délkou pobytu pro sezónu příjezdu → přátelská hláška místo rozpisu
    brk.style.display = 'none'; brk.innerHTML = '';
    note.style.display = '';
    const sName = q.arrival ? q.arrival.name : 'mimo';
    const sIn = (SEASON_IN[lang] || SEASON_IN.cs)[sName] || '';
    note.textContent = (t.book.minStay || '').replace('%S%', sIn).replace('%N%', q.minNights);
  } else {
    note.style.display = 'none';
    brk.style.display = '';
    brk.innerHTML = '';
    const multi = q.groups.length > 1;
    const SL = SEASON_LABEL[lang] || SEASON_LABEL.cs;
    q.groups.forEach((grp) => {
      // Zvýhodněný víkend se ukáže jako víkendová sazba, ne jako 2× noc.
      let lbl = grp.weekend
        ? (t.book.weekendRate || '') + ' (' + grp.nights + ' ' + (NBf[lang] || NBf.cs)(grp.nights) + ')'
        : grp.nights + ' ' + (NBf[lang] || NBf.cs)(grp.nights) + ' × ' + fmtM(grp.rate);
      if (multi) lbl += ' · ' + (SL[grp.name] || '');
      brk.appendChild(rowEl(lbl, fmtM(grp.subtotal)));
    });
    brk.appendChild(rowEl(t.book.cleaning, fmtM(q.cleaning)));
    const adWord = (ADf[lang] || ADf.cs)(q.adults), nbWord = (NBf[lang] || NBf.cs)(q.nights);
    brk.appendChild(rowEl(t.book.cityTax + ' (' + q.adults + ' ' + adWord + ' × ' + q.nights + ' ' + nbWord + ')', fmtM(q.cityTax)));
    // Pes / domácí mazlíček — 500 Kč za pobyt a zvíře, samostatná položka.
    if (q.pets > 0) {
      brk.appendChild(rowEl(t.book.petFee + ' (' + q.pets + ' × ' + fmtM(VR_PRICING.petPerStay) + ')', fmtM(q.petFee)));
    }
    brk.appendChild(rowEl(t.book.total, fmtM(q.total), 'brk-total'));
    const fxTot = fxLine(q.total, lang);
    if (fxTot) brk.appendChild(rowEl(fxTot, t.book.priceFxNote || '', 'brk-fx'));
    brk.appendChild(rowEl((t.book.depositReq || '').replace('%P%', VR_PRICING.depositPct), fmtM(q.deposit), 'brk-dep'));
  }

  // žádost lze odeslat jen při platném rozsahu (splněné minimum) a přípustném počtu hostů
  const ok = q.valid && !q.guestOver && !q.noAdults;
  btn.disabled = !ok;
  btn.setAttribute('aria-disabled', ok ? 'false' : 'true');
}

/* ---------- Měření poptávek (Umami) ----------
   Odkud návštěva přišla: utm_source (ChatGPT ho přidává k odkazům: chatgpt.com),
   jinak doména referreru, jinak „primo". Bez cookies a bez osobních údajů; drží se
   v sessionStorage po dobu návštěvy, ať se zdroj nepřepíše pohybem po webu.
   Kvůli otázce, kolik poptávek přivedou AI asistenti (audit 8. 10. 2026). */
function vrZdroj() {
  try { const z = sessionStorage.getItem('vrZdroj'); if (z) return z; } catch (e) {}
  let z = 'primo';
  try {
    const u = new URLSearchParams(location.search).get('utm_source');
    const self = location.hostname.replace(/^www\./, '');
    if (u) z = u.slice(0, 40);
    else if (document.referrer) {
      const h = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (h && h !== self) z = h;
    }
  } catch (e) {}
  try { sessionStorage.setItem('vrZdroj', z); } catch (e) {}
  return z;
}
/* Umami (data-before-send="vrUmamiRef" u skriptu v index.html): návštěva, kterou „/" přesměroval
   na /de/ apod., by jinak měla jako referrer vlastní doménu a z Googlu nebo Perplexity by se
   stala „přímou". Skript v <head> původní referrer uloží (vrRef, platí minutu) a tady se vrátí
   do prvního pageview. Musí vždy vrátit payload, jinak Umami nic neodešle. */
window.vrUmamiRef = function (type, payload) {
  try {
    const s = sessionStorage.getItem('vrRef');
    if (s && payload && type === 'event' && !payload.name) {
      sessionStorage.removeItem('vrRef');
      const v = JSON.parse(s);
      if (v && v.r && Date.now() - v.t < 60000) payload.referrer = v.r;
    }
  } catch (e) {}
  return payload;
};
function vrTrack(name, data) {
  try { if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data || {}); } catch (e) {}
}

/* ---------- Odeslani ZADOSTI o pobyt -> Supabase RPC vr_request ----------
   Zadny mailto, zadna platba. Zadost se ulozi do public.vr_requests (RLS, zapis
   jen pres SECURITY DEFINER funkci). Majitel termin potvrdi rucne a teprve pote
   posle platebni odkaz na zalohu. Stavy: klid -> odesilam -> uspech / chyba. */
let bookSending = false;
function bookAside() { return $('.vr-book-aside'); }
function setBookMsg(text) {
  const m = $('#vr-book-msg'); if (!m) return;
  if (!text) { m.style.display = 'none'; m.textContent = ''; }
  else { m.style.display = ''; m.textContent = text; }
}
function setBookSending(on) {
  bookSending = on;
  const btn = $('#vr-pay'), lbl = $('#vr-pay-label'); if (!btn) return;
  btn.disabled = on;
  if (lbl) lbl.textContent = on ? tt().book.sending : tt().book.pay;
  btn.setAttribute('aria-busy', on ? 'true' : 'false');
}
function showBookSuccess(q, s0, s1) {
  const t = tt(), lang = state.lang;
  $('#vr-book-oktitle').textContent = t.book.okTitle;
  $('#vr-book-okbody').textContent = t.book.okBody;
  const again = $('#vr-book-again-lbl'); if (again) again.textContent = t.book.okAgain;
  const sum = $('#vr-book-sum'); if (sum) {
    sum.innerHTML = '';
    const nb = (NBf[lang] || NBf.cs)(q.nights);
    sum.appendChild(el('div', { class: 'row' }, [el('span', { class: 'k', text: fmtK(s0) + ' — ' + fmtK(s1) }), el('span', { class: 'v', text: q.nights + ' ' + nb })]));
    let gl = t.cta.lblAdults + ': ' + q.adults + (q.children ? ' · ' + t.cta.lblChildren + ': ' + q.children : '');
    if (q.pets) gl += ' · ' + t.cta.lblPets + ': ' + q.pets;
    sum.appendChild(el('div', { class: 'row' }, [el('span', { class: 'k', text: gl }), el('span', { class: 'v', text: fmtM(q.total) })]));
  }
  const a = bookAside(); if (a) a.setAttribute('data-state', 'done');
  const su = $('#vr-book-success'); if (su && su.scrollIntoView) { try { su.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
}
function resetBookForm() {
  const a = bookAside(); if (a) a.setAttribute('data-state', 'form');
  setBookMsg(''); setBookSending(false);
}
function submitBooking() {
  if (bookSending) return;
  const t = tt(), lang = state.lang;
  const s0 = state.selStart, s1 = state.selEnd;
  const g = readGuests();
  const name = (($('#vr-name') && $('#vr-name').value) || '').trim();
  const email = (($('#vr-email') && $('#vr-email').value) || '').trim();
  const phone = (($('#vr-phone') && $('#vr-phone').value) || '').trim();
  const message = (($('#vr-message') && $('#vr-message').value) || '').trim().slice(0, 2000);
  const q = computeQuote(s0, s1, g.adults, g.children, g.pets);
  if (!q.valid || q.guestOver || q.noAdults || !name || !email) { setBookMsg(t.book.errRequired); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setBookMsg(t.book.errEmail); return; }
  setBookMsg('');
  setBookSending(true);
  const breakdown = {
    nights: q.nights,
    groups: q.groups.map((grp) => ({ name: grp.name, nights: grp.nights, rate: grp.rate, subtotal: grp.subtotal })),
    cleaning: q.cleaning, cityTax: q.cityTax, petFee: q.petFee, total: q.total, deposit: q.deposit, weekend: q.weekend,
  };
  const iso = (k) => Math.floor(k / 10000) + '-' + String(Math.floor(k / 100) % 100).padStart(2, '0') + '-' + String(k % 100).padStart(2, '0');
  const payload = {
    p_arrival: iso(s0), p_departure: iso(s1),
    p_adults: q.adults, p_children: q.children, p_pets: q.pets,
    p_name: name, p_email: email, p_phone: phone,
    p_lang: lang, p_breakdown: breakdown, p_total: q.total,
    p_message: message || null,
    p_source: vrZdroj(),   // odkud host přišel (chatgpt.com, google.com, primo…) → vr_requests.source
  };
  fetch(VR_SUPABASE.URL + '/rest/v1/rpc/vr_request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: VR_SUPABASE.ANON_KEY, Authorization: 'Bearer ' + VR_SUPABASE.ANON_KEY },
    body: JSON.stringify(payload),
  }).then((r) => r.json().then((data) => ({ ok: r.ok, data: data }))).then((res) => {
    const d = res.data || {};
    if (res.ok && d && d.ok === true && d.id) {
      vrTrack('poptavka-odeslana', { zdroj: vrZdroj(), jazyk: lang, noci: q.nights, hoste: q.adults + q.children });
      showBookSuccess(q, s0, s1);
      return;
    }
    const code = d && d.error;
    let msg = t.book.errGeneric;
    if (code === 'email_invalid') msg = t.book.errEmail;
    else if (code === 'rate_limited') msg = t.book.errRate;
    else if (code === 'dates_invalid' || code === 'adults_invalid' || code === 'children_invalid'
             || code === 'guests_invalid' || code === 'pets_invalid' || code === 'name_required' || code === 'email_required') msg = t.book.errRequired;
    setBookSending(false);
    setBookMsg(msg);
  }).catch(() => { setBookSending(false); setBookMsg(t.book.errGeneric); });
}

/* ============================ Language / season / clock ============================ */
function applyLangButtons() {
  $all('.vr-lang').forEach((b) => b.setAttribute('data-active', b.getAttribute('data-lang') === state.lang ? 'true' : 'false'));
}
/* Přepínač sezóny je SKUTEČNÝ odkaz (<a href="?season=…">), aby ho viděl
   i crawler a fungoval bez JS. JS jen zachytí kliknutí a přepne bez reloadu.
   Sémantika: aria-current="true" na aktivní větvi (u odkazů, ne aria-pressed —
   to patří k <button>). Klávesnice funguje nativně (Tab + Enter). */
function applySeasonButtons() {
  $all('.vr-segbtn').forEach((b) => {
    const s = b.getAttribute('data-season');
    const on = s === state.season;
    b.setAttribute('data-active', on ? 'true' : 'false');
    if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    // Jazyk je od 10/2026 v adrese (/de/, /pl/, /en/), odkaz nese jen sezónu.
    if (b.tagName === 'A') b.setAttribute('href', '?season=' + s);
  });
}

/* Nadhlavička a podtitul hero jsou SEZÓNNĚ DĚLENÉ SLOTY — obě znění jsou
   staticky v index.html a přepínají se stylem (viz applySeasonBranches). */

/* ============================ SEZÓNNÍ VĚTVE V HTML ============================
   U sezónně dělených slotů jsou ve zdroji stránky OBĚ znění — text schovaný
   stylem se indexuje, text, který ve stránce vůbec není, nikdy. Viditelnost
   řídí CSS podle .vr-root[data-season]; JS k tomu jen doplní hidden +
   aria-hidden, aby čtečka obrazovky nepředčítala obě verze.

   KONTROLNÍ LIST SEZÓNNĚ DĚLENÝCH SLOTŮ (strop je ~12–15, teď jich je 6):
     1. hero.eyebrow      / hero.eyebrowWinter
     2. hero.sub          / hero.subWinter
     3. facts.wellnessSummer / facts.wellnessWinter   (rychlá fakta)
     4. lokalita.lead     / lokalita.leadWinter
     5. lokalita.arrive   / lokalita.arriveTransitWinter + arriveCarSummer
                            (blok „Než dorazíte")
     6. lokalita.doorstepSummer / lokalita.doorstep    (pás čísel „od dveří" —
        v létě nikoho nezajímá skibus ani sjezdovka, v zimě jsou to ta hlavní
        čísla; proto dvě sady, ne jedna okleštěná)
   Slot pro karty sezón ZANIKL se sekcí #sezony (majitel ji zrušil). Sloty pro
   hlavní kartu a tři karty vybavení ZANIKLY taky: vybavení je teď jeden seznam
   s jedním zněním a sezónnost mu dává pořadí v CSS. To je směr, kterým se má
   jít u všeho dalšího — sezónnost jako vlastnost dat, ne druhá věta.

   EXKLUZIVNÍ SEKCE (vrstva C, právě jedna na sezónu, víc jich být NESMÍ):
     zima → #lyzovani  „Lyžování odsud" (+ podblok „Když se nelyžuje")
     léto → #vylety    „Hory začínají za dveřmi"

   Přidáváš sedmý slot? Spočítej si: 1 slot = 4 překlady, z toho dva (DE, PL)
   si nikdy nepřečteš. Nad ~10 se to musí postavit z dat, ne psát do slovníku.
   ========================================================================== */
function applySeasonBranches() {
  $all('[data-season-only]').forEach((n) => {
    if (n.getAttribute('data-season-only') === state.season) {
      n.removeAttribute('hidden'); n.removeAttribute('aria-hidden');
    } else {
      n.setAttribute('hidden', ''); n.setAttribute('aria-hidden', 'true');
    }
  });
}

/* Přímá rezervace = nejlepší cena — badge v hero pásu, u rezervace a řádek v boxu.
   Ceny se NEMĚNÍ, jde jen o sdělení. */
function renderDirectBook() {
  // Vypnuto na přání majitele: výhodnost přímé rezervace nekomunikujeme, hosté na ni přijdou sami.
  return;
  const t = tt();
  const shield = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7 3v5c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6l7-3z"></path><path d="M9 12l2 2 4-4"></path></svg>';
  ['#vr-directbook', '#vr-directbook-book'].forEach((sel) => {
    const host = $(sel); if (!host) return;
    host.innerHTML = '';
    host.appendChild(el('span', { class: 'vr-directbook-ic', 'aria-hidden': 'true', html: shield }));
    host.appendChild(el('span', { class: 'vr-directbook-txt', html: t.direct.badge })); // first-party trusted HTML (<b>)
  });
  const side = $('#vr-book-direct');
  if (side) side.innerHTML = shield + '<span>' + t.direct.sidebar + '</span>';
}

/* ============================ PÁS POD HEREM = NEKONEČNÝ POJEZD RECENZÍ ============================
   Majitel (7/2026): „Kdyby to tam projíždělo, s tím, že když na to najedeš,
   tak se to zastaví a můžeš na to kliknout — a v nekonečné smyčce to projíždí.
   Myslím, že by to mohlo být silnější." Pás proto drží:
     · nahoře ODKAZY NA PLATFORMY (#vr-ratings) — každá se svým hodnocením
       v JEJÍ VLASTNÍ ŠKÁLE (Google a Airbnb 5★, Booking /10),
     · pod nimi POJEZD jednotlivých citací přes celou šířku obrazovky; každá
       karta je odkaz na profil té platformy (nová záložka).

   CO SE SEM NESMÍ VRÁTIT:
     · ZPRŮMĚROVANÁ ZNÁMKA napříč platformami. Majitel ji zrušil sám:
       „Booking se hodnotí do desítky, takže to úplně nesedí, já bych to tady
       nedal." Přepočítávat 9,6/10 na hvězdičky a míchat to s Googlem do
       jednoho čísla je věcně sporné.
     · Tlačítko „Zobrazit všechny recenze". Vedlo na sekci #recenze, která
       zanikla; a pás sám odkazy na platformy nese (chipy nahoře + každá karta).

   JAK POJEZD FUNGUJE (bez knihoven):
     track = DVĚ IDENTICKÉ POLOVINY vedle sebe, animace posune track o -50 %
     jeho šířky a skočí zpět — švy nejsou vidět, protože v tu chvíli je na
     stejném pixelu druhá kopie. Polovina se skládá z REPS opakování sady,
     aby i v zimě (kdy vypadnou citace o bazénu) pás vyplnil širokou obrazovku.
     Rychlost je konstantní v px/s, takže delší pás neprojede rychleji.

   PŘÍSTUPNOST:
     · pauza při najetí myší (:hover) i při fokusu z klávesnice (:focus-within),
     · duplicitní polovina je aria-hidden — čtečka přečte sadu jednou,
     · prefers-reduced-motion → žádná animace, jen nativní vodorovný scroll,
     · na mobilu totéž (nativní scroll), aby šlo na kartu pohodlně klepnout. */
function prefersReduced() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
/* Citace se v kartě krátí, ať mají karty srovnatelnou výšku a pás nevypadá
   jako rozsypaný čaj. Zkrácení je vyznačené „…", smysl se nemění. */
const MARQ_MAX = 190;      // znaků na kartu
const MARQ_SPEED = 46;     // px za sekundu — klidné tempo, dá se číst za jízdy
function marqTrim(s) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  if (s.length <= MARQ_MAX) return s;
  let cut = s.slice(0, MARQ_MAX);
  const sp = cut.lastIndexOf(' ');
  if (sp > 90) cut = cut.slice(0, sp);
  return cut.replace(/[…,;:.\-\s]+$/, '') + '…';
}
/* Hodnocení platformy v JEJÍ vlastní škále — nikdy nepřepočítávat.
   Google / Airbnb → „5,0" + hvězdička · Booking.com → „9,6/10". */
function platformScore(p) {
  if (!p || typeof p.rating !== 'number') return null;
  const dec = state.lang === 'en' ? '.' : ',';
  const num = p.rating.toFixed(1).replace('.', dec);
  return { text: p.outOf === 5 ? num : num + '/10', star: p.outOf === 5 };
}
function buildMarqList() {
  return reviewsForSeason().map((r) => {
    const p = platformByKey(r.platform), text = reviewText(r);
    return {
      // lang = jazyk zobrazeného textu (originál, nebo český překlad) — čtečka i robot ho tak přečtou
      q: marqTrim(text), lang: text === r.quote ? r.lang : 'cs', a: r.author,
      source: p.name || r.platform, url: p.url || '', score: platformScore(p),
    };
  }).filter((x) => x.q);
}
/* Jedna karta pojezdu. Je-li známé URL platformy, je celá karta odkazem —
   majitel chtěl „můžeš na to kliknout". */
function buildMarqCard(it) {
  const t = tt();
  const badge = el('span', { class: 'vr-revcard-plat' }, [
    el('span', { class: 'vr-revcard-plat-n', text: it.source }),
    it.score ? el('span', { class: 'vr-revcard-score' }, [
      el('span', { text: it.score.text }),
      it.score.star ? el('i', { class: 'vr-star', 'aria-hidden': 'true', text: '★' }) : null,
    ]) : null,
    it.url ? el('span', { class: 'vr-rating-arrow', 'aria-hidden': 'true', text: '↗' }) : null,
  ]);
  const kids = [
    el('blockquote', { class: 'vr-revcard-q', lang: it.lang, text: it.q }),
    el('div', { class: 'vr-revcard-cap' }, [
      el('span', { class: 'vr-revcard-author', lang: it.lang, text: it.a }),
      badge,
    ]),
  ];
  if (!it.url) return el('figure', { class: 'vr-revcard' }, kids);
  // aria-label říká nahlas to, co je na kartě vidět jen jako číslo: že skóre
  // patří PLATFORMĚ, ne téhle jedné recenzi.
  const lbl = it.a + ' — ' + it.source
    + (it.score ? ' (' + t.ratings.eyebrow.toLowerCase() + ' ' + it.score.text + ')' : '');
  return el('a', {
    class: 'vr-revcard', href: it.url, target: '_blank', rel: 'noopener noreferrer',
    'aria-label': lbl,
  }, kids);
}
function renderTrustBand() {
  const host = $('#vr-teaser'); if (!host) return;
  host.innerHTML = '';
  const list = buildMarqList();
  if (!list.length) { host.style.display = 'none'; return; }
  host.style.display = '';

  const track = el('div', { class: 'vr-revmarq-track' });
  const half = el('div', { class: 'vr-revmarq-half' });
  list.forEach((it) => half.appendChild(buildMarqCard(it)));
  track.appendChild(half);
  host.appendChild(track);

  // BEZ ANIMACE (mobil, prefers-reduced-motion) je pás obyčejný vodorovný
  // scroll — tam se sada NEOPAKUJE, jinak by host prstem projel tytéž recenze
  // dvakrát. Opakování má smysl jen u běžící smyčky, aby v ní nezela díra.
  if (marqStatic()) { marqWatchResize(host); return; }

  // Kolikrát sadu zopakovat, aby polovina pásu přetekla obrazovku i v zimě
  // (kdy citace o bazénu vypadnou a zbydou čtyři). Měří se až po vložení do
  // DOM, takže se počítá se skutečnou šířkou karet z CSS.
  const vw = host.clientWidth || window.innerWidth || 1280;
  const one = half.scrollWidth || 1;
  const reps = Math.max(2, Math.ceil((vw * 1.25) / one));
  for (let i = 1; i < reps; i++) list.forEach((it) => half.appendChild(buildMarqCard(it)));

  // Druhá, identická polovina dělá smyčku bez švu. Pro čtečku je neviditelná
  // a tabulátor jí projde bez zastávky (odkazy jsou v ní tabindex="-1").
  const dup = half.cloneNode(true);
  dup.setAttribute('aria-hidden', 'true');
  $all('a', dup).forEach((a) => a.setAttribute('tabindex', '-1'));
  dup.classList.add('is-dup');
  track.appendChild(dup);

  // Konstantní rychlost: delší pás = delší doba, ne rychlejší jízda.
  const dur = Math.max(24, Math.round(half.scrollWidth / MARQ_SPEED));
  track.style.setProperty('--vr-marq-dur', dur + 's');
  marqWatchResize(host);
}
/* Kdy pás NEJEDE — musí sedět s mediálními dotazy v site.css (.vr-revmarq). */
function marqStatic() {
  return prefersReduced() || !!(window.matchMedia && window.matchMedia('(max-width: 760px)').matches);
}
/* Po výrazné změně šířky okna se pás přepočítá — na širším monitoru je potřeba
   víc opakování sady, jinak by v pojezdu zela díra. Jen na skutečnou změnu
   šířky (ne na výšku, kterou na mobilu mění lišta prohlížeče). */
let marqW = 0, marqT = null;
function marqWatchResize(host) {
  marqW = host.clientWidth || window.innerWidth;
  if (host.dataset.marqWired) return;
  host.dataset.marqWired = '1';
  window.addEventListener('resize', () => {
    const w = host.clientWidth || window.innerWidth;
    if (Math.abs(w - marqW) < 120) return;
    clearTimeout(marqT);
    marqT = setTimeout(renderTrustBand, 250);
  });
}

/* Patička — kontakt: e-mail (mailto), „Pavel — váš hostitel", region a telefon
   (tel: odkaz jen když je VR_CONTACT.phone vyplněné). */
function renderFooterContact() {
  const t = tt();
  const host = $('#vr-foot-contact'); if (!host) return;
  host.innerHTML = '';
  const email = VR_CONTACT.email || 'rezervace@villarudolf.com';
  host.appendChild(el('a', { href: 'mailto:' + email, text: email }));
  host.appendChild(el('br'));
  host.appendChild(el('span', { class: 'vr-foot-host', text: t.footer.host }));
  const phone = (VR_CONTACT.phone || '').trim();
  if (phone) {
    host.appendChild(el('br'));
    host.appendChild(el('a', { href: 'tel:' + phone.replace(/[^\d+]/g, ''), text: phone }));
  }
  if (VR_CONTACT.address) {
    host.appendChild(el('br'));
    host.appendChild(el('span', { text: VR_CONTACT.address }));
  }
  host.appendChild(el('br'));
  host.appendChild(el('span', { text: t.footer.region }));
}

/* Uloží sezónu (jen na dobu návštěvy — viz assets/season.js) a sladí meta
   theme-color s aktuálním motivem. */
function persistSeason() {
  if (window.VRSeason) window.VRSeason.remember(state.season);
  else { try { sessionStorage.setItem('vrSeason', state.season); } catch (e) {} }
}
function applyThemeColor() {
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', state.season === 'zima' ? '#eef2f6' : '#0E1311');
}

/* JAZYK = ADRESA STRÁNKY (od 10/2026). Každý jazyk má vlastní statickou stránku — / česky,
   /de/, /pl/, /en/ (vyrábí je tools/gen-jazyky.mjs) — a JS jen čte <html lang>. Dřív se jazyk
   bral z ?lang= → localStorage → prohlížeče a přepínal se na místě; roboti bez JavaScriptu
   ale pod každým ?lang= dostali české HTML. Staré odkazy ?lang= a volbu z přepínače (vrLang)
   teď na „/" vyřizuje přesměrování v <head> (generuje ho tools/gen-jazyky.mjs).
   Kontrola přes hasOwnProperty, ne přes `T[x]`: zděděné „constructor" by jinak prošlo. */
function isLang(x) { return typeof x === 'string' && Object.prototype.hasOwnProperty.call(T, x); }
function resolveLang() {
  const L = String(document.documentElement.getAttribute('lang') || 'cs').slice(0, 2).toLowerCase();
  return isLang(L) ? L : 'cs';
}
/* Sezóna: ?season= → DATUM → uložená volba (jen v rámci návštěvy).
   Celá logika i hranice sezón žijí v assets/season.js — jediné místo pro celý
   web včetně podstránek. Tady je jen fallback pro případ, že by se soubor
   nenačetl (pak se chová jako dřív a otevře léto). */
function resolveSeason(qs) {
  if (window.VRSeason) return window.VRSeason.resolve(location.search);
  const q = (qs.get('season') || '').toLowerCase();
  return (q === 'leto' || q === 'zima') ? q : 'leto';
}
/* Přeložený <title> + meta description (+ og) podle aktuálního jazyka. */
function applyMeta() {
  const m = tt().meta; if (!m) return;
  const title = fillFacts(m.title), desc = fillFacts(m.desc);
  if (title) document.title = title;
  const set = (sel, val) => { const n = document.querySelector(sel); if (n && val) n.setAttribute('content', val); };
  set('meta[name="description"]', desc);
  set('meta[property="og:title"]', title);
  set('meta[property="og:description"]', desc);
  set('meta[property="og:locale"]', m.locale);
}
/* Odkazy s data-langlink dostanou ?lang=<aktuální jazyk>, ať jsou sdílitelné
   (např. odkaz na /pruvodce/ z DE webu otevře DE průvodce). Podstránky nizozemsky ani
   francouzsky neumí — z /nl/ a /fr/ dostanou angličtinu (vrSubLang). */
function applyLangLinks() {
  const lang = vrSubLang(state.lang);
  $all('a[data-langlink]').forEach((a) => {
    const base = a.getAttribute('data-langlink');
    // carry BOTH language and season so subpages (výlety, podmínky) inherit the theme.
    // Musí jít přes URL(), jinak by u odkazů s fragmentem (vylety/?zona=pesky#planovac)
    // parametry spadly dovnitř hashe → ...#planovac&lang=cs.
    try {
      const u = new URL(base, location.href);
      u.searchParams.set('lang', lang);
      u.searchParams.set('season', state.season);
      a.setAttribute('href', u.pathname + u.search + u.hash);
    } catch (e) {
      const sep = base.indexOf('?') >= 0 ? '&' : '?';
      a.setAttribute('href', base + sep + 'lang=' + lang + '&season=' + state.season);
    }
  });
}
/* Promítni sezónu do URL (?season), ať jsou odkazy sdílitelné. Jazyk je v cestě (/de/…),
   starý ?lang= se z adresy uklidí. */
function syncUrl() {
  try {
    const u = new URL(location.href);
    u.searchParams.delete('lang');
    u.searchParams.set('season', state.season);
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  } catch (e) {}
}

/* PŘEPÍNAČ JAZYKA = ODKAZ na jazykovou verzi (<a class="vr-lang" href="../de/">). Kliknutí
   si zapamatuje volbu (vrLang — na „/" podle ní přesměruje <head>) a přenese sezónu a kotvu,
   ať host zůstane, kde byl. Na češtinu jde s ?lang=cs: bez něj by prohlížeč v němčině
   „/" hned vrátil na /de/, kdyby localStorage nešel zapsat. Ctrl/Cmd/prostřední tlačítko
   necháváme prohlížeči (nová záložka s čistým odkazem). */
function wireLangLinks() {
  $all('a.vr-lang[data-lang]').forEach((a) => a.addEventListener('click', (e) => {
    const lang = a.getAttribute('data-lang');
    if (!isLang(lang) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    try { localStorage.setItem('vrLang', lang); } catch (err) {}
    e.preventDefault();
    if (lang === state.lang) return;   // aktivní jazyk: jen potvrdí volbu, stránka zůstane
    try {
      const u = new URL(a.getAttribute('href'), location.href);
      if (lang === 'cs') u.searchParams.set('lang', 'cs');
      u.searchParams.set('season', state.season);
      u.hash = location.hash;
      location.href = u.href;
    } catch (err) { location.href = a.href; }
  }));
}
/* LIŠTA „TAHLE STRÁNKA JE I V …" — jazykovou verzi NABÍDNE, nikdy nepřesměruje.
   Kdy: stránka je v jiném jazyce, než si host dřív vybral přepínačem (vrLang), nebo — když
   nevybíral — než jakým mluví jeho prohlížeč, a ten jazyk web má (Čech na /de/ z odkazu
   v ChatGPT). Na české stránce nabídne angličtinu i těm, jejichž jazyk web nemá (Italové,
   Maďaři… — x-default v hreflang je taky /en/), jen slovenštinu nechá na češtině. Němce, Poláky,
   Nizozemce a frankofony na „/" přesměrovává už <head> (gen-jazyky.mjs);
   angličtinu ne, protože Googlebot má prohlížeč anglický a „/" musí vidět česky.
   Ukáže se až po prvním posunu, dotyku nebo klávese — robot, který JS spouští, ji do stránky
   nevykreslí. Zavření platí do konce návštěvy. */
function langSuggest() {
  let stored = null;
  try { stored = localStorage.getItem('vrLang'); } catch (e) {}
  try { if (sessionStorage.getItem('vrLangBar')) return; } catch (e) {}
  const navs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
    .map((x) => String(x).slice(0, 2).toLowerCase()).filter(Boolean);
  // dřív zvolený jazyk (přepínačem) má přednost před jazykem prohlížeče
  let want = isLang(stored) ? stored : (navs.find(isLang) || null);
  if (!want && state.lang === 'cs' && navs.length && navs[0] !== 'sk') want = 'en';
  if (!want || want === state.lang) return;
  const link = $('a.vr-lang[data-lang="' + want + '"]');
  const L = T[want].langbar;
  if (!link || !L) return;
  const show = () => {
    if ($('.vr-langbar')) return;
    const go = el('a', { href: link.getAttribute('href'), hreflang: want, text: L.go });
    // stejná cesta jako přepínač: uloží volbu a přenese sezónu i kotvu
    go.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; e.preventDefault(); link.click(); });
    const bar = el('div', { class: 'vr-langbar', lang: want, role: 'region', 'aria-label': L.text }, [
      el('span', { text: L.text }), go,
      el('button', { type: 'button', 'aria-label': (T[want].aria && T[want].aria.close) || '×', text: '×', onclick: () => {
        bar.remove();
        try { sessionStorage.setItem('vrLangBar', '1'); } catch (e) {}
      } }),
    ]);
    $('.vr-root').appendChild(bar);
  };
  const evs = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
  const once = () => { evs.forEach((ev) => window.removeEventListener(ev, once)); show(); };
  evs.forEach((ev) => window.addEventListener(ev, once, { passive: true }));
}
function eagerLoadSeason(season) {
  // Hero + section photos for a season may be lazy; force them to load so the
  // crossfade has real pixels to show.
  const cls = season === 'zima' ? 'winter' : 'summer';
  $all('.vrim-dayphoto.' + cls + ', .vr-seasonimg.' + cls).forEach((img) => {
    if (img.getAttribute('loading') === 'lazy') img.setAttribute('loading', 'eager');
  });
}
function setSeason(season) {
  if ((season !== 'leto' && season !== 'zima') || state.season === season) return;
  clearTourReturn();    // změna sezóny = jiná sada scén → návratový chip pozbývá smysl
  state.season = season;
  persistSeason();
  eagerLoadSeason(season);
  document.querySelector('.vr-root').setAttribute('data-season', season);
  applyThemeColor();
  applySeasonButtons();
  applySeasonBranches();  // přepne, která sezónní větev textů je vidět (obě jsou v HTML)
  // 360° prohlídka má vlastní sadu scén pro každou sezónu — přepni ji celou
  // (náhledy, popisky, čítač) a nahraj první scénu; stará textura se uvolní
  // uvnitř loadPano() přes tex.dispose().
  state.scene = 0;
  state.panoGroup = 'all';   // filtr skupin patří k sadě scén, se sezónou se resetuje
  renderPanoGroups(); renderThumbs(); renderScene();
  if (loadPano) loadPano(0);
  // Galerie je od 7/2026 sezónně neutrální (jeden list bez filtrů), takže se
  // při přepnutí nepřekresluje. Zavírá se jen otevřený lightbox — jinak by
  // zůstal viset nad jinak nasvícenou stránkou.
  if (state.lb >= 0) lbSet(-1);
  // Video: zbourat přehrávač sezóny, která právě zmizela, ať nehraje potmě.
  vidResetHidden();
  // Sezónní jsou i počty cílů v katalogu (zimní a letní se liší) a blok
  // „Než dorazíte" (v zimě nahoru skibus a parkování, vlak+autobus na jeden řádek).
  applySeasonTripCounts();
  renderArrive();
  renderTrustBand();  // v zimě se z pojezdu vynechávají citace, které stojí na bazénu
  applyLangLinks(); // keep ?season on subpage links (průvodce / podmínky) in sync
  syncUrl();
}

/* ============================ Lightbox ============================ */
/* list = pole { src, pano?, tag? } (galerie i interiérový karusel sdílí jeden
   lightbox). pano != null → zobraz tlačítko „Prohlédnout ve 360°".
   tag = anglický štítek místnosti přímo na fotce (jen interiérové fotky). */
function lbOpen(list, i) { state.lbList = list || []; lbSet(i); }
function lbSet(i) {
  const lb = $('#vr-lb');
  const list = state.lbList || [];
  const b360 = $('#vr-lb-360');
  const bplan = $('#vr-lb-plan');
  const tag = $('#vr-lb-tag');
  if (i < 0 || !list.length) {
    state.lb = -1; lb.style.display = 'none'; lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    if (b360) { b360.style.display = 'none'; b360.onclick = null; }
    if (bplan) { bplan.style.display = 'none'; bplan.onclick = null; }
    if (tag) { tag.textContent = ''; tag.style.display = 'none'; }
    return;
  }
  state.lb = i;
  const it = list[i] || {};
  const im = $('#vr-lb-img');
  im.src = vrUrl(it.src || '');
  im.alt = (it.name ? it.name + ' — ' : '') + 'Villa Rudolf';
  if (tag) { tag.textContent = it.tag || ''; tag.style.display = it.tag ? 'block' : 'none'; }
  $('#vr-lb-count').textContent = (i + 1) + ' / ' + list.length;
  if (b360) {
    const p = it.pano != null ? panoIdx(it.pano) : -1;
    if (p >= 0) {
      /* Majitel: „u těch fotek ložnice, když by bylo to 360, tak by je to
         přehodilo do té naší sekce ‚Projděte si dům i pozemek'." Přesně to
         openTourScene() dělá — a tlačítko to teď říká i navenek: ikona
         panoramatu + text, který jmenuje CÍL („…v 360° prohlídce domu"),
         + šipka dolů, protože skok vede po stránce níž. */
      b360.style.display = 'inline-flex';
      b360.innerHTML = '';
      b360.appendChild(el('span', { class: 'vr-lb-360-ic', 'aria-hidden': 'true', html: spinIcon() }));
      b360.appendChild(el('span', { text: (tt().interior && tt().interior.open360) || 'View in 360°' }));
      b360.appendChild(el('span', { class: 'vr-lb-360-ar', 'aria-hidden': 'true', text: '↓' }));
      b360.onclick = (e) => {
        e.stopPropagation();
        // Zapamatuj si, ze které fotky pokoje host odešel — chip ho vrátí přesně sem.
        const origin = { kind: 'photos', lbList: (list || []).slice(), lbIdx: i, label: (it.name || it.tag || '') };
        lbSet(-1);
        openTourScene(p, origin);
      };
    } else { b360.style.display = 'none'; b360.onclick = null; }
  }
  if (bplan) {
    /* Reverzní odkaz „Zobrazit na plánu" — jen u fotek, které mají místo
       v Plánu domu (interiér / apartmá / suterén). Zavře lightbox, skočí na
       patro a hotspot místnosti zapulzuje. */
    if (it.plan && planLocate(it.plan)) {
      const target = it.plan;
      bplan.style.display = 'inline-flex';
      bplan.innerHTML = '';
      bplan.appendChild(el('span', { class: 'vr-lb-plan-ic', 'aria-hidden': 'true', html: pinIcon() }));
      bplan.appendChild(el('span', { text: (tt().interior && tt().interior.showOnPlan) || 'Show on the floor plan' }));
      bplan.onclick = (e) => { e.stopPropagation(); planShowFrom(target); };
    } else { bplan.style.display = 'none'; bplan.onclick = null; }
  }
  lb.style.display = 'flex'; lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
}
function lbNav(dir) { const n = (state.lbList || []).length; if (!n) return; lbSet((state.lb + dir + n) % n); }

/* ============================ 360 panorama (three.js, lazy) ============================ */
let panoInited = false, loadPano = null, panoLastInteract = 0, threeInjected = false, threeFailed = false;
/* Když host skočí do prohlídky přes „Prohlédnout ve 360°" z lightboxu, chce
   vidět konkrétní pokoj — nájezd „malé planety" se v tom případě přeskočí. */
let panoSkipIntro = false;
function ensureThree(cb) {
  if (typeof THREE !== 'undefined') { cb(); return; }
  if (!threeInjected) {
    threeInjected = true;
    const s = document.createElement('script');
    s.src = vrUrl('vendor/three.min.js'); s.async = true;
    s.onload = cb;
    /* Když se knihovna nestáhne (offline, blokovaný skript), prohlídku
       schováme rovnou — jinak by zůstal prázdný rám a initPano by čekal
       na THREE donekonečna. */
    s.onerror = () => { threeFailed = true; hide360(); };
    document.head.appendChild(s);
  } else if (!threeFailed) { setTimeout(() => ensureThree(cb), 80); }
}
/* Když se 360° prohlídku nepodaří inicializovat (WebGL nedostupný / chyba
   kontextu), skryjeme jen prvky prohlídky, aby nezůstal prázdný rám s nadpisem.
   Videa pod prohlídkou zůstávají viditelná. */
function hide360() {
  ['.vr-exphead', '#vrpStage', '.vrp-striprail', '.vr-expdetail'].forEach((sel) => {
    const n = $(sel); if (n) n.style.display = 'none';
  });
}
function initPano() {
  if (panoInited || threeFailed) return;
  if (typeof THREE === 'undefined') { setTimeout(initPano, 80); return; }
  const mount = $('#vrpCanvas'), stage = $('#vrpStage');
  if (!mount || !stage) return;
  panoInited = true;

  try {
  const scene = new THREE.Scene();
  /* Svislý FOV se DOPOČÍTÁVÁ z poměru stran, aby vodorovný záběr zůstal
     velkorysý (~112°, jak byl doteď) a svisle se ukázalo co nejvíc — majitel
     chce „vidět víc stropu a podlahy", ne jiný soubor. Zdroj panoramat proto
     zůstává 2:1 equirect; roztažení na čtverec by obraz jen zdeformovalo.
     Mantinely 72–94° drží rektilineární projekci mimo rybí oko na krajích. */
  const HFOV = 112, FOV_MIN = 72, FOV_MAX = 94;
  const D = Math.PI / 180;
  const fovFor = (aspect) => {
    if (!aspect || !isFinite(aspect)) return FOV_MIN;
    const v = 2 * Math.atan(Math.tan(HFOV * D / 2) / aspect) / D;
    return Math.max(FOV_MIN, Math.min(FOV_MAX, v));
  };
  const camera = new THREE.PerspectiveCamera(fovFor(mount.clientWidth / mount.clientHeight), mount.clientWidth / mount.clientHeight, 0.1, 1100);
  camera.rotation.order = 'YXZ';
  const renderer = new THREE.WebGLRenderer({ antialias: true, canvas: mount, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(mount.clientWidth, mount.clientHeight, false);
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(500, 64, 40); geo.scale(-1, 1, 1);
  const mat = new THREE.MeshBasicMaterial({ color: 0x10140f });
  scene.add(new THREE.Mesh(geo, mat));

  let yaw = 0, userYaw = 0, pitch = 0, idle = 0, dragging = false, swayBase = 0;

  /* ---- „Little planet" nájezd při prvním zobrazení prohlídky ----
     Majitel: „docela dobře vypadá ten nájezd shora do toho prvního, jako že tě
     to do toho vtáhne." Kamera startuje s velmi širokým svislým FOV a míří
     kolmo dolů (efekt malé planety) a během ~1,8 s se srovná k horizontu na
     provozní FOV. Pozn.: krpano používá skutečnou stereografickou projekci,
     tohle je aproximace přes vysoké FOV rektilineární kamery — na 2 s intro
     stačí, pravá „malá planeta" by chtěla vlastní shader.
     Hraje se JEN JEDNOU, při prvním skutečném zobrazení sekce (ne při přepínání
     scén ani při skoku z lightboxu — tam by to otravovalo). prefers-reduced-
     motion ho vypíná úplně. */
  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const INTRO_MS = 1800, INTRO_FOV = 160, INTRO_PITCH = -1.45;   // rad ≈ -83° (skoro kolmo dolů)
  let introDone = REDUCED, introArmed = false, texReady = false, introT0 = 0;
  const introRunning = () => !introDone && !panoSkipIntro && introArmed && texReady;
  const endIntro = () => {
    if (introDone) return;
    introDone = true; introT0 = 0;
    camera.fov = fovFor(camera.aspect); camera.updateProjectionMatrix();
    pitch = 0;   // camera.rotation.x dojede plynule ve smyčce (žádný skok)
  };
  /* Sáhne-li host na scénu během nájezdu, nájezd se nezasekne ani neskočí —
     jen se doběhne zkráceně (~260 ms) a ovládání převezme host. */
  const cancelIntro = () => {
    if (introDone) return;
    if (!introT0) { endIntro(); return; }
    const now = performance.now();
    const rem = INTRO_MS - (now - introT0);
    if (rem > 260) introT0 = now - (INTRO_MS - 260);
  };
  /* Sekce se inicializuje s předstihem (rootMargin), takže animaci odpálíme až
     když je scéna opravdu v obraze — jinak by proběhla mimo výřez. */
  if (!introDone && 'IntersectionObserver' in window) {
    try {
      const io2 = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) { introArmed = true; io2.disconnect(); } });
      }, { threshold: 0.35 });
      io2.observe(stage);
    } catch (e) { introArmed = true; }
  } else { introArmed = true; }

  const loader = new THREE.TextureLoader();
  loadPano = (i) => {
    const files = panoFiles();
    const f = files[i] || files[0];
    const spin = $('#vrpSpin');
    if (spin) spin.style.opacity = '1';
    mount.style.opacity = '0.2';
    // Start each scene facing its curated view. Sphere is inside-out (scale
    // -1,1,1) so camera default (yaw 0) faces texture u=0.75; a target centre at
    // fraction f maps to yaw = PI*(1.5 - 2f). Snap yaw so the first frame is centred.
    const yf = PANO_YAWF[f] != null ? PANO_YAWF[f] : 0.5;
    const iy = Math.PI * (1.5 - 2 * yf);
    userYaw = iy; swayBase = iy; yaw = iy; pitch = 0; idle = 0;
    loader.load(vrUrl('media/pano/' + f + '.jpg'), (tex) => {
      if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
      /* Vyšší svislý záběr ukazuje víc stropu a podlahy, kde je equirect u pólů
         silně stlačený → bez mipmap by to jiskřilo. Textury jsou 4096×2048
         (mocnina dvou), takže mipmapy i anizotropní filtrace fungují i na
         WebGL1. Horizont zůstává ostrý — mipmapa se vybírá až při zmenšení. */
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      try { tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1); } catch (x) {}
      const old = mat.map; mat.map = tex; mat.color.set(0xffffff); mat.needsUpdate = true; if (old) old.dispose();
      if (spin) spin.style.opacity = '0'; mount.style.opacity = '1';
      texReady = true;      // nájezd „malé planety" má na čem proběhnout
    }, undefined, () => { if (spin) spin.style.opacity = '0'; mount.style.opacity = '1'; });
  };
  loadPano(state.scene || 0);

  let dx = 0, dy = 0, bY = 0, bP = 0;
  const press = (e) => { cancelIntro(); dragging = true; idle = 0; panoLastInteract = Date.now(); const p = e.touches ? e.touches[0] : e; dx = p.clientX; dy = p.clientY; bY = userYaw; bP = pitch; const d = $('#vrpDrag'); if (d) d.style.opacity = '0'; };
  const moveE = (e) => { if (!dragging) return; const p = e.touches ? e.touches[0] : e; userYaw = bY + (p.clientX - dx) * 0.005; pitch = Math.max(-0.55, Math.min(0.55, bP + (p.clientY - dy) * 0.004)); };
  const release = () => { dragging = false; idle = 0; swayBase = userYaw; };
  mount.addEventListener('mousedown', press);
  window.addEventListener('mousemove', moveE);
  window.addEventListener('mouseup', release);
  mount.addEventListener('touchstart', press, { passive: true });
  window.addEventListener('touchmove', moveE, { passive: true });
  window.addEventListener('touchend', release);
  /* Scéna je full-bleed přes celou šířku viewportu, takže se její rozměr mění
     nejen při resize okna (scrollbar, otočení mobilu, skrytí URL lišty…).
     ResizeObserver drží drawing buffer i aspect přesně na rozměru stage —
     bez toho by byl canvas rozmazaný nebo deformovaný. */
  const onR = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    camera.aspect = w / h;
    if (!introRunning()) camera.fov = fovFor(camera.aspect);   // během nájezdu FOV řídí animace
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  onR(); // srovnej hned po initu (stage už má finální full-bleed šířku)
  window.addEventListener('resize', onR, { passive: true });
  window.addEventListener('orientationchange', onR, { passive: true });
  if ('ResizeObserver' in window) { try { new ResizeObserver(onR).observe(stage); } catch (e) {} }

  // auto-cycle scenes if idle
  setInterval(() => {
    if (dragging) return;
    if (Date.now() - panoLastInteract < 12000) return;
    const vis = visibleScenes();                       // střídají se jen scény vybrané skupiny
    const at = vis.indexOf(state.scene || 0);
    const n = vis[(at < 0 ? 0 : at + 1) % vis.length];
    state.scene = n; renderScene(); loadPano(n);
  }, 9500);

  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const loop = () => {
    requestAnimationFrame(loop);
    try {
      if (introRunning()) {
        if (!introT0) introT0 = performance.now();
        const k = Math.min(1, (performance.now() - introT0) / INTRO_MS);
        const e = easeInOut(k);
        const fovEnd = fovFor(camera.aspect);
        camera.fov = INTRO_FOV + (fovEnd - INTRO_FOV) * e;
        camera.updateProjectionMatrix();
        yaw = userYaw;                       // vodorovně už na cílovém pohledu
        camera.rotation.y = yaw;
        camera.rotation.x = INTRO_PITCH * (1 - e);
        renderer.render(scene, camera);
        if (k >= 1) endIntro();              // dál pokračuje běžné ovládání, bez skoku
        return;
      }
      if (!dragging) { idle++; if (idle > 150) { const tt2 = performance.now() / 1000; const target = swayBase + Math.sin(tt2 * 0.12) * 0.3; userYaw += (target - userYaw) * 0.008; } }
      yaw += (userYaw - yaw) * 0.08;
      camera.rotation.y = yaw;
      camera.rotation.x += (pitch - camera.rotation.x) * 0.1;
      renderer.render(scene, camera);
    } catch (e) {}
  };
  loop();
  } catch (err) { hide360(); }
}

/* ============================ Hero scroll parallax + nav state (rAF) ============================ */
/* Mouse-position parallax odstraněn (dle UX kritiky). Scroll indikátor odstraněn
   na přání majitele. Zůstává jen jemný scroll parallax hero fotky; nav se
   přepíná při odscrollování. */
function startRaf() {
  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const $id = (id) => document.getElementById(id);
  const render = () => {
    requestAnimationFrame(render);
    try {
      const vh = window.innerHeight || 1;
      const heroPhoto = $id('vrhPhoto');
      const hp = clamp(window.scrollY / vh);
      if (heroPhoto) heroPhoto.style.transform = 'scale(1.08) translateY(' + (hp * 46).toFixed(1) + 'px)';
      const s = window.scrollY > 8;
      if (s !== state.scrolled) { state.scrolled = s; $('.vr-nav').setAttribute('data-scrolled', s ? 'true' : 'false'); }
      // sticky mobilní CTA se objeví, jakmile host odscrolluje za hero
      const sticky = $id('vr-stickycta');
      if (sticky) { const on = window.scrollY > vh * 0.85 ? 'true' : 'false'; if (sticky.getAttribute('data-show') !== on) sticky.setAttribute('data-show', on); }
    } catch (e) {}
  };
  render();
}

/* ============================ Scrollspy (active nav underline) ============================ */
function startScrollSpy() {
  const links = $all('.vr-navlinks a[href^="#"], .vr-mob a[href^="#"]');
  if (!links.length) return;
  const ids = [];
  links.forEach((a) => {
    const id = a.getAttribute('href').slice(1);
    if (id && document.getElementById(id) && ids.indexOf(id) === -1) ids.push(id);
  });
  if (!ids.length) return;
  // Sekce v pořadí dokumentu, aby při překryvu vyhrála ta nejvýše.
  // Řadíme přes compareDocumentPosition, ne přes getBoundingClientRect().top:
  // rect se čte jednou při startu, takže skryté sekce (mimo sezónu) hlásí top 0
  // a propadnou na začátek, a jakýkoli dopočítaný layout (obrázky, fonty) po
  // startu pořadí rozhodí. Pořadí v dokumentu je stabilní.
  const sections = ids.map((id) => document.getElementById(id))
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);

  let current = null;
  function setActive(id) {
    if (id === current) return;
    current = id;
    links.forEach((a) => a.setAttribute('data-active', a.getAttribute('href') === '#' + id ? 'true' : 'false'));
  }

  if ('IntersectionObserver' in window && window.innerHeight) {
    const visible = {};
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) visible[en.target.id] = true;
        else delete visible[en.target.id];
      });
      // pick the topmost (document-order) section currently crossing the centre band
      for (let i = 0; i < sections.length; i++) {
        if (visible[sections[i].id]) { setActive(sections[i].id); break; }
      }
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    sections.forEach((sec) => io.observe(sec));
  } else {
    const onScroll = () => {
      const y = window.scrollY + (window.innerHeight || 0) * 0.5;
      let best = null;
      sections.forEach((sec) => { if (sec.offsetTop <= y) best = sec.id; });
      if (best) setActive(best);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}

/* ============================ Reveal on scroll ============================ */
function startReveal() {
  // Fail-safe: obsah je viditelný by default. Animaci zapneme (html.io-ok) až poté,
  // co si sondou ověříme, že IntersectionObserver v tomhle prostředí opravdu střílí
  // (v embedech s nulovým layout viewportem nevystřelí nikdy — pak nic neschováváme).
  if (!('IntersectionObserver' in window) || !innerHeight) return;
  const items = $all('.vr-reveal');
  const probe = new IntersectionObserver(() => {
    probe.disconnect();
    document.documentElement.classList.add('io-ok');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('vr-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((n) => io.observe(n));
    // kdyby po zapnutí animace přesto nic nepřišlo, do 2 s odhal aspoň to, co je ve viewportu
    setTimeout(() => items.forEach((n) => { if (n.getBoundingClientRect().top < innerHeight) n.classList.add('vr-in'); }), 2000);
  });
  probe.observe(document.body);
}

/* ============================ Mobile menu ============================ */
function toggleMob(open) {
  state.mob = open == null ? !state.mob : open;
  $('#vr-mob').setAttribute('data-open', state.mob ? 'true' : 'false');
  $('#vr-burger').setAttribute('aria-expanded', state.mob ? 'true' : 'false');
  document.body.style.overflow = state.mob ? 'hidden' : '';
}

/* ============================ Wire up ============================ */
function init() {
  document.documentElement.classList.add('js');
  vrZdroj(); // zdroj návštěvy si poznamenat hned na vstupní stránce
  // Jazyk = stránka (<html lang>), sezóna: ?season → datum → uložená volba.
  // vrLang se ukládá jen kliknutím na přepínač, ne při každém načtení — jinak by
  // náhodná návštěva /de/ (třeba z odkazu v ChatGPT) přesměrovávala „/" napořád.
  const qsInit = new URLSearchParams(location.search);
  state.lang = resolveLang();
  state.season = resolveSeason(qsInit);
  persistSeason();

  // přepínač jazyka — odkazy na /de/, /pl/, /en/, / — a nabídka jazyka podle prohlížeče
  wireLangLinks();
  langSuggest();
  // Přepínač sezóny — odkazy (nav, mobilní menu). Kliknutí přepne bez reloadu;
  // Ctrl/Cmd/prostřední tlačítko necháme projít, ať jde otevřít v novém panelu.
  $all('.vr-segbtn').forEach((b) => b.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    e.preventDefault();
    setSeason(b.getAttribute('data-season'));
  }));

  // gallery lightbox (grid thumbs get their own click handlers in renderGallery)
  $('#vr-lb').addEventListener('click', () => lbSet(-1));
  $('#vr-lb-img').addEventListener('click', (e) => e.stopPropagation());
  $('#vr-lb-prev').addEventListener('click', (e) => { e.stopPropagation(); lbNav(-1); });
  $('#vr-lb-next').addEventListener('click', (e) => { e.stopPropagation(); lbNav(1); });
  $('#vr-lb-close').addEventListener('click', (e) => { e.stopPropagation(); lbSet(-1); });
  window.addEventListener('keydown', (e) => {
    if (state.lb < 0) return;
    if (e.key === 'Escape') lbSet(-1);
    else if (e.key === 'ArrowLeft') lbNav(-1);
    else if (e.key === 'ArrowRight') lbNav(1);
  });
  // Návratový chip 360° prohlídky — „Zpět na fotky (pokoj)" / „Zpět na plán domu"
  // + křížek (zavřít bez návratu). stopPropagation, ať klik nespadne do scény.
  const rBack = $('#vrpReturnBack'), rClose = $('#vrpReturnClose');
  if (rBack) rBack.addEventListener('click', (e) => { e.stopPropagation(); doTourReturn(); });
  if (rClose) rClose.addEventListener('click', (e) => { e.stopPropagation(); clearTourReturn(); });

  // booking — real <form>: submit (klik na tlačítko i Enter v poli) → JS preventDefault
  const bookForm = $('#vr-book-formEl');
  if (bookForm) bookForm.addEventListener('submit', (e) => { e.preventDefault(); submitBooking(); });
  else $('#vr-pay').addEventListener('click', submitBooking);
  // kalendář — posun 2měsíčního okna (‹ ›)
  const calPrev = $('#vr-cal-prev'), calNext = $('#vr-cal-next');
  if (calPrev) calPrev.addEventListener('click', () => shiftCal(-1));
  if (calNext) calNext.addEventListener('click', () => shiftCal(1));
  // „Odeslat další žádost" — reset úspěšné žádosti zpět na formulář
  const again = $('#vr-book-again');
  if (again) again.addEventListener('click', resetBookForm);
  // počty hostů — rozpis se přepočítá živě; na blur se hodnoty srovnají do mezí
  ['#vr-adults', '#vr-children', '#vr-pets'].forEach((sel) => {
    const inp = $(sel); if (!inp) return;
    inp.addEventListener('input', renderBookingPanel);
    inp.addEventListener('change', () => { clampGuests(); renderBookingPanel(); });
  });
  // mobile menu
  $('#vr-burger').addEventListener('click', () => toggleMob());
  $all('#vr-mob a').forEach((a) => a.addEventListener('click', () => toggleMob(false)));
  // click-to-play videa (inline youtube-nocookie iframe až po kliknutí)
  wireVideos();

  // initial render
  document.querySelector('.vr-root').setAttribute('data-season', state.season);
  applyThemeColor();
  applyLangButtons(); applySeasonButtons(); applySeasonBranches(); setTexts();
  renderRatings(); renderBedrooms(); renderPlan(); renderPanoGroups(); renderThumbs(); renderScene();
  setupPanoGroupKeys(); setupThumbStrip(); applyStripAria();
  renderTrips(); renderGallery();
  renderPriceBlock(); renderCalendar(); renderBookingPanel();
  renderDirectBook(); renderTrustBand(); renderFooterContact();
  applyMeta(); applyLangLinks(); syncUrl();
  loadAvailability();
  loadTripCounts();  // živé počty výletů z trips.json (fallback = VR_TRIP_COUNTS)

  startReveal(); startRaf(); startScrollSpy();

  // Background-preload the OFF-season hero image once the page is idle, so the
  // first Léto/Zima toggle crossfades instantly. (Only the current season is
  // eager on first paint.)
  const preloadOff = () => eagerLoadSeason(state.season === 'zima' ? 'leto' : 'zima');
  if ('requestIdleCallback' in window) requestIdleCallback(preloadOff, { timeout: 3000 });
  else setTimeout(preloadOff, 2000);

  // lazy-init pano on first intersection of the 360 section
  const interier = $('#interier');
  if (interier && 'IntersectionObserver' in window) {
    const pio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { ensureThree(initPano); pio.disconnect(); } });
    }, { rootMargin: '200px' });
    pio.observe(interier);
  } else { ensureThree(initPano); }

  // QA hook — čtení ceníku a výpočtu ceny pro testy (čisté funkce, bez vedlejších efektů).
  try {
    window.__vrTest = {
      pricing: VR_PRICING,
      quote: computeQuote,
      setRange: (a, b) => { state.selStart = a; state.selEnd = b || 0; renderCalendar(); renderBookingPanel(); },
    };
  } catch (e) {}
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
