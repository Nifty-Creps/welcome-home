// Stories, everyday duas and the ayah of the day.
// Story pages are short retellings in our own words of Quranic narratives; each ends with a reflection.

export const STORIES=[
 {id:'musa',title:'Mūsā & the sea',short:'Mūsā',badge:'New',meta:'Ash-Shuʿarāʾ · 4 min',reference:'Ash-Shuʿarāʾ 26:52–67',image:require('../assets/story-musa-shore.jpg'),
  // One photo per page (the last is the reflection); the viewer crossfades between them.
  images:[require('../assets/story-musa-wave.jpg'),require('../assets/story-musa-shore.jpg'),require('../assets/story-musa-wave.jpg'),require('../assets/story-musa-calm.jpg'),require('../assets/story-musa-shore.jpg'),require('../assets/story-musa-calm.jpg')],pages:[
  'Pharaoh ruled Egypt with cruelty, and the Children of Israel lived under his harsh control. God sent the prophet Mūsā to lead them to freedom.',
  'One night, Mūsā led his people quietly out of Egypt. By morning, Pharaoh and his army were chasing them.',
  'They reached the sea. Water lay ahead and an army behind them. “We are surely caught!” the people cried.',
  'Mūsā answered calmly: “No! My Lord is with me. He will guide me.” (26:62)',
  'God told him to strike the sea with his staff. The water split, each side standing like a great mountain, and the people walked through on dry ground.',
 ],reflection:'When you can’t see any way forward, Mūsā’s answer is a good one to hold on to: my Lord is with me. Trust often comes before the path appears.'},
 {id:'yusuf',title:'Yūsuf’s patience',short:'Yūsuf',meta:'Yūsuf · 5 min',reference:'Sūrat Yūsuf, chapter 12',image:require('../assets/story-yusuf-light.jpg'),
  images:[require('../assets/story-yusuf-well.jpg'),require('../assets/quran-story-desert-well-mobile.jpg'),require('../assets/story-yusuf-light.jpg'),require('../assets/story-yusuf-tree.jpg'),require('../assets/quran-story-desert-well-mobile.jpg'),require('../assets/story-yusuf-light.jpg')],pages:[
  'Yūsuf was the beloved son of the prophet Yaʿqūb. His older brothers grew jealous and threw him into a well, then told their father a wolf had taken him.',
  'Yaʿqūb was heartbroken, but he answered with “beautiful patience” (12:18): grief without complaint against God.',
  'Travellers found Yūsuf and sold him in Egypt. Even when he was wrongly sent to prison, he stayed honest and kept faith.',
  'In prison he explained dreams. When the king had a troubling dream, Yūsuf’s wisdom saved Egypt from famine, and he was put in charge of its stores.',
  'Years later his brothers came to Egypt for food and stood before him. Instead of revenge he said, “No blame on you today. May God forgive you.” (12:92)',
 ],reflection:'Yūsuf’s story moves from a dark well to a reunion. Patience and forgiveness can turn hard chapters toward mercy, even when the turn takes years.'},
 {id:'maryam',title:'Maryam & the palm',short:'Maryam',meta:'Maryam · 3 min',reference:'Maryam 19:16–26',image:require('../assets/story-maryam-fronds.jpg'),
  images:[require('../assets/story-maryam-grove.jpg'),require('../assets/story-maryam-shadow.jpg'),require('../assets/story-maryam-fronds.jpg'),require('../assets/story-maryam-grove.jpg'),require('../assets/story-maryam-shadow.jpg')],pages:[
  'Maryam was known for her devotion. An angel came to her with news: God would give her a son, ʿĪsā (Jesus), though no man had touched her.',
  'When her labour came, she went to a quiet place and leaned against the trunk of a palm tree, alone and in pain.',
  'She was told: “Do not grieve. Your Lord has placed a stream beneath you. Shake the trunk of the palm, and ripe dates will fall for you.” (19:24–25)',
  'In her hardest moment she was given water, food and comfort, and told to eat, drink and be at peace.',
 ],reflection:'Maryam still had to shake the tree, even in pain. God’s care often arrives alongside our own small effort.'},
 {id:'cave',title:'The youths of the cave',short:'The cave',badge:'For Fridays',meta:'Al-Kahf · 4 min',reference:'Al-Kahf 18:9–26',image:require('../assets/quran-story-sunlit-cave.jpg'),pages:[
  'A group of young believers lived among people who worshipped idols. They held on to faith in the One God, even though it was dangerous.',
  'They took shelter in a cave and prayed: “Our Lord, give us mercy from Yourself, and guide us rightly in our affair.” (18:10)',
  'God caused them to sleep for many years, with their dog stretched out at the entrance.',
  'When they woke, they thought they had slept a day or part of a day. One went to town with an old coin, and the truth came out. Their story became a sign for people.',
 ],reflection:'Many Muslims read Sūrat al-Kahf on Fridays. The youths remind us that faith held quietly, even by a few, is precious to God.'}
];

