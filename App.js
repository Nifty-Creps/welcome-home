import React,{createContext,useCallback,useContext,useEffect,useRef,useState} from 'react';
import {View,Text,ScrollView,Pressable,Modal,TextInput,Platform,Vibration,useColorScheme,Switch,StatusBar,Image,Animated,StyleSheet,Linking,Alert} from 'react-native';
import {SafeAreaProvider,useSafeAreaInsets} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import * as Notifications from 'expo-notifications';
import Svg,{Circle,G as SG,Path,Text as SText} from 'react-native-svg';
import {Ionicons,MaterialCommunityIcons,Feather} from '@expo/vector-icons';
import {times,pst,qibla,distKm,ORDER,RK,G,MODS,QUOTES,FATIHA,LEARNING_CHECKS} from './lib/core';
import {getCommunityQuestion,listCommunityQuestions,QUESTION_CATEGORIES,submitCommunityQuestion,supabaseConfigured} from './lib/communityQuestions';

Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowAlert:true,shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false})});

const LIGHT={bg:'#F7F5F1',card:'#fff',ink:'#26211E',mut:'#8C817A',line:'#F0EDE8',clay:'#6F2E22',soft:'#EFE9E6',dk:'#26211E',dkt:'#fff'};
const DARK={bg:'#1A1613',card:'#252019',ink:'#F2ECE6',mut:'#A39890',line:'#3A322C',clay:'#B5533F',soft:'#33291F',dk:'#F2ECE6',dkt:'#1A1613'};
const SERIF=Platform.select({ios:'Georgia',android:'serif',web:'Georgia',default:'serif'});
const DEF={name:'',first:Date.now(),done:[],prog:{},rsvp:{},prayed:{},rem:false,loc:{lat:51.5074,lng:-0.1278,name:'London'},order:null,asked:[],quranVerse:0,quranBookmarks:[],quranAyahSaved:false,quranTafseerProgress:1,learnLastSeen:null};
const SALAH_IMAGES=[
 require('./assets/prayer-takbir-start.jpg'),
 require('./assets/prayer-qiyam-folded.jpg'),
 require('./assets/prayer-step-03-fatiha.jpg'),
 require('./assets/prayer-step-04-short-surah.jpg'),
 require('./assets/prayer-step-05-ruku.jpg'),
 require('./assets/prayer-step-06-rise-from-bowing.jpg'),
 require('./assets/prayer-step-07-first-sujud.jpg'),
 require('./assets/prayer-step-08-sit-between-prostrations.jpg'),
 require('./assets/prayer-step-09-second-sujud.jpg'),
 require('./assets/prayer-step-10-next-rakaa.jpg'),
 require('./assets/prayer-step-11-tashahhud.jpg'),
 require('./assets/prayer-step-12-salawat.jpg'),
 require('./assets/prayer-step-13-personal-dua.jpg'),
 require('./assets/prayer-step-14-tasleem.jpg')
];
const HOME_BACKGROUND=require('./assets/home-mountain-bg.jpg');
const TAB_BACKGROUNDS={
 prayer:require('./assets/tab-prayer-bg.jpg'),
 learn:require('./assets/tab-learn-bg.jpg'),
 quran:require('./assets/tab-quran-bg.jpg'),
 community:require('./assets/tab-community-bg.jpg'),
 questions:require('./assets/tab-questions-bg.jpg')
};
const BACKDROP_TOP={home:-16,prayer:-52,learn:-32,quran:-32,community:-32,questions:-32};
const SALAH_REPEATS=['','','','','3x','1x','3x','1x','3x','1x','','','','2x'];
const SALAH_TITLES=['Opening takbir','Opening praise','Al-Fātiḥah','Short surah','Ruku','Rise from bowing','First sujud','Sit between prostrations','Second sujud','Next rakʿah','Tashahhud','Salawat','Personal dua','Taslim'];
const WUDHU_IMAGES=[
 require('./assets/wudhu-guide-step-01-intention.jpg'),
 require('./assets/wudhu-guide-step-02-hands.jpg'),
 require('./assets/wudhu-guide-step-03-mouth.jpg'),
 require('./assets/wudhu-guide-step-04-nose.jpg'),
 require('./assets/wudhu-guide-step-05-face.jpg'),
 require('./assets/wudhu-guide-step-06-arms.jpg'),
 require('./assets/wudhu-guide-step-07-head.jpg'),
 require('./assets/wudhu-guide-step-08-feet.jpg')
];
const WUDHU_TIPS=[
 [],
 [{icon:'repeat',label:'3 times'},{icon:'arrow-forward',label:'Right first'}],
 [{icon:'repeat',label:'3 times'}],
 [{icon:'repeat',label:'3 times'}],
 [{icon:'repeat',label:'3 times'}],
 [{icon:'repeat',label:'3 times'},{icon:'arrow-forward',label:'Right first'}],
 [{icon:'repeat',label:'Once'}],
 [{icon:'repeat',label:'3 times'},{icon:'arrow-forward',label:'Right first'}]
];
const QURAN_TAFSEER=[
 {title:'Beginning with mercy',text:'The opening begins in the name of Allah, the Most Compassionate, the Most Merciful. Remembering mercy can shape how we approach worship and how we treat one another.'},
 {title:'Lord of the worlds',text:'Rabb is often translated as Lord, and carries a sense of care, nurture, and sustaining. The verse widens praise beyond our own lives to all creation.'},
 {title:'The Most Compassionate',text:'The names of mercy are repeated, reminding readers that compassion is central to how Allah is described. Many people find hope in returning to this verse.'},
 {title:'Master of the Day of Judgment',text:'This verse turns attention to accountability and the life to come. It can encourage honest reflection while keeping trust in Allah’s mercy.'},
 {title:'Worship and help',text:'The verse joins worship with asking for help. It expresses devotion while acknowledging that people need guidance and support.'},
 {title:'A prayer for guidance',text:'The request for the straight path is made in the plural: “guide us.” It is a prayer for a community, not only for oneself.'},
 {title:'The path of those blessed',text:'The final verse asks for the path of those given favour and for protection from going astray. It invites reflection on the company and choices that shape us.'}
];
const QURAN_STORIES=[
 {id:'musa',title:'Mūsā & the sea',badge:'NEW',meta:'Ṭā-Hā · 6 min',reference:'Ṭā-Hā 20:77–79',image:require('./assets/quran-story-golden-sea.jpg'),description:'With danger behind them and the sea ahead, Mūsā is told to strike the water. The sea parts, and the story becomes a powerful reminder of trust and deliverance.'},
 {id:'yusuf',title:'Yūsuf’s patience',meta:'Yūsuf · 8 min',reference:'Yūsuf 12:18, 12:90',image:require('./assets/quran-story-desert-well-mobile.jpg'),description:'Separated from his family, Yūsuf faces hardship with patience and faith. The Qur’an follows his journey from the well to reunion, and reflects on how hardship can turn toward mercy.'},
 {id:'maryam',title:'Maryam & the palm',meta:'Maryam · 5 min',reference:'Maryam 19:23–26',image:require('./assets/quran-story-desert-palm-mobile.jpg'),description:'In a moment of great difficulty, Maryam is comforted and guided to the palm tree and a stream. The passage speaks to care, sustenance, and dignity.'},
 {id:'cave',title:'The youths of the cave',badge:'FOR FRIDAYS',meta:'Al-Kahf · 9 min',reference:'Al-Kahf 18:9–26',image:require('./assets/quran-story-sunlit-cave.jpg'),description:'A group of young believers seek shelter in a cave and place their trust in God. Their story is a sign of faith, protection, and resurrection.'}
];
const QURAN_DUA_CATEGORIES=['All','Daily supplications','Wellbeing','Morning & evening'];
const QURAN_DUAS=[
 {id:'sneeze',title:'When you sneeze',category:'Daily supplications',cardAr:'الْحَمْدُ لِلَّهِ',ar:'الْحَمْدُ لِلَّهِ',tr:'Al-ḥamdu lillāh',en:'All praise is for Allah.',context:'A short praise to say after sneezing.',source:'Sahih al-Bukhari 6224'},
 {id:'morning',title:'Morning remembrance',category:'Morning & evening',cardAr:'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا',ar:'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',tr:'Allāhumma bika aṣbaḥnā, wa bika amsaynā, wa bika naḥyā, wa bika namūtu, wa ilayka an-nushūr.',en:'O Allah, by You we enter the morning and by You we enter the evening; by You we live and die, and to You is the resurrection.',context:'A remembrance for the morning.',source:'Sunan Abi Dawud 5068'},
 {id:'worry',title:'When worry weighs on you',category:'Wellbeing',cardAr:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ',ar:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',tr:'Allāhumma innī aʿūdhu bika minal-hammi wal-ḥazan, wal-ʿajzi wal-kasal, wal-jubni wal-bukhl, wa ḍalaʿid-dayni wa ghalabatir-rijāl.',en:'O Allah, I seek Your protection from anxiety and sorrow, incapacity and laziness, cowardice and miserliness, the burden of debt, and being overpowered by people.',context:'A prophetic supplication asking Allah for protection from worries and hardship.',source:'Sahih al-Bukhari 6369'},
 {id:'eating',title:'Before eating',category:'Daily supplications',cardAr:'بِسْمِ اللَّهِ',ar:'بِسْمِ اللَّهِ',tr:'Bismillāh',en:'In the name of Allah.',context:'Say this before beginning a meal.',source:'Sahih al-Bukhari 5376; Sahih Muslim 2022'},
 {id:'good-in-both',title:'For good in both lives',category:'Wellbeing',cardAr:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً',ar:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',tr:'Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār.',en:'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',context:'A Qur’anic prayer asking for what is good in this life and the next.',source:'Qur’an 2:201'},
 {id:'wellbeing',title:'Asking for wellbeing',category:'Wellbeing',cardAr:'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ',ar:'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',tr:'Allāhumma innī as’aluka al-ʿāfiyata fid-dunyā wal-ākhirah.',en:'O Allah, I ask You for wellbeing in this world and the Hereafter.',context:'A brief supplication asking Allah for wellbeing in both lives.',source:'Sunan Abi Dawud 5074'},
 {id:'waking',title:'When you wake',category:'Morning & evening',cardAr:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا',ar:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',tr:'Al-ḥamdu lillāhilladhī aḥyānā baʿda mā amātanā wa ilayhin-nushūr.',en:'Praise be to Allah, who gave us life after causing us to die, and to Him is the resurrection.',context:'A remembrance to say upon waking.',source:'Sahih al-Bukhari 6324'},
 {id:'sleep',title:'Before sleeping',category:'Morning & evening',cardAr:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',ar:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',tr:'Bismika Allāhumma amūtu wa aḥyā.',en:'In Your name, O Allah, I die and I live.',context:'A short supplication to say before going to sleep.',source:'Sahih al-Bukhari 6324'}
];
const Ctx=createContext();
const fmt=d=>d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const dur=ms=>{const m=Math.max(0,Math.round(ms/6e4));return m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m`};
const dkey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;

/* ---------- small UI kit ---------- */
const T=({style,serif,...p})=>{const{P}=useContext(Ctx);return<Text {...p} style={[{color:P.ink,fontSize:14},serif&&{fontFamily:SERIF},style]}/>};
const M=({style,...p})=>{const{P}=useContext(Ctx);return<T {...p} style={[{color:P.mut,fontSize:12},style]}/>};
const Ic=({n,s=22,c})=>{const{P}=useContext(Ctx);return<Ionicons name={n} size={s} color={c||P.ink}/>};
const Card=({style,...p})=>{const{P}=useContext(Ctx);return<View {...p} style={[{backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:24,padding:16,marginTop:12},style]}/>};
const Btn=({label,onPress,dark,style,disabled})=>{const{P}=useContext(Ctx);return<Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={[{backgroundColor:dark?P.dk:P.clay,borderRadius:99,padding:12,alignItems:'center',opacity:disabled?0.6:1},style]}><T style={{color:dark?P.dkt:'#fff',fontWeight:'500'}}>{label}</T></Pressable>};
const Round=({n,onPress,dim,s=40})=>{const{P}=useContext(Ctx);return<Pressable onPress={onPress} style={{width:s,height:s,borderRadius:s/2,borderWidth:1,borderColor:P.line,backgroundColor:P.card,alignItems:'center',justifyContent:'center',opacity:dim?.4:1}}><Ic n={n} s={18}/></Pressable>};
const Chip=({label,on,onPress})=>{const{P}=useContext(Ctx);return<Pressable onPress={onPress} style={{paddingVertical:8,paddingHorizontal:16,borderRadius:99,borderWidth:1,borderColor:on?P.clay:P.line,backgroundColor:on?P.clay:P.card,marginRight:8}}><T style={{color:on?'#fff':P.ink}}>{label}</T></Pressable>};
const Segs=({n,f})=>{const{P}=useContext(Ctx);return<View style={{flexDirection:'row',gap:6,marginTop:12}}>{Array.from({length:n},(_,i)=><View key={i} style={{flex:1,height:2,borderRadius:3,backgroundColor:i<f?P.clay:P.line}}/>)}</View>};
const H1=({children,style})=><T serif style={[{fontSize:30,lineHeight:34},style]}>{children}</T>;
const Label=({children,style})=><M style={[{letterSpacing:2,textTransform:'uppercase',fontSize:9},style]}>{children}</M>;
const Sheet=({open,onClose,children})=>{const{P}=useContext(Ctx);const i=useSafeAreaInsets();return<Modal visible={open} transparent animationType="slide" onRequestClose={onClose}><Pressable onPress={onClose} style={{flex:1,backgroundColor:'rgba(0,0,0,.4)',justifyContent:'flex-end'}}><Pressable style={{backgroundColor:P.bg,borderTopLeftRadius:28,borderTopRightRadius:28,padding:22,paddingBottom:22+i.bottom,gap:14}}>{children}</Pressable></Pressable></Modal>};
const Field=({P,...p})=><TextInput placeholderTextColor={P.mut} {...p} style={[{backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:16,padding:14,color:P.ink,fontSize:16},p.multiline&&{minHeight:90,textAlignVertical:'top'}]}/>;

function TakbirMotion({style,colors}){
 const opacity=useRef(new Animated.Value(0)).current;
 const replay=useCallback(()=>{
  opacity.stopAnimation();
  opacity.setValue(0);
  Animated.sequence([
   Animated.delay(650),
   Animated.timing(opacity,{toValue:1,duration:1100,useNativeDriver:true})
  ]).start();
 },[opacity]);
 useEffect(()=>{replay();return()=>opacity.stopAnimation()},[opacity,replay]);
 return<Pressable accessibilityRole="button" accessibilityLabel="Replay the movement from raised hands to folded hands" onPress={replay} style={style}>
  <Image source={SALAH_IMAGES[0]} accessibilityLabel="Hands raised beside the face" resizeMode="cover" style={{width:'100%',height:'100%'}}/>
  <Animated.Image source={SALAH_IMAGES[1]} accessibilityLabel="Hands folded over the chest" resizeMode="cover" style={[StyleSheet.absoluteFillObject,{opacity,transform:[{scale:1.04},{translateX:-3},{translateY:8}]}]}/>
  <View pointerEvents="none" style={{position:'absolute',left:14,bottom:14,paddingHorizontal:14,height:44,borderRadius:22,backgroundColor:colors.card,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:7}}>
   <Ic n="repeat" s={15} c={colors.ink}/><T style={{fontSize:12,fontWeight:'600',color:colors.ink}}>Replay motion</T>
  </View>
 </Pressable>
}

function SalahPositionImage({source,label,style,colors,repeat,onPress}){
 const contents=<>
  <Image source={source} accessibilityLabel={label} resizeMode="cover" style={{width:'100%',height:'100%'}}/>
  {repeat&&<View pointerEvents="none" style={{position:'absolute',top:14,left:14,width:66,height:32,borderRadius:99,backgroundColor:colors.card,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:4}}>
   <Ic n="repeat" s={12} c={colors.accent}/><T style={{fontSize:11,fontWeight:'600',color:colors.ink}}>{repeat}</T>
  </View>}
  {onPress&&<View pointerEvents="none" style={{position:'absolute',left:14,bottom:14,width:52,height:52,borderRadius:26,backgroundColor:colors.card,alignItems:'center',justifyContent:'center'}}><Ic n="play" s={17} c={colors.ink}/></View>}
 </>;
 return onPress
  ?<Pressable accessibilityRole="button" accessibilityLabel={`Play ${label} recitation`} onPress={onPress} style={style}>{contents}</Pressable>
  :<View accessible accessibilityLabel={label} style={style}>{contents}</View>
}

function LearningCompanion({expression='calm',message,size=56,style}){
 const{P}=useContext(Ctx),nativeDriver=Platform.OS!=='web',bob=useRef(new Animated.Value(0)).current,blink=useRef(new Animated.Value(1)).current,pulse=useRef(new Animated.Value(1)).current;
 useEffect(()=>{
  const idle=Animated.loop(Animated.sequence([
   Animated.timing(bob,{toValue:-2,duration:1500,useNativeDriver:nativeDriver}),
   Animated.timing(bob,{toValue:0,duration:1500,useNativeDriver:nativeDriver})
  ]));
  idle.start();return()=>idle.stop()
 },[bob,nativeDriver]);
 useEffect(()=>{
  const blinking=Animated.loop(Animated.sequence([
   Animated.delay(2800),
   Animated.timing(blink,{toValue:.08,duration:90,useNativeDriver:nativeDriver}),
   Animated.delay(90),
   Animated.timing(blink,{toValue:1,duration:120,useNativeDriver:nativeDriver})
  ]));
  blinking.start();return()=>blinking.stop()
 },[blink,nativeDriver]);
 useEffect(()=>{
  pulse.setValue(.94);
  const reaction=Animated.spring(pulse,{toValue:1,friction:5,tension:130,useNativeDriver:nativeDriver});
  reaction.start();return()=>reaction.stop()
 },[expression,nativeDriver,pulse]);
 const mouth=expression==='celebrate'?'M35 42 Q40 49 45 42 Q45 50 40 50 Q35 50 35 42 Z':expression==='encourage'?'M35 46 Q40 42 45 46':'M35 44 Q40 48 45 44';
 return<View style={[{flexDirection:'row',alignItems:'center',gap:10},style]}>
  <Animated.View accessible accessibilityRole="image" accessibilityLabel={`Nuri, your ${expression} learning companion`} style={{width:size,height:size,transform:[{translateY:bob},{scale:pulse}]}}>
   <Svg width={size} height={size} viewBox="0 0 80 80">
    <Path d="M37 18v-5a3 3 0 0 1 6 0v5M31 19v-3h18v3" fill="none" stroke={P.clay} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <Path d="M29 20h22l4 34c1 8-4 13-12 13h-6c-8 0-13-5-12-13z" fill={P.soft} stroke={P.clay} strokeWidth="2"/>
    <Path d="M31 25h18l3 28c.6 5-2 8-8 8h-8c-6 0-8.6-3-8-8z" fill={P.card} opacity=".62"/>
    <Path d="M28 39c-5-1-7 1-9 5m33-5c5-1 7 1 9 5M33 67v3m14-3v3" fill="none" stroke={P.clay} strokeWidth="2.5" strokeLinecap="round"/>
    <Circle cx="31.5" cy="45" r="2.2" fill="#C98574"/><Circle cx="48.5" cy="45" r="2.2" fill="#C98574"/>
    <Path d={mouth} fill={expression==='celebrate'?P.clay:'none'} stroke={expression==='celebrate'?'none':P.ink} strokeWidth="1.8" strokeLinecap="round"/>
    {expression==='celebrate'&&<><Path d="M64 25v8m-4-4h8m-24-13v5m-2.5-2.5h5" fill="none" stroke={P.clay} strokeWidth="1.8" strokeLinecap="round"/><Circle cx="64" cy="42" r="1.7" fill={P.clay}/></>}
   </Svg>
   <Animated.View pointerEvents="none" style={{position:'absolute',top:size*.43,left:size*.39,width:size*.22,height:size*.13,flexDirection:'row',alignItems:'center',justifyContent:'space-between',transform:[{scaleY:blink}]}}>
    <View style={{width:size*.055,height:size*.075,borderRadius:size*.04,backgroundColor:P.ink}}/>
    <View style={{width:size*.055,height:size*.075,borderRadius:size*.04,backgroundColor:P.ink}}/>
   </Animated.View>
  </Animated.View>
  {message&&<View style={{flex:1,minWidth:0,borderRadius:15,backgroundColor:P.soft,paddingHorizontal:11,paddingVertical:8}}>
   <T style={{fontSize:10,fontWeight:'600',color:P.clay}}>Nuri</T>
   <M numberOfLines={2} style={{fontSize:11,lineHeight:15,marginTop:1}}>{message}</M>
  </View>}
 </View>
}

/* ---------- app ---------- */
export default function Root(){return<SafeAreaProvider><App/></SafeAreaProvider>}
function App(){
 const dark=Platform.OS!=='web'&&useColorScheme()==='dark',P=dark?DARK:LIGHT,ins=useSafeAreaInsets();
 const navMuted=P===LIGHT?'#B6AFA7':P.mut;
 const[s,set]=useState(null),[tab,setTab]=useState('home'),[now,setNow]=useState(Date.now()),[guide,setGuide]=useState(null),[sheet,setSheet]=useState(null),[questionForm,setQuestionForm]=useState(false);
 useEffect(()=>{AsyncStorage.getItem('st').then(v=>{const n={...DEF,...(v?JSON.parse(v):{})};set(n);AsyncStorage.setItem('st',JSON.stringify(n));if(!n.name)setSheet('name')})},[]);
 const up=useCallback(p=>set(o=>{const n={...o,...(typeof p==='function'?p(o):p)};AsyncStorage.setItem('st',JSON.stringify(n));return n}),[]);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(t)},[]);
 const locate=useCallback(async(manual)=>{try{
  const{status}=await Location.requestForegroundPermissionsAsync();if(status!=='granted'){manual&&alert('Allow location access to get accurate prayer times and qibla.');return}
  const p=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});let name='Your location';
  try{const[a]=await Location.reverseGeocodeAsync(p.coords);name=a?.city||a?.subregion||a?.region||name}catch(e){}
  up({loc:{lat:p.coords.latitude,lng:p.coords.longitude,name}})}catch(e){manual&&alert('Couldn’t get your location.')}},[up]);
 useEffect(()=>{locate(false)},[locate]);
 useEffect(()=>{if(!s)return;(async()=>{try{await Notifications.cancelAllScheduledNotificationsAsync();if(!s.rem)return;
  const r=await Notifications.requestPermissionsAsync();if(r.status!=='granted'){up({rem:false});return}
  if(Platform.OS==='android')await Notifications.setNotificationChannelAsync('default',{name:'Adhan reminders',importance:Notifications.AndroidImportance.HIGH});
  for(let i=0;i<4;i++){const t=times(new Date(Date.now()+i*864e5),s.loc.lat,s.loc.lng);for(const p of ORDER)if(t[p]>new Date())await Notifications.scheduleNotificationAsync({content:{title:`${p} time`,body:`It’s time for ${p} prayer.`},trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date:t[p]}})}}catch(e){}})()},[s&&s.rem,s&&Math.round(s.loc.lat*10),s&&Math.round(s.loc.lng*10)]);
 if(!s)return null;
 const c={P,s,up,now,locate,setTab,openGuide:(id,pn,i=0,learning=false)=>setGuide({id,pn,i,learning}),setSheet};
 const gs=d=>{const g=G[guide.id],n=guide.i+d;if(n<0)return;if(n>=g.steps.length){up(o=>({done:o.done.includes(guide.id)?o.done:[...o.done,guide.id]}));if(guide.learning){setGuide({...guide,completed:true,reaction:'celebrate'});return}setGuide(null);return}
  up(o=>({prog:{...o.prog,[guide.id]:Math.max(o.prog[guide.id]||0,guide.i+1)}}));setGuide({...guide,i:n,reaction:guide.learning?(n>guide.i?'happy':'encourage'):guide.reaction})};
 const jumpGuide=index=>{if(!guide)return;up(o=>({prog:{...o.prog,[guide.id]:Math.max(o.prog[guide.id]||0,index)}}));setGuide({...guide,i:index,reaction:guide.learning?'calm':guide.reaction})};
 const reviewGuide=()=>setGuide(g=>g?{...g,i:0,completed:false,reaction:'encourage'}:g);
 const V={home:Home,prayer:Prayer,learn:Learn,quran:Quran,community:Community,questions:Questions}[tab];
 const tabs=[['home','Home'],['prayer','Prayer'],['learn','Learn'],['quran','Quran'],['community','Community'],['questions','Questions']];
 const backdrop=tab==='home'?HOME_BACKGROUND:TAB_BACKGROUNDS[tab],backdropTop=BACKDROP_TOP[tab],showBackdrop=Boolean(backdrop)&&(tab==='home'||!dark);
 return<Ctx.Provider value={c}><View style={{flex:1,backgroundColor:P.bg}}><StatusBar barStyle={tab==='home'?'dark-content':dark?'light-content':'dark-content'}/>
  {showBackdrop&&<Image pointerEvents="none" source={backdrop} resizeMode="cover" style={Platform.OS==='web'?{position:'fixed',top:backdropTop,left:0,width:'100vw',height:'177.68vw',objectFit:'cover'}:{position:'absolute',top:backdropTop,left:0,width:'100%',aspectRatio:768/1365}}/>}
  <ScrollView key={tab} style={{backgroundColor:'transparent'}} contentContainerStyle={{padding:14,paddingTop:ins.top+26,paddingBottom:tab==='questions'?160:100}} showsVerticalScrollIndicator={false}><V/></ScrollView>
  <View style={{position:'absolute',bottom:0,left:0,right:0,flexDirection:'row',backgroundColor:P.bg,borderTopWidth:1,borderColor:P.line,paddingTop:13,paddingBottom:18+ins.bottom}}>
   {tabs.map(t=>{const color=tab===t[0]?P.clay:navMuted;const icon=t[0]==='home'?'home':t[0]==='learn'?'bookmark':t[0]==='quran'?'book-open':t[0]==='community'?'users':'help-circle';return <Pressable key={t[0]} accessibilityRole="tab" accessibilityState={{selected:tab===t[0]}} onPress={()=>setTab(t[0])} style={{flex:1,alignItems:'center',gap:3}}>{t[0]==='prayer'?<View style={{width:20,height:20}}><Feather name="moon" size={20} color={color}/><Feather name="plus" size={8} color={color} style={{position:'absolute',top:-2,right:-2}}/></View>:<Feather name={icon} size={20} color={color}/>}<T style={{fontSize:10,color,fontWeight:tab===t[0]?'500':'400'}}>{t[1]}</T>{tab===t[0]&&<View style={{width:4,height:4,borderRadius:2,backgroundColor:P.clay,marginTop:1}}/>}</Pressable>})}</View>
  {tab==='questions'&&<Pressable accessibilityRole="button" onPress={()=>setQuestionForm(true)} style={{position:'absolute',right:18,bottom:78+ins.bottom,flexDirection:'row',alignItems:'center',gap:8,backgroundColor:P.clay,borderRadius:99,paddingVertical:13,paddingHorizontal:19,shadowColor:'#30231c',shadowOpacity:.2,shadowRadius:8,shadowOffset:{width:0,height:4},elevation:4}}><Ic n="add" s={18} c="#fff"/><T style={{color:'#fff',fontSize:13,fontWeight:'600'}}>Ask a question</T></Pressable>}
  <GuideView guide={guide} gs={gs} jump={jumpGuide} close={()=>setGuide(null)} review={reviewGuide}/>
  <Sheets sheet={sheet} close={()=>setSheet(null)}/>
  <QuestionForm open={questionForm} close={()=>setQuestionForm(false)}/>
 </View></Ctx.Provider>}

/* ---------- Home ---------- */
function Home(){
 const{P,s,now,setTab,openGuide,setSheet}=useContext(Ctx),{next}=pst(s.loc,new Date(now));
 const dark=P.bg===DARK.bg,overlayInk='#26211E',overlayMuted='#362E29',homeMuted=dark?P.mut:'#62564F';
 const m=MODS.filter(x=>!s.done.includes(x))[0],g=G[m||'salah'],day=Math.floor((now-s.first)/864e5)+1,ps=s.prog[m]||0,q=QUOTES[(day-1)%QUOTES.length];
 const idx=(s.done.includes('shahada')?1:0)+(s.done.includes('wudhu')&&s.done.includes('salah')?1:0)+(s.done.includes('words')?1:0);
 const path=[['Shahada','sparkles-outline'],['Essentials','hand-wash-outline'],['Living','home-outline'],['Deeper','book-outline']];
 return<View style={{paddingTop:9,marginHorizontal:2}}>
  <View style={{flexDirection:'row',justifyContent:'space-between'}}><Pressable onPress={()=>setSheet('name')}><T style={{color:'#4B211B',fontWeight:'500',fontSize:11}}>Peace be with you{s.name?`, ${s.name}`:''}</T></Pressable><Label style={{color:overlayInk}}>Day {day}</Label></View>
  <H1 style={{fontSize:27,lineHeight:32,marginTop:5,color:overlayInk}}>Welcome home.</H1>
  <Pressable accessibilityRole="button" accessibilityLabel={`${next.n} at ${fmt(next.t)}, in ${dur(next.t-now)}`} onPress={()=>setTab('prayer')} style={{flexDirection:'row',alignItems:'center',gap:6,alignSelf:'flex-start',marginTop:19,paddingVertical:7,paddingHorizontal:11,borderRadius:99,borderWidth:1,borderColor:P.line,backgroundColor:P.card}}><Ic n="moon-outline" s={15} c={P.clay}/><T style={{fontWeight:'500',fontSize:11}}>{next.n} · {fmt(next.t)}</T><M style={{fontSize:11,color:homeMuted}}>{`in ${dur(next.t-now)}`}</M></Pressable>
  <Pressable onPress={()=>openGuide(m||'salah')}><Card style={{marginTop:16.5,paddingVertical:19,paddingHorizontal:18,shadowColor:'#000',shadowOpacity:.1,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:3}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
    <View style={{flex:1}}><T serif style={{fontSize:15}}>{m?g.title:'Review any step'}</T><M style={{color:homeMuted}}>Today · {g.min} min</M></View>
    <View style={{width:36,height:36,borderRadius:18,backgroundColor:P.clay,alignItems:'center',justifyContent:'center'}}><Ic n="arrow-forward-outline" s={16} c="#fff"/></View></View><Segs n={g.steps.length} f={ps}/></Card></Pressable>
  <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:32}}><Label style={{color:overlayMuted}}>Your path</Label><M style={{color:overlayMuted}}>Step {Math.min(idx+1,4)} of 4</M></View>
  <View style={{flexDirection:'row',marginTop:12,position:'relative'}}><View pointerEvents="none" style={{position:'absolute',top:20,left:'12.5%',right:'12.5%',height:1,backgroundColor:P.line}}/>{path.map((p,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`Open ${p[0]}`} onPress={()=>openGuide(['shahada','wudhu','salah','words'][i])} style={{flex:1,alignItems:'center'}}><View style={{width:40,height:40,borderRadius:20,borderWidth:i===idx?1.2:0,borderColor:i===idx&&P===LIGHT?'#AA7A6B':P.line,backgroundColor:P.bg,alignItems:'center',justifyContent:'center',marginBottom:5}}>{i<idx?<Ic n="checkmark" s={16} c={P.clay}/>:p[1]==='hand-wash-outline'?<MaterialCommunityIcons name={p[1]} size={18} color={i===idx?P.clay:'#B4ADA5'}/>:<Ic n={p[1]} s={16} c={i===idx?P.clay:'#B4ADA5'}/>}</View><M style={{fontSize:10,color:i===idx?overlayInk:overlayMuted,textAlign:'center'}}>{p[0]}</M></Pressable>)}</View>
  <View style={{flexDirection:'row',gap:10,marginTop:27}}>
   {[
    {icon:'chatbubble-outline',title:'Ask anything',subtitle:'Privately',onPress:()=>setTab('questions')},
    {icon:'book-outline',title:'How prayer works',subtitle:'No rush',onPress:()=>openGuide('salah')}
   ].map((item,index)=><Pressable key={item.title} accessibilityRole="button" accessibilityLabel={`${item.title}. ${item.subtitle}`} onPress={item.onPress} style={{flex:1,height:116,borderRadius:21,borderWidth:1,borderColor:P.line,backgroundColor:index===0?P.soft:P.card,padding:12,justifyContent:'space-between'}}>
    <View style={{width:30,height:30,borderRadius:15,backgroundColor:index===0?P.card:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n={item.icon} s={14} c={P.clay}/></View>
    <View style={{flexDirection:'row',alignItems:'center',gap:5}}>
     <View style={{flex:1}}><T serif numberOfLines={1} style={{fontSize:14,lineHeight:18}}>{item.title}</T><M style={{fontSize:10,marginTop:2,color:homeMuted}}>{item.subtitle}</M></View>
     <Ic n="arrow-forward" s={13} c={P.clay}/>
    </View>
   </Pressable>)}
  </View>
  <Card style={{padding:0,overflow:'hidden',marginTop:24,shadowColor:'#30231c',shadowOpacity:.08,shadowRadius:16,shadowOffset:{width:0,height:7},elevation:2}}><Image source={require('./assets/home-welcome-pack-mobile.jpg')} accessibilityLabel="A Qur’an and welcome note in an open gift box" style={{width:'100%',height:222,backgroundColor:P.soft}} resizeMode="cover"/>
   <View style={{padding:16,paddingBottom:21}}><T serif style={{fontStyle:'italic',color:P.clay,fontSize:12}}>Our gift to you</T><T serif style={{fontSize:16,marginVertical:5}}>Your welcome pack</T><M style={{fontSize:12,lineHeight:18,marginBottom:12,color:homeMuted}}>A Qur’an in English, a guided prayer mat and a few gentle guides. Free for you, just £4.95 postage.</M><Btn label={s.order?'Request received':'Order my pack'} onPress={()=>!s.order&&setSheet('order')}/></View></Card>
  <T serif style={{textAlign:'center',fontStyle:'italic',fontSize:12,color:dark?P.mut:'#5F534C',marginTop:34,marginBottom:8,paddingHorizontal:8,lineHeight:18}}>“{q[0]}”</T><Label style={{textAlign:'center',marginBottom:18,color:dark?P.mut:'#5F534C'}}>Qur’an {q[1]}</Label></View>}

/* ---------- Prayer ---------- */
function Prayer(){
 const{P,s,up,now,locate,openGuide}=useContext(Ctx),[pt,setPt]=useState('times'),st=pst(s.loc,new Date(now)),{cur,T:TM}=st,sh=cur||{n:st.next.n},dk=dkey(new Date(now)),did=s.prayed[dk+sh.n];
 const R=86,C=2*Math.PI*R,pr=cur?Math.min(1,(now-cur.s)/(cur.e-cur.s)):0;
 return<View>
  <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
   <Pressable accessibilityRole="button" onPress={()=>locate(true)} style={{flexDirection:'row',alignItems:'center',gap:8,paddingVertical:8,paddingHorizontal:14,borderRadius:99,borderWidth:1,borderColor:P.line,backgroundColor:P.card}}><Ic n="location-outline" s={16} c={P.clay}/><T style={{fontSize:13}}>{s.loc.name}</T><Ic n="chevron-down" s={14} c={P.mut}/></Pressable>
   <Round n="compass-outline" onPress={()=>setPt('qibla')}/>
  </View>
  <Label style={{marginTop:20}}>{new Date(now).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}</Label>
  <H1 style={{fontSize:28,lineHeight:32,marginTop:4,marginBottom:18}}>Let’s prep for prayer</H1>
  <View style={{flexDirection:'row',alignSelf:'flex-start',backgroundColor:P.soft,borderRadius:99,padding:4}}>{[['times','Times'],['qibla','Qibla']].map(x=><Pressable key={x[0]} onPress={()=>setPt(x[0])} style={{paddingVertical:7,paddingHorizontal:16,borderRadius:99,backgroundColor:pt===x[0]?P.card:'transparent'}}><T style={{fontSize:13,color:pt===x[0]?P.ink:P.mut}}>{x[1]}</T></Pressable>)}</View>
  {pt==='qibla'?<Qibla/>:<View>
   <View style={{alignItems:'center',marginTop:20}}>
    <View style={{width:200,height:200,alignItems:'center',justifyContent:'center'}}>
     <Svg width={200} height={200} viewBox="0 0 200 200" style={{position:'absolute'}}><Circle cx="100" cy="100" r={R} stroke={P.line} strokeWidth="2" fill="none"/><Circle cx="100" cy="100" r={R} stroke={P.clay} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray={`${C*pr} ${C}`} rotation="-90" origin="100,100"/></Svg>
     <Label>{cur?'Now':'Next'}</Label><T serif style={{fontSize:26,lineHeight:32}}>{sh.n}</T><M>{cur?`until ${fmt(cur.e)}`:`in ${dur(st.next.t-now)} · ${fmt(st.next.t)}`}</M>
    </View>
    {cur&&<Pressable accessibilityRole="button" onPress={()=>up(o=>({prayed:{...o.prayed,[dk+cur.n]:!o.prayed[dk+cur.n]}}))} style={{flexDirection:'row',gap:8,alignItems:'center',marginTop:10,paddingVertical:10,paddingHorizontal:20,borderRadius:99,borderWidth:1,borderColor:did?P.clay:P.line,backgroundColor:did?P.clay:P.card}}><T style={{fontSize:13,color:did?'#fff':P.ink}}>{did?'Prayed':'I’ve prayed'}</T><Ic n="checkmark" s={16} c={did?'#fff':P.clay}/></Pressable>}
   </View>
   <Card style={{padding:0,overflow:'hidden',marginTop:24}}>
    <View style={{paddingHorizontal:18,paddingTop:16,paddingBottom:6}}><Label>Before you pray</Label></View>
    {[
     {step:'1',title:'Wudu',sub:'Purify before you pray · about 3 min',onPress:()=>openGuide('wudhu'),icon:'water-outline'},
     {step:'2',title:`${sh.n} prayer`,sub:`${RK[sh.n]} rak‘ahs · about ${RK[sh.n]+2} min`,onPress:()=>openGuide('salah',sh.n),icon:'arrow-forward'}
    ].map((item,i)=><Pressable key={item.step} accessibilityRole="button" onPress={item.onPress} style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:18,paddingVertical:14,borderTopWidth:i?1:0,borderColor:P.line}}>
     <View style={{width:26,height:26,borderRadius:13,backgroundColor:i?P.clay:P.soft,alignItems:'center',justifyContent:'center'}}><T style={{fontSize:12,color:i?'#fff':P.clay}}>{item.step}</T></View>
     <View style={{flex:1}}><T style={{fontSize:14,fontWeight:'500'}}>{item.title}</T><M>{item.sub}</M></View>
     {i?<View style={{width:30,height:30,borderRadius:15,backgroundColor:P.clay,alignItems:'center',justifyContent:'center'}}><Ic n={item.icon} s={16} c="#fff"/></View>:<Ic n="chevron-forward" s={18} c={P.mut}/>}
    </Pressable>)}
   </Card>
   <Label style={{marginTop:28,marginBottom:10}}>Today’s prayers</Label>
   <Card style={{padding:6,borderRadius:24,marginTop:0}}>{ORDER.map(n=>{const on=cur?cur.n===n:st.next.n===n;return<View key={n} style={{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:12,paddingVertical:11,borderRadius:20,backgroundColor:on?P.card:'transparent',borderWidth:on?1:0,borderColor:P.line}}>
    <Ic n={n==='Isha'?'moon-outline':'sunny-outline'} s={16} c={on?P.clay:P.mut}/><T style={{flex:1,fontSize:14,color:on?P.ink:P.mut,fontWeight:on?'500':'400'}}>{n}</T><M style={{width:52,textAlign:'right'}}>{RK[n]} rak‘ahs</M><T style={{width:48,textAlign:'right',fontSize:14,color:on?P.clay:P.mut,fontWeight:on?'500':'400'}}>{fmt(TM[n])}</T><View style={{width:8,alignItems:'center'}}>{s.prayed[dk+n]?<Ic n="checkmark" s={13} c={P.clay}/>:on?<View style={{width:5,height:5,borderRadius:3,backgroundColor:P.clay}}/>:null}</View>
   </View>})}</Card>
   <Card style={{flexDirection:'row',alignItems:'center',paddingVertical:14,marginTop:23}}><View style={{flex:1}}><T style={{fontSize:14}}>Adhan reminders</T><M>A soft chime at each prayer</M></View><Switch value={s.rem} onValueChange={v=>up({rem:v})} trackColor={{true:P.clay,false:P.line}}/></Card>
  </View>}</View>}

function Qibla(){
 const{P,s}=useContext(Ctx),[h,setH]=useState(null),[err,setErr]=useState(false),q=qibla(s.loc);
 useEffect(()=>{let sub;(async()=>{try{const{status}=await Location.requestForegroundPermissionsAsync();if(status!=='granted')throw 0;
  sub=await Location.watchHeadingAsync(x=>setH(x.trueHeading>=0?x.trueHeading:x.magHeading))}catch(e){setErr(true)}})();return()=>sub&&sub.remove()},[]);
 const diff=h==null?null:((q-h+540)%360)-180,ok=diff!=null&&Math.abs(diff)<4;
 useEffect(()=>{if(ok)Vibration.vibrate(30)},[ok]);
 return<View style={{alignItems:'center',marginTop:28}}><View style={{width:260,height:260,alignItems:'center',justifyContent:'center'}}>
  <Svg width={260} height={260} viewBox="0 0 200 200" style={{position:'absolute'}}><Circle cx="100" cy="100" r="92" stroke={ok?P.clay:P.line} strokeWidth="3" fill="none"/>
   <SG rotation={-(h||0)} origin="100,100"><SText x="100" y="28" textAnchor="middle" fontSize="14" fill={P.mut}>N</SText><SG rotation={q} origin="100,100"><Circle cx="100" cy="22" r="11" fill={P.clay}/><Path d="M100 50V36" stroke={P.clay} strokeWidth="2"/></SG></SG><Path d="M100 188l-6 10h12z" fill={P.ink}/></Svg>
  <T serif style={{fontSize:44}}>{Math.round(q)}°</T><M>from north</M></View>
  <T serif style={{fontSize:20,marginTop:14,minHeight:28}}>{h==null?'':ok?'You’re facing the qibla':`Turn ${diff>0?'right':'left'} ${Math.round(Math.abs(diff))}°`}</T>
  <M style={{textAlign:'center',marginTop:8,paddingHorizontal:20}}>Mecca is about {distKm(s.loc).toLocaleString()} km from {s.loc.name}. {err?'Compass unavailable. Use the angle above with a map.':'Hold your phone flat and turn until the marker sits at the top.'}</M></View>}

/* ---------- Learn ---------- */
function Learn(){
 const{P,s,openGuide,now,up}=useContext(Ctx),st=pst(s.loc,new Date(now)),pn=(st.cur||st.next).n;
 const[expanded,setExpanded]=useState(null),[topicsOpen,setTopicsOpen]=useState(false);
 const[welcomeBack]=useState(Boolean(s.learnLastSeen&&Date.now()-s.learnLastSeen>=3*864e5));
 useEffect(()=>{up({learnLastSeen:Date.now()})},[up]);
 const total=MODS.reduce((n,m)=>n+G[m].steps.length,0);
 const completed=MODS.reduce((n,m)=>n+(s.done.includes(m)?G[m].steps.length:Math.min(G[m].steps.length,s.prog[m]||0)),0);
 const nextModule=MODS.find(m=>!s.done.includes(m)),allComplete=!nextModule,featured=nextModule||MODS[0];
 const companionExpression=welcomeBack?'welcome':allComplete?'proud':completed?'happy':'calm';
 const companionMessage=welcomeBack?'Welcome back. Pick up wherever you feel ready.':allComplete?'You have explored every lesson. Come back to revisit anything, whenever you like.':completed?`You have taken ${completed} small ${completed===1?'step':'steps'}. We can keep going at your pace.`:'I’m Nuri. We can take each new idea one step at a time.';
 const featuredProgress=allComplete?0:Math.min(G[featured].steps.length-1,s.prog[featured]||0);
 const featureStarted=featuredProgress>0,featureStep=G[featured].steps[featuredProgress];
 const moduleTitle=m=>m==='salah'?'Prayer positions':m==='words'?'Words to say':m==='shahada'?'Shahada':G[m].title;
 const shortTitle={shahada:'Faith',wudhu:'Wudhu',salah:'Prayer',words:'Words'};
 const topics=[
  ['beliefs','Core beliefs in Islam','Tawhid, the six articles of faith, and how belief shapes daily life.'],
  ['character','Islamic character and ethics','Patience, gratitude, honesty, and kindness in the Prophetic example.'],
  ['community','Building your Muslim community','Finding a mosque, Muslim friends, and convert support.'],
  ['dua-and-dhikr','Supplication and remembrance (dua and dhikr)','Simple supplications and remembrance, with meanings and sources.'],
  ['end-of-life-decisions','End-of-life decisions','Islamic perspectives on care, treatment, MAID, and organ donation.'],
  ['family-and-identity','Family and identity','Navigating family conversations, culture, names, and boundaries.'],
  ['fasting','Fasting and Ramadan','Fasting, exemptions, suhoor, iftar, and Eid al-Fitr.'],
  ['five-pillars','The five pillars of Islam','The five practices and what they mean for new Muslims.'],
  ['grief-and-loss','Grief and loss','Islamic guidance on mourning, comfort, and seeking support.'],
  ['halal-living','Halal living','Everyday guidance on food, money, social life, and choices.'],
  ['masjid-and-community','Masjid and community','What to expect at a masjid and how to find a healthy community.'],
  ['menstruation-and-worship','Menstruation and worship: a guide for sisters','Worship during and after a period, with notes on scholarly differences.'],
  ['modesty','Modesty','Clothing, interactions, and growing at a comfortable pace.'],
  ['new-muslim-basics','New Muslim basics','A calm overview of what matters now and what can wait.'],
  ['prayer','Understanding prayer (salah)','The five prayers, their times, and how prayer is performed.'],
  ['prophet-muhammad','Prophet Muhammad and his life story (seerah)','An introduction to the Prophet’s life and example.'],
  ['purification','Purification in Islam','Wudu, ghusl, and common questions about ritual cleanliness.'],
  ['questions-and-doubts','Questions and doubts','Making space for questions without online overload.'],
  ['quran','The Quran: a beginner’s guide','Translations, where to begin, and how to get help with difficult verses.'],
  ['thinking-about-islam','Thinking about Islam?','A gentle first look at Islam and what saying the Shahada involves.'],
  ['why-muslims-differ','Why Muslims differ: schools and labels','Why practices can differ and how to approach those differences.'],
  ['wills-and-inheritance','Wills and inheritance','Muslim wills, inheritance, and Canadian law.']
 ];
 const openTopic=slug=>Linking.openURL(`https://www.revertguide.com/en/topics${slug?`/${slug}`:''}`).catch(()=>Alert.alert('Unable to open topic','Please try again.'));
 return<View style={{paddingTop:4}}>
  <Card style={{marginTop:0,padding:17,borderRadius:23}}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}>
    <View style={{flex:1}}>
     <Label style={{color:P.clay,letterSpacing:1.5}}>Your learning journey</Label>
     <T serif style={{fontSize:26,lineHeight:31,marginTop:5}}>Grow in faith</T>
     <M style={{fontSize:11,lineHeight:16,marginTop:3}}>Small steps, steady growth.</M>
    </View>
    <View style={{alignItems:'flex-end'}}>
     <T serif style={{fontSize:25,lineHeight:29,color:P.clay}}>{completed}<M style={{fontSize:12}}> / {total}</M></T>
     <M style={{fontSize:9,marginTop:1}}>steps complete</M>
    </View>
   </View>
   <LearningCompanion expression={companionExpression} message={companionMessage} size={54} style={{marginTop:14}}/>
   <View style={{flexDirection:'row',gap:6,marginTop:17}}>
    {MODS.map(m=>{
     const progress=s.done.includes(m)?G[m].steps.length:Math.min(G[m].steps.length,s.prog[m]||0);
     return<View key={m} style={{flex:1}}>
      <View style={{height:4,borderRadius:4,backgroundColor:P.line,overflow:'hidden'}}><View style={{height:4,width:`${progress/G[m].steps.length*100}%`,backgroundColor:P.clay}}/></View>
      <M style={{fontSize:8,marginTop:5}}>{shortTitle[m]}</M>
     </View>
    })}
   </View>
  </Card>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:23,marginBottom:9}}>
   <Label>Up next</Label>
   {!allComplete&&featureStarted&&<M style={{fontSize:10}}>{moduleTitle(featured)} · Step {featuredProgress+1}</M>}
  </View>
  <Pressable accessibilityRole="button" accessibilityLabel={`${allComplete?'Review':featureStarted?'Continue':'Begin'} ${moduleTitle(featured)}${featureStarted?`, ${featureStep.t}`:''}`} onPress={()=>openGuide(featured,pn,featuredProgress,true)} style={{minHeight:162,backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:21,overflow:'hidden',padding:10,flexDirection:'row',alignItems:'stretch',gap:13}}>
   <View style={{flex:1,justifyContent:'space-between',paddingVertical:5}}>
    <View>
     <Label style={{color:P.clay,letterSpacing:1}}>{allComplete?'Journey complete':featureStarted?'Continue your path':'A gentle place to start'}</Label>
     <T serif style={{fontSize:19,lineHeight:24,marginTop:8}}>{allComplete?'Every step complete':featureStarted?featureStep.t:featured==='shahada'?'Begin with the Shahada':G[featured].title}</T>
     <M style={{fontSize:10,lineHeight:15,marginTop:5}}>{allComplete?`${total} steps completed · review any time`:featureStarted?`${Math.max(1,Math.ceil(G[featured].min/G[featured].steps.length))} min · continue where you left off`:`${G[featured].steps.length} short steps · about ${G[featured].min} min`}</M>
    </View>
    <View style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:6,backgroundColor:P.clay,borderRadius:99,paddingVertical:8,paddingHorizontal:13}}>
     <T style={{fontSize:11,color:'#fff',fontWeight:'600'}}>{allComplete?'Review':featureStarted?'Continue':'Begin'}</T><Ic n="arrow-forward" s={13} c="#fff"/>
    </View>
   </View>
   <Image source={require('./assets/learning-quran-corner-mobile.jpg')} accessibilityLabel="An open Qur’an on a wooden stand in a sunlit reading corner" style={{width:112,height:140,alignSelf:'center',borderRadius:16,backgroundColor:P.soft}} resizeMode="cover"/>
  </Pressable>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:25,marginBottom:4}}>
   <T serif style={{fontSize:21}}>Your path</T><M style={{fontSize:10}}>4 modules</M>
  </View>
  <M style={{fontSize:11,lineHeight:16,marginBottom:11}}>Open a module to see each step.</M>
  <View style={{gap:9}}>
   {MODS.map((m,index)=>{
    const g=G[m],done=s.done.includes(m),progress=done?g.steps.length:Math.min(g.steps.length,s.prog[m]||0),isOpen=expanded===m,circumference=2*Math.PI*15;
    return <Card key={m} style={{padding:0,marginTop:0,borderRadius:19,overflow:'hidden'}}>
     <Pressable accessibilityRole="button" accessibilityState={{expanded:isOpen}} onPress={()=>setExpanded(isOpen?null:m)} style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:14,paddingVertical:13}}>
      <View style={{width:38,height:38,alignItems:'center',justifyContent:'center'}}>
       <Svg width={38} height={38} viewBox="0 0 38 38" style={{position:'absolute'}}><Circle cx="19" cy="19" r="15" stroke={P.line} strokeWidth="2" fill="none"/><Circle cx="19" cy="19" r="15" stroke={P.clay} strokeWidth="2" fill="none" strokeLinecap="round" strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={circumference*(1-progress/g.steps.length)} rotation="-90" origin="19,19"/></Svg>
       {done?<Ic n="checkmark" s={15} c={P.clay}/>:<T style={{fontSize:10,fontWeight:'600',color:P.clay}}>{String(index+1).padStart(2,'0')}</T>}
      </View>
      <View style={{flex:1}}>
       <T style={{fontSize:14,fontWeight:'500'}}>{moduleTitle(m)}</T>
       <M style={{fontSize:10,marginTop:2}}>{done?'Complete':progress?`${progress} of ${g.steps.length} steps complete`:`${g.steps.length} short steps · about ${g.min} min`}</M>
      </View>
      <Ic n={isOpen?'chevron-up':'chevron-down'} s={16} c={P.mut}/>
     </Pressable>
     {isOpen&&<View style={{paddingLeft:64,paddingRight:14,paddingBottom:11}}>
      {g.steps.map((step,i)=>{
       const complete=done||i<progress,isNext=!done&&i===progress;
       return <Pressable key={step.t} accessibilityRole="button" onPress={()=>openGuide(m,pn,i,true)} style={{minHeight:35,flexDirection:'row',alignItems:'center',gap:8,borderTopWidth:i?1:0,borderColor:P.line}}>
        <T style={{flex:1,fontSize:11,color:isNext?P.clay:P.mut}}>{step.t}</T>
        {complete?<Ic n="checkmark" s={13} c="#68816B"/>:isNext?<M style={{fontSize:9,color:P.clay}}>Next</M>:null}
       </Pressable>
      })}
     </View>}
    </Card>
   })}
  </View>
  <Pressable accessibilityRole="button" accessibilityState={{expanded:topicsOpen}} onPress={()=>setTopicsOpen(!topicsOpen)} style={{flexDirection:'row',alignItems:'center',gap:12,marginTop:20,borderRadius:19,borderWidth:1,borderColor:P.line,backgroundColor:P.card,padding:14}}>
   <View style={{width:40,height:40,borderRadius:14,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n="compass-outline" s={19} c={P.clay}/></View>
   <View style={{flex:1}}><T style={{fontSize:14,fontWeight:'500'}}>Explore topics</T><M style={{fontSize:10,marginTop:2}}>Guides for every part of your journey</M></View>
   <View style={{alignItems:'flex-end',gap:3}}><M style={{fontSize:9}}>{topics.length} guides</M><Ic n={topicsOpen?'chevron-up':'chevron-down'} s={15} c={P.mut}/></View>
  </Pressable>
  {topicsOpen&&<Card style={{paddingVertical:0,paddingHorizontal:13,marginTop:9,borderRadius:19}}>
   {topics.map(([slug,title,description],i)=><Pressable key={slug} accessibilityRole="link" onPress={()=>openTopic(slug)} style={{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:11,borderTopWidth:i?1:0,borderColor:P.line}}>
    <View style={{width:30,height:30,borderRadius:10,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n="book-outline" s={15} c={P.clay}/></View>
    <View style={{flex:1}}><T style={{fontSize:12,fontWeight:'500'}}>{title}</T><M style={{fontSize:10,lineHeight:14,marginTop:2}}>{description}</M></View><Ic n="open-outline" s={15} c={P.mut}/>
   </Pressable>)}
   <Pressable accessibilityRole="link" onPress={()=>openTopic('')} style={{paddingVertical:13,alignItems:'center',borderTopWidth:1,borderColor:P.line}}><T style={{fontSize:12,color:P.clay,fontWeight:'600'}}>Visit all Revert Guide topics</T></Pressable>
  </Card>}
  <M style={{textAlign:'center',marginTop:18,paddingHorizontal:10,marginBottom:8}}>Small differences between schools of thought are normal. Follow what your local mosque teaches.</M>
 </View>}

function QuranStoryCard({story,variant,onPress}){
 const{P}=useContext(Ctx);
 const base={borderRadius:22,overflow:'hidden',backgroundColor:P.card,borderColor:P.line,borderWidth:1};
 if(variant==='featured')return<Pressable accessibilityRole="button" accessibilityLabel={`Read the story of ${story.title}`} onPress={onPress} style={[base,{height:242,padding:10,flexDirection:'row',alignItems:'stretch',gap:8}]}>
  <View style={{flex:1,paddingHorizontal:10,paddingVertical:12,justifyContent:'space-between'}}>
   <View>
    <View style={{alignSelf:'flex-start',backgroundColor:P.soft,borderRadius:8,paddingHorizontal:9,paddingVertical:5,marginBottom:11}}><Label style={{color:P.clay,letterSpacing:1}}>New</Label></View>
    <T serif style={{fontSize:22,lineHeight:25}}>{story.title}</T>
    <M style={{fontSize:11,marginTop:8}}>{story.meta}</M>
   </View>
   <View style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:7,backgroundColor:P.clay,borderRadius:99,paddingVertical:10,paddingHorizontal:15}}>
    <T style={{fontSize:12,color:'#fff',fontWeight:'600'}}>Read</T><Ic n="arrow-forward" s={14} c="#fff"/>
   </View>
  </View>
  <Image source={story.image} accessibilityLabel={`${story.title} story illustration`} style={{width:'48%',height:'100%',borderRadius:17,backgroundColor:P.soft}} resizeMode="cover"/>
 </Pressable>;
 if(variant==='wide')return<Pressable accessibilityRole="button" accessibilityLabel={`Read the story of ${story.title}`} onPress={onPress} style={[base,{minHeight:122,padding:10,flexDirection:'row',alignItems:'center',gap:13}]}>
  <Image source={story.image} accessibilityLabel={`${story.title} story illustration`} style={{width:98,height:100,borderRadius:17,backgroundColor:P.soft}} resizeMode="cover"/>
  <View style={{flex:1,justifyContent:'center'}}>
   <Label style={{color:P.clay,letterSpacing:1.4,marginBottom:5}}>{story.badge}</Label>
   <T serif style={{fontSize:18,lineHeight:22}}>{story.title}</T>
   <M style={{fontSize:10,marginTop:6}}>{story.meta}</M>
  </View>
  <View style={{width:42,height:42,borderRadius:21,borderWidth:1,borderColor:P.line,alignItems:'center',justifyContent:'center'}}><Ic n="arrow-forward" s={17} c={P.ink}/></View>
 </Pressable>;
 return<Pressable accessibilityRole="button" accessibilityLabel={`Read the story of ${story.title}`} onPress={onPress} style={[base,{height:236,padding:8}]}>
  <Image source={story.image} accessibilityLabel={`${story.title} story illustration`} style={{width:'100%',height:130,borderRadius:16,backgroundColor:P.soft}} resizeMode="cover"/>
  <View style={{flex:1,justifyContent:'space-between',paddingHorizontal:6,paddingTop:9,paddingBottom:5}}>
   <T serif style={{fontSize:17,lineHeight:21}}>{story.title}</T>
   <M style={{fontSize:10}}>{story.meta}</M>
  </View>
 </Pressable>
}

function QuranDuaCard({dua,onPress}){
 const{P}=useContext(Ctx);
 return<Pressable accessibilityRole="button" accessibilityLabel={`${dua.title}. Open supplication`} onPress={onPress} style={{minHeight:108,borderRadius:20,backgroundColor:P.card,borderColor:P.line,borderWidth:1,paddingVertical:12,paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:12}}>
  <View style={{flex:1,justifyContent:'center',gap:8}}>
   <Label style={{fontSize:8,letterSpacing:1,color:P.clay}}>{dua.category}</Label>
   <T numberOfLines={2} serif style={{fontSize:15,lineHeight:19}}>{dua.title}</T>
  </View>
  <View style={{flex:1,borderLeftWidth:1,borderColor:P.line,paddingLeft:12,justifyContent:'center'}}>
   <T numberOfLines={3} style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:17,lineHeight:25,textAlign:'right',writingDirection:'rtl'}}>{dua.cardAr||dua.ar}</T>
  </View>
  <Ic n="arrow-forward" s={14} c={P.mut}/>
 </Pressable>
}

