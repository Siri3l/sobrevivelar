import {
  BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { AdminGuard, AuthGuard } from './auth.guard';
import { DbService } from './db.service';
import { IndexerService } from './indexer.service';
import { RagService } from './rag.service';
import { SearchService } from './search.service';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const uuid = (v: string) => { if (!UUID.test(v)) throw new BadRequestException('id inválido'); return v; };
const text = (v: unknown, max: number) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length < 2 || s.length > max) throw new BadRequestException(`texto deve ter de 2 a ${max} caracteres`);
  return s;
};

@Controller('api')
export class ApiController {
  constructor(private db: DbService, private search: SearchService, private rag: RagService, private indexer: IndexerService) {}

  @Get('guides')
  guides() {
    return this.db.query(
      `select g.id, g.title, g.summary, g.risk_level, c.name as category
       from guides g left join categories c on c.id = g.category_id
       where g.status = 'published' order by g.title`);
  }

  @Get('guides/:id')
  async guide(@Param('id') id: string) {
    const [g] = await this.db.query(
      `select id, title, summary, body, risk_level, version, updated_at from guides where id = $1 and status = 'published'`, [uuid(id)]);
    if (!g) throw new NotFoundException();
    return g;
  }

  @UseGuards(AuthGuard)
  @Post('search')
  doSearch(@Body() b: { query?: string; limit?: number }) {
    return this.search.search(text(b?.query, 300), Number(b?.limit) || 8);
  }

  @UseGuards(AuthGuard)
  @Post('chat/messages')
  chat(@Req() req: any, @Body() b: { message?: string; session_id?: string }) {
    return this.rag.chat(req.userId, text(b?.message, 1000), b?.session_id ? uuid(b.session_id) : undefined);
  }

  @UseGuards(AuthGuard)
  @Get('chat/sessions')
  sessions(@Req() req: any) {
    return this.db.query(
      `select s.id, s.created_at,
         (select content from chat_messages m where m.session_id = s.id and m.role = 'user' order by m.created_at limit 1) as title
       from chat_sessions s where s.user_id = $1 order by s.created_at desc limit 50`, [req.userId]);
  }

  @UseGuards(AuthGuard)
  @Get('chat/sessions/:id')
  async session(@Req() req: any, @Param('id') id: string) {
    const rows = await this.db.query(
      `select m.id, m.role, m.content, m.citations, m.risk_level, m.created_at,
         (select f.rating from chat_feedback f where f.message_id = m.id and f.user_id = $2) as feedback
       from chat_messages m join chat_sessions s on s.id = m.session_id
       where s.id = $1 and s.user_id = $2 order by m.created_at`, [uuid(id), req.userId]);
    if (!rows.length) throw new NotFoundException();
    return rows;
  }

  @UseGuards(AuthGuard)
  @Post('chat/messages/:id/feedback')
  async feedback(@Req() req: any, @Param('id') id: string, @Body() b: { rating?: string; comment?: string }) {
    const rating = ['useful', 'not_useful', 'unsafe'].includes(String(b?.rating)) ? String(b.rating) : null;
    if (!rating) throw new BadRequestException('rating inválido');
    const comment = typeof b?.comment === 'string' ? b.comment.trim().slice(0, 500) || null : null;
    const [m] = await this.db.query(
      `select m.id from chat_messages m join chat_sessions s on s.id = m.session_id
       where m.id = $1 and s.user_id = $2 and m.role = 'assistant'`, [uuid(id), req.userId]);
    if (!m) throw new NotFoundException();
    await this.db.query(
      `insert into chat_feedback (message_id, user_id, rating, comment) values ($1,$2,$3,$4)
       on conflict (message_id, user_id) do update set rating = excluded.rating, comment = excluded.comment, created_at = now()`,
      [m.id, req.userId, rating, comment]);
    return { saved: true };
  }

  @UseGuards(AuthGuard)
  @Delete('chat/sessions/:id')
  async deleteSession(@Req() req: any, @Param('id') id: string) {
    await this.db.query('delete from chat_sessions where id = $1 and user_id = $2', [uuid(id), req.userId]);
    return { deleted: true };
  }

  /** Revisão de segurança: respostas marcadas pelos usuários (sem identificar quem avaliou). */
  @UseGuards(AdminGuard)
  @Get('admin/feedback')
  adminFeedback(@Query('rating') rating?: string) {
    const r = ['useful', 'not_useful', 'unsafe'].includes(String(rating)) ? String(rating) : 'unsafe';
    return this.db.query(
      `select f.rating, f.comment, f.created_at, m.content as answer, m.risk_level, m.citations
       from chat_feedback f join chat_messages m on m.id = f.message_id
       where f.rating = $1 order by f.created_at desc limit 100`, [r]);
  }

  @UseGuards(AdminGuard)
  @Post('admin/guides/reindex')
  reindex() {
    return this.indexer.reindexAll();
  }
}
