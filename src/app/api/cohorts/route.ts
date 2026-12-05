import { NextResponse } from 'next/server';
import { getPipelineCohorts } from '@/lib/pipeline-data';

export async function GET() {
  return NextResponse.json(getPipelineCohorts());
}