function Quran(){
 const{P,s,up}=useContext(Ctx),[readOpen,setReadOpen]=useState(true),[meaningVisible,setMeaningVisible]=useState(true),[story,setStory]=useState(null),[storiesExpanded,setStoriesExpanded]=useState(false),[playing,setPlaying]=useState(false),[duaFilter,setDuaFilter]=useState('All'),[selectedDua,setSelectedDua]=useState(null);
 const verseIndex=Math.max(0,Math.min(FATIHA.length-1,s.quranVerse||0)),verse=FATIHA[verseIndex],bookmarks=s.quranBookmarks||[],bookmarked=bookmarks.includes(verseIndex);
 const tafseerProgress=Math.max(1,Math.min(QURAN_TAFSEER.length,s.quranTafseerProgress||1)),tafseerIndex=Math.min(tafseerProgress,QURAN_TAFSEER.length-1),tafseer=QURAN_TAFSEER[tafseerIndex],tafseerDone=tafseerProgress===QURAN_TAFSEER.length;
 const visibleDuas=QURAN_DUAS.filter(dua=>duaFilter==='All'||dua.category===duaFilter);
 const changeVerse=delta=>up({quranVerse:Math.max(0,Math.min(FATIHA.length-1,verseIndex+delta))});
 const toggleBookmark=()=>up(o=>{const current=o.quranBookmarks||[],next=current.includes(verseIndex)?current.filter(index=>index!==verseIndex):[...current,verseIndex];return{quranBookmarks:next}});
 const playVerse=()=>{Speech.stop();Speech.speak(verse.ar,{language:'ar-SA',rate:.75})};
 const playTafseer=()=>{
  if(playing){Speech.stop();setPlaying(false);return}
  setPlaying(true);
  Speech.speak(tafseer.text,{language:'en',rate:.92,onDone:()=>{setPlaying(false);if(!tafseerDone)up({quranTafseerProgress:Math.min(QURAN_TAFSEER.length,tafseerIndex+1)})},onStopped:()=>setPlaying(false),onError:()=>{setPlaying(false);Alert.alert('Audio unavailable','Please try the reflection again.') }});
 };
 useEffect(()=>()=>{Speech.stop()},[]);
 return<View style={{paddingTop:7,marginHorizontal:2}}>
  <T serif style={{fontStyle:'italic',color:P.clay,fontSize:15,marginBottom:1}}>A little each day</T>
  <H1 style={{fontSize:28,lineHeight:34,marginTop:0}}>The Magnificent Quran</H1>
  <Card style={{padding:14,marginTop:17,borderRadius:21}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
    <Pressable accessibilityRole="button" accessibilityLabel={bookmarked?'Remove verse bookmark':'Bookmark this verse'} onPress={toggleBookmark} style={{width:42,height:42,borderRadius:21,borderWidth:1,borderColor:P.line,alignItems:'center',justifyContent:'center'}}>
     <Ic n={bookmarked?'bookmark':'bookmark-outline'} s={17} c={P.clay}/>
    </Pressable>
    <View style={{flex:1}}><T serif style={{fontSize:17}}>Al-Fātiḥah</T><M style={{fontSize:11}}>Verse {verseIndex+1} of {FATIHA.length}</M></View>
    <Pressable accessibilityRole="button" accessibilityLabel="Continue to next verse" accessibilityState={{disabled:verseIndex===FATIHA.length-1}} disabled={verseIndex===FATIHA.length-1} onPress={()=>changeVerse(1)} style={{width:42,height:42,borderRadius:21,backgroundColor:P.clay,alignItems:'center',justifyContent:'center',opacity:verseIndex===FATIHA.length-1?0.55:1}}>
     <Ic n="arrow-forward" s={18} c="#fff"/>
    </Pressable>
   </View>
   <View style={{flexDirection:'row',gap:5,marginTop:15}}>{FATIHA.map((_,index)=><Pressable key={index} accessibilityRole="button" accessibilityLabel={`Go to verse ${index+1}`} onPress={()=>up({quranVerse:index})} style={{height:4,flex:1,borderRadius:4,backgroundColor:index<=verseIndex?P.clay:P.line}}/>)}</View>
  </Card>

  <Label style={{marginTop:27,marginBottom:9}}>Read</Label>
  <Card style={{padding:0,marginTop:0,borderRadius:21,overflow:'hidden'}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:14,paddingVertical:13}}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:readOpen}} onPress={()=>setReadOpen(value=>!value)} style={{flex:1}}>
     <T serif style={{fontSize:16}}>Al-Fātiḥah</T><M style={{fontSize:10,marginTop:2}}>7 verses</M>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={readOpen?'Collapse Al-Fātiḥah':'Expand Al-Fātiḥah'} onPress={()=>setReadOpen(value=>!value)} hitSlop={8}><Ic n={readOpen?'chevron-up':'chevron-down'} s={15} c={P.mut}/></Pressable>
   </View>
   {readOpen&&<View style={{borderTopWidth:1,borderColor:P.line,paddingHorizontal:16,paddingTop:19,paddingBottom:15,alignItems:'center'}}>
    <Label style={{color:P.clay,letterSpacing:1.6}}>Verse {verseIndex+1}</Label>
    <T style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:verse.ar.length>55?24:31,lineHeight:verse.ar.length>55?44:52,textAlign:'center',writingDirection:'rtl',marginTop:7}}>{verse.ar}</T>
    {meaningVisible&&<>
     <T style={{fontFamily:SERIF,fontStyle:'italic',fontSize:12,textAlign:'center',marginTop:0,color:P.mut}}>{verse.tr}</T>
     <T style={{fontFamily:SERIF,fontSize:14,lineHeight:21,textAlign:'center',marginTop:7,paddingHorizontal:5}}>{verse.en}</T>
    </>}
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5,marginTop:17,marginBottom:14}}>{FATIHA.map((_,index)=><Pressable key={index} accessibilityRole="button" accessibilityLabel={`Select verse ${index+1}`} onPress={()=>up({quranVerse:index})} hitSlop={5} style={{paddingVertical:5,paddingHorizontal:1}}><View style={{height:6,width:index===verseIndex?17:6,borderRadius:4,backgroundColor:index===verseIndex?P.clay:P.line}}/></Pressable>)}</View>
    <View style={{width:'100%',flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}>
     <Pressable accessibilityRole="button" onPress={()=>setMeaningVisible(value=>!value)} style={{backgroundColor:P.soft,borderRadius:99,paddingVertical:8,paddingHorizontal:12}}><T style={{fontSize:10,color:P.ink}}>{meaningVisible?'Hide meaning':'Show meaning'}</T></Pressable>
     <View style={{flexDirection:'row',alignItems:'center',gap:7}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Previous verse" accessibilityState={{disabled:verseIndex===0}} disabled={verseIndex===0} onPress={()=>changeVerse(-1)} style={{width:34,height:34,borderRadius:17,borderWidth:1,borderColor:P.line,alignItems:'center',justifyContent:'center',opacity:verseIndex===0 ? 0.45 : 1}}><Ic n="arrow-back" s={15} c={P.ink}/></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Listen to verse in Arabic" onPress={playVerse} style={{width:34,height:34,borderRadius:17,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n="play" s={13} c={P.ink}/></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Next verse" accessibilityState={{disabled:verseIndex===FATIHA.length-1}} disabled={verseIndex===FATIHA.length-1} onPress={()=>changeVerse(1)} style={{width:34,height:34,borderRadius:17,borderWidth:1,borderColor:P.line,alignItems:'center',justifyContent:'center',opacity:verseIndex===FATIHA.length-1 ? 0.45 : 1}}><Ic n="arrow-forward" s={15} c={P.ink}/></Pressable>
     </View>
    </View>
   </View>}
  </Card>

  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:27,marginBottom:9}}>
   <Label>Reflect</Label>
  </View>
  <View style={{height:222,borderRadius:21,overflow:'hidden',backgroundColor:P.soft}}>
   <Image source={require('./assets/quran-ayah-reflection-bg-mobile.jpg')} accessibilityLabel="Sunlit mountain valley at dawn" style={{position:'absolute',width:'100%',height:'100%'}} resizeMode="cover"/>
   <View pointerEvents="none" style={{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(7,14,24,.24)'}}/>
   <View style={{flex:1,padding:14,justifyContent:'space-between'}}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
     <View style={{backgroundColor:'rgba(16,24,32,.82)',borderRadius:99,paddingHorizontal:10,paddingVertical:6}}><Label style={{color:'#fff',letterSpacing:1}}>Ayah of the day</Label></View>
     <Pressable accessibilityRole="button" accessibilityLabel={s.quranAyahSaved?'Unsave ayah':'Save ayah'} onPress={()=>up({quranAyahSaved:!s.quranAyahSaved})} style={{width:32,height:32,borderRadius:16,backgroundColor:'rgba(16,24,32,.82)',alignItems:'center',justifyContent:'center'}}><Ic n={s.quranAyahSaved?'heart':'heart-outline'} s={15} c="#fff"/></Pressable>
    </View>
    <View>
     <T style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:25,lineHeight:39,textAlign:'right',writingDirection:'rtl',color:'#fff',textShadowColor:'rgba(0,0,0,.6)',textShadowRadius:5,textShadowOffset:{width:0,height:1}}}>فَإِنَّ مَعَ الْعُسْرِ يُسْرًا</T>
     <T serif style={{fontStyle:'italic',color:'#fff',fontSize:13,marginTop:2,textShadowColor:'rgba(0,0,0,.6)',textShadowRadius:4,textShadowOffset:{width:0,height:1}}}>“With hardship comes ease.”</T>
     <Label style={{color:'#fff',textAlign:'right',marginTop:7,textShadowColor:'rgba(0,0,0,.6)',textShadowRadius:4,textShadowOffset:{width:0,height:1}}}>Ash-Sharḥ 94:5</Label>
    </View>
   </View>
  </View>

  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:27,marginBottom:9}}>
   <Label>Stories</Label>
   <Pressable accessibilityRole="button" onPress={()=>setStoriesExpanded(value=>!value)}><M style={{fontSize:10,color:P.clay}}>{storiesExpanded?'Show less':'See all'}</M></Pressable>
  </View>
  <QuranStoryCard story={QURAN_STORIES[0]} variant="featured" onPress={()=>setStory(QURAN_STORIES[0])}/>
  <View style={{flexDirection:'row',gap:10,marginTop:10}}>
   <View style={{flex:1}}><QuranStoryCard story={QURAN_STORIES[1]} variant="tile" onPress={()=>setStory(QURAN_STORIES[1])}/></View>
   <View style={{flex:1}}><QuranStoryCard story={QURAN_STORIES[2]} variant="tile" onPress={()=>setStory(QURAN_STORIES[2])}/></View>
  </View>
  <View style={{marginTop:10}}><QuranStoryCard story={QURAN_STORIES[3]} variant="wide" onPress={()=>setStory(QURAN_STORIES[3])}/></View>
  {storiesExpanded&&<Card style={{paddingVertical:2,paddingHorizontal:13,borderRadius:17}}>
   {QURAN_STORIES.map((item,index)=><Pressable key={item.id} accessibilityRole="button" onPress={()=>setStory(item)} style={{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:11,borderTopWidth:index?1:0,borderColor:P.line}}>
    <View style={{width:30,height:30,borderRadius:10,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n="book-outline" s={15} c={P.clay}/></View>
    <View style={{flex:1}}><T style={{fontSize:12,fontWeight:'500'}}>{item.title}</T><M style={{fontSize:10,marginTop:2}}>{item.reference}</M></View>
    <Ic n="chevron-forward" s={14} c={P.mut}/>
   </Pressable>)}
  </Card>}

  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:27,marginBottom:4}}>
   <T serif style={{fontSize:22}}>Duas</T><M style={{fontSize:10}}>{visibleDuas.length} duas</M>
  </View>
  <M style={{fontSize:11,lineHeight:16,marginBottom:12}}>Short duas for everyday moments.</M>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,marginBottom:12}}>
   {QURAN_DUA_CATEGORIES.map(category=>{
    const active=duaFilter===category;
    return<Pressable key={category} accessibilityRole="button" accessibilityState={{selected:active}} onPress={()=>setDuaFilter(category)} style={{borderRadius:99,paddingVertical:9,paddingHorizontal:14,backgroundColor:active?P.dk:P.card,borderWidth:1,borderColor:active?P.dk:P.line}}>
     <T style={{fontSize:11,color:active?P.dkt:P.mut}}>{category}</T>
    </Pressable>
   })}
  </ScrollView>
  <View style={{gap:9}}>
   {visibleDuas.map(dua=><QuranDuaCard key={dua.id} dua={dua} onPress={()=>setSelectedDua(dua)}/>)}
  </View>

  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:27,marginBottom:9}}>
   <Label>Tafseer</Label><M style={{fontSize:10}}>{tafseerProgress} of {QURAN_TAFSEER.length}</M>
  </View>
  <Card style={{padding:16,marginTop:0,borderRadius:20,backgroundColor:P.clay,borderColor:P.clay}}>
   <Label style={{color:'#F4D6B0',letterSpacing:1.3}}>{tafseerDone?'Revisit':'Up next'} · Verse {tafseerIndex+1}</Label>
   <T serif style={{fontSize:20,lineHeight:25,color:'#fff',marginTop:7}}>{tafseer.title}</T>
   <M style={{fontSize:11,lineHeight:17,color:'#F7E9E0',marginTop:4}}>{tafseer.text}</M>
   <View style={{flexDirection:'row',alignItems:'center',gap:10,marginTop:13}}>
    <Pressable accessibilityRole="button" accessibilityLabel={playing?'Stop reflection':'Play reflection'} onPress={playTafseer} style={{width:36,height:36,borderRadius:18,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'}}><Ic n={playing?'pause':'play'} s={15} c={P.clay}/></Pressable>
    <View style={{flex:1,height:3,borderRadius:3,backgroundColor:'#ffffff4D',overflow:'hidden'}}><View style={{height:3,width:`${tafseerDone?100:tafseerProgress/QURAN_TAFSEER.length*100}%`,backgroundColor:'#fff'}}/></View>
    <M style={{fontSize:10,color:'#fff'}}>1 min</M>
   </View>
  </Card>
  <M style={{fontSize:10,lineHeight:15,textAlign:'center',marginTop:10,marginBottom:8,paddingHorizontal:8}}>A gentle introduction to the meaning. For deeper tafseer, learn with a trusted teacher.</M>
  <Sheet open={!!story} onClose={()=>setStory(null)}>
   {story&&<>
    <Image source={story.image} accessibilityLabel={`${story.title} story illustration`} resizeMode="cover" style={{width:'100%',height:150,borderRadius:18,backgroundColor:P.soft}}/>
    <Label style={{color:P.clay}}>{story.reference}</Label>
    <T serif style={{fontSize:23,lineHeight:28}}>{story.title}</T>
    <M style={{fontSize:13,lineHeight:20}}>{story.description}</M>
    <Btn label="Close story" onPress={()=>setStory(null)}/>
   </>}
  </Sheet>
  <Sheet open={!!selectedDua} onClose={()=>setSelectedDua(null)}>
   {selectedDua&&<>
    <Label style={{color:P.clay}}>{selectedDua.category}</Label>
    <T serif style={{fontSize:22,lineHeight:27}}>{selectedDua.title}</T>
    <T style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:selectedDua.ar.length>100?23:29,lineHeight:selectedDua.ar.length>100?39:45,textAlign:'center',writingDirection:'rtl',paddingVertical:7}}>{selectedDua.ar}</T>
    <T style={{fontFamily:SERIF,fontStyle:'italic',fontSize:12,lineHeight:19,textAlign:'center',color:P.mut}}>{selectedDua.tr}</T>
    <T serif style={{fontSize:15,lineHeight:22}}>{selectedDua.en}</T>
    <M style={{fontSize:12,lineHeight:18}}>{selectedDua.context}</M>
    <View style={{borderTopWidth:1,borderColor:P.line,paddingTop:10}}>
     <Label style={{marginBottom:4}}>Source</Label><M style={{fontSize:11}}>{selectedDua.source}</M>
    </View>
    <Btn label="Close dua" onPress={()=>setSelectedDua(null)}/>
   </>}
  </Sheet>
 </View>
}

