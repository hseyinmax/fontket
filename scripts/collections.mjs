// Hand-picked fonts per use case. Order matters: the first font is the "editor's pick".
// build-pages.mjs drops any font that is missing from data/fonts.json or lacks Turkish letters.

export default [
  {
    slug: 'youtube-thumbnail-fontlari',
    name: 'YouTube thumbnail',
    title: 'YouTube thumbnail fontları',
    lede: 'Küçük ekranda bile bağıran, kalın ve sıkışık yazılar. Hepsi ğ, ş ve İ harflerini bozmadan yazıyor.',
    tips: [
      'Kalın ve dar (condensed) fontlar az yerde büyük yazı sığdırır.',
      'En fazla 3–4 kelime kullan; yazıyı telefonda küçültüp okunuyor mu bak.',
      'Sarı-siyah veya beyaz-kırmızı gibi yüksek kontrastlı renkler seç.'
    ],
    text: 'BUNU KİMSE BİLMİYOR!',
    fg: '#ffe600', bg: '#111111', size: 84, weight: 900,
    fonts: ['Anton', 'Bebas Neue', 'Bangers', 'Luckiest Guy', 'Archivo Black', 'Oswald', 'Titan One',
      'Passion One', 'Russo One', 'Black Ops One', 'Bungee', 'Lilita One', 'Paytone One', 'Alfa Slab One',
      'Barlow Condensed', 'League Spartan', 'Montserrat', 'Poppins', 'Rubik', 'Teko', 'Fjalla One',
      'Staatliches', 'Big Shoulders', 'Dela Gothic One', 'Chango', 'Rubik Mono One', 'Saira Condensed']
  },
  {
    slug: 'logo-fontlari',
    name: 'Logo',
    title: 'Logo fontları',
    lede: 'Marka adını tek başına taşıyabilecek, karakterli yazı tipleri. Şirket adında Ş veya Ğ varsa bile güvenle kullanabilirsin.',
    tips: [
      'Logoda tek bir font yeter; harf aralığıyla (letter-spacing) oynayarak ona kimlik kat.',
      'Küçük boyutta (favicon, profil fotoğrafı) da tanınıyor mu kontrol et.',
      'Ticari kullanım serbest: buradaki tüm fontlar açık lisanslı.'
    ],
    text: 'Doğa Kahve',
    fg: '#141413', bg: '#f2eee6', size: 96, weight: 700,
    fonts: ['Syne', 'Unbounded', 'Bricolage Grotesque', 'Space Grotesk', 'Righteous', 'Comfortaa', 'Sora',
      'Outfit', 'Lexend', 'Krona One', 'Michroma', 'Orbitron', 'Josefin Sans', 'Quicksand', 'Fredoka',
      'Abril Fatface', 'Playfair Display', 'DM Serif Display', 'Bodoni Moda', 'Fraunces', 'Cinzel',
      'Lobster', 'Pacifico', 'Kanit', 'Archivo', 'Familjen Grotesk', 'Young Serif']
  },
  {
    slug: 'oyun-fontlari',
    name: 'Oyun',
    title: 'Oyun fontları',
    lede: 'Piksel, bilim kurgu, korku ve arcade havası. Menüler, skor tabloları ve oyun logoları için.',
    tips: [
      'Piksel fontlar en net görünümü, boyutları kendi piksel ızgarasının katlarında (8, 16, 32…) kullanınca verir.',
      'Oyun içi metinlerde süslü fontu sadece başlıkta kullan, açıklamaları sade bir fontla yaz.',
      'Türkçe yerelleştirmede İ ve ı harfleri en sık bozulan harflerdir; buradakiler kontrollü.'
    ],
    text: 'OYUN BAŞLIYOR',
    fg: '#7cff6b', bg: '#0b0b16', size: 64, weight: 700,
    fonts: ['Press Start 2P', 'Silkscreen', 'Pixelify Sans', 'VT323', 'Jersey 10', 'Tiny5', 'Orbitron',
      'Audiowide', 'Black Ops One', 'Russo One', 'Exo 2', 'Rajdhani', 'Oxanium', 'Chakra Petch',
      'Turret Road', 'Major Mono Display', 'Bungee Shade', 'Creepster', 'Nosifer', 'Metal Mania',
      'Faster One', 'Saira Stencil', 'Big Shoulders Stencil', 'Bangers', 'Luckiest Guy']
  },
  {
    slug: 'davetiye-fontlari',
    name: 'Davetiye ve düğün',
    title: 'Davetiye ve düğün fontları',
    lede: 'Zarif el yazıları ve klasik tırnaklı fontlar. İsimlerdeki ğ, ş ve ç harfleri de en az diğerleri kadar zarif.',
    tips: [
      'Süslü el yazısını sadece isimlerde kullan; tarih ve adresi sade bir serif ile yaz.',
      'El yazısı fontlarda BÜYÜK HARF ile yazma, okunmaz hale gelir.',
      'Baskı için yazıyı biraz büyük tut; ince çizgiler kâğıtta incelir.'
    ],
    text: 'Ayşe & Doğukan',
    fg: '#6b4e2e', bg: '#fbf6ee', size: 80, weight: 400,
    fonts: ['Great Vibes', 'Parisienne', 'Allura', 'Pinyon Script', 'Alex Brush', 'Tangerine', 'Sacramento',
      'Petit Formal Script', 'Rouge Script', 'Dancing Script', 'Italianno', 'Mrs Saint Delafield',
      'Monsieur La Doulaise', 'Cormorant Garamond', 'Playfair Display', 'Cinzel', 'Italiana', 'Marcellus',
      'Gilda Display', 'Libre Baskerville', 'Bodoni Moda', 'Cormorant Infant']
  },
  {
    slug: 'sosyal-medya-fontlari',
    name: 'Sosyal medya ve el yazısı',
    title: 'Sosyal medya ve el yazısı fontları',
    lede: 'Instagram hikâyeleri, alıntı kartları ve samimi paylaşımlar için doğal, el yazısı hissi veren fontlar.',
    tips: [
      'El yazısı fontlar kısa cümlelerde iyi durur; uzun metinde yorar.',
      'Fotoğraf üstüne yazarken yazının arkasına hafif bir gölge veya renkli kutu koy.',
      'Bir el yazısı + bir sade font ikilisi çoğu tasarım için yeterli.'
    ],
    text: 'bugün güzel bir gün',
    fg: '#ffffff', bg: '#e8452c', size: 72, weight: 400,
    fonts: ['Caveat', 'Kalam', 'Patrick Hand', 'Permanent Marker', 'Shadows Into Light', 'Gochi Hand',
      'Indie Flower', 'Architects Daughter', 'Amatic SC', 'Caveat Brush', 'Gloria Hallelujah',
      'Covered By Your Grace', 'Reenie Beanie', 'Rock Salt', 'Kaushan Script', 'Satisfy', 'Yellowtail',
      'Cookie', 'Courgette', 'Handlee', 'Nothing You Could Do', 'Just Another Hand',
      'Zeyada', 'Marck Script', 'Sriracha', 'Bad Script', 'Merienda', 'Pangolin', 'Playpen Sans', 'Damion', 'Grand Hotel', 'Annie Use Your Telescope']
  },
  {
    slug: 'sunum-ve-kurumsal-fontlar',
    name: 'Sunum ve kurumsal',
    title: 'Sunum ve kurumsal fontlar',
    lede: 'Uzun metinde yormayan, ekranda ve kâğıtta net okunan fontlar. Raporlar, sunumlar ve web siteleri için.',
    tips: [
      'Gövde metni için 16 piksel ve üzeri kullan; satır aralığı 1.5 civarında olsun.',
      'Bir sans serif ile bir serif yan yana iyi çalışır: başlık serif, metin sans gibi.',
      'Değişken (variable) fontlar tek dosyayla tüm kalınlıkları verir, siteyi hızlandırır.'
    ],
    text: 'Üçüncü çeyrek sonuçları ve büyüme hedefleri',
    short: 'Büyüme hedefleri',
    fg: '#1e2a3a', bg: '#ffffff', size: 44, weight: 400,
    fonts: ['Inter', 'Roboto', 'Open Sans', 'Source Sans 3', 'IBM Plex Sans', 'Work Sans', 'Nunito Sans',
      'Manrope', 'Plus Jakarta Sans', 'DM Sans', 'Figtree', 'Outfit', 'Lexend', 'Public Sans', 'Mulish',
      'Karla', 'Barlow', 'Rubik', 'Noto Sans', 'Lora', 'Merriweather', 'Source Serif 4', 'Literata',
      'Newsreader', 'IBM Plex Serif']
  },
  {
    slug: 'kod-fontlari',
    name: 'Kod ve terminal',
    title: 'Kod ve terminal fontları',
    lede: 'Her harfin aynı genişlikte olduğu, 0 ile O’yu, 1 ile l’yi karıştırmayan fontlar. Türkçe yorum ve değişken adları da sorunsuz.',
    tips: [
      'Editörde 13–15 piksel boyut çoğu ekranda rahat okunur.',
      'Bazı fontlar => ve != gibi işaretleri birleştiren ligatürler sunar; sevmezsen kapatabilirsin.',
      'Kod örneği gösteren web sitelerinde de aynı fontu kullanmak tutarlılık sağlar.'
    ],
    text: 'const şehir = "İstanbul"; // ığüşöç',
    short: 'şehir = "İstanbul"',
    fg: '#e6e1d6', bg: '#1d1f21', size: 36, weight: 400,
    fonts: ['JetBrains Mono', 'Fira Code', 'Source Code Pro', 'IBM Plex Mono', 'Roboto Mono', 'Space Mono',
      'Ubuntu Mono', 'Inconsolata', 'DM Mono', 'Red Hat Mono', 'Martian Mono', 'Geist Mono', 'Sometype Mono',
      'Azeret Mono', 'Cousine', 'Anonymous Pro', 'Victor Mono', 'Fragment Mono', 'Spline Sans Mono', 'Overpass Mono']
  }
];
