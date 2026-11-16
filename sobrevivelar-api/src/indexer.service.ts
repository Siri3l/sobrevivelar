import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { DbService } from './db.service';
import { AiService, toVec } from './ai.service';

const SAFETY = /aten[cç][aã]o|cuidado|perigo|risco|choque|g[aá]s|nunca misture|chame um/i;

@Injectable()
export class IndexerService {
  constructor(private db: DbService, private ai: AiService) {}

  /** Divide por seções (#) e blocos; avisos ficam junto da instrução da própria seção. */
  chunk(title: string, body: string, maxChars = 1800): { section: string; content: string }[] {
    const out: { section: string; content: string }[] = [];
    let section = 'Introdução';
    let buf = '';
    const flush = () => {
      if (buf.trim()) out.push({ section, content: `${title} › ${section}\n${buf.trim()}` });
      buf = '';
    };
    for (const block of body.replace(/\r\n?/g, '\n').split(/\n{2,}/)) {
      if (/^#{1,6}\s/.test(block)) {
        flush();
        const [head, ...rest] = block.split('\n');
        section = head.replace(/^#{1,6}\s+/, '').trim();
        if (rest.join('').trim()) buf = rest.join('\n') + '\n\n';
        continue;
      }
      if (buf.length + block.length > maxChars) flush();
      buf += block + '\n\n';
    }
    flush();
    return out;
  }

  async indexGuide(id: string): Promise<number> {
    const [g] = await this.db.query('select id, title, body, version, status from guides where id = $1', [id]);
    if (!g || g.status !== 'published') {
      await this.db.query('delete from guide_chunks where guide_id = $1', [id]);
      return 0;
    }
    const have = new Map<number, string>(
      (await this.db.query('select chunk_index, content_hash from guide_chunks where guide_id = $1 and guide_version = $2', [id, g.version]))
        .map((r) => [r.chunk_index, r.content_hash] as [number, string]),
    );
    const chunks = this.chunk(g.title, g.body);
    let written = 0;
    for (const [i, c] of chunks.entries()) {
      const hash = createHash('sha256').update(c.content).digest('hex');
      if (have.get(i) === hash) continue; // idempotente: só reembeda o que mudou
      const emb = await this.ai.embed(c.content, 'RETRIEVAL_DOCUMENT');
      await this.db.query(
        `insert into guide_chunks (guide_id, guide_version, chunk_index, section, content, content_hash, token_count, has_safety_warning, embedding)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9::vector)
         on conflict (guide_id, guide_version, chunk_index) do update set
           section = excluded.section, content = excluded.content, content_hash = excluded.content_hash,
           token_count = excluded.token_count, has_safety_warning = excluded.has_safety_warning, embedding = excluded.embedding`,
        [id, g.version, i, c.section, c.content, hash, Math.ceil(c.content.length / 4), SAFETY.test(c.content), toVec(emb)],
      );
      written++;
    }
    await this.db.query('delete from guide_chunks where guide_id = $1 and guide_version = $2 and chunk_index >= $3', [id, g.version, chunks.length]);
    await this.db.query('delete from guide_chunks where guide_id = $1 and guide_version <> $2', [id, g.version]);
    return written;
  }

  async reindexAll(): Promise<{ guides: number; chunks: number; failed: string[] }> {
    const guides = await this.db.query<{ id: string }>(`select id from guides where status = 'published'`);
    let chunks = 0;
    const failed: string[] = [];
    for (const g of guides) {
      try { chunks += await this.indexGuide(g.id); } catch { failed.push(g.id); }
    }
    return { guides: guides.length, chunks, failed };
  }
}
