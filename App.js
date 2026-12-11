import React,{createContext,useCallback,useContext,useEffect,useRef,useState} from 'react';
import {useWindowDimensions,View,Text,ScrollView,Pressable as RNPressable,Modal,TextInput,Platform,useColorScheme,Switch,StatusBar,Image,StyleSheet,Linking,Alert} from 'react-native';
import {SafeAreaProvider,useSafeAreaInsets} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync} from 'expo-audio';
import * as Notifications from 'expo-notifications';
import A,{FadeIn,useReducedMotion,ReducedMotionConfig,ReduceMotion,useSharedValue,useAnimatedStyle,useAnimatedScrollHandler,interpolate,Extrapolation} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {useFonts,Lora_400Regular,Lora_500Medium,Lora_600SemiBold,Lora_700Bold,Lora_400Regular_Italic,Lora_500Medium_Italic} from '@expo-google-fonts/lora';
import {Amiri_400Regular,Amiri_700Bold} from '@expo-google-fonts/amiri';
import {Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold,Inter_800ExtraBold} from '@expo-google-fonts/inter';
import Svg,{Circle,G as SG,Path,Text as SText,Defs,LinearGradient as SLinear,RadialGradient as SRadial,Stop,Rect} from 'react-native-svg';
import {Ionicons,MaterialCommunityIcons,Feather} from '@expo/vector-icons';
import {times,pst,qibla,distKm,ORDER,RK,G,MODS,QUOTES,FATIHA,SALAWAT,WUDHU_ARTICLE,SALAH_ARTICLE,SALAH_VIDEO} from './lib/core';
import {COURSE} from './lib/learning';
import {STORIES,AYAHS,ayahOfDay} from './lib/content';
import {FEELINGS,ROUTINES,duaById,routineForNow} from './lib/duas';
import {VIDEO_SHELVES,courseLessons,courseSections,ytThumb,ytWatch,ytEmbed,ytList} from './lib/videos';
import {getCommunityQuestion,listCommunityQuestions,QUESTION_CATEGORIES,submitCommunityQuestion,supabaseConfigured} from './lib/communityQuestions';

if(Platform.OS==='web'&&typeof document!=='undefined'){const st=document.createElement('style');st.textContent='*{-webkit-tap-highlight-color:transparent}html,body{overscroll-behavior:none;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text;user-select:text}';document.head.appendChild(st)}
Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowAlert:true,shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false})});

/* ---------- Brand: Revert2Reality (revert2reality.co.uk). Crimson red on warm cream, warm espresso ink.
   Red is the accent only (buttons, highlights, active states); pages stay calm cream or espresso. */
const R2R={red:'#D2141A',redDeep:'#A80F15',redDark:'#F0444A',blush:'#FDECED',cream:'#FFFBF5',ink:'#342C27',espresso:'#1D1816'};
const LIGHT={bg:R2R.cream,card:'#fff',ink:R2R.ink,mut:'#7E6F67',line:'#EFE8E2',clay:R2R.red,soft:'#F5EEE8',dk:R2R.ink,dkt:'#fff'};
/* Immersive palette: the tab sits on a shaded photo, cards are frosted glass, text is light. */
const GLASS=Platform.OS==='web'?{backdropFilter:'blur(18px) saturate(140%)',WebkitBackdropFilter:'blur(18px) saturate(140%)'}:null;
const DARK={bg:R2R.espresso,card:'#231D1A',ink:'#FBF5EE',mut:'#A8998F',line:'#3A302B',clay:R2R.redDark,soft:'#2E2622',dk:'#FBF5EE',dkt:R2R.espresso};
/* ---------- Theme: each tab's photo sets the mood; light and dark share the same hues.
   shade = the colour the photo fades into, ink = text, accent = a warm complement to the shade
   (apricot against lake teal, rose against dusk violet, amber against misty forest, gold against desert sky). */
const THEMES={
 /* R2R branding: every tab shares the brand red accent. Light pages fade into warm cream (a touch of blush on Prayer),
    dark pages into warm espresso, so the photos stay the hero and the red stays a highlight. */
 home:{dark:{shade:'#1D1816',accent:R2R.redDark},light:{shade:'#FBF6F0',ink:R2R.ink,accent:R2R.red}},
 prayer:{dark:{shade:'#211819',accent:R2R.redDark},light:{shade:'#FBF3F1',ink:R2R.ink,accent:R2R.red}},
 learn:{dark:{shade:'#1D1816',accent:R2R.redDark},light:{shade:R2R.cream,ink:R2R.ink,accent:R2R.red}},
 quran:{dark:{shade:'#1F1915',accent:R2R.redDark},light:{shade:'#FBF5EE',ink:R2R.ink,accent:R2R.red}},
};
const rgba=(hex,a)=>{const h=hex.slice(1);const n=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));return`rgba(${n[0]},${n[1]},${n[2]},${a})`};
/* Flat tabs: no photo and no glass. A plain warm page with soft solid cards, like a quiet reading room. */
/* White experiment (Dec 11): every tab is flat, no background photos. */
const FLAT_TABS=['home','prayer','learn','quran'];
const FLATP={
 /* R2R branding: warm cream page with soft blush, peach and sand glows; brand red accent. */
 /* White experiment: clean white page like revert2reality.co.uk, solid white cards with a hairline edge and soft shadow, brand red accent. */
 light:{isDark:false,glass:false,flat:true,bg:'#FFFFFF',shade:'#FFFFFF',card:'#FFFFFF',edge:'#EEE6E1',soft:'#FBF5F3',line:'#F0E9E5',ink:R2R.ink,mut:'#6F625B',clay:R2R.red,dk:R2R.ink,dkt:'#fff',tab:'rgba(255,255,255,.94)',seg:'#F6F0EE',segOn:'#FFFFFF',
  glow:null},
 dark:{isDark:true,glass:true,flat:true,bg:R2R.espresso,shade:R2R.espresso,card:'rgba(255,255,255,.08)',edge:'rgba(255,255,255,.10)',soft:'rgba(255,255,255,.08)',line:'rgba(255,255,255,.08)',ink:'#FBF7F2',mut:'rgba(251,247,242,.75)',clay:R2R.redDark,dk:'#FBF7F2',dkt:R2R.espresso,tab:'rgba(10,8,7,.62)',seg:'rgba(10,8,7,.38)',segOn:'rgba(255,255,255,.14)',
  glow:['#4A1719','#3A2420','#30241B']}};
/* Frosted glass for cards on flat pages: a thin bright edge, a soft blur and a faint shadow. */
const FG=P=>P.flat?{borderWidth:1,borderColor:P.edge,...(P.glass?GLASS:null),shadowColor:'#5A4630',shadowOpacity:P.isDark?0:.06,shadowRadius:18,shadowOffset:{width:0,height:8}}:null;
/* Soft colour glows behind flat pages, so the glass has something gentle to blur. */
function Glow(){
 const{P}=useContext(Ctx),[a,b,c]=P.glow||[],o=P.isDark?.55:.9;
 if(!P.glow)return null;
 return<View pointerEvents="none" style={StyleSheet.absoluteFill}>
  <Svg width="100%" height="100%" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice">
   <Defs>{[a,b,c].map((col,i)=><SRadial key={i} id={`glow${i}`} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={col} stopOpacity={o}/><Stop offset="1" stopColor={col} stopOpacity="0"/></SRadial>)}</Defs>
   <Circle cx="12" cy="22" r="48" fill="url(#glow0)"/>
   <Circle cx="96" cy="78" r="46" fill="url(#glow1)"/>
   <Circle cx="10" cy="150" r="50" fill="url(#glow2)"/>
  </Svg>
 </View>
}
const makeP=(tab,mode)=>{if(FLAT_TABS.includes(tab))return FLATP[mode];const t=(THEMES[tab]||THEMES.home)[mode];
 if(mode==='dark')return{isDark:true,glass:true,bg:t.shade,shade:t.shade,card:'rgba(255,255,255,.10)',line:'rgba(255,255,255,.15)',soft:'rgba(255,255,255,.11)',ink:'#FBF7F2',mut:'rgba(251,247,242,.8)',clay:t.accent,dk:'#FBF7F2',dkt:t.shade,tab:'rgba(10,8,7,.62)',seg:'rgba(10,8,7,.38)'};
 return{isDark:false,glass:true,bg:t.shade,shade:t.shade,card:'rgba(255,255,255,.66)',line:rgba(t.ink,.10),soft:rgba(t.ink,.06),ink:t.ink,mut:rgba(t.ink,.78),clay:t.accent,dk:t.ink,dkt:'#fff',tab:'rgba(255,255,255,.72)',seg:'rgba(255,255,255,.55)'}};
const SERIF=Platform.select({ios:'Georgia',android:'serif',web:'Georgia',default:'serif'});
const DEF={name:'',first:Date.now(),done:[],prog:{},prayed:{},rem:false,loc:{lat:51.5074,lng:-0.1278,name:'London'},order:null,asked:[],quranVerse:0,quranBookmarks:[],quranAyahSaved:false,quranTafseerProgress:1,days:[],fatihaProg:0,lessons:{}};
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
const QURAN_TAFSEER=[
 {title:'Beginning with mercy',text:'The opening begins in the name of Allah, the Most Compassionate, the Most Merciful. Remembering mercy can shape how we approach worship and how we treat one another.'},
 {title:'Lord of the worlds',text:'Rabb is often translated as Lord, and carries a sense of care, nurture, and sustaining. The verse widens praise beyond our own lives to all creation.'},
 {title:'The Most Compassionate',text:'The names of mercy are repeated, reminding readers that compassion is central to how Allah is described. Many people find hope in returning to this verse.'},
 {title:'Master of the Day of Judgment',text:'This verse turns attention to accountability and the life to come. It can encourage honest reflection while keeping trust in Allah’s mercy.'},
 {title:'Worship and help',text:'The verse joins worship with asking for help. It expresses devotion while acknowledging that people need guidance and support.'},
 {title:'A prayer for guidance',text:'The request for the straight path is made in the plural: “guide us.” It is a prayer for a community, not only for oneself.'},
 {title:'The path of those blessed',text:'The final verse asks for the path of those given favour and for protection from going astray. It invites reflection on the company and choices that shape us.'}
];
const Ctx=createContext();
const fmt=d=>d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const dur=ms=>{const m=Math.max(0,Math.round(ms/6e4));return m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m`};
const dkey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;

/* ---------- small UI kit ---------- */
/* Mobile type scale: small sizes step up for comfortable reading on a phone, headings stay as designed. */
const TYPE={9:11,10:11,11:12,12:13,13:14,14:15,15:16,16:17,17:18};
const fit=(fs,raw)=>raw?fs:(TYPE[fs]||fs);
/* Type pairing from ui-ux-pro-max ("Wellness Calm" heading + Inter UI): Lora for headings, Inter for everything else.
   Each weight is its own family so no platform fakes bold or italic. */
const w=x=>{const n=parseInt(x==='bold'?700:x||400,10);return n>=800?800:n>=700?700:n>=600?600:n>=500?500:400};
const LORA={400:'Lora_400Regular',500:'Lora_500Medium',600:'Lora_600SemiBold',700:'Lora_700Bold'},LORA_I={400:'Lora_400Regular_Italic',500:'Lora_500Medium_Italic',600:'Lora_500Medium_Italic',700:'Lora_500Medium_Italic'};
const INTER={400:'Inter_400Regular',500:'Inter_500Medium',600:'Inter_600SemiBold',700:'Inter_700Bold',800:'Inter_800ExtraBold'};
const face=f=>{if(f.fontFamily&&f.fontFamily!==SERIF)return f;const k=w(f.fontWeight),it=f.fontStyle==='italic';
 const fam=f.fontFamily===SERIF?(it?LORA_I[k]:LORA[Math.min(k,700)]):INTER[k];const{fontWeight,fontStyle,...r}=f;return{...r,fontFamily:fam,...(it&&f.fontFamily!==SERIF?{fontStyle:'italic'}:null)}};
/* On the photo backdrop, dark hard-coded text colours are lifted so they stay readable on glass. */
const GlassCtx=createContext(false);
const lift=c=>{if(typeof c!=='string'||c[0]!=='#')return c;let h=c.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const L=.2126*n[0]+.7152*n[1]+.0722*n[2];if(L>=.42)return c;const m=n.map(v=>Math.round((v+(1-v)*.62)*255));return`rgb(${m[0]},${m[1]},${m[2]})`};
const T=({style,serif,raw,keep,...p})=>{const{P}=useContext(Ctx),onGlass=useContext(GlassCtx);const f0=StyleSheet.flatten([{color:P.ink,fontSize:14},serif&&{fontFamily:SERIF},style])||{};const f=onGlass&&!keep?{...f0,color:lift(f0.color)}:f0;const fs=fit(f.fontSize,raw),d=fs-f.fontSize;
 const big=fs>=22;const lh=f.lineHeight!=null?f.lineHeight+d*1.3:Math.round(fs*(big?1.18:1.38));
 return<Text maxFontSizeMultiplier={1.35} {...p} style={{...face(f),fontSize:fs,lineHeight:lh,...(big&&serif&&f.letterSpacing==null?{letterSpacing:-0.4}:null)}}/>};
const M=({style,...p})=>{const{P}=useContext(Ctx);return<T {...p} style={[{color:P.mut,fontSize:12},style]}/>};
/* ---------- motion (Emil Kowalski's animate-expo rules) ----------
   UI never eases in. Press 120ms, small state 180ms, entrances 220-300ms, sheets use the iOS sheet curve. */
const EASE_OUT='cubic-bezier(0.23, 1, 0.32, 1)',EASE_IN_OUT='cubic-bezier(0.77, 0, 0.175, 1)',EASE_SHEET='cubic-bezier(0.32, 0.72, 0, 1)';
const rise=(y=12)=>({from:{opacity:0,transform:[{translateY:y}]},to:{opacity:1,transform:[{translateY:0}]}});
const fadeKF={from:{opacity:0},to:{opacity:1}};
const enter=(reduced,ms=240,y=12,delay=0)=>({animationName:reduced?fadeKF:rise(y),animationDuration:`${ms}ms`,animationDelay:`${delay}ms`,animationTimingFunction:EASE_OUT,animationFillMode:'both'});
/* Haptics: one per meaningful event, always paired with a visual. Silent on web. */
const haptic=Platform.OS==='web'?{select(){},tap(){},ok(){},no(){}}:{
 select:()=>Haptics.selectionAsync().catch(()=>{}),
 tap:()=>Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(()=>{}),
 ok:()=>Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(()=>{}),
 no:()=>Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(()=>{})};
/* Every tappable thing scales to 0.97 on press-in over 120ms: felt more than seen. */
const APressable=A.createAnimatedComponent(RNPressable);
const Pressable=React.forwardRef(({style,noScale,onPressIn,onPressOut,...p},ref)=>{
 const[down,setDown]=useState(false),live=!!p.onPress&&!p.disabled&&!noScale;
 const b=StyleSheet.flatten(typeof style==='function'?style({pressed:down}):style)||{};
 const tf=[...(b.transform||[]),{scale:down&&live?.97:1}];
 return<APressable ref={ref} pressRetentionOffset={16} {...p}
  onPressIn={e=>{live&&setDown(true);onPressIn&&onPressIn(e)}} onPressOut={e=>{setDown(false);onPressOut&&onPressOut(e)}}
  style={{...b,transform:tf,transitionProperty:'transform',transitionDuration:'120ms',transitionTimingFunction:EASE_OUT}}/>});
const Ic=({n,s=22,c})=>{const{P}=useContext(Ctx),g=useContext(GlassCtx);return<Ionicons name={n} size={s} color={g?lift(c||P.ink):(c||P.ink)} accessible={false} importantForAccessibility="no" aria-hidden/>};
const Card=({style,...p})=>{const{P}=useContext(Ctx);return<View {...p} style={[{backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:24,padding:16,marginTop:12},P.glass&&GLASS,FG(P),style]}/>};
const Btn=({label,onPress,dark,style,disabled})=>{const{P}=useContext(Ctx);return<Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={[{backgroundColor:dark?P.dk:P.clay,borderRadius:99,paddingVertical:14,paddingHorizontal:18,minHeight:52,justifyContent:'center',alignItems:'center',opacity:disabled?0.6:1},style]}><T style={{color:dark?P.dkt:'#fff',fontWeight:'600',fontSize:15}}>{label}</T></Pressable>};
const Round=({n,onPress,dim,s=44})=>{const{P}=useContext(Ctx);return<Pressable onPress={onPress} style={{width:s,height:s,borderRadius:s/2,borderWidth:1,borderColor:P.line,backgroundColor:P.card,alignItems:'center',justifyContent:'center',opacity:dim?.4:1}}><Ic n={n} s={18}/></Pressable>};
const Chip=({label,on,onPress})=>{const{P}=useContext(Ctx);return<Pressable onPress={onPress} style={{paddingVertical:9,paddingHorizontal:16,minHeight:40,justifyContent:'center',borderRadius:99,borderWidth:1,borderColor:on?P.clay:P.line,backgroundColor:on?P.clay:P.card,marginRight:8}}><T style={{color:on?'#fff':P.ink}}>{label}</T></Pressable>};
const Segs=({n,f})=>{const{P}=useContext(Ctx);return<View style={{flexDirection:'row',gap:6,marginTop:12}}>{Array.from({length:n},(_,i)=><View key={i} style={{flex:1,height:2,borderRadius:3,backgroundColor:i<f?P.clay:P.line}}/>)}</View>};
const H1=({children,style})=><T serif style={[{fontSize:30,lineHeight:34},style]}>{children}</T>;
const Label=({children,style})=><M style={[{letterSpacing:1.4,textTransform:'uppercase',fontSize:9,fontWeight:'600'},style]}>{children}</M>;
const Sheet=({open,onClose,children})=>{const{P}=useContext(Ctx);const i=useSafeAreaInsets(),reduced=useReducedMotion();return<Modal visible={open} transparent animationType="fade" onRequestClose={onClose}><Pressable noScale accessibilityLabel="Close" onPress={onClose} style={{flex:1,backgroundColor:'rgba(0,0,0,.4)',justifyContent:'flex-end'}}><A.View style={reduced?null:{animationName:{from:{transform:[{translateY:'100%'}]},to:{transform:[{translateY:0}]}},animationDuration:'320ms',animationTimingFunction:EASE_SHEET,animationFillMode:'both'}}><RNPressable style={{backgroundColor:P.bg,borderTopLeftRadius:28,borderTopRightRadius:28,padding:22,paddingBottom:22+i.bottom,gap:14}}>{children}</RNPressable></A.View></Pressable></Modal>};
const Field=({P,...p})=><TextInput placeholderTextColor={P.mut} {...p} style={[{backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:16,padding:14,color:P.ink,fontSize:16,fontFamily:'Inter_400Regular'},Platform.OS==='web'&&{outlineStyle:'none'},p.multiline&&{minHeight:90,textAlignVertical:'top'},p.style]}/>;

function TakbirMotion({style,colors}){
 const[run,setRun]=useState(0);
 const replay=useCallback(()=>{setRun(r=>r+1)},[]);
 return<Pressable accessibilityRole="button" accessibilityLabel="Replay the movement from raised hands to folded hands" onPress={replay} style={style}>
  <Image source={SALAH_IMAGES[0]} accessibilityLabel="Hands raised beside the face" resizeMode="cover" style={{width:'100%',height:'100%'}}/>
  <A.Image key={run} source={SALAH_IMAGES[1]} accessibilityLabel="Hands folded over the chest" resizeMode="cover" style={[StyleSheet.absoluteFillObject,{transform:[{scale:1.04},{translateX:-3},{translateY:8}],animationName:fadeKF,animationDuration:'1100ms',animationDelay:'650ms',animationTimingFunction:EASE_IN_OUT,animationFillMode:'both'}]}/>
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


/* ---------- Sky scene: a calm landscape at the top of each tab, inspired by Calm.
   The sky follows the prayer day, and the nearest hill is the page colour, so content never sits on the picture. */
const SKY={
 night:{sky:['#0B1230','#1E2A55','#3E4675'],far:'#2C3563',mid:'#454C7A',body:'moon',bx:300,by:70,dark:true},
 dawn:{sky:['#26345F','#8A78A3','#F1B49B'],far:'#6D6491',mid:'#A98597',body:'sun',sun:'#FFD9B8',bx:110,by:150,dark:true},
 morning:{sky:['#79AEDD','#B4D3EC','#EEF3F2'],far:'#9DB6CC',mid:'#BAC8CF',body:'sun',sun:'#FFF6DC',bx:120,by:95},
 day:{sky:['#5E9BD3','#9CC5E6','#E6F0F2'],far:'#8FAAC4',mid:'#B1C1CA',body:'sun',sun:'#FFFBEA',bx:210,by:55},
 afternoon:{sky:['#7AA2C6','#C2D2DA','#F2E2C6'],far:'#9DAAB6',mid:'#C4BBA8',body:'sun',sun:'#FFEFC8',bx:290,by:100},
 golden:{sky:['#4A5B86','#D08A62','#F6C27A'],far:'#7A6A82',mid:'#B08670',body:'sun',sun:'#FFE2A6',bx:300,by:140,dark:true},
 dusk:{sky:['#2A2350','#9A4F62','#EE9A5E'],far:'#58426A',mid:'#8E5966',body:'sun',sun:'#FFC28A',bx:270,by:150,dark:true},
};
const skyPhase=(loc,now)=>{const st=pst(loc,now),n=st.cur&&st.cur.n;if(!st.cur)return'morning';if(n==='Isha')return'night';if(n==='Fajr')return'dawn';if(n==='Maghrib')return'dusk';if(n==='Asr')return st.T.Maghrib-now<45*6e4?'golden':'afternoon';return'day'};
const RIDGES={
 home:[[[40,120,1.1],[150,85,.9],[270,130,1.2],[370,95,1]],[[0,70,.7],[120,95,.8],[230,60,.6],[340,90,.8]]],
 prayer:[[[70,110,1],[200,140,1.3],[330,100,1]],[[20,80,.7],[150,60,.6],[280,95,.8],[400,70,.7]]],
 learn:[[[30,90,.9],[130,145,1.4],[250,100,1],[360,125,1.2]],[[80,70,.7],[200,90,.8],[320,65,.6]]],
 quran:[[[60,95,.9],[180,120,1.1],[310,105,1]],[[0,60,.6],[110,80,.7],[240,70,.6],[370,85,.7]]],
};
const ridgePath=(peaks,base,W=400,H=300)=>{let d=`M0 ${H} L0 ${base}`;for(let x=0;x<=W;x+=8){let h=0;for(const[c,ht,sl]of peaks)h=Math.max(h,ht-Math.abs(x-c)*sl);h+=Math.sin(x*.21+base)*2.4+Math.sin(x*.07+1)*3.2+Math.sin(x*.53+base*.3)*1.1;d+=` L${x} ${(base-Math.max(0,h)).toFixed(1)}`}return d+` L${W} ${H} Z`};
const STARS=Array.from({length:34},(_,i)=>[(i*97)%400,(i*53)%150+6,((i*31)%10)/10]);
/* Full-screen backdrop: the tab's photo fills the screen under a shade tinted to the photo,
   drifts very slowly, moves at a quarter of scroll speed and darkens as you read down. */
/* Tabs with long lists: the photo stays in the header and the page below is a plain, quiet colour. */
const CALM_TABS=[];
const SHADE={home:'#0E2226',prayer:'#211A2E',learn:'#141D1A',quran:'#13202A'};
function Backdrop({tab,sy}){
 const{P}=useContext(Ctx),reduced=useReducedMotion(),photo=SCENE_PHOTOS[tab]||SCENE_PHOTOS.home,shade=P.shade,dk=P.isDark,calm=CALM_TABS.includes(tab);
 const move=useAnimatedStyle(()=>({transform:[{translateY:reduced?0:-Math.min(Math.max(sy.value,0),600)*.25}]}));
 const deepen=useAnimatedStyle(()=>({opacity:interpolate(sy.value,[0,320],[0,calm?.9:.55],Extrapolation.CLAMP)}));
 return<View pointerEvents="none" style={{...StyleSheet.absoluteFillObject,backgroundColor:shade,overflow:'hidden'}}>
  <A.View style={[{position:'absolute',left:0,right:0,top:0,height:'78%'},move]}>
   <A.Image key={tab} source={photo} accessible={false} resizeMode="cover" style={{width:'100%',height:'100%',...(reduced?{animationName:fadeKF,animationDuration:'240ms',animationFillMode:'both'}:{animationName:{from:{transform:[{scale:1.04}]},to:{transform:[{scale:1.12}]}},animationDuration:'38s',animationTimingFunction:'ease-in-out',animationIterationCount:'infinite',animationDirection:'alternate',animationFillMode:'both'})}}/>
  </A.View>
  <Svg width="100%" height="100%" viewBox="0 0 10 100" preserveAspectRatio="none" style={{position:'absolute'}}>
   <Defs><SLinear id={`shade-${tab}-${dk?'d':'l'}${calm?'c':''}`} x1="0" y1="0" x2="0" y2="1">
    <Stop offset="0" stopColor={dk?'#000':shade} stopOpacity={dk?.3:.1}/><Stop offset=".12" stopColor={shade} stopOpacity=".04"/>
    {calm?<><Stop offset=".18" stopColor={shade} stopOpacity=".08"/><Stop offset=".28" stopColor={shade} stopOpacity={dk?.6:.7}/><Stop offset=".38" stopColor={shade} stopOpacity=".96"/><Stop offset=".46" stopColor={shade} stopOpacity="1"/></>
    :<><Stop offset=".2" stopColor={shade} stopOpacity=".1"/><Stop offset=".3" stopColor={shade} stopOpacity={dk?.5:.6}/><Stop offset=".44" stopColor={shade} stopOpacity={dk?.84:.9}/><Stop offset=".64" stopColor={shade} stopOpacity=".97"/></>}<Stop offset="1" stopColor={shade} stopOpacity="1"/>
   </SLinear></Defs>
   <Rect x="0" y="0" width="10" height="100" fill={`url(#shade-${tab}-${dk?'d':'l'}${calm?'c':''})`}/>
  </Svg>
  <A.View style={[{...StyleSheet.absoluteFillObject,backgroundColor:shade},deepen]}/>
 </View>
}

/* Photo scenes per tab (filled in when photos are added). Night uses its own photo when there is one. */
const SCENE_PHOTOS={home:require('./assets/scene-home.jpg'),prayer:require('./assets/scene-prayer.jpg'),learn:require('./assets/scene-learn-mist.jpg'),quran:require('./assets/scene-quran.jpg')};
function Scene({tab,height}){
 const{P,s,now}=useContext(Ctx),phase=skyPhase(s.loc,new Date(now)),ph=SKY[phase],r=RIDGES[tab]||RIDGES.home,H=300;
 const photo=(ph.dark&&phase==='night'&&SCENE_PHOTOS.night)||SCENE_PHOTOS[tab];
 if(photo)return<View pointerEvents="none" style={{position:'absolute',top:0,left:0,right:0,height}}>
  <Image source={photo} accessible={false} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>
  <Svg width="100%" height="100%" viewBox="0 0 10 100" preserveAspectRatio="none" style={{position:'absolute'}}>
   <Defs><SLinear id="fade" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#000" stopOpacity=".18"/><Stop offset=".22" stopColor="#000" stopOpacity="0"/><Stop offset=".55" stopColor={P.bg} stopOpacity="0"/><Stop offset=".86" stopColor={P.bg} stopOpacity=".92"/><Stop offset="1" stopColor={P.bg} stopOpacity="1"/></SLinear></Defs>
   <Rect x="0" y="0" width="10" height="100" fill="url(#fade)"/>
  </Svg>
 </View>;
 return<View pointerEvents="none" style={{position:'absolute',top:0,left:0,right:0,height}}>
  <Svg width="100%" height="100%" viewBox={`0 0 400 ${H}`} preserveAspectRatio="xMidYMax slice">
   <Defs>
    <SLinear id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={ph.sky[0]}/><Stop offset=".55" stopColor={ph.sky[1]}/><Stop offset="1" stopColor={ph.sky[2]}/></SLinear>
    <SRadial id="glow" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={ph.body==='moon'?'#E9ECFF':ph.sun} stopOpacity=".55"/><Stop offset="1" stopColor={ph.body==='moon'?'#E9ECFF':ph.sun} stopOpacity="0"/></SRadial>
    <SLinear id="far" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={ph.far}/><Stop offset="1" stopColor={ph.sky[2]} stopOpacity=".9"/></SLinear>
    <SLinear id="mid" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={ph.mid}/><Stop offset="1" stopColor={P.bg}/></SLinear>
    <SLinear id="near" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={P.bg} stopOpacity=".86"/><Stop offset=".35" stopColor={P.bg}/></SLinear>
   </Defs>
   <Rect x="0" y="0" width="400" height={H} fill="url(#sky)"/>
   {ph.body==='moon'&&STARS.map(([x,y,o],i)=><Circle key={i} cx={x} cy={y} r={o>.6?1.3:.8} fill="#fff" opacity={.35+o*.5}/>)}
   <Circle cx={ph.bx} cy={ph.by} r={ph.body==='moon'?46:70} fill="url(#glow)"/>
   {ph.body==='moon'?<SG><Circle cx={ph.bx} cy={ph.by} r={15} fill="#F4F1E6"/><Circle cx={ph.bx+7} cy={ph.by-4} r={13} fill={ph.sky[0]}/></SG>:<Circle cx={ph.bx} cy={ph.by} r={ph.by>150?20:16} fill={ph.sun}/>}
   <Path d={ridgePath(r[1].map(([c,h,k])=>[(c+170)%420,h*.8,k*.9]),178)} fill={ph.far} opacity=".35"/>
   <Path d={ridgePath(r[0],200)} fill="url(#far)"/>
   <Path d={ridgePath(r[1],236)} fill="url(#mid)"/>
   <Path d={`M0 ${H} L0 262 C 90 246, 160 268, 230 256 S 350 246, 400 258 L400 ${H} Z`} fill="url(#near)"/>
  </Svg>
 </View>
}

/* ---------- app ---------- */
export default function Root(){const[fontsReady]=useFonts({Amiri_400Regular,Amiri_700Bold,Lora_400Regular,Lora_500Medium,Lora_600SemiBold,Lora_700Bold,Lora_400Regular_Italic,Lora_500Medium_Italic,Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold,Inter_800ExtraBold});if(!fontsReady)return null;return<SafeAreaProvider><ReducedMotionConfig mode={ReduceMotion.System}/><App/></SafeAreaProvider>}
function App(){
 const sys=useColorScheme(),ins=useSafeAreaInsets(),sy=useSharedValue(0),onScroll=useAnimatedScrollHandler(e=>{sy.value=e.contentOffset.y});
 const{height:winH}=useWindowDimensions(),[onboard,setOnboard]=useState(false),[s,set]=useState(null),[tab,setTab]=useState('home'),[now,setNow]=useState(Date.now()),[guide,setGuide]=useState(null),[sheet,setSheet]=useState(null),[questionForm,setQuestionForm]=useState(false),[learnView,setLearnView]=useState('path'),[celebrate,setCelebrate]=useState(null),[lessonId,setLessonId]=useState(null);
 useEffect(()=>{sy.value=0},[tab,learnView]);
 const mode=s&&s.theme&&s.theme!=='system'?s.theme:(sys==='dark'?'dark':'light'),dark=mode==='dark',P=makeP(tab,mode),navMuted=P.isDark?'#C9C1B8':P.mut;
 useEffect(()=>{AsyncStorage.getItem('st').then(v=>{const n={...DEF,...(v?JSON.parse(v):{})};set(n);AsyncStorage.setItem('st',JSON.stringify(n));if(!n.onboarded&&!n.name)setOnboard(true)})},[]);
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
 const c={P,s,up,now,locate,setTab,openGuide:(id,pn,i=0)=>setGuide({id,pn,i}),setSheet,learnView,setLearnView,openLearn:v=>{setLearnView(v);setTab('learn')},openLesson:id=>{const l=findLesson(id);if(!l)return;if(l.kind==='guide'){const st=pst(s.loc,new Date(now)),steps=(G[l.guide]||{steps:[]}).steps.length,at=s.done.includes(l.guide)?0:Math.min(s.prog[l.guide]||0,Math.max(steps-1,0));setGuide({id:l.guide,pn:(st.cur||st.next).n,i:at})}else setLessonId(id)}};
 const gs=d=>{const g=G[guide.id],n=guide.i+d;if(n<0)return;if(n>=g.steps.length||d===Infinity){const first=!s.done.includes(guide.id);up(o=>({done:o.done.includes(guide.id)?o.done:[...o.done,guide.id],prog:{...o.prog,[guide.id]:g.steps.length},days:withToday(o.days)}));setGuide(null);const gl=FLAT.find(l=>l.guide===guide.id);if(first&&gl)setCelebrate({title:gl.title,color:gl.unit.color,edge:gl.unit.edge});return}
  if(d>0)up(o=>({prog:{...o.prog,[guide.id]:Math.max(o.prog[guide.id]||0,guide.i+1)},days:withToday(o.days)}));setGuide({...guide,i:n})};
 const jumpGuide=index=>{if(!guide)return;up(o=>({prog:{...o.prog,[guide.id]:Math.max(o.prog[guide.id]||0,index)}}));setGuide({...guide,i:index})};
 const V={home:Home,prayer:Prayer,learn:Learn,quran:Quran}[tab]||Home;
 const tabs=[['home','Home'],['prayer','Prayer'],['learn','Learn'],['quran','Quran']];const askOpen=tab==='learn'&&learnView==='questions';
 return<Ctx.Provider value={c}><View style={{flex:1,backgroundColor:P.bg}}><StatusBar barStyle={dark?'light-content':'dark-content'}/>
  {P.flat?<Glow/>:<Backdrop tab={tab} sy={sy}/>}
  <A.ScrollView key={tab} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{paddingBottom:askOpen?170:110}} showsVerticalScrollIndicator={false}><View style={{width:'100%',maxWidth:600,alignSelf:'center',paddingHorizontal:18,paddingTop:P.flat?ins.top+14:ins.top+Math.round(Math.min(250,Math.max(150,winH*.3)))}}><GlassCtx.Provider value={P.isDark&&!P.flat}><V/></GlassCtx.Provider></View></A.ScrollView>
  <View style={{position:'absolute',bottom:0,left:0,right:0,flexDirection:'row',backgroundColor:P.bg,borderTopWidth:1,borderColor:P.line,paddingTop:10,paddingBottom:Math.max(ins.bottom,12)+8,backgroundColor:P.tab,...GLASS}}>
   {tabs.map(t=>{const color=tab===t[0]?P.clay:navMuted;const icon=t[0]==='home'?'home':'book-open';return <Pressable key={t[0]} accessibilityRole="tab" accessibilityState={{selected:tab===t[0]}} onPress={()=>setTab(t[0])} style={{flex:1,alignItems:'center',gap:4,minHeight:44}}>{t[0]==='prayer'?<MosqueIcon size={22} color={color}/>:t[0]==='quran'?<QuranIcon size={22} color={color}/>:<Feather name={icon} size={22} color={color}/>}<T raw style={{fontSize:11,lineHeight:13,color,fontWeight:tab===t[0]?'700':'500',letterSpacing:.2}}>{t[1]}</T></Pressable>})}</View>
  {askOpen&&<Pressable accessibilityRole="button" onPress={()=>setQuestionForm(true)} style={{position:'absolute',right:18,bottom:78+ins.bottom,flexDirection:'row',alignItems:'center',gap:8,backgroundColor:P.clay,borderRadius:99,paddingVertical:13,paddingHorizontal:19,shadowColor:'#30231c',shadowOpacity:.2,shadowRadius:8,shadowOffset:{width:0,height:4},elevation:4}}><Ic n="add" s={18} c="#fff"/><T style={{color:'#fff',fontSize:13,fontWeight:'600'}}>Ask a question</T></Pressable>}
  <GuideView guide={guide} gs={gs} jump={jumpGuide} close={()=>setGuide(null)}/>
  <Sheets sheet={sheet} close={()=>setSheet(null)}/>
  <QuestionForm open={questionForm} close={()=>setQuestionForm(false)}/>
  <Celebrate info={celebrate} close={()=>setCelebrate(null)}/>
  <Onboarding open={onboard} finish={()=>setOnboard(false)}/>
  <LessonPlayer lessonId={lessonId} close={()=>setLessonId(null)}/>
 </View></Ctx.Provider>}

