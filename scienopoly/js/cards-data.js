// SCIENOPOLY — Data Papan, Karakter, & Bank Soal Kelas 4 SD (Gaya di Sekitar Kita)

window.SCIENOPOLY_DATA = {
  CHARACTERS: [
    {
      id: 'explorer',
      name: 'Raka Penjelajah',
      emoji: '🧭',
      img: 'assets/char-explorer.png',
      color: '#22c55e'
    },
    {
      id: 'witch',
      name: 'Lala Misteri',
      emoji: '🧙‍♀️',
      img: 'assets/char-witch.png',
      color: '#a855f7'
    },
    {
      id: 'mathboy',
      name: 'Bima Numerasi',
      emoji: '🧮',
      img: 'assets/char-mathboy.png',
      color: '#0ea5e9'
    },
    {
      id: 'detective',
      name: 'Sari Detektif',
      emoji: '🔍',
      img: 'assets/char-detective.png',
      color: '#f97316'
    }
  ],

  CARD_META: {
    mission: {
      title: 'SCIENCE MISSION CARD',
      subtitle: 'Uji pemahaman gaya melalui tantangan Benar atau Salah!',
      img: 'assets/char-explorer.png',
      iconImg: 'assets/icon-mission.png',
      icon: '🧪',
      reward: 10
    },
    mystery: {
      title: 'MYSTERY BOX',
      subtitle: 'Buka kotak misteri dan temukan kejutan seru!',
      img: 'assets/char-witch.png',
      iconImg: 'assets/icon-mystery.png',
      icon: '🎁',
      reward: 0
    },
    numeracy: {
      title: 'NUMERACY CHALLENGE',
      subtitle: 'Asah kemampuan berhitung melalui tantangan numerasi!',
      img: 'assets/char-mathboy.png',
      iconImg: 'assets/icon-numeracy.png',
      icon: '🧮',
      reward: 15
    },
    detective: {
      title: 'SCIENCE DETECTIVE',
      subtitle: 'Pecahkan pertanyaan sains dan temukan jawaban yang tepat!',
      img: 'assets/char-detective.png',
      iconImg: 'assets/icon-detective.png',
      icon: '🔍',
      reward: 15
    }
  },

  // 34 petak searah jarum jam pada grid 12 kolom x 7 baris (persis seperti papan gambar)
  BOARD_TILES: [
    // Baris atas (Kiri -> Kanan)
    { index: 0, number: null, type: 'start', label: 'START', icon: '🏁', row: 1, col: 1 },
    { index: 1, number: 1, type: 'mission', icon: '🧪', row: 1, col: 2 },
    { index: 2, number: 2, type: 'mystery', icon: '🎁', row: 1, col: 3 },
    { index: 3, number: 3, type: 'numeracy', icon: '🧮', row: 1, col: 4 },
    { index: 4, number: 4, type: 'detective', icon: '🔍', row: 1, col: 5 },
    { index: 5, number: 5, type: 'mission', icon: '🧪', row: 1, col: 6 },
    { index: 6, number: 6, type: 'mystery', icon: '🎁', row: 1, col: 7 },
    { index: 7, number: 7, type: 'numeracy', icon: '🧮', row: 1, col: 8 },
    { index: 8, number: 8, type: 'detective', icon: '🔍', row: 1, col: 9 },
    { index: 9, number: 9, type: 'mission', icon: '🧪', row: 1, col: 10 },
    { index: 10, number: 10, type: 'mystery', icon: '🎁', row: 1, col: 11 },
    { index: 11, number: null, type: 'plus5', label: '+5', icon: '⭐', row: 1, col: 12 },

    // Kolom kanan (Atas -> Bawah)
    { index: 12, number: 11, type: 'numeracy', icon: '🧮', row: 2, col: 12 },
    { index: 13, number: 12, type: 'detective', icon: '🔍', row: 3, col: 12 },
    { index: 14, number: 13, type: 'mission', icon: '🧪', row: 4, col: 12 },
    { index: 15, number: 14, type: 'mystery', icon: '🎁', row: 5, col: 12 },
    { index: 16, number: 15, type: 'numeracy', icon: '🧮', row: 6, col: 12 },
    { index: 17, number: null, type: 'plus10', label: '+10', icon: '🌟', row: 7, col: 12 },

    // Baris bawah (Kanan -> Kiri)
    { index: 18, number: 16, type: 'detective', icon: '🔍', row: 7, col: 11 },
    { index: 19, number: 17, type: 'mission', icon: '🧪', row: 7, col: 10 },
    { index: 20, number: 18, type: 'mystery', icon: '🎁', row: 7, col: 9 },
    { index: 21, number: 19, type: 'numeracy', icon: '🧮', row: 7, col: 8 },
    { index: 22, number: 20, type: 'detective', icon: '🔍', row: 7, col: 7 },
    { index: 23, number: 21, type: 'mission', icon: '🧪', row: 7, col: 6 },
    { index: 24, number: 22, type: 'mystery', icon: '🎁', row: 7, col: 5 },
    { index: 25, number: 23, type: 'numeracy', icon: '🧮', row: 7, col: 4 },
    { index: 26, number: 24, type: 'detective', icon: '🔍', row: 7, col: 3 },
    { index: 27, number: 25, type: 'mission', icon: '🧪', row: 7, col: 2 },
    { index: 28, number: null, type: 'minus10', label: '-10', icon: '💫', row: 7, col: 1 },

    // Kolom kiri (Bawah -> Atas)
    { index: 29, number: 26, type: 'mystery', icon: '🎁', row: 6, col: 1 },
    { index: 30, number: 27, type: 'numeracy', icon: '🧮', row: 5, col: 1 },
    { index: 31, number: 28, type: 'detective', icon: '🔍', row: 4, col: 1 },
    { index: 32, number: 29, type: 'mission', icon: '🧪', row: 3, col: 1 },
    { index: 33, number: 30, type: 'mystery', icon: '🎁', row: 2, col: 1 }
  ],

  DECKS: {
    // 1. SCIENCE MISSION CARD (Benar atau Salah - 20 Soal Acak)
    mission: [
      {
        statement: 'Gaya merupakan tarikan atau dorongan yang dapat memengaruhi keadaan suatu benda.',
        answer: true,
        explanation: 'Gaya adalah tarikan atau dorongan yang dapat mengubah gerak, arah, kecepatan, maupun bentuk benda.'
      },
      {
        statement: 'Mendorong meja merupakan contoh gaya berupa tarikan.',
        answer: false,
        explanation: 'Mendorong meja merupakan gaya dorong, bukan gaya tarik.'
      },
      {
        statement: 'Gaya dapat membuat benda yang diam menjadi bergerak.',
        answer: true,
        explanation: 'Dorongan atau tarikan dapat membuat benda yang awalnya diam menjadi bergerak.'
      },
      {
        statement: 'Gaya hanya dapat mengubah gerak benda, tetapi tidak dapat mengubah bentuknya.',
        answer: false,
        explanation: 'Gaya juga dapat mengubah bentuk benda, misalnya plastisin yang ditekan.'
      },
      {
        statement: 'Menendang bola merupakan contoh gaya otot.',
        answer: true,
        explanation: 'Menendang bola menggunakan tenaga otot kaki.'
      },
      {
        statement: 'Magnet dapat menarik benda yang terbuat dari besi.',
        answer: true,
        explanation: 'Besi merupakan salah satu bahan yang dapat ditarik oleh magnet.'
      },
      {
        statement: 'Buah yang jatuh dari pohon merupakan contoh pengaruh gaya gravitasi.',
        answer: true,
        explanation: 'Gaya gravitasi bumi menarik benda menuju pusat bumi sehingga buah jatuh ke tanah.'
      },
      {
        statement: 'Semakin kuat seseorang mendorong benda, semakin besar kemungkinan benda mengalami perubahan gerak.',
        answer: true,
        explanation: 'Dorongan yang lebih kuat dapat menyebabkan perubahan gerak yang lebih besar, bergantung pada massa benda dan kondisi lainnya.'
      },
      {
        statement: 'Permukaan lantai yang kasar biasanya menghasilkan gaya gesek lebih kecil daripada lantai yang licin.',
        answer: false,
        explanation: 'Permukaan kasar umumnya menghasilkan gaya gesek lebih besar daripada permukaan licin.'
      },
      {
        statement: 'Rem sepeda memanfaatkan gaya gesek untuk memperlambat atau menghentikan roda.',
        answer: true,
        explanation: 'Gesekan antara kampas rem dan roda membantu memperlambat putaran roda.'
      },
      {
        statement: 'Karet gelang yang ditarik mengalami perubahan bentuk akibat gaya.',
        answer: true,
        explanation: 'Tarikan menyebabkan karet gelang berubah bentuk atau memanjang.'
      },
      {
        statement: 'Gaya magnet dapat menarik semua jenis benda logam.',
        answer: false,
        explanation: 'Magnet hanya menarik bahan tertentu, seperti besi, baja, nikel, dan kobalt, bukan semua logam.'
      },
      {
        statement: 'Gaya gesek antara sepatu dan lantai membantu kita berjalan tanpa mudah tergelincir.',
        answer: true,
        explanation: 'Gaya gesek memberikan cengkeraman antara sepatu dan lantai sehingga kita dapat berjalan dengan lebih stabil.'
      },
      {
        statement: 'Ketika kita mendorong ayunan, gaya yang diberikan dapat mengubah gerakan ayunan.',
        answer: true,
        explanation: 'Dorongan dapat membuat ayunan bergerak atau mengubah kecepatan geraknya.'
      },
      {
        statement: 'Bola yang menggelinding di lantai lama-kelamaan berhenti karena adanya gaya gesek.',
        answer: true,
        explanation: 'Gaya gesek antara bola dan permukaan lantai melawan gerakan bola sehingga kecepatannya berkurang hingga berhenti.'
      },
      {
        statement: 'Ketika bola dilempar ke atas, gaya gravitasi bumi tetap bekerja menarik bola ke bawah.',
        answer: true,
        explanation: 'Gaya gravitasi bumi selalu bekerja menarik benda ke arah pusat bumi, termasuk ketika bola bergerak ke atas.'
      },
      {
        statement: 'Dua orang mendorong meja ke arah berlawanan dengan kekuatan yang sama. Meja akan bergerak ke arah salah satu orang.',
        answer: false,
        explanation: 'Jika kedua orang memberikan gaya yang sama besar dan berlawanan arah, resultan gayanya nol sehingga meja tidak mengalami percepatan akibat kedua gaya tersebut.'
      },
      {
        statement: 'Magnet dapat menarik paku besi meskipun tidak bersentuhan langsung dengan paku tersebut.',
        answer: true,
        explanation: 'Gaya magnet dapat bekerja tanpa bersentuhan langsung dengan benda yang ditariknya.'
      },
      {
        statement: 'Benda yang lebih berat selalu jatuh lebih cepat daripada benda yang lebih ringan.',
        answer: false,
        explanation: 'Dalam kondisi jatuh bebas tanpa hambatan udara, benda dengan massa berbeda mengalami percepatan gravitasi yang sama. Jadi, benda lebih berat tidak selalu jatuh lebih cepat.'
      },
      {
        statement: 'Ketika plastisin ditekan hingga pipih, gaya telah menyebabkan perubahan bentuk benda tanpa harus membuatnya berpindah tempat.',
        answer: true,
        explanation: 'Gaya dapat mengubah bentuk benda tanpa harus mengubah posisi atau membuat benda berpindah tempat.'
      }
    ],

    // 2. MYSTERY BOX (20 Kartu Tantangan, Isian AI, Aksi & Kejutan)
    mystery: [
      {
        no: '01',
        kind: 'typed',
        prompt: 'Hebat! Sekarang sebutkan 3 benda yang dapat ditarik magnet.',
        rewardLabel: '+20 poin',
        pointsDelta: 20,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'magnet_3_items',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'paku, peniti, dan jarum (atau klip kertas, gunting, sendok besi)',
        sampleGood: 'paku, jarum, gunting',
        sampleBad: 'kayu, plastik, kertas'
      },
      {
        no: '02',
        kind: 'typed',
        prompt: 'Wah, kerja sama yang bagus! Sebutkan 2 kegiatan yang menggunakan gaya dorong.',
        rewardLabel: '+15 poin',
        pointsDelta: 15,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'push_2_activities',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'mendorong meja dan mengayuh sepeda (atau mendorong pintu, menendang bola)',
        sampleGood: 'mendorong meja, menendang bola',
        sampleBad: 'tidur di kasur'
      },
      {
        no: '03',
        kind: 'typed',
        prompt: 'Pintar! Mengapa bola dapat bergerak ketika ditendang?',
        rewardLabel: '+20 poin',
        pointsDelta: 20,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'kick_ball_reason',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'Karena tendangan kaki memberikan gaya otot berupa dorongan sehingga bola yang diam menjadi bergerak.',
        sampleGood: 'Karena terkena gaya otot dorong dari tendangan kaki sehingga bola bergerak',
        sampleBad: 'Karena bolanya bulat saja'
      },
      {
        no: '04',
        kind: 'effect',
        prompt: 'Ups! Kamu kurang berhati-hati saat melakukan percobaan.',
        rewardLabel: '-10 poin',
        pointsDelta: -10,
        moveSteps: 0,
        skipTurns: 0
      },
      {
        no: '05',
        kind: 'effect',
        prompt: 'Selamat! Kamu menemukan jalan pintas menuju laboratorium.',
        rewardLabel: 'Maju 2 langkah',
        pointsDelta: 0,
        moveSteps: 2,
        skipTurns: 0
      },
      {
        no: '06',
        kind: 'typed',
        prompt: 'Ayo, berpikir! Sebutkan 2 benda di rumah yang menggunakan magnet.',
        rewardLabel: '+20 poin',
        pointsDelta: 20,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'home_magnet_2',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'pintu kulkas dan speaker (atau kotak pensil magnet, kipas angin, kompas)',
        sampleGood: 'pintu kulkas, speaker',
        sampleBad: 'bantal, piring kaca'
      },
      {
        no: '07',
        kind: 'effect',
        prompt: 'Aduh! Kamu salah mengambil jalan.',
        rewardLabel: 'Mundur 3 langkah',
        pointsDelta: 0,
        moveSteps: -3,
        skipTurns: 0
      },
      {
        no: '08',
        kind: 'typed',
        prompt: 'Hebat! Mengapa sepeda dapat berhenti ketika rem ditekan?',
        rewardLabel: '+15 poin',
        pointsDelta: 15,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'bike_brake_reason',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'Karena adanya gaya gesek antara kampas rem dan roda yang memperlambat hingga menghentikan sepeda.',
        sampleGood: 'Karena ada gaya gesek antara karet rem dan roda sepeda',
        sampleBad: 'Karena sepedanya capek'
      },
      {
        no: '09',
        kind: 'action',
        prompt: 'Tantangan! Peragakan gerakan mendorong meja dan menarik menggunakan tanganmu.',
        rewardLabel: '+10 poin',
        pointsDelta: 10,
        moveSteps: 0,
        skipTurns: 0
      },
      {
        no: '10',
        kind: 'typed',
        prompt: 'Ayo, amati sekitarmu! Sebutkan 1 benda yang dapat bergerak jika didorong.',
        rewardLabel: '+10 poin',
        pointsDelta: 10,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'push_1_object',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'kursi (atau meja, bola, pintu, gerobak, kotak)',
        sampleGood: 'kursi',
        sampleBad: 'tidak tahu'
      },
      {
        no: '11',
        kind: 'effect',
        prompt: 'Oh tidak! Alat percobaanmu tertinggal. Kamu harus mengambilnya terlebih dahulu.',
        rewardLabel: 'Kehilangan 1 giliran',
        pointsDelta: 0,
        moveSteps: 0,
        skipTurns: 1
      },
      {
        no: '12',
        kind: 'typed',
        prompt: 'Pertanyaan seru! Apa yang terjadi ketika kamu mendorong mobil-mobilan?',
        rewardLabel: '+15 poin',
        pointsDelta: 15,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'toy_car_effect',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'Mobil-mobilan akan bergerak maju dan berpindah tempat.',
        sampleGood: 'Mobil-mobilan akan bergerak maju dan berpindah posisi',
        sampleBad: 'Mobilnya berubah warna'
      },
      {
        no: '13',
        kind: 'typed',
        prompt: 'Tantangan numerasi! Hitung 6 × 5.',
        rewardLabel: '+15 poin',
        pointsDelta: 15,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'num_6x5',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: '30',
        sampleGood: '30',
        sampleBad: '25'
      },
      {
        no: '14',
        kind: 'typed',
        prompt: 'Tantangan numerasi! Hitung 144 ÷ 12.',
        rewardLabel: '+15 poin',
        pointsDelta: 15,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'num_144_12',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: '12',
        sampleGood: '12',
        sampleBad: '14'
      },
      {
        no: '15',
        kind: 'swap',
        prompt: 'Kesempatan emas! Pilih satu pemain untuk bertukar posisi pion denganmu.',
        rewardLabel: 'Tukar posisi',
        pointsDelta: 0,
        moveSteps: 0,
        skipTurns: 0
      },
      {
        no: '16',
        kind: 'effect',
        prompt: 'Wah, kurang beruntung! Kamu terburu-buru dan salah menjawab pertanyaan.',
        rewardLabel: '-10 poin',
        pointsDelta: -10,
        moveSteps: 0,
        skipTurns: 0
      },
      {
        no: '17',
        kind: 'ally-move',
        prompt: 'Keberuntungan datang! Ajak satu pemain pilihanmu untuk maju 2 langkah bersamamu.',
        rewardLabel: 'Bonus 2 langkah',
        pointsDelta: 0,
        moveSteps: 2,
        skipTurns: 0
      },
      {
        no: '18',
        kind: 'typed',
        prompt: 'Tantangan! Sebutkan 2 contoh kegiatan yang menggunakan gaya tarik.',
        rewardLabel: '+20 poin',
        pointsDelta: 20,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'pull_2_activities',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'bermain tarik tambang dan menimba air (atau membuka laci, mengerek bendera)',
        sampleGood: 'menimba air, bermain tarik tambang',
        sampleBad: 'mendorong tembok'
      },
      {
        no: '19',
        kind: 'typed',
        prompt: 'Peneliti hebat! Mengapa magnet dapat menarik paku besi?',
        rewardLabel: '+15 poin',
        pointsDelta: 15,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'magnet_nail_reason',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'Karena paku terbuat dari besi (benda magnetis) yang ditarik oleh gaya magnet.',
        sampleGood: 'Karena paku terbuat dari besi yang bersifat magnetis sehingga ditarik gaya magnet',
        sampleBad: 'Karena paku berwarna abu-abu'
      },
      {
        no: '20',
        kind: 'typed',
        prompt: 'Wah, kerja sama yang bagus! Sekarang, mintalah bantuan temanmu untuk menyelesaikan pertanyaan berikut: Sebutkan 3 contoh kegiatan yang menggunakan gaya tolak!',
        rewardLabel: '+20 poin',
        pointsDelta: 20,
        moveSteps: 0,
        skipTurns: 0,
        aiRuleId: 'repel_3_activities',
        placeholder: 'Ketik jawabanmu di sini...',
        idealAnswer: 'mendekatkan dua kutub magnet senama, olahraga tolak peluru, dan mendorong meja menjauh (atau menendang bola, menolak air saat berenang)',
        sampleGood: 'mendekatkan kutub magnet senama, olahraga tolak peluru, mendorong pintu',
        sampleBad: 'membaca buku saja'
      }
    ],

    // 3. NUMERACY CHALLENGE (Berhitung Kontekstual Sains Kelas 4)
    numeracy: [
      {
        question: 'Bima mendorong meja ke kanan dengan gaya 18 N. Sari ikut membantu mendorong ke arah yang sama dengan gaya 14 N. Berapakah total gaya dorong mereka?',
        options: ['28 N', '32 N', '34 N', '4 N'],
        correctIndex: 1,
        explanation: 'Karena searah, kedua gaya dijumlahkan: 18 N + 14 N = 32 N.'
      },
      {
        question: 'Sebuah mobil mainan meluncur sejauh 65 cm di lantai keramik yang licin, lalu hanya 27 cm di atas karpet berbulu. Berapa cm selisih jarak tempuhnya?',
        options: ['38 cm', '42 cm', '48 cm', '92 cm'],
        correctIndex: 0,
        explanation: 'Selisih jarak dihitung dengan pengurangan: 65 cm − 27 cm = 38 cm.'
      },
      {
        question: 'Katak mainan bertenaga pegas dapat melompat sejauh 25 cm dalam 1 kali lompatan. Jika katak melompat 4 kali berturut-turut, berapa cm total jaraknya?',
        options: ['75 cm', '90 cm', '100 cm', '125 cm'],
        correctIndex: 2,
        explanation: 'Total jarak = 4 × 25 cm = 100 cm (atau 1 meter).'
      },
      {
        question: 'Raka dan Lala bermain tarik tambang! Tim Raka menarik ke kiri dengan gaya 45 N, sedangkan Tim Lala menarik ke kanan dengan gaya 38 N. Berapa selisih gaya kedua tim?',
        options: ['5 N', '7 N', '9 N', '83 N'],
        correctIndex: 1,
        explanation: 'Selisih gaya berlawanan arah: 45 N − 38 N = 7 N ke arah Tim Raka.'
      },
      {
        question: 'Sebuah pegas awalnya memiliki panjang 12 cm. Setelah digantungi beban, panjang pegas bertambah 7 cm. Berapakah panjang pegas sekarang?',
        options: ['5 cm', '17 cm', '19 cm', '21 cm'],
        correctIndex: 2,
        explanation: 'Panjang akhir = panjang awal + pertambahan panjang = 12 cm + 7 cm = 19 cm.'
      },
      {
        question: 'Satu buah magnet batang dapat mengangkat 8 penjepit kertas. Jika ada 6 magnet batang yang sama, berapa banyak penjepit kertas yang dapat diangkat?',
        options: ['14 buah', '42 buah', '48 buah', '54 buah'],
        correctIndex: 2,
        explanation: 'Jumlah penjepit = 6 × 8 = 48 penjepit kertas.'
      },
      {
        question: 'Sebuah sepeda melaju menempuh jarak 120 meter dalam waktu 4 menit. Berapa meter jarak yang ditempuh sepeda dalam 1 menit?',
        options: ['25 meter', '30 meter', '40 meter', '480 meter'],
        correctIndex: 1,
        explanation: 'Jarak per menit = 120 meter ÷ 4 menit = 30 meter.'
      },
      {
        question: 'Untuk mendorong kotak buku, dibutuhkan gaya minimal 40 N. Jika Andi baru mendorong dengan gaya 24 N, berapa N tambahan gaya yang dibutuhkan?',
        options: ['14 N', '16 N', '26 N', '64 N'],
        correctIndex: 1,
        explanation: 'Kekurangan gaya = 40 N − 24 N = 16 N.'
      },
      {
        question: 'Ada 3 kotak percobaan gaya. Setiap kotak berisi 15 kelereng. Jika 9 kelereng dipakai untuk eksperimen gerak, berapa sisa kelereng seluruhnya?',
        options: ['36 kelereng', '45 kelereng', '54 kelereng', '24 kelereng'],
        correctIndex: 0,
        explanation: 'Total awal = 3 × 15 = 45 kelereng. Sisa = 45 − 9 = 36 kelereng.'
      },
      {
        question: 'Lala menggosok penggaris plastik sehingga dapat menarik 18 potongan kertas. Bima berhasil menarik 2 kali lebih banyak dari Lala. Berapa potongan kertas yang ditarik Bima?',
        options: ['20 potong', '24 potong', '36 potong', '38 potong'],
        correctIndex: 2,
        explanation: '2 kali lebih banyak berarti 2 × 18 = 36 potongan kertas.'
      },
      {
        question: 'Sebuah kereta mainan membutuhkan 15 detik untuk meluncur di lintasan kayu, dan 23 detik di lintasan rumput. Berapa detik lebih cepat di lintasan kayu?',
        options: ['6 detik', '8 detik', '12 detik', '38 detik'],
        correctIndex: 1,
        explanation: 'Selisih waktu = 23 detik − 15 detik = 8 detik lebih cepat.'
      },
      {
        question: 'Sari membawa 4 kantong alat IPA. Setiap kantong berisi 12 buah magnet kecil. Berapa jumlah semua magnet kecil milik Sari?',
        options: ['16 magnet', '36 magnet', '44 magnet', '48 magnet'],
        correctIndex: 3,
        explanation: 'Total magnet = 4 × 12 = 48 magnet kecil.'
      },
      {
        question: 'Sebuah bola dijatuhkan dari ketinggian 150 cm, lalu memantul kembali setinggi 95 cm. Berapa cm penurunan tinggi pantulan bola tersebut?',
        options: ['45 cm', '55 cm', '65 cm', '245 cm'],
        correctIndex: 1,
        explanation: 'Penurunan tinggi = 150 cm − 95 cm = 55 cm.'
      },
      {
        question: 'Ada 56 buah batu kerikil yang akan dibagi sama rata ke dalam 7 kelompok percobaan ketapel. Berapa batu kerikil yang diterima tiap kelompok?',
        options: ['6 buah', '7 buah', '8 buah', '9 buah'],
        correctIndex: 2,
        explanation: 'Pembagian sama rata: 56 ÷ 7 = 8 batu kerikil.'
      },
      {
        question: 'Pada percobaan gaya gesek, balok kayu ditarik dengan gaya 27 N di meja kasar dan 13 N di meja licin. Berapa jumlah gaya dari kedua percobaan itu?',
        options: ['14 N', '30 N', '40 N', '42 N'],
        correctIndex: 2,
        explanation: 'Jumlah kedua gaya = 27 N + 13 N = 40 N.'
      }
    ],

    // 4. SCIENCE DETECTIVE (Pecahkan Kasus Sains)
    detective: [
      {
        question: 'Kasus Sepatu Bola: Mengapa bagian bawah sepatu sepak bola diberi pul (tonjolan-tonjolan)?',
        options: [
          'Memperkecil gaya gesek agar bisa meluncur di rumput',
          'Memperbesar gaya gesek agar pemain tidak mudah terpeleset',
          'Menambah gaya magnet dengan tanah lapangan',
          'Menghilangkan gaya gravitasi saat menendang bola'
        ],
        correctIndex: 1,
        hint: 'Pikirkan apa yang terjadi jika berlari di rumput basah dengan sol licin!',
        explanation: 'Pul memperkasar permukaan alas sepatu sehingga gaya gesek dengan rumput menjadi lebih besar dan pemain tidak terpeleset.'
      },
      {
        question: 'Kasus Pintu Kulkas: Pintu kulkas bisa menutup rapat dengan sendirinya saat didekatkan. Gaya apakah yang bekerja pada karet pintu kulkas?',
        options: [
          'Gaya Listrik Statis',
          'Gaya Pegas',
          'Gaya Magnet',
          'Gaya Gravitasi'
        ],
        correctIndex: 2,
        hint: 'Di dalam karet pinggiran pintu kulkas ada benda yang bisa menempel pada besi.',
        explanation: 'Karet pintu kulkas berisi strip magnet yang menarik rangka besi kulkas sehingga pintu tertutup rapat.'
      },
      {
        question: 'Kasus Rem Sepeda: Saat menekan tuas rem sepeda, karet rem menjepit pelek roda hingga sepeda berhenti. Perubahan apa yang terjadi?',
        options: [
          'Gaya gesek membuat sepeda berhenti',
          'Gaya gravitasi berubah menjadi gaya magnet',
          'Bentuk roda berubah menjadi kotak',
          'Gaya pegas mempercepat laju sepeda'
        ],
        correctIndex: 0,
        hint: 'Karet rem bersentuhan erat dengan pelek roda yang berputar.',
        explanation: 'Gesekan antara kampas rem dan pelek roda memperlambat putaran hingga sepeda berhenti.'
      },
      {
        question: 'Kasus Penggaris Ajaib: Sari menggosok penggaris plastik ke rambut kering, lalu mendekatkannya ke potongan kertas kecil dan kertas pun menempel. Mengapa itu terjadi?',
        options: [
          'Penggaris menjadi magnet besi',
          'Muncul gaya listrik statis pada penggaris',
          'Kertas terkena gaya gravitasi ke atas',
          'Rambut memberikan gaya pegas pada kertas'
        ],
        correctIndex: 1,
        hint: 'Gosokan dua benda plastik dan rambut menimbulkan muatan listrik diam.',
        explanation: 'Menggosok penggaris plastik menimbulkan muatan listrik statis yang mampu menarik benda ringan seperti kertas.'
      },
      {
        question: 'Kasus Kasur Empuk: Saat kita melompat di atas trampolin atau kasur per, tubuh kita terdorong memantul kembali ke atas. Gaya apakah yang bekerja?',
        options: [
          'Gaya Gesek',
          'Gaya Pegas',
          'Gaya Magnet',
          'Gaya Listrik'
        ],
        correctIndex: 1,
        hint: 'Per atau karet elastis yang ditekan akan kembali ke bentuk semula.',
        explanation: 'Trampolin dan kasur per memanfaatkan gaya pegas dari bahan elastis yang memantulkan kembali saat ditekan.'
      },
      {
        question: 'Kasus Kompas Penjelajah: Jarum kompas selalu menunjuk ke arah Utara dan Selatan bumi. Alat ini bekerja dengan memanfaatkan...',
        options: [
          'Gaya Otot',
          'Gaya Pegas',
          'Gaya Magnet',
          'Gaya Gesek'
        ],
        correctIndex: 2,
        hint: 'Bumi kita memiliki kutub magnet raksasa di utara dan selatan!',
        explanation: 'Jarum kompas adalah magnet kecil yang tertarik oleh medan magnet Bumi sehingga selalu menunjuk Utara–Selatan.'
      },
      {
        question: 'Kasus Kelereng di Lantai: Kelereng yang digelindingkan di lantai keramik meluncur lebih jauh daripada di atas pasir. Apa penyebabnya?',
        options: [
          'Gaya gesek di pasir jauh lebih besar daripada di keramik',
          'Gaya gravitasi di keramik lebih kecil',
          'Pasir memiliki gaya magnet yang kuat',
          'Kelereng lebih berat saat di atas pasir'
        ],
        correctIndex: 0,
        hint: 'Bandingkan kehalusan permukaan keramik dan pasir!',
        explanation: 'Pasir memiliki permukaan kasar sehingga gaya geseknya besar dan cepat menghentikan gerak kelereng.'
      },
      {
        question: 'Kasus Gerobak Berat: Pak Tani kesulitan mendorong kotak kayu berat di tanah, lalu ia memasang dua buah roda di bawahnya. Apa manfaat roda tersebut?',
        options: [
          'Menambah gaya gravitasi bumi',
          'Memperkecil gaya gesek sehingga lebih ringan didorong',
          'Memperbesar gaya gesek dengan tanah',
          'Menghasilkan gaya listrik statis'
        ],
        correctIndex: 1,
        hint: 'Benda yang menggelinding lebih mudah bergerak daripada benda yang diseret.',
        explanation: 'Roda memperkecil luas gesekan dengan permukaan tanah sehingga gaya dorong yang dibutuhkan menjadi lebih kecil.'
      },
      {
        question: 'Kasus Terjun Payung: Penerjun payung jatuh perlahan-lahan ke tanah dengan aman setelah parasut terbuka lebar. Gaya apa yang menghambat laju jatuhnya?',
        options: [
          'Gaya gesek udara terhadap parasut',
          'Gaya magnet dari awan',
          'Gaya listrik statis di langit',
          'Gaya pegas dari tali parasut'
        ],
        correctIndex: 0,
        hint: 'Udara menahan bagian dalam parasut yang mengembang lebar.',
        explanation: 'Parasut yang lebar memperbesar gaya gesek dengan udara sehingga menahan gaya gravitasi dan penerjun turun perlahan.'
      },
      {
        question: 'Kasus Adonan Kue: Ibu menekan-nekan adonan roti yang bulat hingga menjadi pipih dan panjang. Peristiwa ini membuktikan bahwa gaya dapat...',
        options: [
          'Mengubah arah gerak benda',
          'Menghentikan benda bergerak',
          'Mengubah bentuk benda',
          'Membuat benda melayang'
        ],
        correctIndex: 2,
        hint: 'Perhatikan perubahan pada adonan dari bulat menjadi pipih!',
        explanation: 'Gaya tekan dari otot tangan dapat mengubah bentuk suatu benda yang lunak atau lentur.'
      },
      {
        question: 'Kasus Bola Kasti: Raka memukul bola kasti yang dilempar ke arahnya hingga bola berbalik arah menuju lapangan. Pengaruh gaya yang terjadi adalah...',
        options: [
          'Gaya mengubah arah gerak benda',
          'Gaya menghilangkan berat benda',
          'Gaya membuat benda menjadi magnet',
          'Gaya memperbesar massa bola'
        ],
        correctIndex: 0,
        hint: 'Semula bola datang ke arah Raka, lalu bergerak ke arah sebaliknya.',
        explanation: 'Pukulan pemukul memberikan gaya yang mengubah arah gerak bola kasti.'
      },
      {
        question: 'Kasus Benda Jatuh: Ketika kita melempar bola ke atas, lama-kelamaan bola pasti turun kembali ke bawah. Mengapa demikian?',
        options: [
          'Karena bola kehabisan gaya gesek',
          'Karena tarikan gaya gravitasi Bumi',
          'Karena udara di atas bersifat magnet',
          'Karena gaya pegas di langit'
        ],
        correctIndex: 1,
        hint: 'Semua benda di Bumi selalu ditarik menuju pusat Bumi.',
        explanation: 'Gaya gravitasi Bumi selalu menarik benda ke bawah menuju pusat Bumi.'
      },
      {
        question: 'Kasus Paku Berserakan: Sekotak paku besi tumpah bercampur dengan serpihan kayu. Cara tercepat memisahkan paku besi dari kayu adalah menggunakan...',
        options: [
          'Penggaris plastik',
          'Magnet batang',
          'Karet gelang',
          'Pelumas oli'
        ],
        correctIndex: 1,
        hint: 'Paku terbuat dari besi, sedangkan kayu bukan benda logam.',
        explanation: 'Magnet hanya menarik paku besi dan tidak menarik kayu, sehingga keduanya langsung terpisah dengan cepat.'
      },
      {
        question: 'Kasus Lantai Kamar Mandi: Mengapa keset kamar mandi dibuat dari bahan karet bergerigi?',
        options: [
          'Agar memperbesar gaya gesek sehingga tidak terpeleset',
          'Agar lantai menjadi lebih licin',
          'Agar keset bisa menempel ke pintu besi',
          'Agar air mengalir lebih cepat'
        ],
        correctIndex: 0,
        hint: 'Lantai basah sangat licin dan gaya geseknya kecil.',
        explanation: 'Tekstur kasar dan karet pada keset memperbesar gaya gesek dengan telapak kaki agar tidak mudah terpeleset.'
      },
      {
        question: 'Kasus Timba Sumur: Saat menimba air dari sumur menggunakan katrol dan tali, gaya utama yang kita keluarkan untuk menarik tali adalah...',
        options: [
          'Gaya listrik',
          'Gaya otot',
          'Gaya magnet',
          'Gaya pegas'
        ],
        correctIndex: 1,
        hint: 'Bagian tubuh mana yang menarik tali timba?',
        explanation: 'Menarik tali timba menggunakan tenaga otot lengan dan tangan, yaitu gaya otot.'
      }
    ]
  }
};
