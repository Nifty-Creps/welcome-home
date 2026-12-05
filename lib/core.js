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
wudhu:{title:'Wudhu',sub:'How to purify yourself before prayer, from start to finish.',min:4,ic:'drop',steps:[
 {t:'Set your intention',d:'Wudhu begins in the heart. Quietly intend that you are purifying yourself for prayer. There is no need to say it out loud.',more:'Find clean water and a calm moment. If anything on your skin would stop water reaching it, such as waterproof nail polish, remove it first.'},
 {t:'Wash your hands',x:3,d:'Say Bismillah, then wash both hands up to the wrists, letting the water run between your fingers.',ar:'بِسْمِ اللّٰهِ',tr:'Bismillāh',en:'In the name of Allah'},
 {t:'Rinse your mouth',x:3,d:'Scoop a little water into your mouth with your right hand, swirl it around, and spit it out.'},
 {t:'Clean your nose',x:3,d:'Gently draw a little water into your nostrils with your right hand, then blow it out with the help of your left.'},
 {t:'Wash your face',x:3,d:'Wash from the top of your forehead to below your chin, and from one ear to the other, so the water reaches the whole face.'},
 {t:'Wash your arms',x:3,d:'Wash your right arm from the fingertips up to and including the elbow, then do the same with your left.'},
 {t:'Wipe your head and ears',x:1,d:'With wet hands, wipe over your head from the front to the back and back again. Then wipe your ears: index fingers inside, thumbs behind.',more:'This is a wipe, not a wash. Damp hands are enough.'},
 {t:'Wash your feet',x:3,d:'Wash your right foot up to and including the ankle, then your left. Make sure the water reaches between your toes.'}]},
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
 intro:'Wudhu is the short washing you do before prayer. It takes a few minutes, needs only clean water, and soon becomes second nature.',
 when:'You need wudhu before each prayer, unless you still have it from earlier. You also need it before holding a printed copy of the Quran, according to most scholars.',
 note:'Washing each part once is enough for your wudhu to count. Three times is the way the Prophet ﷺ usually did it, so it is the recommended way.',
 after:{t:'After you finish',d:'Many Muslims say this testimony once their wudhu is complete. The Prophet ﷺ taught it and promised a great reward for it.',ar:'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',tr:'Ashhadu an lā ilāha illā-llāhu waḥdahu lā sharīka lah, wa ashhadu anna Muḥammadan ʿabduhu wa rasūluh',en:'I bear witness that there is no god but Allah alone, with no partner, and I bear witness that Muhammad is His servant and messenger.',src:'Sahih Muslim 234',url:'https://sunnah.com/muslim:234'},
 breaks:['Using the toilet','Passing wind','Deep sleep','Losing consciousness'],
 breaksNote:'Scholars differ on a few other things, such as bleeding. If you are unsure, ask a teacher at your local mosque. Until then, simply make wudhu again.'
};
