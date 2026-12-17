// Destination photos are matched to the named place. Commons photos retain
// creator and license credit wherever they appear.
const unsplash = (id, alt, altJa) => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=82`,
  alt: { en: alt, ja: altJa }
});

const licenseLinks = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': 'https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_territory/India',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/'
};

const commons = (file, creator, alt, altJa, license = 'CC BY-SA 4.0') => ({
  src: `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1280`,
  alt: { en: alt, ja: altJa },
  credit: creator,
  creditUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`,
  license,
  licenseUrl: licenseLinks[license] || licenseLinks['CC BY-SA 4.0']
});

export const destinationPhotos = {
  hampi: unsplash('photo-1721195807515-70bcc589bb08', 'Virupaksha Temple and granite boulders in Hampi', 'ハンピのヴィルーパークシャ寺院と花崗岩の岩山'),
  meghalaya: unsplash('photo-1651409473890-08168261ec23', 'Waterfall in Meghalaya’s green hills', 'メーガーラヤ州の緑豊かな丘陵に流れ落ちる滝'),
  orchha: commons('The Royal Chhatris (Cenotaphs) at Orchha.jpg', 'Bhajish Bharathan', 'Royal Chhatris beside the Betwa River in Orchha', 'オールチャーのベトワー川沿いに並ぶ王族のチャトリー'),
  maheshwar: commons('Maheshwar fort as seen from the Narmada river.jpg', 'Eskay001', 'Maheshwar Fort and ghats on the Narmada River', 'ナルマダー川から望むマヘーシュワル城塞とガート'),
  bundi: unsplash('photo-1630261000949-b4a3c3571af4', 'Historic stepwell in Bundi, Rajasthan', 'ラージャスターン州ブーンディの歴史ある階段井戸'),
  chettinad: commons('Chettinad palace.jpg', 'Kailash PL', 'Chettinad Palace in Tamil Nadu', 'タミル・ナードゥ州のチェッティナード宮殿', 'CC0'),
  'ziro-valley': commons('Paddy fields at Ziro, Arunachal Pradesh.jpg', 'Ashwani Kumar', 'Paddy fields in Ziro Valley, Arunachal Pradesh', 'アルナーチャル・プラデーシュ州ジロ渓谷の水田'),
  dholavira: commons('Dholavira-1.jpg', 'Rahul Zota', 'Excavated Harappan ruins at Dholavira, Gujarat', 'グジャラート州ドーラーヴィーラーのハラッパー遺跡'),
  majuli: commons('Majuli.jpg', 'Ishan Jyoti Bora (ঈশান জ্যোতি বৰা)', 'River island landscape on Majuli, Assam', 'アッサム州マジュリ島の川辺の風景'),
  'araku-valley': unsplash('photo-1669573896031-2ddc21223d6b', 'Green hills and plantations in Araku Valley', 'アラク渓谷の緑の丘と農園'),
  agra: {
    ...unsplash('photo-1564507592333-c60657eea523', 'The Taj Mahal in Agra, Uttar Pradesh', 'ウッタル・プラデーシュ州アーグラのタージ・マハル'),
    gallery: [
      unsplash('photo-1564507592333-c60657eea523', 'The Taj Mahal in Agra, Uttar Pradesh', 'ウッタル・プラデーシュ州アーグラのタージ・マハル'),
      commons('Agra fort, Uttar Pradesh.jpg', 'Ishitacaptures', 'Agra Fort in Uttar Pradesh', 'ウッタル・プラデーシュ州のアーグラ城塞'),
      commons('I\'timad-ud-Daulah, Agra, India.jpg', 'Sabyasachi Paldas', 'Tomb of I’timad-ud-Daulah in Agra', 'アーグラのイティマード・ウッダウラ廟')
    ]
  },
  jaipur: unsplash('photo-1578999935853-4ec5fa6c1f60', 'Hawa Mahal in Jaipur, Rajasthan', 'ラージャスターン州ジャイプールのハワー・マハル'),
  delhi: commons('Delhi red fort.jpg', 'Wikimedia Commons contributor', 'Red Fort in Delhi', 'デリーのレッド・フォート'),
  chandigarh: commons("Chandigarh Rock Garden.jpg", 'Klaus Nahr', 'Rock Garden in Chandigarh', 'チャンディーガルのロック・ガーデン', 'CC BY 2.0'),
  ahmedabad: commons('Sabarmati Ashram Ahmedabad.jpg', 'Unknown author; scan by Yann Forget', 'Sabarmati Ashram in Ahmedabad', 'アーメダバードのサバルマティー・アーシュラム', 'Public domain'),
  rishikesh: commons('Rishikesh, Lakshman Jhula.jpg', 'McKay Savage', 'Lakshman Jhula over the Ganga in Rishikesh', 'リシケシュのガンガー川に架かるラクシュマン・ジューラー', 'CC BY 2.0'),
  ladakh: commons('Pangong Lake. Ladakh.jpg', 'Tara0211', 'Pangong Lake in Ladakh', 'ラダックのパンゴン湖', 'CC BY-SA 3.0'),
  bangalore: commons('Bangalore skyline (7121517855).jpg', 'Saad Faruque', 'Bengaluru skyline, the gateway to nearby Nandi Hills', '近郊のナンディ・ヒルズへの玄関口、ベンガルールの街並み', 'CC BY-SA 2.0'),
  chennai: commons('The Kapaleeshwarar Temple in Chennai.jpg', 'Dassap', 'Kapaleeshwarar Temple in Chennai', 'チェンナイのカパーリーシュワラル寺院'),
  kaziranga: commons('Kaziranga Rhino.jpg', 'Subharnab Majumdar', 'One-horned rhinoceros in Kaziranga National Park', 'カジランガ国立公園のインドサイ', 'CC BY 2.0'),
  kutch: commons('Kutchi Embroidery.png', 'Michel Cecil', 'Kutchi embroidery from Gujarat', 'グジャラート州カッチ地方の刺しゅう'),
  varanasi: {
    ...unsplash('photo-1561361058-c24cecae35ca', 'Ganga riverfront and ghats in Varanasi, Uttar Pradesh', 'ウッタル・プラデーシュ州バラナシのガンガー川沿いのガート'),
    gallery: [
      commons('View of the ghats at Varanasi.jpg', 'Vimalinarc', 'Ganga riverfront ghats in Varanasi', 'バラナシのガンガー川沿いに続くガート', 'CC BY 4.0'),
      commons('Kashi vishwanath temple varanasi.jpg', 'AYUSHR697', 'The main spire of Kashi Vishwanath Temple in Varanasi', 'バラナシのカーシー・ヴィシュワナート寺院の主塔', 'CC BY 4.0'),
      commons('Dhamekh Stupa at Sarnath, Varanasi, India.jpg', 'Dhruvaeng', 'Dhamekh Stupa at Sarnath near Varanasi', 'バラナシ近郊サールナートのダメーク・ストゥーパ')
    ]
  },
  'bodh-gaya': unsplash('photo-1663026334663-5026b4f43ac6', 'Mahabodhi Temple in Bodh Gaya, Bihar', 'ビハール州ブッダガヤのマハーボディ寺院'),
  'ajanta-ellora': {
    ...commons('Kailasa temple overview, Ellora.jpg', 'Sarah Welch', 'Kailasa Temple at Ellora Caves', 'エローラ石窟群のカイラーサ寺院'),
    gallery: [
      commons('The Ajanta Caves -- At a glance.JPG', 'Anushka14', 'Ajanta Caves carved into the hillside', '山肌に刻まれたアジャンター石窟群', 'CC BY-SA 3.0'),
      commons('Kailasa temple overview, Ellora.jpg', 'Sarah Welch', 'Kailasa Temple at Ellora Caves', 'エローラ石窟群のカイラーサ寺院')
    ]
  },
  kerala: unsplash('photo-1621713745398-28bb5b45b223', 'Houseboats on Kerala’s backwaters', 'ケーララ州のバックウォーターを進むハウスボート')
};

