import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ApiController } from './api.controller';
import { DbService } from './db.service';
import { AiService } from './ai.service';
import { IndexerService } from './indexer.service';
import { SearchService } from './search.service';
import { RagService } from './rag.service';
import { HomeController } from './home.controller';
import { HomeService } from './home.service';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { VoiceController } from './voice.controller';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }])],
  controllers: [ApiController, HomeController, BillingController, VoiceController],
  providers: [
    DbService, AiService, IndexerService, SearchService, RagService, HomeService, BillingService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
