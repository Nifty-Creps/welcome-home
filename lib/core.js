// Pure logic: prayer times, qibla, lesson content.
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
export function times(date,lat,lng){
 const jd=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),12)/864e5+2440587.5,D=jd-2451545;
 const g=rad((357.529+.98560028*D)%360),q=(280.459+.98564736*D)%360;
 const L=rad((q+1.915*Math.sin(g)+.02*Math.sin(2*g))%360),e=rad(23.439-3.6e-7*D);
 const dec=Math.asin(Math.sin(e)*Math.sin(L));
 let ra=deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)))/15;ra=(ra%24+24)%24;
 let eqt=q/15-ra;eqt=((eqt+12)%24+24)%24-12;
 const noon=12-lng/15-eqt,p=rad(lat);
 const t=a=>{const c=(-Math.sin(rad(a))-Math.sin(dec)*Math.sin(p))/(Math.cos(dec)*Math.cos(p));return Math.abs(c)>1?NaN:deg(Math.acos(c))/15};
 const acc=Math.atan(1/(1+Math.tan(Math.abs(p-dec))));
 const asr=noon+deg(Math.acos((Math.sin(acc)-Math.sin(p)*Math.sin(dec))/(Math.cos(p)*Math.cos(dec))))/15;
 const sr=noon-t(.833),ss=noon+t(.833),night=24-(ss-sr);
 let fj=noon-t(18),is=noon+t(17);
 if(isNaN(fj)||sr-fj>night/7)fj=sr-night/7;   /* high-latitude fallback: one-seventh of the night */
 if(isNaN(is)||is-ss>night/7)is=ss+night/7;
 const b=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()),f=h=>new Date(b+h*36e5);
 return{Fajr:f(fj),Sunrise:f(sr),Dhuhr:f(noon+.02),Asr:f(asr),Maghrib:f(ss+.02),Isha:f(is)};
}
export const RK={Fajr:2,Dhuhr:4,Asr:4,Maghrib:3,Isha:4},ORDER=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
export function pst(loc,now=new Date()){
 const{lat,lng}=loc,T=times(now,lat,lng),Y=times(new Date(+now-864e5),lat,lng),N=times(new Date(+now+864e5),lat,lng);
 let cur=null;
 if(now<T.Fajr)cur={n:'Isha',s:Y.Isha,e:T.Fajr};
 else if(now<T.Sunrise)cur={n:'Fajr',s:T.Fajr,e:T.Sunrise};
 else if(now>=T.Dhuhr){const l=[['Dhuhr',T.Dhuhr,T.Asr],['Asr',T.Asr,T.Maghrib],['Maghrib',T.Maghrib,T.Isha],['Isha',T.Isha,N.Fajr]];const c=l.filter(x=>now>=x[1]&&now<x[2])[0];if(c)cur={n:c[0],s:c[1],e:c[2]}}
 const nx=ORDER.map(n=>[n,T[n]]).filter(x=>x[1]>now)[0]||['Fajr',N.Fajr];
 return{T,cur,next:{n:nx[0],t:nx[1]}};
}
const K={lat:21.4225,lng:39.8262};
export function qibla(l){const a=rad(l.lat),b=rad(K.lat),d=rad(K.lng-l.lng);
 return(deg(Math.atan2(Math.sin(d)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d)))+360)%360}
export function distKm(l){const a=rad(l.lat),b=rad(K.lat),d=rad(K.lng-l.lng),dl=rad(K.lat-l.lat);
 const h=Math.sin(dl/2)**2+Math.cos(a)*Math.cos(b)*Math.sin(d/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h)))}
