/* =========================================================
   KLARWIND demo catalogue — products, categories, fitment
   ========================================================= */
(function (global) {
  'use strict';

  const CATEGORIES = [
    { id: 'all', name: 'Alle Produkte', icon: 'bikefit' },
    { id: 'naked', name: 'NakedBike-Scheiben', icon: 'naked' },
    { id: 'spoiler', name: 'Aufsatzspoiler', icon: 'vario' },
    { id: 'universal', name: 'Universalscheiben', icon: 'touring' },
    { id: 'mounting', name: 'Haltersätze', icon: 'mounting' },
    { id: 'spare', name: 'Ersatzteile', icon: 'spare' }
  ];

  const PRODUCTS = {
    rnb: {
      id: 'rnb', name: 'Racing-Screen RNB', short: 'Racing-Screen', cats: ['naked'], catName: 'NakedBike-Scheiben',
      price: 89.9, img: 'assets/img/rnb.webp', bg: '#f0f3f5', fitment: true,
      lead: 'Sportliche Windschutzscheibe für Naked Bikes – passgenau für dein Modell gefertigt.',
      colors: ['Klar', 'Rauchgrau', 'Schwarz'], color: 'Rauchgrau',
      gallery: [
        { src: 'assets/img/rnb.webp', label: 'Freisteller', fit: 'contain' },
        { src: 'assets/img/rnb-catalogue.webp', label: 'Katalogfoto', fit: 'cover' },
        { src: 'assets/img/racing.webp', label: 'Im Einsatz', fit: 'cover' }
      ],
      benefitsTitle: 'Gebaut für<br>den Fahrtwind.',
      benefitsText: 'Der Racing-Screen nimmt Winddruck von Oberkörper und Helm – und bleibt optisch so reduziert wie dein Naked Bike.',
      benefits: [['airflow', 'Weniger Winddruck.', 'Spürbare Entlastung bei höherem Tempo.'], ['bikefit', 'Passgenau für dein Modell.', 'Für Marke, Modell und Baujahr konstruiert.'], ['sport', 'Aus dem Rennsport.', 'Formgebung aus über 40 Jahren Entwicklung.']],
      specs: [['Material', 'Acrylglas (PMMA)'], ['Materialstärke', '3 mm'], ['Farben', 'Klar, Rauchgrau, Schwarz'], ['Zulassung', 'Mit ABE'], ['Lieferumfang', 'Scheibe, Haltersatz, Montageanleitung'], ['Artikelnummer', 'KW-RS-0000']]
    },
    vsa: {
      id: 'vsa', name: 'Vario-Spoiler VSA-A', short: 'Vario-Spoiler', cats: ['spoiler', 'universal'], catName: 'Aufsatzspoiler',
      price: 64.9, img: 'assets/img/vario.webp', bg: '#f3f2f0', fitment: false,
      lead: 'Verstellbarer Aufsatz für fast jede vorhandene Scheibe – sieben Positionen, ohne Werkzeug.',
      colors: ['Klar', 'Rauchgrau'], color: 'Klar',
      gallery: [
        { src: 'assets/img/vario.webp', label: 'Freisteller', fit: 'contain' },
        { src: 'assets/img/vsa-detail.webp', label: 'Detail', fit: 'cover' }
      ],
      benefitsTitle: 'Kleines Detail.<br>Dein Windschutz.',
      benefitsText: 'Rüste deine vorhandene Motorradscheibe mit einem Vario-Spoiler-Aufsatz nach – und verschiebe den Luftstrom über deinen Helm.',
      benefits: [['adjust', 'Sieben Einstellungen.', 'Ganz ohne Werkzeug verstellbar.'], ['mounting', 'Zwei Montagearten.', 'Klemmen oder Schrauben.'], ['airflow', 'Ruhigere Fahrt.', 'Weniger Turbulenzen am Helm.']],
      specs: [['Material', 'Acrylglas (PMMA)'], ['Breite', '300 mm'], ['Farben', 'Klar, Rauchgrau'], ['Zulassung', 'Mit ABE'], ['Lieferumfang', 'Spoiler, Klemmen, Schrauben, Anleitung'], ['Artikelnummer', 'KW-VS-300']]
    },
    kit: {
      id: 'kit', name: 'Haltersatz Racing-Screen', short: 'Haltersatz', cats: ['mounting'], catName: 'Haltersätze',
      price: 34.9, icon: 'mounting', bg: '#eef1f4', fitment: true,
      lead: 'Modellspezifischer Haltersatz aus pulverbeschichtetem Aluminium inklusive Schrauben.',
      colors: ['Schwarz'], color: 'Schwarz', gallery: [],
      benefitsTitle: 'Sitzt.<br>Hält. Passt.',
      benefitsText: 'Der Haltersatz verbindet Scheibe und Motorrad – vibrationsarm und ohne Bohren.',
      benefits: [['mounting', 'Ohne Bohren.', 'Nutzt vorhandene Befestigungspunkte.'], ['bikefit', 'Modellspezifisch.', 'Passend zu Marke, Modell und Baujahr.'], ['adjust', 'Einstellbar.', 'Neigung in drei Stufen.']],
      specs: [['Material', 'Aluminium, pulverbeschichtet'], ['Farbe', 'Schwarz'], ['Lieferumfang', 'Halter, Schrauben, Gummipuffer'], ['Artikelnummer', 'KW-HS-0100']]
    },
    screws: {
      id: 'screws', name: 'Schraubensatz Edelstahl', short: 'Schraubensatz', cats: ['spare'], catName: 'Ersatzteile',
      price: 12.9, icon: 'spare', bg: '#f1f1ef', fitment: false,
      lead: 'Zehn Edelstahl-Linsenkopfschrauben mit Gummischeiben – für alle KLARWIND Scheiben.',
      colors: ['Silber', 'Schwarz'], color: 'Schwarz', gallery: [],
      benefitsTitle: 'Kleine Teile.<br>Große Wirkung.',
      benefitsText: 'Rostfrei, vibrationsfest und mit Gummischeiben, damit die Scheibe spannungsfrei sitzt.',
      benefits: [['spare', 'Edelstahl A2.', 'Rostfrei bei jedem Wetter.'], ['adjust', 'Spannungsfrei.', 'Gummischeiben schützen das Acrylglas.']],
      specs: [['Material', 'Edelstahl A2'], ['Inhalt', '10 Schrauben, 10 Gummischeiben'], ['Gewinde', 'M5 × 16'], ['Artikelnummer', 'KW-SS-M5']]
    },
    care: {
      id: 'care', name: 'Scheiben-Pflegeset', short: 'Pflegeset', cats: ['spare'], catName: 'Ersatzteile',
      price: 16.9, icon: 'airflow', bg: '#eef3f3', fitment: false,
      lead: 'Antistatischer Reiniger und Mikrofasertuch – für klare Sicht ohne Kratzer.',
      colors: ['Standard'], color: 'Standard', gallery: [],
      benefitsTitle: 'Klare Sicht.<br>Länger.',
      benefitsText: 'Speziell für Acrylglas entwickelt: reinigt schlierenfrei und lässt Insekten schlechter haften.',
      benefits: [['airflow', 'Antistatisch.', 'Staub haftet weniger.'], ['sport', 'Kratzfrei.', 'Weiches Mikrofasertuch inklusive.']],
      specs: [['Inhalt', '150 ml Reiniger, Mikrofasertuch'], ['Geeignet für', 'Acrylglas, Polycarbonat'], ['Artikelnummer', 'KW-PF-150']]
    }
  };

  const BIKES = {
    'BMW': [
      { model: 'R 1250 R', from: 2019, to: 2023, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'S 1000 R', from: 2017, to: 2024, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'R 1250 GS', from: 2019, to: 2023, fits: ['vsa'] }
    ],
    'Ducati': [
      { model: 'Monster 937', from: 2021, to: 2025, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'Monster 821', from: 2018, to: 2020, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'Streetfighter V4', from: 2020, to: 2025, fits: ['rnb', 'kit'] },
      { model: 'Scrambler 800', from: 2015, to: 2022, fits: ['rnb', 'vsa', 'kit'] }
    ],
    'Honda': [
      { model: 'CB 650 R', from: 2019, to: 2025, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'CB 1000 R', from: 2018, to: 2024, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'Africa Twin CRF1100L', from: 2020, to: 2025, fits: ['vsa'] }
    ],
    'Kawasaki': [
      { model: 'Z 900', from: 2017, to: 2025, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'Z 650', from: 2017, to: 2024, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'Versys 1000', from: 2019, to: 2024, fits: ['vsa'] }
    ],
    'KTM': [
      { model: '1290 Super Duke R', from: 2017, to: 2019, fits: ['rnb', 'vsa', 'kit'] },
      { model: '1290 Super Duke R Evo', from: 2020, to: 2024, fits: ['rnb', 'vsa', 'kit'] },
      { model: '890 Duke R', from: 2020, to: 2023, fits: ['rnb', 'vsa', 'kit'] },
      { model: '390 Duke', from: 2017, to: 2023, fits: ['rnb', 'kit'] },
      { model: '1290 Super Adventure S', from: 2021, to: 2024, fits: ['vsa'] }
    ],
    'Triumph': [
      { model: 'Street Triple 765', from: 2017, to: 2025, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'Speed Triple 1200 RS', from: 2021, to: 2025, fits: ['rnb', 'kit'] },
      { model: 'Trident 660', from: 2021, to: 2025, fits: ['rnb', 'vsa', 'kit'] }
    ],
    'Yamaha': [
      { model: 'MT-07', from: 2018, to: 2024, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'MT-09', from: 2017, to: 2025, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'Tracer 9', from: 2021, to: 2025, fits: ['vsa'] }
    ],
    'Suzuki': [
      { model: 'GSX-S 1000', from: 2021, to: 2025, fits: ['rnb', 'vsa', 'kit'] },
      { model: 'SV 650', from: 2016, to: 2025, fits: ['rnb', 'vsa', 'kit'] }
    ]
  };

  const SHIPPING = { free: 100, standard: 4.9, express: 9.9 };

  const brands = () => Object.keys(BIKES).sort((a, b) => a.localeCompare(b, 'de'));
  const years = brand => {
    const set = new Set();
    (BIKES[brand] || []).forEach(b => { for (let y = b.from; y <= b.to; y++) set.add(y); });
    return [...set].sort((a, b) => b - a);
  };
  const models = (brand, year) => (BIKES[brand] || []).filter(b => year >= b.from && year <= b.to).map(b => b.model);
  const find = (brand, year, model) => (BIKES[brand] || []).find(b => b.model === model && year >= b.from && year <= b.to) || null;
  const euro = v => v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const byCat = cat => Object.values(PRODUCTS).filter(p => cat === 'all' || p.cats.includes(cat));
  const url = (p, bike) => `product.html?p=${p.id}` + (bike && bike.brand ? `&brand=${encodeURIComponent(bike.brand)}&year=${bike.year}&model=${encodeURIComponent(bike.model)}` : '');

  /** Image or icon-art markup for a product. */
  function visual(p, cls = '') {
    if (p.img) return `<img class="${cls}" src="${p.img}" alt="${p.name}" decoding="async">`;
    return `<svg class="icon-art ${cls}" viewBox="0 0 24 24" role="img" aria-label="${p.name}"><use href="#i-${p.icon}"/></svg>`;
  }

  global.Catalog = { CATEGORIES, PRODUCTS, BIKES, SHIPPING, brands, years, models, find, euro, byCat, url, visual };
})(window);
