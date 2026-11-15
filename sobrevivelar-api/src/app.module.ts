import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ApiController } from './api.controller';
import { DbService } from './db.service';
import { AiService } from './ai.service';
import { IndexerService } from './indexer.service';
import { SearchService } from './search.service';
import { RagService } from './rag.service';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }])],
  controllers: [ApiController],
  providers: [
    DbService, AiService, IndexerService, SearchService, RagService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
