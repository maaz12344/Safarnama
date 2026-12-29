import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { describe, expect, it } from 'vitest';
import * as schema from '../schema.js';
import { buildNearbyStatesQuery } from './postgis-spike.js';

describe('Drizzle + PostGIS Spatial Spike', () => {
  it('generates parameterized ST_DWithin and ST_Distance SQL without interpolation', () => {
    const pool = new Pool({ connectionString: 'postgresql://localhost:5432/safarnama' });
    const db = drizzle(pool, { schema });

    const query = buildNearbyStatesQuery(db, 76.46, 15.335, 250000).toSQL();
    expect(query.sql).toContain('ST_DWithin');
    expect(query.sql).toContain('ST_Distance');
    expect(query.sql).toContain('$1');
    expect(query.params).toContain(76.46);
    expect(query.params).toContain(15.335);
    expect(query.params).toContain(250000);

    void pool.end();
  });

  it('serializes and parses PostGIS geographyPoint values cleanly', () => {
    const col = schema.states.centroid;
    const encoded = col.mapToDriverValue({ lat: 26.9124, lng: 75.7873 });
    expect(encoded).toBe('SRID=4326;POINT(75.7873 26.9124)');

    const decodedWkt = col.mapFromDriverValue('POINT(75.7873 26.9124)');
    expect(decodedWkt).toEqual({ lat: 26.9124, lng: 75.7873 });
  });
});
