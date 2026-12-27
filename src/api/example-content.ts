import { getContent } from "./client";
import { CACHE_TAG } from "./constants";
import type { ExampleContentDto } from "./types";
import type { Locale } from "@/i18n/config";

export const getActiveExampleContent = (locale: Locale) =>
  getContent<ExampleContentDto[]>(
    "/example-content/active",
    CACHE_TAG.EXAMPLE_CONTENT,
    locale,
  );
