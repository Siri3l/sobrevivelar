import { BadRequestException, ConflictException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import Stripe from 'stripe';
import { DbService } from './db.service';
import { uuid } from './home.service';

@Injectable()
export class BillingService {
  private readonly key = process.env.STRIPE_TEST_SECRET_KEY ?? '';
  private readonly stripe = /^(sk|rk)_test_/.test(this.key) ? new Stripe(this.key) : null;
  private readonly webhookSecret = process.env.STRIPE_TEST_WEBHOOK_SECRET;
  private readonly prices = { monthly: process.env.STRIPE_TEST_MONTHLY_PRICE, annual: process.env.STRIPE_TEST_ANNUAL_PRICE };
  private readonly returnUrl = process.env.STRIPE_TEST_RETURN_URL ?? '';

  constructor(private readonly db: DbService) {}

  get available() {
    return !!(this.stripe && this.webhookSecret && this.prices.monthly && this.prices.annual &&
      this.returnUrl.startsWith('https://'));
  }

  async checkout(userId: string, plan: unknown) {
    uuid(userId);
    if (plan !== 'monthly' && plan !== 'annual') throw new BadRequestException('Plano inválido.');
    if (!this.stripe || !this.available) throw new ServiceUnavailableException('Pagamento de teste indisponível.');
    const customer = await this.customer(userId);
    if (customer?.active) throw new ConflictException('Já existe uma assinatura ativa.');
    const session = await this.stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: this.prices[plan]!, quantity: 1 }],
      client_reference_id: userId,
      ...(customer ? { customer: customer.customerId } : {}),
      subscription_data: { metadata: { sobrevivelar_user_id: userId } },
      success_url: this.returnUrl,
      cancel_url: this.returnUrl,
    }, { idempotencyKey: `sobrevivelar:${userId}:${plan}:${Math.floor(Date.now() / 300000)}` });
    if (!session.url) throw new ServiceUnavailableException('O checkout não retornou um endereço.');
    return { url: session.url };
  }

  async portal(userId: string) {
    if (!this.stripe || !this.available) throw new ServiceUnavailableException('Pagamento de teste indisponível.');
    const customer = await this.customer(uuid(userId));
    if (!customer) throw new BadRequestException('Nenhuma assinatura encontrada.');
    const session = await this.stripe.billingPortal.sessions.create({
      customer: customer.customerId, return_url: this.returnUrl,
    });
    return { url: session.url };
  }

  async webhook(rawBody: Buffer | undefined, signature: string | undefined) {
    const stripe = this.stripe;
    if (!stripe || !this.webhookSecret || !this.available) throw new ServiceUnavailableException();
    if (!rawBody || !signature) throw new BadRequestException('Assinatura do evento ausente.');
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, this.webhookSecret);
    } catch {
      throw new BadRequestException('Assinatura do evento inválida.');
    }
    if (event.livemode) throw new BadRequestException('A integração aceita apenas eventos de teste.');
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = await stripe.subscriptions.retrieve(event.data.object.id);
        await this.store(subscription, event.created);
        break;
      }
    }
    return { received: true };
  }

  private async store(subscription: Stripe.Subscription, eventTime: number) {
    const userId = subscription.metadata.sobrevivelar_user_id;
    if (!userId) return;
    const customer = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;
    const configuredPrice = subscription.items.data.find((item) =>
      item.price.id === this.prices.monthly || item.price.id === this.prices.annual);
    const status = configuredPrice ? subscription.status : 'inactive';
    const ends = configuredPrice?.current_period_end ?? 0;
    await this.db.query(`
      insert into premium_subscriptions (provider_id,user_id,customer_id,status,ends_at,cancel_at_period_end,event_time)
      select $1,id,$3,$4,to_timestamp($5),$6,$7 from auth.users where id=$2
      on conflict (provider_id) do update set status=excluded.status,ends_at=excluded.ends_at,
        cancel_at_period_end=excluded.cancel_at_period_end,event_time=excluded.event_time
      where premium_subscriptions.event_time <= excluded.event_time`,
      [subscription.id, uuid(userId), customer, status, ends, subscription.cancel_at_period_end, eventTime]);
  }

  private async customer(userId: string) {
    const [customer] = await this.db.query<{ customerId: string; active: boolean }>(`
      select customer_id as "customerId", status in ('active','trialing') and ends_at > now() as active
      from premium_subscriptions where user_id=$1 and status <> 'prototype'
      order by active desc, ends_at desc limit 1`, [userId]);
    return customer;
  }
}