/* Prayer tab icon: a small mosque drawn in Feather's style (24 grid, 2px round strokes) so it sits with the other tab icons. */
function MosqueIcon({size=22,color}){
 return<View style={{width:size,height:size+2,alignItems:'center',justifyContent:'center'}}><Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
  <Path d="M12 2v2.5"/>
  <Path d="M5.5 12.5c0-4 3-6.3 6.5-8 3.5 1.7 6.5 4 6.5 8"/>
  <Path d="M4.5 21v-8.5h15V21"/>
  <Path d="M2.5 21h19"/>
  <Path d="M9.5 21v-3.5a2.5 2.5 0 0 1 5 0V21"/>
 </Svg></View>
}

/* Quran tab icon: an open mushaf resting on a rahl (folding stand), drawn in the same Feather style. */
function QuranIcon({size=22,color}){
 return<View style={{width:size,height:size+2,alignItems:'center',justifyContent:'center'}}><Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
  <Path d="M12 6.5C10 5 7.3 4.5 3.5 4.8v8.4c3.8-.3 6.5.3 8.5 1.8 2-1.5 4.7-2.1 8.5-1.8V4.8C16.7 4.5 14 5 12 6.5z"/>
  <Path d="M12 6.5V15"/>
  <Path d="M7 21l10-5.5"/>
  <Path d="M17 21L7 15.5"/>
 </Svg></View>
}

/* ---------- Home ---------- */
/* Theme switch: follows the phone by default; tap to cycle Light, Dark, then back to Auto. */
function ThemeToggle(){
 const{P,s,up}=useContext(Ctx),cur=s.theme||'system',nextMode={system:'light',light:'dark',dark:'system'}[cur];
 const icon={system:'contrast-outline',light:'sunny-outline',dark:'moon-outline'}[cur],label={system:'Auto',light:'Light',dark:'Dark'}[cur];
 return<Pressable accessibilityRole="button" accessibilityLabel={`Theme: ${label}. Switch to ${nextMode==='system'?'automatic':nextMode}`} hitSlop={6} onPress={()=>{haptic.select();up({theme:nextMode})}}
  style={[{flexDirection:'row',alignItems:'center',gap:5,height:40,paddingHorizontal:13,borderRadius:20,backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}>
  <Ic n={icon} s={16} c={P.ink}/><T style={{fontSize:13,fontWeight:'600'}}>{label}</T>
 </Pressable>
}

const UNIT_SHORT={shahada:'Shahada',beliefs:'Beliefs',pillars:'Pillars',purity:'Purity',prayer:'Prayer',quran:'Quran',daily:'Daily life',community:'Community'};
function Home(){
 const{P,s,up,now,setTab,openGuide,setSheet,openLearn,openLesson}=useContext(Ctx),{next}=pst(s.loc,new Date(now));
 const day=Math.floor((now-s.first)/864e5)+1;
 /* Progress comes from the Learn path: the next lesson not yet done, or the one left half-way. */
 const doneCount=FLAT.filter(l=>lessonDone(l,s)).length,cur=FLAT.find(l=>!lessonDone(l,s));
 const resL=s.resume&&findLesson(s.resume.id),res=resL&&resL.kind==='lesson'&&!lessonDone(resL,s)&&lessonOpen(resL,s)?s.resume:null;
 const target=res?resL:cur,gs=target&&target.kind==='guide'?((G[target.guide]||{}).steps||[]).length:0,gp=target&&target.kind==='guide'?Math.min(s.prog[target.guide]||0,gs):0;
 const midway=!!res||(target&&target.kind==='guide'&&gp>0);
 const segN=!target?1:res?target.cards.length:target.kind==='guide'?gs:target.unit.lessons.length;
 const segF=!target?1:res?res.pos:target.kind==='guide'?gp:target.unit.lessons.filter(l=>lessonDone(l,s)).length;
 const curUi=target?target.ui:COURSE.length-1,start=Math.max(0,Math.min(curUi-1,COURSE.length-4)),units=COURSE.slice(start,start+4);
 const unitState=u=>{const ls=FLAT.filter(l=>l.unit===u);return ls.every(l=>lessonDone(l,s))?'done':ls.some(l=>lessonOpen(l,s))?'open':'locked'};
 const openUnit=u=>{const ls=FLAT.filter(l=>l.unit===u),n=ls.find(l=>!lessonDone(l,s)&&lessonOpen(l,s));haptic.tap();if(n)openLesson(n.id);else openLearn('path')};
 return<View style={{paddingTop:9,marginHorizontal:2}}>
  <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Pressable accessibilityRole="button" accessibilityLabel="Change your name" onPress={()=>setSheet('name')} style={{flexShrink:1,minHeight:40,justifyContent:'center',paddingRight:8}}><T style={{color:P.clay,fontWeight:'600',fontSize:13}}>Peace be with you{s.name?`, ${s.name}`:''}</T></Pressable><View style={{flexDirection:'row',alignItems:'center',gap:12}}><Label>Day {day}</Label><ThemeToggle/></View></View>
  <H1 style={{fontSize:27,lineHeight:32,marginTop:5}}>Welcome home.</H1>
  <Pressable accessibilityRole="button" accessibilityLabel={`${next.n} at ${fmt(next.t)}, in ${dur(next.t-now)}`} onPress={()=>setTab('prayer')} style={{flexDirection:'row',alignItems:'center',gap:6,alignSelf:'flex-start',marginTop:16,minHeight:40,paddingHorizontal:13,borderRadius:99,borderWidth:1,borderColor:P.line,backgroundColor:P.card}}><Ic n="moon-outline" s={16} c={P.clay}/><T style={{fontWeight:'600',fontSize:13}}>{next.n} · {fmt(next.t)}</T><M style={{fontSize:13}}>{`in ${dur(next.t-now)}`}</M></Pressable>
  <Pressable accessibilityRole="button" accessibilityLabel={target?`${midway?'Continue':'Start'} ${target.title}`:'Review your path'} onPress={()=>{haptic.tap();target?openLesson(target.id):openLearn('path')}}><Card style={{marginTop:16.5,paddingVertical:19,paddingHorizontal:18,shadowColor:'#000',shadowOpacity:.1,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:3}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
    <View style={{flex:1}}>
     <T raw style={{fontSize:11,fontWeight:'600',letterSpacing:.8,color:P.clay}}>{!target?'ALL DONE':midway?'CONTINUE':doneCount===0?'START HERE':'UP NEXT'}</T>
     <T serif numberOfLines={2} style={{fontSize:17,lineHeight:22,marginTop:2}}>{target?rich(target.title):'Review any lesson'}</T>
     <M style={{fontSize:13,marginTop:2}}>{!target?'Path complete':res?`Card ${res.pos+1} of ${target.cards.length}`:target.kind==='guide'&&gp>0?`Step ${gp+1} of ${gs}`:`${UNIT_SHORT[target.unit.id]||target.unit.title} · ${target.min} min`}</M>
    </View>
    <View style={{width:36,height:36,borderRadius:18,backgroundColor:P.clay,alignItems:'center',justifyContent:'center'}}><Ic n={midway?'play':'arrow-forward-outline'} s={16} c="#fff"/></View></View><Segs n={Math.max(segN,1)} f={segF}/></Card></Pressable>
  <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:32}}><Label>Your path</Label><M>Step {curUi+1} of {COURSE.length}</M></View>
  <View style={{flexDirection:'row',marginTop:12,position:'relative'}}><View pointerEvents="none" style={{position:'absolute',top:20,left:'12.5%',right:'12.5%',height:1,backgroundColor:P.line}}/>{units.map(u=>{const st=unitState(u),here=u===(target&&target.unit);return<Pressable key={u.id} accessibilityRole="button" accessibilityLabel={`Open ${u.title}`} onPress={()=>openUnit(u)} style={{flex:1,alignItems:'center'}}><View style={{width:40,height:40,borderRadius:20,borderWidth:here?1.2:0,borderColor:here&&!P.isDark?'#AA7A6B':P.line,backgroundColor:P.bg,alignItems:'center',justifyContent:'center',marginBottom:5}}>{st==='done'?<Ic n="checkmark" s={16} c={P.clay}/>:<Ic n={u.icon+'-outline'} s={16} c={here?P.clay:P.mut}/>}</View><M numberOfLines={1} style={{fontSize:12,fontWeight:here?'600':'400',color:here?P.ink:P.mut,textAlign:'center'}}>{UNIT_SHORT[u.id]||u.title}</M></Pressable>})}</View>
  <View style={{flexDirection:'row',gap:10,marginTop:27}}>
   {[
    {icon:'chatbubble-outline',title:'Ask anything',subtitle:'Privately',onPress:()=>openLearn('questions')},
    {icon:'book-outline',title:'How prayer works',subtitle:'No rush',onPress:()=>openGuide('salah')}
   ].map((item,index)=><Pressable key={item.title} accessibilityRole="button" accessibilityLabel={`${item.title}. ${item.subtitle}`} onPress={item.onPress} style={{flex:1,height:116,borderRadius:21,borderWidth:1,borderColor:P.line,backgroundColor:index===0?P.soft:P.card,padding:12,justifyContent:'space-between'}}>
    <View style={{width:30,height:30,borderRadius:15,backgroundColor:index===0?P.card:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n={item.icon} s={14} c={P.clay}/></View>
    <View style={{flexDirection:'row',alignItems:'center',gap:5}}>
     <View style={{flex:1}}><T serif numberOfLines={2} style={{fontSize:15,lineHeight:19}}>{item.title}</T><M style={{fontSize:12,marginTop:2}}>{item.subtitle}</M></View>
     <Ic n="arrow-forward" s={13} c={P.clay}/>
    </View>
   </Pressable>)}
  </View>
  <AyahCard/>
  <Card style={{padding:0,overflow:'hidden',marginTop:24,shadowColor:'#30231c',shadowOpacity:.08,shadowRadius:16,shadowOffset:{width:0,height:7},elevation:2}}><Image source={require('./assets/home-welcome-pack-mobile.jpg')} accessibilityLabel="A Qur’an and welcome note in an open gift box" style={{width:'100%',height:222,backgroundColor:P.soft}} resizeMode="cover"/>
   <View style={{padding:16,paddingBottom:21}}><T serif style={{fontStyle:'italic',color:P.clay,fontSize:12}}>Our gift to you</T><T serif style={{fontSize:16,marginVertical:5}}>Your welcome pack</T><M style={{fontSize:12,lineHeight:18,marginBottom:12}}>A Qur’an in English, a guided prayer mat and a few gentle guides. Free for you, just £4.95 postage.</M><Btn label={s.order?'Request received':'Order my pack'} onPress={()=>!s.order&&setSheet('order')}/></View></Card>
  <View style={{height:24}}/></View>}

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
     {step:'2',title:`${sh.n} prayer`,sub:`${RK[sh.n]} units · about ${RK[sh.n]+2} min`,onPress:()=>openGuide('salah',sh.n),icon:'arrow-forward'}
    ].map((item,i)=><Pressable key={item.step} accessibilityRole="button" onPress={item.onPress} style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:18,paddingVertical:14,borderTopWidth:i?1:0,borderColor:P.line}}>
     <View style={{width:26,height:26,borderRadius:13,backgroundColor:i?P.clay:P.soft,alignItems:'center',justifyContent:'center'}}><T style={{fontSize:12,color:i?'#fff':P.clay}}>{item.step}</T></View>
     <View style={{flex:1}}><T style={{fontSize:14,fontWeight:'500'}}>{item.title}</T><M>{item.sub}</M></View>
     {i?<View style={{width:30,height:30,borderRadius:15,backgroundColor:P.clay,alignItems:'center',justifyContent:'center'}}><Ic n={item.icon} s={16} c="#fff"/></View>:<Ic n="chevron-forward" s={18} c={P.mut}/>}
    </Pressable>)}
   </Card>
   <Label style={{marginTop:28,marginBottom:10}}>Today’s prayers</Label>
   <Card style={{padding:6,borderRadius:24,marginTop:0}}>{ORDER.map(n=>{const on=cur?cur.n===n:st.next.n===n;return<View key={n} style={{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:12,paddingVertical:11,borderRadius:20,backgroundColor:on?P.card:'transparent',borderWidth:on?1:0,borderColor:P.line}}>
    <Ic n={n==='Isha'?'moon-outline':'sunny-outline'} s={16} c={on?P.clay:P.mut}/><T style={{flex:1,fontSize:14,color:on?P.ink:P.mut,fontWeight:on?'500':'400'}}>{n}</T><M numberOfLines={1} style={{width:76,textAlign:'right'}}>{RK[n]} units</M><T style={{width:58,textAlign:'right',fontVariant:['tabular-nums'],fontSize:15,color:on?P.clay:P.mut,fontWeight:on?'500':'400'}}>{fmt(TM[n])}</T><View style={{width:8,alignItems:'center'}}>{s.prayed[dk+n]?<Ic n="checkmark" s={13} c={P.clay}/>:on?<View style={{width:5,height:5,borderRadius:3,backgroundColor:P.clay}}/>:null}</View>
   </View>})}</Card>
   <Card style={{flexDirection:'row',alignItems:'center',paddingVertical:14,marginTop:23}}><View style={{flex:1}}><T style={{fontSize:14}}>Adhan reminders</T><M>A soft chime at each prayer</M></View><Switch value={s.rem} onValueChange={v=>up({rem:v})} trackColor={{true:P.clay,false:P.line}}/></Card>
  </View>}</View>}

function Qibla(){
 const{P,s}=useContext(Ctx),[h,setH]=useState(null),[err,setErr]=useState(false),q=qibla(s.loc);
 useEffect(()=>{let sub;(async()=>{try{const{status}=await Location.requestForegroundPermissionsAsync();if(status!=='granted')throw 0;
  sub=await Location.watchHeadingAsync(x=>setH(x.trueHeading>=0?x.trueHeading:x.magHeading))}catch(e){setErr(true)}})();return()=>sub&&sub.remove()},[]);
 const diff=h==null?null:((q-h+540)%360)-180,ok=diff!=null&&Math.abs(diff)<4;
 useEffect(()=>{if(ok)haptic.tap()},[ok]);
 return<View style={{alignItems:'center',marginTop:28}}><View style={{width:260,height:260,alignItems:'center',justifyContent:'center'}}>
  <Svg width={260} height={260} viewBox="0 0 200 200" style={{position:'absolute'}}><Circle cx="100" cy="100" r="92" stroke={ok?P.clay:P.line} strokeWidth="3" fill="none"/>
   <SG rotation={-(h||0)} origin="100,100"><SText x="100" y="28" textAnchor="middle" fontSize="14" fill={P.mut}>N</SText><SG rotation={q} origin="100,100"><Circle cx="100" cy="22" r="11" fill={P.clay}/><Path d="M100 50V36" stroke={P.clay} strokeWidth="2"/></SG></SG><Path d="M100 188l-6 10h12z" fill={P.ink}/></Svg>
  <T serif style={{fontSize:44}}>{Math.round(q)}°</T><M>from north</M></View>
  <T serif style={{fontSize:20,marginTop:14,minHeight:28}}>{h==null?'':ok?'You’re facing the qibla':`Turn ${diff>0?'right':'left'} ${Math.round(Math.abs(diff))}°`}</T>
  <M style={{textAlign:'center',marginTop:8,paddingHorizontal:20}}>Mecca is about {distKm(s.loc).toLocaleString()} km from {s.loc.name}. {err?'Compass unavailable. Use the angle above with a map.':'Hold your phone flat and turn until the marker sits at the top.'}</M></View>}

/* ---------- Learn: a gentle, step-by-step path ---------- */
const LEARN_TOPICS=[
 ['new-muslim-basics','New Muslim basics','A calm overview of what matters now and what can wait.'],
 ['beliefs','Core beliefs in Islam','Tawhid, the six articles of faith, and how belief shapes daily life.'],
 ['five-pillars','The five pillars of Islam','The five practices and what they mean for new Muslims.'],
 ['prayer','Understanding prayer (salah)','The five prayers, their times, and how prayer is performed.'],
 ['purification','Purification in Islam','Wudu, ghusl, and common questions about ritual cleanliness.'],
 ['quran','The Quran: a beginner’s guide','Translations, where to begin, and how to get help with difficult verses.'],
 ['prophet-muhammad','Prophet Muhammad and his life story (seerah)','An introduction to the Prophet’s life and example.'],
 ['character','Islamic character and ethics','Patience, gratitude, honesty, and kindness in the Prophetic example.'],
 ['dua-and-dhikr','Supplication and remembrance (dua and dhikr)','Simple supplications and remembrance, with meanings and sources.'],
 ['fasting','Fasting and Ramadan','Fasting, exemptions, suhoor, iftar, and Eid al-Fitr.'],
 ['family-and-identity','Family and identity','Navigating family conversations, culture, names, and boundaries.'],
 ['masjid-and-community','Masjid and community','What to expect at a masjid and how to find a healthy community.'],
 ['community','Building your Muslim community','Finding a mosque, Muslim friends, and convert support.'],
 ['halal-living','Halal living','Everyday guidance on food, money, social life, and choices.'],
 ['modesty','Modesty','Clothing, interactions, and growing at a comfortable pace.'],
 ['menstruation-and-worship','Menstruation and worship: a guide for sisters','Worship during and after a period, with notes on scholarly differences.'],
 ['questions-and-doubts','Questions and doubts','Making space for questions without online overload.'],
 ['why-muslims-differ','Why Muslims differ: schools and labels','Why practices can differ and how to approach those differences.'],
 ['grief-and-loss','Grief and loss','Islamic guidance on mourning, comfort, and seeking support.'],
 ['end-of-life-decisions','End-of-life decisions','Islamic perspectives on care, treatment, MAID, and organ donation.'],
 ['wills-and-inheritance','Wills and inheritance','Muslim wills, inheritance, and Canadian law.'],
 ['thinking-about-islam','Thinking about Islam?','A gentle first look at Islam and what saying the Shahada involves.']
];
// Each unit on the path. Guide units open the full-screen lesson; reading units open the lesson player.
const OK_GREEN='#3E7B3A',OK_EDGE='#2B5828',NO_RED='#B5482F',NO_EDGE='#86331F';
const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const withToday=days=>{const k=dayKey(new Date()),list=days||[];return list.includes(k)?list:[...list,k].slice(-120)};
const streakOf=(days,now)=>{const set=new Set(days||[]);const d=new Date(now);if(!set.has(dayKey(d)))d.setDate(d.getDate()-1);let n=0;while(set.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}return n};
const FLAT=COURSE.flatMap((u,ui)=>u.lessons.map((l,li)=>({...l,unit:u,ui,li})));
const findLesson=id=>FLAT.find(l=>l.id===id);
const lessonDone=(l,s)=>l.kind==='guide'?s.done.includes(l.guide):!!(s.lessons||{})[l.id];
const lessonOpen=(l,s)=>{const i=FLAT.indexOf(l);return i===0||lessonDone(l,s)||lessonDone(FLAT[i-1],s)};
const tint=(hex,a)=>hex+Math.round(a*255).toString(16).padStart(2,'0');

