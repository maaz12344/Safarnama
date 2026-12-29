import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { Pool } from 'pg';
import { getApiEnv } from '../config/env.js';
import * as schema from './schema.js';

export interface DatabaseProbeResult {
  status: 'up' | 'down';
  latencyMs?: number;
  postgisVersion?: string;
  note?: string;
}

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;
  public readonly db: NodePgDatabase<typeof schema>;

  constructor() {
    const env = getApiEnv();
    this.pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 1500,
    });
    this.db = drizzle(this.pool, { schema });
  }

  async checkReadiness(): Promise<DatabaseProbeResult> {
    const started = performance.now();
    try {
      await this.db.execute(sql`SELECT 1`);
      let postgisVersion: string | undefined;
      try {
        const res = await this.db.execute<{ version: string }>(
          sql`SELECT PostGIS_Version() AS version`,
        );
        postgisVersion = res.rows[0]?.version;
      } catch {
        postgisVersion = 'extension-not-installed';
      }
      return {
        status: 'up',
        latencyMs: Math.round(performance.now() - started),
        postgisVersion,
      };
    } catch (error) {
      return {
        status: 'down',
        latencyMs: Math.round(performance.now() - started),
        note: error instanceof Error ? error.message : 'Database connection unavailable',
      };
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
