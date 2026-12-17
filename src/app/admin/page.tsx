'use client';
import { useState, useEffect } from 'react';
import { ChevronDown, Calendar, Trophy, ExternalLink, Search } from 'lucide-react';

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
  const [fixtureDate, setFixtureDate] = useState(new Date().toISOString().split('T')[0]);
  const [fixtureMessage, setFixtureMessage] = useState('');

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

  // Match Manager States
  const [matchList, setMatchList] = useState<any[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [isMatchDropdownOpen, setIsMatchDropdownOpen] = useState(false);
  
  const [matchStadium, setMatchStadium] = useState('');
  const [matchReferee, setMatchReferee] = useState('');
  const [matchBroadcaster, setMatchBroadcaster] = useState('');
  const [matchManagerMsg, setMatchManagerMsg] = useState('');
  const [fetchingDetails, setFetchingDetails] = useState(false);
  
  const [matchServerProvider, setMatchServerProvider] = useState('');
  const [matchServerUrl, setMatchServerUrl] = useState('');
  const [matchServerMsg, setMatchServerMsg] = useState('');

  useEffect(() => {
    if (loggedIn) {
      loadContent();
      loadMatches();
    }
  }, [loggedIn]);

  async function loadContent() {
    const res = await fetch('/api/get-content');
    const data = await res.json();
    setMovies(data);
  }

  async function loadMatches() {
    const res = await fetch('/api/get-matches');
    const data = await res.json();
    setMatchList(data);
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
    setMagicMessage('جاري جلب البيانات...');
    const res = await fetch('/api/magic-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tmdbId }),
    });
    const data = await res.json();
    if (res.ok) {
      setMagicMessage(`✅ ${data.message}`); setTmdbId(''); loadContent();
    } else {
      setMagicMessage(`❌ ${data.error}`);
    }
  }

  async function handleMagicImportTV(e: React.FormEvent) {
    e.preventDefault();
    setTvMagicMessage('جاري جلب الحلقات...');
    const res = await fetch('/api/magic-import-tv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tmdbId: tvTmdbId }),
    });
    const data = await res.json();
    if (res.ok) {
      setTvMagicMessage(`✅ ${data.message}`); setTvTmdbId(''); loadContent();
    } else {
      setTvMagicMessage(`❌ ${data.error}`);
    }
  }

  async function handleMagicFixtures(e: React.FormEvent) {
    e.preventDefault();
    setFixtureMessage('جاري جلب المباريات...');
    const res = await fetch('/api/magic-import-fixtures', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: fixtureDate }),
    });
    const data = await res.json();
    if (res.ok) {
      setFixtureMessage(`✅ ${data.message}`); loadMatches();
    } else {
      setFixtureMessage(`❌ ${data.error}`);
    }
  }

  async function handleFetchDetails() {
    if (!selectedMatchId) return;
    setFetchingDetails(true);
    setMatchManagerMsg('جاري جلب البيانات من المصدر...');
    
    const res = await fetch('/api/fetch-match-details', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId: selectedMatchId }),
    });
    
    const data = await res.json();
    setFetchingDetails(false);
    
    if (res.ok) {
      setMatchManagerMsg('✅ ' + data.message);
      loadMatches();
      const updatedMatches = await fetch('/api/get-matches').then(r => r.json());
      const updated = updatedMatches.find((m: any) => m.id === selectedMatchId);
      if (updated) {
        setMatchStadium(updated.stadium === 'غير محدد' ? '' : updated.stadium);
        setMatchReferee(updated.referee === 'غير محدد' ? '' : updated.referee);
      }
    } else {
      setMatchManagerMsg(`❌ ${data.error || 'حدث خطأ.'}`);
    }
  }

  async function handleEditMatch(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMatchId) return setMatchManagerMsg('❌ لم يتم اختيار مباراة');
    setMatchManagerMsg('جاري الحفظ...');
    
    try {
      const res = await fetch('/api/edit-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: selectedMatchId, stadium: matchStadium, referee: matchReferee, broadcaster: matchBroadcaster }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setMatchManagerMsg('✅ تم تحديث البيانات يدوياً!');
        loadMatches();
      } else {
        setMatchManagerMsg(`❌ ${data.error || 'حدث خطأ.'}`);
      }
    } catch (err: any) {
      setMatchManagerMsg(`❌ خطأ في الاتصال: ${err.message}`);
    }
  }

  async function handleAddMatchServer(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMatchId) return setMatchServerMsg('❌ اختر مباراة أولاً');
    setMatchServerMsg('جاري الحفظ...');
    
    try {
      const res = await fetch('/api/add-match-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: selectedMatchId, provider: matchServerProvider, url: matchServerUrl, quality: '1080p', type: 'embed' }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setMatchServerMsg('✅ تم إضافة السيرفر!');
        setMatchServerUrl(''); setMatchServerProvider('');
      } else {
        setMatchServerMsg(`❌ ${data.error || 'حدث خطأ.'}`);
      }
    } catch (err: any) {
      setMatchServerMsg(`❌ خطأ في الاتصال: ${err.message}`);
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

  // Grouping and Deduplicating Matches for the Custom Dropdown
  const groupedMatches = matchList.reduce((acc, match) => {
    const date = new Date(match.kickoff).toISOString().split('T')[0];
    if (!acc[date]) acc[date] = {};
    if (!acc[date][match.league]) acc[date][match.league] = [];
    
    if (!acc[date][match.league].find((m: any) => m.id === match.id)) {
      acc[date][match.league].push(match);
    }
    return acc;
  }, {} as Record<string, Record<string, typeof matchList>>);

  const sortedDates = Object.keys(groupedMatches).sort();
  const selectedMatch = matchList.find(m => m.id === selectedMatchId);

  if (!loggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">لوحة التحكم</h1>
        <form onSubmit={handleLogin} className="space-y-4 bg-zinc-900 p-6 rounded-xl border border-zinc-800">
          <input type="password" placeholder="كلمة المرور" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-[#e50914]" />
          <button className="w-full bg-[#e50914] hover:bg-red-700 text-white font-bold py-3 rounded-lg transition">دخول</button>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      
      {/* MAGIC IMPORTS */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-zinc-900 p-4 rounded-xl border-2 border-green-600/50">
          <h2 className="text-sm font-bold text-white mb-2">✨ فيلم (TMDB)</h2>
          <form onSubmit={handleMagicImport} className="space-y-2">
            <input placeholder="رقم TMDB" value={tmdbId} onChange={(e) => setTmdbId(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm text-white outline-none" />
            <button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg text-sm">استيراد</button>
            {magicMessage && <p className="text-center text-xs text-zinc-300">{magicMessage}</p>}
          </form>
        </div>

        <div className="bg-zinc-900 p-4 rounded-xl border-2 border-blue-600/50">
          <h2 className="text-sm font-bold text-white mb-2">📺 مسلسل (TMDB)</h2>
          <form onSubmit={handleMagicImportTV} className="space-y-2">
            <input placeholder="رقم TMDB" value={tvTmdbId} onChange={(e) => setTvTmdbId(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm text-white outline-none" />
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-sm">استيراد</button>
            {tvMagicMessage && <p className="text-center text-xs text-zinc-300">{tvMagicMessage}</p>}
          </form>
        </div>

        <div className="bg-zinc-900 p-4 rounded-xl border-2 border-purple-600/50">
          <h2 className="text-sm font-bold text-white mb-2">⚽ مباريات اليوم</h2>
          <form onSubmit={handleMagicFixtures} className="space-y-2">
            <input type="date" value={fixtureDate} onChange={(e) => setFixtureDate(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm text-white outline-none" />
            <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg text-sm">استيراد</button>
            {fixtureMessage && <p className="text-center text-xs text-zinc-300">{fixtureMessage}</p>}
          </form>
        </div>
      </div>

      {/* MATCH MANAGER (Custom Dropdown) */}
      <div className="bg-zinc-900 p-6 rounded-xl border-2 border-cyan-600/50 relative">
        <h2 className="text-xl font-bold text-white mb-4">⚽ إدارة تفاصيل المباريات</h2>
        
        <button 
          onClick={() => setIsMatchDropdownOpen(!isMatchDropdownOpen)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white flex items-center justify-between hover:border-cyan-500 transition mb-4"
        >
          {selectedMatch ? (
            <div className="flex items-center gap-2">
              {selectedMatch.homeLogo && <img src={selectedMatch.homeLogo} className="w-5 h-5 object-contain" />}
              <span>{selectedMatch.homeTeam} vs {selectedMatch.awayTeam}</span>
              {selectedMatch.awayLogo && <img src={selectedMatch.awayLogo} className="w-5 h-5 object-contain" />}
            </div>
          ) : (
            <span className="text-zinc-400">اختر مباراة لتعديلها...</span>
          )}
          <ChevronDown className={`w-5 h-5 transition ${isMatchDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {isMatchDropdownOpen && (
          <div className="absolute z-50 top-24 left-6 right-6 bg-zinc-800 border border-zinc-700 rounded-xl shadow-2xl max-h-96 overflow-y-auto">
            {sortedDates.length === 0 && <p className="p-4 text-zinc-400 text-center">لا توجد مباريات مضافة.</p>}
            
            {sortedDates.map(dateKey => {
              const dateObj = new Date(dateKey);
              const formattedDate = dateObj.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
              
              return (
                <div key={dateKey} className="border-b border-zinc-700 last:border-0">
                  <div className="bg-zinc-900/80 sticky top-0 px-4 py-2 text-xs font-bold text-zinc-400 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> {formattedDate}
                  </div>
                  
                  {(Object.entries(groupedMatches[dateKey]) as [string, any[]][]).map(([leagueName, matches]) => (
                    <div key={leagueName}>
                      <div className="px-4 py-1 text-xs font-bold text-cyan-500 bg-zinc-800/50 flex items-center gap-2">
                        <Trophy className="w-3 h-3" /> {leagueName}
                      </div>
                      
                      {(matches as any[]).map((m: any) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            setSelectedMatchId(m.id);
                            setMatchStadium(m.stadium === 'غير محدد' ? '' : m.stadium);
                            setMatchReferee(m.referee === 'غير محدد' ? '' : m.referee);
                            setMatchBroadcaster(m.broadcaster === 'غير محدد' ? '' : m.broadcaster);
                            setIsMatchDropdownOpen(false);
                          }}
                          className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-700 transition border-b border-zinc-800/50 last:border-0"
                        >
                          <div className="flex items-center gap-3 w-5/12 text-right">
                            {m.homeLogo && <img src={m.homeLogo} className="w-6 h-6 object-contain" />}
                            <span className="text-sm text-white truncate">{m.homeTeam}</span>
                          </div>
                          <div className="text-xs text-zinc-500 w-2/12 text-center">
                            {new Date(m.kickoff).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                          </div>
                          <div className="flex items-center justify-end gap-3 w-5/12 text-left">
                            <span className="text-sm text-white truncate">{m.awayTeam}</span>
                            {m.awayLogo && <img src={m.awayLogo} className="w-6 h-6 object-contain" />}
                          </div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {selectedMatchId && (
          <div className="space-y-6 mt-4">
            
            {/* External Search Buttons */}
            <div className="bg-zinc-800/50 p-4 rounded-lg border border-zinc-700">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Search className="w-4 h-4 text-cyan-400" /> البحث في مصادر خارجية
              </h3>
              <p className="text-xs text-zinc-400 mb-3">إذا لم يتم العثور على البيانات آلياً، يمكنك البحث يدوياً ونسخها.</p>
              
              {selectedMatch && (
                <div className="flex flex-wrap gap-2">
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(`${selectedMatch.homeTeam} vs ${selectedMatch.awayTeam} تشكيل الحكم القناة الناقلة ملعب`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-zinc-700 hover:bg-zinc-600 text-white text-xs px-3 py-2 rounded-lg transition"
                  >
                    <ExternalLink className="w-3 h-3" /> Google
                  </a>
                  
                  <a 
                    href={`https://www.sofascore.com/search?q=${encodeURIComponent(`${selectedMatch.homeTeam} ${selectedMatch.awayTeam}`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-zinc-700 hover:bg-zinc-600 text-white text-xs px-3 py-2 rounded-lg transition"
                  >
                    <ExternalLink className="w-3 h-3" /> SofaScore
                  </a>

                  <a 
                    href={`https://www.kooora.com/?search=${encodeURIComponent(`${selectedMatch.homeTeam} ${selectedMatch.awayTeam}`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-zinc-700 hover:bg-zinc-600 text-white text-xs px-3 py-2 rounded-lg transition"
                  >
                    <ExternalLink className="w-3 h-3" /> Kooora
                  </a>

                  <a 
                    href={`https://www.livescore.com/en/football/search?q=${encodeURIComponent(`${selectedMatch.homeTeam} vs ${selectedMatch.awayTeam}`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-zinc-700 hover:bg-zinc-600 text-white text-xs px-3 py-2 rounded-lg transition"
                  >
                    <ExternalLink className="w-3 h-3" /> LiveScore
                  </a>
                </div>
              )}
            </div>

            <div className="bg-zinc-800/50 p-4 rounded-lg flex items-center justify-between border border-zinc-700">
              <div>
                <h3 className="text-sm font-bold text-white">جلب تلقائي</h3>
                <p className="text-xs text-zinc-400">اجلب الملعب والحكم مباشرة من مزود البيانات.</p>
              </div>
              <button 
                onClick={handleFetchDetails}
                disabled={fetchingDetails}
                className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-zinc-700 text-white font-bold py-2 px-4 rounded-lg transition flex items-center gap-2"
              >
                {fetchingDetails ? 'جاري الجلب...' : 'جلب البيانات 🔄'}
              </button>
            </div>

            <form onSubmit={handleEditMatch} className="space-y-3 bg-zinc-800/50 p-4 rounded-lg">
              <h3 className="text-sm font-bold text-cyan-400 mb-2">تعديل البيانات يدوياً</h3>
              <input placeholder="الملعب" value={matchStadium} onChange={(e) => setMatchStadium(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-white outline-none" />
              <input placeholder="الحكم" value={matchReferee} onChange={(e) => setMatchReferee(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-white outline-none" />
              <input placeholder="القناة الناقلة (مثال: beIN Sports 1)" value={matchBroadcaster} onChange={(e) => setMatchBroadcaster(e.target.value)} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-white outline-none" />
              <button className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition w-full">حفظ التعديلات اليدوية</button>
              {matchManagerMsg && <p className="text-center text-xs text-zinc-300">{matchManagerMsg}</p>}
            </form>

            <form onSubmit={handleAddMatchServer} className="space-y-3 bg-zinc-800/50 p-4 rounded-lg">
              <h3 className="text-sm font-bold text-cyan-400 mb-2">إضافة سيرفر بث للمباراة</h3>
              <input placeholder="اسم السيرفر" value={matchServerProvider} onChange={(e) => setMatchServerProvider(e.target.value)} required className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-white outline-none" />
              <input placeholder="رابط البث (m3u8 أو iframe)" value={matchServerUrl} onChange={(e) => setMatchServerUrl(e.target.value)} required className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-white outline-none" />
              <button className="bg-[#e50914] hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition w-full">إضافة السيرفر</button>
              {matchServerMsg && <p className="text-center text-xs text-zinc-300">{matchServerMsg}</p>}
            </form>
          </div>
        )}
      </div>

      {/* FORM 2: ADD SERVER LINK MANUALLY (FOR MOVIES) */}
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
          <input placeholder="اسم القناة" value={channelName} onChange={(e) => setChannelName(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          <input placeholder="رابط الشعار (Logo URL) - اختياري" value={channelLogo} onChange={(e) => setChannelLogo(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          <input placeholder="رابط البث المباشر (m3u8)" value={channelUrl} onChange={(e) => setChannelUrl(e.target.value)} required className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          <div className="grid grid-cols-2 gap-4">
            <select value={channelCategory} onChange={(e) => setChannelCategory(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500">
              <option value="sports">رياضة</option>
              <option value="news">أخبار</option>
              <option value="movies">أفلام</option>
              <option value="kids">أطفال</option>
              <option value="general">عام</option>
            </select>
            <input placeholder="الجودة" value={channelQuality} onChange={(e) => setChannelQuality(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-orange-500" />
          </div>
          <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg transition">إضافة القناة</button>
          {channelMessage && <p className="text-center text-sm font-medium text-zinc-300">{channelMessage}</p>}
        </form>
      </div>

      {/* CONTENT MANAGER / DELETE */}
      <div className="bg-zinc-900 p-6 rounded-xl border-2 border-red-600/30">
        <h2 className="text-xl font-bold text-white mb-4">🗑️ إدارة المحتوى (حذف)</h2>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {movies.map((m) => (
            <div key={m.id} className="flex items-center justify-between bg-zinc-800 p-3 rounded-lg border border-zinc-700">
              <div className="flex items-center gap-3">
                {m.poster && <img src={m.poster} alt={m.titleAr} className="w-8 h-12 object-cover rounded" />}
                <div>
                  <p className="text-white font-bold text-sm">{m.titleAr}</p>
                  <p className="text-zinc-400 text-xs">{m.type} • {m.year}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(m.id, m.titleAr)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition">حذف</button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}