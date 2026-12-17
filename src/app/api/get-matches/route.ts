import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const matches = await prisma.match.findMany({ 
      orderBy: { kickoff: 'desc' }, 
      take: 100 // Get the latest 100 matches
    });
    return NextResponse.json(matches);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch matches' }, { status: 500 });
  }
}