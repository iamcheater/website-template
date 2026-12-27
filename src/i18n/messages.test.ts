import { describe, expect, it } from "vitest";
import en from "./messages/en.json";
import hy from "./messages/hy.json";
import ru from "./messages/ru.json";

const shapeOf = (value: unknown, path = ""): string[] =>
  typeof value === "string"
    ? [`${path}:${(value.match(/\{\w+\}/g) ?? []).sort().join()}`]
    : Object.entries(value as object)
        .flatMap(([key, child]) => shapeOf(child, `${path}/${key}`))
        .sort();

describe("messages", () => {
  it.each([
    ["hy", hy],
    ["ru", ru],
  ])("%s has the same keys and placeholders as en", (_locale, messages) => {
    expect(shapeOf(messages)).toEqual(shapeOf(en));
  });
});