export const FATIHA=[
 {ar:'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',tr:'Bismi-llāhi r-raḥmāni r-raḥīm',en:'In the name of Allah—the Most Compassionate, Most Merciful.'},
 {ar:'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',tr:'Al-ḥamdu li-llāhi rabbi-l-ʿālamīn',en:'All praise is for Allah, Lord of all worlds.'},
 {ar:'الرَّحْمَٰنِ الرَّحِيمِ',tr:'Ar-raḥmāni r-raḥīm',en:'The Most Compassionate, Most Merciful.'},
 {ar:'مَالِكِ يَوْمِ الدِّينِ',tr:'Māliki yawmi-d-dīn',en:'Master of the Day of Judgment.'},
 {ar:'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',tr:'Iyyāka naʿbudu wa iyyāka nastaʿīn',en:'You alone we worship, and You alone we ask for help.'},
 {ar:'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',tr:'Ihdina-ṣ-ṣirāṭa-l-mustaqīm',en:'Guide us along the Straight Path.'},
 {ar:'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',tr:'Ṣirāṭa-lladhīna anʿamta ʿalayhim, ghayri-l-maghḍūbi ʿalayhim wa la-ḍ-ḍāllīn',en:'The path of those You have blessed—not those You are displeased with, or those who are astray.'}
];
export const SALAWAT={
 ar:'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ\nاللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
 tr:'Allāhumma ṣalli ʿalā Muḥammadin wa ʿalā āli Muḥammad, kamā ṣallayta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm, innaka ḥamīdun majīd. Allāhumma bārik ʿalā Muḥammadin wa ʿalā āli Muḥammad, kamā bārakta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm, innaka ḥamīdun majīd.',
 en:'O Allah, bless Muhammad and his family as You blessed Abraham and his family. You are Praiseworthy and Glorious. O Allah, grant blessings to Muhammad and his family as You granted blessings to Abraham and his family.'
};
export const G={
shahada:{title:'Your first shahada',sub:'The declaration of faith',min:4,ic:'spark',steps:[
 {t:'Know what you’re saying',d:'The shahada is a statement of belief: one God, and Muhammad ﷺ as His messenger. Say it when you feel ready, in your own time.'},
 {t:'The first part',d:'Say it slowly, in Arabic or in your own language first.',ar:'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰه',tr:'Ashhadu an lā ilāha illā-llāh',en:'I bear witness that there is no god but Allah'},
 {t:'The second part',d:'Then the second testimony.',ar:'وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰه',tr:'Wa ashhadu anna Muḥammadan rasūlu-llāh',en:'And I bear witness that Muhammad is the messenger of Allah'}]},
wudhu:{title:'Wudhu',sub:'How to purify yourself before prayer, from start to finish.',min:3,ic:'drop',steps:[
 {t:'Intention',d:'Quietly intend, in your heart, to purify yourself for prayer.'},
 {t:'Hands',x:3,d:'Say Bismillah, then wash both hands up to the wrists.',ar:'بِسْمِ اللّٰهِ',tr:'Bismillāh',en:'In the name of Allah'},
 {t:'Mouth',x:3,d:'Rinse your mouth and spit the water out.'},
 {t:'Nose',x:3,d:'Draw a little water into your nose, then gently blow it out.'},
 {t:'Face',x:3,d:'From hairline to chin, and from ear to ear.'},
 {t:'Arms',x:3,d:'Right arm, then left, up to and including the elbow.'},
 {t:'Head and ears',x:1,d:'With wet hands, wipe over your head, then your ears.'},
 {t:'Feet',x:3,d:'Right foot, then left, over the ankles and between the toes.'}]},
salah:{title:'Salah',sub:'Your first prayer, step by step',min:8,ic:'moon',steps:[
 {t:'Opening takbir',d:'Face the qibla, raise your hands near your shoulders or ears, and begin the prayer.',ar:'اللّٰهُ أَكْبَرُ',tr:'Allāhu akbar',en:'Allah is the Greatest'},
 {t:'Opening praise',d:'After the opening takbir, remain standing with your hands folded. There are several opening supplications; learn a wording from a teacher or community you trust.'},
 {t:'Al-Fātiḥah',d:'While standing, recite Al-Fātiḥah. The guide presents it one verse at a time. Recite it in each rakʿah.',ar:'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',tr:'Bismi-llāhi r-raḥmāni r-raḥīm',en:'In the name of Allah—the Most Compassionate, Most Merciful.'},
 {t:'Short surah',d:'In the first two rakʿahs, you may recite another passage from the Qur’an after Al-Fātiḥah. Choose a passage you know and learn it gradually.'},
 {t:'Ruku',d:'Say “Allāhu akbar” as you bow, keeping your back comfortably level and placing your hands on your knees. Glorify Allah in this position.',ar:'سُبْحَانَ رَبِّيَ الْعَظِيمِ',tr:'Subḥāna rabbiyal-ʿaẓīm',en:'Glory be to my Lord, the Magnificent. Commonly repeated three times.'},
 {t:"I'tidal",d:'Rise to standing. As you rise, say the first phrase; once upright, say the second.',ar:'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ\nرَبَّنَا وَلَكَ الْحَمْدُ',tr:'Samiʿa-llāhu liman ḥamidah. Rabbanā wa laka-l-ḥamd.',en:'Allah hears the one who praises Him. Our Lord, to You belongs all praise.'},
 {t:'First sujud',d:'Say “Allāhu akbar” and prostrate with your forehead, nose, palms, knees, and toes touching the ground. Glorify Allah in this position.',ar:'سُبْحَانَ رَبِّيَ الْأَعْلَى',tr:'Subḥāna rabbiyal-aʿlā',en:'Glory be to my Lord, the Most High. Commonly repeated three times.'},
 {t:'Sit between prostrations',d:'Sit briefly between the two prostrations. A short supplication commonly said here is “Rabbi-ghfir lī”.',ar:'رَبِّ اغْفِرْ لِي',tr:'Rabbi-ghfir lī',en:'My Lord, forgive me.'},
 {t:'Second sujud',d:'Make the second prostration in the same manner as the first, with the same points of the body on the ground.',ar:'سُبْحَانَ رَبِّيَ الْأَعْلَى',tr:'Subḥāna rabbiyal-aʿlā',en:'Glory be to my Lord, the Most High. Commonly repeated three times.'},
 {t:'Next rakʿah',d:'If another rakʿah remains, rise after the second prostration and repeat the standing, recitation, bowing, and prostrations. The prayer ends with a sitting after its final prostration.'},
 {t:'Tashahhud',d:'After your final prostration, sit and recite the tashahhud. Wording can vary slightly by teaching tradition; this is a common version.',ar:'التَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ\nالسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ\nالسَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِينَ\nأَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',tr:'At-taḥiyyātu li-llāhi wa-ṣ-ṣalawātu wa-ṭ-ṭayyibāt. As-salāmu ʿalayka ayyuhā-n-nabiyyu wa raḥmatu-llāhi wa barakātuh. As-salāmu ʿalaynā wa ʿalā ʿibādi-llāhi-ṣ-ṣāliḥīn. Ashhadu an lā ilāha illā-llāh, wa ashhadu anna Muḥammadan ʿabduhū wa rasūluh.',en:'All greetings, prayers, and good things belong to Allah. Peace be upon you, O Prophet, and the mercy and blessings of Allah. Peace be upon us and the righteous servants of Allah. I bear witness there is no god but Allah, and Muhammad is His servant and messenger.'},
 {t:'Salawat',d:'After the tashahhud, send blessings upon the Prophet ﷺ. This is a common wording.',...SALAWAT},
 {t:'Personal dua',d:'You may make a personal supplication before ending the prayer. There is no single required wording in this guide; ask a trusted teacher about what is appropriate in your tradition.'},
 {t:'Taslim',d:'Turn your head to the right and say the greeting of peace, then repeat to the left.',ar:'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',tr:'As-salāmu ʿalaykum wa raḥmatu-llāh',en:'Peace be upon you and the mercy of Allah.'}]},
words:{title:'Words to say',sub:'With transliteration and meaning',min:5,ic:'book',steps:[
 {t:'Bismillah',d:'Before starting anything.',ar:'بِسْمِ اللّٰه',tr:'Bismillāh',en:'In the name of Allah'},
 {t:'Alhamdulillah',d:'To thank Allah.',ar:'الْحَمْدُ لِلّٰه',tr:'Al-ḥamdu lillāh',en:'All praise is for Allah'},
 {t:'SubhanAllah',d:'To express wonder.',ar:'سُبْحَانَ اللّٰه',tr:'Subḥāna-llāh',en:'Glory be to Allah'},
 {t:'Insha’Allah',d:'When speaking of the future.',ar:'إِنْ شَاءَ اللّٰه',tr:'In shā’ Allāh',en:'If Allah wills'},
 {t:'As-salamu alaykum',d:'The greeting of peace.',ar:'السَّلَامُ عَلَيْكُمْ',tr:'As-salāmu ʿalaykum',en:'Peace be upon you'}]}};
