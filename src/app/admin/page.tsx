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

  // Server Form States
  const [movies, setMovies] = useState<any[]>([]);
  const [selectedContentId, setSelectedContentId] = useState('');
  const [provider, setProvider] = useState('');
  const [url, setUrl] = useState('');
  const [quality, setQuality] = useState('1080p');
  const [serverType, setServerType] = useState('hls'); // hls, embed, mp4
  const [serverMessage, setServerMessage] = useState('');

  useEffect(() => {
    if (loggedIn) {
      // Fetch movies to populate the dropdown
      fetch('/api/get-content')
        .then(res => res.json())
        .then(data => setMovies(data));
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
      // Refresh the movies list for the dropdown
      fetch('/api/get-content').then(res => res.json()).then(data => setMovies(data));
    } else {
      setMessage('❌ حدث خطأ.');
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
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      
      {/* FORM 1: ADD NEW CONTENT */}
      <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
        <h2 className="text-xl font-bold text-white mb-4">إضافة محتوى جديد</h2>
        <form onSubmit={handleAddContent} className="space-y-4">
          <input
            placeholder="الاسم بالعربية"
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            required
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          />
          <input
            placeholder="الاسم بالإنجليزية"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          />
          <input
            placeholder="رابط صورة الغلاف (URL)"
            value={poster}
            onChange={(e) => setPoster(e.target.value)}
            required
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          >
            <option value="MOVIE">فيلم (Movie)</option>
            <option value="SERIES">مسلسل (Series)</option>
            <option value="ANIME">أنمي (Anime)</option>
          </select>
          <button className="w-full bg-[#e50914] hover:bg-red-700 text-white font-bold py-3 rounded-lg transition">
            إضافة المحتوى
          </button>
          {message && <p className="text-center text-sm font-medium text-zinc-300">{message}</p>}
        </form>
      </div>

      {/* FORM 2: ADD SERVER LINK */}
      <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
        <h2 className="text-xl font-bold text-white mb-4">إضافة سيرفر مشاهدة</h2>
        <form onSubmit={handleAddServer} className="space-y-4">
          <select
            value={selectedContentId}
            onChange={(e) => setSelectedContentId(e.target.value)}
            required
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          >
            <option value="">اختر الفيلم أو المسلسل...</option>
            {movies.map((m) => (
              <option key={m.id} value={m.id}>{m.titleAr} ({m.type})</option>
            ))}
          </select>

          <input
            placeholder="اسم السيرفر (مثال: Oskar Server 1, B2 VIP)"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            required
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          />

          <input
            placeholder="رابط المشاهدة (URL) - m3u8 أو iframe"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
          />

          <div className="grid grid-cols-2 gap-4">
            <select
              value={serverType}
              onChange={(e) => setServerType(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
            >
              <option value="hls">HLS (m3u8)</option>
              <option value="embed">Embed (iframe)</option>
              <option value="mp4">MP4 (Direct Link)</option>
            </select>

            <input
              placeholder="الجودة (1080p, 720p, etc)"
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]"
            />
          </div>

          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition">
            إضافة السيرفر
          </button>
          {serverMessage && <p className="text-center text-sm font-medium text-zinc-300">{serverMessage}</p>}
        </form>
      </div>

    </div>
  );
}