/* An eight-point star, the ornament used across the path */
function Star8({size=24,color,opacity=1}){
 const c=size/2,r=size/2,k=r*0.72;
 const sq=a=>[0,1,2,3].map(i=>{const t=a+i*Math.PI/2;return`${c+k*Math.cos(t)*1.41},${c+k*Math.sin(t)*1.41}`}).join(' ');
 return<Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{opacity}}>
  <Path d={`M${sq(Math.PI/4).split(' ').join(' L')} Z`} fill={color}/>
  <Path d={`M${sq(0).split(' ').join(' L')} Z`} fill={color}/>
 </Svg>
}

function LearnSegments(){
 const{P,learnView,setLearnView}=useContext(Ctx);
 const items=[['path','Path','map-outline'],['duas','Duas','hand-left-outline'],['watch','Watch','play-circle-outline'],['questions','Ask','chatbubbles-outline']];
 return<View accessibilityRole="tablist" style={[{flexDirection:'row',backgroundColor:P.seg,borderRadius:99,padding:4,marginBottom:22},P.glass&&GLASS,P.flat&&{borderWidth:1,borderColor:P.edge}]}>
  {items.map(([id,label,icon])=>{const on=learnView===id;return<Pressable key={id} accessibilityRole="tab" accessibilityState={{selected:on}} onPress={()=>{if(!on)haptic.select();setLearnView(id)}} style={{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5,minHeight:42,borderRadius:99,backgroundColor:on?(P.segOn||P.card):'transparent',shadowColor:'#30231c',shadowOpacity:on?.08:0,shadowRadius:6,shadowOffset:{width:0,height:2}}}>
   <T numberOfLines={1} style={{fontSize:14,fontWeight:on?'600':'500',color:on?P.ink:P.mut}}>{label}</T>
  </Pressable>})}
 </View>
}

/* ---------- Go deeper: tafsir and fiqh video courses ---------- */
const lessonSeen=(l,s)=>!!(s.watched||{})[l.key];
const courseStats=(c,s)=>{const ls=courseLessons(c),done=ls.filter(l=>lessonSeen(l,s)).length,next=ls.find(l=>!lessonSeen(l,s));return{ls,done,total:ls.length,next,pct:ls.length?done/ls.length:0}};
const courseThumb=c=>{const l=c.lessons.find(x=>x.id);return l&&ytThumb(l.id)};

function CourseCard({c,shelf,onOpen}){
 const{P,s}=useContext(Ctx),{done,total,next,pct}=courseStats(c,s),th=courseThumb(c),started=done>0,finished=!next;
 const cta=finished?'Watch again':started?`Continue · Lesson ${next.n}`:'Start course';
 return<Pressable accessibilityRole="button" accessibilityLabel={`${c.title}, ${c.teacher}, ${total} lessons, ${done} complete. ${cta}`} onPress={()=>{haptic.tap();onOpen(c)}} style={[{borderRadius:24,overflow:'hidden',backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}>
  <View style={{flexDirection:'row',gap:14,padding:14}}>
   <View style={{width:112,aspectRatio:16/9,borderRadius:14,overflow:'hidden',backgroundColor:shelf.color,alignSelf:'flex-start'}}>
    {th&&<Image source={{uri:th}} accessible={false} style={{width:'100%',height:'100%'}} resizeMode="cover"/>}
    <View pointerEvents="none" style={{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(0,0,0,.2)',alignItems:'center',justifyContent:'center'}}><Ionicons name="play" size={20} color="#fff"/></View>
   </View>
   <View style={{flex:1,minWidth:0}}>
    <T raw style={{fontSize:11,fontWeight:'700',letterSpacing:.8,color:P.clay}}>{(c.level||'Intermediate').toUpperCase()} · {total} LESSONS</T>
    <T serif numberOfLines={2} style={{fontSize:19,lineHeight:24,marginTop:3}}>{rich(c.title)}</T>
    <M numberOfLines={2} style={{fontSize:13,lineHeight:18,marginTop:2}}>{c.teacher}</M>
   </View>
  </View>
  <View style={{paddingHorizontal:14,paddingBottom:14}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
    <View style={{flex:1,height:6,borderRadius:3,backgroundColor:P.line,overflow:'hidden'}}><View style={{height:6,width:`${pct*100}%`,borderRadius:3,backgroundColor:finished?OK_GREEN:P.clay}}/></View>
    <T raw style={{fontSize:12,color:P.mut,minWidth:60,textAlign:'right'}}>{done} of {total}</T>
   </View>
   <View style={{marginTop:12,minHeight:44,borderRadius:14,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,backgroundColor:started?P.clay:tint(P.clay,.12)}}>
    <Ionicons name={finished?'refresh':'play'} size={15} color={started?'#fff':P.clay}/><T style={{fontSize:15,fontWeight:'700',color:started?'#fff':P.clay}}>{cta}</T>
   </View>
  </View>
 </Pressable>
}

function Watch(){
 const{P,s}=useContext(Ctx),[open,setOpen]=useState(null);
 const doneCount=FLAT.filter(l=>lessonDone(l,s)).length;
 return<View style={{marginHorizontal:2}}>
  <T serif style={{fontSize:32,lineHeight:38}}>Go deeper</T>
  <M style={{fontSize:15,lineHeight:21,marginTop:4}}>Courses in tafsir and fiqh from trusted teachers, lesson by lesson.</M>
  {doneCount<8&&<View style={[{flexDirection:'row',gap:12,alignItems:'center',marginTop:18,padding:14,borderRadius:18,backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}>
   <Ic n="compass-outline" s={20} c={P.clay}/><T style={{flex:1,fontSize:14,lineHeight:20}}>These go beyond the basics. If you’re new, the Path is the best place to start.</T>
  </View>}
  {VIDEO_SHELVES.map(sh=><View key={sh.id} style={{marginTop:28}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:10,marginBottom:12}}>
    <View style={{width:34,height:34,borderRadius:11,backgroundColor:sh.color,alignItems:'center',justifyContent:'center'}}><Ionicons name={sh.icon} size={18} color="#fff"/></View>
    <View style={{flex:1}}><T style={{fontSize:19,fontWeight:'700'}}>{sh.title}</T><M style={{fontSize:13}}>{sh.sub}</M></View>
   </View>
   {sh.courses.length?<View style={{gap:12}}>{sh.courses.map(c=><CourseCard key={c.id} c={c} shelf={sh} onOpen={x=>setOpen({c:x,shelf:sh})}/>)}</View>
   :<View style={{borderRadius:20,borderWidth:1.5,borderStyle:'dashed',borderColor:P.line,padding:18,alignItems:'center',backgroundColor:P.soft}}>
    <Ic n="play-circle-outline" s={26} c={P.mut}/><T style={{fontSize:15,fontWeight:'600',marginTop:6}}>Courses coming soon</T><M style={{fontSize:13,textAlign:'center',marginTop:2}}>We’re choosing {sh.title.toLowerCase()} courses from teachers we trust.</M>
   </View>}
  </View>)}
  <M style={{fontSize:13,lineHeight:19,textAlign:'center',marginTop:26,paddingHorizontal:12}}>Where scholars differ, follow what your local teacher advises.</M>
  <CourseView open={open} close={()=>setOpen(null)}/>
 </View>
}

/* The player: on the web the video plays inline; on phones it opens in YouTube.
   A lesson with no video id yet shows a card that opens the course playlist on YouTube. */
function VideoFrame({lesson,c,color}){
 const id=lesson&&lesson.id;
 if(!id)return<View style={{flex:1,backgroundColor:color,alignItems:'center',justifyContent:'center',padding:20}}>
  <T raw style={{color:'rgba(255,255,255,.75)',fontSize:12,fontWeight:'700',letterSpacing:1}}>LESSON {lesson&&lesson.n}</T>
  <T raw style={{color:'#fff',fontSize:16,fontWeight:'600',textAlign:'center',marginTop:6,marginBottom:14}}>This lesson plays on YouTube for now</T>
  {c.youtube?<Pressable accessibilityRole="link" onPress={()=>Linking.openURL(ytList(c.youtube))} style={{flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:16,minHeight:42,borderRadius:99,backgroundColor:'#fff'}}><Ionicons name="logo-youtube" size={18} color={color}/><T raw style={{fontSize:14,fontWeight:'700',color}}>Open the course playlist</T></Pressable>:null}
 </View>;
 if(Platform.OS==='web')return React.createElement('iframe',{key:id,src:ytEmbed(id),title:`Lesson ${lesson.n}: ${lesson.title}`,allow:'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen',allowFullScreen:true,style:{border:0,width:'100%',height:'100%',display:'block'}});
 return<Pressable accessibilityRole="button" accessibilityLabel="Play in YouTube" onPress={()=>Linking.openURL(ytWatch(id,c.youtube))} style={{flex:1}}>
  <Image source={{uri:ytThumb(id)}} accessible={false} style={{width:'100%',height:'100%'}} resizeMode="cover"/>
  <View style={{...StyleSheet.absoluteFillObject,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(0,0,0,.25)'}}><View style={{width:64,height:64,borderRadius:32,backgroundColor:'rgba(0,0,0,.6)',alignItems:'center',justifyContent:'center'}}><Ionicons name="play" size={30} color="#fff"/></View></View>
 </Pressable>
}

function LessonRow({l,i,on,seen,color,dark,onPress}){
 const{P}=useContext(Ctx);
 return<Pressable noScale accessibilityRole="button" accessibilityState={{selected:on}} accessibilityLabel={`Lesson ${l.n}: ${l.title}${seen?', complete':''}${on?', playing':''}`} onPress={onPress}
  style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:14,paddingVertical:12,minHeight:56,borderTopWidth:i?1:0,borderColor:P.line,backgroundColor:on?tint(color,dark?.3:.1):'transparent'}}>
  <View style={{width:32,height:32,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:seen?OK_GREEN:on?color:'transparent',borderWidth:seen||on?0:1.5,borderColor:P.line}}>
   {seen?<Ionicons name="checkmark" size={18} color="#fff"/>:on?<Ionicons name="play" size={14} color="#fff"/>:<T raw style={{fontSize:13,fontWeight:'700',color:P.mut}}>{l.n}</T>}
  </View>
  <View style={{flex:1,minWidth:0}}>
   <T numberOfLines={2} style={{fontSize:15,lineHeight:20,fontWeight:on?'700':'500'}}>{rich(l.title)}</T>
   {(l.min||!l.id)?<M style={{fontSize:12,marginTop:1}}>{[l.min&&`${l.min} min`,!l.id&&'On YouTube'].filter(Boolean).join(' · ')}</M>:null}
  </View>
  {on&&<T raw style={{fontSize:11,fontWeight:'700',letterSpacing:.6,color:dark?'#fff':color}}>NOW</T>}
 </Pressable>
}

function CourseView({open,close}){
 const{P,s,up}=useContext(Ctx),ins=useSafeAreaInsets(),reduced=useReducedMotion(),scroll=useRef(null);
 const c=open&&open.c,sh=open&&open.shelf;
 const[cur,setCur]=useState(0);
 useEffect(()=>{if(c){const ls=courseLessons(c),i=ls.findIndex(l=>!lessonSeen(l,s));setCur(i<0?0:i)}},[c&&c.id]);
 if(!c)return null;
 const{ls,done,total,pct}=courseStats(c,s),l=ls[cur]||ls[0],seen=lessonSeen(l,s),last=cur>=total-1,dark=!!P.isDark,finished=done===total;
 const mark=(k,on=true)=>up(o=>({watched:{...(o.watched||{}),[k]:on||undefined}}));
 const play=i=>{haptic.tap();setCur(i);scroll.current&&scroll.current.scrollTo({y:0,animated:!reduced})};
 const completeNext=()=>{haptic.ok();mark(l.key);if(!last)play(cur+1)};
 const secs=courseSections(c,ls);
 return<Modal visible animationType="slide" onRequestClose={close}>
  <GlassCtx.Provider value={dark}>
  <View style={{flex:1,backgroundColor:P.shade}}>
   <StatusBar barStyle={dark?'light-content':'dark-content'}/>
   <View style={{paddingTop:ins.top+8,paddingHorizontal:14,paddingBottom:10,flexDirection:'row',alignItems:'center',gap:12}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close course" onPress={close} hitSlop={8} style={[{width:42,height:42,borderRadius:21,alignItems:'center',justifyContent:'center',backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}><Ic n="chevron-down" s={22} c={P.ink}/></Pressable>
    <View style={{flex:1}}><T raw numberOfLines={1} style={{fontSize:12,fontWeight:'700',letterSpacing:1,color:P.clay}}>{sh.title.toUpperCase()} COURSE</T><T numberOfLines={1} style={{fontSize:15,fontWeight:'600'}}>{rich(c.title)}</T></View>
   </View>
   <View style={{width:'100%',aspectRatio:16/9,backgroundColor:'#000'}}><VideoFrame lesson={l} c={c} color={sh.color}/></View>
   <ScrollView ref={scroll} contentContainerStyle={{padding:18,paddingBottom:40+ins.bottom}} showsVerticalScrollIndicator={false}>
    <A.View key={cur} style={enter(reduced,240,8)}>
     <T raw style={{fontSize:13,color:P.mut}}>Lesson {l.n} of {total}{l.min?` · ${l.min} min`:''}</T>
     <T serif style={{fontSize:24,lineHeight:30,marginTop:4}}>{rich(l.title)}</T>
     <View style={{flexDirection:'row',gap:10,marginTop:14,flexWrap:'wrap'}}>
      {seen&&!last?<Pressable accessibilityRole="button" onPress={()=>play(cur+1)} style={{flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:16,minHeight:44,borderRadius:99,backgroundColor:P.clay}}><T style={{fontSize:14,fontWeight:'700',color:'#fff'}}>Next lesson</T><Ionicons name="arrow-forward" size={16} color="#fff"/></Pressable>
      :!seen?<Pressable accessibilityRole="button" onPress={completeNext} style={{flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:16,minHeight:44,borderRadius:99,backgroundColor:P.clay}}><Ionicons name="checkmark" size={17} color="#fff"/><T style={{fontSize:14,fontWeight:'700',color:'#fff'}}>{last?'Complete course':'Complete & next'}</T></Pressable>:null}
      {seen&&<Pressable accessibilityRole="button" accessibilityLabel="Completed. Tap to mark as not done" onPress={()=>{haptic.select();mark(l.key,false)}} style={{flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:14,minHeight:44,borderRadius:99,borderWidth:1,borderColor:OK_GREEN,backgroundColor:tint(OK_GREEN,.14)}}>
       <Ic n="checkmark-circle" s={18} c={dark?'#8FD18A':OK_GREEN}/><T style={{fontSize:14,fontWeight:'600'}}>Completed</T>
      </Pressable>}
     </View>
    </A.View>
    {finished&&<View style={[{flexDirection:'row',alignItems:'center',gap:12,marginTop:20,padding:14,borderRadius:18,backgroundColor:tint(OK_GREEN,.14),borderWidth:1,borderColor:tint(OK_GREEN,.4)}]}>
     <Ic n="ribbon-outline" s={24} c={dark?'#8FD18A':OK_GREEN}/><View style={{flex:1}}><T style={{fontSize:15,fontWeight:'700'}}>Course complete. Mā shāʾ Allāh!</T><M style={{fontSize:13,marginTop:1}}>Keep revising with your local teacher.</M></View>
    </View>}
    <View style={[{marginTop:22,padding:16,borderRadius:20,backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}>
     <T serif style={{fontSize:20,lineHeight:26}}>{rich(c.title)}</T>
     <M style={{fontSize:13,marginTop:2}}>{c.teacher}</M>
     <View style={{flexDirection:'row',gap:8,marginTop:10,flexWrap:'wrap'}}>
      {[c.level||'Intermediate',`${total} lessons`].map(t=><View key={t} style={{paddingHorizontal:10,height:26,borderRadius:99,justifyContent:'center',backgroundColor:tint(sh.color,dark?.45:.12)}}><T raw style={{fontSize:12,fontWeight:'700',color:dark?'#fff':sh.color}}>{t}</T></View>)}
     </View>
     {c.about?<T style={{fontSize:15,lineHeight:22,marginTop:12}}>{rich(c.about)}</T>:null}
     <View style={{flexDirection:'row',alignItems:'center',gap:10,marginTop:14}}>
      <View style={{flex:1,height:6,borderRadius:3,backgroundColor:P.line,overflow:'hidden'}}><View style={{height:6,width:`${pct*100}%`,borderRadius:3,backgroundColor:finished?OK_GREEN:P.clay}}/></View>
      <T raw style={{fontSize:12,color:P.mut}}>{Math.round(pct*100)}% complete</T>
     </View>
     {c.youtube?<T raw onPress={()=>Linking.openURL(ytList(c.youtube))} style={{fontSize:13,color:P.clay,fontWeight:'600',marginTop:12}}>Open in YouTube</T>:null}
    </View>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:26,marginBottom:10}}><T style={{fontSize:18,fontWeight:'700'}}>Course content</T><M style={{fontSize:13}}>{done} of {total} complete</M></View>
    {secs.map((sec,si)=><View key={si} style={{marginTop:si?16:0}}>
     {sec.title&&<T raw style={{fontSize:12,fontWeight:'700',letterSpacing:.8,color:P.mut,marginBottom:8}}>{`PART ${si+1} · ${sec.title.toUpperCase()}`}</T>}
     <View style={[{borderRadius:20,overflow:'hidden',backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}>
      {sec.lessons.map((x,i)=><LessonRow key={x.key} l={x} i={i} on={x.n-1===cur} seen={lessonSeen(x,s)} color={sh.color} dark={dark} onPress={()=>play(x.n-1)}/>)}
     </View>
    </View>)}
   </ScrollView>
  </View>
  </GlassCtx.Provider>
 </Modal>
}

function Learn(){
 const{learnView}=useContext(Ctx);
 return<View style={{paddingTop:4}}>
  <T style={{fontSize:17,fontWeight:'700',textAlign:'center',marginBottom:16}}>Learn</T>
  <LearnSegments/>
  {learnView==='duas'?<Duas/>:learnView==='watch'?<Watch/>:learnView==='questions'?<Questions embedded/>:<LearnPath/>}
 </View>
}

function WeekRhythm({days,now}){
 const{P}=useContext(Ctx),{width:winW}=useWindowDimensions(),set=new Set(days||[]),today=new Date(now),start=new Date(today);
 start.setDate(today.getDate()-((today.getDay()+6)%7));
 return<View style={{flexDirection:'row',gap:winW<360?3:6,flexShrink:1}}>
  {['M','T','W','T','F','S','S'].map((l,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const k=dayKey(d),on=set.has(k),isToday=k===dayKey(today);
   return<View key={i} accessibilityLabel={`${d.toLocaleDateString('en-GB',{weekday:'long'})}${on?', learned':''}`} style={{width:winW<360?22:24,height:winW<360?22:24,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:on?'#D98A1E':isToday?'transparent':P.soft,borderWidth:isToday&&!on?1.5:0,borderColor:'#D98A1E'}}>
    <T raw style={{fontSize:11,lineHeight:13,fontWeight:'600',color:on?'#fff':isToday?'#B86F12':P.mut}}>{l}</T>
   </View>})}
 </View>
}

/* A chunky button with a coloured base, used for nodes and big actions */
function Chunky({color,edge,onPress,disabled,style,children,label,radius=18}){
 return<Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
  style={({pressed})=>[{backgroundColor:color,borderRadius:radius,borderBottomWidth:pressed?1:5,borderColor:edge,marginTop:pressed?4:0,marginBottom:pressed?0:0,alignItems:'center',justifyContent:'center',opacity:disabled?.45:1},style]}>{children}</Pressable>
}

/* A unit's own photo, used as clean artwork: always on its own, never with words on top. */
function UnitPhoto({unit}){
 return unit&&unit.image?<Image source={unit.image} accessible={false} resizeMode="cover" style={{width:'100%',height:'100%'}}/>
 :<View style={{flex:1,backgroundColor:unit?unit.color:'#888',alignItems:'center',justifyContent:'center'}}><Star8 size={36} color="#fff" opacity={.8}/></View>
}

const PATH_OFFSETS=[0,52,76,52,0,-52,-76,-52];
function PathNode({state,icon,title,offset,bubble,unit,onPress,guide}){
 const{P}=useContext(Ctx),reduced=useReducedMotion(),current=state==='current',locked=state==='locked',done=state==='done';
 const size=current?76:64;
 return<View style={{alignItems:'center',marginTop:bubble?4:12,width:170,transform:[{translateX:offset}]}}>
  {bubble&&<View style={{alignItems:'center',marginBottom:6}}>
   <View style={{backgroundColor:unit.color,borderRadius:12,paddingVertical:7,paddingHorizontal:14}}><T style={{fontSize:13,fontWeight:'800',color:'#fff',letterSpacing:.6}}>{bubble}</T></View>
   <View style={{width:12,height:12,backgroundColor:unit.color,transform:[{rotate:'45deg'}],marginTop:-7}}/>
  </View>}
  <View style={{width:size+18,height:size+18,alignItems:'center',justifyContent:'center'}}>
   {current&&<A.View pointerEvents="none" style={{position:'absolute',width:size+18,height:size+18,borderRadius:(size+18)/2,borderWidth:4,borderColor:unit.color,opacity:.4,...(reduced?null:{animationName:{from:{opacity:.2,transform:[{scale:.94}]},to:{opacity:.6,transform:[{scale:1.04}]}},animationDuration:'1400ms',animationIterationCount:'infinite',animationDirection:'alternate',animationTimingFunction:EASE_IN_OUT})}}/>}
   {done&&<View pointerEvents="none" style={{position:'absolute',top:-2,right:2}}><Star8 size={22} color="#D98A1E"/></View>}
   <Chunky label={`${title}${done?', completed':locked?', locked':', start'}${guide?', practice':''}`} disabled={locked} onPress={onPress} radius={size/2} color={locked?P.soft:unit.color} edge={locked?P.line:unit.edge} style={{width:size,height:size,opacity:1}}>
    <Ic n={done?'checkmark':locked?'lock-closed':icon} s={current?32:26} c={locked?P.mut:'#fff'}/>
   </Chunky>
  </View>
  <T numberOfLines={2} style={{fontSize:13,lineHeight:17,textAlign:'center',marginTop:4,color:locked?P.mut:P.ink,fontWeight:current?'700':'500'}}>{title}</T>
  {guide&&!locked&&<M style={{fontSize:12,marginTop:1}}>Practice</M>}
 </View>
}

function PathLessonRow({l,unit,s,next,onPress,first}){
 const{P}=useContext(Ctx),fl=findLesson(l.id),d=lessonDone(fl,s),o=lessonOpen(fl,s),isNext=next&&next.id===l.id;
 return<Pressable accessibilityRole="button" accessibilityState={{disabled:!o}} accessibilityLabel={`${l.title}${d?', done':isNext?', up next':!o?', locked':''}`} disabled={!o} onPress={onPress} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderTopWidth:first?0:1,borderColor:P.line}}>
  <View style={{width:34,height:34,borderRadius:17,alignItems:'center',justifyContent:'center',backgroundColor:d||isNext?unit.color:P.soft}}>
   <Ic n={d?'checkmark':isNext?'play':o?l.icon||'ellipse-outline':'lock-closed'} s={d?17:15} c={d||isNext?'#fff':P.mut}/>
  </View>
  <View style={{flex:1}}><T style={{fontSize:15,fontWeight:isNext?'700':'500',color:o?P.ink:P.mut}} numberOfLines={2}>{l.title}</T>{l.min?<M style={{fontSize:12,marginTop:1}}>{l.kind==='guide'?'Guide':'Lesson'} · {l.min} min</M>:null}</View>
  {isNext&&<T style={{fontSize:12,fontWeight:'700',color:P.clay}}>UP NEXT</T>}
 </Pressable>
}

function UnitCard({x,s,next,open,onToggle,openLesson}){
 const{P}=useContext(Ctx),reduced=useReducedMotion(),{u,ui,doneCount,state}=x,total=u.lessons.length,locked=state==='locked';
 return<View style={{marginTop:14,borderRadius:24,backgroundColor:P.card,...FG(P),overflow:'hidden',opacity:locked?.72:1}}>
  <Pressable accessibilityRole="button" accessibilityState={{expanded:open,disabled:locked}} disabled={locked||!onToggle} onPress={()=>{haptic.select();onToggle&&onToggle()}} style={{flexDirection:'row',alignItems:'center',gap:16,padding:16,paddingLeft:20}}>
   <View style={{flex:1}}>
   <M style={{fontSize:12,fontWeight:'700',letterSpacing:.6}}>UNIT {ui+1}</M>
   <T style={{fontSize:18,fontWeight:'700',marginTop:3}}>{u.title}</T>
   <M style={{fontSize:14,lineHeight:20,marginTop:3}}>{u.sub}</M>
   <View style={{flexDirection:'row',alignItems:'center',gap:6,marginTop:10}}>
    {locked?<><Ic n="lock-closed-outline" s={13} c={P.mut}/><M style={{fontSize:13}}>{total} lessons</M></>
    :state==='done'?<><Ic n="checkmark-circle" s={15} c={u.color}/><M style={{fontSize:13,fontWeight:'600'}}>Complete</M></>
    :<M style={{fontSize:13,fontWeight:'600'}}>{doneCount} of {total} lessons</M>}
   </View>
   </View>
   <View style={{width:92,height:92,borderRadius:16,overflow:'hidden'}}><UnitPhoto unit={u}/></View>
  </Pressable>
  {open&&<A.View style={[{paddingHorizontal:20,paddingBottom:8},enter(reduced,220,6)]}>
   {u.lessons.map((l,i)=><PathLessonRow key={l.id} l={l} unit={u} s={s} next={next} first={i===0} onPress={()=>openLesson(l.id)}/>)}
  </A.View>}
 </View>
}

function LearnPath(){
 const{P,s,now,openLesson}=useContext(Ctx),reduced=useReducedMotion();
 const next=FLAT.find(l=>!lessonDone(l,s)&&lessonOpen(l,s));
 const[topicsOpen,setTopicsOpen]=useState(false),[openUnit,setOpenUnit]=useState(null);
 const doneTotal=FLAT.filter(l=>lessonDone(l,s)).length;
 const streak=streakOf(s.days,now),learnedToday=(s.days||[]).includes(dayKey(new Date(now)));
 const openTopic=slug=>Linking.openURL(`https://www.revertguide.com/en/topics${slug?`/${slug}`:''}`).catch(()=>Alert.alert('Unable to open topic','Please try again.'));
 const units=COURSE.map((u,ui)=>{const doneCount=u.lessons.filter(l=>lessonDone(l,s)).length,open=u.lessons.some(l=>lessonOpen(findLesson(l.id),s));return{u,ui,doneCount,state:doneCount===u.lessons.length?'done':open?'active':'locked'}});
 return<View>
  <T style={{fontSize:28,lineHeight:34,fontWeight:'700'}}>{next?'Grow in faith':'You’ve finished the path'}</T>
  <M style={{fontSize:15,marginTop:2}}>{doneTotal} of {FLAT.length} lessons · no rush</M>
  {!next&&<View style={{marginTop:12,borderRadius:22,backgroundColor:P.card,...FG(P),padding:20,flexDirection:'row',alignItems:'center',gap:14}}><Star8 size={34} color="#D98A1E"/><M style={{flex:1,fontSize:14,lineHeight:20}}>Open any unit below to revisit a lesson.</M></View>}

  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:16}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
    <Ic n={streak?'sunny':'sunny-outline'} s={18} c="#D98A1E"/>
    <T style={{fontSize:14,fontWeight:'600'}}>{streak?`${streak} ${streak===1?'day':'days'}`:learnedToday?'Today':'This week'}</T>
   </View>
   <WeekRhythm days={s.days} now={now}/>
  </View>

  {units.map(x=>x.state==='active'?<View key={x.u.id} style={{marginTop:14}}>
   <UnitCard x={x} s={s} next={next} open={false} onToggle={null} openLesson={openLesson}/>
   <View style={{alignItems:'center',paddingTop:14,paddingBottom:8}}>{x.u.lessons.map(l=>{const fl=findLesson(l.id),d=lessonDone(fl,s),o=lessonOpen(fl,s),isNext=next&&next.id===l.id,st=d?'done':o?(isNext?'current':'open'):'locked';
    return<PathNode key={l.id} state={st} icon={l.icon} title={l.title} offset={PATH_OFFSETS[(x.ui*3+x.u.lessons.indexOf(l))%PATH_OFFSETS.length]} bubble={isNext?'START':null} unit={x.u} guide={l.kind==='guide'} onPress={()=>openLesson(l.id)}/>})}</View>
  </View>
  :<UnitCard key={x.u.id} x={x} s={s} next={next} open={openUnit===x.u.id} onToggle={()=>setOpenUnit(openUnit===x.u.id?null:x.u.id)} openLesson={openLesson}/>)}

  <Pressable accessibilityRole="button" accessibilityState={{expanded:topicsOpen}} onPress={()=>setTopicsOpen(!topicsOpen)} style={{flexDirection:'row',alignItems:'center',gap:14,marginTop:32,padding:16,borderRadius:22,backgroundColor:P.card,...FG(P)}}>
   <View style={{width:40,height:40,borderRadius:20,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n="library-outline" s={19} c={P.clay}/></View>
   <View style={{flex:1}}><T style={{fontSize:15,fontWeight:'700'}}>Keep exploring</T><M style={{fontSize:13}}>{LEARN_TOPICS.length} guides from Revert Guide</M></View>
   <Ic n={topicsOpen?'chevron-up':'chevron-down'} s={17} c={P.mut}/>
  </Pressable>
  {topicsOpen&&<A.View style={enter(reduced,220,6)}><Card style={{paddingVertical:0,paddingHorizontal:16,marginTop:10,borderRadius:22,borderWidth:0}}>
   {LEARN_TOPICS.map(([slug,title,description],i)=><Pressable key={slug} accessibilityRole="link" onPress={()=>openTopic(slug)} style={{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:13,borderTopWidth:i?1:0,borderColor:P.line}}>
    <View style={{flex:1}}><T style={{fontSize:14,fontWeight:'600'}}>{title}</T><M style={{fontSize:13,lineHeight:18,marginTop:2}}>{description}</M></View><Ic n="open-outline" s={16} c={P.mut}/>
   </Pressable>)}
   <Pressable accessibilityRole="link" onPress={()=>openTopic('')} style={{paddingVertical:14,alignItems:'center',borderTopWidth:1,borderColor:P.line}}><T style={{fontSize:14,color:P.clay,fontWeight:'600'}}>Visit all Revert Guide topics</T></Pressable>
  </Card></A.View>}
  <M style={{textAlign:'center',fontSize:12,lineHeight:18,marginTop:22,paddingHorizontal:16,marginBottom:8}}>Lessons follow mainstream Sunni teaching. Where schools differ, follow your local mosque.</M>
 </View>
}

/* ---------- Onboarding: six calm steps over the photo backdrops ---------- */
const JOURNEY=[
 ['new','I just took my shahada','Welcome. We’ll start with the first steps.'],
 ['year','Within the last year','Small, steady habits. No pressure.'],
 ['while','Coming back after a while','Pick up wherever feels right.'],
 ['exploring','Still exploring Islam','Take your time.'],
];
const GOALS=[['pray','Learn to pray','moon-outline'],['basics','The basics','sparkles-outline'],['quran','Read the Quran','book-outline'],['duas','Daily duas','hand-left-outline']];
const OB_STEPS=['welcome','name','journey','goals','reminders','ready'];
const OB_PHOTO={welcome:'home',name:'home',journey:'learn',goals:'learn',reminders:'prayer',ready:'quran'};
/* Onboarding glass: frosted cards over the photo, with a bright hairline edge. */
const OB_EDGE=P=>P.isDark?'rgba(255,255,255,.14)':'rgba(255,255,255,.85)';
const OB_GLASS=P=>({...(Platform.OS==='web'?{backdropFilter:'blur(22px) saturate(150%)',WebkitBackdropFilter:'blur(22px) saturate(150%)'}:null),shadowColor:'#2A2018',shadowOpacity:P.isDark?.25:.08,shadowRadius:20,shadowOffset:{width:0,height:8}});
function OptionCard({label,icon,detail,on,onPress,multi}){
 const{P}=useContext(Ctx);
 return<Pressable accessibilityRole={multi?'checkbox':'radio'} accessibilityState={{checked:on}} onPress={onPress}
  style={[{borderRadius:20,paddingVertical:15,paddingHorizontal:16,marginTop:10,backgroundColor:on?tint(P.clay,.86):P.card,borderWidth:1,borderColor:on?'rgba(255,255,255,.35)':OB_EDGE(P),transitionProperty:'backgroundColor',transitionDuration:'180ms'},OB_GLASS(P)]}>
  <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
   {icon&&<Ic n={icon} s={19} c={on?'#fff':P.ink}/>}
   <T style={{flex:1,fontSize:16,fontWeight:'600',color:on?'#fff':P.ink}}>{label}</T>
   <View style={{width:22,height:22,borderRadius:multi?7:11,borderWidth:on?0:1.5,borderColor:P.mut,backgroundColor:on?'#fff':'transparent',alignItems:'center',justifyContent:'center'}}>{on&&<Ic n="checkmark" s={15} c={P.clay}/>}</View>
  </View>
  {on&&detail&&<A.View style={enter(false,220,4)}><T style={{fontSize:14,lineHeight:20,color:'#FFFFFFE6',marginTop:8}}>{detail}</T></A.View>}
 </Pressable>
}
function Onboarding({open,finish}){
 const{P,s,up,locate,openLesson}=useContext(Ctx),ins=useSafeAreaInsets(),reduced=useReducedMotion();
 const[i,setI]=useState(0),[name,setName]=useState(s.name||''),[journey,setJourney]=useState(null),[goals,setGoals]=useState([]),[rem,setRem]=useState(!!s.rem),[ready,setReady]=useState(false);
 const short=useWindowDimensions().height<700,step=OB_STEPS[i],mode=P.isDark?'dark':'light',shade=(THEMES[OB_PHOTO[step]]||THEMES.home)[mode].shade;
 useEffect(()=>{if(step!=='ready')return;setReady(false);const t=setTimeout(()=>{setReady(true);haptic.ok()},reduced?300:2100);return()=>clearTimeout(t)},[step]);
 if(!open)return null;
 const go=d=>{haptic.tap();setI(x=>Math.max(0,Math.min(OB_STEPS.length-1,x+d)))};
 const save=()=>up({name:name.trim()||s.name,journey,goals,rem,onboarded:true});
 const end=lesson=>{save();finish();if(lesson){const first=FLAT[0];if(first)setTimeout(()=>openLesson(first.id),250)}};
 const canNext=step==='journey'?!!journey:step==='goals'?goals.length>0:true;
 const focus=goals.map(g=>({pray:'prayer',basics:'the basics',quran:'the Quran',duas:'daily duas'})[g]).filter(Boolean);
 const q=(t,sub)=><><T serif style={{fontSize:30,lineHeight:36,textAlign:'center'}}>{t}</T>{sub&&<M style={{fontSize:15,lineHeight:21,textAlign:'center',marginTop:8,paddingHorizontal:10}}>{sub}</M>}</>;
 const dots=i>0&&i<OB_STEPS.length-1;
 return<Modal visible animationType="fade" onRequestClose={()=>i?go(-1):null}>
  <GlassCtx.Provider value={P.isDark}>
  <View style={{flex:1,backgroundColor:shade}}>
   <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
    <A.Image key={OB_PHOTO[step]} source={SCENE_PHOTOS[OB_PHOTO[step]]} accessible={false} resizeMode="cover" style={{position:'absolute',left:0,right:0,top:0,height:'100%',animationName:fadeKF,animationDuration:'420ms',animationTimingFunction:EASE_OUT,animationFillMode:'both'}}/>
    <Svg width="100%" height="100%" viewBox="0 0 10 100" preserveAspectRatio="none" style={{position:'absolute'}}>
     <Defs><SLinear id={`ob-${step}-${mode}`} x1="0" y1="0" x2="0" y2="1">
      {step==='welcome'?<><Stop offset="0" stopColor={shade} stopOpacity=".05"/><Stop offset={short?".1":".28"} stopColor={shade} stopOpacity=".2"/><Stop offset={short?".3":".5"} stopColor={shade} stopOpacity=".86"/><Stop offset=".68" stopColor={shade} stopOpacity=".96"/><Stop offset="1" stopColor={shade} stopOpacity="1"/></>
      :<><Stop offset="0" stopColor={shade} stopOpacity=".25"/><Stop offset=".15" stopColor={shade} stopOpacity=".62"/><Stop offset=".3" stopColor={shade} stopOpacity=".76"/><Stop offset=".7" stopColor={shade} stopOpacity=".74"/><Stop offset="1" stopColor={shade} stopOpacity=".88"/></>}
     </SLinear></Defs>
     <Rect x="0" y="0" width="10" height="100" fill={`url(#ob-${step}-${mode})`}/>
    </Svg>
   </View>

   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingTop:ins.top+12,paddingHorizontal:16,minHeight:ins.top+56}}>
    {i>0&&step!=='ready'?<Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={()=>go(-1)} hitSlop={8} style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><Ic n="chevron-back" s={24} c={P.ink}/></Pressable>:<View style={{width:44}}/>}
    {dots?<View style={{flexDirection:'row',gap:6}}>{OB_STEPS.slice(1,-1).map((k,n)=><View key={k} style={{width:n+1===i?22:7,height:7,borderRadius:4,backgroundColor:n+1<=i?P.clay:P.line,transitionProperty:'width',transitionDuration:'240ms',transitionTimingFunction:EASE_IN_OUT}}/>)}</View>:<View/>}
    {dots?<Pressable accessibilityRole="button" onPress={()=>{haptic.tap();setI(OB_STEPS.length-1)}} hitSlop={8} style={{minWidth:44,height:44,alignItems:'flex-end',justifyContent:'center'}}><T style={{fontSize:15,fontWeight:'600',color:P.mut}}>Skip</T></Pressable>:<View style={{width:44}}/>}
   </View>

   <ScrollView key={step} contentContainerStyle={{flexGrow:1,width:'100%',maxWidth:520,alignSelf:'center',paddingHorizontal:22,paddingBottom:130,justifyContent:step==='welcome'?'flex-end':'flex-start',paddingTop:step==='welcome'?0:150}} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <A.View style={enter(reduced,360,14)}>
    {step==='welcome'&&<View style={{paddingBottom:20}}>
     <View style={{flexDirection:'row',alignItems:'center',gap:8,alignSelf:'center',marginBottom:14}}><Star8 size={18} color={P.clay}/><T style={{fontSize:13,fontWeight:'700',letterSpacing:2,textTransform:'uppercase',color:P.ink}}>Welcome Home</T></View>
     <T serif style={{fontSize:40,lineHeight:46,textAlign:'center'}}>A gentle companion for your first steps.</T>
     <M style={{fontSize:16,lineHeight:23,textAlign:'center',marginTop:12,paddingHorizontal:8}}>Prayer, Quran and duas, at your own pace.</M>
    </View>}
    {step==='name'&&<>{q('What should we call you?','You can change it any time.')}
     <View style={{marginTop:26}}><Field P={P} value={name} onChangeText={setName} placeholder="Your first name" autoFocus={Platform.OS!=='web'} returnKeyType="next" onSubmitEditing={()=>go(1)} style={{backgroundColor:P.card,borderColor:OB_EDGE(P),color:P.ink,fontSize:18,textAlign:'center',paddingVertical:16,borderRadius:20,...OB_GLASS(P)}}/></View>
     <M style={{fontSize:13,textAlign:'center',marginTop:12}}>Stays on this phone.</M></>}
    {step==='journey'&&<>{q('Where are you on your journey?','There’s no wrong answer.')}
     <View style={{marginTop:16}}>{JOURNEY.map(([k,l,d])=><OptionCard key={k} label={l} detail={d} on={journey===k} onPress={()=>{haptic.select();setJourney(k)}}/>)}</View></>}
    {step==='goals'&&<>{q('What would help most?','Pick as many as you like.')}
     <View style={{marginTop:16}}>{GOALS.map(([k,l,ic])=><OptionCard key={k} multi icon={ic} label={l} on={goals.includes(k)} onPress={()=>{haptic.select();setGoals(g=>g.includes(k)?g.filter(x=>x!==k):[...g,k])}}/>)}</View></>}
    {step==='reminders'&&<>{q('Never miss a prayer','A gentle reminder at each prayer time.')}
     <View style={[{marginTop:24,borderRadius:22,padding:16,backgroundColor:P.card,borderWidth:1,borderColor:P.line,flexDirection:'row',gap:12,alignItems:'center'},GLASS]}>
      <View style={{width:40,height:40,borderRadius:12,backgroundColor:P.clay,alignItems:'center',justifyContent:'center'}}><Ic n="moon" s={20} c="#fff"/></View>
      <View style={{flex:1}}><T style={{fontSize:14,fontWeight:'700'}}>Maghrib time</T><M style={{fontSize:13,marginTop:1}}>It’s time to pray.</M></View><M style={{fontSize:12}}>now</M>
     </View>
     <View style={[{marginTop:12,borderRadius:22,paddingHorizontal:16,backgroundColor:P.card,borderWidth:1,borderColor:OB_EDGE(P)},OB_GLASS(P)]}>
      <Pressable accessibilityRole="button" onPress={()=>{haptic.tap();locate(true)}} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:15,borderBottomWidth:1,borderColor:P.line}}>
       <Ic n="location-outline" s={20} c={P.clay}/><View style={{flex:1}}><T style={{fontSize:16,fontWeight:'600'}}>{s.loc.name}</T><M style={{fontSize:13}}>Use my location</M></View><Ic n="chevron-forward" s={17} c={P.mut}/>
      </Pressable>
      <View style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:13}}>
       <Ic n="notifications-outline" s={20} c={P.clay}/><View style={{flex:1}}><T style={{fontSize:16,fontWeight:'600'}}>Prayer reminders</T><M style={{fontSize:13}}>Five a day</M></View>
       <Switch value={rem} onValueChange={v=>{haptic.select();setRem(v)}} trackColor={{true:P.clay,false:P.line}}/>
      </View>
     </View></>}
    {step==='ready'&&<View style={{paddingTop:4}}>
     {q(`You’re all set${name.trim()?`, ${name.trim()}`:''}.`,focus.length?`Starting with ${focus.join(', ').replace(/, ([^,]*)$/,' and $1')}.`:'Everything is here when you need it.')}
     <View style={{marginTop:22}}>
      {[['shield-checkmark-outline','Private','Stays on this phone'],['moon-outline',`Prayer times for ${s.loc.name}`,rem?'Reminders on':'Reminders off'],['sparkles-outline','Your first lesson','The shahada · 4 min']].map(([ic,t,d],n)=>
       <A.View key={t} style={[{flexDirection:'row',alignItems:'center',gap:14,borderRadius:20,padding:15,marginTop:10,backgroundColor:P.card,borderWidth:1,borderColor:OB_EDGE(P)},OB_GLASS(P),enter(reduced,320,10,250+n*550)]}>
        <View style={{width:40,height:40,borderRadius:12,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n={ic} s={20} c={P.clay}/></View>
        <View style={{flex:1}}><T style={{fontSize:16,fontWeight:'600'}}>{t}</T><M style={{fontSize:13,marginTop:1}}>{d}</M></View>
        <A.View style={{opacity:0,animationName:{from:{opacity:0,transform:[{scale:.9}]},to:{opacity:1,transform:[{scale:1}]}},animationDuration:'220ms',animationDelay:`${(reduced?0:550)+n*550}ms`,animationFillMode:'both',animationTimingFunction:EASE_OUT}}><Ic n="checkmark-circle" s={22} c={P.clay}/></A.View>
       </A.View>)}
     </View>
     <View style={{height:4,borderRadius:2,backgroundColor:P.line,marginTop:22,overflow:'hidden'}}><View style={{height:4,borderRadius:2,backgroundColor:P.clay,width:ready?'100%':'8%',transitionProperty:'width',transitionDuration:reduced?'200ms':'1900ms',transitionTimingFunction:EASE_IN_OUT}}/></View>
    </View>}
    </A.View>
   </ScrollView>

   <View style={{position:'absolute',left:0,right:0,bottom:0,paddingHorizontal:22,paddingBottom:ins.bottom+22,alignItems:'center'}}>
    <View style={{width:'100%',maxWidth:520}}>
     {step==='ready'?<>
      <Btn label="Start my first lesson" disabled={!ready} onPress={()=>end(true)}/>
      <Pressable accessibilityRole="button" disabled={!ready} onPress={()=>end(false)} style={{minHeight:44,alignItems:'center',justifyContent:'center',marginTop:6,opacity:ready?1:.4}}><T style={{fontSize:15,fontWeight:'600',color:P.ink}}>Explore first</T></Pressable>
     </>:<Btn label={step==='welcome'?'Let’s begin':'Continue'} disabled={!canNext} onPress={()=>go(1)}/>}
     {step==='welcome'&&<M style={{fontSize:12,textAlign:'center',marginTop:12}}>Free and private. Made in London.</M>}
    </View>
   </View>
  </View>
  </GlassCtx.Provider>
 </Modal>
}

/* ---------- Lesson player ----------
   A lesson sits on its unit's photo, softened and shaded into the theme, with each card on frosted glass.
   It opens on an intro screen, then reading cards (with word-by-word Arabic and a linked source) and quick checks. */
const SRC_URL=src=>{const m=/^Quran (\d+):(\d+)/.exec(src);if(m)return`https://quran.com/${m[1]}/${m[2]}`;
 const books=[['Sahih al-Bukhari','bukhari'],['Sahih Muslim','muslim'],['Sunan Abi Dawud','abudawud'],['Jami at-Tirmidhi','tirmidhi'],['Al-Adab Al-Mufrad','adab']];
 for(const[name,slug]of books){if(src.startsWith(name+' '))return`https://sunnah.com/${slug}:${src.slice(name.length+1)}`}return null};
/* Text with ﷺ drawn in the Arabic font, which has the glyph. */
const rich=str=>typeof str!=='string'||!str.includes('ﷺ')?str:str.split('ﷺ').flatMap((part,i)=>i?[<Text key={i} style={{fontFamily:'Amiri_400Regular',fontWeight:'normal'}}>ﷺ</Text>,part]:[part]);
const accentOf=(u,dark)=>dark?mixHex(u.color,'#FFFFFF',.5):u.color;
const mixHex=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};

function LessonBackdrop({unit}){
 const{P}=useContext(Ctx),dark=!!P.isDark,reduced=useReducedMotion();
 return<View pointerEvents="none" style={{...StyleSheet.absoluteFillObject,backgroundColor:P.shade,overflow:'hidden'}}>
  {unit.image&&<A.Image source={unit.image} blurRadius={14} accessible={false} resizeMode="cover" style={{position:'absolute',left:-30,right:-30,top:-30,bottom:-30,opacity:dark?.55:.5,...(reduced?null:{animationName:{from:{transform:[{scale:1.05}]},to:{transform:[{scale:1.14}]}},animationDuration:'40s',animationDirection:'alternate',animationIterationCount:'infinite',animationTimingFunction:'ease-in-out'})}}/>}
  <Svg width="100%" height="100%" viewBox="0 0 10 100" preserveAspectRatio="none" style={{position:'absolute'}}>
   <Defs><SLinear id={`lb-${dark?'d':'l'}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={P.shade} stopOpacity={dark?.35:.25}/><Stop offset=".35" stopColor={P.shade} stopOpacity={dark?.7:.72}/><Stop offset="1" stopColor={P.shade} stopOpacity=".96"/></SLinear></Defs>
   <Rect x="0" y="0" width="10" height="100" fill={`url(#lb-${dark?'d':'l'})`}/>
  </Svg>
 </View>
}

function Glass({children,style}){
 const{P}=useContext(Ctx);
 return<View style={[{borderRadius:28,backgroundColor:P.card,borderWidth:1,borderColor:P.line,padding:22,shadowColor:'#000',shadowOpacity:P.isDark?.25:.08,shadowRadius:24,shadowOffset:{width:0,height:10}},GLASS,style]}>{children}</View>
}

function Eyebrow({icon,label,color}){
 return<View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:14}}>
  <View style={{width:26,height:26,borderRadius:9,backgroundColor:tint(color,.16),alignItems:'center',justifyContent:'center'}}><Ic n={icon} s={15} c={color}/></View>
  <T raw style={{fontSize:12,fontWeight:'700',letterSpacing:1.2,color}}>{label.toUpperCase()}</T>
 </View>
}

function SourceChip({src,color}){
 const{P}=useContext(Ctx),url=SRC_URL(src);
 return<Pressable accessibilityRole="link" accessibilityLabel={`Source: ${src}. Opens in your browser`} disabled={!url} onPress={()=>{haptic.tap();Linking.openURL(url)}} hitSlop={6}
  style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:7,marginTop:18,paddingHorizontal:14,minHeight:40,borderRadius:99,borderWidth:1,borderColor:P.line,backgroundColor:tint(color,.08)}}>
  <Ic n={src.startsWith('Quran')?'book-outline':'library-outline'} s={14} c={color}/>
  <T raw style={{fontSize:13,fontWeight:'600',color:P.ink}}>{src}</T>
  {url&&<Ic n="open-outline" s={13} c={P.mut}/>}
 </Pressable>
}

function LessonIntro({lesson,unit,index,count,cards,onStart,accent}){
 const{P}=useContext(Ctx),short=useWindowDimensions().height<700,reduced=useReducedMotion(),ins=useSafeAreaInsets();
 const topics=cards.filter(c=>c.type==='read').map(c=>c.title),checks=cards.filter(c=>c.type!=='read').length;
 return<View style={{flex:1,paddingHorizontal:22,paddingBottom:18+ins.bottom}}>
  <ScrollView contentContainerStyle={{flexGrow:1,justifyContent:'center',paddingVertical:20}} showsVerticalScrollIndicator={false}>
   <A.View style={[{alignItems:'center'},enter(reduced,360,12)]}>
    <View style={{width:132,height:132,alignItems:'center',justifyContent:'center',transform:[{scale:short?.8:1}],marginVertical:short?-12:0}}>
     <A.View style={{position:'absolute',...(reduced?null:{animationName:{from:{transform:[{rotate:'0deg'}]},to:{transform:[{rotate:'360deg'}]}},animationDuration:'30s',animationIterationCount:'infinite',animationTimingFunction:'linear'})}}><Star8 size={132} color={accent} opacity={.18}/></A.View>
     <View style={{width:84,height:84,borderRadius:28,backgroundColor:unit.color,borderBottomWidth:6,borderColor:unit.edge,alignItems:'center',justifyContent:'center'}}><Ionicons name={lesson.icon||unit.icon} size={40} color="#fff"/></View>
    </View>
    <T raw style={{fontSize:12,fontWeight:'700',letterSpacing:1.4,color:accent,marginTop:18}}>{`LESSON ${index+1} OF ${count} · ${unit.title.toUpperCase()}`}</T>
    <T serif style={{fontSize:34,lineHeight:41,textAlign:'center',marginTop:8}}>{rich(lesson.title)}</T>
    <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8,marginTop:14}}>
     {[['time-outline',`${lesson.min} min`],['albums-outline',`${cards.length} cards`],['help-circle-outline',`${checks} checks`]].map(([ic,l])=><View key={l} style={[{flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:11,height:30,borderRadius:99,backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}><Ic n={ic} s={14} c={P.mut}/><T raw style={{fontSize:13,fontWeight:'600',color:P.ink}}>{l}</T></View>)}
    </View>
   </A.View>
   <A.View style={enter(reduced,360,12,140)}><Glass style={{marginTop:26,paddingVertical:18}}>
    <T raw style={{fontSize:12,fontWeight:'700',letterSpacing:1.2,color:P.mut,marginBottom:6}}>YOU’LL LEARN</T>
    {topics.map((t,i)=><View key={t} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:9,borderTopWidth:i?1:0,borderColor:P.line}}>
     <View style={{width:24,height:24,borderRadius:12,backgroundColor:tint(accent,.16),alignItems:'center',justifyContent:'center'}}><T raw style={{fontSize:12,fontWeight:'700',color:accent}}>{i+1}</T></View>
     <T style={{flex:1,fontSize:16,lineHeight:22}}>{rich(t)}</T>
    </View>)}
   </Glass></A.View>
  </ScrollView>
  <Chunky label="Begin lesson" onPress={()=>{haptic.tap();onStart()}} color={unit.color} edge={unit.edge} style={{minHeight:56}}><T style={{color:'#fff',fontSize:17,fontWeight:'800',letterSpacing:.5}}>BEGIN</T></Chunky>
 </View>
}

