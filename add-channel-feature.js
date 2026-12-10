const fs = require('fs');

// 1. Create the Add Channel API Route
const apiDir = 'src/app/api/add-channel';
if (!fs.existsSync(apiDir)) fs.mkdirSync(apiDir, { recursive: true });

const apiContent = `import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { nameAr, logo, category, url, quality } = body;

    const baseSlug = nameAr.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slug = \`\${baseSlug}-\${Date.now()}\`;

    await prisma.channel.create({
      data: {
        slug,
        nameAr,
        logo: logo || null,
        category: category || 'general',
        country: 'عربي',
        isActive: true,
        sources: {
          create: {
            url: url,
            quality: quality || '1080p',
            type: 'hls'
          }
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Add Channel Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
`;
fs.writeFileSync(`${apiDir}/route.ts`, apiContent);

// 2. Read the existing Admin Page to add the new form
const adminPath = 'src/app/admin/page.tsx';
let adminContent = fs.readFileSync(adminPath, 'utf8');

// Add state variables for the channel form
if (!adminContent.includes('channelName')) {
  adminContent = adminContent.replace(
    "const [tvMagicMessage, setTvMagicMessage] = useState('');",
    `const [tvMagicMessage, setTvMagicMessage] = useState('');
  
  // Channel Form States
  const [channelName, setChannelName] = useState('');
  const [channelLogo, setChannelLogo] = useState('');
  const [channelCategory, setChannelCategory] = useState('sports');
  const [channelUrl, setChannelUrl] = useState('');
  const [channelQuality, setChannelQuality] = useState('1080p');
  const [channelMessage, setChannelMessage] = useState('');`
  );
}

// Add the handleAddChannel function
if (!adminContent.includes('handleAddChannel')) {
  adminContent = adminContent.replace(
    "async function handleAddServer(e: React.FormEvent) {",
    `async function handleAddChannel(e: React.FormEvent) {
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

  async function handleAddServer(e: React.FormEvent) {`
  );
}

// Add the form UI at the bottom (before the final closing div)
if (!adminContent.includes('إضافة قناة مباشرة (Live TV)')) {
  adminContent = adminContent.replace(
    "</div>\n  );\n}",
    `  {/* FORM 4: ADD LIVE TV CHANNEL */}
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

    </div>
  );
}`
  );
}

fs.writeFileSync(adminPath, adminContent);
console.log('✅ Live TV Admin feature added successfully!');