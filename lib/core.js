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
export const G={
shahada:{title:'Your first shahada',sub:'The declaration of faith',min:4,ic:'spark',steps:[
 {t:'Know what you’re saying',d:'The shahada is a statement of belief: one God, and Muhammad ﷺ as His messenger. Say it when you feel ready, in your own time.'},
 {t:'The first part',d:'Say it slowly, in Arabic or in your own language first.',ar:'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰه',tr:'Ashhadu an lā ilāha illā-llāh',en:'I bear witness that there is no god but Allah'},
 {t:'The second part',d:'Then the second testimony.',ar:'وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰه',tr:'Wa ashhadu anna Muḥammadan rasūlu-llāh',en:'And I bear witness that Muhammad is the messenger of Allah'}]},
wudhu:{title:'Wudhu',sub:'Purify before you pray',min:3,ic:'drop',steps:[
 {t:'Begin with intention',d:'Intend to purify yourself for prayer, say Bismillah, and wash both hands up to the wrists three times.',ar:'بِسْمِ اللّٰه',tr:'Bismillāh',en:'In the name of Allah'},
 {t:'Mouth and nose',d:'Rinse your mouth three times, then sniff water into your nose and blow it out, three times.'},
 {t:'Wash your face',d:'Wash the whole face, from hairline to chin and ear to ear, three times.'},
 {t:'Wash your arms',d:'Wash the right arm up to and including the elbow, then the left. Three times each.'},
 {t:'Wipe your head',d:'Pass wet hands over your head once, then wipe the ears.'},
 {t:'Wash your feet',d:'Wash the right foot up to the ankle, then the left, three times each, between the toes too.'}]},
salah:{title:'Salah',sub:'Your first prayer, step by step',min:6,ic:'moon',steps:[
 {t:'Opening takbir',d:'Face the qibla and raise your hands to your ears.',ar:'اللّٰهُ أَكْبَر',tr:'Allāhu akbar',en:'Allah is the Greatest'},
 {t:'Standing (qiyam)',d:'Fold your hands over your chest and recite Al-Fātiḥa. Begin like this, then continue with the rest.',ar:'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',tr:'Bismi-llāhi r-raḥmāni r-raḥīm',en:'In the name of Allah, the Most Gracious, the Most Merciful'},
 {t:'Bowing (ruku)',d:'Say Allāhu akbar, bow with a straight back and hands on knees.',ar:'سُبْحَانَ رَبِّيَ الْعَظِيمِ',tr:'Subḥāna rabbiya-l-ʿaẓīm',en:'Glory to my Lord, the Almighty'},
 {t:'Prostration (sujud)',d:'Rise, then go down with forehead, nose, palms, knees and toes on the ground.',ar:'سُبْحَانَ رَبِّيَ الْأَعْلَى',tr:'Subḥāna rabbiya-l-aʿlā',en:'Glory to my Lord, the Most High'},
 {t:'Sitting (tashahhud)',d:'After your final sujud of the prayer, sit and recite the tashahhud. It starts:',ar:'التَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَات',tr:'At-taḥiyyātu lillāhi wa-ṣ-ṣalawātu wa-ṭ-ṭayyibāt',en:'All greetings, prayers and good things belong to Allah'},
 {t:'Closing salam',d:'Turn your head to the right, then to the left.',ar:'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰه',tr:'As-salāmu ʿalaykum wa raḥmatu-llāh',en:'Peace and the mercy of Allah be upon you'}]},
words:{title:'Words to say',sub:'With transliteration and meaning',min:5,ic:'book',steps:[
 {t:'Bismillah',d:'Before starting anything.',ar:'بِسْمِ اللّٰه',tr:'Bismillāh',en:'In the name of Allah'},
 {t:'Alhamdulillah',d:'To thank Allah.',ar:'الْحَمْدُ لِلّٰه',tr:'Al-ḥamdu lillāh',en:'All praise is for Allah'},
 {t:'SubhanAllah',d:'To express wonder.',ar:'سُبْحَانَ اللّٰه',tr:'Subḥāna-llāh',en:'Glory be to Allah'},
 {t:'Insha’Allah',d:'When speaking of the future.',ar:'إِنْ شَاءَ اللّٰه',tr:'In shā’ Allāh',en:'If Allah wills'},
 {t:'As-salamu alaykum',d:'The greeting of peace.',ar:'السَّلَامُ عَلَيْكُمْ',tr:'As-salāmu ʿalaykum',en:'Peace be upon you'}]}};
export const MODS=['shahada','wudhu','salah','words'];
export const QUOTES=[['Allah does not burden a soul beyond that it can bear.','2:286'],['Indeed, with hardship comes ease.','94:6'],['So remember Me; I will remember you.','2:152'],['Truly, in the remembrance of Allah hearts find peace.','13:28']];
