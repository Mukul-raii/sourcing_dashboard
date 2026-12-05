import { NextResponse } from 'next/server';
import { getPipelineOverview } from '@/lib/pipeline-data';

export async function GET() {
  return NextResponse.json(getPipelineOverview());
}
