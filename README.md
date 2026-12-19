# NXTL TypeScript Contracts

Use `@nxtl/nxtl-types` to type-check requests, responses, and domain models shared by NXTL applications and integrations. The package also exports `NXTL_ENDPOINTS`, a runtime lookup for an endpoint's HTTP method, path, and authentication scheme.

## Get started

Install the package in the TypeScript project that will consume the contracts.

```sh
npm install @nxtl/nxtl-types
```

Look up the route for starting a conversation episode.

```sh
node --input-type=module -e 'import { NXTL_ENDPOINTS } from "@nxtl/nxtl-types"; const route = NXTL_ENDPOINTS.episode; console.log(route.method, route.path, route.auth)'
```

The output is `POST /episode apiKey`. This lookup runs locally. In a TypeScript integration, use the same endpoint name for the request and the possible results.

```ts
import type { RequestOf, ResultOf } from "@nxtl/nxtl-types";

const request: RequestOf<"episode"> = { organizationId: "your-organization-id" };

function readEpisode(result: ResultOf<"episode">): string | undefined {
  if (result.status === 200) return result.body.episode;
}
```

Send the request through your authenticated API client and reuse the server-issued ID for suggestions, conversation, and transformation requests. If you omit the ID, suggestions and transformations return the allocated ID in the response body, including on cache hits. For a conversation stream, read the `X-Episode-ID` response header.

## How it works

```mermaid
flowchart TD
    core["NXTL Core endpoint behavior"] --> wire["Wire contracts and endpoint registry"]
    models["Management, admin and plugin models"] --> exports["Package root exports"]
    wire --> exports
    exports --> types["TypeScript declarations"]
    exports --> registry["Runtime route metadata"]
    types --> packageBuild["Built npm package"]
    registry --> packageBuild
    packageBuild --> tests["Compile-time contract tests"]
    tests -->|verified on release| publish["Publish to npm"]
    packageBuild --> publish
    publish --> callers["Applications, plugins and API clients"]
```

Core defines endpoint behavior. The package describes that behavior for TypeScript consumers. `RequestOf<K>` selects the request and `ResultOf<K>` selects a union whose `status` identifies the result shape. Use `import type` for declarations and a value import for `NXTL_ENDPOINTS`. Consumers supply transport and runtime validation.

For evaluation charts, `crudEvals` accepts an aggregate index or an individual metric in `index`. Supply `organizationId` or `projectId` and both `startDate` and `endDate`. Set `sparse` to `true` to omit null scores while keeping zeros. Match the real and simulated series by date. Their lengths can differ, and `range.points` counts every calendar day in the range.

Use `index=intent_resolution_rate` for the daily share of resolved intents, calculated as `resolved / (resolved + outliers)` separately for real and simulated traffic. Each episode counts on the day of its latest assessment. For each day and source, `index=lene` returns the average of Dialogue, Alignment, Personalization and Operational multiplied by that rate (0–1). LENE is null without assessments or quality samples.

Episode evaluation status is available through `crudEpisodeEvals`. Starting an evaluation uses `crudEpisodeEvalsStart`, which also requires the Studio server’s `X-Episode-Eval-Key` header; its registry auth value is `apiKey+episodeEvalKey`. Credential creation and rotation use the signed Studio session cookie string in the `Authorization` header, exposed as `sessionCookie`.

The journey catalog uses `name` for the stable ID and `title` for the display label. A persona has a null parent and carries the tone of voice. A child points to its persona, describes the user need, and inherits the tone. The childless `uj0` fallback uses the description `placeholder`. Upsert requires complete records and preserves records omitted from the batch. In a patch, an omitted field preserves its value and explicit `null` clears a nullable field. Plugin adapters must normalize legacy `toneofvoice` and `projectid` inputs before syncing; this package declares the aliases but does not implement the adapter.

## Work on this repository

The release workflow uses Node.js 20 and npm. Run the checks and build a consumer archive from the repository root.

```sh
npm ci
npm run typecheck
npm test
npm run test:package
npm pack
```

The pull request checks compile the contract examples and install the packed archive in a temporary ESM consumer. That consumer compiles the same examples against the shipped declarations and loads the endpoint registry in Node.js. Verify affected consumers against the archive before releasing dependent changes. A published GitHub release starts the [npm publishing workflow](./.github/workflows/publish.yml).

- Update a route's request, result union, contract mapping, and registry entry together in the [API contracts](./src/index.ts).
- Use the [management contracts](./src/management.ts) for raw management payloads and the [admin contracts](./src/admin.ts) for normalized application-facing shapes.
- Maintain shared CMS and bridge models in the [plugin contracts](./src/plugins.ts). Keep component props, runtime schemas, and local application state in their consuming packages.

## Where to go next

- Look up accepted fields, error results, and stream frames in the [public contract definitions](./src/index.ts).
- Explore the platform's API documentation. [NXTL API](https://docs.nxtl.ai/api/)
- See working examples of episode initialization, journey updates, and invalid inputs in the [contract tests](./tests/contracts.test.ts).
- Review the earlier package split and legacy plugin compatibility in the [0.1.12 migration notes](./MIGRATION.md).
- Find published versions on [npm](https://www.npmjs.com/package/@nxtl/nxtl-types). The [package manifest](./package.json) declares the MIT license.
