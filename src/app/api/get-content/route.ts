import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const content = await prisma.content.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(content);
}