import { BadRequestException, Body, Controller, Post, ServiceUnavailableException, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { AiService } from './ai.service';
import { AuthGuard } from './auth.guard';

const maxAudioBytes = 1024 * 1024;
const formats = new Map([
  ['audio/mp4', 'audio/m4a'], ['audio/m4a', 'audio/m4a'], ['audio/x-m4a', 'audio/m4a'],
  ['audio/wav', 'audio/wav'], ['audio/webm', 'audio/webm'],
]);

function matchesFormat(bytes: Buffer, type: string) {
  if (type === 'audio/wav') return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE';
  if (type === 'audio/webm') return bytes.subarray(0, 4).toString('hex') === '1a45dfa3';
  return bytes.toString('ascii', 4, 8) === 'ftyp';
}

@Controller('api/search')
@UseGuards(AuthGuard)
export class VoiceController {
  constructor(private readonly ai: AiService) {}

  @Post('transcribe')
  @Throttle({ default: { limit: 6, ttl: 60_000 } })
  @UseInterceptors(FileInterceptor('audio', { limits: { files: 1, fields: 0, fileSize: maxAudioBytes } }))
  transcribe(@UploadedFile() file?: { buffer: Buffer; mimetype: string }) {
    return this.read(file?.buffer, file?.mimetype);
  }

  @Post('transcribe/recording')
  @Throttle({ default: { limit: 6, ttl: 60_000 } })
  recording(@Body() body?: { audio?: unknown; mimeType?: unknown }) {
    const encoded = body?.audio;
    if (typeof encoded !== 'string' || typeof body?.mimeType !== 'string' ||
      encoded.length > Math.ceil(maxAudioBytes / 3) * 4 ||
      encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
      throw new BadRequestException('Envie uma gravação válida.');
    }
    return this.read(Buffer.from(encoded, 'base64'), body.mimeType);
  }

  private async read(buffer?: Buffer, format?: string) {
    const mimeType = format && formats.get(format.split(';')[0].toLowerCase());
    if (!mimeType || !buffer || buffer.length < 12 || buffer.length > maxAudioBytes || !matchesFormat(buffer, mimeType)) {
      throw new BadRequestException('Envie uma gravação válida.');
    }
    try {
      return { text: await this.ai.transcribe(buffer, mimeType) };
    } catch {
      throw new ServiceUnavailableException('Não foi possível transcrever. Tente falar novamente ou use o teclado.');
    }
  }
}
