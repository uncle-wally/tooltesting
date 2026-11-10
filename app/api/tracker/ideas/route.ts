import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

// Optional AI ideas for the creative tracker. Disabled until ANTHROPIC_API_KEY is set;
// the tracker's built-in rules work without it.

const IdeasSchema = z.object({
  ideas: z.array(
    z.object({
      type: z.enum(['scale', 'iterate', 'refresh', 'cut', 'test']),
      title: z.string(),
      why: z.string(),
    })
  ),
})

const SYSTEM = `You are a senior paid-social creative strategist. You are given one ad creative's performance, the advertiser's account-wide benchmarks, and their target cost per result.

Propose 3 to 5 specific next actions to iterate on or scale this creative. Ground every idea in the numbers provided: say which metric motivates it. Use the creative's name to infer its format, angle and hook where the naming makes that clear, and do not invent details about footage you cannot see. Avoid repeating the ideas already listed as existing.

Each title is a single imperative sentence a video editor or media buyer could act on today. Each "why" is one or two sentences.`

function hasKey(): boolean {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN)
}

export function GET() {
  return NextResponse.json({ enabled: hasKey() })
}

export async function POST(request: NextRequest) {
  if (!hasKey()) {
    return NextResponse.json({ error: 'AI ideas are off. Set ANTHROPIC_API_KEY to enable them.' }, { status: 503 })
  }

  const body = await request.json().catch(() => null)
  if (!body?.creative || !body?.settings) {
    return NextResponse.json({ error: 'creative and settings are required' }, { status: 400 })
  }

  const client = new Anthropic()

  try {
    const response = await client.beta.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      output_config: { effort: 'medium', format: zodOutputFormat(IdeasSchema) },
      // If the model declines, the API retries on a fallback model in the same call
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: JSON.stringify({
            target_cost_per_result: body.settings.targetCpa,
            creative: body.creative,
            account_benchmarks: body.benchmarks ?? null,
            existing_ideas: body.existingIdeas ?? [],
          }),
        },
      ],
    })

    if (response.stop_reason === 'refusal' || !response.parsed_output) {
      return NextResponse.json({ error: 'No ideas were returned for this creative.' }, { status: 502 })
    }
    return NextResponse.json({ ideas: response.parsed_output.ideas })
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json({ error: 'The Anthropic API key was rejected.' }, { status: 502 })
    }
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: 'Rate limited. Try again in a moment.' }, { status: 429 })
    }
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json({ error: `AI request failed (${error.status ?? 'network'}).` }, { status: 502 })
    }
    throw error
  }
}