function LessonPlayer({lessonId,close}){
 const{P,s,up,now}=useContext(Ctx),ins=useSafeAreaInsets();
 const lesson=lessonId?findLesson(lessonId):null;
 const[queue,setQueue]=useState([]),[pos,setPos]=useState(0),[pick,setPick]=useState(null),[result,setResult]=useState(null),[stats,setStats]=useState({right:0,wrong:0}),[finished,setFinished]=useState(false),[started,setStarted]=useState(false),[startedAt,setStartedAt]=useState(Date.now());
 const reduced=useReducedMotion();
 useEffect(()=>{if(lesson&&lesson.kind==='lesson'){const r=s.resume&&s.resume.id===lesson.id&&s.resume.pos<lesson.cards.length?s.resume.pos:0;setQueue(lesson.cards.map((_,i)=>i));setPos(r);setPick(null);setResult(null);setStats({right:0,wrong:0});setFinished(false);setStarted(r>0);setStartedAt(Date.now())}},[lessonId]);
 useEffect(()=>()=>Speech.stop(),[]);
 if(!lesson||lesson.kind!=='lesson')return null;
 const u=lesson.unit,card=lesson.cards[queue[pos]],dark=!!P.isDark,accent=accentOf(u,dark);
 /* Leaving mid-lesson remembers the card, so Home can offer to pick up from there. */
 const leave=()=>{Speech.stop();if(started&&!finished&&queue[pos]>0)up({resume:{id:lesson.id,pos:queue[pos],at:Date.now()}});close()};
 if(!card&&!finished)return null;
 const okBg=dark?'#1C2E1D':'#E6F2E1',noBg=dark?'#35201A':'#FBE6DF',okInk=dark?'#8FD18A':OK_GREEN,noInk=dark?'#F29A85':NO_RED;
 const advance=()=>{setPick(null);setResult(null);Speech.stop();
  if(pos+1>=queue.length){setFinished(true);return}
  setPos(pos+1)};
 const check=()=>{if(pick==null)return;const right=pick===card.answer;
  setResult(right?'right':'wrong');setStats(x=>right?{...x,right:x.right+1}:{...x,wrong:x.wrong+1});
  right?haptic.ok():haptic.no();
  if(!right){setQueue(q=>q.filter(i=>i===queue[pos]).length<2?[...q,queue[pos]]:q)}};
 const finish=()=>{const accuracy=stats.right+stats.wrong?Math.round(stats.right/(stats.right+stats.wrong)*100):100;
  up(o=>({lessons:{...(o.lessons||{}),[lesson.id]:{done:true,best:Math.max(accuracy,((o.lessons||{})[lesson.id]||{}).best||0),at:Date.now()}},days:withToday(o.days),resume:o.resume&&o.resume.id===lesson.id?null:o.resume}));close()};
 const isQuiz=card&&card.type!=='read';
 const answerText=card&&(card.type==='tf'?(card.answer?'True':'False'):card.type==='choice'?card.options[card.answer]:'');
 const accuracy=stats.right+stats.wrong?Math.round(stats.right/(stats.right+stats.wrong)*100):100;
 const mins=Math.max(1,Math.round((Date.now()-startedAt)/6e4));
 const unitWillComplete=u.lessons.every(l=>l.id===lesson.id||lessonDone(findLesson(l.id),s));
 const index=u.lessons.findIndex(l=>l.id===lesson.id),total=queue.length,done=finished?total:pos;
 return<Modal visible animationType="slide" onRequestClose={leave}>
  <GlassCtx.Provider value={dark}>
  <View style={{flex:1,backgroundColor:P.shade}}>
   <StatusBar barStyle={dark?'light-content':'dark-content'}/>
   <LessonBackdrop unit={u}/>
   <View style={{flex:1,paddingTop:ins.top+8}}>
   {!started?<>
    <View style={{paddingHorizontal:14}}><Pressable accessibilityRole="button" accessibilityLabel="Close lesson" onPress={leave} hitSlop={8} style={[{width:42,height:42,borderRadius:21,alignItems:'center',justifyContent:'center',backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}><Ic n="close" s={22} c={P.ink}/></Pressable></View>
    <LessonIntro lesson={lesson} unit={u} index={index} count={u.lessons.length} cards={lesson.cards} accent={accent} onStart={()=>{setStarted(true);setStartedAt(Date.now())}}/>
   </>:finished?<FinishScreen unit={u} lesson={lesson} accuracy={accuracy} mins={mins} streak={streakOf(withToday(s.days),now)} unitDone={unitWillComplete} onDone={finish}/>:<>
   <View style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:14,paddingBottom:6}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close lesson" onPress={leave} hitSlop={8} style={[{width:42,height:42,borderRadius:21,alignItems:'center',justifyContent:'center',backgroundColor:P.card,borderWidth:1,borderColor:P.line},GLASS]}><Ic n="close" s={22} c={P.ink}/></Pressable>
    <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:total,now:done}} style={{flex:1,flexDirection:'row',gap:4}}>
     {Array.from({length:total},(_,i)=><View key={i} style={{flex:1,height:6,borderRadius:3,backgroundColor:dark?'#FFFFFF22':'#00000014',overflow:'hidden'}}>
      <A.View style={{height:6,borderRadius:3,backgroundColor:accent,width:i<done?'100%':'0%',transitionProperty:'width',transitionDuration:'360ms',transitionTimingFunction:EASE_OUT}}/>
     </View>)}
    </View>
    <T raw style={{fontSize:13,fontWeight:'700',color:P.mut,minWidth:34,textAlign:'right'}}>{Math.min(done+1,total)}/{total}</T>
   </View>
   <ScrollView contentContainerStyle={{paddingHorizontal:18,paddingTop:14,paddingBottom:170}} showsVerticalScrollIndicator={false}>
    <A.View key={`${pos}-${queue[pos]}`} style={enter(reduced,300,18)}>
     {card.type==='read'?<ReadCard card={card} unit={u} accent={accent}/>:<QuizCard card={card} unit={u} accent={accent} pick={pick} setPick={result?()=>{}:v=>{if(v!==pick)haptic.select();setPick(v)}} result={result}/>}
    </A.View>
   </ScrollView>
   <View pointerEvents="box-none" style={{position:'absolute',left:0,right:0,bottom:0}}>
    <Svg width="100%" height={40} viewBox="0 0 10 10" preserveAspectRatio="none" style={{position:'absolute',top:-40,left:0,right:0}} pointerEvents="none"><Defs><SLinear id="lf" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={P.shade} stopOpacity="0"/><Stop offset="1" stopColor={P.shade} stopOpacity=".96"/></SLinear></Defs><Rect x="0" y="0" width="10" height="10" fill="url(#lf)"/></Svg>
    <View style={{paddingHorizontal:18,paddingTop:6,paddingBottom:18+ins.bottom,backgroundColor:P.shade+'F5'}}>
    {isQuiz?<Chunky label={pick==null?'Choose an answer to check':'Check answer'} disabled={pick==null} onPress={check} color={u.color} edge={u.edge} style={{minHeight:56}}><T style={{color:'#fff',fontSize:17,fontWeight:'800',letterSpacing:.5}}>CHECK</T></Chunky>
    :<Chunky label="Continue" onPress={advance} color={u.color} edge={u.edge} style={{minHeight:56}}><T style={{color:'#fff',fontSize:17,fontWeight:'800',letterSpacing:.5}}>CONTINUE</T></Chunky>}
    </View>
   </View>
   {result&&<A.View accessibilityLiveRegion="polite" style={{position:'absolute',left:0,right:0,bottom:0,paddingHorizontal:20,paddingTop:20,paddingBottom:18+ins.bottom,backgroundColor:result==='right'?okBg:noBg,borderTopLeftRadius:28,borderTopRightRadius:28,shadowColor:'#000',shadowOpacity:.18,shadowRadius:20,shadowOffset:{width:0,height:-6},...(reduced?{animationName:fadeKF,animationDuration:'180ms',animationFillMode:'both'}:{animationName:{from:{transform:[{translateY:'100%'}]},to:{transform:[{translateY:0}]}},animationDuration:'320ms',animationTimingFunction:EASE_SHEET,animationFillMode:'both'})}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
     <View style={{width:40,height:40,borderRadius:20,backgroundColor:result==='right'?OK_GREEN:NO_RED,alignItems:'center',justifyContent:'center'}}><Ionicons name={result==='right'?'checkmark':'refresh'} size={22} color="#fff"/></View>
     <T serif style={{fontSize:24,lineHeight:30,color:result==='right'?okInk:noInk}}>{result==='right'?['Well done!','That’s right!','Masha’Allah!'][pos%3]:'Not quite'}</T>
    </View>
    {result==='wrong'&&<T style={{fontSize:15,fontWeight:'700',marginTop:12,color:noInk}}>Answer: {rich(answerText)}</T>}
    <T style={{fontSize:16,lineHeight:23,marginTop:8,color:dark?'#ECE5DD':'#3B302A'}}>{rich(card.why)}{result==='wrong'?' You’ll see this one again.':''}</T>
    <Chunky label="Continue" onPress={advance} color={result==='right'?OK_GREEN:NO_RED} edge={result==='right'?OK_EDGE:NO_EDGE} style={{minHeight:56,marginTop:18}}><T style={{color:'#fff',fontSize:17,fontWeight:'800',letterSpacing:.5}}>CONTINUE</T></Chunky>
   </A.View>}
   </>}
   </View>
  </View>
  </GlassCtx.Provider>
 </Modal>
}

