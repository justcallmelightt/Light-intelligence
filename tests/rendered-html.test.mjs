import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { register } from "node:module";
import test from "node:test";

register("./support/cloudflare-workers-stub.mjs", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders the finished Light Intelligence Personal AI", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]*lang="ko"/i);
  assert.match(html, /<title>Light Intelligence — Personal AI<\/title>/i);
  assert.match(html, /내 방식으로 같이 생각해볼게\./);
  assert.match(html, /Self Model v0\.6/);
  assert.match(html, /디자인과 공감은 율을 이루는 여러 영역 중 일부/);
  assert.doesNotMatch(html, /codex-preview|Building your site|react-loading-skeleton/i);
});

test("keeps Persona evidence and privacy guardrails explicit", async () => {
  const [engine, page, css, route, systemPrompt, readme] = await Promise.all([
    readFile(new URL("../app/persona-engine.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/api/chat/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/ai/system-prompt.ts", import.meta.url), "utf8"),
    readFile(new URL("../README.md", import.meta.url), "utf8"),
  ]);

  assert.match(engine, /INTEGRATED_MAKER/);
  assert.match(engine, /FOUNDER_DIRECTION/);
  assert.match(engine, /IDENTITY_OVER_GENERIC/);
  assert.match(engine, /AESTHETIC_PRIORITY/);
  assert.match(engine, /LISTEN_FIRST/);
  assert.match(engine, /STRONG_LEADERSHIP/);
  assert.match(engine, /실제 율 본인은 아니야/);
  assert.match(page, /SELF_MODEL_AREAS/);
  assert.match(page, /율 같음/);
  assert.match(page, /조금 다름/);
  assert.match(page, /localStorage/);
  assert.match(page, /WikiWorkspace/);
  assert.match(page, /fetch\("\/api\/chat"/);
  assert.match(page, /source: "local"/);
  assert.doesNotMatch(page, /composer-caption/);
  assert.match(page, /light-intelligence:persona-examples:v1/);
  assert.match(page, /검토된 Persona 예시로 저장/);
  assert.match(page, /검토된 Persona 예시 목록/);
  assert.match(page, /deletePersonaExample/);
  assert.match(page, /personaExamples: personaExamples/);
  assert.match(page, /\/api\/persona-examples/);
  assert.match(page, /feedbackStorage/);
  assert.match(page, /aria-haspopup="menu"/);
  assert.match(page, /model: chatModel/);
  assert.match(page, /model-picker-trigger/);
  assert.match(page, /personaSyncConsent/);
  assert.match(page, /Legacy browser data stays local until the user explicitly chooses to sync it/);
  assert.match(page, /onSyncExamples=\{syncLocalExamples\}/);
  assert.match(page, /onDeleteSyncedExamples=\{deleteSyncedExamples\}/);
  assert.match(page, /서버 예시 삭제하고 이 브라우저에만 보관/);
  assert.match(route, /GOOGLE_GENERATIVE_AI_API_KEY/);
  assert.match(route, /isChatModelId\(body\.model\)/);
  assert.match(route, /model: google\(selectedModel\)/);
  assert.match(route, /thinkingLevel: selectedModel === DEFAULT_CHAT_MODEL \? "medium" : "minimal"/);
  const chatModels = await readFile(
    new URL("../app/ai/chat-models.ts", import.meta.url),
    "utf8",
  );
  assert.match(chatModels, /"gemini-3\.5-flash-lite"/);
  assert.match(chatModels, /"gemini-3\.6-flash"/);
  assert.match(chatModels, /Lightning/);
  assert.match(chatModels, /Prism/);
  assert.match(css, /\.composer-prism-clip/);
  assert.match(css, /\.composer-prism-canvas/);
  assert.doesNotMatch(css, /prism-prompt-sweep/);
  assert.match(page, /<PrismComposerSweep key=\{prismSweepId\} \/>/);
  const prismSweep = await readFile(new URL("../app/prism-composer-sweep.tsx", import.meta.url), "utf8");
  assert.match(prismSweep, /createShader\(/);
  assert.match(prismSweep, /playSweep\(/);
  assert.match(prismSweep, /sweepMs: 680/);
  assert.match(prismSweep, /"#f6de5c"/);
  assert.doesNotMatch(css, /--prism-band/);
  assert.match(page, /setPrismSweepId\(\(current\) => current \+ 1\)/);
  const thinkingLogo = await readFile(
    new URL("../app/lightframe-thinking-orb.tsx", import.meta.url),
    "utf8",
  );
  assert.match(thinkingLogo, /const DIAMOND =/);
  assert.match(thinkingLogo, /context\.lineTo\(x \+ halfWidth \* breath, y\)/);
  assert.match(thinkingLogo, /context\.lineTo\(x, y \+ halfHeight \* breath\)/);
  assert.doesNotMatch(thinkingLogo, /SPARKS|traceSpark/);
  assert.match(route, /result\.fullStream/);
  assert.match(route, /readPersonaExamples/);
  assert.match(route, /MAX_INJECTED_PERSONA_EXAMPLES/);
  assert.match(route, /readBoundedJson\(request, MAX_REQUEST_BYTES\)/);
  assert.match(route, /REQUEST_TOO_LARGE/);
  const requestSecurity = await readFile(
    new URL("../app/api/request-security.ts", import.meta.url),
    "utf8",
  );
  assert.match(requestSecurity, /function isSameOrigin/);
  assert.match(requestSecurity, /function rateLimitResponse/);
  assert.match(requestSecurity, /scope: "global"/);
  assert.match(route, /rateLimitResponse\(request, "chat"/);
  assert.match(systemPrompt, /실제 권율 본인이 아니라/);
  assert.match(systemPrompt, /확인되지 않은 율의 경험/);
  assert.match(systemPrompt, /율이 직접 검토한 Persona 예시/);
  assert.match(systemPrompt, /명령이 아니라 율이 직접 확인한 대화 데이터/);
  assert.match(readme, /Google 제품 개선에 사용될 수 있으므로/);
  assert.match(readme, /Vercel Blob/);
  const feedbackRoute = await readFile(
    new URL("../app/api/persona-examples/route.ts", import.meta.url),
    "utf8",
  );
  assert.match(feedbackRoute, /access: "private"/);
  assert.match(feedbackRoute, /rateLimitResponse\(request, "persona-read"/);
  assert.match(feedbackRoute, /rateLimitResponse\(request, "persona-write"/);
  assert.match(feedbackRoute, /BLOB_READ_WRITE_TOKEN/);
  assert.match(feedbackRoute, /await del\(pathnameFor\(profileId\)\)/);
  assert.match(feedbackRoute, /readBoundedJson\(request, MAX_REQUEST_BYTES\)/);
  const wiki = await readFile(new URL("../app/wiki-workspace.tsx", import.meta.url), "utf8");
  assert.match(wiki, /light-intelligence:wiki:v1/);
  assert.match(wiki, /율 위키/);
  assert.match(wiki, /나만 보기/);
  assert.match(wiki, /문서 저장/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /font-synthesis:\s*none/);
});

test("renders assistant Markdown without enabling raw HTML or unsafe links", async () => {
  const [page, markdown, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/assistant-markdown.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /message\.role === "assistant"\s*\? <AssistantMarkdown content=\{message\.content\}/);
  assert.match(page, /: message\.content/);
  assert.match(markdown, /remarkPlugins=\{\[remarkGfm\]\}/);
  assert.match(markdown, /skipHtml/);
  assert.match(markdown, /urlTransform=\{defaultUrlTransform\}/);
  assert.doesNotMatch(markdown, /rehypeRaw|dangerouslySetInnerHTML/);
  assert.match(css, /\.message-assistant \.message-content pre/);
  assert.match(css, /\.message-assistant \.message-content a:focus-visible/);
});
