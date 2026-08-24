import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("movie cards grow smoothly above neighboring cards on hover", async () => {
  const source = await readFile(new URL("./MovieCard.jsx", import.meta.url), "utf8");

  for (const className of [
    "transition-transform",
    "duration-300",
    "hover:scale-105",
    "hover:z-10",
  ]) {
    assert.match(source, new RegExp(`(?:^|\\s)${className.replace(":", "\\:")}(?:\\s|\")`));
  }
});
