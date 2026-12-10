const fs = require('fs');

const files = [
  'src/app/api/add-content/route.ts',
  'src/app/api/magic-import/route.ts',
  'src/app/api/magic-import-tv/route.ts',
  'src/app/api/add-source/route.ts',
  'src/app/api/delete-content/route.ts'
];

files.forEach(file => {
  if (!fs.existsSync(file)) {
    console.log(`❌ File not found: ${file}`);
    return;
  }

  let content = fs.readFileSync(file, 'utf8');

  // 1. Add the secure token import if it's missing
  if (!content.includes('verifySessionToken')) {
    if (content.includes("import { cookies } from 'next/headers';")) {
      content = content.replace(
        "import { cookies } from 'next/headers';",
        "import { cookies } from 'next/headers';\nimport { verifySessionToken } from '@/lib/auth';"
      );
    } else {
      content = "import { verifySessionToken } from '@/lib/auth';\n" + content;
    }
  }

  // 2. Replace the old password check with the new token check
  const oldCheck = /const token = cookieStore\.get\('admin_token'\)\?\.value;\s*if \(token !== process\.env\.ADMIN_PASSWORD\) \{/g;
  const newCheck = `const token = cookieStore.get('admin_token')?.value;\n  const session = token ? await verifySessionToken(token) : null;\n\n  if (!session) {`;

  if (oldCheck.test(content)) {
    content = content.replace(oldCheck, newCheck);
  } else {
    // Fallback if formatting is slightly different
    content = content.replace(
      /const token = cookieStore\.get\('admin_token'\)\?\.value;/g, 
      `const token = cookieStore.get('admin_token')?.value;\n  const session = token ? await verifySessionToken(token) : null;`
    );
    content = content.replace(
      /if \(token !== process\.env\.ADMIN_PASSWORD\) \{/g, 
      `if (!session) {`
    );
  }

  // 3. Ensure cookies() is awaited (for Next.js 15+)
  content = content.replace(/const cookieStore = cookies\(\);/g, `const cookieStore = await cookies();`);

  fs.writeFileSync(file, content);
  console.log(`✅ Successfully secured: ${file}`);
});