// One location-matched image for each of the three highlights on every place page.
export const destinationHighlightPhotos = {
  hampi: [
    commons('Virupaksha Temple Hampi.jpg','Jirijindra','Virupaksha Temple in Hampi','ハンピのヴィルーパークシャ寺院','CC BY-SA 3.0'),
    commons('Stone Chariot at Vittala Temple Complex, Hampi.jpg','Prakruth Gowda','Stone Chariot at Vittala Temple in Hampi','ハンピのヴィッタラ寺院にある石造の戦車'),
    commons('Tungabhadra river view from Hampi.jpg','Mathew Chandy','Tungabhadra River landscape at Hampi','ハンピのトゥンガバドラ川の風景')
  ],
  meghalaya: [
    commons('Living-Root-Bridge.jpg','Eurich B Nongsteng','Living root bridge in Meghalaya','メーガーラヤ州の生きた根の橋','CC0'),
    commons('Nohkalikai Falls in Meghalaya, India.jpg','Sujan Bandyopadhyay','Nohkalikai Falls in Meghalaya','メーガーラヤ州のノーカリカイ滝'),
    destinationPhotos.meghalaya
  ],
  orchha: [
    commons('Jehangir Mahal, Orchha.jpg','Dey.sandip','Jahangir Mahal in Orchha','オールチャーのジャハーンギール・マハル','CC BY-SA 3.0'),
    destinationPhotos.orchha,
    commons('Raja Mahal of Orchha.JPG','Anushka14','Raja Mahal in Orchha','オールチャーのラージャ・マハル','CC BY-SA 3.0')
  ],
  maheshwar: [
    destinationPhotos.maheshwar,
    commons('Maheshwar Narmada Ghat.jpg','सुबोध पाठक','Narmada Ghat at Maheshwar','マヘーシュワルのナルマダー川沿いのガート'),
    commons('Looms at Rehwa society, Maheshwari handloom sarees weavers society, Maheshwar.jpg','cool_spark','Maheshwari handloom looms in Maheshwar','マヘーシュワルのマヘーシュワリー織りの織機','CC BY-SA 2.0')
  ],
  bundi: [
    commons('Taragarh fort.jpg','Donald stanley','Taragarh Fort overlooking Bundi','ブーンディを見下ろすターラーガル城塞'),
    commons('The Garh Palace, Bundi, Rajasthan.jpg','Alvin Antony 910','Garh Palace in Bundi','ブーンディのガル宮殿'),
    commons('Raniji Ki Baori, Bundi, Rajasthan.jpg','Alvin Antony 910','Raniji ki Baori stepwell in Bundi','ブーンディのラーニージー・キ・バーオリー階段井戸')
  ],
  chettinad: [
    destinationPhotos.chettinad,
    commons('Chettinad-Manufacturing Athangudi Tiles-WUS-04331.jpg','Rainer Halama','Making Athangudi tiles in Chettinad','チェッティナードでアタンガディ・タイルをつくる様子'),
    commons('Chettinad house courtyard.jpg','Yashima','Courtyard of a Chettinad house','チェッティナードの邸宅の中庭','CC BY-SA 2.0')
  ],
  'ziro-valley': [
    commons('APATANI House.jpg','Ashwani Kumar','Apatani house in Ziro Valley','ジロ渓谷のアパタニ族の家'),
    destinationPhotos['ziro-valley'],
    commons('Ziro Valley View.jpg','Arunachal2007','Apatani Cultural Landscape in Ziro','ジロのアパタニ文化的景観')
  ],
  dholavira: [
    destinationPhotos.dholavira,
    commons('System of reservoirs and canals found at Dholavira.jpg','Bhajish Bharathan','Harappan reservoirs and canals at Dholavira','ドーラーヴィーラーのハラッパー時代の貯水池と水路'),
    commons('White salt desert at Rann of Kutch.jpg','Prof Ranga Sai','Salt desert landscape near Dholavira in the Rann of Kutch','ドーラーヴィーラー近郊、カッチ地方の塩の砂漠')
  ],
  majuli: [
    commons('Sri Sri Samaguri Satra,Majuli.jpg','Rumi Borah~aswiki','Sri Sri Samaguri Satra on Majuli','マジュリ島のシュリー・シュリー・サマグリ・サトラ'),
    commons('Majuli\'s musk culture.jpg','Nayan j Nath','Mask-making tradition at a Majuli satra','マジュリ島のサトラに受け継がれる仮面づくり'),
    destinationPhotos.majuli
  ],
  'araku-valley': [
    destinationPhotos['araku-valley'],
    commons('Borra cave in Araku valley in Andhra Pradesh.jpg','Pinakpani','Borra Caves in Araku Valley','アラク渓谷のボッラ洞窟'),
    commons('Borra Caves in Araku Valley 41.jpg','Tarunsamanta','Rock formations in Borra Caves near Araku','アラク近郊のボッラ洞窟の岩の造形')
  ],
  agra: destinationPhotos.agra.gallery,
  jaipur: [
    destinationPhotos.jaipur,
    commons('Amber Fort, Jaipur.JPG','Vssun','Amber Fort in Jaipur','ジャイプールのアンベール城','CC BY-SA 3.0'),
    commons('Jantar Mantar, Jaipur India.jpg','Rialfver','Jantar Mantar observatory in Jaipur','ジャイプールのジャンタル・マンタル','CC BY-SA 3.0')
  ],
  varanasi: destinationPhotos.varanasi.gallery,
  'bodh-gaya': [
    destinationPhotos['bodh-gaya'],
    commons('Bodhi tree Bodhgaya.jpg','DevBihari Buddhist','Bodhi Tree at Bodh Gaya','ブッダガヤの菩提樹'),
    commons('Great Buddha statue at Bodh Gaya, Bihar, India.jpg','K.Venkataramana','Great Buddha statue in Bodh Gaya','ブッダガヤの大仏','CC0')
  ],
  'ajanta-ellora': [
    commons('The Ajanta Caves -- At a glance.JPG','Anushka14','Ajanta Caves in Maharashtra','マハーラーシュトラ州のアジャンター石窟群','CC BY-SA 3.0'),
    commons('A mural painting at Ajanta Caves.jpg','Ms Sarah Welch','Mural painting at Ajanta Caves','アジャンター石窟群の壁画'),
    commons('Kailasa temple overview, Ellora.jpg','Sarah Welch','Kailasa Temple at Ellora Caves','エローラ石窟群のカイラーサ寺院')
  ],
  kerala: [
    destinationPhotos.kerala,
    commons('Tea plantations in Munnar, Kerala.jpg','RIDH-1','Tea plantations in Munnar, Kerala','ケーララ州ムンナールの茶畑','CC BY 4.0'),
    commons('Varkala Beach, Varkala, Kerala.jpg','Devender Goyal','Varkala Beach in Kerala','ケーララ州のヴァルカラ・ビーチ')
  ]
};

export const packagePhotos = [destinationPhotos.jaipur,destinationPhotos.kerala,destinationPhotos['bodh-gaya'],destinationPhotos.meghalaya,destinationPhotos.hampi,destinationPhotos.varanasi,destinationPhotos.chettinad];
export const experiencePhotos = [destinationPhotos.varanasi,unsplash('photo-1603894584373-5ac82b2ae398','Regional Indian cuisine served as a meal','食卓に並ぶインドの郷土料理'),destinationPhotos.jaipur,destinationPhotos['bodh-gaya'],destinationPhotos.meghalaya,destinationPhotos.kerala,destinationPhotos.chettinad];
export const experienceAlt = {
  en: ['Ganga riverfront and ghats in Varanasi','Regional Indian cuisine','Hawa Mahal in Jaipur','Mahabodhi Temple in Bodh Gaya','Waterfall in Meghalaya','Kerala backwaters','Chettinad Palace'],
  ja: ['バラナシのガンガー川沿いに続くガート','インドの郷土料理','ジャイプールのハワー・マハル','ブッダガヤのマハーボディ寺院','メーガーラヤ州の滝','ケーララ州の水辺','チェッティナード宮殿']
};


