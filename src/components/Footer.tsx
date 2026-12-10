import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 mt-16 py-8 text-center text-sm text-zinc-500 mb-16 md:mb-0">
      <p>© {new Date().getFullYear()} Oskar TV — كل الحقوق محفوظة</p>
      <div className="flex justify-center gap-4 mt-2">
        <Link href="/" className="hover:text-white">اتصل بنا</Link>
        <Link href="/" className="hover:text-white">سياسة الخصوصية</Link>
      </div>
    </footer>
  );
}
