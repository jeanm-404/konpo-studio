// Vercel serverless function. POST { subject, mode?, register? }.
//   mode omitted / 'card'  -> Ticket 001 generate() -> { variants:[{headline,accentWord,formula}], dropped }
//   mode 'probe'           -> Ticket 002 probe()    -> { variants:[{line,formula,register}] }
// Key read from process.env.ANTHROPIC_API_KEY; without it, returns a labeled mock.
import { generate, probe } from './_core.mjs'

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
    const subject = (body.subject || '').toString().slice(0, 400)
    if (!subject.trim()) { res.status(400).json({ error: 'subject required' }); return }
    const result = body.mode === 'probe'
      ? await probe(subject, (body.register || 'headline').toString())
      : await generate(subject)
    res.status(200).json(result)
  } catch (err) {
    res.status(500).json({ error: 'generation failed', detail: String(err?.message || err) })
  }
}
