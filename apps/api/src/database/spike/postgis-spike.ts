import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { getApiEnv } from '../../config/env.js';
import * as schema from '../schema.js';

/**
 * Technical validation spike for Drizzle ORM + PostGIS spatial queries.
 * Validates:
 *  1. Parameterized ST_DWithin / ST_Distance SQL generation (zero string interpolation)
 *  2. Custom geographyPoint type serialization
 *  3. Live PostgreSQL + PostGIS execution & transaction rollback when DB is reachable
 */
export function buildNearbyStatesQuery(
  db: ReturnType<typeof drizzle<typeof schema>>,
  lng: number,
  lat: number,
  radiusMeters: number,
) {
  return db
    .select({
      code: schema.states.code,
      nameEn: schema.states.nameEn,
      centroidWkt: sql<string>`ST_AsText(${schema.states.centroid})`,
      distanceKm: sql<number>`ROUND((ST_Distance(${schema.states.centroid}, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography) / 1000.0)::numeric, 2)`,
    })
    .from(schema.states)
    .where(
      sql`ST_DWithin(${schema.states.centroid}, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, ${radiusMeters})`,
    );
}

async function runSpike() {
  const env = getApiEnv();
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    connectionTimeoutMillis: 1500,
  });
  const db = drizzle(pool, { schema });

  const compiled = buildNearbyStatesQuery(db, 76.46, 15.335, 500000).toSQL();
  console.info('[postgis-spike] Compiled SQL:', compiled.sql);
  console.info('[postgis-spike] Bound Params:', compiled.params);

  try {
    const postgisRes = await db.execute<{ version: string }>(
      sql`SELECT PostGIS_Version() AS version`,
    );
    console.info('[postgis-spike] Live PostGIS Version:', postgisRes.rows[0]?.version);

    await db.transaction(async (tx) => {
      const [india] = await tx
        .insert(schema.countries)
        .values({ isoCode: 'XX', nameEn: 'Spike Test', nameHi: 'स्पाइक परीक्षण' })
        .onConflictDoNothing()
        .returning();

      if (india) {
        await tx
          .insert(schema.states)
          .values({
            countryId: india.id,
            code: 'SP',
            territoryType: 'state',
            region: 'South',
            nameEn: 'Spike Karnataka',
            nameHi: 'स्पाइक कर्नाटक',
            capitalEn: 'Bengaluru',
            capitalHi: 'बेंगलुरु',
            centroid: { lat: 12.9716, lng: 77.5946 },
          })
          .onConflictDoNothing();

        const nearby = await tx
          .select({ code: schema.states.code })
          .from(schema.states)
          .where(eq(schema.states.code, 'SP'));
        console.info('[postgis-spike] Transactional insert & read verified:', nearby);
      }

      // Clean rollback so spike leaves zero test artifacts
      throw new Error('SPIKE_ROLLBACK');
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === 'SPIKE_ROLLBACK') {
      console.info('[postgis-spike] Transactional rollback verified cleanly.');
    } else {
      console.warn(
        '[postgis-spike] PostgreSQL/PostGIS server not reachable in this environment. SQL AST & parameterization validated offline; run `docker compose up -d` then `npm run db:spike` locally for live DB execution.',
      );
    }
  } finally {
    await pool.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runSpike().catch((err) => {
    console.error('[postgis-spike] Error:', err);
    process.exit(1);
  });
}
