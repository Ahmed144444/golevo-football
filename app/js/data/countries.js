/* Golevo — country data for flag games. Flag image via flagcdn.com (free CDN).
   Names localized for the core languages; falls back to English otherwise. */
(function () {
  var C = [
    { cc: 'gb',  n: { en: 'England', ar: 'إنجلترا', es: 'Inglaterra', fr: 'Angleterre', de: 'England', pt: 'Inglaterra', it: 'Inghilterra' } },
    { cc: 'es',  n: { en: 'Spain', ar: 'إسبانيا', es: 'España', fr: 'Espagne', de: 'Spanien', pt: 'Espanha', it: 'Spagna' } },
    { cc: 'ar',  n: { en: 'Argentina', ar: 'الأرجنتين', es: 'Argentina', fr: 'Argentine', de: 'Argentinien', pt: 'Argentina', it: 'Argentina' } },
    { cc: 'br',  n: { en: 'Brazil', ar: 'البرازيل', es: 'Brasil', fr: 'Brésil', de: 'Brasilien', pt: 'Brasil', it: 'Brasile' } },
    { cc: 'de',  n: { en: 'Germany', ar: 'ألمانيا', es: 'Alemania', fr: 'Allemagne', de: 'Deutschland', pt: 'Alemanha', it: 'Germania' } },
    { cc: 'fr',  n: { en: 'France', ar: 'فرنسا', es: 'Francia', fr: 'France', de: 'Frankreich', pt: 'França', it: 'Francia' } },
    { cc: 'pt',  n: { en: 'Portugal', ar: 'البرتغال', es: 'Portugal', fr: 'Portugal', de: 'Portugal', pt: 'Portugal', it: 'Portogallo' } },
    { cc: 'it',  n: { en: 'Italy', ar: 'إيطاليا', es: 'Italia', fr: 'Italie', de: 'Italien', pt: 'Itália', it: 'Italia' } },
    { cc: 'nl',  n: { en: 'Netherlands', ar: 'هولندا', es: 'Países Bajos', fr: 'Pays-Bas', de: 'Niederlande', pt: 'Países Baixos', it: 'Paesi Bassi' } },
    { cc: 'be',  n: { en: 'Belgium', ar: 'بلجيكا', es: 'Bélgica', fr: 'Belgique', de: 'Belgien', pt: 'Bélgica', it: 'Belgio' } },
    { cc: 'tr',  n: { en: 'Turkey', ar: 'تركيا', es: 'Turquía', fr: 'Turquie', de: 'Türkei', pt: 'Turquia', it: 'Turchia' } },
    { cc: 'mx',  n: { en: 'Mexico', ar: 'المكسيك', es: 'México', fr: 'Mexique', de: 'Mexiko', pt: 'México', it: 'Messico' } },
    { cc: 'us',  n: { en: 'USA', ar: 'الولايات المتحدة', es: 'EE. UU.', fr: 'États-Unis', de: 'USA', pt: 'EUA', it: 'Stati Uniti' } },
    { cc: 'ma',  n: { en: 'Morocco', ar: 'المغرب', es: 'Marruecos', fr: 'Maroc', de: 'Marokko', pt: 'Marrocos', it: 'Marocco' } },
    { cc: 'eg',  n: { en: 'Egypt', ar: 'مصر', es: 'Egipto', fr: 'Égypte', de: 'Ägypten', pt: 'Egito', it: 'Egitto' } },
    { cc: 'sa',  n: { en: 'Saudi Arabia', ar: 'السعودية', es: 'Arabia Saudí', fr: 'Arabie saoudite', de: 'Saudi-Arabien', pt: 'Arábia Saudita', it: 'Arabia Saudita' } },
    { cc: 'jp',  n: { en: 'Japan', ar: 'اليابان', es: 'Japón', fr: 'Japon', de: 'Japan', pt: 'Japão', it: 'Giappone' } },
    { cc: 'kr',  n: { en: 'South Korea', ar: 'كوريا الجنوبية', es: 'Corea del Sur', fr: 'Corée du Sud', de: 'Südkorea', pt: 'Coreia do Sul', it: 'Corea del Sud' } },
    { cc: 'ng',  n: { en: 'Nigeria', ar: 'نيجيريا', es: 'Nigeria', fr: 'Nigeria', de: 'Nigeria', pt: 'Nigéria', it: 'Nigeria' } },
    { cc: 'sn',  n: { en: 'Senegal', ar: 'السنغال', es: 'Senegal', fr: 'Sénégal', de: 'Senegal', pt: 'Senegal', it: 'Senegal' } },
    { cc: 'cm',  n: { en: 'Cameroon', ar: 'الكاميرون', es: 'Camerún', fr: 'Cameroun', de: 'Kamerun', pt: 'Camarões', it: 'Camerun' } },
    { cc: 'gh',  n: { en: 'Ghana', ar: 'غانا', es: 'Ghana', fr: 'Ghana', de: 'Ghana', pt: 'Gana', it: 'Ghana' } },
    { cc: 'dz',  n: { en: 'Algeria', ar: 'الجزائر', es: 'Argelia', fr: 'Algérie', de: 'Algerien', pt: 'Argélia', it: 'Algeria' } },
    { cc: 'tn',  n: { en: 'Tunisia', ar: 'تونس', es: 'Túnez', fr: 'Tunisie', de: 'Tunesien', pt: 'Tunísia', it: 'Tunisia' } },
    { cc: 'uy',  n: { en: 'Uruguay', ar: 'أوروغواي', es: 'Uruguay', fr: 'Uruguay', de: 'Uruguay', pt: 'Uruguai', it: 'Uruguay' } },
    { cc: 'co',  n: { en: 'Colombia', ar: 'كولومبيا', es: 'Colombia', fr: 'Colombie', de: 'Kolumbien', pt: 'Colômbia', it: 'Colombia' } },
    { cc: 'cl',  n: { en: 'Chile', ar: 'تشيلي', es: 'Chile', fr: 'Chili', de: 'Chile', pt: 'Chile', it: 'Cile' } },
    { cc: 'pe',  n: { en: 'Peru', ar: 'بيرو', es: 'Perú', fr: 'Pérou', de: 'Peru', pt: 'Peru', it: 'Perù' } },
    { cc: 'ec',  n: { en: 'Ecuador', ar: 'الإكوادور', es: 'Ecuador', fr: 'Équateur', de: 'Ecuador', pt: 'Equador', it: 'Ecuador' } },
    { cc: 'py',  n: { en: 'Paraguay', ar: 'باراغواي', es: 'Paraguay', fr: 'Paraguay', de: 'Paraguay', pt: 'Paraguai', it: 'Paraguay' } },
    { cc: 'ch',  n: { en: 'Switzerland', ar: 'سويسرا', es: 'Suiza', fr: 'Suisse', de: 'Schweiz', pt: 'Suíça', it: 'Svizzera' } },
    { cc: 'at',  n: { en: 'Austria', ar: 'النمسا', es: 'Austria', fr: 'Autriche', de: 'Österreich', pt: 'Áustria', it: 'Austria' } },
    { cc: 'hr',  n: { en: 'Croatia', ar: 'كرواتيا', es: 'Croacia', fr: 'Croatie', de: 'Kroatien', pt: 'Croácia', it: 'Croazia' } },
    { cc: 'rs',  n: { en: 'Serbia', ar: 'صربيا', es: 'Serbia', fr: 'Serbie', de: 'Serbien', pt: 'Sérvia', it: 'Serbia' } },
    { cc: 'pl',  n: { en: 'Poland', ar: 'بولندا', es: 'Polonia', fr: 'Pologne', de: 'Polen', pt: 'Polônia', it: 'Polonia' } },
    { cc: 'ua',  n: { en: 'Ukraine', ar: 'أوكرانيا', es: 'Ucrania', fr: 'Ukraine', de: 'Ukraine', pt: 'Ucrânia', it: 'Ucraina' } },
    { cc: 'ru',  n: { en: 'Russia', ar: 'روسيا', es: 'Rusia', fr: 'Russie', de: 'Russland', pt: 'Rússia', it: 'Russia' } },
    { cc: 'se',  n: { en: 'Sweden', ar: 'السويد', es: 'Suecia', fr: 'Suède', de: 'Schweden', pt: 'Suécia', it: 'Svezia' } },
    { cc: 'no',  n: { en: 'Norway', ar: 'النرويج', es: 'Noruega', fr: 'Norvège', de: 'Norwegen', pt: 'Noruega', it: 'Norvegia' } },
    { cc: 'dk',  n: { en: 'Denmark', ar: 'الدنمارك', es: 'Dinamarca', fr: 'Danemark', de: 'Dänemark', pt: 'Dinamarca', it: 'Danimarca' } },
    { cc: 'gr',  n: { en: 'Greece', ar: 'اليونان', es: 'Grecia', fr: 'Grèce', de: 'Griechenland', pt: 'Grécia', it: 'Grecia' } },
    { cc: 'cz',  n: { en: 'Czechia', ar: 'التشيك', es: 'Chequia', fr: 'Tchéquie', de: 'Tschechien', pt: 'Chéquia', it: 'Cechia' } },
    { cc: 'ro',  n: { en: 'Romania', ar: 'رومانيا', es: 'Rumanía', fr: 'Roumanie', de: 'Rumänien', pt: 'Romênia', it: 'Romania' } },
    { cc: 'hu',  n: { en: 'Hungary', ar: 'المجر', es: 'Hungría', fr: 'Hongrie', de: 'Ungarn', pt: 'Hungria', it: 'Ungheria' } },
    { cc: 'ie',  n: { en: 'Ireland', ar: 'أيرلندا', es: 'Irlanda', fr: 'Irlande', de: 'Irland', pt: 'Irlanda', it: 'Irlanda' } },
    { cc: 'is',  n: { en: 'Iceland', ar: 'آيسلندا', es: 'Islandia', fr: 'Islande', de: 'Island', pt: 'Islândia', it: 'Islanda' } },
    { cc: 'au',  n: { en: 'Australia', ar: 'أستراليا', es: 'Australia', fr: 'Australie', de: 'Australien', pt: 'Austrália', it: 'Australia' } },
    { cc: 'nz',  n: { en: 'New Zealand', ar: 'نيوزيلندا', es: 'Nueva Zelanda', fr: 'Nouvelle-Zélande', de: 'Neuseeland', pt: 'Nova Zelândia', it: 'Nuova Zelanda' } },
    { cc: 'ca',  n: { en: 'Canada', ar: 'كندا', es: 'Canadá', fr: 'Canada', de: 'Kanada', pt: 'Canadá', it: 'Canada' } }
  ];

  var map = {};
  C.forEach(function (c) { map[c.cc] = c; });

  function locale() {
    var root = document.getElementById('app-root');
    return root ? (root.getAttribute('data-locale') || 'en') : 'en';
  }

  window.ARENA.countries = {
    all: C,
    byCode: function (cc) { return map[cc] || null; },
    name: function (cc) {
      var c = map[cc];
      if (!c) return cc;
      var l = locale();
      return c.n[l] || c.n.en || cc;
    },
    flagUrl: function (cc) { return 'https://flagcdn.com/w320/' + cc.toLowerCase() + '.png'; },
    random: function (n) {
      var a = C.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
      return a.slice(0, n);
    }
  };
})();
