// "Go deeper": video playlists for students ready for more than the basics.
//
// To add a playlist, put it in the right shelf below. Use YouTube IDs:
//   playlist id  -> the part after "list=" in a YouTube playlist link (starts with PL…)
//   video id     -> the part after "v=" in a video link, or after "youtu.be/"
//
// Playlist shape:
//   { id:'unique-id', title:'Tafsir of Juz ʿAmma', teacher:'Teacher name', level:'Intermediate' | 'Advanced',
//     about:'One or two sentences on what it covers.', youtube:'PL…' (optional),
//     count: total videos in the YouTube playlist (optional; when more than the videos listed, the app offers the full series),
//     videos:[ { id:'YouTubeVideoId', title:'Episode title', min:24 }, … ] }
//
// Only add teachers and channels your community trusts. The app plays videos inside the app on the web,
// and opens them in YouTube on phones.

export const VIDEO_SHELVES=[
 {id:'tafsir',title:'Tafsir',sub:'Understanding the Quran, verse by verse',icon:'book-outline',color:'#3D5A3A',edge:'#283C26',
  playlists:[]},
 {id:'fiqh',title:'Fiqh',sub:'How to practise: purity, prayer, fasting and more',icon:'scale-outline',color:'#5B4A7A',edge:'#3F3356',
  playlists:[
   {id:'lessons-in-fiqh',title:'Lessons in Fiqh',teacher:'Shaykh al-Shaybani · Alfurqan Islamic Centre',level:'Intermediate',
    about:'A lesson-by-lesson series on the practical rulings of Islam, taught step by step.',
    youtube:'PLHQMiM0X94cpzk3nlPtaZSNiahT3wdeVM',count:36,
    videos:[{id:'lgO9sE4KiV4',title:'Lesson 1'}]}
  ]},
];

export const ytThumb=id=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const ytWatch=(id,list)=>`https://www.youtube.com/watch?v=${id}${list?`&list=${list}`:''}`;
export const ytEmbed=id=>`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
export const ytEmbedList=list=>`https://www.youtube-nocookie.com/embed/videoseries?list=${list}&rel=0&modestbranding=1&playsinline=1`;
export const ytList=list=>`https://www.youtube.com/playlist?list=${list}`;
