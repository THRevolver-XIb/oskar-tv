'use client';
import { useState, useEffect } from 'react';

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState('');

  // Content Form States
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [type, setType] = useState('MOVIE');
  const [poster, setPoster] = useState('');
  const [message, setMessage] = useState('');

  // Movie Magic Import States
  const [tmdbId, setTmdbId] = useState('');
  const [magicMessage, setMagicMessage] = useState('');

  // TV Series Magic Import States
  const [tvTmdbId, setTvTmdbId] = useState('');
  const [tvMagicMessage, setTvMagicMessage] = useState('');

  // Server Form States
  const [movies, setMovies] = useState<any[]>([]);
  const [selectedContentId, setSelectedContentId] = useState('');
  const [provider, setProvider] = useState('');
  const [url, setUrl] = useState('');
  const [quality, setQuality] = useState('1080p');
  const [serverType, setServerType] = useState('hls');
  const [serverMessage, setServerMessage] = useState('');

  useEffect(() => {
    if (loggedIn) {
      fetch('/api/get-content').then(res => res.json()).then(data => setMovies(data));
    }
  }, [loggedIn]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) setLoggedIn(true);
    else setError('كلمة المرور خاطئة');
  }

  async function handleAddContent(e: React.FormEvent) {
    e.preventDefault();
    setMessage('جاري الحفظ...');
    const res = await fetch('/api/add-content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titleAr, titleEn, type, poster }),
    });
    
    if (res.ok) {
      setMessage('✅ تم إضافة المحتوى بنجاح!');
      setTitleAr(''); setTitleEn(''); setPoster('');
      fetch('/api/get-content').then(res => res.json()).then(data => setMovies(data));
    } else {
      setMessage('❌ حدث خطأ.');
    }
  }

  async function handleMagicImport(e: React.FormEvent) {
    e.preventDefault();
    setMagicMessage('جاري جلب البيانات وإضافة السيرفرات...');
    const res = await fetch('/api/magic-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tmdbId }),
    });
    const data = await res.json();
    
    if (res.ok) {
      setMagicMessage(`✅ ${data.message}`);
      setTmdbId('');
      fetch('/api/get-content').then(res => res.json()).then(data => setMovies(data));
    } else {
      setMagicMessage(`❌ ${data.error}`);
    }
  }

  async function handleMagicImportTV(e: React.FormEvent) {
    e.preventDefault();
    setTvMagicMessage('جاري جلب الحلقات والسيرفرات... (قد يستغرق دقيقة)');
    const res = await fetch('/api/magic-import-tv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tmdbId: tvTmdbId }),
    });
    const data = await res.json();
    
    if (res.ok) {
      setTvMagicMessage(`✅ ${data.message}`);
      setTvTmdbId('');
      fetch('/api/get-content').then(res => res.json()).then(data => setMovies(data));
    } else {
      setTvMagicMessage(`❌ ${data.error}`);
    }
  }

  async function handleAddServer(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedContentId) return setServerMessage('❌ يرجى اختيار المحتوى');
    setServerMessage('جاري الحفظ...');
    
    const res = await fetch('/api/add-source', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentId: selectedContentId, provider, url, quality, type: serverType }),
    });
    
    if (res.ok) {
      setServerMessage('✅ تم إضافة السيرفر بنجاح!');
      setUrl(''); setProvider('');
    } else {
      setServerMessage('❌ حدث خطأ.');
    }
  }

  if (!loggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">لوحة التحكم</h1>
        <form onSubmit={handleLogin} className="space-y-4 bg-zinc-900 p-6 rounded-xl border border-zinc-800">
          <input
            type="password"
            placeholder="كلمة المرور"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          />
          <button className="w-full bg-[#e50914] hover:bg-red-700 text-white font-bold py-3 rounded-lg transition">
            دخول
          </button>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      
      {/* FORM 0: MAGIC IMPORT MOVIE */}
      <div className="bg-zinc-900 p-6 rounded-xl border-2 border-green-600/50">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          ✨ استيراد فيلم سحري (من TMDB)
        </h2>
        <p className="text-sm text-zinc-400 mb-4">
          أدخل رقم TMDB للفيلم (مثال: Inception هو 27205) لجلب الاسم والصورة وإضافة 4 سيرفرات تلقائياً.
        </p>
        <form onSubmit={handleMagicImport} className="space-y-4">
          <input
            placeholder="رقم TMDB للفيلم (مثال: 27205)"
            value={tmdbId}
            onChange={(e) => setTmdbId(e.target.value)}
            required
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-green-500"
          />
          <button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">
            استيراد وإضافة السيرفرات
          </button>
          {magicMessage && <p className="text-center text-sm font-medium text-zinc-300">{magicMessage}</p>}
        </form>
      </div>

      {/* FORM 0.5: MAGIC IMPORT TV SERIES */}
      <div className="bg-zinc-900 p-6 rounded-xl border-2 border-blue-600/50">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          📺 استيراد مسلسل سحري (من TMDB)
        </h2>
        <p className="text-sm text-zinc-400 mb-4">
          أدخل رقم TMDB للمسلسل (مثال: Breaking Bad هو 1396) لجلب جميع المواسم والحلقات وإضافة سيرفرات لكل حلقة.
        </p>
        <form onSubmit={handleMagicImportTV} className="space-y-4">
          <input
            placeholder="رقم TMDB للمسلسل (مثال: 1396)"
            value={tvTmdbId}
            onChange={(e) => setTvTmdbId(e.target.value)}
            required
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
          />
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition">
            استيراد المسلسل كاملاً
          </button>
          {tvMagicMessage && <p className="text-center text-sm font-medium text-zinc-300">{tvMagicMessage}</p>}
        </form>
      </div>

      {/* FORM 1: ADD NEW CONTENT MANUALLY */}
      <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
        <h2 className="text-xl font-bold text-white mb-4">إضافة محتوى جديد (يدوياً)</h2>
        <form onSubmit={handleAddContent} className="space-y-4">
          <input placeholder="الاسم بالعربية" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]" />
          <input placeholder="الاسم بالإنجليزية" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]" />
          <input placeholder="رابط صورة الغلاف (URL)" value={poster} onChange={(e) => setPoster(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]" />
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]">
            <option value="MOVIE">فيلم (Movie)</option>
            <option value="SERIES">مسلسل (Series)</option>
            <option value="ANIME">أنمي (Anime)</option>
          </select>
          <button className="w-full bg-[#e50914] hover:bg-red-700 text-white font-bold py-3 rounded-lg transition">إضافة المحتوى</button>
          {message && <p className="text-center text-sm font-medium text-zinc-300">{message}</p>}
        </form>
      </div>

      {/* FORM 2: ADD SERVER LINK MANUALLY */}
      <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
        <h2 className="text-xl font-bold text-white mb-4">إضافة سيرفر مشاهدة (يدوياً)</h2>
        <form onSubmit={handleAddServer} className="space-y-4">
          <select value={selectedContentId} onChange={(e) => setSelectedContentId(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]">
            <option value="">اختر الفيلم أو المسلسل...</option>
            {movies.map((m) => (
              <option key={m.id} value={m.id}>{m.titleAr} ({m.type})</option>
            ))}
          </select>
          <input placeholder="اسم السيرفر" value={provider} onChange={(e) => setProvider(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]" />
          <input placeholder="رابط المشاهدة (URL)" value={url} onChange={(e) => setUrl(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]" />
          <div className="grid grid-cols-2 gap-4">
            <select value={serverType} onChange={(e) => setServerType(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]">
              <option value="hls">HLS (m3u8)</option>
              <option value="embed">Embed (iframe)</option>
              <option value="mp4">MP4 (Direct Link)</option>
            </select>
            <input placeholder="الجودة" value={quality} onChange={(e) => setQuality(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]" />
          </div>
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition">إضافة السيرفر</button>
          {serverMessage && <p className="text-center text-sm font-medium text-zinc-300">{serverMessage}</p>}
        </form>
      </div>

    </div>
  );
}