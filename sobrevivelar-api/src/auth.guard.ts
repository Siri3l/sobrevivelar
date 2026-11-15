import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';

/** Valida JWT do Supabase (HS256) e expõe req.userId. */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const secret = process.env.SUPABASE_JWT_SECRET;
    const [h, p, s] = String(req.headers.authorization ?? '').replace(/^Bearer\s+/i, '').split('.');
    if (!secret || !h || !p || !s) throw new UnauthorizedException();
    try {
      const expected = createHmac('sha256', secret).update(`${h}.${p}`).digest();
      const given = Buffer.from(s, 'base64url');
      if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new Error();
      if (JSON.parse(Buffer.from(h, 'base64url').toString()).alg !== 'HS256') throw new Error();
      const payload = JSON.parse(Buffer.from(p, 'base64url').toString());
      if (!payload.sub || (payload.exp && payload.exp * 1000 < Date.now())) throw new Error();
      req.userId = payload.sub;
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const key = Buffer.from(String(req.headers['x-admin-key'] ?? ''));
    const expected = Buffer.from(process.env.ADMIN_API_KEY ?? '');
    if (!expected.length || key.length !== expected.length || !timingSafeEqual(key, expected)) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
