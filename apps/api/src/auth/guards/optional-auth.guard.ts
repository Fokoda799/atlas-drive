import {
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { AccessTokenGuard } from './access_token.guard';

@Injectable()
export class OptionalAccessTokenGuard extends AccessTokenGuard {
  async canActivate(
    context: ExecutionContext,
  ): Promise<any> {
    try {
      return await super.canActivate(context);
    } catch {
      return true;
    }
  }
}