/* ---------- Community (placeholder content: swap EVENTS/CLASSES for your backend) ---------- */
const nd=wd=>{const d=new Date(),k=(wd-d.getDay()+7)%7;d.setDate(d.getDate()+(k||7));return d};
function Community(){
 const{P,s,up}=useContext(Ctx),[f,setF]=useState('All'),ok=a=>f==='All'||a===f,rs=k=>up(o=>({rsvp:{...o.rsvp,[k]:!o.rsvp[k]}}));
 const ev=[{id:'e1',d:nd(0),aud:'Sisters',t:'Sisters 5K walk',w:'9:30am · Walthamstow Marshes'},{id:'e2',d:nd(2),aud:'Everyone',t:'Café open afternoon',w:'12:00pm–5:00pm · The centre, Leyton'},{id:'e3',d:nd(4),aud:'Online',t:'Qur’an reflection circle',w:'7:30pm · Online'},{id:'e4',d:nd(3),aud:'Brothers',t:'Brothers’ football',w:'8:00pm · Leyton Leisure'}].sort((a,b)=>a.d-b.d).filter(e=>ok(e.aud));
 const cl=[{id:'c1',aud:'Sisters',t:'Beginners Qur’an',w:'Sun · 12:30–1:30pm',m:'Sisters only · 8-week course · £50',book:1},{id:'c2',aud:'Sisters',t:'Tafseer of the Qur’an',w:'Tue · 10:00–11:00am',m:'Sisters only · Free'},{id:'c3',aud:'Brothers',t:'Islam basics',w:'Wed · 7:00–8:00pm',m:'Brothers only · Free'}].filter(c=>ok(c.aud));
 const Tag=({x,accent})=><View style={{backgroundColor:accent?P.soft:P.bg,borderRadius:99,paddingHorizontal:8,paddingVertical:3,marginRight:6}}><T style={{fontSize:9,color:accent?P.clay:P.mut}}>{x}</T></View>;
 const friday=nd(5),audiences=['All','Sisters','Brothers','Online'];
 return<View style={{paddingTop:8,marginHorizontal:2}}>
  <T serif style={{fontStyle:'italic',color:P.clay,fontSize:17,marginBottom:3}}>Come along.</T>
  <H1 style={{fontSize:27,lineHeight:32,marginTop:0,marginBottom:17}}>You’re never on your own.</H1>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,marginBottom:18}}>
   {audiences.map(x=><Pressable key={x} accessibilityRole="button" accessibilityState={{selected:f===x}} onPress={()=>setF(x)} style={{paddingVertical:7,paddingHorizontal:13,borderRadius:99,borderWidth:1,borderColor:f===x?P.clay:P.mut,backgroundColor:f===x?P.clay:P.bg}}>
    <T style={{fontSize:11,color:f===x?'#fff':P.ink}}>{x}</T>
   </Pressable>)}
  </ScrollView>
  {f==='All'&&<Card style={{padding:0,overflow:'hidden',marginTop:0,borderRadius:18}}>
   <View style={{height:220,overflow:'hidden',justifyContent:'flex-start',backgroundColor:P.soft}}>
    <Image source={require('./assets/community-featured-social-separate-groups-card.jpg')} accessibilityLabel="Women and men sharing tea at separate tables in a welcoming community space" style={{position:'absolute',width:'100%',height:'100%'}} resizeMode="cover"/>
    <View style={{alignSelf:'flex-start',backgroundColor:P.card,borderRadius:99,paddingVertical:5,paddingHorizontal:10,margin:12}}><T style={{fontSize:9}}>Everyone welcome</T></View>
   </View>
   <View style={{padding:14}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:6}}><M style={{fontSize:10}}>{friday.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})} · 7:00pm</M><M style={{fontSize:10}}>·</M><T style={{fontSize:10,color:P.clay}}>Free</T></View>
    <T serif style={{fontSize:20,marginTop:4,marginBottom:3}}>Friday social & tea</T>
    <M style={{fontSize:11,lineHeight:17}}>A relaxed evening at the centre in Leyton. Come as you are, stay as long as you like.</M>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:13}}>
     <View style={{flexDirection:'row',alignItems:'center'}}>
      {['#9A6E5F','#687F70','#C19A5B'].map(color=><View key={color} style={{width:22,height:22,borderRadius:11,backgroundColor:color,borderWidth:2,borderColor:P.card,marginRight:-6,alignItems:'center',justifyContent:'center'}}><Ic n="person" s={10} c="#fff"/></View>)}
      <M style={{fontSize:10,marginLeft:12}}>{s.rsvp.fri?25:24} going</M>
     </View>
     <Pressable accessibilityRole="button" onPress={()=>rs('fri')} style={{backgroundColor:P.clay,borderRadius:99,paddingVertical:9,paddingHorizontal:15}}>
      <T style={{fontSize:10,color:'#fff',fontWeight:'600'}}>{s.rsvp.fri?'You’re going':'I’ll come'}</T>
     </Pressable>
    </View>
   </View>
  </Card>}
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:25,marginBottom:4}}>
   <T serif style={{fontSize:22}}>This month</T>
   <Pressable accessibilityRole="button" onPress={()=>setF('All')} style={{borderRadius:99,borderWidth:1,borderColor:P.mut,paddingVertical:6,paddingHorizontal:11}}>
    <T style={{fontSize:9}}>All events</T>
   </Pressable>
  </View>
  {ev.map(e=><Pressable key={e.id} accessibilityRole="button" accessibilityLabel={`${s.rsvp[e.id]?'You’re going to':'RSVP to'} ${e.t}`} onPress={()=>rs(e.id)}>
   <Card style={{padding:0,marginTop:8,borderRadius:14,flexDirection:'row',alignItems:'stretch',overflow:'hidden'}}>
    <View style={{width:60,backgroundColor:P.clay,alignItems:'center',justifyContent:'center',paddingVertical:7}}>
     <T style={{color:'#fff',fontSize:9,fontWeight:'600'}}>{e.d.toLocaleDateString('en-GB',{weekday:'short'}).toUpperCase()}</T>
     <T serif style={{color:'#fff',fontSize:22,lineHeight:25}}>{String(e.d.getDate()).padStart(2,'0')}</T>
     <T style={{color:'#ffffffcc',fontSize:9}}>{e.d.toLocaleDateString('en-GB',{month:'short'}).toUpperCase()}</T>
    </View>
    <View style={{flex:1,paddingHorizontal:12,paddingVertical:10,justifyContent:'center'}}>
     <View style={{flexDirection:'row',alignItems:'center',marginBottom:4}}><Tag x={e.aud==='Everyone'||e.aud==='Online'?e.aud:`${e.aud} only`}/><Tag x="Free" accent/></View>
     <T serif style={{fontSize:14}}>{e.t}</T><M style={{fontSize:10,marginTop:2}}>{e.w}</M>
     {s.rsvp[e.id]&&<M style={{fontSize:9,color:P.clay,marginTop:2}}>You’re going</M>}
    </View>
   </Card>
  </Pressable>)}
  <T serif style={{fontSize:22,marginTop:27,marginBottom:4}}>Classes this week</T>
  <Card style={{paddingVertical:0,paddingHorizontal:13,marginTop:8,borderRadius:16}}>
   {cl.map((c,i)=><View key={c.id} style={{flexDirection:'row',alignItems:'center',paddingVertical:12,borderTopWidth:i?1:0,borderColor:P.line}}>
    <View style={{flex:1}}><M style={{fontSize:10}}>{c.w}</M><T style={{fontSize:13,fontWeight:'500',marginVertical:2}}>{c.t}</T><M style={{fontSize:10}}>{c.m}</M></View>
    {c.book?<Chip label={s.rsvp[c.id]?'Booked':'Book'} on={!s.rsvp[c.id]} onPress={()=>rs(c.id)}/>:<T style={{fontSize:10,color:P.mut}}>Just come along</T>}
   </View>)}
  </Card>
 </View>}

