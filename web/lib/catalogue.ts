import {
  parseFilterOptions,
  parsePublicSkin,
  type CataloguePage,
  type FilterOptions,
  type PublicSkin,
} from "./catalogue-contract.ts";
import { isItemCategory } from "./item-category.ts";

export const CATALOGUE_QUERY_PARAMETERS = [
  "search",
  "sort",
  "category",
  "weapon",
  "collection",
  "case",
  "source_type",
  "rarity",
  "stattrak",
  "souvenir",
  "float_min",
  "float_max",
  "wear",
  "limit",
  "offset",
] as const;

const QUERY_PARAMETER_SET = new Set<string>(CATALOGUE_QUERY_PARAMETERS);
const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

interface CatalogueOptions {
  apiBaseUrl: string;
  fetchImplementation?: typeof fetch;
}

export class CatalogueError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "CatalogueError";
    this.status = status;
    this.code = code;
  }
}

function invalidQuery(field: string, message: string): never {
  throw new CatalogueError(400, "INVALID_QUERY", `${field}: ${message}`);
}

function parseIntegerParameter(
  params: URLSearchParams,
  field: "limit" | "offset",
  fallback: number,
  minimum: number,
  maximum?: number,
): number {
  const values = params.getAll(field);
  if (values.length === 0) return fallback;
  if (values.length !== 1 || !/^\d+$/.test(values[0])) {
    return invalidQuery(field, "must be a single integer");
  }

  const value = Number(values[0]);
  if (!Number.isSafeInteger(value) || value < minimum || (maximum !== undefined && value > maximum)) {
    return invalidQuery(
      field,
      maximum === undefined
        ? `must be ${minimum} or greater`
        : `must be between ${minimum} and ${maximum}`,
    );
  }
  return value;
}

function configuredApiOrigin(apiBaseUrl: string): string {
  let url: URL;
  try {
    url = new URL(apiBaseUrl);
  } catch {
    throw new CatalogueError(500, "CATALOGUE_NOT_CONFIGURED", "Catalogue service is not configured.");
  }

  if (
    url.protocol !== "https:"
    || url.username
    || url.password
    || url.search
    || url.hash
    || (url.pathname !== "/" && url.pathname !== "")
  ) {
    throw new CatalogueError(500, "CATALOGUE_NOT_CONFIGURED", "Catalogue service is not configured.");
  }
  return url.origin;
}

export function buildUpstreamUrl(params: URLSearchParams, apiBaseUrl: string): URL {
  for (const key of params.keys()) {
    if (!QUERY_PARAMETER_SET.has(key)) {
      invalidQuery(key, "is not supported");
    }
  }

  for (const value of params.getAll("category").flatMap((item) => item.split(","))) {
    const category = value.trim();
    if (category && !isItemCategory(category)) {
      invalidQuery("category", `contains an unsupported value: ${category}`);
    }
  }

  const limit = parseIntegerParameter(params, "limit", DEFAULT_LIMIT, 1, MAX_LIMIT);
  parseIntegerParameter(params, "offset", 0, 0);

  const upstream = new URL("/api/skins", configuredApiOrigin(apiBaseUrl));
  for (const [key, value] of params.entries()) {
    upstream.searchParams.append(key, value);
  }
  if (!params.has("limit")) upstream.searchParams.set("limit", String(limit));
  return upstream;
}

function parseTotal(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  const total = Number(value);
  return Number.isSafeInteger(total) ? total : null;
}

interface LinkedSource {
  id: string;
  name: string;
}

function linkedSources(value: unknown): LinkedSource[] | null {
  if (!Array.isArray(value)) return null;
  const items = value.map((item) => (
    typeof item === "object" && item !== null
    && typeof (item as Record<string, unknown>).id === "string"
    && typeof (item as Record<string, unknown>).name === "string"
      ? { id: String((item as Record<string, unknown>).id), name: String((item as Record<string, unknown>).name) }
      : null
  ));
  return items.some((item) => item === null) ? null : items as LinkedSource[];
}

function sourcePresentation(cases: LinkedSource[], collections: LinkedSource[]): PublicSkin["source"] {
  if (cases.length === 1) {
    return { text: cases[0].name, kind: "case", id: cases[0].id, linkedNames: [cases[0].name] };
  }
  if (cases.length > 1) {
    return { text: "Multiple sources", kind: null, id: null, linkedNames: cases.map(({ name }) => name) };
  }
  if (collections.length === 1) {
    return { text: collections[0].name, kind: "collection", id: collections[0].id, linkedNames: [collections[0].name] };
  }
  if (collections.length > 1) {
    return { text: "Multiple collections", kind: null, id: null, linkedNames: collections.map(({ name }) => name) };
  }
  return { text: "Source unavailable", kind: null, id: null, linkedNames: [] };
}

