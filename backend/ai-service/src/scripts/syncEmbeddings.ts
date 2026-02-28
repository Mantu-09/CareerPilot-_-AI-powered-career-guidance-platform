/**
 * Standalone script to sync all platform content embeddings
 * Run: npx ts-node src/scripts/syncEmbeddings.ts [--force]
 */
import dotenv from 'dotenv';
dotenv.config();

import { initDatabase, pool } from '../config/database';
import { EmbeddingSyncService } from '../services/embeddingSync';

async function main() {
  const force = process.argv.includes('--force');

  console.log('===================================');
  console.log('CareerPilot Embedding Sync Pipeline');
  console.log('===================================');
  console.log(`Mode: ${force ? 'FULL SYNC (force)' : 'INCREMENTAL'}`);
  console.log(`Database: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '5432'}/${process.env.DB_NAME || 'carrierpilot'}`);
  console.log(`Gemini API: ${process.env.GEMINI_API_KEY ? 'configured' : 'NOT SET - will fail!'}`);
  console.log('');

  if (!process.env.GEMINI_API_KEY) {
    console.error('ERROR: GEMINI_API_KEY environment variable is required.');
    console.error('Get a free API key at https://aistudio.google.com/apikey');
    process.exit(1);
  }

  try {
    await initDatabase();

    const syncService = new EmbeddingSyncService();

    console.log('Starting embedding generation...');
    console.log('This may take several minutes depending on data volume.');
    console.log('');

    const startTime = Date.now();
    const result = force
      ? await syncService.fullSync()
      : await syncService.incrementalSync();

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);

    console.log('');
    console.log('===================================');
    console.log('Sync Complete!');
    console.log('===================================');
    console.log(`Total entities found: ${result.total}`);
    console.log(`Successfully synced:  ${result.synced}`);
    console.log(`Errors:               ${result.errors}`);
    console.log(`Duration:             ${duration}s`);
    console.log('');

    // Print sync status
    const status = await syncService.getSyncStatus();
    if (status.length > 0) {
      console.log('Entity Status:');
      for (const s of status) {
        console.log(`  ${s.entity_type}: ${s.total_embedded || 0} embedded`);
      }
    }

  } catch (error) {
    console.error('Sync failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

main();