// Everyday duas. Sources are given so people can check them with a teacher.
export const DUAS=[
 {id:'wake',cat:'Daily',title:'When you wake up',icon:'sunny-outline',when:'morning',ar:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',tr:'Al-ḥamdu lillāhi-lladhī aḥyānā baʿda mā amātanā wa ilayhi-n-nushūr',en:'All praise is for Allah, who gave us life after taking it, and to Him is the return.',src:'Bukhari'},
 {id:'home',cat:'Daily',title:'Leaving home',icon:'walk-outline',when:'day',ar:'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',tr:'Bismillāh, tawakkaltu ʿala-llāh, wa lā ḥawla wa lā quwwata illā billāh',en:'In the name of Allah. I trust in Allah. There is no might or power except with Allah.',src:'Abu Dawud, Tirmidhi'},
 {id:'eat',cat:'Daily',title:'Before eating',icon:'restaurant-outline',when:'meal',ar:'بِسْمِ اللَّهِ',tr:'Bismillāh',en:'In the name of Allah.',src:'Abu Dawud, Tirmidhi',note:'If you forget, say “Bismillāhi awwalahu wa ākhirah” (in the name of Allah, at its beginning and end).'},
 {id:'ate',cat:'Daily',title:'After eating',icon:'cafe-outline',when:'meal',ar:'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',tr:'Al-ḥamdu lillāhi-lladhī aṭʿamanī hādhā wa razaqanīhi min ghayri ḥawlin minnī wa lā quwwah',en:'All praise is for Allah, who fed me this and provided it, without any might or power from me.',src:'Abu Dawud, Tirmidhi'},
 {id:'masjid',cat:'Daily',title:'Entering the masjid',icon:'business-outline',when:'day',ar:'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',tr:'Allāhumma-ftaḥ lī abwāba raḥmatik',en:'O Allah, open for me the doors of Your mercy.',src:'Muslim'},
 {id:'sleep',cat:'Daily',title:'Before sleep',icon:'moon-outline',when:'night',ar:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',tr:'Bismika-llāhumma amūtu wa aḥyā',en:'In Your name, O Allah, I die and I live.',src:'Bukhari'},
 {id:'firm',cat:'Heart',title:'For a steady heart',icon:'heart-outline',when:'any',ar:'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',tr:'Yā muqalliba-l-qulūb, thabbit qalbī ʿalā dīnik',en:'O Turner of hearts, keep my heart firm on Your religion.',src:'Tirmidhi'},
 {id:'worry',cat:'Heart',title:'When you’re worried',icon:'cloud-outline',when:'any',ar:'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',tr:'Ḥasbuna-llāhu wa niʿma-l-wakīl',en:'Allah is enough for us, and He is the best to rely on.',src:'Quran 3:173'},
 {id:'forgive',cat:'Heart',title:'Asking forgiveness',icon:'refresh-outline',when:'any',ar:'أَسْتَغْفِرُ اللَّهَ',tr:'Astaghfirullāh',en:'I ask Allah’s forgiveness.',src:'Muslim'},
 {id:'knowledge',cat:'Heart',title:'While learning',icon:'school-outline',when:'any',ar:'رَبِّ زِدْنِي عِلْمًا',tr:'Rabbi zidnī ʿilmā',en:'My Lord, increase me in knowledge.',src:'Quran 20:114'},
 {id:'good',cat:'Heart',title:'For good in both worlds',icon:'globe-outline',when:'any',ar:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',tr:'Rabbanā ātinā fi-d-dunyā ḥasanatan wa fi-l-ākhirati ḥasanatan wa qinā ʿadhāba-n-nār',en:'Our Lord, give us good in this world and good in the next, and protect us from the Fire.',src:'Quran 2:201'}
];

// A short ayah for each day, chosen by day of the year.
export const AYAHS=[
 {ar:'إِنَّ مَعَ الْعُسْرِ يُسْرًا',en:'Indeed, with hardship comes ease.',ref:'Ash-Sharḥ 94:6'},
 {ar:'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',en:'Truly, in the remembrance of Allah hearts find rest.',ref:'Ar-Raʿd 13:28'},
 {ar:'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',en:'Allah does not burden a soul beyond what it can bear.',ref:'Al-Baqarah 2:286'},
 {ar:'فَاذْكُرُونِي أَذْكُرْكُمْ',en:'So remember Me; I will remember you.',ref:'Al-Baqarah 2:152'},
 {ar:'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ',en:'When My servants ask you about Me, I am near.',ref:'Al-Baqarah 2:186'},
 {ar:'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',en:'Do not despair of the mercy of Allah.',ref:'Az-Zumar 39:53'},
 {ar:'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',en:'Whoever relies on Allah, He is enough for them.',ref:'Aṭ-Ṭalāq 65:3'}
];
export const ayahOfDay=(date=new Date())=>{const start=new Date(date.getFullYear(),0,0),day=Math.floor((date-start)/864e5);return AYAHS[day%AYAHS.length]};
export const duaForNow=(date=new Date())=>{const h=date.getHours();const id=h>=4&&h<11?'wake':h>=21||h<4?'sleep':(h>=12&&h<14)||(h>=18&&h<20)?'eat':'home';return DUAS.find(d=>d.id===id)};
