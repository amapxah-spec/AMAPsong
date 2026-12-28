import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { getSongs, removeSong, saveSong, type Song } from './db';

type Video = { id:string; title:string; channel:string; thumbnail:string };
const fmt = (n:number) => { if (!Number.isFinite(n)) return '0:00'; const m=Math.floor(n/60); return m+':'+String(Math.floor(n%60)).padStart(2,'0'); };
const sizeFmt = (n:number) => n < 1024*1024 ? (n/1024).toFixed(0)+' KB' : (n/1024/1024).toFixed(1)+' MB';

export default function App() {
  const [songs,setSongs]=useState<Song[]>([]);
  const [active,setActive]=useState<string>('');
  const [query,setQuery]=useState('');
  const [youtubeQuery,setYoutubeQuery]=useState('');
  const [videos,setVideos]=useState<Video[]>([]);
  const [video,setVideo]=useState<Video|null>(null);
  const [searching,setSearching]=useState(false);
  const [tab,setTab]=useState<'all'|'favorites'>('all');
  const [playing,setPlaying]=useState(false);
  const [duration,setDuration]=useState(0);
  const [current,setCurrent]=useState(0);
  const [online,setOnline]=useState(navigator.onLine);
  const [notice,setNotice]=useState('');
  const audio=useRef<HTMLAudioElement>(null);
  const fileInput=useRef<HTMLInputElement>(null);
  const activeSong=songs.find(s=>s.id===active);
  const src=useMemo(()=>activeSong ? URL.createObjectURL(activeSong.blob) : '',[activeSong]);
  useEffect(()=>()=>{if(src)URL.revokeObjectURL(src)},[src]);
  useEffect(()=>{getSongs().then(setSongs).catch(()=>setNotice('Хадгалсан дуунуудыг уншиж чадсангүй.'))},[]);
  useEffect(()=>{const on=()=>setOnline(navigator.onLine);window.addEventListener('online',on);window.addEventListener('offline',on);return()=>{window.removeEventListener('online',on);window.removeEventListener('offline',on)}},[]);
  useEffect(()=>{if(audio.current && src){audio.current.src=src;audio.current.load();audio.current.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false))}},[src]);
  const visible=songs.filter(s=>(tab==='all'||s.favorite)&&(s.name+' '+s.artist).toLowerCase().includes(query.toLowerCase()));
  const choose=(id:string)=>{setActive(id);setCurrent(0)};
  const searchYouTube=async(e?:FormEvent)=>{e?.preventDefault();if(!youtubeQuery.trim())return;if(!navigator.onLine){setNotice('YouTube хайлт хийхэд интернэт шаардлагатай.');return}setSearching(true);setVideos([]);try{const r=await fetch('/api/youtube-search?q='+encodeURIComponent(youtubeQuery.trim()));const d=await r.json();if(!r.ok)throw new Error(d.error||'YouTube хайлт амжилтгүй.');setVideos(d.items||[]);if(!d.items?.length)setNotice('Хайлтаар дуу олдсонгүй.')}catch(err){setNotice(err instanceof Error?err.message:'Хайлтын алдаа гарлаа.')}finally{setSearching(false)}};
  const addFiles=async(files:FileList|null)=>{
    if(!files)return; let count=0;
    for(const file of Array.from(files)){
      if(!file.type.startsWith('audio/'))continue;
      const song:Song={id:crypto.randomUUID(),name:file.name.replace(/\.[^.]+$/,''),artist:'Unknown artist',size:file.size,addedAt:Date.now(),favorite:false,blob:file};
      await saveSong(song);count++;
    }
    setSongs(await getSongs());setNotice(count ? count+' дуу төхөөрөмжид хадгалагдлаа.' : 'Аудио файл сонгоно уу.');
    if(fileInput.current)fileInput.current.value='';
    setTimeout(()=>setNotice(''),3500);
  };
  const toggleFavorite=async(song:Song)=>{const updated={...song,favorite:!song.favorite};await saveSong(updated);setSongs(await getSongs())};
  const del=async(song:Song)=>{if(!confirm('“'+song.name+'” дууг устгах уу?'))return;await removeSong(song.id);setSongs(await getSongs());if(active===song.id){setActive('');setPlaying(false)}};
  const playSong=(song:Song)=>{if(active===song.id){if(audio.current?.paused){audio.current.play();setPlaying(true)}else{audio.current?.pause();setPlaying(false)}}else choose(song.id)};
  const next=(dir:number)=>{if(!songs.length)return;const i=songs.findIndex(s=>s.id===active);choose(songs[(i+dir+songs.length)%songs.length].id)};
  const install=()=>{setNotice('Safari дээр Share → Add to Home Screen гэж сонгоно уу.');setTimeout(()=>setNotice(''),4500)};
  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark">♫</span><span>AMAP<span className="brand-light">song</span></span></a>
      <div className="side-label">LIBRARY</div>
      <button className={tab==='all'?'nav-item selected':'nav-item'} onClick={()=>setTab('all')}><span>▤</span> Миний дуунууд <b>{songs.length}</b></button>
      <button className={tab==='favorites'?'nav-item selected':'nav-item'} onClick={()=>setTab('favorites')}><span>♡</span> Дуртай дуунууд</button>
      <div className="sidebar-bottom"><div className="offline-card"><span className="pulse"></span><div><strong>{online?'Онлайн':'Офлайн горим'}</strong><small>{online?'Сан бүрэн бэлэн':'Хадгалсан дуугаа сонсоорой'}</small></div></div><button className="install-btn" onClick={install}>＋ Нүүр дэлгэцэд нэмэх</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="mobile-brand">♫ AMAPsong</div><div className="status"><span className={online?'status-dot':'status-dot off'}></span>{online?'Интернэт холбогдсон':'Интернэтгүй'}</div><button className="avatar">A</button></header>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span></span> YOUR MUSIC. YOUR WORLD.</div><h1>Хөгжмөө <em>хаана ч</em><br/>сонс.</h1><p>Дуртай дуунуудаа хадгалаад, интернэтгүй үед ч хөгжимтэйгөө хамт бай.</p><button className="primary-btn" onClick={()=>fileInput.current?.click()}><span>＋</span> Дуу нэмэх</button><input ref={fileInput} type="file" accept="audio/*" multiple hidden onChange={e=>addFiles(e.target.files)}/></div><div className="hero-art"><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="vinyl"><div className="vinyl-center">♫</div></div><div className="art-note note-one">♪</div><div className="art-note note-two">♫</div><div className="art-caption">LISTEN<br/><b>ANYWHERE</b></div></div></section>
      {notice&&<div className="notice">{notice}</div>}
      <section className="youtube-section"><div className="section-heading"><div><div className="eyebrow">DISCOVER MUSIC</div><h2>YouTube-ээс хайх</h2></div><span className="online-pill">● ONLINE</span></div><form className="youtube-search" onSubmit={searchYouTube}><span>⌕</span><input value={youtubeQuery} onChange={e=>setYoutubeQuery(e.target.value)} placeholder="Дуу, уран бүтээлч, хөгжмийн нэр..." disabled={!online}/><button type="submit" disabled={!online||searching||!youtubeQuery.trim()}>{searching?"Хайж байна…":"Хайх"}</button></form>{video&&<div className="youtube-player"><div className="video-frame"><iframe src={"https://www.youtube-nocookie.com/embed/"+video.id+"?autoplay=1&rel=0"} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div><strong>{video.title}</strong><p className="helper-text">YouTube-ийн албан ёсны тоглуулагч. YouTube контентыг татаж хадгалахгүй.</p></div>}{videos.length>0&&<div className="youtube-results">{videos.map(v=><button className="youtube-result" key={v.id} onClick={()=>{audio.current?.pause();setActive("");setPlaying(false);setVideo(v)}}><img src={v.thumbnail} alt=""/><span><strong>{v.title}</strong><small>{v.channel}</small></span><b>▶</b></button>)}</div>}</section>
      <section className="library-head"><div><div className="eyebrow">YOUR COLLECTION</div><h2>{tab==='all'?'Таны сан':'Дуртай дуунууд'} <span>{visible.length}</span></h2></div><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Дуу хайх..."/></label></section>
      {visible.length===0?<div className="empty"><div className="empty-icon">♫</div><h3>{songs.length===0?'Энд таны хөгжим эгшиглэнэ':'Дуу олдсонгүй'}</h3><p>{songs.length===0?'Дуртай аудио файлуудаа нэмээд офлайн сонсоорой.':'Хайлтын үгээ өөрчлөөд үзээрэй.'}</p>{songs.length===0&&<button className="secondary-btn" onClick={()=>fileInput.current?.click()}>Анхны дуугаа нэмэх</button>}</div>:<div className="track-list"><div className="track-header"><span>#</span><span>ДУУНЫ НЭР</span><span>ХЭМЖЭЭ</span><span>НЭМЭГДСЭН</span><span></span></div>{visible.map((song,i)=><div className={'track '+(active===song.id?'active-track':'')} key={song.id}><button className="track-number" onClick={()=>playSong(song)}>{active===song.id&&playing?'Ⅱ':String(i+1).padStart(2,'0')}</button><button className="track-info" onClick={()=>playSong(song)}><span className="track-cover">♫</span><span><strong>{song.name}</strong><small>{song.artist}</small></span></button><span className="track-meta">{sizeFmt(song.size)}</span><span className="track-meta">{new Date(song.addedAt).toLocaleDateString('mn-MN')}</span><div className="track-actions"><button title="Дуртай" onClick={()=>toggleFavorite(song)} className={song.favorite?'liked':''}>{song.favorite?'♥':'♡'}</button><button title="Устгах" onClick={()=>del(song)}>⋯</button></div></div>)}</div>}
      <footer>AMAPsong <span>•</span> Таны хөгжим, таны төхөөрөмж дээр.</footer>
    </main>
    <div className="player"><div className="now-playing"><div className="mini-cover">♫</div><div><strong>{activeSong?.name||'Дуу сонгоно уу'}</strong><small>{activeSong?.artist||'Таны хөгжмийн сан'}</small></div></div><div className="player-center"><div className="controls"><button onClick={()=>next(-1)} disabled={!songs.length}>◀|</button><button className="play-btn" onClick={()=>{if(!activeSong){if(songs[0])choose(songs[0].id);return}if(audio.current?.paused){audio.current.play();setPlaying(true)}else{audio.current?.pause();setPlaying(false)}}}>{playing?'Ⅱ':'▶'}</button><button onClick={()=>next(1)} disabled={!songs.length}>|▶</button></div><div className="progress-row"><span>{fmt(current)}</span><input aria-label="Дууны явц" type="range" min="0" max={duration||100} value={Math.min(current,duration||100)} onChange={e=>{if(audio.current){audio.current.currentTime=Number(e.target.value);setCurrent(Number(e.target.value))}}}/><span>{fmt(duration)}</span></div></div><div className="player-extra"><span>♫</span><span>OFFLINE READY</span></div><audio ref={audio} onTimeUpdate={()=>setCurrent(audio.current?.currentTime||0)} onLoadedMetadata={()=>setDuration(audio.current?.duration||0)} onEnded={()=>next(1)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/></div>
  </div>;
}