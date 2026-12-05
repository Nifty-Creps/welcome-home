// "Go deeper": video courses for students ready for more than the basics.
//
// Each subject (Tafsir, Fiqh) holds courses. A course is one teacher's series, taught lesson by lesson.
// Use YouTube IDs:
//   playlist id  -> the part after "list=" in a YouTube playlist link (starts with PL…)
//   video id     -> the part after "v=" in a video link, or after "youtu.be/"
//
// Course shape:
//   { id:'unique-id', title:'Lessons in Fiqh', teacher:'Teacher name', level:'Beginner' | 'Intermediate' | 'Advanced',
//     about:'One or two sentences on what it covers.',
//     youtube:'PL…'            the course playlist (optional, but needed for lessons that have no video id yet),
//     count:36,                how many lessons the course has (defaults to the lessons listed),
//     lessons:[ { id:'YouTubeVideoId', title:'Lesson title', min:24 }, … ],   in order; lesson 1 first
//     sections:[ { title:'Purification', from:1 }, { title:'Prayer', from:10 } ]   optional modules, by first lesson number
//   }
//
// Lessons past the ones listed still appear in the course. Until their video id is added, they open
// at their place in the YouTube playlist. Paste in the ids to play every lesson inside the app.
//
// Only add teachers and channels your community trusts.

export const VIDEO_SHELVES=[
 {id:'tafsir',title:'Tafsir',sub:'Understanding the Quran, verse by verse',icon:'book-outline',color:'#3D5A3A',edge:'#283C26',
  courses:[]},
 {id:'fiqh',title:'Fiqh',sub:'How to practise: purity, prayer, fasting and more',icon:'scale-outline',color:'#5B4A7A',edge:'#3F3356',
  courses:[
   {id:'lessons-in-fiqh',title:'Lessons in Fiqh',teacher:'Shaykh al-Shaybani · Alfurqan Islamic Centre',level:'Intermediate',
    about:'A lesson-by-lesson course on the practical rulings of Islam, taught step by step.',
    youtube:'PLHQMiM0X94cpzk3nlPtaZSNiahT3wdeVM',count:36,
    lessons:[{id:'lgO9sE4KiV4',title:'Lesson 1'}]}
  ]},
];

// Every lesson of a course, numbered from 1, including ones whose video id is not added yet.
export const courseLessons=c=>{
 const n=Math.max(c.count||0,c.lessons.length);
 return Array.from({length:n},(_,i)=>{const l=c.lessons[i]||{};return{...l,n:i+1,title:l.title||`Lesson ${i+1}`,key:l.id||`${c.id}#${i+1}`}});
};
// Group lessons into the course's sections; one untitled section when it has none.
export const courseSections=(c,ls)=>{
 const sec=(c.sections||[]).slice().sort((a,b)=>a.from-b.from);
 if(!sec.length)return[{title:null,lessons:ls}];
 return sec.map((s,i)=>({title:s.title,lessons:ls.filter(l=>l.n>=s.from&&(i===sec.length-1||l.n<sec[i+1].from))})).filter(s=>s.lessons.length);
};

export const ytThumb=id=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const ytWatch=(id,list,index)=>`https://www.youtube.com/watch?v=${id}${list?`&list=${list}`:''}${index?`&index=${index}`:''}`;
export const ytEmbed=id=>`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
export const ytList=list=>`https://www.youtube.com/playlist?list=${list}`;