/* ---------- Common questions ---------- */
function Questions(){
  const{P}=useContext(Ctx),[search,setSearch]=useState(''),[category,setCategory]=useState('All'),[questions,setQuestions]=useState([]),[loading,setLoading]=useState(true),[loadError,setLoadError]=useState(''),[reload,setReload]=useState(0),[selectedId,setSelectedId]=useState(null),[detail,setDetail]=useState(null),[detailError,setDetailError]=useState(''),[detailLoading,setDetailLoading]=useState(false);
  useEffect(()=>{
   let active=true;
   const timer=setTimeout(async()=>{
    if(!supabaseConfigured){setLoading(false);return}
    setLoading(true);setLoadError('');
    try{const rows=await listCommunityQuestions({search,category});if(active)setQuestions(rows)}
    catch(error){if(active)setLoadError(error instanceof Error?error.message:'Unable to load questions. Please try again.')}
    finally{if(active)setLoading(false)}
   },220);
   return()=>{active=false;clearTimeout(timer)}
  },[search,category,reload]);
  useEffect(()=>{
   let active=true;
   if(!selectedId){setDetail(null);setDetailError('');return()=>{active=false}}
   setDetail(null);setDetailError('');setDetailLoading(true);
   getCommunityQuestion(selectedId)
    .then(value=>{if(active)setDetail(value)})
    .catch(error=>{if(active)setDetailError(error instanceof Error?error.message:'Unable to load this question. Please try again.')})
    .finally(()=>{if(active)setDetailLoading(false)});
   return()=>{active=false}
  },[selectedId]);
  const featured=questions.find(question=>question.is_featured),recent=questions.filter(question=>question.id!==featured?.id);
  const openQuestion=question=>setSelectedId(question.id);
  const questionCard=(question,isFeatured=false)=><Pressable key={question.id} accessibilityRole="button" onPress={()=>openQuestion(question)} style={{marginTop:isFeatured?10:8}}>
   <Card style={{marginTop:0,padding:isFeatured?18:14,borderRadius:isFeatured?21:17,backgroundColor:isFeatured?P.soft:P.card}}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10}}>
     <View style={{flexDirection:'row',alignItems:'center',gap:6,flex:1}}><Label style={{color:P.clay,letterSpacing:1.2}}>{question.category}</Label>{isFeatured&&<Label style={{color:P.mut,letterSpacing:1.2}}>· Featured</Label>}</View>
     <M style={{fontSize:10}}>{question.answerCount} {question.answerCount===1?'answer':'answers'}</M>
    </View>
    <T serif style={{fontSize:isFeatured?19:15,lineHeight:isFeatured?25:21,marginTop:8}}>{question.question}</T>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:11}}>
     <M style={{fontSize:10}}>{question.display_name} · {new Date(question.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</M>
     <Ic n="arrow-forward" s={15} c={P.clay}/>
    </View>
   </Card>
  </Pressable>;
  return<View style={{paddingTop:8,marginHorizontal:2}}>
   <Label style={{color:P.clay}}>Community</Label>
   <H1 style={{fontSize:29,lineHeight:34,marginTop:7,marginBottom:5}}>Common questions</H1>
   <M style={{fontSize:13,lineHeight:19,marginBottom:16}}>A welcoming place to ask, learn, and support one another.</M>
   <View style={{flexDirection:'row',alignItems:'center',gap:9,backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:16,paddingHorizontal:13}}>
    <Ic n="search" s={18} c={P.mut}/>
    <Field P={P} value={search} onChangeText={setSearch} placeholder="Search questions" returnKeyType="search" style={{flex:1,borderWidth:0,paddingHorizontal:0,backgroundColor:'transparent'}}/>
   </View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingVertical:14}}>
    {['All',...QUESTION_CATEGORIES].map(item=><Chip key={item} label={item} on={category===item} onPress={()=>setCategory(item)}/>)}
   </ScrollView>
   {!supabaseConfigured?<Card style={{marginTop:0,backgroundColor:P.soft}}><T style={{fontWeight:'600',marginBottom:4}}>Connect your questions community</T><M style={{lineHeight:18}}>Add your Supabase project URL and public key to a local .env file, then follow the setup steps in README.md.</M></Card>:loadError?<Card style={{marginTop:0}}><T style={{color:P.clay,fontWeight:'600'}}>Questions couldn’t load</T><M style={{lineHeight:18,marginTop:5}}>{loadError}</M><Pressable accessibilityRole="button" onPress={()=>setReload(value=>value+1)} style={{alignSelf:'flex-start',marginTop:10}}><T style={{color:P.clay,fontWeight:'600'}}>Try again</T></Pressable></Card>:loading?<M style={{textAlign:'center',paddingVertical:24}}>Loading questions…</M>:<>
    {featured&&<View style={{marginTop:3}}><Label>Featured</Label>{questionCard(featured,true)}</View>}
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:featured?24:7,marginBottom:2}}><T serif style={{fontSize:22}}>Recent</T><M>{questions.length} {questions.length===1?'question':'questions'}</M></View>
    {recent.length?recent.map(question=>questionCard(question)):!featured?<M style={{textAlign:'center',paddingVertical:24}}>No questions found. Try a different search or ask the first one.</M>:<M style={{textAlign:'center',paddingVertical:14}}>You’re all caught up.</M>}
   </>}
   <QuestionDetailSheet open={!!selectedId} close={()=>setSelectedId(null)} detail={detail} loading={detailLoading} error={detailError}/>
  </View>
}

