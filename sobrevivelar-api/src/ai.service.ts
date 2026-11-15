import { Injectable } from '@nestjs/common';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Provedor de IA isolado: trocar de fornecedor = reescrever só esta classe. */
@Injectable()
export class AiService {
  private key = process.env.GEMINI_API_KEY ?? '';
  private dims = Number(process.env.EMBED_DIMS ?? 768);
  private embModel = process.env.EMBED_MODEL ?? 'gemini-embedding-001';
  private llmModel = process.env.LLM_MODEL ?? 'gemini-2.5-flash';

  private async call(model: string, method: string, body: unknown): Promise<any> {
    const r = await fetch(`${BASE}/${model}:${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': this.key },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`Provedor de IA respondeu ${r.status}`);
    return r.json();
  }

  async embed(text: string, task: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY'): Promise<number[]> {
    const j = await this.call(this.embModel, 'embedContent', {
      content: { parts: [{ text }] },
      taskType: task,
      outputDimensionality: this.dims,
    });
    return j.embedding.values;
  }

  async generateJson(system: string, prompt: string): Promise<string> {
    const j = await this.call(this.llmModel, 'generateContent', {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 800, temperature: 0.2 },
    });
    return j.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }
}

export const toVec = (v: number[]) => `[${v.join(',')}]`;
