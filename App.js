import React,{createContext,useCallback,useContext,useEffect,useState} from 'react';
import {View,Text,ScrollView,Pressable,Modal,TextInput,Platform,Vibration,useColorScheme,Switch,StatusBar,Image,StyleSheet} from 'react-native';
import {SafeAreaProvider,useSafeAreaInsets} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import * as Notifications from 'expo-notifications';
import Svg,{Circle,G as SG,Path,Text as SText} from 'react-native-svg';
import {Ionicons,MaterialCommunityIcons,Feather} from '@expo/vector-icons';
import {times,pst,qibla,distKm,ORDER,RK,G,MODS,QUOTES} from './lib/core';

Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowAlert:true,shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false})});

const LIGHT={bg:'#F7F5F1',card:'#fff',ink:'#26211E',mut:'#8C817A',line:'#F0EDE8',clay:'#6F2E22',soft:'#EFE9E6',dk:'#26211E',dkt:'#fff'};
const DARK={bg:'#1A1613',card:'#252019',ink:'#F2ECE6',mut:'#A39890',line:'#3A322C',clay:'#B5533F',soft:'#33291F',dk:'#F2ECE6',dkt:'#1A1613'};
const SERIF=Platform.select({ios:'Georgia',android:'serif',web:'Georgia',default:'serif'});
const DEF={name:'',first:Date.now(),done:[],prog:{},rsvp:{},prayed:{},rem:false,loc:{lat:51.5074,lng:-0.1278,name:'London'},order:null,asked:[]};
const GI={spark:'sparkles-outline',drop:'water-outline',moon:'moon-outline',book:'book-outline'};
const Ctx=createContext();
const fmt=d=>d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const dur=ms=>{const m=Math.max(0,Math.round(ms/6e4));return m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m`};
const dkey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;

/* ---------- small UI kit ---------- */
const T=({style,serif,...p})=>{const{P}=useContext(Ctx);return<Text {...p} style={[{color:P.ink,fontSize:14},serif&&{fontFamily:SERIF},style]}/>};
const M=({style,...p})=>{const{P}=useContext(Ctx);return<T {...p} style={[{color:P.mut,fontSize:12},style]}/>};
const Ic=({n,s=22,c})=>{const{P}=useContext(Ctx);return<Ionicons name={n} size={s} color={c||P.ink}/>};
const Card=({style,...p})=>{const{P}=useContext(Ctx);return<View {...p} style={[{backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:24,padding:16,marginTop:12},style]}/>};
const Btn=({label,onPress,dark,style})=>{const{P}=useContext(Ctx);return<Pressable accessibilityRole="button" onPress={onPress} style={[{backgroundColor:dark?P.dk:P.clay,borderRadius:99,padding:12,alignItems:'center'},style]}><T style={{color:dark?P.dkt:'#fff',fontWeight:'500'}}>{label}</T></Pressable>};
const Round=({n,onPress,dim,s=40})=>{const{P}=useContext(Ctx);return<Pressable onPress={onPress} style={{width:s,height:s,borderRadius:s/2,borderWidth:1,borderColor:P.line,backgroundColor:P.card,alignItems:'center',justifyContent:'center',opacity:dim?.4:1}}><Ic n={n} s={18}/></Pressable>};
const Chip=({label,on,onPress})=>{const{P}=useContext(Ctx);return<Pressable onPress={onPress} style={{paddingVertical:8,paddingHorizontal:16,borderRadius:99,borderWidth:1,borderColor:on?P.clay:P.line,backgroundColor:on?P.clay:P.card,marginRight:8}}><T style={{color:on?'#fff':P.ink}}>{label}</T></Pressable>};
const Segs=({n,f})=>{const{P}=useContext(Ctx);return<View style={{flexDirection:'row',gap:6,marginTop:12}}>{Array.from({length:n},(_,i)=><View key={i} style={{flex:1,height:2,borderRadius:3,backgroundColor:i<f?P.clay:P.line}}/>)}</View>};
const H1=({children,style})=><T serif style={[{fontSize:30,lineHeight:34},style]}>{children}</T>;
const Label=({children,style})=><M style={[{letterSpacing:2,textTransform:'uppercase',fontSize:9},style]}>{children}</M>;
const Sheet=({open,onClose,children})=>{const{P}=useContext(Ctx);const i=useSafeAreaInsets();return<Modal visible={open} transparent animationType="slide" onRequestClose={onClose}><Pressable onPress={onClose} style={{flex:1,backgroundColor:'rgba(0,0,0,.4)',justifyContent:'flex-end'}}><Pressable style={{backgroundColor:P.bg,borderTopLeftRadius:28,borderTopRightRadius:28,padding:22,paddingBottom:22+i.bottom,gap:14}}>{children}</Pressable></Pressable></Modal>};
const Field=({P,...p})=><TextInput placeholderTextColor={P.mut} {...p} style={[{backgroundColor:P.card,borderColor:P.line,borderWidth:1,borderRadius:16,padding:14,color:P.ink,fontSize:16},p.multiline&&{minHeight:90,textAlignVertical:'top'}]}/>;

/* ---------- app ---------- */
export default function Root(){return<SafeAreaProvider><App/></SafeAreaProvider>}
function App(){
 const dark=useColorScheme()==='dark',P=dark?DARK:LIGHT,ins=useSafeAreaInsets();
 const navMuted=P===LIGHT?'#B6AFA7':P.mut;
 const[s,set]=useState(null),[tab,setTab]=useState('home'),[now,setNow]=useState(Date.now()),[guide,setGuide]=useState(null),[sheet,setSheet]=useState(null);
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
 const c={P,s,up,now,locate,setTab,openGuide:(id,pn)=>setGuide({id,pn,i:0}),setSheet};
 const gs=d=>{const g=G[guide.id],n=guide.i+d;if(n<0)return;if(n>=g.steps.length){up(o=>({done:o.done.includes(guide.id)?o.done:[...o.done,guide.id]}));setGuide(null);return}
  up(o=>({prog:{...o.prog,[guide.id]:Math.max(o.prog[guide.id]||0,n+1)}}));setGuide({...guide,i:n})};
 const V={home:Home,prayer:Prayer,learn:Learn,community:Community}[tab];
 const tabs=[['home','Home'],['prayer','Prayer'],['learn','Learn'],['community','Community']];
 return<Ctx.Provider value={c}><View style={{flex:1,backgroundColor:P.bg}}><StatusBar barStyle={dark?'light-content':'dark-content'}/>
  <ScrollView contentContainerStyle={{padding:14,paddingTop:ins.top+26,paddingBottom:100}} showsVerticalScrollIndicator={false}><V/></ScrollView>
  <View style={{position:'absolute',bottom:0,left:0,right:0,flexDirection:'row',backgroundColor:P.bg,borderTopWidth:1,borderColor:P.line,paddingTop:13,paddingBottom:18+ins.bottom}}>
   {tabs.map(t=>{const color=tab===t[0]?P.clay:navMuted;return <Pressable key={t[0]} accessibilityRole="tab" accessibilityState={{selected:tab===t[0]}} onPress={()=>setTab(t[0])} style={{flex:1,alignItems:'center',gap:3}}>{t[0]==='prayer'?<View style={{width:20,height:20}}><Feather name="moon" size={20} color={color}/><Feather name="plus" size={8} color={color} style={{position:'absolute',top:-2,right:-2}}/></View>:<Feather name={t[0]==='home'?'home':t[0]==='learn'?'book-open':'users'} size={20} color={color}/>}<T style={{fontSize:11,color,fontWeight:tab===t[0]?'500':'400'}}>{t[1]}</T>{tab===t[0]&&<View style={{width:4,height:4,borderRadius:2,backgroundColor:P.clay,marginTop:1}}/>}</Pressable>})}</View>
  <GuideView guide={guide} gs={gs} close={()=>setGuide(null)}/>
  <Sheets sheet={sheet} close={()=>setSheet(null)}/></View></Ctx.Provider>}

/* ---------- Home ---------- */
function Home(){
 const{P,s,now,setTab,openGuide,setSheet}=useContext(Ctx),{next}=pst(s.loc,new Date(now));
 const m=MODS.filter(x=>!s.done.includes(x))[0],g=G[m||'salah'],day=Math.floor((now-s.first)/864e5)+1,ps=s.prog[m]||0,q=QUOTES[(day-1)%QUOTES.length];
 const idx=(s.done.includes('shahada')?1:0)+(s.done.includes('wudhu')&&s.done.includes('salah')?1:0)+(s.done.includes('words')?1:0);
 const path=[['Shahada','sparkles-outline'],['Essentials','hand-wash-outline'],['Living','home-outline'],['Deeper','book-outline']];
 return<View style={{paddingTop:9,marginHorizontal:2}}>
  <View style={{flexDirection:'row',justifyContent:'space-between'}}><Pressable onPress={()=>setSheet('name')}><T style={{color:P.clay,fontWeight:'500',fontSize:11}}>Peace be with you{s.name?`, ${s.name}`:''}</T></Pressable><Label>Day {day}</Label></View>
  <H1 style={{fontSize:27,lineHeight:32,marginTop:5}}>Welcome home.</H1>
  <Pressable accessibilityRole="button" accessibilityLabel={`${next.n} at ${fmt(next.t)}, in ${dur(next.t-now)}`} onPress={()=>setTab('prayer')} style={{flexDirection:'row',alignItems:'center',gap:6,alignSelf:'flex-start',marginTop:19,paddingVertical:7,paddingHorizontal:11,borderRadius:99,borderWidth:1,borderColor:P.line,backgroundColor:P.card}}><Ic n="moon-outline" s={15} c={P.clay}/><T style={{fontWeight:'500',fontSize:11}}>{next.n} · {fmt(next.t)}</T><M style={{fontSize:11}}>{`in ${dur(next.t-now)}`}</M></Pressable>
  <Pressable onPress={()=>openGuide(m||'salah')}><Card style={{marginTop:16.5,paddingVertical:19,paddingHorizontal:18,shadowColor:'#000',shadowOpacity:.1,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:3}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:12}}><View style={{width:42,height:42,borderRadius:21,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n={GI[g.ic]} s={18} c={P.clay}/></View>
    <View style={{flex:1}}><T serif style={{fontSize:15}}>{m?g.title:'Review any step'}</T><M>Today · {g.min} min</M></View>
    <View style={{width:36,height:36,borderRadius:18,backgroundColor:P.clay,alignItems:'center',justifyContent:'center'}}><Ic n="arrow-forward-outline" s={16} c="#fff"/></View></View><Segs n={g.steps.length} f={ps}/></Card></Pressable>
  <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:32}}><Label>Your path</Label><M>Step {Math.min(idx+1,4)} of 4</M></View>
  <View style={{flexDirection:'row',marginTop:12,position:'relative'}}><View pointerEvents="none" style={{position:'absolute',top:20,left:'12.5%',right:'12.5%',height:1,backgroundColor:P.line}}/>{path.map((p,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`Open ${p[0]}`} onPress={()=>openGuide(['shahada','wudhu','salah','words'][i])} style={{flex:1,alignItems:'center'}}><View style={{width:40,height:40,borderRadius:20,borderWidth:i===idx?1.2:0,borderColor:i===idx&&P===LIGHT?'#AA7A6B':P.line,backgroundColor:P.bg,alignItems:'center',justifyContent:'center',marginBottom:5}}>{i<idx?<Ic n="checkmark" s={16} c={P.clay}/>:p[1]==='hand-wash-outline'?<MaterialCommunityIcons name={p[1]} size={18} color={i===idx?P.clay:'#B4ADA5'}/>:<Ic n={p[1]} s={16} c={i===idx?P.clay:'#B4ADA5'}/>}</View><M style={{fontSize:10,color:i===idx?P.ink:P.mut,textAlign:'center'}}>{p[0]}</M></Pressable>)}</View>
  <Card style={{paddingVertical:0,paddingHorizontal:16,marginTop:27}}>{[['chatbubble-outline','Ask anything','Privately',()=>setSheet('ask')],['book-outline','How prayer works','No rush',()=>openGuide('salah')]].map((r,i)=><Pressable key={i} onPress={r[3]} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderTopWidth:i?1:0,borderColor:P.line}}><Ic n={r[0]} s={18} c={P===LIGHT?'#9A6E5F':P.clay}/><T style={{flex:1,fontSize:14}}>{r[1]}</T><M>{r[2]}</M></Pressable>)}</Card>
  <Card style={{padding:0,overflow:'hidden',marginTop:24,shadowColor:'#30231c',shadowOpacity:.08,shadowRadius:16,shadowOffset:{width:0,height:7},elevation:2}}><Image source={require('./assets/welcome-pack.png')} accessibilityLabel="A welcome pack with a Qur’an, prayer mat, guides and burgundy bag" style={{width:'100%',height:222,backgroundColor:P.soft}} resizeMode="cover"/>
   <View style={{padding:16,paddingBottom:21}}><T serif style={{fontStyle:'italic',color:P.clay,fontSize:12}}>Our gift to you</T><T serif style={{fontSize:16,marginVertical:5}}>Your welcome pack</T><M style={{fontSize:12,lineHeight:18,marginBottom:12}}>A Qur’an in English, a guided prayer mat and a few gentle guides. Free for you, just £4.95 postage.</M><Btn label={s.order?'Request received':'Order my pack'} onPress={()=>!s.order&&setSheet('order')}/></View></Card>
  <T serif style={{textAlign:'center',fontStyle:'italic',fontSize:12,color:P.mut,marginTop:34,marginBottom:8,paddingHorizontal:8,lineHeight:18}}>“{q[0]}”</T><Label style={{textAlign:'center',marginBottom:18}}>Qur’an {q[1]}</Label></View>}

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
 const{P,s,openGuide,now}=useContext(Ctx),st=pst(s.loc,new Date(now)),pn=(st.cur||st.next).n;
 return<View><Label>{s.done.length} of 4 complete</Label><H1 style={{marginTop:6,marginBottom:8}}>Learn to pray</H1><M style={{fontSize:16}}>A gentle, unhurried pace. You can return to any step, any time.</M>
  <Pressable onPress={()=>openGuide('salah',pn)} style={{height:190,borderRadius:28,backgroundColor:'#6e5645',marginTop:22,overflow:'hidden',justifyContent:'flex-end'}}><Image source={require('./assets/welcome-pack.jpg')} accessibilityLabel="A Qur’an on a prayer rug" style={{position:'absolute',width:'100%',height:'100%'}} resizeMode="cover"/><View style={{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(32,24,20,.38)'}}/><View style={{padding:22}}><Label style={{color:'#ffffffcc'}}>Your first prayer</Label><T serif style={{color:'#fff',fontSize:26}}>{pn} — step by step</T></View></Pressable>
  <Card style={{paddingVertical:0,paddingHorizontal:18}}>{MODS.map((m,i)=>{const g=G[m],d=s.done.includes(m),p=d?1:(s.prog[m]||0)/g.steps.length;return<Pressable key={m} onPress={()=>openGuide(m)} style={{flexDirection:'row',alignItems:'center',gap:14,paddingVertical:18,borderTopWidth:i?1:0,borderColor:P.line}}><View style={{width:48,height:48,borderRadius:24,backgroundColor:P.soft,alignItems:'center',justifyContent:'center'}}><Ic n={d?'checkmark':GI[g.ic]} c={P.clay}/></View><View style={{flex:1}}><T style={{fontSize:18,fontWeight:'500'}}>{g.title}</T><M>{g.sub}</M><View style={{height:3,borderRadius:3,backgroundColor:P.line,marginTop:10}}><View style={{height:3,borderRadius:3,backgroundColor:P.clay,width:`${p*100}%`}}/></View></View><Ic n="chevron-forward" s={20} c={P.mut}/></Pressable>})}</Card>
  <M style={{textAlign:'center',marginTop:22,paddingHorizontal:10}}>Small differences between schools of thought are normal. Follow what your local mosque teaches.</M></View>}

/* ---------- Community (placeholder content: swap EVENTS/CLASSES for your backend) ---------- */
const nd=wd=>{const d=new Date(),k=(wd-d.getDay()+7)%7;d.setDate(d.getDate()+(k||7));return d};
function Community(){
 const{P,s,up}=useContext(Ctx),[f,setF]=useState('All'),ok=a=>f==='All'||a===f||a==='Everyone',rs=k=>up(o=>({rsvp:{...o.rsvp,[k]:!o.rsvp[k]}}));
 const ev=[{id:'e1',d:nd(0),aud:'Sisters',t:'Sisters 5K walk',w:'9:30am · Walthamstow Marshes'},{id:'e2',d:nd(2),aud:'Everyone',t:'Café open afternoon',w:'12:00pm–5:00pm · The centre, Leyton'},{id:'e3',d:nd(4),aud:'Online',t:'Qur’an reflection circle',w:'7:30pm · Online'},{id:'e4',d:nd(3),aud:'Brothers',t:'Brothers’ football',w:'8:00pm · Leyton Leisure'}].sort((a,b)=>a.d-b.d).filter(e=>ok(e.aud));
 const cl=[{id:'c1',aud:'Sisters',t:'Beginners Qur’an',w:'Sun · 12:30–1:30pm',m:'Sisters only · 8-week course · £50',book:1},{id:'c2',aud:'Sisters',t:'Tafseer of the Qur’an',w:'Tue · 10:00–11:00am',m:'Sisters only · Free'},{id:'c3',aud:'Brothers',t:'Islam basics',w:'Wed · 7:00–8:00pm',m:'Brothers only · Free'}].filter(c=>ok(c.aud));
 const Tag=({x})=><View style={{backgroundColor:P.soft,borderRadius:99,paddingHorizontal:10,paddingVertical:3,marginRight:6}}><M style={{fontSize:13}}>{x}</M></View>;
 return<View><T serif style={{fontStyle:'italic',color:P.clay,fontSize:20}}>Come along.</T><H1 style={{marginTop:4,marginBottom:18}}>You’re never on your own.</H1>
  <ScrollView horizontal showsHorizontalScrollIndicator={false}>{['All','Sisters','Brothers','Online'].map(x=><Chip key={x} label={x} on={f===x} onPress={()=>setF(x)}/>)}</ScrollView>
  {f==='All'&&<Card style={{padding:0,overflow:'hidden'}}><View style={{height:180,backgroundColor:P.soft,padding:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><View><View style={{alignSelf:'flex-start',backgroundColor:P.card,borderRadius:99,paddingVertical:7,paddingHorizontal:14}}><T style={{fontSize:14}}>Everyone welcome</T></View><T serif style={{fontSize:23,marginTop:12}}>Good company,</T><T serif style={{fontSize:23}}>a warm cup of tea.</T></View><View style={{width:92,height:92,borderRadius:46,backgroundColor:P.card,alignItems:'center',justifyContent:'center'}}><Ic n="people-outline" s={42} c={P.clay}/></View></View>
   <View style={{padding:20}}><M>{nd(5).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})} · 7:00pm · Free</M><T serif style={{fontSize:28,marginVertical:6}}>Friday social & tea</T><M style={{fontSize:16,lineHeight:23}}>A relaxed evening at the centre in Leyton. Come as you are, stay as long as you like.</M>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:16}}><M>{s.rsvp.fri?25:24} going</M><Chip label={s.rsvp.fri?'You’re going':'I’ll come'} on={!s.rsvp.fri} onPress={()=>rs('fri')}/></View></View></Card>}
  <T serif style={{fontSize:24,marginTop:30}}>This month</T>
  {ev.map(e=><Pressable key={e.id} onPress={()=>rs(e.id)}><Card style={{padding:14,marginTop:10,borderRadius:24,flexDirection:'row',gap:14,alignItems:'center'}}><View style={{width:64,height:68,borderRadius:18,backgroundColor:P.clay,alignItems:'center',justifyContent:'center'}}><T style={{color:'#fff',fontSize:11,letterSpacing:1.5}}>{e.d.toLocaleDateString('en-GB',{weekday:'short'}).toUpperCase()}</T><T serif style={{color:'#fff',fontSize:26}}>{String(e.d.getDate()).padStart(2,'0')}</T><T style={{color:'#fff',fontSize:11,letterSpacing:1.5}}>{e.d.toLocaleDateString('en-GB',{month:'short'}).toUpperCase()}</T></View>
   <View style={{flex:1}}><View style={{flexDirection:'row'}}><Tag x={e.aud==='Everyone'||e.aud==='Online'?e.aud:`${e.aud} only`}/><Tag x="Free"/></View><T style={{fontSize:18,fontWeight:'500',marginTop:6}}>{e.t}</T><M>{e.w}</M>{s.rsvp[e.id]&&<M style={{color:P.clay}}>You’re going</M>}</View></Card></Pressable>)}
  <T serif style={{fontSize:24,marginTop:30}}>Classes this week</T>
  <Card style={{paddingVertical:0,paddingHorizontal:18}}>{cl.map((c,i)=><View key={c.id} style={{flexDirection:'row',alignItems:'center',paddingVertical:18,borderTopWidth:i?1:0,borderColor:P.line}}><View style={{flex:1}}><M>{c.w}</M><T style={{fontSize:19,fontWeight:'500',marginVertical:2}}>{c.t}</T><M>{c.m}</M></View>{c.book?<Chip label={s.rsvp[c.id]?'Booked':'Book'} on={!s.rsvp[c.id]} onPress={()=>rs(c.id)}/>:<T serif style={{fontStyle:'italic',color:P.mut}}>Just come along</T>}</View>)}</Card></View>}

/* ---------- Guide (full-screen lesson) ---------- */
function GuideView({guide,gs,close}){
 const{P}=useContext(Ctx),i=useSafeAreaInsets();if(!guide)return null;
 const g=G[guide.id],st=g.steps[guide.i],last=guide.i===g.steps.length-1;
 return<Modal visible animationType="slide" onRequestClose={close}><View style={{flex:1,backgroundColor:P.bg,paddingTop:i.top+14,paddingBottom:i.bottom+16,paddingHorizontal:20}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Round n="close" onPress={close}/><T style={{fontWeight:'500'}}>{guide.i+1} / {g.steps.length}</T><View style={{width:44}}/></View>
  <Segs n={g.steps.length} f={guide.i+1}/>
  <ScrollView style={{flex:1}} contentContainerStyle={{paddingTop:22}}>
   {guide.id==='salah'&&<View style={{height:180,borderRadius:28,backgroundColor:P.soft,alignItems:'center',justifyContent:'center',marginBottom:20}}><M>Add pose image for “{st.t}”</M></View>}
   <Label>{guide.id==='salah'?(guide.pn?`${guide.pn} · ${RK[guide.pn]} rak‘ahs · `:'')+`Step ${guide.i+1}`:g.title}</Label>
   <H1 style={{fontSize:34,marginTop:6,marginBottom:8}}>{st.t}</H1><M style={{fontSize:17,lineHeight:25}}>{st.d}</M>
   {st.ar&&<Card style={{alignItems:'center',marginTop:22}}><Pressable accessibilityLabel="Hear it" onPress={()=>Speech.speak(st.ar,{language:'ar-SA',rate:.7})} style={{alignSelf:'flex-end'}}><Ic n="volume-high-outline" c={P.clay}/></Pressable>
    <T style={{fontSize:40,lineHeight:68,textAlign:'center',writingDirection:'rtl'}}>{st.ar}</T><T style={{color:P.clay,fontSize:18,fontWeight:'500',marginTop:6,textAlign:'center'}}>{st.tr}</T><M style={{textAlign:'center'}}>{st.en}</M></Card>}</ScrollView>
  <View style={{flexDirection:'row',gap:12}}><Round n="arrow-back" s={56} dim={!guide.i} onPress={()=>gs(-1)}/><Btn dark label={last?'Finish':'Next'} onPress={()=>gs(1)} style={{flex:1,justifyContent:'center'}}/></View></View></Modal>}

/* ---------- Sheets: name / ask / order ---------- */
function Sheets({sheet,close}){
 const{P,s,up}=useContext(Ctx),[a,setA]=useState(''),[b,setB]=useState('');
 useEffect(()=>{setA(sheet==='name'?s.name:'');setB('')},[sheet]);
 return<Sheet open={!!sheet} onClose={close}>
  {sheet==='name'&&<><T serif style={{fontSize:24}}>What should we call you?</T><Field P={P} value={a} onChangeText={setA} placeholder="Your name" autoFocus/><Btn label="Save" onPress={()=>{up({name:a.trim()});close()}}/></>}
  {sheet==='ask'&&<><T serif style={{fontSize:24}}>Ask anything</T><M>Your question stays on this device.</M><Field P={P} multiline value={a} onChangeText={setA} placeholder="What would you like to know?"/>
   <Btn label="Send" onPress={()=>{/* HOOK: send to your answer service and show the reply */ if(a.trim())up(o=>({asked:[...o.asked,{q:a,t:Date.now()}]}));close()}}/></>}
  {sheet==='order'&&<><T serif style={{fontSize:24}}>Your welcome pack</T><M>Free, with £4.95 postage. Where should we send it?</M><Field P={P} value={a} onChangeText={setA} placeholder="Full name"/><Field P={P} multiline value={b} onChangeText={setB} placeholder="Delivery address"/>
   <Btn label="Continue" onPress={()=>{/* HOOK: post to your backend / payment provider */ if(!a.trim()||!b.trim())return;up({order:{n:a,addr:b,t:Date.now()}});close()}}/></>}</Sheet>}
