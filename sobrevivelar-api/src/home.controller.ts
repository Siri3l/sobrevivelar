import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { HomeService, uuid } from './home.service';
import { BillingService } from './billing.service';

type SignedIn = { userId: string };
type Update = { revision?: unknown; today?: unknown };

@Controller('api/home')
@UseGuards(AuthGuard)
export class HomeController {
  constructor(private readonly home: HomeService, private readonly billing: BillingService) {}

  @Get()
  async list(@Req() { userId }: SignedIn) {
    const access = await this.home.access(userId);
    const serviceUrl = process.env.PROFESSIONAL_SERVICES_URL ?? '';
    return {
      ...access,
      items: access.active ? await this.home.list(userId) : [],
      billingAvailable: this.billing.available,
      serviceUrl: access.active && serviceUrl.startsWith('https://') ? serviceUrl : null,
    };
  }

  @Post('premium/prototype')
  async activatePrototype(@Req() { userId }: SignedIn) {
    await this.home.activatePrototype(userId);
    return this.list({ userId });
  }

  @Post('items')
  async add(@Req() { userId }: SignedIn, @Body() body: unknown) {
    await this.home.requireAccess(userId);
    return this.home.write(userId, body);
  }

  @Put('items/:id')
  async edit(@Req() { userId }: SignedIn, @Param('id') id: string, @Body() body: unknown) {
    await this.home.requireAccess(userId);
    return this.home.write(userId, body, uuid(id));
  }

  @Post('items/:id/toggle')
  async toggle(@Req() { userId }: SignedIn, @Param('id') id: string, @Body() body: Update | undefined) {
    await this.home.requireAccess(userId);
    return this.home.toggle(userId, uuid(id), body);
  }

  @Delete('items/:id')
  async remove(@Req() { userId }: SignedIn, @Param('id') id: string) {
    await this.home.requireAccess(userId);
    return this.home.remove(userId, uuid(id));
  }

  @Post('shopping/materials')
  async materials(@Req() { userId }: SignedIn, @Body() body: { titles?: unknown } | undefined) {
    await this.home.requireAccess(userId);
    return this.home.addMaterials(userId, body?.titles);
  }
}
