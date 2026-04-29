# Journey Builder React Coding Challenge

Small React + TypeScript implementation of the Avantos Journey Builder prompt shown in the screenshots.

## Submission notes

The recommended way to review this project is with the local challenge server from [`mosaic-avantos/frontendchallengeserver`](https://github.com/mosaic-avantos/frontendchallengeserver/blob/main/README.md).

Why this is the main path:

- It matches the coding challenge requirement to call the mock graph endpoint
- It exercises the real fetch and response-normalization flow
- It is easier for a reviewer to run than the sandbox API

If the mock server is not running, the app falls back to bundled fixture data so the UI still loads.

## What it includes

- Renders a list of forms from a journey graph
- Models DAG traversal for direct and transitive upstream dependencies
- Lets you inspect and edit prefill mappings per field
- Supports multiple source-provider types through a registry-based data-source layer
- Includes tests for graph traversal, source grouping, and a core UI mapping flow

## Project structure

- [`src/App.tsx`](/Users/sk/Desktop/Avantos pj/src/App.tsx): screen composition
- [`src/hooks/useJourneyBuilder.ts`](/Users/sk/Desktop/Avantos pj/src/hooks/useJourneyBuilder.ts): screen state, derived data, and actions
- [`src/components`](/Users/sk/Desktop/Avantos pj/src/components): reusable UI pieces
- [`src/domain`](/Users/sk/Desktop/Avantos pj/src/domain): DAG traversal and source-provider logic
- [`src/services/api.ts`](/Users/sk/Desktop/Avantos pj/src/services/api.ts): fetch and payload normalization
- [`src/data/fixtures.ts`](/Users/sk/Desktop/Avantos pj/src/data/fixtures.ts): bundled fallback data
- [`src/*.test.tsx`](/Users/sk/Desktop/Avantos pj/src/App.test.tsx) and [`src/**/*.test.ts`](/Users/sk/Desktop/Avantos pj/src/domain/graph.test.ts): UI and domain tests

## Reviewer quick start

1. Start the local challenge server in the `frontendchallengeserver` repo:

```bash
npm install
npm start
```

2. In this frontend repo, install dependencies:

```bash
npm install
```

3. Start the frontend in challenge mode:

```bash
npm run dev:challenge
```

4. Open the local Vite URL printed in the terminal.

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

Preset modes:

```bash
npm run dev:challenge
npm run dev:sandbox
```

3. Run tests:

```bash
npm test
```

4. Create a production build:

```bash
npm run build
```

## Remote mock server

The app will fall back to bundled fixture data unless one of these environment variables is set:

- `VITE_JOURNEY_GRAPH_URL`
- `VITE_API_BASE_URL`
- `VITE_TENANT_ID`
- `VITE_ACTION_BLUEPRINT_ID`
- `VITE_BLUEPRINT_VERSION_ID`

If `VITE_API_BASE_URL` is used, the app now supports both:

- the challenge server route: `/api/v1/{tenant}/actions/blueprints/{id}/graph`
- the versioned Core API route: `/api/v1/{tenant}/actions/blueprints/{action_blueprint_id}/{blueprint_version_id}/graph`

An example file is included at [`.env.example`](/Users/sk/Desktop/Avantos pj/.env.example).

Two preset env files are included as well:

- [`.env.challenge`](/Users/sk/Desktop/Avantos pj/.env.challenge): exact values for the public `frontendchallengeserver` sample graph
- [`.env.sandbox`](/Users/sk/Desktop/Avantos pj/.env.sandbox): sandbox placeholder/example values for the versioned Core API route

### Local challenge server

1. Run the challenge server from [`mosaic-avantos/frontendchallengeserver`](https://github.com/mosaic-avantos/frontendchallengeserver/blob/main/README.md):

```bash
npm start
```

2. In this frontend app, start the preset local mode:

```bash
npm run dev:challenge
```

This uses:

- `VITE_API_BASE_URL=http://localhost:3000`
- `VITE_TENANT_ID=1`
- `VITE_ACTION_BLUEPRINT_ID=bp_01jk766tckfwx84xjcxazggzyc`
- `VITE_BLUEPRINT_VERSION_ID=` (empty on purpose for the non-versioned challenge server route)

### Sandbox mode

Use:

```bash
npm run dev:sandbox
```

The docs confirm the sandbox route shape is:

- `/api/v1/{tenant_id}/actions/blueprints/{action_blueprint_id}/{blueprint_version_id}/graph`

The values in [`.env.sandbox`](/Users/sk/Desktop/Avantos pj/.env.sandbox) are placeholders copied from example docs. Replace them with real sandbox values before expecting a successful remote fetch.

## Fallback behavior

- `npm run dev:challenge` is the preferred submission path
- `npm run dev` works with bundled fixture data even if no backend is running
- `npm run dev:sandbox` is optional and meant for a more production-like API path

## Real payload handling

The challenge server payload is normalized from:

- `nodes`: the actual journey graph nodes and display names
- `edges`: the DAG links between nodes
- `forms`: reusable form definitions keyed by `component_id`

That means the app joins each form node to its schema definition before rendering fields, instead of assuming the top-level `forms` array is already the list of visible graph nodes.

## Extending data sources

Source options are assembled through a provider registry in [`src/domain/prefillSources.ts`](/Users/sk/Desktop/Avantos pj/src/domain/prefillSources.ts).

To add another data source:

1. Create a new `PrefillSourceProvider`
2. Return one or more `SourceSection` objects for the selected form context
3. Register the provider in `providerRegistry`
4. Add the provider id to `sourceProviderIds` in the API response if you want it enabled

That keeps the UI unchanged while allowing new source families to plug into the same modal.

### Example

If you wanted to add a new provider such as `action data`, the shape would look like this:

```ts
const actionDataProvider: PrefillSourceProvider = {
  id: 'action-data',
  label: 'Action data',
  getSections: () => [
    {
      id: 'action-data',
      label: 'Action data',
      description: 'Top-level action fields.',
      groups: [
        {
          id: 'action',
          label: 'Action',
          providerId: 'action-data',
          providerLabel: 'Action data',
          options: [
            {
              id: 'action-data:action:status',
              providerId: 'action-data',
              providerLabel: 'Action data',
              groupId: 'action',
              groupLabel: 'Action',
              field: { id: 'status', label: 'status', type: 'text' },
              pathLabel: 'Action.status',
            },
          ],
        },
      ],
    },
  ],
};
```

Then register it in the same file:

```ts
const providerRegistry = new Map<string, PrefillSourceProvider>([
  [dependencyProvider.id, dependencyProvider],
  [globalProvider.id, globalProvider],
  [actionDataProvider.id, actionDataProvider],
]);
```

And finally enable it by returning `action-data` inside `sourceProviderIds` from the API response or fixture data.