function QuestionDetailSheet({open,close,detail,loading,error}){
  const{P}=useContext(Ctx);
  return<Sheet open={open} onClose={close}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Label style={{color:P.clay}}>Community answer</Label><Pressable accessibilityRole="button" accessibilityLabel="Close question" onPress={close} hitSlop={10}><Ic n="close" s={20}/></Pressable></View>
   {loading?<M style={{paddingVertical:18}}>Loading question…</M>:error?<M style={{color:P.clay,lineHeight:19}}>{error}</M>:detail&&<>
    <Label>{detail.category}</Label>
    <T serif style={{fontSize:22,lineHeight:28}}>{detail.question}</T>
    <M>Asked by {detail.display_name} · {new Date(detail.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</M>
    <View style={{height:1,backgroundColor:P.line,marginVertical:3}}/>
    <T style={{fontWeight:'600'}}>Answers</T>
    {detail.answers.length?detail.answers.map(answer=><View key={answer.id} style={{padding:14,borderRadius:16,backgroundColor:P.card,borderWidth:1,borderColor:P.line}}>
     <M style={{marginBottom:6}}>{answer.display_name}</M><T style={{fontSize:13,lineHeight:20}}>{answer.body}</T>
    </View>):<M style={{lineHeight:18}}>This question is published and awaiting a community answer.</M>}
   </>}
  </Sheet>
}

function QuestionForm({open,close}){
  const{P}=useContext(Ctx),[question,setQuestion]=useState(''),[category,setCategory]=useState('First steps'),[displayName,setDisplayName]=useState(''),[submitting,setSubmitting]=useState(false),[error,setError]=useState(''),[submitted,setSubmitted]=useState(false);
  useEffect(()=>{if(open){setQuestion('');setCategory('First steps');setDisplayName('');setSubmitting(false);setError('');setSubmitted(false)}},[open]);
  const submit=async()=>{
   setSubmitting(true);setError('');
   try{await submitCommunityQuestion({question,category,displayName});setSubmitted(true)}
   catch(reason){setError(reason instanceof Error?reason.message:'Unable to submit your question. Please try again.')}
   finally{setSubmitting(false)}
  };
  return<Sheet open={open} onClose={close}>
   {submitted?<><T serif style={{fontSize:24}}>Thank you for asking.</T><M style={{lineHeight:19}}>Your question has been sent for review. It will appear in the community once approved.</M><Btn label="Done" onPress={close}/></>:<>
    <T serif style={{fontSize:24}}>Ask the community</T>
    <M style={{lineHeight:18}}>Questions are reviewed before they’re shared. You can post anonymously.</M>
    <Field P={P} multiline value={question} onChangeText={setQuestion} placeholder="What would you like to know?" maxLength={500}/>
    <M style={{textAlign:'right',marginTop:-9}}>{question.length}/500</M>
    <M>Choose a topic</M>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7}}>
     {QUESTION_CATEGORIES.map(item=><Chip key={item} label={item} on={category===item} onPress={()=>setCategory(item)}/>)}
    </ScrollView>
    <Field P={P} value={displayName} onChangeText={setDisplayName} placeholder="Name (optional)" maxLength={40}/>
    {error!==''&&<M accessibilityRole="alert" style={{color:P.clay,lineHeight:18}}>{error}</M>}
    <Btn label={submitting?'Sending…':'Send for review'} onPress={submit} disabled={submitting}/>
   </>}
  </Sheet>
}