export const MODS=['shahada','wudhu','salah','words'];
export const QUOTES=[['Allah does not burden a soul beyond that it can bear.','2:286'],['Indeed, with hardship comes ease.','94:6'],['So remember Me; I will remember you.','2:152'],['Truly, in the remembrance of Allah hearts find peace.','13:28']];

/* Extra sections for the wudhu article (the steps themselves live in G.wudhu). */
export const WUDHU_ARTICLE={
 intro:'A few quiet minutes with water, before you stand to pray.',
 note:'Once is enough. Three times is the Sunnah.',
 after:{ar:'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',tr:'Ashhadu an lā ilāha illā-llāhu waḥdahu lā sharīka lah, wa ashhadu anna Muḥammadan ʿabduhu wa rasūluh',en:'I bear witness that there is no god but Allah alone, with no partner, and that Muhammad is His servant and messenger.',src:'Sahih Muslim 234',url:'https://sunnah.com/muslim:234'},
 breaks:[['Using the toilet','water-outline'],['Passing wind','leaf-outline'],['Deep sleep','moon-outline'],['Fainting','pulse-outline']],
 breaksNote:'Unsure about anything else? Ask a teacher at your local mosque.'
};

/* The prayer article. The moves come from G.salah; this sets each prayer's shape.
   Fard rakʿahs only. Recitation is aloud in the first two rakʿahs of Fajr, Maghrib and Isha. */