/* Arabic with word-by-word meanings: tap a word to see what it means. */
function ArabicPanel({card,accent,fill}){
 const{P}=useContext(Ctx),[w,setW]=useState(null),words=card.words||[];
 useEffect(()=>{setW(null)},[card.ar]);
 const sel=w!=null?words[w]:null;
 return<View style={{marginTop:20,borderRadius:22,padding:18,backgroundColor:tint(accent,P.isDark?.12:.08),borderWidth:1,borderColor:tint(accent,.22)}}>
  {words.length?<View style={{flexDirection:'row-reverse',flexWrap:'wrap',justifyContent:'center',gap:4}}>
   {words.map(([ar,tr],i)=><Pressable key={i} noScale accessibilityRole="button" accessibilityLabel={`${tr}: ${words[i][2]}`} accessibilityState={{selected:w===i}} onPress={()=>{haptic.select();setW(w===i?null:i)}}
    style={{alignItems:'center',paddingHorizontal:7,paddingTop:2,paddingBottom:8,borderRadius:14,backgroundColor:w===i?fill:'transparent',transitionProperty:'background-color',transitionDuration:'160ms'}}>
    <Text style={{fontFamily:'Amiri_400Regular',fontSize:29,lineHeight:54,color:w===i?'#fff':P.ink,writingDirection:'rtl'}}>{ar}</Text>
    <T raw style={{fontSize:12,fontStyle:'italic',color:w===i?'#FFFFFFD9':P.mut,marginTop:-4}}>{tr}</T>
   </Pressable>)}
  </View>:<Text style={{fontFamily:'Amiri_400Regular',fontSize:34,lineHeight:64,textAlign:'center',color:P.ink,writingDirection:'rtl'}}>{card.ar}</Text>}
  <View style={{marginTop:12,minHeight:48,alignItems:'center',justifyContent:'center'}}>
   {sel?<A.View key={w} style={{alignItems:'center',animationName:fadeKF,animationDuration:'160ms'}}><T style={{fontSize:17,fontWeight:'700',color:accent}}>{sel[2]}</T><T raw style={{fontSize:13,color:P.mut,marginTop:2}}>Tap again to see the whole line</T></A.View>
   :<><T serif style={{fontSize:16,fontStyle:'italic',color:accent,textAlign:'center'}}>{card.tr}</T><T style={{fontSize:15,lineHeight:22,color:P.ink,marginTop:4,textAlign:'center'}}>{card.en}</T></>}
  </View>
  <View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:10,marginTop:14}}>
   <Pressable accessibilityRole="button" accessibilityLabel="Listen to the Arabic" onPress={()=>{haptic.tap();Speech.stop();Speech.speak(sel?sel[0]:card.ar,{language:'ar-SA',rate:.7})}} style={{flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:16,minHeight:44,borderRadius:99,backgroundColor:fill}}><Ionicons name="volume-high" size={18} color="#fff"/><T raw style={{fontSize:14,fontWeight:'700',color:'#fff'}}>{sel?'Hear this word':'Listen'}</T></Pressable>
   {words.length>0&&!sel&&<T raw style={{fontSize:13,color:P.mut}}>Tap a word</T>}
  </View>
 </View>
}

function ReadCard({card,unit,accent}){
 const{P}=useContext(Ctx),paras=card.body.split('\n\n');
 return<Glass>
  <Eyebrow icon={card.ar?'language-outline':'book-outline'} label={card.ar?'Read and listen':'Read'} color={accent}/>
  <T serif style={{fontSize:30,lineHeight:37}}>{rich(card.title)}</T>
  {paras.map((para,i)=><T key={i} style={{fontSize:i===0?18:17,lineHeight:i===0?28:27,marginTop:i===0?12:12,color:i===0?P.ink:P.ink}}>{rich(para)}</T>)}
  {card.ar&&<ArabicPanel card={card} accent={accent} fill={unit.color}/>}
  {card.tip&&<View style={{marginTop:18,flexDirection:'row',gap:12,padding:16,borderRadius:18,borderLeftWidth:3,borderColor:accent,backgroundColor:P.isDark?'#FFFFFF0D':'#0000000A'}}>
   <Ic n="bulb-outline" s={20} c={accent}/><View style={{flex:1}}><T raw style={{fontSize:12,fontWeight:'700',letterSpacing:1,color:accent,marginBottom:3}}>GOOD TO KNOW</T><T style={{fontSize:15,lineHeight:22}}>{rich(card.tip)}</T></View>
  </View>}
  {card.src&&<SourceChip src={card.src} color={accent}/>}
 </Glass>
}

function QuizCard({card,unit,accent,pick,setPick,result}){
 const{P}=useContext(Ctx),dark=!!P.isDark,tf=card.type==='tf';
 const okInk=dark?'#8FD18A':OK_GREEN,noInk=dark?'#F29A85':NO_RED;
 const opts=tf?[[true,'True','checkmark-circle'],[false,'False','close-circle']]:card.options.map((o,i)=>[i,o,null]);
 return<View>
  <Glass>
   <Eyebrow icon={tf?'swap-horizontal':'help-circle-outline'} label={tf?'True or false':'Quick check'} color={accent}/>
   <T serif style={{fontSize:26,lineHeight:33}}>{rich(card.q)}</T>
  </Glass>
  <View accessibilityRole="radiogroup" style={{marginTop:14,gap:10,flexDirection:tf?'row':'column'}}>
   {opts.map(([value,label,icon],i)=>{
    const on=pick===value,isAnswer=value===card.answer,showRight=result&&isAnswer,showWrong=result==='wrong'&&on;
    const border=showRight?OK_GREEN:showWrong?NO_RED:on?accent:P.line;
    const bg=showRight?(dark?'#1C2E1D':'#E6F2E1'):showWrong?(dark?'#35201A':'#FBE6DF'):on?tint(accent,dark?.2:.12):P.card;
    const ink=showRight?okInk:showWrong?noInk:on?accent:P.ink;
    return<Pressable key={String(value)} accessibilityRole="radio" accessibilityState={{checked:on}} onPress={()=>setPick(value)}
     style={[{flex:tf?1:undefined,minHeight:tf?120:62,borderRadius:20,borderWidth:on||showRight||showWrong?2:1,borderColor:border,backgroundColor:bg,paddingHorizontal:16,paddingVertical:14,flexDirection:tf?'column':'row',alignItems:'center',justifyContent:tf?'center':'flex-start',gap:tf?10:14,transitionProperty:['background-color','border-color'],transitionDuration:'160ms'},GLASS]}>
     {tf?<Ionicons name={on||showRight?icon:icon+'-outline'} size={36} color={on||showRight||showWrong?border:P.mut}/>
     :<View style={{width:32,height:32,borderRadius:16,backgroundColor:showRight?OK_GREEN:showWrong?NO_RED:on?unit.color:'transparent',borderWidth:on||showRight||showWrong?0:1.5,borderColor:P.mut,alignItems:'center',justifyContent:'center'}}>
       {showRight?<Ionicons name="checkmark" size={18} color="#fff"/>:showWrong?<Ionicons name="close" size={18} color="#fff"/>:<T raw style={{fontSize:13,fontWeight:'700',color:on?'#fff':P.mut}}>{'ABCD'[i]}</T>}
      </View>}
     <T style={{flex:tf?undefined:1,fontSize:17,lineHeight:23,fontWeight:tf||on?'700':'500',color:ink}}>{rich(label)}</T>
    </Pressable>})}
  </View>
 </View>
}

function FinishScreen({unit,lesson,accuracy,mins,streak,unitDone,onDone}){
 const{P}=useContext(Ctx),ins=useSafeAreaInsets(),reduced=useReducedMotion();
 useEffect(()=>{haptic.ok()},[]);
 const line=accuracy===100?'Every answer right. Masha’Allah!':accuracy>=70?'Lovely work. Keep going at your own pace.':'Every step counts. Review it any time.';
 return<View style={{flex:1,paddingHorizontal:22,paddingBottom:18+ins.bottom}}>
  <View style={{flex:1,alignItems:'center',justifyContent:'center'}}>
   <View style={{width:210,height:210,alignItems:'center',justifyContent:'center'}}>
    <A.View style={{position:'absolute',...(reduced?null:{animationName:{from:{transform:[{rotate:'0deg'}]},to:{transform:[{rotate:'360deg'}]}},animationDuration:'24000ms',animationIterationCount:'infinite',animationTimingFunction:'linear'})}}><Star8 size={210} color={unit.color} opacity={.14}/></A.View>
    <A.View style={{width:120,height:120,borderRadius:60,backgroundColor:unit.color,borderBottomWidth:8,borderColor:unit.edge,alignItems:'center',justifyContent:'center',...(reduced?{animationName:fadeKF,animationDuration:'200ms',animationFillMode:'both'}:{animationName:{from:{opacity:0,transform:[{scale:.9}]},'60%':{opacity:1,transform:[{scale:1.06}]},to:{opacity:1,transform:[{scale:1}]}},animationDuration:'520ms',animationTimingFunction:EASE_OUT,animationFillMode:'both'})}}><Ic n={unitDone?'trophy':'star'} s={56} c="#fff"/></A.View>
   </View>
   <A.View style={[{alignItems:'center'},enter(reduced,300,10,180)]}><T serif style={{fontSize:34,lineHeight:40,marginTop:6,textAlign:'center'}}>{unitDone?'Unit complete!':'Lesson complete!'}</T>
   <M style={{fontSize:16,lineHeight:23,textAlign:'center',marginTop:6,paddingHorizontal:10}}>{unitDone?`You finished “${unit.title}”. `:`“${lesson.title}” is done. `}{line}</M></A.View>
   <A.View style={[{flexDirection:'row',gap:10,marginTop:24,alignSelf:'stretch'},enter(reduced,300,10,280)]}>
    {[['Accuracy',`${accuracy}%`,'checkmark-done',OK_GREEN],['Time',`${mins} min`,'time','#2E5A78'],['In a row',`${streak} ${streak===1?'day':'days'}`,'sunny','#D98A1E']].map(([k,v,ic,c])=><View key={k} style={{flex:1,borderRadius:18,borderWidth:2,borderColor:c,overflow:'hidden',backgroundColor:P.card}}>
     <View style={{backgroundColor:c,paddingVertical:5,alignItems:'center'}}><T style={{color:'#fff',fontSize:12,fontWeight:'800',letterSpacing:.4}}>{k.toUpperCase()}</T></View>
     <View style={{paddingVertical:12,alignItems:'center',flexDirection:'row',justifyContent:'center',gap:5}}><Ic n={ic} s={17} c={c}/><T style={{fontSize:17,fontWeight:'800',color:c}}>{v}</T></View>
    </View>)}
   </A.View>
  </View>
  <Chunky label="Continue" onPress={onDone} color={unit.color} edge={unit.edge} style={{minHeight:54}}><T style={{color:'#fff',fontSize:17,fontWeight:'800',letterSpacing:.5}}>CONTINUE</T></Chunky>
 </View>
}

function Celebrate({info,close}){
 const{P,s,now}=useContext(Ctx),reduced=useReducedMotion();
 useEffect(()=>{if(info)haptic.ok()},[info]);
 if(!info)return null;
 const streak=streakOf(s.days,now);
 return<Sheet open={!!info} onClose={close}>
  <View style={{alignItems:'center',paddingTop:8}}>
   <A.View style={{width:96,height:96,borderRadius:48,backgroundColor:info.color,borderBottomWidth:6,borderColor:info.edge,alignItems:'center',justifyContent:'center',...(reduced?null:{animationName:{from:{opacity:0,transform:[{scale:.9}]},'60%':{opacity:1,transform:[{scale:1.06}]},to:{opacity:1,transform:[{scale:1}]}},animationDuration:'480ms',animationDelay:'160ms',animationTimingFunction:EASE_OUT,animationFillMode:'both'})}}><Ic n="star" s={46} c="#fff"/></A.View>
   <T serif style={{fontSize:28,lineHeight:34,marginTop:16,textAlign:'center'}}>Practice complete</T>
   <M style={{fontSize:15,lineHeight:21,textAlign:'center',marginTop:4,paddingHorizontal:12}}>You finished “{info.title}”. May Allah make it easy for you.</M>
  </View>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8}}><Ic n="sunny" s={20} c="#D98A1E"/><T style={{fontSize:16,fontWeight:'700'}}>{streak} {streak===1?'day':'days'} in a row</T></View>
  <Chunky label="Continue" onPress={close} color={info.color} edge={info.edge} style={{minHeight:54}}><T style={{color:'#fff',fontSize:17,fontWeight:'800',letterSpacing:.5}}>CONTINUE</T></Chunky>
 </Sheet>
}

const ARABIC_FONT='Amiri_400Regular';

/* ---------- Ayah of the day (Home) ---------- */
function AyahCard(){
 const{P,s,up,now}=useContext(Ctx),a=ayahOfDay(new Date(now)),saved=(s.savedAyahs||[]).includes(a.ref);
 return<View style={{marginTop:26,borderRadius:26,overflow:'hidden',backgroundColor:'#1D2A33',minHeight:250}}>
  <Image source={require('./assets/quran-ayah-reflection-bg-mobile.jpg')} accessible={false} style={{position:'absolute',width:'100%',height:'100%'}} resizeMode="cover"/>
  <View pointerEvents="none" style={{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(12,18,26,.2)'}}/>
  <Scrim height="80%" rgb="12,18,26" max={.8}/>
  <View pointerEvents="none" style={{position:'absolute',right:-30,bottom:-30}}><Star8 size={150} color="#fff" opacity={.08}/></View>
  <View style={{flex:1,padding:18,justifyContent:'space-between',minHeight:250}}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'rgba(255,255,255,.16)',borderRadius:99,paddingHorizontal:12,paddingVertical:6}}><Ic n="sunny-outline" s={14} c="#fff"/><T style={{color:'#fff',fontSize:13,fontWeight:'600'}}>Ayah of the day</T></View>
    <View style={{flexDirection:'row',gap:8}}>
     <Pressable accessibilityRole="button" accessibilityLabel="Listen to the ayah" onPress={()=>{Speech.stop();Speech.speak(a.ar,{language:'ar-SA',rate:.7})}} style={{width:44,height:44,borderRadius:22,backgroundColor:'rgba(255,255,255,.16)',alignItems:'center',justifyContent:'center'}}><Ic n="volume-high-outline" s={19} c="#fff"/></Pressable>
     <Pressable accessibilityRole="button" accessibilityLabel={saved?'Remove from saved':'Save this ayah'} onPress={()=>up(o=>{const l=o.savedAyahs||[];return{savedAyahs:l.includes(a.ref)?l.filter(x=>x!==a.ref):[...l,a.ref]}})} style={{width:44,height:44,borderRadius:22,backgroundColor:'rgba(255,255,255,.16)',alignItems:'center',justifyContent:'center'}}><Ic n={saved?'heart':'heart-outline'} s={19} c={saved?'#F4B9A8':'#fff'}/></Pressable>
    </View>
   </View>
   <View style={{marginTop:22}}>
    <T style={{fontFamily:ARABIC_FONT,fontSize:30,lineHeight:50,textAlign:'right',writingDirection:'rtl',color:'#fff',textShadowColor:'rgba(0,0,0,.5)',textShadowRadius:6}}>{a.ar}</T>
    <T serif style={{color:'#fff',fontSize:20,lineHeight:27,marginTop:6,textShadowColor:'rgba(0,0,0,.5)',textShadowRadius:6}}>“{a.en}”</T>
    <T style={{color:'#FFFFFFCC',fontSize:13,marginTop:8,fontWeight:'600'}}>{a.ref}</T>
   </View>
  </View>
 </View>
}

/* A soft bottom fade built from thin bands, so photos darken smoothly behind text */
function Scrim({height='60%',rgb='14,10,8',max=.8,steps=22}){
 return<View pointerEvents="none" style={{position:'absolute',left:0,right:0,bottom:0,height}}>
  {Array.from({length:steps},(_,i)=><View key={i} style={{flex:1,backgroundColor:`rgba(${rgb},${(max*Math.pow((i+1)/steps,1.6)).toFixed(3)})`}}/>)}
 </View>
}

/* ---------- Stories: rings, poster and full-screen viewer ---------- */
function StoryRings({onOpen}){
 const{P,s}=useContext(Ctx),read=s.storiesRead||[];
 return<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:14,paddingRight:8}} style={{marginHorizontal:-2}}>
  {STORIES.map(st=>{const seen=read.includes(st.id);return<Pressable key={st.id} accessibilityRole="button" accessibilityLabel={`Story: ${st.title}${seen?', read':''}`} onPress={()=>onOpen(st)} style={{alignItems:'center',width:78}}>
   <View style={{width:76,height:76,borderRadius:38,padding:3,borderWidth:3,borderColor:seen?P.line:R2R.red}}>
    <View style={{flex:1,borderRadius:35,overflow:'hidden',borderWidth:2,borderColor:P.bg}}><Image source={st.image} accessible={false} style={{width:'100%',height:'100%'}} resizeMode="cover"/></View>
   </View>
   <T numberOfLines={1} style={{fontSize:13,marginTop:6,fontWeight:seen?'400':'600',color:seen?P.mut:P.ink}}>{st.short}</T>
  </Pressable>})}
 </ScrollView>
}

/* Story of the week: photo on top, words underneath, like the cards on Home. */
function StoryFeature({story,onOpen}){
 const{P,s}=useContext(Ctx),read=(s.storiesRead||[]).includes(story.id);
 return<Pressable accessibilityRole="button" accessibilityLabel={`Read the story: ${story.title}`} onPress={()=>{haptic.tap();onOpen(story)}}><Card style={{padding:0,marginTop:0,overflow:'hidden',shadowColor:'#000',shadowOpacity:.1,shadowRadius:16,shadowOffset:{width:0,height:8},elevation:3}}>
  <View style={{margin:8,height:200,borderRadius:20,overflow:'hidden',backgroundColor:P.soft}}>
   <Image source={story.image} accessible={false} style={{width:'100%',height:'100%'}} resizeMode="cover"/>
   {story.badge?<View style={{position:'absolute',left:12,top:12,backgroundColor:R2R.red,borderRadius:99,paddingHorizontal:12,paddingVertical:6}}><T style={{color:'#fff',fontSize:13,fontWeight:'700'}}>{story.badge}</T></View>:null}
  </View>
  <View style={{paddingHorizontal:18,paddingTop:6,paddingBottom:18}}>
   <T style={{fontSize:13,fontWeight:'600',color:P.clay}}>Story of the week · {story.meta}</T>
   <T serif style={{fontSize:26,lineHeight:32,marginTop:4}}>{story.title}</T>
   <M numberOfLines={2} style={{fontSize:15,lineHeight:21,marginTop:4}}>{story.pages[0]}</M>
   <View style={{flexDirection:'row',alignItems:'center',gap:8,alignSelf:'flex-start',marginTop:14,backgroundColor:P.clay,borderRadius:99,paddingHorizontal:18,minHeight:44}}><T keep style={{fontSize:15,fontWeight:'700',color:P.isDark?P.dkt:'#fff'}}>{read?'Read again':'Read the story'}</T><Ic n="arrow-forward" s={17} c={P.isDark?P.dkt:'#fff'}/></View>
  </View>
 </Card></Pressable>
}

/* Story photo: one per page when the story has them. Each page fades in over the last and drifts slowly, alternating direction. */
const DRIFT=[{from:{transform:[{scale:1.06},{translateX:-10}]},to:{transform:[{scale:1.16},{translateX:12}]}},{from:{transform:[{scale:1.16},{translateY:10}]},to:{transform:[{scale:1.06},{translateY:-12}]}}];
function StoryBackdrop({story,page,reduced}){
 const imgs=story.images||[story.image],cur=Math.min(page,imgs.length-1),[prev,setPrev]=useState(cur),[top,setTop]=useState(cur);
 useEffect(()=>{if(cur!==top){setPrev(top);setTop(cur)}},[cur]);
 const layer=(i,k,fadeIn)=><A.Image key={k} source={imgs[i]} accessible={false} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%',
  ...(reduced?(fadeIn?{animationName:fadeKF,animationDuration:'300ms',animationFillMode:'both'}:{}):{animationName:fadeIn?[fadeKF,DRIFT[i%2]]:DRIFT[i%2],animationDuration:fadeIn?['900ms','14s']:'14s',animationTimingFunction:fadeIn?[EASE_OUT,'ease-out']:'ease-out',animationFillMode:'both'})}}/>;
 return<View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
  {prev!==top&&layer(prev,'p'+prev,false)}
  {layer(top,'t'+top,true)}
 </View>
}

