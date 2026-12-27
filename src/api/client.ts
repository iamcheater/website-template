import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { unstable_rethrow } from "next/navigation";
import {
  API_ERROR,
  API_HEADER,
  CONTENT_CACHE_PROFILE,
  HTTP_METHOD,
  HTTP_STATUS,
  JSON_CONTENT_TYPE,
  type CacheTag,
  type HttpMethod,
} from "./constants";
import type { ErrorBody, FieldError, SuccessBody } from "./types";
import type { Locale } from "@/i18n/config";

export class ApiError extends Error {
  readonly status: number;

  readonly fieldErrors: readonly FieldError[];

  constructor(
    status: number,
    message: string,
    fieldErrors: readonly FieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface RequestOptions {
  locale: Locale;
  visitorIp?: string;
  method?: HttpMethod;
  body?: unknown;
}

async function request<T>(
  path: string,
  { locale, visitorIp, method = HTTP_METHOD.GET, body }: RequestOptions,
): Promise<T> {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) {
    throw new ApiError(HTTP_STATUS.NETWORK_FAILURE, API_ERROR.BASE_URL_MISSING);
  }

  const headers: Record<string, string> = {
    Accept: JSON_CONTENT_TYPE,
    [API_HEADER.LANGUAGE]: locale,
  };
  const internalKey = process.env.INTERNAL_API_KEY;
  if (internalKey) headers[API_HEADER.INTERNAL_KEY] = internalKey;
  if (visitorIp) headers[API_HEADER.VISITOR_IP] = visitorIp;
  if (body !== undefined) headers["Content-Type"] = JSON_CONTENT_TYPE;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(HTTP_STATUS.NETWORK_FAILURE, API_ERROR.UNREACHABLE);
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  if (response.status === HTTP_STATUS.NO_CONTENT) return undefined as T;

  const rawBody = await response.text();
  if (!rawBody) return undefined as T;

  return (JSON.parse(rawBody) as SuccessBody<T>).data;
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const { message, errors } = (await response.json()) as ErrorBody;
    return new ApiError(
      response.status,
      message ?? response.statusText,
      errors,
    );
  } catch {
    return new ApiError(response.status, response.statusText);
  }
}

export async function getContent<T>(
  path: string,
  tag: CacheTag,
  locale: Locale,
): Promise<T> {
  "use cache";
  cacheLife(CONTENT_CACHE_PROFILE);
  cacheTag(tag);
  return request<T>(path, { locale });
}

export function send<T>(
  path: string,
  body: unknown,
  options: Omit<RequestOptions, "method" | "body">,
): Promise<T> {
  return request<T>(path, { ...options, method: HTTP_METHOD.POST, body });
}

const refreshesPublishedPage = () =>
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD;

const isMissing = (error: unknown) =>
  error instanceof ApiError && error.status === HTTP_STATUS.NOT_FOUND;

export async function orNull<T>(pending: Promise<T>): Promise<T | null> {
  try {
    return await pending;
  } catch (error) {
    unstable_rethrow(error);
    if (isMissing(error)) return null;
    if (refreshesPublishedPage()) throw error;

    console.error(error);
    return null;
  }
}

export type QueryValue = string | number | boolean | string[] | undefined;

export function toQueryString(query: Record<string, QueryValue>): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;

    if (Array.isArray(value)) {
      for (const entry of value) if (entry) params.append(key, entry);
      continue;
    }

    params.set(key, String(value));
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}