function parseUpstreamSkin(value: unknown): PublicSkin | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const skin = value as Record<string, unknown>;
  const cases = linkedSources(skin.cases);
  const collections = linkedSources(skin.collections);
  const availableWears = Array.isArray(skin.availableWears)
    && skin.availableWears.every((wear) => typeof wear === "string")
    ? skin.availableWears as string[]
    : null;
  const rarityColor = skin.rarityColor === null
    ? null
    : typeof skin.rarityColor === "string" && /^#[0-9a-f]{6}$/i.test(skin.rarityColor)
      ? skin.rarityColor
      : null;

  if (
    typeof skin.id !== "string" || typeof skin.name !== "string" || typeof skin.weapon !== "string"
    || (skin.rarity !== null && typeof skin.rarity !== "string")
    || typeof skin.min_float !== "number" || typeof skin.max_float !== "number"
    || !Number.isFinite(skin.min_float) || !Number.isFinite(skin.max_float)
    || skin.min_float < 0 || skin.max_float > 1 || skin.min_float > skin.max_float
    || typeof skin.stattrak !== "boolean" || typeof skin.souvenir !== "boolean"
    || (skin.image !== null && typeof skin.image !== "string")
    || cases === null || collections === null || availableWears === null
  ) return null;

  return {
    id: skin.id,
    name: skin.name,
    weapon: skin.weapon,
    rarity: skin.rarity,
    rarityColor,
    minFloat: skin.min_float,
    maxFloat: skin.max_float,
    stattrak: skin.stattrak,
    souvenir: skin.souvenir,
    availableWears,
    source: sourcePresentation(cases, collections),
    image: skin.image,
  };
}

export async function fetchCatalogue(
  params: URLSearchParams,
  {
    apiBaseUrl,
    fetchImplementation = fetch,
  }: CatalogueOptions,
): Promise<CataloguePage> {
  const upstreamUrl = buildUpstreamUrl(params, apiBaseUrl);
  let response: Response;

  try {
    response = await fetchImplementation(upstreamUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new CatalogueError(502, "CATALOGUE_UNAVAILABLE", "The skin catalogue is temporarily unavailable.");
  }

  if (!response.ok) {
    if (response.status === 400) {
      throw new CatalogueError(400, "INVALID_QUERY", "The catalogue query is invalid.");
    }
    throw new CatalogueError(502, "CATALOGUE_UNAVAILABLE", "The skin catalogue is temporarily unavailable.");
  }

  const total = parseTotal(response.headers.get("X-Total-Count"));
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new CatalogueError(502, "INVALID_UPSTREAM_RESPONSE", "The skin catalogue returned an invalid response.");
  }

  if (!Array.isArray(body) || total === null) {
    throw new CatalogueError(502, "INVALID_UPSTREAM_RESPONSE", "The skin catalogue returned an invalid response.");
  }

  const items = body.map(parseUpstreamSkin);
  if (items.some((item) => item === null)) {
    throw new CatalogueError(502, "INVALID_UPSTREAM_RESPONSE", "The skin catalogue returned an invalid response.");
  }

  return { items: items as PublicSkin[], total };
}

export async function createCatalogueResponse(
  request: Request,
  options: CatalogueOptions,
): Promise<Response> {
  try {
    const page = await fetchCatalogue(new URL(request.url).searchParams, options);
    return Response.json(page, {
      headers: {
        "Cache-Control": "no-store",
        "X-Total-Count": String(page.total),
      },
    });
  } catch (error) {
    const catalogueError = error instanceof CatalogueError
      ? error
      : new CatalogueError(500, "INTERNAL_ERROR", "The catalogue request could not be completed.");

    return Response.json(
      {
        error: {
          code: catalogueError.code,
          message: catalogueError.message,
        },
      },
      {
        status: catalogueError.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}

export async function fetchFilterOptions({
  apiBaseUrl,
  fetchImplementation = fetch,
}: CatalogueOptions): Promise<FilterOptions> {
  const upstreamUrl = new URL("/api/skins/filters", configuredApiOrigin(apiBaseUrl));
  let response: Response;
  try {
    response = await fetchImplementation(upstreamUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new CatalogueError(502, "CATALOGUE_UNAVAILABLE", "The skin catalogue is temporarily unavailable.");
  }
  if (!response.ok) {
    throw new CatalogueError(502, "CATALOGUE_UNAVAILABLE", "The skin catalogue is temporarily unavailable.");
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new CatalogueError(502, "INVALID_UPSTREAM_RESPONSE", "The skin catalogue returned an invalid response.");
  }
  const options = parseFilterOptions(body);
  if (!options) {
    throw new CatalogueError(502, "INVALID_UPSTREAM_RESPONSE", "The skin catalogue returned an invalid response.");
  }
  return options;
}

export async function createFilterOptionsResponse(options: CatalogueOptions): Promise<Response> {
  try {
    return Response.json(await fetchFilterOptions(options), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const catalogueError = error instanceof CatalogueError
      ? error
      : new CatalogueError(500, "INTERNAL_ERROR", "The catalogue request could not be completed.");
    return Response.json({
      error: { code: catalogueError.code, message: catalogueError.message },
    }, {
      status: catalogueError.status,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