function StoryViewer({story,close}){
 const{up}=useContext(Ctx),ins=useSafeAreaInsets(),[page,setPage]=useState(0),reduced=useReducedMotion();
 useEffect(()=>{setPage(0)},[story&&story.id]);
 if(!story)return null;
 const total=story.pages.length+1,last=page===total-1;
 const go=d=>{const n=page+d;if(n<0)return;if(n>=total){up(o=>({storiesRead:(o.storiesRead||[]).includes(story.id)?o.storiesRead:[...(o.storiesRead||[]),story.id]}));close();return}
  setPage(n);if(n===total-1)up(o=>({storiesRead:(o.storiesRead||[]).includes(story.id)?o.storiesRead:[...(o.storiesRead||[]),story.id]}))};
 return<Modal visible animationType="fade" onRequestClose={close}>
  <View style={{flex:1,backgroundColor:'#120D0A'}}>
   <StoryBackdrop story={story} page={page} reduced={reduced}/>
   <View pointerEvents="none" style={{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(14,10,8,.28)'}}/>
   <Scrim height="70%" max={.86}/>
   <View pointerEvents="none" style={{position:'absolute',left:0,right:0,top:0,height:140,transform:[{rotate:'180deg'}]}}><Scrim height="100%" max={.45} steps={24}/></View>
   <View style={{paddingTop:ins.top+10,paddingHorizontal:14}}>
    <View style={{flexDirection:'row',gap:4}}>{Array.from({length:total},(_,i)=><View key={i} style={{flex:1,height:3,borderRadius:2,backgroundColor:i<=page?'#fff':'rgba(255,255,255,.35)'}}/>)}</View>
    <View style={{flexDirection:'row',alignItems:'center',gap:10,marginTop:12}}>
     <View style={{width:38,height:38,borderRadius:19,overflow:'hidden',borderWidth:2,borderColor:'#fff'}}><Image source={story.image} accessible={false} style={{width:'100%',height:'100%'}}/></View>
     <View style={{flex:1}}><T style={{color:'#fff',fontSize:15,fontWeight:'700'}}>{story.title}</T><T style={{color:'#FFFFFFB3',fontSize:12}}>{story.reference}</T></View>
     <Pressable accessibilityRole="button" accessibilityLabel="Close story" onPress={close} hitSlop={10} style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><Ic n="close" s={28} c="#fff"/></Pressable>
    </View>
   </View>
   <View style={{flex:1,flexDirection:'row'}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Previous page" onPress={()=>go(-1)} style={{flex:1}}/>
    <Pressable accessibilityRole="button" accessibilityLabel={last?'Finish story':'Next page'} onPress={()=>go(1)} style={{flex:2}}/>
   </View>
   <A.View key={page} pointerEvents="box-none" style={{position:'absolute',left:0,right:0,bottom:0,paddingHorizontal:24,paddingBottom:ins.bottom+28,...enter(reduced,280,14)}}>
    {last?<>
     <View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:10}}><Star8 size={20} color="#D98A1E"/><T style={{color:'#F2C98A',fontSize:14,fontWeight:'700'}}>Reflection</T></View>
     <T serif style={{color:'#fff',fontSize:25,lineHeight:34}}>{story.reflection}</T>
     <View style={{flexDirection:'row',gap:10,marginTop:24}}>
      <Pressable accessibilityRole="button" onPress={()=>setPage(0)} style={{flex:1,minHeight:50,borderRadius:99,borderWidth:2,borderColor:'#FFFFFF80',alignItems:'center',justifyContent:'center'}}><T style={{color:'#fff',fontWeight:'700',fontSize:15}}>Read again</T></Pressable>
      <Pressable accessibilityRole="button" onPress={close} style={{flex:1,minHeight:50,borderRadius:99,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'}}><T keep style={{color:'#2A211B',fontWeight:'700',fontSize:15}}>Done</T></Pressable>
     </View>
    </>:<>
     <T serif style={{color:'#fff',fontSize:26,lineHeight:36,textShadowColor:'rgba(0,0,0,.45)',textShadowRadius:8}}>{story.pages[page]}</T>
     <T style={{color:'#FFFFFFB3',fontSize:13,marginTop:18}}>Tap to continue · {page+1} of {story.pages.length}</T>
    </>}
   </A.View>
  </View>
 </Modal>
}

/* ---------- Quran: reader with per-verse reflections ---------- */
function Quran(){
 const{P,s,up,openLesson}=useContext(Ctx),reduced=useReducedMotion(),[open,setOpen]=useState(false),[meaningVisible,setMeaningVisible]=useState(true),[reflect,setReflect]=useState(null),[story,setStory]=useState(null),[playing,setPlaying]=useState(null);
 const bookmarks=s.quranBookmarks||[];
 const toggleBookmark=i=>{haptic.select();up(o=>{const cur=o.quranBookmarks||[];return{quranBookmarks:cur.includes(i)?cur.filter(x=>x!==i):[...cur,i]}})};
 const stop=()=>{Speech.stop();setPlaying(null)};
 const speak=(key,text,opts)=>{if(playing===key){stop();return}Speech.stop();setPlaying(key);Speech.speak(text,{...opts,onDone:()=>setPlaying(null),onStopped:()=>setPlaying(null),onError:()=>setPlaying(null)})};
 const toggleOpen=()=>{haptic.tap();if(open){stop();setReflect(null)}else up(o=>({days:withToday(o.days)}));setOpen(!open)};
 useEffect(()=>()=>{Speech.stop()},[]);
 const read=s.storiesRead||[],friday=new Date().getDay()===5;
 const featured=friday?STORIES.find(x=>x.id==='cave'):STORIES.find(x=>!read.includes(x.id))||STORIES[0];
 const green=P.isDark?'#B8141A':R2R.red,greenInk=P.isDark?'#F48A8D':green;
 const savedAyahs=AYAHS.filter(a=>(s.savedAyahs||[]).includes(a.ref)),saved=[...bookmarks.slice().sort((a,b)=>a-b).map(i=>({key:`f${i}`,ar:FATIHA[i].ar,en:FATIHA[i].en,ref:`Al-Fātiḥah 1:${i+1}`,go:()=>{haptic.select();setOpen(true);setReflect(i)}})),...savedAyahs.map(a=>({key:a.ref,ar:a.ar,en:a.en,ref:a.ref}))];
 const more=[
  {t:'What Al-Fātiḥah means',d:'A short lesson, word by word',ic:'bookmarks-outline',go:()=>openLesson('fatiha-meaning')},
  {t:'Read the whole Quran',d:'Arabic with English, on quran.com',ic:'book-outline',go:()=>Linking.openURL('https://quran.com').catch(()=>{})},
  {t:'Find a Quran class',d:'Learn to read with a teacher near you',ic:'navigate-outline',go:()=>Linking.openURL('https://www.google.com/maps/search/quran+classes+near+me').catch(()=>{})}
 ];

 return<View style={{marginHorizontal:2}}>
  <View style={{flexDirection:'row',alignItems:'center',gap:8}}><Star8 size={14} color={P.clay}/><T style={{color:P.clay,fontWeight:'600',fontSize:13}}>Read · Listen · Reflect</T></View>
  <T serif style={{fontSize:32,lineHeight:38,marginTop:4}}>The Quran</T>
  <M style={{fontSize:15,marginTop:2}}>A little each day, at your own pace.</M>

  {/* Al-Fātiḥah: a card that drops open to all seven verses, read top to bottom. */}
  <View style={{marginTop:24,borderRadius:26,overflow:'hidden',backgroundColor:P.card,borderWidth:1,borderColor:P.line}}>
   <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} accessibilityLabel={`Al-Fātiḥah, The Opening, ${FATIHA.length} verses. ${open?'Close':'Open to read'}`} onPress={toggleOpen} style={{backgroundColor:green,paddingHorizontal:18,paddingVertical:16,flexDirection:'row',alignItems:'center',gap:12}}>
    <Star8 size={26} color="#ffffff" opacity={.9}/>
    <View style={{flex:1}}><T serif style={{color:'#fff',fontSize:20}}>Al-Fātiḥah</T><T style={{color:'#FFFFFFCC',fontSize:13}}>The Opening · {FATIHA.length} verses</T></View>
    <T style={{fontFamily:ARABIC_FONT,color:'#fff',fontSize:22}}>الفاتحة</T>
    <View style={{width:32,height:32,borderRadius:16,backgroundColor:'rgba(255,255,255,.16)',alignItems:'center',justifyContent:'center'}}><Ic n={open?'chevron-up':'chevron-down'} s={18} c="#fff"/></View>
   </Pressable>
   {!open&&<Pressable accessibilityRole="button" accessibilityLabel="Read Al-Fātiḥah" onPress={toggleOpen} style={{paddingHorizontal:18,paddingVertical:16,flexDirection:'row',alignItems:'center',gap:12}}>
    <View style={{flex:1}}><T style={{fontFamily:ARABIC_FONT,fontSize:22,lineHeight:40,textAlign:'right',writingDirection:'rtl'}} numberOfLines={1}>{FATIHA[0].ar}</T><M style={{fontSize:14,marginTop:2}}>The surah said in every prayer. Tap to read all seven verses.</M></View>
   </Pressable>}
   {open&&<A.View style={enter(reduced,220,6)}>
    <View style={{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:16,paddingTop:14,paddingBottom:4}}>
     <Pressable accessibilityRole="button" accessibilityLabel={playing==='all'?'Stop':'Listen to the whole surah'} onPress={()=>speak('all',FATIHA.map(v=>v.ar).join(' '),{language:'ar-SA',rate:.75})} style={{flexDirection:'row',alignItems:'center',gap:7,minHeight:40,paddingHorizontal:15,borderRadius:99,backgroundColor:green}}><Ic n={playing==='all'?'pause':'play'} s={15} c="#fff"/><T style={{fontSize:14,fontWeight:'700',color:'#fff'}}>{playing==='all'?'Stop':'Listen to all'}</T></Pressable>
     <View style={{flex:1}}/>
     <Pressable accessibilityRole="button" accessibilityState={{selected:meaningVisible}} onPress={()=>{haptic.select();setMeaningVisible(v=>!v)}} style={{minHeight:40,justifyContent:'center',paddingHorizontal:6}}><T style={{fontSize:14,color:P.mut,fontWeight:'600'}}>{meaningVisible?'Hide meaning':'Show meaning'}</T></Pressable>
    </View>
    {FATIHA.map((v,i)=>{const marked=bookmarks.includes(i),r=reflect===i,t=QURAN_TAFSEER[i];return<View key={i} style={{paddingHorizontal:16,paddingTop:16,paddingBottom:14,borderTopWidth:i?1:0,borderColor:P.line}}>
     <View style={{flexDirection:'row',alignItems:'center',gap:6}}>
      <View style={{width:30,height:30,alignItems:'center',justifyContent:'center'}}><Star8 size={30} color={greenInk} opacity={.18}/><T style={{position:'absolute',fontSize:12,fontWeight:'700',color:greenInk}}>{i+1}</T></View>
      <View style={{flex:1}}/>
      <Pressable accessibilityRole="button" accessibilityLabel={playing===i?'Stop':`Listen to verse ${i+1}`} onPress={()=>speak(i,v.ar,{language:'ar-SA',rate:.75})} hitSlop={4} style={{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center'}}><Ic n={playing===i?'pause':'volume-high-outline'} s={19} c={greenInk}/></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={marked?`Remove bookmark from verse ${i+1}`:`Save verse ${i+1}`} onPress={()=>toggleBookmark(i)} hitSlop={4} style={{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center'}}><Ic n={marked?'bookmark':'bookmark-outline'} s={19} c={greenInk}/></Pressable>
     </View>
     <T style={{fontFamily:ARABIC_FONT,fontSize:28,lineHeight:52,textAlign:'right',writingDirection:'rtl',marginTop:4}}>{v.ar}</T>
     {meaningVisible&&<>
      <T serif style={{fontStyle:'italic',fontSize:15,lineHeight:22,marginTop:6,color:greenInk}}>{v.tr}</T>
      <T serif style={{fontSize:17,lineHeight:25,marginTop:4}}>{v.en}</T>
     </>}
     {t&&<Pressable accessibilityRole="button" accessibilityState={{expanded:r}} onPress={()=>{haptic.select();if(r&&playing==='t'+i)stop();setReflect(r?null:i)}} style={{marginTop:12,borderRadius:16,backgroundColor:P.soft,paddingHorizontal:14,paddingVertical:11}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
       <Ic n="leaf-outline" s={16} c={greenInk}/>
       <View style={{flex:1}}><T style={{fontSize:12,fontWeight:'700',color:greenInk}}>Reflection</T><T serif style={{fontSize:16,marginTop:1}}>{t.title}</T></View>
       <Ic n={r?'chevron-up':'chevron-down'} s={17} c={P.mut}/>
      </View>
      {r&&<>
       <T style={{fontSize:15,lineHeight:23,marginTop:8}}>{t.text}</T>
       <Pressable accessibilityRole="button" accessibilityLabel={playing==='t'+i?'Stop reflection':'Listen to reflection'} onPress={()=>speak('t'+i,t.text,{language:'en',rate:.92})} style={{flexDirection:'row',alignItems:'center',gap:8,alignSelf:'flex-start',marginTop:10,minHeight:40,paddingHorizontal:14,borderRadius:99,backgroundColor:P.card}}><Ic n={playing==='t'+i?'pause':'volume-high-outline'} s={16} c={greenInk}/><T style={{fontSize:14,fontWeight:'700',color:greenInk}}>{playing==='t'+i?'Stop':'Listen'}</T></Pressable>
      </>}
     </Pressable>}
    </View>})}
    <Pressable accessibilityRole="button" accessibilityLabel="Close Al-Fātiḥah" onPress={toggleOpen} style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,minHeight:48,borderTopWidth:1,borderColor:P.line}}><T style={{fontSize:14,fontWeight:'600',color:P.mut}}>Close</T><Ic n="chevron-up" s={16} c={P.mut}/></Pressable>
   </A.View>}
  </View>
  <T style={{fontSize:18,fontWeight:'700',marginTop:32,marginBottom:12}}>Story of the week</T>
  <StoryFeature story={featured} onOpen={setStory}/>

  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:32,marginBottom:12}}>
   <T style={{fontSize:18,fontWeight:'700'}}>Stories from the Quran</T><M style={{fontSize:13}}>{read.length}/{STORIES.length} read</M>
  </View>
  <StoryRings onOpen={setStory}/>

  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:32,marginBottom:12}}>
   <T style={{fontSize:18,fontWeight:'700'}}>Saved verses</T>{saved.length>0&&<M style={{fontSize:13}}>{saved.length}</M>}
  </View>
  {saved.length?<Card style={{padding:0,marginTop:0,borderRadius:22,overflow:'hidden'}}>{saved.map((v,i)=>{const body=<>
    <T style={{fontFamily:ARABIC_FONT,fontSize:22,lineHeight:40,textAlign:'right',writingDirection:'rtl'}}>{v.ar}</T>
    <T serif style={{fontSize:16,lineHeight:23,marginTop:4}}>{v.en}</T>
    <View style={{flexDirection:'row',alignItems:'center',gap:6,marginTop:6}}><Ic n={v.go?'bookmark':'heart'} s={13} c={P.clay}/><M style={{fontSize:13,fontWeight:'600'}}>{v.ref}</M></View></>;
   const st={paddingHorizontal:16,paddingVertical:14,borderTopWidth:i?1:0,borderColor:P.line};
   return v.go?<Pressable key={v.key} accessibilityRole="button" accessibilityLabel={`Open ${v.ref}`} onPress={v.go} style={st}>{body}</Pressable>:<View key={v.key} style={st}>{body}</View>})}</Card>
  :<View style={{flexDirection:'row',alignItems:'center',gap:12,padding:16,borderRadius:22,backgroundColor:P.soft}}><Ic n="bookmark-outline" s={20} c={P.mut}/><M style={{flex:1,fontSize:14,lineHeight:20}}>Tap Save on a verse, or the heart on the ayah of the day, and it will wait for you here.</M></View>}

  <T style={{fontSize:18,fontWeight:'700',marginTop:32,marginBottom:12}}>Go further</T>
  <Card style={{padding:0,marginTop:0,borderRadius:22,overflow:'hidden'}}>
   {more.map((x,i)=><Pressable key={x.t} accessibilityRole="button" accessibilityLabel={`${x.t}. ${x.d}`} onPress={()=>{haptic.tap();x.go()}} style={{flexDirection:'row',alignItems:'center',gap:14,paddingHorizontal:16,paddingVertical:14,borderTopWidth:i?1:0,borderColor:P.line}}>
    <View style={{width:40,height:40,borderRadius:13,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n={x.ic} s={19} c={P.clay}/></View>
    <View style={{flex:1}}><T style={{fontSize:15,fontWeight:'600'}}>{x.t}</T><M style={{fontSize:13,marginTop:1}}>{x.d}</M></View>
    <Ic n="chevron-forward" s={17} c={P.mut}/>
   </Pressable>)}
  </Card>

  <M style={{fontSize:13,lineHeight:19,textAlign:'center',marginTop:20,marginBottom:8,paddingHorizontal:8}}>Reflections are a gentle introduction. For deeper tafseer, learn with a trusted teacher.</M>
  <StoryViewer story={story} close={()=>setStory(null)}/>
 </View>
}

/* ---------- Duas: by feeling, and the everyday essentials ----------
   Written for reverts: transliteration first, a plain "simply put" meaning, then the Arabic. */
/* One dua, laid out like a page: transliteration first, the meaning, then the Arabic. Quiet controls. */
/* One dua, laid out like a page in a book: number, title, transliteration first, "simply put", Arabic, then a quiet source line. */
const GRADE=src=>/^Quran/.test(src)?'Quran':'Ṣaḥīḥ';
function DuaPage({d,accent,num}){
 const{P,s,up}=useContext(Ctx),reduced=useReducedMotion(),[n,setN]=useState(0),saved=(s.savedDuas||[]).includes(d.id),done=d.count>1&&n>=d.count,long=d.ar.length>200,url=SRC_URL(d.src);
 const tool={width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center'};
 return<A.View key={d.id} style={enter(reduced,260,10)}>
  <View style={{flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between'}}>
   {num?<T serif style={{fontSize:46,lineHeight:50,color:accent,opacity:.9}}>{num}</T>:<View/>}
   {d.count>1&&<M style={{fontSize:11,fontWeight:'700',letterSpacing:1.3,marginBottom:8}}>SAY {d.count===100?'100':d.count} TIMES</M>}
  </View>
  <T serif style={{fontSize:24,lineHeight:31,fontWeight:'600',marginTop:num?6:0}}>{rich(d.title)}</T>
  <T serif style={{fontSize:long?18:20,lineHeight:long?28:31,fontStyle:'italic',marginTop:16}}>{d.tr}</T>
  <M style={{fontSize:11,fontWeight:'700',letterSpacing:1.3,marginTop:22}}>SIMPLY PUT</M>
  <T style={{fontSize:16,lineHeight:25,color:P.mut,marginTop:6}}>{rich(d.en)}</T>
  <View style={{marginTop:24,paddingTop:22,borderTopWidth:1,borderColor:P.line}}>
   <T style={{fontFamily:ARABIC_FONT,fontSize:long?22:27,lineHeight:long?42:50,textAlign:'right',writingDirection:'rtl'}}>{d.ar}</T>
  </View>
  {d.note&&<T serif style={{fontSize:15,lineHeight:23,color:P.mut,marginTop:20,paddingLeft:14,borderLeftWidth:2,borderColor:tint(accent,.45)}}>{rich(d.note)}</T>}
  <View style={{flexDirection:'row',alignItems:'center',marginTop:22,gap:6}}>
   <Pressable accessibilityRole="link" accessibilityLabel={`Source: ${d.src}, ${GRADE(d.src)}`} disabled={!url} onPress={()=>url&&Linking.openURL(url)} hitSlop={8} style={{flex:1,flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8}}>
    {GRADE(d.src)!=='Quran'&&<View style={{paddingHorizontal:8,paddingVertical:3,borderRadius:99,backgroundColor:tint(accent,.12)}}><T keep style={{fontSize:11,fontWeight:'700',letterSpacing:.4,color:accent}}>{GRADE(d.src)}</T></View>}
    <M style={{fontSize:12.5,fontWeight:'600'}}>{d.src}</M>{url&&<Ic n="open-outline" s={12} c={P.mut}/>}
   </Pressable>
   {d.count>1&&<Pressable accessibilityRole="button" accessibilityLabel={done?'Done. Tap to start again':`Count ${n} of ${d.count}. Tap to count`} onPress={()=>{if(done){setN(0);return}haptic.select();const m=n+1;setN(m);if(m>=d.count)haptic.ok()}} style={({pressed})=>({height:36,minWidth:64,paddingHorizontal:12,borderRadius:18,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5,borderWidth:1,borderColor:done?OK_GREEN:P.line,backgroundColor:done?tint(OK_GREEN,.12):'transparent',transform:[{scale:pressed?.95:1}]})}>
    {done?<Ic n="checkmark" s={15} c={OK_GREEN}/>:<T keep style={{fontSize:13,fontWeight:'700'}}>{n}<T keep style={{fontSize:13,color:P.mut}}> / {d.count}</T></T>}
   </Pressable>}
   <Pressable accessibilityRole="button" accessibilityLabel="Listen" onPress={()=>{haptic.tap();Speech.stop();Speech.speak(d.ar,{language:'ar-SA',rate:.7})}} style={tool}><Ic n="volume-high-outline" s={19} c={P.mut}/></Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel={saved?'Remove from saved':'Save this dua'} onPress={()=>{haptic.select();up(o=>{const l=o.savedDuas||[];return{savedDuas:l.includes(d.id)?l.filter(x=>x!==d.id):[...l,d.id]}})}} style={tool}><Ic n={saved?'heart':'heart-outline'} s={19} c={saved?R2R.red:P.mut}/></Pressable>
  </View>
 </A.View>
}

/* An opened list: one calm editorial scroll, like the wudhu article. */
function DuaSheet({open,close}){
 const{P}=useContext(Ctx),ins=useSafeAreaInsets();
 useEffect(()=>()=>{Speech.stop()},[]);
 if(!open)return null;
 const{kind,item}=open,feeling=kind==='feeling',list=(kind==='saved'?item.ids:item.duas).map(duaById).filter(Boolean);
 const accent=P.isDark?(feeling?mixHex(item.bg,'#FFFFFF',.3):P.clay):(feeling?mixHex(item.bg,'#000000',.45):P.clay);
 const shut=()=>{Speech.stop();close()};
 const kicker=feeling?'I AM FEELING':kind==='routine'?'DAILY ADHKAR':'SAVED';
 const heading=feeling?item.label:kind==='saved'?'Your duas':item.title;
 return<Modal visible animationType="slide" onRequestClose={shut}>
  <View style={{flex:1,backgroundColor:P.bg}}>
   <Glow/>
   <StatusBar barStyle={P.isDark?'light-content':'dark-content'}/>
   <View style={{paddingTop:ins.top+8,paddingHorizontal:18,width:'100%',maxWidth:640,alignSelf:'center'}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={shut} hitSlop={8} style={{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center',backgroundColor:P.card,...FG(P)}}><Ic n="close" s={19}/></Pressable>
   </View>
   <ScrollView style={{flex:1}} contentContainerStyle={{paddingHorizontal:26,paddingTop:18,paddingBottom:ins.bottom+48,width:'100%',maxWidth:640,alignSelf:'center'}} showsVerticalScrollIndicator={false}>
    <M style={{fontSize:11,fontWeight:'700',letterSpacing:1.5,color:accent}}>{kicker}</M>
    <T serif style={{fontSize:38,lineHeight:44,fontWeight:'600',marginTop:6}}>{heading}</T>
    <M style={{fontSize:14,marginTop:8}}>{list.length} {list.length===1?'dua':'duas'}{kind==='routine'?` · ${item.sub}`:''} · from the Quran and ṣaḥīḥ hadith</M>
    {feeling&&<T serif style={{fontSize:18,lineHeight:28,fontStyle:'italic',marginTop:24}}>{item.word}</T>}
    {feeling&&item.support&&<View style={{marginTop:22,borderRadius:18,backgroundColor:P.card,...FG(P),padding:16}}>
     <T style={{fontSize:15,fontWeight:'700'}}>You don’t have to carry this alone</T>
     <T style={{fontSize:14,lineHeight:21,marginTop:6}}>If you’re thinking about ending your life or hurting yourself, please talk to someone now. In the UK, Samaritans are free, any time, on 116 123. In an emergency, call 999.</T>
     <Pressable accessibilityRole="button" accessibilityLabel="Call Samaritans on 116 123" onPress={()=>Linking.openURL('tel:116123').catch(()=>{})} style={{flexDirection:'row',alignItems:'center',gap:8,alignSelf:'flex-start',marginTop:12,minHeight:42,paddingHorizontal:16,borderRadius:99,backgroundColor:R2R.red}}><Ic n="call" s={15} c="#fff"/><T keep style={{fontSize:14,fontWeight:'700',color:'#fff'}}>Call 116 123</T></Pressable>
     <M style={{fontSize:12,lineHeight:18,marginTop:10}}>Speaking to your GP, a counsellor or a trusted imam is a strength, not a lack of faith.</M>
    </View>}
    <View style={{height:1,backgroundColor:P.line,marginTop:30,marginBottom:30}}/>
    {list.map((d,k)=><View key={d.id+k}>
     {k>0&&<View style={{height:1,backgroundColor:P.line,marginVertical:36}}/>}
     <DuaPage d={d} accent={accent} num={list.length>1?String(k+1).padStart(2,'0'):null}/>
    </View>)}
    <View style={{alignItems:'center',marginTop:48}}><Star8 size={14} color={accent} opacity={.5}/></View>
    <T serif style={{fontSize:16,lineHeight:24,fontStyle:'italic',textAlign:'center',color:P.mut,marginTop:16,paddingHorizontal:12}}>You can always talk to Allah in your own words, in any language.</T>
    <Pressable accessibilityRole="button" accessibilityLabel="Done" onPress={shut} style={({pressed})=>({alignSelf:'center',marginTop:22,height:50,paddingHorizontal:34,borderRadius:25,alignItems:'center',justifyContent:'center',backgroundColor:P.isDark?'#FBF7F2':'#18231F',transform:[{scale:pressed?.98:1}]})}><T keep style={{fontSize:16,fontWeight:'700',color:P.isDark?'#18231F':'#fff'}}>Done</T></Pressable>
   </ScrollView>
  </View>
 </Modal>
}

/* A feeling as a soft colour card with words only: "I am feeling" and the feeling, like islamestic's cards. */
function FeelingBox({f,onPress}){
 const{P}=useContext(Ctx),bg=P.isDark?mixHex(f.bg,'#111C1B',.5):mixHex(f.bg,'#FFFFFF',.25),ink=P.isDark?'#FBF7F2':f.ink;
 return<Pressable accessibilityRole="button" accessibilityLabel={`I’m feeling ${f.label}. ${f.line}`} onPress={onPress} style={({pressed})=>({width:'48.4%',aspectRatio:1.55,borderRadius:18,backgroundColor:bg,overflow:'hidden',borderWidth:1,borderColor:P.isDark?'rgba(255,255,255,.06)':'rgba(255,255,255,.7)',justifyContent:'flex-end',padding:14,transform:[{scale:pressed?.97:1}]})}>
  <View pointerEvents="none" style={{position:'absolute',right:-28,top:-28,width:96,height:96,borderRadius:48,backgroundColor:'rgba(255,255,255,.18)'}}/>
  <T keep style={{fontSize:12,fontWeight:'600',color:ink,opacity:.72}}>I am feeling</T>
  <T keep numberOfLines={1} adjustsFontSizeToFit minimumFontScale={.8} style={{fontSize:20,lineHeight:25,fontWeight:'700',color:ink}}>{f.label==='Hurt by others'?'Hurt':f.label}</T>
 </Pressable>
}

function Duas(){
 const{P,s,now}=useContext(Ctx),[sheet,setSheet]=useState(null),[more,setMore]=useState(false),r=routineForNow(new Date(now));
 const saved=(s.savedDuas||[]).filter(id=>duaById(id));
 const nowBg=P.isDark?'#2E2A26':'#2F2B28';
 return<View>
  <T style={{fontSize:28,lineHeight:34,fontWeight:'700'}}>Duas</T>
  <M style={{fontSize:15,marginTop:2}}>Words for every feeling, and every day.</M>

  <Pressable accessibilityRole="button" accessibilityLabel={`Right now: ${r.title}, ${r.duas.length} duas`} onPress={()=>{haptic.tap();setSheet({kind:'routine',item:r})}} style={({pressed})=>({marginTop:18,borderRadius:18,backgroundColor:nowBg,padding:18,flexDirection:'row',alignItems:'center',gap:14,overflow:'hidden',transform:[{scale:pressed?.98:1}]})}>
   <View pointerEvents="none" style={{position:'absolute',right:-46,bottom:-56,width:120,height:120,borderRadius:60,backgroundColor:r.tone,opacity:.9}}/>
   <View style={{width:48,height:48,borderRadius:24,backgroundColor:'#F7F1EA',alignItems:'center',justifyContent:'center'}}><Ionicons name="play" size={20} color="#2F2B28" style={{marginLeft:3}}/></View>
   <View style={{flex:1}}>
    <T keep style={{fontSize:12,fontWeight:'700',letterSpacing:.6,color:'#F7F1EACC'}}>RIGHT NOW</T>
    <T keep style={{fontSize:17,fontWeight:'700',color:'#F7F1EA',marginTop:2}}>{r.id==='moments'?'Duas for the day':`${r.title} remembrance`}</T>
    <T keep style={{fontSize:13,color:'#F7F1EACC',marginTop:1}}>{r.duas.length} duas · a few minutes</T>
   </View>
  </Pressable>

  <T style={{fontSize:22,fontWeight:'700',marginTop:30}}>How are you feeling?</T>
  <M style={{fontSize:14,marginTop:2}}>Tap a feeling for duas that fit it.</M>
  <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:10,marginTop:12}}>
   {(more?FEELINGS:FEELINGS.slice(0,8)).map(f=><FeelingBox key={f.id} f={f} onPress={()=>{haptic.tap();setSheet({kind:'feeling',item:f})}}/>)}
  </View>
  <Pressable accessibilityRole="button" onPress={()=>{haptic.select();setMore(!more)}} style={{marginTop:12,minHeight:44,alignSelf:'center',paddingHorizontal:18,borderRadius:99,backgroundColor:P.card,...FG(P),alignItems:'center',justifyContent:'center',flexDirection:'row',gap:6}}><T style={{fontSize:14,fontWeight:'600'}}>{more?'Show fewer':`All feelings · ${FEELINGS.length}`}</T><Ic n={more?'chevron-up':'chevron-down'} s={16} c={P.mut}/></Pressable>

  <T style={{fontSize:22,fontWeight:'700',marginTop:30}}>Every day</T>
  <M style={{fontSize:14,marginTop:2}}>The essentials, morning to night.</M>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:12}}>
   {ROUTINES.map(x=><Pressable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.title}, ${x.duas.length} duas`} onPress={()=>{haptic.tap();setSheet({kind:'routine',item:x})}} style={({pressed})=>({width:'48.5%',flexGrow:1,minHeight:132,borderRadius:20,backgroundColor:P.card,...FG(P),padding:16,justifyContent:'space-between',transform:[{scale:pressed?.98:1}]})}>
    <View style={{width:40,height:40,borderRadius:20,backgroundColor:tint(x.tone,P.isDark?.3:.35),alignItems:'center',justifyContent:'center'}}><Ic n={x.icon} s={20} c={P.ink}/></View>
    <View><T style={{fontSize:16,fontWeight:'700'}}>{x.title}</T><M style={{fontSize:13,marginTop:1}}>{x.duas.length} duas · {x.sub}</M></View>
   </Pressable>)}
  </View>

  {saved.length>0&&<>
   <T style={{fontSize:22,fontWeight:'700',marginTop:30}}>Saved</T>
   <Pressable accessibilityRole="button" onPress={()=>{haptic.tap();setSheet({kind:'saved',item:{title:'Saved duas',sub:'The ones you keep coming back to',ids:saved}})}} style={{marginTop:12,borderRadius:20,backgroundColor:P.card,...FG(P),padding:16,flexDirection:'row',alignItems:'center',gap:14}}>
    <View style={{width:40,height:40,borderRadius:20,backgroundColor:tint(R2R.red,.14),alignItems:'center',justifyContent:'center'}}><Ic n="heart" s={18} c="#C2553A"/></View>
    <View style={{flex:1}}><T style={{fontSize:16,fontWeight:'700'}}>{saved.length} saved {saved.length===1?'dua':'duas'}</T><M numberOfLines={1} style={{fontSize:13,marginTop:1}}>{saved.map(id=>duaById(id).title).join(' · ')}</M></View>
    <Ic n="chevron-forward" s={17} c={P.mut}/>
   </Pressable>
  </>}

  <M style={{fontSize:12,lineHeight:18,textAlign:'center',marginTop:24,marginBottom:8,paddingHorizontal:16}}>Transliteration is a bridge while you learn to read Arabic. Each dua lists its source so you can check it with a teacher.</M>
  <DuaSheet open={sheet} close={()=>setSheet(null)}/>
 </View>
}

/* ---------- Common questions ---------- */
function Questions({embedded}){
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
   {!embedded&&<Label style={{color:P.clay}}>Community</Label>}
   <H1 style={{fontSize:29,lineHeight:34,marginTop:embedded?0:7,marginBottom:5}}>Common questions</H1>
   <M style={{fontSize:13,lineHeight:19,marginBottom:16}}>A welcoming place to ask, learn, and support one another.</M>
   <View style={{flexDirection:'row',alignItems:'center',gap:9,backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:16,paddingHorizontal:13}}>
    <Ic n="search" s={18} c={P.mut}/>
    <Field P={P} value={search} onChangeText={setSearch} placeholder="Search questions" returnKeyType="search" style={{flex:1,borderWidth:0,paddingHorizontal:0,backgroundColor:'transparent'}}/>
   </View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingVertical:14}}>
    {['All',...QUESTION_CATEGORIES].map(item=><Chip key={item} label={item} on={category===item} onPress={()=>{haptic.select();setCategory(item)}}/>)}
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
     {QUESTION_CATEGORIES.map(item=><Chip key={item} label={item} on={category===item} onPress={()=>{haptic.select();setCategory(item)}}/>)}
    </ScrollView>
    <Field P={P} value={displayName} onChangeText={setDisplayName} placeholder="Name (optional)" maxLength={40}/>
    {error!==''&&<M accessibilityRole="alert" style={{color:P.clay,lineHeight:18}}>{error}</M>}
    <Btn label={submitting?'Sending…':'Send for review'} onPress={submit} disabled={submitting}/>
   </>}
  </Sheet>
}

/* ---------- Wudhu photo ---------- */
function GuideIllustration({index}){
 return<View style={{width:'100%',maxWidth:440,aspectRatio:1,alignSelf:'center',borderRadius:26,overflow:'hidden',marginBottom:14,backgroundColor:'#F0E9DE',shadowColor:'#30231c',shadowOpacity:.12,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:3}}>
  <View style={{position:'absolute',top:'6%',left:'6%',width:'88%',height:'88%',borderRadius:22,overflow:'hidden'}}>
   <Image source={WUDHU_IMAGES[index]} accessibilityLabel={`Wudhu step ${index+1} illustration`} resizeMode="cover" style={StyleSheet.absoluteFillObject}/>
  </View>
 </View>
}

/* ---------- Wudhu: one continuous editorial article ----------
   Magazine-style: full-bleed photos, big serif numerals, one line per step, lots of air.
   Text never sits on a photo. */
const WUDHU_COLORS={
 light:{bg:R2R.cream,ink:R2R.ink,mut:'#857770',line:'#EADFD6',accent:R2R.red,tint:'#F6EDE6',block:'#F6D9D6',button:R2R.ink,buttonText:'#FFFFFF'},
 dark:{bg:R2R.espresso,ink:'#FBF5EE',mut:'#A8998F',line:'#352B26',accent:R2R.redDark,tint:'#251E1B',block:'#4A1C1D',button:'#FBF5EE',buttonText:R2R.espresso}
};
function WudhuArticle({start,finish,close}){
 const{P,up,openGuide}=useContext(Ctx),ins=useSafeAreaInsets(),{height:winH,width:winW}=useWindowDimensions();
 const[cur,setCur]=useState(-1);
 const c=P.isDark?WUDHU_COLORS.dark:WUDHU_COLORS.light,g=G.wudhu,W=WUDHU_ARTICLE;
 const sv=useRef(null),tops=useRef([]),seen=useRef(start||0),jumped=useRef(false);
 const sy=useSharedValue(0),total=useSharedValue(1);
 const barH=ins.top+56,pad=24,colW=Math.min(winW,600),archW=colW-pad*2,heroH=Math.round(Math.min(archW*1.15,winH*.6));
 const onScroll=e=>{const{contentOffset:{y},contentSize:{height},layoutMeasurement:{height:vh}}=e.nativeEvent;sy.value=y;total.value=Math.max(1,height-vh);
  // A section counts as read once its heading passes the middle of the screen.
  let k=-1;tops.current.forEach((t,i)=>{if(t!=null&&t<y+vh*.5)k=i});
  setCur(o=>o===k?o:k);
  if(k+1>seen.current){seen.current=k+1;const n=Math.min(k+1,g.steps.length-1);up(o=>({prog:{...o.prog,wudhu:Math.max(o.prog.wudhu||0,n)}}))}};
 const place=(i,y)=>{tops.current[i]=y;if(!jumped.current&&start>0&&i===start){jumped.current=true;requestAnimationFrame(()=>sv.current&&sv.current.scrollTo({y:Math.max(0,y-barH),animated:false}))}};
 const barStyle=useAnimatedStyle(()=>({opacity:interpolate(sy.value,[heroH-80,heroH],[0,1],Extrapolation.CLAMP)}));
 const progStyle=useAnimatedStyle(()=>({width:`${Math.min(100,Math.max(0,sy.value/total.value*100))}%`}));
 const heroStyle=useAnimatedStyle(()=>({transform:[{translateY:interpolate(sy.value,[0,heroH],[0,heroH*.18],Extrapolation.CLAMP)},{scale:interpolate(sy.value,[-200,0,heroH],[1.25,1.08,1.08],Extrapolation.CLAMP)}]}));
 // Photo frame: soft rounded photo with a tinted block offset behind it. side alternates for rhythm.
 const Frame=({h,side='right',w=archW,children,style})=>{const o=10,left=side==='left';
  return<View style={[{width:w,height:h,alignSelf:left?'flex-end':'flex-start',marginLeft:left?0:pad,marginRight:left?pad+o:0,marginBottom:o},style]}>
   <View style={{position:'absolute',top:o,bottom:-o,left:left?-o:o,right:left?o:-o,borderRadius:22,backgroundColor:c.block}}/>
   <View style={{flex:1,borderRadius:22,overflow:'hidden',backgroundColor:c.tint}}>{children}</View></View>};
 const Drops=({x})=><View style={{flexDirection:'row',alignItems:'center',gap:6,marginBottom:12}}><View style={{flexDirection:'row',gap:2}}>{Array.from({length:x},(_,k)=><Ic key={k} n="water" s={11} c={c.accent}/>)}</View><T style={{fontSize:11,fontWeight:'600',letterSpacing:1.4,color:c.mut}}>{x===1?'ONCE':`${x} TIMES`}</T></View>;
 const speak=t=>Speech.speak(t,{language:'ar-SA',rate:.7});
 const Kicker=({children,style})=><T style={[{fontSize:11,fontWeight:'600',letterSpacing:2,color:c.accent},style]}>{children}</T>;
 const Rule=({style})=><View style={[{height:1,backgroundColor:c.line,marginHorizontal:pad},style]}/>;
 const num=i=>String(i+1).padStart(2,'0');
 return<Modal visible animationType="slide" onRequestClose={close}><View style={{flex:1,backgroundColor:c.bg}}>
  <StatusBar barStyle={P.isDark?'light-content':'dark-content'}/>
  <ScrollView ref={sv} onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:ins.bottom+40}}>
   <View style={{width:'100%',maxWidth:600,alignSelf:'center'}}>
    {/* Hero: full-bleed photo, title set below it */}
    <Frame h={heroH} w={archW-10} style={{marginTop:barH+4}}>
     <A.Image source={WUDHU_IMAGES[0]} accessibilityLabel="Preparing for wudhu beside a stone basin" resizeMode="cover" style={[{position:'absolute',top:0,left:0,width:'100%',height:'100%'},heroStyle]}/>
    </Frame>
    <View style={{paddingHorizontal:pad,paddingTop:30,alignItems:'center'}}>
     <Kicker>A GUIDE TO PURIFICATION</Kicker>
     <T serif style={{fontSize:48,lineHeight:54,color:c.ink,marginTop:8,letterSpacing:-.5,textAlign:'center'}}>Wudhu</T>
     <T style={{fontFamily:ARABIC_FONT,fontSize:26,lineHeight:40,color:c.accent}}>الوُضُوء</T>
     <T serif style={{fontSize:19,lineHeight:28,fontStyle:'italic',color:c.mut,marginTop:10,textAlign:'center',maxWidth:320}}>{W.intro}</T>
     <View style={{flexDirection:'row',alignItems:'center',gap:10,marginTop:22}}>
      <T style={{fontSize:12,fontWeight:'600',letterSpacing:1.2,color:c.ink}}>{g.steps.length} STEPS</T><View style={{width:3,height:3,borderRadius:2,backgroundColor:c.mut}}/>
      <T style={{fontSize:12,fontWeight:'600',letterSpacing:1.2,color:c.ink}}>{g.min} MIN</T>
     </View>
     <T style={{fontSize:13,lineHeight:20,color:c.mut,marginTop:6,textAlign:'center'}}>{W.note}</T>
    </View>
    {/* Steps: full-bleed photo, numeral, title, one line */}
    {g.steps.map((st,i)=><View key={st.t} onLayout={e=>place(i,e.nativeEvent.layout.y)} style={{marginTop:i?64:56}}>
     {i>0&&<Frame h={Math.round(archW*.82*1.1)} w={Math.round(archW*.82)} side={i%2?'right':'left'} style={{marginBottom:34}}><Image source={WUDHU_IMAGES[i]} accessibilityLabel={`${st.t} illustration`} resizeMode="cover" style={{position:'absolute',top:0,left:0,width:'100%',height:'100%'}}/></Frame>}
     <View style={{paddingHorizontal:pad}}>
      <View style={{flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between'}}>
       <T serif style={{fontSize:56,lineHeight:58,color:c.accent,fontWeight:'400'}}>{num(i)}</T>
       {st.x>0&&<Drops x={st.x}/>}
      </View>
      <View style={{height:1,backgroundColor:c.line,marginTop:10}}/>
      <T serif style={{fontSize:28,lineHeight:34,color:c.ink,marginTop:14}}>{st.t}</T>
      <T style={{fontSize:17,lineHeight:26,color:c.mut,marginTop:6}}>{st.d}</T>
      {st.ar&&<Pressable accessibilityRole="button" accessibilityLabel={`Hear ${st.tr}`} onPress={()=>{haptic.tap();speak(st.ar)}} style={{flexDirection:'row',alignItems:'center',gap:14,marginTop:18,paddingVertical:10,paddingHorizontal:16,borderRadius:18,backgroundColor:c.tint}}>
       <T style={{fontFamily:ARABIC_FONT,fontSize:30,lineHeight:50,color:c.ink}}>{st.ar}</T>
       <View style={{flex:1}}><T style={{fontSize:14,fontStyle:'italic',color:c.accent}}>{st.tr}</T><T style={{fontSize:12,color:c.mut}}>{st.en}</T></View>
       <Ic n="volume-medium-outline" s={18} c={c.mut}/>
      </Pressable>}
     </View>
    </View>)}
    {/* After wudhu: a pull-quote, no card */}
    <View style={{marginTop:80,marginHorizontal:pad,paddingVertical:36,borderTopWidth:1,borderBottomWidth:1,borderColor:c.line,alignItems:'center'}}>
     <Kicker>WHEN YOU FINISH, SAY</Kicker>
     <T style={{fontFamily:ARABIC_FONT,fontSize:28,lineHeight:54,textAlign:'center',writingDirection:'rtl',color:c.ink,marginTop:18}}>{W.after.ar}</T>
     <T style={{fontSize:15,lineHeight:24,fontWeight:'500',textAlign:'center',color:c.accent,marginTop:14}}>{W.after.tr}</T>
     <T serif style={{fontSize:16,lineHeight:25,fontStyle:'italic',textAlign:'center',color:c.mut,marginTop:12}}>“{W.after.en}”</T>
     <View style={{flexDirection:'row',alignItems:'center',gap:16,marginTop:18}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Hear the Arabic" onPress={()=>{haptic.tap();speak(W.after.ar)}} hitSlop={12} style={{flexDirection:'row',alignItems:'center',gap:6}}><Ic n="volume-medium-outline" s={16} c={c.accent}/><T style={{fontSize:13,fontWeight:'600',color:c.accent}}>Listen</T></Pressable>
      <View style={{width:3,height:3,borderRadius:2,backgroundColor:c.mut}}/>
      <Pressable accessibilityRole="link" onPress={()=>Linking.openURL(W.after.url).catch(()=>{})} hitSlop={10}><T style={{fontSize:13,color:c.mut}}>{W.after.src}</T></Pressable>
     </View>
    </View>
    {/* What breaks it: a quiet 2×2 grid */}
    <View style={{paddingHorizontal:pad,marginTop:56}}>
     <Kicker>WHAT BREAKS WUDHU</Kicker>
     <View style={{flexDirection:'row',flexWrap:'wrap',marginTop:14,borderTopWidth:1,borderLeftWidth:1,borderColor:c.line}}>
      {W.breaks.map(([b,icon])=><View key={b} style={{width:'50%',paddingVertical:20,paddingHorizontal:14,borderRightWidth:1,borderBottomWidth:1,borderColor:c.line,gap:10}}><Ic n={icon} s={20} c={c.accent}/><T style={{fontSize:15,color:c.ink}}>{b}</T></View>)}
     </View>
     <T style={{fontSize:13,lineHeight:20,color:c.mut,marginTop:12}}>{W.breaksNote}</T>
    </View>
    {/* Close */}
    <View style={{paddingHorizontal:pad,marginTop:72,alignItems:'center'}}>
     <T serif style={{fontSize:30,lineHeight:36,color:c.ink,textAlign:'center'}}>You’re ready to pray.</T>
     <Pressable accessibilityRole="button" onPress={()=>{haptic.ok();finish()}} style={{alignSelf:'stretch',marginTop:24,height:54,borderRadius:99,backgroundColor:c.button,alignItems:'center',justifyContent:'center'}}><T style={{fontSize:15,fontWeight:'600',color:c.buttonText}}>Done</T></Pressable>
     <Pressable accessibilityRole="button" onPress={()=>{finish();setTimeout(()=>openGuide('salah'),350)}} style={{marginTop:14,paddingVertical:8,flexDirection:'row',alignItems:'center',gap:6}}><T style={{fontSize:14,fontWeight:'600',color:c.accent}}>Continue to the prayer guide</T><Ic n="arrow-forward" s={15} c={c.accent}/></Pressable>
    </View>
   </View>
  </ScrollView>
  {/* Top bar: invisible over the hero, fills in once you pass it. */}
  <View pointerEvents="box-none" style={{position:'absolute',top:0,left:0,right:0,height:barH,paddingTop:ins.top,justifyContent:'center'}}>
   <A.View pointerEvents="none" style={[StyleSheet.absoluteFillObject,{backgroundColor:c.bg,borderBottomWidth:1,borderColor:c.line},barStyle]}/>
   <View pointerEvents="box-none" style={{flexDirection:'row',alignItems:'center',paddingHorizontal:16,width:'100%',maxWidth:600,alignSelf:'center'}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close wudhu guide" onPress={close} style={{width:38,height:38,borderRadius:19,backgroundColor:P.isDark?'rgba(255,255,255,.08)':'rgba(255,255,255,.85)',borderWidth:1,borderColor:c.line,alignItems:'center',justifyContent:'center',...GLASS}}><Ic n="close" s={18} c={c.ink}/></Pressable>
    <A.View pointerEvents="none" style={[{flex:1,alignItems:'center',marginRight:38},barStyle]}><T style={{fontSize:11,fontWeight:'600',letterSpacing:2,color:c.ink}}>{cur>=0&&cur<g.steps.length?`${num(cur)}  ·  ${g.steps[cur].t.toUpperCase()}`:'WUDHU'}</T></A.View>
   </View>
   <A.View pointerEvents="none" style={[{position:'absolute',left:0,bottom:0,height:2,backgroundColor:c.accent},progStyle]}/>
  </View>
 </View></Modal>
}

/* ---------- Salah: one continuous article, shaped by the chosen prayer ----------
   Written for someone praying for the first time, phone in front of them.
   Unit 1 is taught in full, one photo per position. Every later unit is a follow-along
   timeline of the same moves with the words to say, framed by "Unit 2 of 3" and a clear
   "what next" marker, so it is always obvious where you are. Transliteration leads; the
   Arabic sits under it and the meaning folds away on long passages. */
// A phrase to say. Transliteration first and largest, then Arabic, then meaning. Tap to listen.
function SalahSay({c,speak,ar,tr,en,x,style}){
 const long=(en||'').length>110,[open,setOpen]=useState(!long);
 return<View style={[{marginTop:18,borderRadius:20,backgroundColor:c.tint,overflow:'hidden'},style]}>
  <Pressable accessibilityRole="button" accessibilityLabel={`Hear ${tr}`} onPress={()=>speak(ar)} style={{paddingTop:16,paddingHorizontal:18,paddingBottom:long?12:18}}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
    <T style={{fontSize:10,fontWeight:'700',letterSpacing:1.6,color:c.mut}}>{x==='3×'?'SAY THIS THREE TIMES':'SAY'}</T>
    <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Ic n="volume-medium-outline" s={16} c={c.accent}/><T style={{fontSize:12,fontWeight:'600',color:c.accent}}>Listen</T></View>
   </View>
   <T style={{fontSize:tr.length>90?17:20,lineHeight:tr.length>90?27:30,fontWeight:'500',color:c.ink}}>{tr}</T>
   <T style={{fontFamily:ARABIC_FONT,fontSize:ar.length>60?19:22,lineHeight:ar.length>60?36:40,color:c.accent,textAlign:'right',writingDirection:'rtl',marginTop:10}}>{ar}</T>
   {open&&<T style={{fontSize:14,lineHeight:21,color:c.mut,marginTop:8}}>{en}</T>}
  </Pressable>
  {long&&<Pressable accessibilityRole="button" onPress={()=>{haptic.select();setOpen(v=>!v)}} style={{paddingVertical:13,borderTopWidth:1,borderColor:c.line,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:6}}>
   <T style={{fontSize:13,fontWeight:'600',color:c.accent}}>{open?'Hide meaning':'Show meaning'}</T><Ic n={open?'chevron-up':'chevron-down'} s={14} c={c.accent}/></Pressable>}
 </View>
}
// Al-Fātiḥah recited by Shaykh Maḥmūd Khalīl al-Ḥuṣarī, verse by verse (quran.com recitation 6, served from quranicaudio).
const HUSARY=v=>`https://mirrors.quranicaudio.com/everyayah/Husary_64kbps/001${String(v).padStart(3,'0')}.mp3`;
// Dots for "Unit 2 of 3": done, current, still to come.
function RakDots({c,n,r,size=8}){
 return<View accessible accessibilityLabel={`Unit ${r} of ${n}`} style={{flexDirection:'row',gap:6,alignItems:'center'}}>{Array.from({length:n},(_,k)=><View key={k} style={{width:k+1===r?size*2.5:size,height:size,borderRadius:size/2,backgroundColor:k+1<=r?c.accent:c.line}}/>)}</View>
}
function SalahArticle({pn,finish,close}){
 const{P,s,now,up}=useContext(Ctx),ins=useSafeAreaInsets(),{height:winH,width:winW}=useWindowDimensions();
 const first=RK[pn]?pn:(()=>{const st=pst(s.loc,new Date(now));return(st.cur||st.next).n})();
 const[watch,setWatch]=useState(false),[name,setName]=useState(first),[cur,setCur]=useState(null),[allFatiha,setAllFatiha]=useState(false);
 const c=P.isDark?WUDHU_COLORS.dark:WUDHU_COLORS.light,g=G.salah,st=g.steps,S=SALAH_ARTICLE,meta=S.prayers[name],n=RK[name];
 const sv=useRef(null),tops=useRef({}),seen=useRef(0),sy=useSharedValue(0),total=useSharedValue(1);
 const barH=ins.top+56,pad=24,colW=Math.min(winW,600),fw=colW-pad*2,heroH=Math.round(Math.min(fw*1.1,winH*.56));
 // Sections are keyed "r1".."r4" and "final"; the top bar follows whichever you are reading.
 const onScroll=e=>{const{contentOffset:{y},contentSize:{height},layoutMeasurement:{height:vh}}=e.nativeEvent;sy.value=y;total.value=Math.max(1,height-vh);
  let at=null;Object.entries(tops.current).sort((a,b)=>a[1]-b[1]).forEach(([k,t])=>{if(t<y+vh*.4)at=k});setCur(o=>o===at?o:at);
  const f=Math.min(g.steps.length-1,Math.floor(y/Math.max(1,height-vh)*g.steps.length));
  if(f>seen.current){seen.current=f;up(o=>({prog:{...o.prog,salah:Math.max(o.prog.salah||0,f)}}))}};
 const mark=k=>e=>{tops.current[k]=e.nativeEvent.layout.y};
 const barStyle=useAnimatedStyle(()=>({opacity:interpolate(sy.value,[heroH-80,heroH],[0,1],Extrapolation.CLAMP)}));
 const progStyle=useAnimatedStyle(()=>({width:`${Math.min(100,Math.max(0,sy.value/total.value*100))}%`}));
 const heroStyle=useAnimatedStyle(()=>({transform:[{translateY:interpolate(sy.value,[0,heroH],[0,heroH*.18],Extrapolation.CLAMP)},{scale:interpolate(sy.value,[-200,0,heroH],[1.25,1.08,1.08],Extrapolation.CLAMP)}]}));
 const speak=t=>{haptic.tap();Speech.speak(t,{language:'ar-SA',rate:.7})};
 const switchTo=p=>{if(p===name)return;haptic.select();setName(p);setAllFatiha(false);setWatch(false);tops.current={};setCur(null);sv.current&&sv.current.scrollTo({y:0,animated:false})};
 const Say=p=><SalahSay c={c} speak={speak} {...p}/>;
 // Recitation: tap a verse to hear it, or play the whole surah; the verse being recited is highlighted.
 const player=useAudioPlayer(null),pstat=useAudioPlayerStatus(player),[verse,setVerse]=useState(null),chain=useRef(false);
 const playVerse=(i,all)=>{haptic.tap();Speech.stop();setAudioModeAsync({playsInSilentMode:true}).catch(()=>{});chain.current=all;setVerse(i);if(all||i>2)setAllFatiha(true);player.replace({uri:HUSARY(i+1)});player.play()};
 const stopVerse=()=>{chain.current=false;player.pause();setVerse(null)};
 useEffect(()=>{if(!pstat.didJustFinish||verse==null)return;if(chain.current&&verse<FATIHA.length-1)playVerse(verse+1,true);else setVerse(null)},[pstat.didJustFinish]);
 const Kicker=({children,style})=><T style={[{fontSize:11,fontWeight:'600',letterSpacing:2,color:c.accent},style]}>{children}</T>;
 const Body=({children,style})=><T style={[{fontSize:17,lineHeight:27,color:c.mut,marginTop:8},style]}>{children}</T>;
 const Photo=({src,label,w,h,side})=>{const o=10,left=side==='left';
  return<View style={{width:w,height:h,alignSelf:left?'flex-end':'flex-start',marginLeft:left?0:pad,marginRight:left?pad+o:0,marginBottom:o+28}}>
   <View style={{position:'absolute',top:o,bottom:-o,left:left?-o:o,right:left?o:-o,borderRadius:22,backgroundColor:c.block}}/>
   <View style={{flex:1,borderRadius:22,overflow:'hidden',backgroundColor:c.tint}}><Image source={src} accessibilityLabel={label} resizeMode="cover" style={{position:'absolute',top:0,left:0,width:'100%',height:'100%'}}/></View></View>};
 const pw=Math.round(fw*.8),ph=Math.round(pw*1.05);
 const Step=({i,img,title,side,children})=><View style={{marginTop:64}}>
  <Photo src={SALAH_IMAGES[img]} label={title} w={pw} h={ph} side={side}/>
  <View style={{paddingHorizontal:pad}}>
   <View style={{flexDirection:'row',alignItems:'baseline',gap:12}}><T serif style={{fontSize:20,color:c.accent}}>{String(i).padStart(2,'0')}</T><T serif style={{flex:1,fontSize:28,lineHeight:34,color:c.ink}}>{title}</T></View>
   {children}
  </View>
 </View>;
 // Section opener: "UNIT 2 OF 3", progress dots, a title, one line.
 const Opener=({k,r,title,sub})=><View onLayout={mark(k)} style={{marginTop:96,paddingHorizontal:pad,alignItems:'center'}}>
  <View style={{width:40,height:1,backgroundColor:c.accent,marginBottom:22}}/>
  <Kicker>{r?`UNIT ${r} OF ${n}`:'FINAL SITTING'}</Kicker>
  {r&&<View style={{marginTop:12}}><RakDots c={c} n={n} r={r}/></View>}
  <T serif style={{fontSize:34,lineHeight:40,color:c.ink,marginTop:16,textAlign:'center'}}>{title}</T>
  {sub&&<T style={{fontSize:16,lineHeight:25,color:c.mut,marginTop:8,textAlign:'center',maxWidth:340}}>{sub}</T>}
 </View>;
 // What comes next, so nobody wonders whether to sit or stand.
 const Next=({icon='arrow-down',children})=><View style={{marginHorizontal:pad,marginTop:40,paddingVertical:16,paddingHorizontal:18,borderRadius:18,backgroundColor:c.button,flexDirection:'row',alignItems:'center',gap:12}}>
  <View style={{width:30,height:30,borderRadius:15,backgroundColor:c.buttonText,alignItems:'center',justifyContent:'center'}}><Ic n={icon} s={16} c={c.button}/></View>
  <T style={{flex:1,fontSize:15,lineHeight:22,fontWeight:'600',color:c.buttonText}}>{children}</T>
 </View>;
 // The repeat unit, as a vertical timeline: thumbnail, move, the words to say.
 const moves=r=>[
  [2,'Stand',r<3?'Recite Al-Fātiḥah, then a short surah':'Recite Al-Fātiḥah only',r<3&&meta.aloud?'Aloud':r>=3&&meta.aloud?'Quietly':null],
  [4,'Bow once',st[4].tr,null,'3×'],
  [5,'Rise','Samiʿa-llāhu liman ḥamidah · Rabbanā wa laka-l-ḥamd'],
  [6,'First prostration',st[6].tr,null,'3×'],
  [7,'Sit between the two',st[7].tr],
  [8,'Second prostration',st[8].tr,null,'3×']];
 const Timeline=({r})=>{const list=moves(r),tw=56,th=68;
  return<View style={{marginTop:32,paddingHorizontal:pad}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:20,alignSelf:'center',paddingVertical:8,paddingHorizontal:14,borderRadius:99,backgroundColor:c.tint}}>
    <Ic n="arrow-up" s={14} c={c.accent}/><T style={{fontSize:13,fontWeight:'600',color:c.ink}}>Stand up saying <T style={{fontStyle:'italic',color:c.accent}}>Allāhu akbar</T></T>
   </View>
   {list.map(([img,move,say,tag,times],k)=><View key={k} style={{flexDirection:'row',gap:16}}>
    <View style={{alignItems:'center'}}>
     <View style={{width:tw,height:th,borderRadius:14,overflow:'hidden',backgroundColor:c.tint}}><Image source={SALAH_IMAGES[img]} accessibilityLabel={move} resizeMode="cover" style={{position:'absolute',top:0,left:0,width:'100%',height:'100%'}}/></View>
     {k<list.length-1&&<View style={{width:2,flex:1,minHeight:18,backgroundColor:c.line,marginVertical:4}}/>}
    </View>
    <View style={{flex:1,paddingTop:6,paddingBottom:k<list.length-1?22:0}}>
     <View style={{flexDirection:'row',alignItems:'center',gap:8}}><T style={{fontSize:16,fontWeight:'600',color:c.ink}}>{move}</T>{tag&&<View style={{paddingHorizontal:8,paddingVertical:2,borderRadius:99,borderWidth:1,borderColor:c.line}}><T style={{fontSize:11,fontWeight:'600',color:c.mut}}>{tag}</T></View>}</View>
     <T style={{fontSize:15,lineHeight:23,fontStyle:img===2?'normal':'italic',color:img===2?c.mut:c.accent,marginTop:3}}>{img===2||img===5?say:`Say ${say}`}{times&&<T style={{fontStyle:'normal',fontWeight:'600',color:c.mut}}>{`  ×${times.replace('×','')}`}</T>}</T>
    </View>
   </View>)}
  </View>};
 const fat=allFatiha?FATIHA:FATIHA.slice(0,3);
 const V=SALAH_VIDEO,vStart=V.start[name]||0,mmss=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
 const later=Array.from({length:n-1},(_,k)=>k+2);
 const afterRak=r=>r===n?'Stay sitting for the final sitting below.':r===2&&n>2?'Stay sitting for a short tashahhud, then stand for unit 3.':`Stand up for unit ${r+1}.`;
 const words=['Two','Three','Four'][n-2];
 return<Modal visible animationType="slide" onRequestClose={close}><View style={{flex:1,backgroundColor:c.bg}}>
  <StatusBar barStyle={P.isDark?'light-content':'dark-content'}/>
  <ScrollView ref={sv} onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:ins.bottom+48}}>
   <View style={{width:'100%',maxWidth:600,alignSelf:'center'}}>
    {/* Hero */}
    <View style={{marginTop:barH+4,marginLeft:pad,width:fw-10,height:heroH,marginBottom:10}}>
     <View style={{position:'absolute',top:10,bottom:-10,left:10,right:-10,borderRadius:22,backgroundColor:c.block}}/>
     <View style={{flex:1,borderRadius:22,overflow:'hidden',backgroundColor:c.tint}}><A.Image source={SALAH_IMAGES[1]} accessibilityLabel="Standing in prayer" resizeMode="cover" style={[{position:'absolute',top:0,left:0,width:'100%',height:'100%'},heroStyle]}/></View>
    </View>
    <View style={{paddingHorizontal:pad,paddingTop:32,alignItems:'center'}}>
     <Kicker>THE PRAYER</Kicker>
     <T serif style={{fontSize:50,lineHeight:56,color:c.ink,marginTop:8,letterSpacing:-.5}}>{name}</T>
     <T serif style={{fontSize:19,lineHeight:28,fontStyle:'italic',color:c.mut,marginTop:10,textAlign:'center'}}>{meta.when}. {words} units.</T>
    </View>
    {/* Prayer switcher: names with one dot per unit, a hairline underline for the chosen prayer */}
    <View accessibilityRole="tablist" style={{flexDirection:'row',marginHorizontal:pad,marginTop:36,borderBottomWidth:1,borderColor:c.line}}>
     {ORDER.map(p=>{const on=p===name;return<Pressable key={p} accessibilityRole="tab" accessibilityState={{selected:on}} accessibilityLabel={`${p}, ${RK[p]} units`} onPress={()=>switchTo(p)} style={{flex:1,alignItems:'center',paddingTop:6,paddingBottom:14,gap:9}}>
      <T style={{fontSize:14,fontWeight:on?'600':'400',color:on?c.ink:c.mut}}>{p}</T>
      <View style={{flexDirection:'row',gap:4}}>{Array.from({length:RK[p]},(_,k)=><View key={k} style={{width:5,height:5,borderRadius:3,backgroundColor:on?c.accent:c.line}}/>)}</View>
      <View style={{position:'absolute',bottom:-1,height:2,width:on?28:0,borderRadius:1,backgroundColor:c.accent}}/>
     </Pressable>})}
    </View>
    {/* Prefer to watch: the full walkthrough, cued to the chosen prayer */}
    <View style={{marginTop:48}}>
     <View style={{marginHorizontal:pad,flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between',marginBottom:16}}>
      <View><Kicker>PREFER TO WATCH?</Kicker><T serif style={{fontSize:24,lineHeight:30,color:c.ink,marginTop:8}}>Pray along on video</T></View>
     </View>
     <View style={{marginLeft:pad,width:fw-10,aspectRatio:16/9,marginBottom:10}}>
      <View style={{position:'absolute',top:10,bottom:-10,left:10,right:-10,borderRadius:20,backgroundColor:c.block}}/>
      <View style={{flex:1,borderRadius:20,overflow:'hidden',backgroundColor:'#000'}}>
       {watch&&Platform.OS==='web'?React.createElement('iframe',{key:name,src:`${ytEmbed(V.id)}&start=${vStart}&autoplay=1`,title:`${V.title}: ${name}`,allow:'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen',allowFullScreen:true,style:{border:0,width:'100%',height:'100%',display:'block'}})
       :<Pressable accessibilityRole="button" accessibilityLabel={`Play the ${name} walkthrough video`} onPress={()=>{haptic.tap();Speech.stop();if(Platform.OS==='web')setWatch(true);else Linking.openURL(`${ytWatch(V.id)}&t=${vStart}s`).catch(()=>{})}} style={{flex:1}}>
        <Image source={{uri:ytThumb(V.id)}} accessible={false} resizeMode="cover" style={{position:'absolute',top:0,left:0,width:'100%',height:'100%'}}/>
        <View style={{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(20,14,10,.28)',alignItems:'center',justifyContent:'center'}}>
         <View style={{width:64,height:64,borderRadius:32,backgroundColor:'rgba(255,255,255,.92)',alignItems:'center',justifyContent:'center'}}><Ic n="play" s={26} c="#2A211C"/></View>
        </View>
       </Pressable>}
      </View>
     </View>
     <View style={{marginHorizontal:pad,marginTop:16,flexDirection:'row',alignItems:'center',gap:10}}>
      <View style={{flex:1}}><T style={{fontSize:14,fontWeight:'600',color:c.ink}}>{V.title}</T><T style={{fontSize:13,color:c.mut,marginTop:2}}>{V.by} · starts at {name}, {mmss(vStart)}</T></View>
      <Ic n="logo-youtube" s={18} c={c.mut}/>
     </View>
    </View>
    {/* Map of the prayer */}
    <View style={{marginHorizontal:pad,marginTop:56}}>
     <Kicker>YOUR MAP</Kicker>
     <T serif style={{fontSize:24,lineHeight:30,color:c.ink,marginTop:8}}>How {name} flows</T>
     <T style={{fontSize:15,lineHeight:24,color:c.mut,marginTop:10,marginBottom:8}}>The prayer is made of units, called rakʿahs. Every unit is the same cycle: stand and recite, bow once, rise, then two prostrations with a short sit between them.</T>
     <View style={{marginTop:18}}>
      {Array.from({length:n},(_,k)=>{const r=k+1;return<View key={r}>
       <View style={{flexDirection:'row',alignItems:'center',gap:16,paddingVertical:14}}>
        <View style={{width:34,height:34,borderRadius:17,backgroundColor:r<3?c.accent:c.block,alignItems:'center',justifyContent:'center'}}><T serif style={{fontSize:16,color:r<3?c.bg:c.ink}}>{r}</T></View>
        <View style={{flex:1}}><T style={{fontSize:15,fontWeight:'600',color:c.ink}}>Unit {r}</T><T style={{fontSize:13,color:c.mut}}>{r<3?'Al-Fātiḥah and a short surah':'Al-Fātiḥah only'}{meta.aloud?(r<3?' · aloud':' · quietly'):''}</T></View>
       </View>
       {(r===2&&n>2)&&<View style={{flexDirection:'row',alignItems:'center',gap:14,paddingVertical:6}}><View style={{width:34,alignItems:'center'}}><Ic n="pause" s={14} c={c.accent}/></View><T style={{fontSize:13,fontWeight:'600',color:c.accent}}>Short sitting, then stand</T></View>}
      </View>})}
      <View style={{flexDirection:'row',alignItems:'center',gap:14,paddingVertical:6}}><View style={{width:34,alignItems:'center'}}><Ic n="flag" s={14} c={c.accent}/></View><T style={{fontSize:13,fontWeight:'600',color:c.accent}}>Final sitting and salām</T></View>
     </View>
    </View>
    {/* Unit 1 in full */}
    <Opener k="r1" r={1} title="Begin" sub="Face the qibla. Stand still for a moment and intend this prayer in your heart."/>
    <Step i={1} img={0} title="Raise your hands" side="right"><Body>Lift your hands to your ears or shoulders to start the prayer.</Body><Say {...st[0]}/></Step>
    <Step i={2} img={2} title="Stand and recite" side="left">
     <Body>{S.opening}</Body>
     <View style={{marginTop:24,borderRadius:24,borderWidth:1,borderColor:c.line,overflow:'hidden'}}>
      {/* Header: title, reciter, play the whole surah */}
      <View style={{flexDirection:'row',alignItems:'center',gap:14,paddingHorizontal:20,paddingVertical:20,backgroundColor:c.tint}}>
       <View style={{flex:1}}>
        <T style={{fontSize:10,fontWeight:'700',letterSpacing:1.8,color:c.accent}}>THE OPENING</T>
        <T serif style={{fontSize:26,lineHeight:32,color:c.ink,marginTop:4}}>Al-Fātiḥah</T>
        <T style={{fontSize:12,lineHeight:17,color:c.mut,marginTop:4}}>Recited by Shaykh Maḥmūd Khalīl al-Ḥuṣarī</T>
       </View>
       <Pressable accessibilityRole="button" accessibilityLabel={verse!=null&&chain.current?'Stop recitation':'Play Al-Fātiḥah'} onPress={()=>verse!=null&&chain.current?stopVerse():playVerse(0,true)} style={{width:56,height:56,borderRadius:28,backgroundColor:c.accent,alignItems:'center',justifyContent:'center'}}>
        <Ic n={verse!=null&&chain.current?'pause':'play'} s={22} c={c.bg}/>
       </Pressable>
      </View>
      {/* Verses */}
      {fat.map((v,k)=>{const on=verse===k;return<Pressable key={k} accessibilityRole="button" accessibilityLabel={on?`Stop verse ${k+1}`:`Hear verse ${k+1}`} onPress={()=>on?stopVerse():playVerse(k,false)} style={{flexDirection:'row',gap:14,paddingHorizontal:20,paddingVertical:20,borderTopWidth:1,borderColor:c.line,backgroundColor:on?c.tint:'transparent'}}>
       <View style={{width:30,height:30,borderRadius:15,borderWidth:1,borderColor:on?c.accent:c.line,backgroundColor:on?c.accent:'transparent',alignItems:'center',justifyContent:'center',marginTop:2}}>
        {on?<Ic n="volume-medium" s={14} c={c.bg}/>:<T serif style={{fontSize:13,color:c.accent}}>{k+1}</T>}
       </View>
       <View style={{flex:1}}>
        <T style={{fontSize:18,lineHeight:28,fontWeight:'500',color:c.ink}}>{v.tr}</T>
        <T style={{fontFamily:ARABIC_FONT,fontSize:22,lineHeight:40,color:c.accent,textAlign:'right',writingDirection:'rtl',marginTop:8}}>{v.ar}</T>
        <T style={{fontSize:14,lineHeight:21,color:c.mut,marginTop:6}}>{v.en}</T>
       </View>
      </Pressable>})}
      <Pressable accessibilityRole="button" onPress={()=>{haptic.select();setAllFatiha(v=>!v)}} style={{paddingVertical:16,alignItems:'center',borderTopWidth:1,borderColor:c.line,flexDirection:'row',justifyContent:'center',gap:6}}>
       <T style={{fontSize:13,fontWeight:'600',color:c.accent}}>{allFatiha?'Show fewer verses':`Show all ${FATIHA.length} verses`}</T><Ic n={allFatiha?'chevron-up':'chevron-down'} s={14} c={c.accent}/>
      </Pressable>
     </View>
     <Body style={{marginTop:16}}>Then say <T style={{fontStyle:'italic',color:c.accent}}>Āmīn</T>, and {S.surah.charAt(0).toLowerCase()+S.surah.slice(1)}</Body>
    </Step>
    <Step i={3} img={4} title="Bow" side="right"><Body>Say Allāhu akbar and bow once, hands on your knees, back level.</Body><Say {...st[4]} en="Glory be to my Lord, the Magnificent." x="3×"/></Step>
    <Step i={4} img={5} title="Rise" side="left"><Body>Stand back up. Say the first phrase as you rise, and the second once you are upright.</Body>
     <Say ar="سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ" tr="Samiʿa-llāhu liman ḥamidah" en="Allah hears the one who praises Him."/>
     <Say ar="رَبَّنَا وَلَكَ الْحَمْدُ" tr="Rabbanā wa laka-l-ḥamd" en="Our Lord, all praise is Yours." style={{marginTop:10}}/></Step>
    <Step i={5} img={6} title="First prostration" side="right"><Body>Say Allāhu akbar and go down: forehead, nose, palms, knees and toes on the ground.</Body><Say {...st[6]} en="Glory be to my Lord, the Most High." x="3×"/></Step>
    <Step i={6} img={7} title="Sit between the two" side="left"><Body>Say Allāhu akbar and sit up for a moment.</Body><Say {...st[7]}/></Step>
    <Step i={7} img={8} title="Second prostration" side="right"><Body>Say Allāhu akbar and go down again, just like the first. Every unit has two prostrations.</Body><Say {...st[8]} en="Glory be to my Lord, the Most High." x="3×"/></Step>
    <Next icon="arrow-up">{`That is unit 1. Say Allāhu akbar and stand up for unit 2.`}</Next>
    {/* Later units as follow-along timelines */}
    {later.map(r=><React.Fragment key={r}>
     <Opener k={`r${r}`} r={r} title={r<3?'Same as unit 1':'Fātiḥah only'} sub={r<3?'The same moves and words, without raising your hands or the opening praise. Follow along below.':'The same moves, but after Al-Fātiḥah go straight to bowing. No surah.'}/>
     <Timeline r={r}/>
     {r===2&&n>2&&<View style={{marginHorizontal:pad,marginTop:40}}>
      <View style={{padding:20,borderRadius:22,borderWidth:1,borderColor:c.line}}>
       <View style={{flexDirection:'row',alignItems:'center',gap:8}}><Ic n="pause" s={14} c={c.accent}/><Kicker>SHORT SITTING</Kicker></View>
       <T serif style={{fontSize:24,lineHeight:30,color:c.ink,marginTop:10}}>Sit and say the tashahhud</T>
       <T style={{fontSize:15,lineHeight:23,color:c.mut,marginTop:6}}>Just the tashahhud here. Then say Allāhu akbar and stand up for unit 3.</T>
       <Say {...st[10]}/>
      </View>
     </View>}
     <Next icon={r===n?'arrow-down':r===2&&n>2?'pause':'arrow-up'}>{afterRak(r)}</Next>
    </React.Fragment>)}
    {/* Final sitting */}
    <Opener k="final" title="Close the prayer" sub={`After the second prostration of unit ${n}, stay sitting.`}/>
    <Step i={8} img={10} title="Tashahhud" side="right"><Body>Rest your hands on your thighs and say:</Body><Say {...st[10]}/></Step>
    <Step i={9} img={11} title="Blessings on the Prophet" side="left"><Body>Then send blessings on the Prophet {rich('ﷺ')}.</Body><Say {...SALAWAT}/></Step>
    <Step i={10} img={12} title="Your own dua" side="right"><Body>{S.dua}</Body></Step>
    <Step i={11} img={13} title="Salām" side="left"><Body>Turn your head to the right and say it once. Then turn to the left and say it once more. The prayer is complete.</Body><Say {...st[13]}/></Step>
    <T style={{fontSize:13,lineHeight:20,color:c.mut,marginTop:48,marginHorizontal:pad+12,textAlign:'center'}}>{S.teacher}</T>
    <View style={{paddingHorizontal:pad,marginTop:56,alignItems:'center'}}>
     <View style={{width:40,height:1,backgroundColor:c.accent,marginBottom:22}}/>
     <T serif style={{fontSize:32,lineHeight:38,color:c.ink,textAlign:'center'}}>That is {name}.</T>
     <T serif style={{fontSize:17,lineHeight:26,fontStyle:'italic',color:c.mut,marginTop:6,textAlign:'center'}}>May Allah accept it from you.</T>
     <Pressable accessibilityRole="button" onPress={()=>{haptic.ok();finish()}} style={{alignSelf:'stretch',marginTop:28,height:56,borderRadius:99,backgroundColor:c.button,alignItems:'center',justifyContent:'center'}}><T style={{fontSize:16,fontWeight:'600',color:c.buttonText}}>Done</T></Pressable>
    </View>
   </View>
  </ScrollView>
  {/* Top bar: prayer name, and where you are in it */}
  <View pointerEvents="box-none" style={{position:'absolute',top:0,left:0,right:0,height:barH,paddingTop:ins.top,justifyContent:'center'}}>
   <A.View pointerEvents="none" style={[StyleSheet.absoluteFillObject,{backgroundColor:c.bg,borderBottomWidth:1,borderColor:c.line},barStyle]}/>
   <View pointerEvents="box-none" style={{flexDirection:'row',alignItems:'center',paddingHorizontal:16,width:'100%',maxWidth:600,alignSelf:'center'}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close prayer guide" onPress={close} style={{width:38,height:38,borderRadius:19,backgroundColor:P.isDark?'rgba(255,255,255,.08)':'rgba(255,255,255,.85)',borderWidth:1,borderColor:c.line,alignItems:'center',justifyContent:'center',...GLASS}}><Ic n="close" s={18} c={c.ink}/></Pressable>
    <A.View pointerEvents="none" style={[{flex:1,alignItems:'center',marginRight:38,gap:5},barStyle]}>
     <T style={{fontSize:11,fontWeight:'600',letterSpacing:2,color:c.ink}}>{name.toUpperCase()}{cur&&cur[0]==='r'?`  ·  UNIT ${cur.slice(1)} OF ${n}`:cur==='final'?'  ·  FINAL SITTING':''}</T>
     {cur&&cur[0]==='r'&&<RakDots c={c} n={n} r={+cur.slice(1)} size={5}/>}
    </A.View>
   </View>
   <A.View pointerEvents="none" style={[{position:'absolute',left:0,bottom:0,height:2,backgroundColor:c.accent},progStyle]}/>
  </View>
 </View></Modal>
}

/* ---------- Guide (full-screen lesson) ---------- */
function GuideView({guide,gs,jump,close}){
 const{P}=useContext(Ctx),i=useSafeAreaInsets();
 const[verseIndex,setVerseIndex]=useState(0),[stepsOpen,setStepsOpen]=useState(false);
 useEffect(()=>{setVerseIndex(0);setStepsOpen(false)},[guide&&guide.id,guide&&guide.i]);
 if(!guide)return null;
 const g=G[guide.id],last=guide.i===g.steps.length-1;
 if(guide.id==='wudhu')return<WudhuArticle start={guide.i} finish={()=>gs(Infinity)} close={close}/>;
 if(guide.id==='salah')return<SalahArticle pn={guide.pn} finish={()=>gs(Infinity)} close={close}/>;
 if(guide.id==='salah'){
  const st=g.steps[guide.i],verse=guide.i===2?FATIHA[verseIndex]:null;
  const recitation=verse||st;
  const preview=guide.i===5?{ar:st.ar.split('\n')[0],tr:st.tr.split('. ')[0],en:st.en.split('. ')[0]}:st;
  const dark=!!P.isDark;
  const colors=dark
   ?{bg:'#1A1613',card:'#252019',ink:'#F2ECE6',mut:'#A39890',line:'#3A322C',accent:'#8CA99F',button:'#F2ECE6',buttonText:'#1A1613'}
   :{bg:'#F3F0E7',card:'#FFFFFF',ink:'#171716',mut:'#827D76',line:'#E7E2D8',accent:'#3B514A',button:'#171716',buttonText:'#FFFFFF'};
  const speak=text=>Speech.speak(text,{language:'ar-SA',rate:.7});
  const changeVerse=delta=>setVerseIndex(n=>Math.max(0,Math.min(FATIHA.length-1,n+delta)));
  const salahImageStyle={width:'100%',maxWidth:440,aspectRatio:1,alignSelf:'center',borderRadius:26,overflow:'hidden',backgroundColor:colors.line,shadowColor:'#30231c',shadowOpacity:.12,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:3};
  return<Modal visible animationType="slide" onRequestClose={close}><View style={{flex:1,backgroundColor:colors.bg,paddingTop:i.top+12,paddingBottom:i.bottom+12,paddingHorizontal:18}}>
   <View style={{height:40,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close prayer guide" onPress={close} style={{width:38,height:38,borderRadius:19,backgroundColor:colors.card,alignItems:'center',justifyContent:'center'}}><Ic n="close" s={17} c={colors.ink}/></Pressable>
    <T style={{fontSize:14,fontWeight:'600',color:colors.ink}}>{guide.i+1}/{g.steps.length}</T>
    <Pressable accessibilityRole="button" accessibilityLabel="Choose a prayer step" onPress={()=>setStepsOpen(v=>!v)} style={{width:38,height:38,borderRadius:19,backgroundColor:colors.card,alignItems:'center',justifyContent:'center'}}><Ic n="list-outline" s={18} c={colors.ink}/></Pressable>
   </View>
   <View style={{flexDirection:'row',gap:5,marginTop:12}}>{g.steps.map((_,index)=><View key={index} style={{flex:1,height:4,borderRadius:3,backgroundColor:index<=guide.i?colors.accent:colors.line}}/>)}</View>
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
     <T style={{fontSize:14,fontWeight:'600',color:colors.buttonText}}>{last?'Finish prayer':'Next'}</T><Ic n={last?'checkmark':'arrow-forward'} s={16} c={colors.buttonText}/>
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
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Round n="close" onPress={close}/><T style={{fontWeight:'500'}}>{guide.i+1} / {g.steps.length}</T><View style={{width:44}}/></View>
  <Segs n={g.steps.length} f={guide.i+1}/>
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
  <View style={{flexDirection:'row',gap:12}}><Round n="arrow-back" s={56} dim={!guide.i} onPress={()=>gs(-1)}/><Btn dark label={last?'Finish':'Next'} onPress={()=>gs(1)} style={{flex:1,justifyContent:'center'}}/></View></View></Modal>}

/* ---------- Sheets: name / order ---------- */
function Sheets({sheet,close}){
 const{P,s,up}=useContext(Ctx),[a,setA]=useState(''),[b,setB]=useState('');
 useEffect(()=>{setA(sheet==='name'?s.name:'');setB('')},[sheet]);
 return<Sheet open={!!sheet} onClose={close}>
  {sheet==='name'&&<><T serif style={{fontSize:24}}>What should we call you?</T><Field P={P} value={a} onChangeText={setA} placeholder="Your name" autoFocus/><Btn label="Save" onPress={()=>{up({name:a.trim()});close()}}/></>}
  {sheet==='order'&&<><T serif style={{fontSize:24}}>Your welcome pack</T><M>Free, with £4.95 postage. Where should we send it?</M><Field P={P} value={a} onChangeText={setA} placeholder="Full name"/><Field P={P} multiline value={b} onChangeText={setB} placeholder="Delivery address"/>
   <Btn label="Continue" onPress={()=>{/* HOOK: post to your backend / payment provider */ if(!a.trim()||!b.trim())return;up({order:{n:a,addr:b,t:Date.now()}});close()}}/></>}</Sheet>}