export const SALAH_ARTICLE={
 prayers:{
  Fajr:{ar:'الفَجْر',when:'At dawn, before sunrise',aloud:true},
  Dhuhr:{ar:'الظُّهْر',when:'Just after midday',aloud:false},
  Asr:{ar:'العَصْر',when:'In the afternoon',aloud:false},
  Maghrib:{ar:'المَغْرِب',when:'Just after sunset',aloud:true},
  Isha:{ar:'العِشَاء',when:'At night',aloud:true}},
 aloudNote:{true:'Al-Fātiḥah and the surah are recited aloud in the first two units, quietly after that.',false:'Everything in this prayer is recited quietly.'},
 opening:'Keep your hands folded. You may say a short opening praise first; a teacher can show you one.',
 surah:'Then recite any short passage of the Quran you know, such as Sūrat al-Ikhlāṣ.',
 dua:'Before you finish, you may ask Allah for anything, in any language.',
 teacher:'Small details differ between schools. A teacher at your local mosque can show you their way.'
};

/* Full walkthrough video for the prayer article: Green Lane Masjid, "How do Muslims Pray? (ALL 5 Prayers)".
   Chapter start (seconds) for each prayer, from the video's own chapter markers. */
export const SALAH_VIDEO={id:'4zr6tNgmKSI',title:'How do Muslims Pray?',by:'Green Lane Masjid',start:{Fajr:228,Dhuhr:687,Asr:1351,Maghrib:1378,Isha:1979}};
