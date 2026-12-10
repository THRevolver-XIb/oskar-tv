import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { password } = await req.json();
  
  if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'كلمة المرور خاطئة' }, { status: 401 });
  }
  
  // Create a secure token instead of saving the password
  const token = await createSessionToken();
  
  const res = NextResponse.json({ success: true });
  res.cookies.set('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  
  return res;
}