/* ---------- Wudhu photo ---------- */
function GuideIllustration({index}){
 const{P}=useContext(Ctx);
 return<View style={{width:'100%',maxWidth:520,aspectRatio:1.33,alignSelf:'center',borderRadius:22,overflow:'hidden',marginBottom:10,backgroundColor:P.bg===DARK.bg?'#302A24':'#E7E2D8',shadowColor:'#30231c',shadowOpacity:.1,shadowRadius:12,shadowOffset:{width:0,height:6},elevation:2}}>
  <Image source={WUDHU_IMAGES[index]} accessibilityLabel={`Wudhu step ${index+1} illustration`} resizeMode="cover" style={{width:'100%',height:'100%',objectFit:'cover'}}/>
 </View>
}

function WudhuGuideView({guide,gs,jump,close}){
 const{P}=useContext(Ctx),insets=useSafeAreaInsets(),g=G.wudhu,dark=P.bg===DARK.bg;
 const stepOffsets=useRef([]);
 const colors=dark
  ?{bg:'#1A1613',card:'#252019',ink:'#F2ECE6',mut:'#A39890',line:'#3A322C',accent:P.clay,number:'#574E45',audio:'#63352D'}
  :{bg:'#F1EEE5',card:'#FFFFFF',ink:'#171716',mut:'#827D76',line:'#DCD9CF',accent:P.clay,number:'#C8C4B9',audio:P.clay};
 const onScroll=event=>{
  const marker=event.nativeEvent.contentOffset.y+100;
  let active=0;
  stepOffsets.current.forEach((top,index)=>{if(typeof top==='number'&&top<=marker)active=index});
  if(active!==guide.i)jump(active);
 };
 return<Modal visible animationType="slide" onRequestClose={close}>
  <View style={{flex:1,backgroundColor:colors.bg,paddingTop:insets.top+8,paddingHorizontal:14}}>
   <View style={{height:34,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    <Pressable accessibilityRole="button" accessibilityLabel={guide.learning?'Close lesson':'Close Wudhu guide'} onPress={close} style={{width:30,height:30,borderRadius:15,backgroundColor:colors.card,alignItems:'center',justifyContent:'center'}}>
     <Ic n="close" s={15} c={colors.ink}/>
    </Pressable>
    <T style={{fontSize:13,fontWeight:'600',color:colors.ink}}>Wudhu</T>
    <T style={{width:54,textAlign:'right',fontSize:10,color:colors.mut}}>{guide.i+1} of {g.steps.length}</T>
   </View>
   <View style={{height:3,borderRadius:3,backgroundColor:colors.line,overflow:'hidden',marginTop:8}}>
    <View style={{height:3,width:`${((guide.i+1)/g.steps.length)*100}%`,borderRadius:3,backgroundColor:colors.accent}}/>
   </View>
    {guide.learning&&<LearningCompanion expression={guide.reaction||'calm'} message={learningGuideMessage(guide)} size={40} style={{marginTop:10}}/>}
   <ScrollView
    style={{flex:1}}
    contentContainerStyle={{paddingTop:20,paddingBottom:insets.bottom+24}}
    showsVerticalScrollIndicator={false}
    onScroll={onScroll}
    scrollEventThrottle={100}
   >
    {g.steps.map((step,index)=>(
     <View
      key={step.t}
      onLayout={event=>{stepOffsets.current[index]=event.nativeEvent.layout.y}}
      style={{marginBottom:34}}
     >
      <GuideIllustration index={index}/>
      <View style={{flexDirection:'row',alignItems:'center',gap:12,marginTop:1}}>
       <T style={{fontSize:42,lineHeight:48,fontWeight:'300',color:colors.number}}>{String(index+1).padStart(2,'0')}</T>
       <View style={{flex:1}}>
        <Label style={{fontSize:8,letterSpacing:2,color:colors.mut}}>Step {index+1}</Label>
        <T style={{fontSize:19,lineHeight:24,fontWeight:'700',marginTop:1,color:colors.ink}}>{step.t}</T>
       </View>
      </View>
      <M style={{fontSize:12,lineHeight:18,marginTop:4,color:colors.mut}}>{step.d}</M>
      {!!WUDHU_TIPS[index].length&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:10}}>
       {WUDHU_TIPS[index].map(tip=><View key={tip.label} style={{flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:9,paddingVertical:5,borderRadius:20,backgroundColor:colors.card,borderWidth:1,borderColor:colors.line}}>
        <Ic n={tip.icon} s={10} c={colors.accent}/>
        <T style={{fontSize:10,color:colors.ink}}>{tip.label}</T>
       </View>)}
      </View>}
      {index===0&&<Pressable
       accessibilityRole="button"
       accessibilityLabel="Play Bismillah"
       onPress={()=>Speech.speak(g.steps[1].ar,{language:'ar-SA',rate:.7})}
       style={{flexDirection:'row',alignItems:'center',gap:10,marginTop:12,paddingHorizontal:11,paddingVertical:10,borderRadius:13,backgroundColor:colors.audio}}
      >
       <View style={{width:28,height:28,borderRadius:14,backgroundColor:'rgba(255,255,255,.16)',alignItems:'center',justifyContent:'center'}}>
        <Ic n="volume-high" s={14} c="#FFFFFF"/>
       </View>
       <View style={{flex:1}}>
        <T style={{fontSize:11,fontWeight:'600',color:'#FFFFFF'}}>Bismillāh</T>
        <T style={{fontSize:10,color:'#E5E9E6'}}>In the name of Allah</T>
       </View>
       <T style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:22,lineHeight:30,color:'#FFFFFF',writingDirection:'rtl'}}>{g.steps[1].ar}</T>
      </Pressable>}
     </View>
    ))}
    <Pressable
     accessibilityRole="button"
     accessibilityLabel={guide.learning?'Finish Wudhu lesson':'Finish Wudhu guide'}
     onPress={()=>gs(1)}
     style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,paddingVertical:15,borderRadius:14,backgroundColor:colors.accent}}
    >
     <T style={{fontSize:14,fontWeight:'600',color:'#FFFFFF'}}>{guide.learning?'Finish lesson':'Finish guide'}</T>
     <Ic n="checkmark" s={16} c="#FFFFFF"/>
    </Pressable>
   </ScrollView>
  </View>
 </Modal>
}

