import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify } from 'jose';

/** Valida tokens do Supabase e expõe req.userId. */
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly issuer = process.env.SUPABASE_URL?.replace(/\/+$/, '') || undefined;
  private readonly jwks = this.issuer
    ? createRemoteJWKSet(new URL(`${this.issuer}/auth/v1/.well-known/jwks.json`))
    : undefined;

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const token = String(req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
    try {
      const payload = decodeProtectedHeader(token).alg === 'HS256'
        ? this.verifyLegacyToken(token)
        : await this.verifyAsymmetricToken(token);
      if (!payload.sub) throw new Error();
      req.userId = payload.sub;
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }

  private verifyLegacyToken(token: string) {
    const secret = process.env.SUPABASE_JWT_SECRET;
    const [header, claims, signature, extra] = token.split('.');
    if (!secret || !header || !claims || !signature || extra !== undefined) throw new Error();
    const expected = createHmac('sha256', secret).update(`${header}.${claims}`).digest();
    const given = Buffer.from(signature, 'base64url');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new Error();
    const payload = JSON.parse(Buffer.from(claims, 'base64url').toString());
    if (payload.exp && payload.exp * 1000 < Date.now()) throw new Error();
    return payload;
  }

  private async verifyAsymmetricToken(token: string) {
    if (!this.jwks || !this.issuer) throw new Error();
    const { payload } = await jwtVerify(token, this.jwks, {
      issuer: `${this.issuer}/auth/v1`,
      audience: 'authenticated',
      requiredClaims: ['exp', 'sub'],
    });
    return payload;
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
