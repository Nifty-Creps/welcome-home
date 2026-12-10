// The Learn path: units of short lessons with reading cards and gentle quizzes.
// Topics follow the core guides new Muslims need first (see revertguide.com/en/topics).
// Wording is our own. Where schools of thought differ, lessons say so and point to a local teacher.
//
// Card types
//   read:   { type:'read', title, body, ar?, tr?, en?, words?:[[ar,translit,meaning]], tip?, src? }
//   src is a Quran or hadith reference; the player links it to quran.com or sunnah.com.
//   choice: { type:'choice', q, options:[...], answer:index, why }
//   tf:     { type:'tf', q, answer:true|false, why }
// Lesson kinds
//   lesson: cards above
//   guide:  opens an existing step-by-step guide from lib/core.js (G[guide])

const L=(id,title,min,icon,cards)=>({id,kind:'lesson',title,min,icon,cards});
const P=(id,title,min,icon,guide)=>({id,kind:'guide',title,min,icon,guide});

export const COURSE=[
{
 id:'shahada',title:'Your shahada',sub:'Where every journey begins',icon:'sparkles',color:'#C8141B',edge:'#8E0E13',
 image:require('../assets/quran-ayah-reflection-bg-mobile.jpg'),
 lessons:[
  L('shahada-meaning','What the shahada means',4,'sparkles',[
   {type:'read',title:'Two short sentences',body:'The shahada is the declaration of faith. It is two sentences long, and saying it sincerely is how a person becomes Muslim.\n\nThe first sentence is about God. The second is about the messenger He sent.',src:'Sahih Muslim 8'},
   {type:'read',title:'The first part',body:'“There is no god but Allah.” Nothing deserves worship except the One God. Allah is simply the Arabic word for God, and Arabic-speaking Christians use it too.',ar:'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰه',words:[['أَشْهَدُ', 'ash-hadu', 'I bear witness'], ['أَنْ', 'an', 'that'], ['لَا إِلٰهَ', 'lā ilāha', 'there is no god'], ['إِلَّا', 'illā', 'except'], ['اللّٰه', 'Allāh', 'Allah']],tr:'Ash-hadu an lā ilāha illā-llāh',en:'I bear witness that there is no god but Allah',src:'Quran 47:19'},
   {type:'read',title:'The second part',body:'“Muhammad is the messenger of Allah.” You accept that Muhammad ﷺ was sent by God, and that his example shows how to live by that belief.',ar:'وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰه',words:[['وَأَشْهَدُ', 'wa ash-hadu', 'and I bear witness'], ['أَنَّ', 'anna', 'that'], ['مُحَمَّدًا', 'Muḥammadan', 'Muhammad'], ['رَسُولُ', 'rasūlu', 'is the messenger'], ['اللّٰه', 'llāh', 'of Allah']],tr:'Wa ash-hadu anna Muḥammadan rasūlu-llāh',en:'And I bear witness that Muhammad is the messenger of Allah',tip:'After the Prophet’s name, Muslims say “ṣallā-llāhu ʿalayhi wa sallam”: may God’s peace and blessings be upon him. In writing it’s often shortened to ﷺ.',src:'Quran 48:29'},
   {type:'choice',q:'What does “Allah” mean?',options:['A name only Muslims use','The Arabic word for God','The name of an angel'],answer:1,why:'Allah is the Arabic word for the One God. Arabic-speaking Christians and Jews use it too.'},
   {type:'choice',q:'The second part of the shahada is about…',options:['The angels','The Day of Judgment','Muhammad ﷺ as God’s messenger'],answer:2,why:'The second sentence bears witness that Muhammad ﷺ is the messenger of Allah.'},
   {type:'tf',q:'The shahada is a long prayer that takes years to learn.',answer:false,why:'It is just two sentences. What matters most is meaning them sincerely.'}
  ]),
  P('shahada-say','Say it, step by step',3,'mic','shahada'),
  L('shahada-after','After your shahada',5,'sunny',[
   {type:'read',title:'A clean slate',body:'The Prophet ﷺ taught that accepting Islam wipes away what came before it. You start fresh, and the good you did before still counts.\n\nYou don’t need to carry guilt about your past into your new life.',src:'Sahih Muslim 121'},
   {type:'read',title:'No ceremony needed',body:'Your shahada is between you and God. Many people say it at a mosque in front of witnesses, which helps the community know and support you, and some mosques give a certificate. But faith doesn’t depend on an audience.'},
   {type:'read',title:'A first wash (ghusl)',body:'Many scholars recommend a full-body wash called ghusl after becoming Muslim, and some schools consider it required. It’s simple, and there’s a lesson on it in the Purity unit.',tip:'Ask your local mosque which view they follow. Both are respected.',src:'Sunan Abi Dawud 355'},
   {type:'read',title:'You can keep your name',body:'Changing your name is not required. Only a name with a bad meaning, such as one honouring a false god, is usually changed. Many converts keep their birth name for life.',src:'Sahih Muslim 2139'},
   {type:'tf',q:'You must change your name when you become Muslim.',answer:false,why:'Keeping your name is fine, unless its meaning is clearly against Islam.'},
   {type:'choice',q:'What happens to past sins when someone accepts Islam?',options:['They are wiped away','They must be confessed to an imam','They are counted double'],answer:0,why:'Islam wipes away what came before it. There is no confession to another person in Islam.'},
   {type:'choice',q:'A shahada said alone and sincerely is…',options:['Not valid until a mosque approves it','Valid between you and God','Only valid in Arabic'],answer:1,why:'Sincerity is what counts. Witnesses help the community support you, but they aren’t what makes it real.'}
  ]),
  L('first-days','Your first days',4,'leaf',[
   {type:'read',title:'What matters now',body:'In the first weeks, focus on a few things: understand what you believe, learn to wash for prayer, begin praying step by step, read a little Quran, and find people you can trust to ask.'},
   {type:'read',title:'What can wait',body:'Arabic fluency, detailed rulings, debates online and explaining yourself to everyone can all wait. A helpful question: what helps me worship Allah today without burning out?',tip:'“Allah does not burden a soul beyond what it can bear.” (Quran 2:286)',src:'Quran 2:286'},
   {type:'read',title:'Hard weeks happen',body:'If you feel overwhelmed, keep the essentials, like belief and the daily prayers, and pause the extras for a while. Keep one small good habit going, then add things back slowly.'},
   {type:'choice',q:'Which of these matters most in your first weeks?',options:['Winning debates online','Learning to wash and begin praying','Becoming fluent in Arabic'],answer:1,why:'Purification and prayer come first. Language and deeper study can grow over time.'},
   {type:'tf',q:'Growing gradually is encouraged in Islam.',answer:true,why:'Steady small steps are better than burning out. The essentials still come first.'}
  ])
 ]
},
{
 id:'beliefs',title:'What Muslims believe',sub:'The heart of faith',icon:'heart',color:'#2F5D5A',edge:'#1F403E',
 image:require('../assets/quran-story-desert-palm-mobile.jpg'),
 lessons:[
  L('tawhid','One God: tawḥīd',4,'ellipse',[
   {type:'read',title:'Tawḥīd',body:'Tawḥīd means the oneness of God. Allah has no partner, no child and no equal. He created everything, and only He is worshipped.',src:'Quran 112:1-4'},
   {type:'read',title:'A chapter on oneness',body:'A short chapter of the Quran, Al-Ikhlāṣ, sums it up.',ar:'قُلْ هُوَ اللّٰهُ أَحَدٌ',words:[['قُلْ', 'qul', 'Say'], ['هُوَ', 'huwa', 'He is'], ['اللّٰهُ', 'Allāhu', 'Allah'], ['أَحَدٌ', 'aḥad', 'the One']],tr:'Qul huwa-llāhu aḥad',en:'Say: He is Allah, the One. (Quran 112:1)',tip:'Al-Ikhlāṣ is only four verses long, so it’s a lovely early surah to learn.',src:'Quran 112:1'},
   {type:'read',title:'Close and merciful',body:'God is beyond anything we can picture, and also near. The Quran says He is closer to us than our jugular vein, and you can speak to Him at any time, in any language.',src:'Quran 50:16'},
   {type:'choice',q:'What does tawḥīd mean?',options:['The oneness of God','The holy month','The call to prayer'],answer:0,why:'Tawḥīd is the belief that God is One, with no partner or equal.'},
   {type:'tf',q:'In Islam you can only talk to God in Arabic.',answer:false,why:'Personal prayer (duʿāʾ) can be in any language. Parts of the formal prayer are in Arabic.'}
  ]),
  L('six-articles','The six articles of faith',5,'star',[
   {type:'read',title:'Six beliefs',body:'When the angel Jibrīl asked the Prophet ﷺ what faith is, he named six things: belief in Allah, His angels, His books, His messengers, the Last Day, and divine decree.',src:'Sahih Muslim 8'},
   {type:'read',title:'Angels and books',body:'Angels are created beings who obey God. Jibrīl brought revelation to the prophets.\n\nGod sent scriptures before the Quran, including the Torah given to Moses and the Gospel given to Jesus. The Quran is the final revelation.',src:'Quran 2:285'},
   {type:'read',title:'Messengers and the Last Day',body:'God sent prophets to every people, among them Adam, Noah, Abraham, Moses and Jesus, and finally Muhammad ﷺ.\n\nOn the Last Day everyone will be raised and held accountable, with God’s justice and mercy.',src:'Quran 16:36'},
   {type:'read',title:'Divine decree (qadar)',body:'Nothing happens outside God’s knowledge and will. We still choose and act, and we are responsible for our choices. Trusting His plan brings calm when life is hard.',src:'Quran 54:49'},
   {type:'choice',q:'Which of these is one of the six articles of faith?',options:['Belief in the angels','Fasting on Mondays','Visiting Mecca twice'],answer:0,why:'The six are Allah, angels, books, messengers, the Last Day and divine decree.'},
   {type:'choice',q:'Which scripture was given to Moses?',options:['The Gospel','The Torah','The Psalms'],answer:1,why:'Muslims believe the Torah (Tawrāh) was revealed to Moses.'},
   {type:'tf',q:'Muslims believe Jesus was a prophet of God.',answer:true,why:'Jesus (ʿĪsā) is one of the greatest prophets in Islam, born to the Virgin Mary.'}
  ]),
  L('prophet','The Prophet Muhammad ﷺ',5,'person',[
   {type:'read',title:'His life in brief',body:'Muhammad ﷺ was born in Mecca around 570 CE. Known as al-Amīn, “the trustworthy”, he received the first revelation at about forty, in the cave of Ḥirāʾ.',src:'Sahih al-Bukhari 3'},
   {type:'read',title:'Mecca to Medina',body:'After years of hardship in Mecca, he and his followers moved to Medina in 622 CE. This journey, the Hijra, marks the start of the Islamic calendar. He died in Medina in 632 CE.'},
   {type:'read',title:'A mercy to the worlds',body:'The Quran calls him “a mercy to the worlds” (21:107). His way of living, the Sunnah, shows how to pray, eat, treat family and neighbours, and handle anger and grief.',tip:'Many people begin with a short biography (seerah) and read a little each week.',src:'Quran 21:107'},
   {type:'choice',q:'What is the Hijra?',options:['The Prophet’s move from Mecca to Medina','A type of prayer','The last chapter of the Quran'],answer:0,why:'The Hijra in 622 CE marks year one of the Islamic calendar.'},
   {type:'choice',q:'What nickname was Muhammad ﷺ known by before prophethood?',options:['The Brave','The Trustworthy','The Wise King'],answer:1,why:'People in Mecca called him al-Amīn, the trustworthy, even before revelation.'},
   {type:'tf',q:'The Sunnah is the Prophet’s example and way of life.',answer:true,why:'The Sunnah teaches how to live the Quran’s guidance day to day.'}
  ])
 ]
},
{
 id:'pillars',title:'The five pillars',sub:'The practices of Islam',icon:'grid',color:'#8A5A1C',edge:'#5F3E12',
 image:require('../assets/quran-story-desert-well-mobile.jpg'),
 lessons:[
  L('pillars-overview','Five pillars',4,'grid',[
   {type:'read',title:'Built on five',body:'The Prophet ﷺ said Islam is built on five: the shahada, the daily prayers, zakāh (charity), fasting in Ramadan, and Hajj to Mecca for those able.',src:'Sahih al-Bukhari 8'},
   {type:'read',title:'Shahada and prayer',body:'You’ve already taken the first pillar. The second, prayer, is five times a day and is the most important practice to build now. The Prayer unit takes you through it.'},
   {type:'choice',q:'How many pillars of Islam are there?',options:['Three','Five','Seven'],answer:1,why:'Shahada, prayer, zakāh, fasting and Hajj.'},
   {type:'choice',q:'Which pillar should a new Muslim build first, after the shahada?',options:['Hajj','The five daily prayers','Zakāh'],answer:1,why:'Prayer is daily and comes first. The others depend on time of year, savings or ability.'}
  ]),
  L('pillars-rest','Charity, fasting and Hajj',5,'calendar',[
   {type:'read',title:'Zakāh',body:'Zakāh is a yearly charity of 2.5% on savings above a set minimum (the niṣāb) that you’ve held for a lunar year. If your savings are below it, you don’t owe zakāh yet.',tip:'Your local mosque can help you work it out the first time.',src:'Quran 9:103'},
   {type:'read',title:'Fasting in Ramadan',body:'In Ramadan, adults who are able don’t eat, drink or have sex from dawn to sunset. People who are ill, travelling, pregnant, nursing or menstruating have exemptions.',src:'Quran 2:183-185'},
   {type:'read',title:'Hajj',body:'Hajj is a pilgrimage to Mecca, required once in a lifetime for those with the health and money to go. There’s no rush. Many people go years after becoming Muslim.',src:'Quran 3:97'},
   {type:'choice',q:'Zakāh is…',options:['2.5% of qualifying savings each year','10% of every payslip','Only for mosque staff'],answer:0,why:'It is 2.5% of savings above the niṣāb, held for a lunar year.'},
   {type:'tf',q:'Someone who is ill must still fast in Ramadan.',answer:false,why:'Illness is an exemption. Missed days are usually made up later, or compensated if that’s not possible.'},
   {type:'tf',q:'Hajj is required once in a lifetime, for those able.',answer:true,why:'It depends on health, money and safe travel.'}
  ])
 ]
},
{
 id:'purity',title:'Purity',sub:'Getting ready for prayer',icon:'water',color:'#2E5A78',edge:'#1E3D52',
 image:require('../assets/wudhu-guide-step-02-hands.jpg'),
 lessons:[
  L('wudhu-why','Why we wash',4,'water',[
   {type:'read',title:'Clean in body and heart',body:'Before prayer, Muslims wash in a set way called wuḍūʾ. It cleans the body and helps you shift your mind from daily life to standing before God.',src:'Quran 5:6'},
   {type:'read',title:'When you need it',body:'You need wuḍūʾ before the formal prayer and, for most scholars, before touching a printed Quran (mushaf). One wuḍūʾ lasts for several prayers until something breaks it.',src:'Sahih Muslim 277'},
   {type:'read',title:'What breaks it',body:'Using the toilet, passing wind, deep sleep and losing consciousness break wuḍūʾ. Schools differ on some other things, such as bleeding, so ask your local teacher.',src:'Quran 5:6'},
   {type:'tf',q:'You need a new wuḍūʾ before every single prayer.',answer:false,why:'One wuḍūʾ lasts until something breaks it, so it can cover several prayers.'},
   {type:'choice',q:'Which of these breaks wuḍūʾ?',options:['Drinking water','Using the toilet','Reading a book'],answer:1,why:'Using the toilet, passing wind, deep sleep and losing consciousness break it.'}
  ]),
  P('wudhu-practice','Wuḍūʾ, step by step',3,'hand-left','wudhu'),
  L('ghusl','Ghusl: the full wash',4,'rainy',[
   {type:'read',title:'What ghusl is',body:'Ghusl is washing the whole body for worship. It’s needed after sexual intercourse or ejaculation, and after a period or post-birth bleeding ends. Many also do it on becoming Muslim and before Friday prayer.',src:'Quran 5:6'},
   {type:'read',title:'How to do it',body:'Make the intention, wash your private parts, do wuḍūʾ, then pour water over your whole body, head first, so it reaches every part, including your hair roots.',tip:'Rinsing the mouth and nose is required in some schools, so it’s good to include them.',src:'Sahih al-Bukhari 248'},
   {type:'choice',q:'Ghusl means…',options:['Washing the whole body for worship','Washing only the hands','A Friday sermon'],answer:0,why:'Ghusl is the full-body wash. Wuḍūʾ is the smaller wash.'},
   {type:'tf',q:'Water should reach every part of the body during ghusl.',answer:true,why:'That’s the core of ghusl, along with the intention.'}
  ])
 ]
},
{
 id:'prayer',title:'Your first prayer',sub:'Salah, little by little',icon:'moon',color:'#5B4A7A',edge:'#3F3356',
 image:require('../assets/prayer-step-07-first-sujud.jpg'),
 lessons:[
  L('five-prayers','The five daily prayers',4,'time',[
   {type:'read',title:'Five meetings a day',body:'Muslims pray five times a day: Fajr at dawn, Dhuhr after midday, ʿAṣr in the afternoon, Maghrib after sunset and ʿIshāʾ at night. Each has a window of time.',src:'Quran 4:103'},
   {type:'read',title:'Units of prayer',body:'Each prayer is made of units called rakʿahs: Fajr 2, Dhuhr 4, ʿAṣr 4, Maghrib 3 and ʿIshāʾ 4. The Prayer tab shows today’s times where you are.',src:'Sahih al-Bukhari 350'},
   {type:'read',title:'Facing the Qibla',body:'Prayer faces the Kaʿbah in Mecca, a direction called the qibla. The compass in the Prayer tab points the way.',src:'Quran 2:144'},
   {type:'choice',q:'Which prayer is at dawn?',options:['Maghrib','Fajr','ʿIshāʾ'],answer:1,why:'Fajr is the dawn prayer, with 2 rakʿahs.'},
   {type:'choice',q:'How many rakʿahs is Maghrib?',options:['2','3','4'],answer:1,why:'Maghrib, just after sunset, has 3 rakʿahs.'},
   {type:'tf',q:'The qibla is the direction of the Kaʿbah in Mecca.',answer:true,why:'All Muslims face the same point when they pray.'}
  ]),
  L('pray-gradually','Starting before you know it all',4,'trending-up',[
   {type:'read',title:'Begin where you are',body:'Nobody learns the whole prayer in a day. Start praying with the movements while you learn the words, and use a printed card or this app at first.'},
   {type:'read',title:'If you don’t know the words yet',body:'Scholars teach that until you’ve learned Al-Fātiḥah, you can say simple praises such as SubhānAllāh, Alḥamdulillāh and Allāhu akbar in its place, and keep learning.',ar:'سُبْحَانَ اللّٰه',words:[['سُبْحَانَ', 'subḥāna', 'Glory be'], ['اللّٰه', 'llāh', 'to Allah']],tr:'Subḥāna-llāh',en:'Glory be to Allah',src:'Sunan Abi Dawud 832'},
   {type:'read',title:'A note for sisters',body:'During a period, women don’t pray and don’t make up those prayers later. It’s a break given by God, not something to feel bad about.',src:'Sahih Muslim 335'},
   {type:'tf',q:'You should wait until you know every word before you start praying.',answer:false,why:'Start with what you know, and learn as you go. Effort is rewarded.'},
   {type:'choice',q:'Prayers missed during a period are…',options:['Made up later','Not made up','Doubled the next day'],answer:1,why:'Women are excused from prayer during menstruation and don’t make those prayers up.'}
  ]),
  P('salah-practice','Pray along, position by position',8,'body','salah'),
  P('words-practice','Words you’ll say and hear',5,'chatbubble-ellipses','words')
 ]
},
{
 id:'quran',title:'The Quran',sub:'God’s words, a little each day',icon:'book',color:'#3D5A3A',edge:'#283C26',
 image:require('../assets/learning-quran-corner-mobile.jpg'),
 lessons:[
  L('quran-what','What the Quran is',4,'book',[
   {type:'read',title:'The final revelation',body:'Muslims believe the Quran is the word of God, revealed to the Prophet ﷺ through the angel Jibrīl over about 23 years. It has 114 chapters, called sūrahs.',src:'Quran 17:106'},
   {type:'read',title:'Arabic and translations',body:'The Quran was revealed in Arabic. A translation explains its meaning in another language, but it is seen as an interpretation, not the Quran itself. Reading one is a great way to start.',src:'Quran 12:2'},
   {type:'read',title:'Where to start',body:'Many start with the short sūrahs near the end of the Quran and with Al-Fātiḥah, the opening chapter. Listening to recitation helps a lot, even before you can read Arabic.'},
   {type:'choice',q:'How many sūrahs are in the Quran?',options:['40','114','300'],answer:1,why:'The Quran has 114 sūrahs of different lengths.'},
   {type:'tf',q:'A translation helps you understand the meaning of the Quran.',answer:true,why:'Translations explain the meaning. The Arabic is the Quran itself.'}
  ]),
  L('fatiha-meaning','Al-Fātiḥah, the opening',6,'bookmarks',[
   {type:'read',title:'Said in every prayer',body:'Al-Fātiḥah is seven verses long and is recited in every rakʿah of every prayer. It praises God and asks for guidance.',src:'Sahih al-Bukhari 756'},
   {type:'read',title:'In God’s name',body:'It begins with the words Muslims say before almost everything.',ar:'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',words:[['بِسْمِ', 'bismi', 'In the name'], ['اللَّهِ', 'llāhi', 'of Allah'], ['الرَّحْمَٰنِ', 'ar-raḥmāni', 'the Most Compassionate'], ['الرَّحِيمِ', 'ar-raḥīm', 'the Most Merciful']],tr:'Bismi-llāhi r-raḥmāni r-raḥīm',en:'In the name of Allah, the Most Compassionate, the Most Merciful',src:'Quran 1:1'},
   {type:'read',title:'Praise',body:'Next comes praise for the Lord of all creation.',ar:'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',words:[['الْحَمْدُ', 'al-ḥamdu', 'All praise'], ['لِلَّهِ', 'li-llāhi', 'is for Allah'], ['رَبِّ', 'rabbi', 'Lord'], ['الْعَالَمِينَ', 'al-ʿālamīn', 'of all worlds']],tr:'Al-ḥamdu li-llāhi rabbi-l-ʿālamīn',en:'All praise is for Allah, Lord of all worlds',src:'Quran 1:2'},
   {type:'read',title:'Asking for help',body:'At its heart, the sūrah turns to God directly.',ar:'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',words:[['إِيَّاكَ', 'iyyāka', 'You alone'], ['نَعْبُدُ', 'naʿbudu', 'we worship'], ['وَإِيَّاكَ', 'wa iyyāka', 'and You alone'], ['نَسْتَعِينُ', 'nastaʿīn', 'we ask for help']],tr:'Iyyāka naʿbudu wa iyyāka nastaʿīn',en:'You alone we worship, and You alone we ask for help',src:'Quran 1:5'},
   {type:'read',title:'Asking for guidance',body:'It ends by asking to be guided on the straight path, the path of those God has blessed.',ar:'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',words:[['اهْدِنَا', 'ihdinā', 'Guide us'], ['الصِّرَاطَ', 'aṣ-ṣirāṭa', 'along the path'], ['الْمُسْتَقِيمَ', 'al-mustaqīm', 'the straight']],tr:'Ihdina-ṣ-ṣirāṭa-l-mustaqīm',en:'Guide us along the straight path',tip:'Read it verse by verse, with audio, in the Quran section.',src:'Quran 1:6'},
   {type:'choice',q:'How often is Al-Fātiḥah recited in prayer?',options:['Once a day','In every rakʿah','Only on Fridays'],answer:1,why:'It is recited in every unit of every prayer.'},
   {type:'choice',q:'What does “Iyyāka naʿbudu wa iyyāka nastaʿīn” mean?',options:['Guide us along the straight path','You alone we worship, and You alone we ask for help','All praise is for Allah'],answer:1,why:'It’s the turning point of the sūrah, speaking to God directly.'},
   {type:'tf',q:'Al-Fātiḥah has seven verses.',answer:true,why:'It is seven verses, sometimes called “the seven oft-repeated”.'}
  ])
 ]
},
{
 id:'daily',title:'Living it day to day',sub:'Halal life, character and duʿāʾ',icon:'home',color:'#6B4E2E',edge:'#4A361F',
 image:require('../assets/quran-story-sunlit-cave.jpg'),
 lessons:[
  L('halal','Halal living',5,'restaurant',[
   {type:'read',title:'Halal and haram',body:'Halāl means permitted, ḥarām means forbidden. Most things in life are halal. The forbidden list is short and clear.',src:'Quran 2:168'},
   {type:'read',title:'Food and drink',body:'Pork and alcohol are forbidden. Meat should be slaughtered in God’s name. Scholars differ on meat from Christian and Jewish sources, so many people look for a halal label to be sure.',tip:'Vegetarian dishes and most seafood are an easy choice when eating out.',src:'Quran 5:3'},
   {type:'read',title:'Money',body:'Islam forbids interest (ribā) and gambling. Untangling a mortgage or loan takes time, so speak to someone knowledgeable before making big changes.',src:'Quran 2:275'},
   {type:'choice',q:'Which of these is forbidden to eat or drink?',options:['Fish','Alcohol','Bread'],answer:1,why:'Alcohol and pork are clearly forbidden.'},
   {type:'tf',q:'In Islam, most things are permitted.',answer:true,why:'The default is permission. Only a limited list is forbidden.'}
  ]),
  L('character','Good character',4,'flower',[
   {type:'read',title:'The heart of the message',body:'The Prophet ﷺ said he was sent to perfect good character. Honesty, patience, gratitude and kindness are worship too.',src:'Al-Adab Al-Mufrad 273'},
   {type:'read',title:'Small things count',body:'He taught that smiling at your brother or sister is charity, and that the best people are those who are best to their families.',src:'Jami at-Tirmidhi 1956'},
   {type:'read',title:'Kind to everyone',body:'Good character isn’t only for Muslims. Being honest at work, kind to neighbours and gentle with family, whatever their beliefs, is part of faith.'},
   {type:'tf',q:'A smile can be a form of charity.',answer:true,why:'The Prophet ﷺ taught that smiling at someone is charity.'},
   {type:'choice',q:'According to the Prophet ﷺ, the best people are…',options:['The richest','Those best to their families','Those who pray loudest'],answer:1,why:'He said the best of you are the best to their families.'}
  ]),
  L('dua','Duʿāʾ and remembrance',4,'hand-right',[
   {type:'read',title:'Talking to God',body:'Duʿāʾ is personal prayer: asking God for anything, at any time, in any language. God says in the Quran, “Call upon Me; I will respond to you.” (40:60)',src:'Quran 40:60'},
   {type:'read',title:'Remembrance (dhikr)',body:'Dhikr means remembering God with short phrases. After each prayer, many say SubḥānAllāh, Alḥamdulillāh and Allāhu akbar 33 times each.',ar:'الْحَمْدُ لِلّٰه',words:[['الْحَمْدُ', 'al-ḥamdu', 'All praise'], ['لِلّٰه', 'lillāh', 'is for Allah']],tr:'Al-ḥamdu lillāh',en:'All praise is for Allah',tip:'“Truly, in the remembrance of Allah hearts find rest.” (Quran 13:28)',src:'Sahih Muslim 597'},
   {type:'choice',q:'What is duʿāʾ?',options:['A personal prayer, in any language','A type of charity','A Friday sermon'],answer:0,why:'Duʿāʾ is speaking to God and asking Him, in your own words.'},
   {type:'choice',q:'What does “Alḥamdulillāh” mean?',options:['God is greatest','All praise is for Allah','Glory be to Allah'],answer:1,why:'Alḥamdulillāh means all praise is for Allah. It’s said in thanks.'}
  ])
 ]
},
{
 id:'community',title:'Family and community',sub:'You’re not on your own',icon:'people',color:'#7A3E57',edge:'#552A3C',
 image:require('../assets/community-featured-social-separate-groups-card.jpg'),
 lessons:[
  L('family','Talking to family',5,'home',[
   {type:'read',title:'Kindness comes first',body:'The Quran tells Muslims to treat their parents well, even parents of a different faith (31:15). Becoming Muslim should make you a kinder child, not a distant one.',src:'Quran 31:15'},
   {type:'read',title:'Telling them',body:'There’s no single right way or time. Many people share gently, answer questions calmly and let their changes speak for themselves. If it isn’t safe to tell family yet, it’s okay to wait.'},
   {type:'read',title:'Keeping your culture',body:'You don’t have to give up your culture, your family traditions or your style of food and dress, unless something clearly conflicts with Islam.'},
   {type:'tf',q:'Muslims should stay kind to non-Muslim parents.',answer:true,why:'The Quran asks believers to treat their parents with kindness, whatever their faith.'},
   {type:'choice',q:'If it isn’t safe to tell your family yet…',options:['You must tell them today','It’s okay to wait','You can’t be Muslim'],answer:1,why:'Your safety matters. Your faith is real whether or not others know yet.'}
  ]),
  L('masjid','Finding your masjid',4,'business',[
   {type:'read',title:'What to expect',body:'At a masjid (mosque), you take your shoes off, do wuḍūʾ in the washing area, and pray in rows. Many have separate spaces for men and women.'},
   {type:'read',title:'Friday prayer',body:'Jumuʿah is a congregational prayer at midday on Friday, with a short sermon. It’s required for men and welcomed for women.',src:'Quran 62:9'},
   {type:'read',title:'Finding good people',body:'Look for a welcoming community, a teacher who answers kindly and, if possible, a new Muslim support group. Be careful with anonymous advice that pressures or shames you.'},
   {type:'choice',q:'What is Jumuʿah?',options:['The Friday midday prayer','A type of food','The night prayer'],answer:0,why:'Jumuʿah replaces Dhuhr on Friday and includes a sermon.'},
   {type:'tf',q:'It’s fine to ask for help at a masjid as a new Muslim.',answer:true,why:'Most mosques are glad to help new Muslims. Asking is a strength.'}
  ]),
  L('questions-doubts','Questions, doubts and differences',5,'help-circle',[
   {type:'read',title:'Questions are normal',body:'Some Companions told the Prophet ﷺ they had troubling thoughts. He said being bothered by them was a sign of faith. Asking questions is part of learning.',src:'Sahih Muslim 132'},
   {type:'read',title:'Why Muslims differ',body:'Mainstream Sunni Muslims follow one of four schools of law (Ḥanafī, Mālikī, Shāfiʿī, Ḥanbalī). They agree on the essentials and differ on details, such as hand position in prayer.'},
   {type:'read',title:'When someone corrects you',body:'If someone says you’re praying “wrong”, it may be a difference between schools. Thank them, and check with your own teacher. You don’t have to win every argument.'},
   {type:'tf',q:'Having questions means your faith is weak.',answer:false,why:'Questions are natural. Seek answers from trustworthy, kind teachers.'},
   {type:'choice',q:'Different hand positions in prayer usually come from…',options:['Different schools of law','Mistakes everyone makes','Different religions'],answer:0,why:'The four schools differ on details like this, and all are respected.'}
  ])
 ]
}
];

export const lessonCount=COURSE.reduce((n,u)=>n+u.lessons.length,0);
