import { json } from '../../../lib/cf-auth.js';

function isValidDate(d) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) {
    return json({ ok: false, error: 'Database binding (DB) is not configured.' }, 503);
  }
  const url = new URL(request.url);
  const todayUtc = new Date().toISOString().slice(0, 10);
  const requested = url.searchParams.get('date');
  // Never expose future dates — clamp to today UTC
  const date = (isValidDate(requested) && requested <= todayUtc) ? requested : todayUtc;

  try {
    // Intentionally omit the `solution` column — never send solutions to the client
    const row = await env.DB.prepare(
      `SELECT challenge_date, challenge_id, title, difficulty, prompt, instructions, starter_code, hints_json
       FROM daily_challenges
       WHERE challenge_date = ?`
    ).bind(date).first();

    if (!row) {
      return json({ ok: false, error: 'No daily challenge scheduled for this date yet.' }, 404);
    }

    let hints = [];
    try { hints = JSON.parse(row.hints_json || '[]'); } catch { hints = []; }

    return json({
      ok: true,
      date: row.challenge_date,
      challenge: {
        id: row.challenge_id,
        title: row.title,
        difficulty: row.difficulty,
        mode: 'test',
        prompt: row.prompt,
        instructions: row.instructions,
        starterCode: row.starter_code,
        hints,
      },
    });
  } catch {
    return json({ ok: false, error: 'Daily challenge table is not seeded yet.' }, 503);
  }
}
