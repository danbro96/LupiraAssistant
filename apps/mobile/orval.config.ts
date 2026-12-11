import { defineConfig } from 'orval';
import { fetchClient } from '@danbro96/lupira-config-orval';

/**
 * Raw typed fetchers resolving to the body (no react-query hooks): the sync engine calls these from the
 * headless background task, and the app owns its query keys.
 *
 * Every target rides the BFF origin; `baseUrl` is the prefix the BFF mounts that upstream at. HealthApi
 * is split in two because it serves two auth schemes: the `Ingest` tags use the device key and sit at the
 * upstream's own path (no prefix), everything else the OIDC bearer — and Orval binds one mutator per
 * target. Specs come from `npm run fetch:openapi`.
 */
const client = (spec: string, dir: string, tags: string[], mutator: string, baseUrl = '') =>
  fetchClient({
    input: `./${spec}`,
    filters: { tags },
    target: `./src/data/api/generated/${dir}/api.ts`,
    schemas: `./src/data/api/generated/${dir}/models`,
    mutator: { path: './src/data/api/mutators.ts', name: mutator },
    baseUrl,
  });

export default defineConfig({
  healthIngest: client('backend-health-openapi.json', 'health-ingest', ['Ingest'], 'deviceKeyFetch'),
  health: client('backend-health-openapi.json', 'health', ['Me', 'HealthRecords'], 'apiFetch', '/health-api'),
  assistant: client('backend-assistant-openapi.json', 'assistant', ['Auth', 'Profile', 'Inbox', 'Push'], 'apiFetch', '/api'),
  comms: client('backend-comms-openapi.json', 'comms', ['Archive', 'Topics'], 'apiFetch', '/comms-api'),
});
