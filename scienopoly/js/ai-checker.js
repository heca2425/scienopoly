// SCIENOPOLY — Pemeriksa Jawaban Isian AI (Ramah Anak Kelas 4 SD)

window.SCIENOPOLY_AI = (function () {
  function normalize(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[0-9]+\s*[\.\)\-]/g, ' ')
      .replace(/[^\p{L}\p{N}\s,;/&\n]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitItems(rawText) {
    return (rawText || '')
      .toLowerCase()
      .replace(/\b(dan|serta|atau|lalu|kemudian)\b/g, ',')
      .replace(/[0-9]+\s*[\.\)\-]/g, ',')
      .split(/[,;\n/&]+/)
      .map((s) => s.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim())
      .filter((s) => s.length >= 2);
  }

  function uniqueMatchesInText(normText, keywords) {
    const found = new Set();
    for (const kw of keywords) {
      if (normText.includes(kw)) {
        found.add(kw);
      }
    }
    return Array.from(found);
  }

  function countValidSegments(rawText, validKeywords, invalidKeywords = []) {
    const segments = splitItems(rawText);
    const matchedSegments = [];
    const seen = new Set();

    for (const seg of segments) {
      if (invalidKeywords.some((bad) => seg.includes(bad))) {
        continue;
      }
      const hit = validKeywords.find((kw) => seg.includes(kw));
      if (hit && !seen.has(seg)) {
        seen.add(seg);
        matchedSegments.push(seg);
      }
    }

    // Fallback: if kid didn't use commas/separators, count distinct keyword groups in whole sentence
    if (matchedSegments.length <= 1) {
      const norm = normalize(rawText);
      const distinctKw = uniqueMatchesInText(norm, validKeywords);
      if (distinctKw.length > matchedSegments.length) {
        return distinctKw;
      }
    }

    return matchedSegments;
  }

  const MAGNET_ITEMS = [
    'paku', 'peniti', 'jarum', 'klip', 'penjepit', 'gunting', 'kunci',
    'sendok', 'garpu', 'pisau', 'obeng', 'palu', 'tang', 'baut', 'mur',
    'kawat', 'kaleng', 'besi', 'baja', 'nikel', 'kobalt', 'rantai',
    'gembok', 'engsel', 'seng', 'koin', 'uang logam', 'logam', 'panci',
    'wajan', 'spatula', 'sekrup', 'cangkul', 'kapak', 'kompas', 'stapler',
    'isi staples', 'penggaris besi', 'tutup botol', 'benda besi'
  ];

  const NON_MAGNET_ITEMS = [
    'kayu', 'plastik', 'kertas', 'karet', 'penghapus', 'kain', 'kaca',
    'batu', 'daun', 'air', 'kapas', 'busa', 'styrofoam', 'sterofoam', 'baju'
  ];

  const HOME_MAGNET_ITEMS = [
    'kulkas', 'pintu kulkas', 'tempelan kulkas', 'hiasan kulkas',
    'speaker', 'salon', 'pengeras suara', 'tv', 'televisi', 'radio',
    'kompas', 'kipas', 'blender', 'mixer', 'mesin cuci', 'bel',
    'tempat pensil', 'kotak pensil', 'tas', 'dompet', 'lemari',
    'hp', 'ponsel', 'handphone', 'laptop', 'komputer', 'headset',
    'earphone', 'mikrofon', 'mic', 'dinamo', 'rice cooker', 'setrika',
    'jam', 'obeng', 'papan catur', 'catur', 'mainan', 'ac', 'microwave'
  ];

  const PUSH_VERBS = [
    'dorong', 'mendorong', 'tekan', 'menekan', 'tendang', 'menendang',
    'kayuh', 'mengayuh', 'pukul', 'memukul', 'lempar', 'melempar',
    'geser', 'menggeser', 'tutup pintu', 'menutup pintu', 'ketuk',
    'pencet', 'memencet', 'menggelindingkan', 'pompa', 'memompa',
    'cangkul', 'mencangkul', 'gergaji', 'melompat', 'tolak peluru',
    'menolak', 'menyorong'
  ];

  const PULL_VERBS = [
    'tarik', 'menarik', 'timba', 'menimba', 'tambang', 'kerek',
    'mengerek', 'angkat', 'mengangkat', 'seret', 'menyeret',
    'pancing', 'memancing', 'buka pintu', 'membuka pintu',
    'buka laci', 'membuka laci', 'cabut', 'mencabut', 'hela',
    'menghela', 'regang', 'meregangkan', 'bentang', 'membentangkan',
    'petik', 'memetik', 'buka kulkas', 'membuka kulkas'
  ];

  const REPEL_KEYWORDS = [
    'kutub', 'senama', 'utara', 'selatan', 'magnet', 'tolak menolak',
    'tolak peluru', 'menolak', 'dorong', 'mendorong', 'tendang', 'menendang',
    'pukul', 'memukul', 'lompat', 'melompat', 'renang', 'berenang',
    'pantul', 'memantul', 'pegas', 'per', 'lempar', 'melempar',
    'kayuh', 'mengayuh', 'tepis', 'menepis', 'menjauh', 'geser', 'menggeser',
    'tekan', 'menekan'
  ];

  const PUSHABLE_OBJECTS = [
    'meja', 'kursi', 'lemari', 'pintu', 'gerobak', 'sepeda', 'mobil',
    'bola', 'kotak', 'kardus', 'tas', 'botol', 'buku', 'pensil',
    'penghapus', 'mainan', 'troli', 'koper', 'ember', 'rak', 'ayunan',
    'kereta', 'boks', 'box', 'tempat sampah', 'kelereng', 'roda',
    'balok', 'kayu', 'batu', 'gelas', 'piring', 'laci', 'pagar',
    'motor', 'becak', 'skuter', 'sepatu', 'bantal', 'bangku', 'sofa'
  ];

  const NONSENSE_WORDS = ['tidak tahu', 'ga tau', 'gak tau', 'gatau', 'nggak tau', 'apa ya', 'bingung', 'kosong', 'asdf', 'test', 'tes'];

  function evaluateAnswer(ruleId, rawInput, idealAnswer) {
    const trimmed = (rawInput || '').trim();
    const norm = normalize(trimmed);

    if (!trimmed || norm.length < 1) {
      return {
        isCorrect: false,
        feedback: 'Kamu belum menuliskan jawaban. Ayo coba ketik jawabanmu dulu!'
      };
    }

    if (NONSENSE_WORDS.some((w) => norm === w || norm.includes('tidak tahu') || norm.includes('gak tau'))) {
      return {
        isCorrect: false,
        feedback: `Belum tepat. Petunjuk/contoh jawaban yang benar: ${idealAnswer}`
      };
    }

    switch (ruleId) {
      case 'magnet_3_items': {
        const traps = uniqueMatchesInText(norm, NON_MAGNET_ITEMS);
        const matches = countValidSegments(trimmed, MAGNET_ITEMS, NON_MAGNET_ITEMS);
        if (traps.length > 0 && matches.length < 3) {
          return {
            isCorrect: false,
            feedback: `Hati-hati, "${traps.join(', ')}" tidak dapat ditarik magnet! Sebutkan 3 benda dari besi/baja/logam magnetis (contoh: ${idealAnswer}).`
          };
        }
        if (matches.length >= 3) {
          return {
            isCorrect: true,
            feedback: `Mantap! Ketiga benda yang kamu sebutkan berbahan logam magnetis yang memang dapat ditarik oleh magnet.`
          };
        }
        return {
          isCorrect: false,
          feedback: `Baru ditemukan ${matches.length} benda yang tepat (${matches.join(', ') || 'belum ada'}). Kamu perlu menyebutkan 3 benda berbeda, misalnya: ${idealAnswer}.`
        };
      }

      case 'push_2_activities': {
        const matches = countValidSegments(trimmed, PUSH_VERBS);
        if (matches.length >= 2) {
          return {
            isCorrect: true,
            feedback: 'Bagus sekali! Kedua kegiatanmu sama-sama menggunakan gaya dorong.'
          };
        }
        return {
          isCorrect: false,
          feedback: `Baru terdeteksi ${matches.length} kegiatan gaya dorong. Coba sebutkan 2 kegiatan berbeda, misalnya: ${idealAnswer}.`
        };
      }

      case 'kick_ball_reason': {
        const reasonKeys = ['gaya', 'otot', 'dorong', 'dorongan', 'tendang', 'energi', 'tenaga', 'kaki', 'gerak'];
        const hits = uniqueMatchesInText(norm, reasonKeys);
        if (hits.length >= 2 || (hits.length === 1 && norm.split(' ').length >= 3 && (norm.includes('gaya') || norm.includes('dorong') || norm.includes('otot') || norm.includes('tenaga')))) {
          return {
            isCorrect: true,
            feedback: 'Tepat sekali! Tendangan kaki memberikan gaya otot berupa dorongan pada bola sehingga bola yang diam menjadi bergerak.'
          };
        }
        return {
          isCorrect: false,
          feedback: `Penjelasanmu masih kurang lengkap. Kata kunci sainsnya adalah gaya otot/dorongan: ${idealAnswer}`
        };
      }

      case 'home_magnet_2': {
        const matches = countValidSegments(trimmed, HOME_MAGNET_ITEMS);
        if (matches.length >= 2) {
          return {
            isCorrect: true,
            feedback: 'Pintar! Benda-benda di rumah yang kamu sebutkan memang memanfaatkan magnet untuk bekerja.'
          };
        }
        return {
          isCorrect: false,
          feedback: `Baru ditemukan ${matches.length} benda yang tepat. Sebutkan 2 benda di rumah yang memakai magnet, misalnya: ${idealAnswer}.`
        };
      }

      case 'bike_brake_reason': {
        const brakeKeys = ['gesek', 'gesekan', 'kampas', 'karet rem', 'jepit', 'menjepit', 'hambat', 'menghambat', 'perlambat', 'memperlambat'];
        const hits = uniqueMatchesInText(norm, brakeKeys);
        if (hits.length >= 1 && (norm.includes('gesek') || norm.includes('kampas') || norm.includes('jepit') || norm.includes('hambat') || norm.includes('perlambat'))) {
          return {
            isCorrect: true,
            feedback: 'Benar! Saat rem ditekan, kampas rem menjepit pelek roda sehingga timbul gaya gesek yang memperlambat hingga menghentikan sepeda.'
          };
        }
        return {
          isCorrect: false,
          feedback: `Belum tepat. Ingat konsep gaya gesek pada rem! Jawaban lengkap: ${idealAnswer}`
        };
      }

      case 'push_1_object': {
        const words = norm.split(' ').filter(Boolean);
        const knownHit = PUSHABLE_OBJECTS.some((obj) => norm.includes(obj));
        if (knownHit || (words.length >= 1 && words.length <= 5 && norm.length >= 3 && /^[a-z\s\-]+$/i.test(norm))) {
          return {
            isCorrect: true,
            feedback: `Betul! "${trimmed}" dapat bergerak atau bergeser ketika diberi gaya dorong.`
          };
        }
        return {
          isCorrect: false,
          feedback: `Ketik nama 1 benda nyata di sekitarmu yang bisa didorong, misalnya: ${idealAnswer}.`
        };
      }

      case 'toy_car_effect': {
        const moveKeys = ['gerak', 'bergerak', 'jalan', 'berjalan', 'maju', 'melaju', 'pindah', 'berpindah', 'geser', 'bergeser', 'meluncur', 'menggelinding', 'cepat'];
        const hits = uniqueMatchesInText(norm, moveKeys);
        if (hits.length >= 1) {
          return {
            isCorrect: true,
            feedback: 'Benar sekali! Mobil-mobilan akan bergerak maju atau berpindah tempat karena menerima gaya dorong.'
          };
        }
        return {
          isCorrect: false,
          feedback: `Hampir! Coba jelaskan apa yang terjadi pada geraknya. Jawaban tepat: ${idealAnswer}`
        };
      }

      case 'num_6x5': {
        const nums = trimmed.match(/\d+/g) || [];
        if (nums.includes('30')) {
          return {
            isCorrect: true,
            feedback: 'Benar! 6 × 5 = 30. Hebat berhitung!'
          };
        }
        return {
          isCorrect: false,
          feedback: 'Kurang tepat. Ingat perkalian 6 × 5 = 5 + 5 + 5 + 5 + 5 + 5 = 30.'
        };
      }

      case 'num_144_12': {
        const nums = trimmed.match(/\d+/g) || [];
        if (nums.includes('12')) {
          return {
            isCorrect: true,
            feedback: 'Benar! 144 ÷ 12 = 12 (karena 12 × 12 = 144). Keren!'
          };
        }
        return {
          isCorrect: false,
          feedback: 'Kurang tepat. 144 ÷ 12 = 12 (karena 12 × 12 = 144).'
        };
      }

      case 'pull_2_activities': {
        const matches = countValidSegments(trimmed, PULL_VERBS);
        if (matches.length >= 2) {
          return {
            isCorrect: true,
            feedback: 'Keren! Kedua kegiatan tersebut merupakan contoh gaya tarik yang benar.'
          };
        }
        return {
          isCorrect: false,
          feedback: `Baru terdeteksi ${matches.length} kegiatan gaya tarik. Sebutkan 2 contoh berbeda, misalnya: ${idealAnswer}.`
        };
      }

      case 'magnet_nail_reason': {
        const keys = ['besi', 'magnetis', 'feromagnetik', 'logam', 'gaya magnet', 'medan magnet', 'kutub', 'tarik'];
        const hits = uniqueMatchesInText(norm, keys);
        if (hits.length >= 1 && (norm.includes('besi') || norm.includes('magnetis') || norm.includes('feromagnetik') || norm.includes('gaya magnet') || norm.includes('medan magnet') || norm.includes('logam'))) {
          return {
            isCorrect: true,
            feedback: 'Tepat! Paku terbuat dari besi (benda magnetis) sehingga tertarik oleh gaya magnet.'
          };
        }
        return {
          isCorrect: false,
          feedback: `Jawabanmu belum memuat alasan sainsnya. Penjelasan tepat: ${idealAnswer}`
        };
      }

      case 'repel_3_activities': {
        const matches = countValidSegments(trimmed, REPEL_KEYWORDS);
        if (matches.length >= 3) {
          return {
            isCorrect: true,
            feedback: 'Kerja sama yang luar biasa! Ketiga contoh kegiatan gaya tolakmu diterima!'
          };
        }
        return {
          isCorrect: false,
          feedback: `Baru terdeteksi ${matches.length} contoh gaya tolak. Ayo sebutkan 3 contoh berbeda, misalnya: ${idealAnswer}.`
        };
      }

      default:
        return {
          isCorrect: norm.length >= 4,
          feedback: idealAnswer
        };
    }
  }

  return {
    evaluateAnswer
  };
})();
