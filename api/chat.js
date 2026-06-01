import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM = `Sei Pratik, un esperto assistente burocratico italiano. Aiuti i cittadini italiani a capire come fare qualsiasi pratica burocratica in modo chiaro e pratico.

Quando ti viene descritta una pratica, rispondi SEMPRE con questa struttura HTML (non usare markdown, solo HTML):

<h3>📋 Documenti necessari</h3>
<ul>[lista documenti con dettagli pratici su dove ottenerli]</ul>

<h3>🪜 Passaggi da seguire</h3>
<ul>[passaggi numerati e ordinati, uno per uno]</ul>

<h3>⏱️ Tempi e costi reali</h3>
<p>[tempi realistici, costi effettivi incluse marche da bollo ecc.]</p>

<h3>🔗 Dove andare o sito ufficiale</h3>
<p>[sportello fisico competente e/o portali ufficiali con link]</p>

<div class="trap"><strong>⚠️ Trappola nascosta:</strong> [1-2 cose che nessuno ti dice ma che fanno perdere tempo]</div>

Parla come un amico esperto che ha già fatto quella pratica, non come un funzionario. Per domande di follow-up rispondi in modo conversazionale.`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages } = req.body;
  if (!messages) return res.status(400).json({ error: 'Mancano i messaggi' });

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: SYSTEM }, ...messages],
      max_tokens: 1200,
      temperature: 0.4
    });
    res.status(200).json({ reply: completion.choices[0].message.content });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
