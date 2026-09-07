import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 300000,
    });

    super({
      adapter,
      log: ['warn', 'error'],
    });
  }

  async withRetry<T>(operation: () => Promise<T>, context: string): Promise<T> {
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        return await operation();
      } catch (error) {
        if (!this.isTransientConnectionError(error)) {
          throw error;
        }

        const err = error as { code?: string; name?: string };

        if (attempt === maxAttempts) {
          this.logger.error(
            {
              context,
              attempts: attempt,
              code: err.code,
              name: err.name,
            },
            'Database request failed after retries',
          );

          throw new ServiceUnavailableException({
            code: 'DATABASE_UNAVAILABLE',
            message:
              'The database is temporarily unavailable. Please try again shortly.',
          });
        }

        const delay = 250 * 2 ** (attempt - 1);
        this.logger.warn(
          {
            context,
            attempt,
            nextAttempt: attempt + 1,
            delay,
            code: err.code,
            name: err.name,
          },
          'Transient database connection failure; retrying',
        );

        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw new Error(`Retry budget exhausted while running ${context}`);
  }

  private isTransientConnectionError(error: unknown): boolean {
    const err = error as { code?: string; name?: string; message?: string };
    const code = err.code;
    const message = err.message?.toLowerCase() ?? '';

    return (
      code === 'ETIMEDOUT' ||
      code === 'ECONNRESET' ||
      code === 'ECONNREFUSED' ||
      code === 'EPIPE' ||
      code === 'P1001' ||
      code === 'P1002' ||
      code === 'P1008' ||
      code === 'P1017' ||
      code === 'P2024' ||
      err.name === 'AbortError' ||
      message.includes('connection terminated') ||
      message.includes('connection timeout')
    );
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
