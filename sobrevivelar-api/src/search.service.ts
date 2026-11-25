import { Injectable } from '@nestjs/common';
import { DbService } from './db.service';
import { AiService, toVec } from './ai.service';

export interface Hit {
  chunk_id: string; guide_id: string; title: string; section: string; content: string;
  risk_level: 'low' | 'medium' | 'high'; has_safety_warning: boolean;
  score: number; sim: number; lexical_hit: boolean;
}

@Injectable()
export class SearchService {
  constructor(private db: DbService, private ai: AiService) {}

  async retrieve(query: string, k = 8): Promise<{ hits: Hit[]; lowConfidence: boolean }> {
    const emb = await this.ai.embed(query, 'RETRIEVAL_QUERY');
    const hits = await this.db.query<Hit>('select * from hybrid_search($1, $2::vector, $3)', [query, toVec(emb), k]);
    const minSim = Number(process.env.MIN_SIM ?? 0.5);
    // sem acerto textual e com similaridade baixa => sem evidência suficiente
    const lowConfidence = hits.length === 0 || (!hits[0].lexical_hit && hits[0].sim < minSim);
    return { hits, lowConfidence };
  }

  async search(query: string, limit = 8) {
    const t0 = Date.now();
    const { hits, lowConfidence } = await this.retrieve(query, Math.min(limit, 20));
    const seen = new Set<string>();
    const results = hits
      .filter((h) => (seen.has(h.guide_id) ? false : (seen.add(h.guide_id), true)))
      .map((h) => ({
        guide_id: h.guide_id, title: h.title, section: h.section,
        snippet: h.content.split('\n').slice(1).join(' ').slice(0, 240),
        score: h.score, risk_level: h.risk_level, url: `/guides/${h.guide_id}`,
      }));
    await this.db.query(
      'insert into search_logs (query_len, result_count, low_confidence, latency_ms) values ($1,$2,$3,$4)',
      [query.length, results.length, lowConfidence, Date.now() - t0],
    );
    return { results, low_confidence: lowConfidence };
  }
}
