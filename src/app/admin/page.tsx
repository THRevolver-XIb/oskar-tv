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

  // Magic Import States
  const [tmdbId, setTmdbId] = useState('');
  const [magicMessage, setMagicMessage] = useState('');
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

  // Channel Form States
  const [channelName, setChannelName] = useState('');
  const [channelLogo, setChannelLogo] = useState('');
  const [channelCategory, setChannelCategory] = useState('sports');
  const [channelUrl, setChannelUrl] = useState('');
  const [channelQuality, setChannelQuality] = useState('1080p');
  const [channelMessage, setChannelMessage] = useState('');

  useEffect(() => {
    if (loggedIn) {
      loadContent();
    }
  }, [loggedIn]);

  async function loadContent() {
    const res = await fetch('/api/get-content');
    const data = await res.json();
    setMovies(data);
  }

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

  async function handleDelete(id: string, title: string) {
    if (!confirm(`هل أنت متأكد من حذف "${title}"؟`)) return;
    const res = await fetch(`/api/delete-content?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadContent();
    else alert('حدث خطأ أثناء الحذف.');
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
      loadContent();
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
      loadContent();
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
      loadContent();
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

  async function handleAddChannel(e: React.FormEvent) {
    e.preventDefault();
    setChannelMessage('جاري الحفظ...');
    
    const res = await fetch('/api/add-channel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        nameAr: channelName, 
        logo: channelLogo, 
        category: channelCategory, 
        url: channelUrl,
        quality: channelQuality
      }),
    });
    
    if (res.ok) {
      setChannelMessage('✅ تم إضافة القناة بنجاح!');
      setChannelName(''); setChannelLogo(''); setChannelUrl('');
    } else {
      setChannelMessage('❌ حدث خطأ.');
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
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">✨ استيراد فيلم سحري (من TMDB)</h2>
        <form onSubmit={handleMagicImport} className="space-y-4">
          <input placeholder="رقم TMDB للفيلم (مثال: 27205)" value={tmdbId} onChange={(e) => setTmdbId(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-green-500" />
          <button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">استيراد وإضافة السيرفرات</button>
          {magicMessage && <p className="text-center text-sm font-medium text-zinc-300">{magicMessage}</p>}
        </form>
      </div>

      {/* FORM 0.5: MAGIC IMPORT TV SERIES */}
      <div className="bg-zinc-900 p-6 rounded-xl border-2 border-blue-600/50">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">📺 استيراد مسلسل سحري (من TMDB)</h2>
        <form onSubmit={handleMagicImportTV} className="space-y-4">
          <input placeholder="رقم TMDB للمسلسل (مثال: 1396)" value={tvTmdbId} onChange={(e) => setTvTmdbId(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-blue-500" />
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition">استيراد المسلسل كاملاً</button>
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

      {/* FORM 3: ADD LIVE TV CHANNEL */}
      <div className="bg-zinc-900 p-6 rounded-xl border-2 border-orange-600/30">
        <h2 className="text-xl font-bold text-white mb-4">📺 إضافة قناة مباشرة (Live TV)</h2>
        <form onSubmit={handleAddChannel} className="space-y-4">
          <input placeholder="اسم القناة (مثال: beIN Sports 1)" value={channelName} onChange={(e) => setChannelName(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          <input placeholder="رابط الشعار (Logo URL) - اختياري" value={channelLogo} onChange={(e) => setChannelLogo(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          <input placeholder="رابط البث المباشر (m3u8)" value={channelUrl} onChange={(e) => setChannelUrl(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          
          <div className="grid grid-cols-2 gap-4">
            <select value={channelCategory} onChange={(e) => setChannelCategory(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500">
              <option value="sports">رياضة (Sports)</option>
              <option value="news">أخبار (News)</option>
              <option value="movies">أفلام (Movies)</option>
              <option value="kids">أطفال (Kids)</option>
              <option value="general">عام (General)</option>
            </select>
            <input placeholder="الجودة" value={channelQuality} onChange={(e) => setChannelQuality(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          </div>
          
          <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg transition">إضافة القناة</button>
          {channelMessage && <p className="text-center text-sm font-medium text-zinc-300">{channelMessage}</p>}
        </form>
      </div>

      {/* FORM 4: CONTENT MANAGER / DELETE */}
      <div className="bg-zinc-900 p-6 rounded-xl border-2 border-red-600/30">
        <h2 className="text-xl font-bold text-white mb-4">🗑️ إدارة المحتوى (حذف)</h2>
        <p className="text-sm text-zinc-400 mb-4">يمكنك حذف أي فيلم أو مسلسل من هنا. سيتم حذف جميع الحلقات والسيرفرات المرتبطة به تلقائياً.</p>
        
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {movies.length === 0 && <p className="text-zinc-500">لا يوجد محتوى حالياً.</p>}
          {movies.map((m) => (
            <div key={m.id} className="flex items-center justify-between bg-zinc-800 p-3 rounded-lg border border-zinc-700">
              <div className="flex items-center gap-3">
                {m.poster && <img src={m.poster} alt={m.titleAr} className="w-8 h-12 object-cover rounded" />}
                <div>
                  <p className="text-white font-bold text-sm">{m.titleAr}</p>
                  <p className="text-zinc-400 text-xs">{m.type} • {m.year}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(m.id, m.titleAr)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition"
              >
                حذف
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}