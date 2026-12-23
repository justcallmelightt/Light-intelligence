import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../app/chat-input.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { isIncompleteFinish, needsClarification } =
  await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("asks for clarification when the input has no meaningful character", () => {
  for (const input of [".", "...", "-", "~", "。", "?"]) {
    assert.equal(needsClarification(input, false), true, input);
  }
  assert.equal(needsClarification(".", true), true);
});

test("sends short but meaningful input to the model", () => {
  for (const input of ["응", "ㅇ", "ㅋㅋ", "a", "1", "👍", "왜?"]) {
    assert.equal(needsClarification(input, false), false, input);
  }
  assert.equal(needsClarification("?", true), false);
  assert.equal(needsClarification("!!", true), false);
});

test("treats only a normal stop as a complete reply", () => {
  assert.equal(isIncompleteFinish("stop"), false);
  for (const reason of ["length", "content-filter", "error", "other", null, undefined]) {
    assert.equal(isIncompleteFinish(reason), true, String(reason));
  }
});
