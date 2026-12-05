import { mockDeals } from '../../../../lib/mockData.ts';
import { getPipelineCohorts, getPipelineOverview } from '../../../../lib/pipeline-data.ts';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(request: Request): Promise<Response> {
  const apiKey = process.env.NEXTBHARAT_SOURCING_API_KEY;
  const authorization = request.headers.get('authorization') ?? '';
  const token = /^Bearer +([^\s,]+)$/i.exec(authorization)?.[1];

  if (!apiKey || token !== apiKey) {
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
  }

  const recentDeals = [...mockDeals]
    .sort((first, second) => Date.parse(second.last_stage_change) - Date.parse(first.last_stage_change))
    .map((deal) => ({
      id: deal.id,
      company_name: deal.company_name,
      founder_name: deal.founder_name,
      email: deal.email,
      stage: deal.stage,
      overall_score: deal.overall_score,
      verdict_recommendation: deal.verdict_recommendation,
      dataroom_status: deal.dataroom_status,
      last_stage_change: deal.last_stage_change,
      interactions: deal.interactions,
      stage_transitions: deal.stage_transitions,
    }));

  return Response.json({
    overview: getPipelineOverview(),
    cohorts: getPipelineCohorts(),
    recentDeals,
  }, { headers });
}
