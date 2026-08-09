/* Golevo — famous players for "Playerle" (guess the mystery player). */
(function () {
  var PL = [
    { id: 1,  name: 'Erling Haaland',     club: 'mci', cc: 'no', pos: 'FWD', num: 9 },
    { id: 2,  name: 'Kevin De Bruyne',    club: 'mci', cc: 'be', pos: 'MID', num: 17 },
    { id: 3,  name: 'Kylian Mbappé',      club: 'rma', cc: 'fr', pos: 'FWD', num: 9 },
    { id: 4,  name: 'Jude Bellingham',    club: 'rma', cc: 'gb', pos: 'MID', num: 5 },
    { id: 5,  name: 'Vinícius Júnior',    club: 'rma', cc: 'br', pos: 'FWD', num: 7 },
    { id: 6,  name: 'Rodri',              club: 'mci', cc: 'es', pos: 'MID', num: 16 },
    { id: 7,  name: 'Lionel Messi',       club: null, cc: 'ar', pos: 'FWD', num: 10 },
    { id: 8,  name: 'Cristiano Ronaldo',  club: 'nah', cc: 'pt', pos: 'FWD', num: 7 },
    { id: 9,  name: 'Neymar',             club: null, cc: 'br', pos: 'FWD', num: 10 },
    { id: 10, name: 'Lamine Yamal',       club: 'bar', cc: 'es', pos: 'FWD', num: 19 },
    { id: 11, name: 'Robert Lewandowski', club: 'bar', cc: 'pl', pos: 'FWD', num: 9 },
    { id: 12, name: 'Mohamed Salah',      club: 'liv', cc: 'eg', pos: 'FWD', num: 11 },
    { id: 13, name: 'Virgil van Dijk',    club: 'liv', cc: 'nl', pos: 'DEF', num: 4 },
    { id: 14, name: 'Bukayo Saka',        club: 'ars', cc: 'gb', pos: 'FWD', num: 7 },
    { id: 15, name: 'Declan Rice',        club: 'ars', cc: 'gb', pos: 'MID', num: 41 },
    { id: 16, name: 'Cole Palmer',        club: 'che', cc: 'gb', pos: 'MID', num: 20 },
    { id: 17, name: 'Alexander Isak',     club: 'new', cc: 'se', pos: 'FWD', num: 14 },
    { id: 18, name: 'Harry Kane',         club: 'bay', cc: 'gb', pos: 'FWD', num: 9 },
    { id: 19, name: 'Jamal Musiala',      club: 'bay', cc: 'de', pos: 'MID', num: 42 },
    { id: 20, name: 'Lautaro Martínez',   club: 'int', cc: 'ar', pos: 'FWD', num: 10 },
    { id: 21, name: 'Federico Valverde',  club: 'rma', cc: 'uy', pos: 'MID', num: 8 },
    { id: 22, name: 'Antoine Griezmann',  club: 'atm', cc: 'fr', pos: 'FWD', num: 7 },
    { id: 23, name: 'Ousmane Dembélé',    club: 'psg', cc: 'fr', pos: 'FWD', num: 10 },
    { id: 24, name: 'Achraf Hakimi',      club: 'psg', cc: 'ma', pos: 'DEF', num: 2 },
    { id: 25, name: 'Joshua Kimmich',     club: 'bay', cc: 'de', pos: 'MID', num: 6 },
    { id: 26, name: 'Karim Benzema',      club: 'haj', cc: 'fr', pos: 'FWD', num: 9 },
    { id: 27, name: 'Sadio Mané',         club: 'nah', cc: 'sn', pos: 'FWD', num: 10 },
    { id: 28, name: 'Victor Osimhen',     club: null, cc: 'ng', pos: 'FWD', num: 45 },
    { id: 29, name: 'Florian Wirtz',      club: 'lev', cc: 'de', pos: 'MID', num: 10 },
    { id: 30, name: 'Milan Škriniar',     club: 'psg', cc: 'sk', pos: 'DEF', num: 37 },
    { id: 31, name: 'Vitinha',            club: 'psg', cc: 'pt', pos: 'MID', num: 17 },
    { id: 32, name: 'Pedri',              club: 'bar', cc: 'es', pos: 'MID', num: 8 },
    { id: 33, name: 'Gavi',               club: 'bar', cc: 'es', pos: 'MID', num: 6 },
    { id: 34, name: 'Gabriel Jesus',      club: 'ars', cc: 'br', pos: 'FWD', num: 9 },
    { id: 35, name: 'Son Heung-min',      club: 'tot', cc: 'kr', pos: 'FWD', num: 7 },
    { id: 36, name: 'Marc Guéhi',         club: null, cc: 'gb', pos: 'DEF', num: 6 },
    { id: 37, name: 'Nico Williams',      club: null, cc: 'es', pos: 'FWD', num: 10 },
    { id: 38, name: 'Rafael Leão',        club: 'mil', cc: 'pt', pos: 'FWD', num: 10 },
    { id: 39, name: 'Khvicha Kvaratskhelia', club: null, cc: 'ge', pos: 'FWD', num: 7 },
    { id: 40, name: 'Marcos Llorente',    club: 'atm', cc: 'es', pos: 'MID', num: 14 }
  ];

  window.ARENA.players = {
    all: PL,
    random: function () { return PL[Math.floor(Math.random() * PL.length)]; },
    daily: function () {
      var d = new Date();
      var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
      return PL[seed % PL.length];
    },
    position: function (pos) {
      var map = { FWD: 'Forward', MID: 'Midfielder', DEF: 'Defender', GKP: 'Goalkeeper' };
      return map[pos] || pos;
    }
  };
})();