function learningGuideMessage(guide){
 if(guide.reaction==='happy')return'Nice progress. Take each step at your own pace.';
 if(guide.reaction==='encourage')return'Reviewing is part of learning. There is no rush.';
 return guide.i===0?'I’ll walk alongside you, one step at a time.':`Step ${guide.i+1}. You’re learning at your own pace.`;
}

function LearningLessonComplete({guide,close,review}){
 const{P}=useContext(Ctx),insets=useSafeAreaInsets(),check=LEARNING_CHECKS[guide.id];
 const[answer,setAnswer]=useState(null),[skipped,setSkipped]=useState(false);
 const correct=answer===check.answer,expression=skipped?'proud':correct?'celebrate':answer===null?'proud':'encourage';
 const message=skipped?'That’s completely fine. Keep exploring in the way that works for you.':correct?'That’s right. You’re building understanding one step at a time.':answer!==null?'That’s okay—learning takes repetition. Try another answer, or skip.':'You made it through the lesson. Take a moment to feel proud of that.';
 return<Modal visible animationType="fade" onRequestClose={close}>
  <View style={{flex:1,backgroundColor:P.bg,paddingTop:insets.top+12,paddingBottom:insets.bottom+12,paddingHorizontal:18}}>
   <View style={{height:38,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    <T style={{fontSize:13,fontWeight:'600'}}>Your learning journey</T>
    <Pressable accessibilityRole="button" accessibilityLabel="Return to learning" onPress={close} style={{width:38,height:38,borderRadius:19,backgroundColor:P.card,alignItems:'center',justifyContent:'center'}}><Ic n="close" s={17} c={P.ink}/></Pressable>
   </View>
   <ScrollView style={{flex:1}} contentContainerStyle={{paddingTop:14,paddingBottom:18}} showsVerticalScrollIndicator={false}>
    <LearningCompanion expression={expression} message={message} size={68}/>
    <Label style={{marginTop:22,color:P.clay}}>Lesson complete</Label>
    <H1 style={{fontSize:28,lineHeight:33,marginTop:5}}>{G[guide.id].title}</H1>
    <M style={{fontSize:13,lineHeight:19,marginTop:6}}>You moved through {G[guide.id].steps.length} steps. Every learner finds their own pace.</M>
    {check&&!skipped&&<View style={{marginTop:20,padding:15,borderRadius:20,backgroundColor:P.card,borderColor:P.line,borderWidth:1}}>
     <Label style={{color:P.clay,letterSpacing:1.2}}>Optional quick check-in</Label>
     <T style={{fontSize:16,lineHeight:22,fontWeight:'600',marginTop:8,marginBottom:10}}>{check.question}</T>
     <View style={{gap:8}}>
      {check.options.map((option,index)=>{
       const selected=answer===index,isCorrect=selected&&index===check.answer,isWrong=selected&&!isCorrect;
       return<Pressable key={option} accessibilityRole="button" accessibilityState={{selected,disabled:correct}} disabled={correct} onPress={()=>setAnswer(index)} style={{minHeight:48,flexDirection:'row',alignItems:'center',gap:9,paddingHorizontal:12,paddingVertical:10,borderRadius:13,borderWidth:1,borderColor:selected?P.clay:P.line,backgroundColor:selected?P.soft:P.bg}}>
        <T style={{flex:1,fontSize:12,lineHeight:17}}>{option}</T>
        {isCorrect?<Ic n="checkmark-circle" s={17} c={P.clay}/>:isWrong?<Ic n="refresh" s={16} c={P.clay}/>:null}
       </Pressable>
      })}
     </View>
     {!correct&&<Pressable accessibilityRole="button" onPress={()=>setSkipped(true)} style={{alignSelf:'flex-start',paddingVertical:10,paddingRight:10}}>
      <T style={{fontSize:11,color:P.clay,fontWeight:'600'}}>Skip check-in</T>
     </Pressable>}
    </View>}
   </ScrollView>
   <View style={{gap:8}}>
    <Pressable accessibilityRole="button" onPress={close} style={{height:50,borderRadius:15,backgroundColor:P.clay,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:7}}>
     <T style={{fontSize:14,fontWeight:'600',color:'#FFFFFF'}}>Back to your path</T><Ic n="arrow-forward" s={16} c="#FFFFFF"/>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={review} style={{height:38,alignItems:'center',justifyContent:'center'}}>
     <T style={{fontSize:12,color:P.mut}}>Review this lesson</T>
    </Pressable>
   </View>
  </View>
 </Modal>
}

/* ---------- Guide (full-screen lesson) ---------- */
function GuideView({guide,gs,jump,close,review}){
 const{P}=useContext(Ctx),i=useSafeAreaInsets();
 const[verseIndex,setVerseIndex]=useState(0),[stepsOpen,setStepsOpen]=useState(false);
 useEffect(()=>{setVerseIndex(0);setStepsOpen(false)},[guide&&guide.id,guide&&guide.i]);
 if(!guide)return null;
 const g=G[guide.id],last=guide.i===g.steps.length-1;
 if(guide.learning&&guide.completed)return<LearningLessonComplete guide={guide} close={close} review={review}/>;
 if(guide.id==='wudhu')return<WudhuGuideView guide={guide} gs={gs} jump={jump} close={close}/>;
 if(guide.id==='salah'){
  const st=g.steps[guide.i],verse=guide.i===2?FATIHA[verseIndex]:null;
  const recitation=verse||st;
  const preview=guide.i===5?{ar:st.ar.split('\n')[0],tr:st.tr.split('. ')[0],en:st.en.split('. ')[0]}:st;
  const dark=P.bg===DARK.bg;
  const colors=dark
   ?{bg:'#1A1613',card:'#252019',ink:'#F2ECE6',mut:'#A39890',line:'#3A322C',accent:'#8CA99F',button:'#F2ECE6',buttonText:'#1A1613'}
   :{bg:'#F3F0E7',card:'#FFFFFF',ink:'#171716',mut:'#827D76',line:'#E7E2D8',accent:'#3B514A',button:'#171716',buttonText:'#FFFFFF'};
  const speak=text=>Speech.speak(text,{language:'ar-SA',rate:.7});
  const changeVerse=delta=>setVerseIndex(n=>Math.max(0,Math.min(FATIHA.length-1,n+delta)));
  const salahImageStyle={width:'100%',maxWidth:440,aspectRatio:1,alignSelf:'center',borderRadius:26,overflow:'hidden',backgroundColor:colors.line,shadowColor:'#30231c',shadowOpacity:.12,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:3};
  return<Modal visible animationType="slide" onRequestClose={close}><View style={{flex:1,backgroundColor:colors.bg,paddingTop:i.top+12,paddingBottom:i.bottom+12,paddingHorizontal:18}}>
   <View style={{height:40,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    <Pressable accessibilityRole="button" accessibilityLabel={guide.learning?'Close lesson':'Close prayer guide'} onPress={close} style={{width:38,height:38,borderRadius:19,backgroundColor:colors.card,alignItems:'center',justifyContent:'center'}}><Ic n="close" s={17} c={colors.ink}/></Pressable>
    <T style={{fontSize:14,fontWeight:'600',color:colors.ink}}>{guide.i+1}/{g.steps.length}</T>
    <Pressable accessibilityRole="button" accessibilityLabel="Choose a prayer step" onPress={()=>setStepsOpen(v=>!v)} style={{width:38,height:38,borderRadius:19,backgroundColor:colors.card,alignItems:'center',justifyContent:'center'}}><Ic n="list-outline" s={18} c={colors.ink}/></Pressable>
   </View>
   <View style={{flexDirection:'row',gap:5,marginTop:12}}>{g.steps.map((_,index)=><View key={index} style={{flex:1,height:4,borderRadius:3,backgroundColor:index<=guide.i?colors.accent:colors.line}}/>)}</View>
   {guide.learning&&<LearningCompanion expression={guide.reaction||'calm'} message={learningGuideMessage(guide)} size={40} style={{marginTop:10}}/>}
   <ScrollView style={{flex:1}} contentContainerStyle={{paddingTop:16,paddingBottom:18}} showsVerticalScrollIndicator={false}>
    {guide.i===0?<TakbirMotion style={salahImageStyle} colors={colors}/>:<SalahPositionImage
     source={SALAH_IMAGES[guide.i]} label={`${SALAH_TITLES[guide.i]} prayer position`} style={salahImageStyle} colors={colors} repeat={SALAH_REPEATS[guide.i]} onPress={recitation.ar?()=>speak(recitation.ar):undefined}
    />}
    <Label style={{marginTop:20,color:colors.ink}}>Step {guide.i+1}</Label>
    <T style={{fontSize:24,lineHeight:30,fontWeight:'700',marginTop:4,color:colors.ink}}>{SALAH_TITLES[guide.i]}</T>
    <M style={{fontSize:13,lineHeight:20,marginTop:3,color:colors.mut}}>{st.d}</M>
    {guide.i===2?<View style={{marginTop:16,padding:17,borderRadius:22,backgroundColor:colors.card}}>
     <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <T style={{fontSize:10,fontWeight:'600',letterSpacing:1.5,color:colors.ink}}>AL-FĀTIḤAH</T>
      <View style={{flexDirection:'row',alignItems:'center',gap:8}}><T style={{fontSize:12,color:colors.mut}}>{verseIndex+1}/{FATIHA.length}</T><Pressable accessibilityRole="button" accessibilityLabel="Hear this verse" onPress={()=>speak(verse.ar)} hitSlop={10}><Ic n="volume-high-outline" s={16} c={colors.mut}/></Pressable></View>
     </View>
     <T style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:verse.ar.length>55?23:29,lineHeight:44,textAlign:'center',writingDirection:'rtl',marginTop:12,color:colors.ink}}>{verse.ar}</T>
     <T style={{fontSize:13,fontWeight:'500',textAlign:'center',lineHeight:20,marginTop:2,color:colors.ink}}>{verse.tr}</T>
     <M style={{fontSize:11,lineHeight:16,textAlign:'center',marginTop:3,color:colors.mut}}>{verse.en}</M>
     <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:16}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Previous verse" accessibilityState={{disabled:verseIndex===0}} onPress={()=>changeVerse(-1)} style={{width:34,height:34,borderRadius:17,backgroundColor:colors.bg,alignItems:'center',justifyContent:'center',opacity:verseIndex===0 ? 0.45 : 1}}><Ic n="chevron-back" s={16} c={colors.ink}/></Pressable>
      <View style={{flexDirection:'row',alignItems:'center',gap:6}}>{FATIHA.map((_,index)=><Pressable key={index} accessibilityRole="button" accessibilityLabel={`Verse ${index+1}`} accessibilityState={{selected:index===verseIndex}} onPress={()=>setVerseIndex(index)} hitSlop={5} style={{paddingVertical:6}}><View style={{width:index===verseIndex?14:6,height:6,borderRadius:4,backgroundColor:index===verseIndex?colors.accent:colors.line}}/></Pressable>)}</View>
      <Pressable accessibilityRole="button" accessibilityLabel="Next verse" accessibilityState={{disabled:verseIndex===FATIHA.length-1}} onPress={()=>changeVerse(1)} style={{width:34,height:34,borderRadius:17,backgroundColor:colors.bg,alignItems:'center',justifyContent:'center',opacity:verseIndex===FATIHA.length-1 ? 0.45 : 1}}><Ic n="chevron-forward" s={16} c={colors.ink}/></Pressable>
     </View>
    </View>:st.ar&&<View style={{marginTop:16,padding:18,borderRadius:22,backgroundColor:colors.card,alignItems:'center'}}>
     <Pressable accessibilityRole="button" accessibilityLabel="Hear the Arabic recitation" onPress={()=>speak(preview.ar)} hitSlop={10} style={{alignSelf:'flex-end',padding:2}}><Ic n="volume-high-outline" s={16} c={colors.mut}/></Pressable>
     <T style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:preview.ar.length>55?21:preview.ar.length>30?25:31,lineHeight:44,textAlign:'center',writingDirection:'rtl',color:colors.ink}}>{preview.ar}</T>
     <T style={{fontSize:13,fontWeight:'500',textAlign:'center',lineHeight:19,marginTop:2,color:colors.ink}}>{preview.tr}</T>
     <M style={{fontSize:11,lineHeight:16,textAlign:'center',marginTop:2,color:colors.mut}}>{preview.en}</M>
     {guide.i===5&&<View style={{alignSelf:'stretch',borderTopWidth:1,borderColor:colors.line,marginTop:12,paddingTop:10,alignItems:'center'}}>
      <T style={{fontFamily:Platform.select({ios:'Geeza Pro',android:'serif',web:'serif',default:'serif'}),fontSize:20,lineHeight:30,textAlign:'center',writingDirection:'rtl',color:colors.ink}}>رَبَّنَا وَلَكَ الْحَمْدُ</T>
      <T style={{fontSize:12,textAlign:'center',color:colors.ink}}>Rabbanā wa laka-l-ḥamd</T><M style={{fontSize:10,textAlign:'center',color:colors.mut}}>Our Lord, all praise belongs to You.</M>
     </View>}
    </View>}
   </ScrollView>
   <View style={{flexDirection:'row',gap:10,marginTop:8}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Previous step" accessibilityState={{disabled:guide.i===0}} onPress={()=>gs(-1)} style={{width:56,height:52,borderRadius:15,borderWidth:1,borderColor:colors.line,backgroundColor:colors.card,alignItems:'center',justifyContent:'center',opacity:guide.i===0 ? 0.45 : 1}}><Ic n="arrow-back" s={19} c={colors.ink}/></Pressable>
    <Pressable accessibilityRole="button" onPress={()=>gs(1)} style={{flex:1,height:52,borderRadius:15,backgroundColor:colors.button,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:7}}>
     <T style={{fontSize:14,fontWeight:'600',color:colors.buttonText}}>{last?(guide.learning?'Finish lesson':'Finish prayer'):'Next'}</T><Ic n={last?'checkmark':'arrow-forward'} s={16} c={colors.buttonText}/>
    </Pressable>
   </View>
   {stepsOpen&&<Pressable onPress={()=>setStepsOpen(false)} style={{position:'absolute',top:0,bottom:0,left:0,right:0,zIndex:4,backgroundColor:'rgba(0,0,0,.16)'}}/>}
   {stepsOpen&&<View style={{position:'absolute',top:i.top+62,right:18,width:'82%',maxWidth:300,maxHeight:'72%',borderRadius:20,backgroundColor:colors.card,padding:12,zIndex:5,elevation:8,shadowColor:'#000',shadowOpacity:.12,shadowRadius:16,shadowOffset:{width:0,height:6}}}>
    <Label style={{paddingHorizontal:8,paddingVertical:6,color:colors.mut}}>Prayer steps</Label>
    <ScrollView>{SALAH_TITLES.map((title,index)=><Pressable key={title} accessibilityRole="button" accessibilityState={{selected:index===guide.i}} onPress={()=>{jump(index);setStepsOpen(false)}} style={{flexDirection:'row',alignItems:'center',gap:11,paddingVertical:10,paddingHorizontal:8,borderRadius:12,backgroundColor:index===guide.i?colors.bg:'transparent'}}>
     <T style={{width:20,fontSize:11,color:colors.mut}}>{index+1}</T><T style={{flex:1,fontSize:13,fontWeight:index===guide.i?'600':'400',color:colors.ink}}>{title}</T>{index===guide.i&&<Ic n="checkmark" s={15} c={colors.accent}/>}
    </Pressable>)}</ScrollView>
   </View>}
  </View></Modal>
 }
 const st=g.steps[guide.i];
 return<Modal visible animationType="slide" onRequestClose={close}><View style={{flex:1,backgroundColor:P.bg,paddingTop:i.top+10,paddingBottom:i.bottom+12,paddingHorizontal:14}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Pressable accessibilityRole="button" accessibilityLabel={guide.learning?'Close lesson':'Close guide'} onPress={close} style={{width:40,height:40,borderRadius:20,borderWidth:1,borderColor:P.line,backgroundColor:P.card,alignItems:'center',justifyContent:'center'}}><Ic n="close" s={18}/></Pressable><T style={{fontWeight:'500'}}>{guide.i+1} / {g.steps.length}</T><View style={{width:44}}/></View>
  <Segs n={g.steps.length} f={guide.i+1}/>
  {guide.learning&&<LearningCompanion expression={guide.reaction||'calm'} message={learningGuideMessage(guide)} size={40} style={{marginTop:10}}/>}
  <ScrollView style={{flex:1}} contentContainerStyle={{paddingTop:14,paddingBottom:14}}>
   {guide.id==='wudhu'&&<GuideIllustration id={guide.id} index={guide.i}/>}
   <Label>{guide.id==='wudhu'?`Step ${guide.i+1}`:g.title}</Label>
   <H1 style={{fontSize:28,lineHeight:33,marginTop:5,marginBottom:5}}>{st.t}</H1>
   <M style={{fontSize:14,lineHeight:21}}>{st.d}</M>
   {guide.id==='wudhu'&&<M style={{fontSize:11,lineHeight:16,marginTop:7}}>{g.sub}</M>}
   {st.ar&&<Card style={{alignItems:'center',marginTop:16,paddingHorizontal:12,paddingVertical:10,borderRadius:22}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Hear the Arabic recitation" onPress={()=>Speech.speak(st.ar,{language:'ar-SA',rate:.7})} style={{alignSelf:'flex-end',padding:3}}><Ic n="volume-high-outline" c={P.clay}/></Pressable>
    <T style={{fontSize:st.ar.length>350?22:st.ar.length>100?27:34,lineHeight:st.ar.length>350?40:st.ar.length>100?48:58,textAlign:'center',writingDirection:'rtl'}}>{st.ar}</T>
    <T style={{color:P.clay,fontSize:15,fontWeight:'500',marginTop:7,textAlign:'center',lineHeight:22}}>{st.tr}</T>
    <M style={{textAlign:'center',fontSize:12,lineHeight:18,marginTop:3}}>{st.en}</M>
   </Card>}</ScrollView>
  <View style={{flexDirection:'row',gap:12}}><Round n="arrow-back" s={56} dim={!guide.i} onPress={()=>gs(-1)}/><Btn dark label={last?(guide.learning?'Finish lesson':'Finish'):'Next'} onPress={()=>gs(1)} style={{flex:1,justifyContent:'center'}}/></View></View></Modal>}

/* ---------- Sheets: name / order ---------- */
function Sheets({sheet,close}){
 const{P,s,up}=useContext(Ctx),[a,setA]=useState(''),[b,setB]=useState('');
 useEffect(()=>{setA(sheet==='name'?s.name:'');setB('')},[sheet]);
 return<Sheet open={!!sheet} onClose={close}>
  {sheet==='name'&&<><T serif style={{fontSize:24}}>What should we call you?</T><Field P={P} value={a} onChangeText={setA} placeholder="Your name" autoFocus/><Btn label="Save" onPress={()=>{up({name:a.trim()});close()}}/></>}
  {sheet==='order'&&<><T serif style={{fontSize:24}}>Your welcome pack</T><M>Free, with £4.95 postage. Where should we send it?</M><Field P={P} value={a} onChangeText={setA} placeholder="Full name"/><Field P={P} multiline value={b} onChangeText={setB} placeholder="Delivery address"/>
   <Btn label="Continue" onPress={()=>{/* HOOK: post to your backend / payment provider */ if(!a.trim()||!b.trim())return;up({order:{n:a,addr:b,t:Date.now()}});close()}}/></>}</Sheet>}
