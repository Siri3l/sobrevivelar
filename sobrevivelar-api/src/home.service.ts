import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from './db.service';

const kinds = ['shopping', 'stock', 'task', 'expense'] as const;
const frequencies = ['none', 'weekly', 'monthly', 'quarterly', 'yearly'] as const;
type Kind = typeof kinds[number];
type Frequency = typeof frequencies[number];

interface Entry {
  kind: Kind;
  title: string;
  category: string | null;
  quantity: string | null;
  dueOn: string | null;
  amountCents: number | null;
  recurring: Frequency;
  notify: boolean;
  guideId: string | null;
}

interface HomeRow extends Entry {
  id: string;
  done: boolean;
  revision: number;
  anchorDay: number | null;
}

const projection = `
  id, kind, title, category, quantity, due_on::text as "dueOn", amount_cents as "amountCents",
  recurring, anchor_day as "anchorDay", done, notify, guide_id as "guideId",
  last_completed_at as "lastCompletedAt", revision
`;

export function uuid(value: unknown) {
  if (typeof value !== 'string' || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value)) {
    throw new BadRequestException('Identificador inválido.');
  }
  return value;
}

function inputDate(value: unknown): string {
  if (typeof value !== 'string' || !/^(20|21)\d{2}-\d{2}-\d{2}$/.test(value)) {
    throw new BadRequestException('Informe uma data válida.');
  }
  const date = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException('Informe uma data válida.');
  }
  return value;
}

function inputText(value: unknown, max: number) {
  const text = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
  if (text.length > max) throw new BadRequestException('Texto acima do tamanho permitido.');
  return text || null;
}

function inputEntry(raw: unknown): Entry {
  if (!raw || typeof raw !== 'object') throw new BadRequestException();
  const body = raw as Record<string, unknown>;
  const kind = kinds.find((value) => value === body.kind);
  const title = inputText(body.title, 120);
  if (!kind || !title) throw new BadRequestException('Informe o nome do item.');
  const dueOn = kind !== 'shopping' && body.dueOn ? inputDate(body.dueOn) : null;
  if ((kind === 'task' || kind === 'expense') && !dueOn) throw new BadRequestException('Informe a data.');
  const amountCents = kind === 'expense' && typeof body.amountCents === 'number' ? body.amountCents : null;
  if (kind === 'expense' && (!amountCents || !Number.isInteger(amountCents) || amountCents < 1 || amountCents > 100000000)) {
    throw new BadRequestException('Informe um valor válido.');
  }
  const recurring = kind === 'task' ? frequencies.find((value) => value === (body.recurring ?? 'none')) : 'none';
  if (!recurring) throw new BadRequestException('Recorrência inválida.');
  return {
    kind, title, dueOn, amountCents, recurring,
    category: inputText(body.category, 48),
    quantity: kind === 'shopping' || kind === 'stock' ? inputText(body.quantity, 48) : null,
    notify: !!dueOn && body.notify === true,
    guideId: kind === 'task' && body.guideId ? uuid(body.guideId) : null,
  };
}

export function nextOccurrence(dueOn: string, recurring: Exclude<Frequency, 'none'>, anchorDay: number, today: string) {
  const next = new Date(dueOn + 'T00:00:00Z');
  const since = new Date(today + 'T00:00:00Z');
  do {
    if (recurring === 'weekly') {
      next.setUTCDate(next.getUTCDate() + 7);
    } else {
      const months = recurring === 'monthly' ? 1 : recurring === 'quarterly' ? 3 : 12;
      next.setUTCMonth(next.getUTCMonth() + months, 1);
      const days = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
      next.setUTCDate(Math.min(anchorDay, days));
    }
  } while (next <= since);
  return next.toISOString().slice(0, 10);
}

@Injectable()
export class HomeService {
  constructor(private readonly db: DbService) {}

  async access(userId: string) {
    const [subscription] = await this.db.query<{ endsAt: Date; cancelAtPeriodEnd: boolean; prototype: boolean }>(`
      select ends_at as "endsAt", cancel_at_period_end as "cancelAtPeriodEnd", status = 'prototype' as prototype
      from premium_subscriptions where user_id = $1
        and (status = 'prototype' or (status in ('active', 'trialing') and ends_at > now()))
      order by ends_at desc limit 1`, [uuid(userId)]);
    const preview = process.env.PREMIUM_PREVIEW === 'true' || subscription?.prototype === true;
    return {
      active: preview || !!subscription, preview,
      subscription: subscription && !subscription.prototype
        ? { endsAt: subscription.endsAt, cancelAtPeriodEnd: subscription.cancelAtPeriodEnd } : null,
    };
  }

