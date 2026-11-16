import { Body, Controller, Headers, Post, RawBodyRequest, Req, UseGuards } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { Request } from 'express';
import { AuthGuard } from './auth.guard';
import { BillingService } from './billing.service';

@Controller('api/billing')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Post('checkout')
  @UseGuards(AuthGuard)
  checkout(@Req() req: { userId: string }, @Body() body?: { plan?: unknown }) {
    return this.billing.checkout(req.userId, body?.plan);
  }

  @Post('portal')
  @UseGuards(AuthGuard)
  portal(@Req() req: { userId: string }) {
    return this.billing.portal(req.userId);
  }

  @Post('stripe/webhook')
  @SkipThrottle()
  webhook(@Req() req: RawBodyRequest<Request>, @Headers('stripe-signature') signature?: string) {
    return this.billing.webhook(req.rawBody, signature);
  }
}