  async activatePrototype(userId: string) {
    await this.db.query(`
      insert into premium_subscriptions (provider_id,user_id,customer_id,status,ends_at,event_time)
      values ($1,$2,$1,'prototype',now(),0)
      on conflict (provider_id) do nothing`, [`prototype:${uuid(userId)}`, userId]);
  }

  async requireAccess(userId: string) {
    if (!(await this.access(userId)).active) throw new ForbiddenException('Recurso do plano Premium.');
  }

  list(userId: string) {
    return this.db.query<HomeRow>(`select ${projection} from home_items where user_id = $1
      order by done, due_on nulls last, lower(title), id`, [userId]);
  }

  async write(userId: string, raw: unknown, id?: string) {
    const entry = inputEntry(raw);
    const args = [userId, entry.kind, entry.title, entry.category, entry.quantity, entry.dueOn, entry.amountCents,
      entry.recurring, entry.notify, entry.guideId];
    try {
      const [row] = id
        ? await this.db.query<HomeRow>(`
          update home_items set title=$3, category=$4, quantity=$5, due_on=$6, amount_cents=$7,
            recurring=$8, notify=$9, guide_id=$10,
            anchor_day=case when due_on is distinct from $6::date then extract(day from $6::date)::smallint else anchor_day end,
            revision=revision+1
          where user_id=$1 and kind=$2 and id=$11 and revision=$12 returning ${projection}`,
          [...args, id, this.revision(raw)])
        : await this.db.query<HomeRow>(`
          insert into home_items (user_id, kind, title, category, quantity, due_on, amount_cents, recurring, notify, guide_id, anchor_day)
          values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,extract(day from $6::date)::smallint) returning ${projection}`, args);
      if (!row) throw new ConflictException('Atualize a lista antes de editar novamente.');
      return row;
    } catch (error) {
      if ((error as { code?: string }).code === '23505') throw new ConflictException('Esse item já está na lista de compras.');
      if ((error as { code?: string }).code === '23503') throw new BadRequestException('Guia indisponível.');
      throw error;
    }
  }

  async addMaterials(userId: string, raw: unknown) {
    if (!Array.isArray(raw) || !raw.length || raw.length > 30) throw new BadRequestException('Escolha até 30 materiais.');
    const titles = raw.map((value) => inputText(value, 120));
    if (titles.includes(null)) throw new BadRequestException('Material inválido.');
    const rows = await this.db.query(`
      insert into home_items (user_id, kind, title)
      select $1, 'shopping', title from unnest($2::text[]) as entries(title)
      on conflict do nothing returning id`, [userId, titles]);
    return { added: rows.length };
  }

  async toggle(userId: string, id: string, raw: { revision?: unknown; today?: unknown } | undefined) {
    const revision = this.revision(raw);
    const [item] = await this.db.query<HomeRow>(`select ${projection} from home_items where user_id=$1 and id=$2`, [userId, id]);
    if (!item || item.kind === 'stock') throw new NotFoundException();
    if (item.revision !== revision) throw new ConflictException('Atualize a lista antes de marcar novamente.');
    const recurring = item.kind === 'task' && !!item.dueOn && item.recurring !== 'none';
    const today = recurring ? inputDate(raw?.today) : null;
    const next = recurring && item.dueOn && item.recurring !== 'none' && today
      ? nextOccurrence(item.dueOn, item.recurring, item.anchorDay ?? Number(item.dueOn.slice(-2)), today)
      : item.dueOn;
    try {
      const [updated] = await this.db.query<HomeRow>(`
        update home_items set done=$4, due_on=$5, revision=revision+1,
          last_completed_at=case when kind='task' then case when done then null else now() end else last_completed_at end
        where user_id=$1 and id=$2 and revision=$3 returning ${projection}`,
        [userId, id, revision, !recurring && !item.done, next]);
      if (!updated) throw new ConflictException('Atualize a lista antes de marcar novamente.');
      return updated;
    } catch (error) {
      if ((error as { code?: string }).code === '23505') throw new ConflictException('Já existe uma compra pendente com esse nome.');
      throw error;
    }
  }

  async remove(userId: string, id: string) {
    const [removed] = await this.db.query('delete from home_items where user_id=$1 and id=$2 returning id', [userId, id]);
    if (!removed) throw new NotFoundException();
    return { deleted: true };
  }

  private revision(raw: unknown) {
    const revision = (raw as { revision?: unknown } | undefined)?.revision;
    if (typeof revision !== 'number' || !Number.isInteger(revision) || revision < 0 || revision > 2147483647) {
      throw new BadRequestException('Revisão inválida.');
    }
    return revision;
  }
}
