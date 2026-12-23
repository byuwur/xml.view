/*
 * File: __tests__/rendering.cjs
 * Desc: Bounded, offline checks for the public XML renderer contract.
 * Deps: node:assert/strict, node:path, node:test, playwright.
 * Copyright (c) 2026 Andrés Trujillo [Mateus] @byUwUr
 */
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { chromium, firefox, webkit } = require("playwright");
const engine = process.env.BROWSER_ENGINE || "chromium";
assert.ok(["chromium", "firefox", "webkit"].includes(engine), "Unsupported BROWSER_ENGINE");

test("XML library", { timeout: 30000 }, async (t) => {
  const browser = await { chromium, firefox, webkit }[engine].launch({
    timeout: 10000,
    ...(engine === "chromium" ? { channel: process.env.BROWSER_CHANNEL, executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {})
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Load authored files directly; CDN availability is not part of this contract.
  await page.route("**/*", (route) => route.abort());
  // ===== BROWSER FIXTURE =====
  await page.setContent(/* HTML */ `
    <!doctype html>
    <meta charset="UTF-8" />
    <div id="viewer"></div>
  `);
  await page.addStyleTag({ path: path.join(__dirname, "../xml.css") });
  await page.addScriptTag({ path: path.join(__dirname, "../xml.js") });
  await page.evaluate(() => {
    window.root = document.getElementById("viewer");
  });

  // ===== RENDERING BEHAVIOR =====
  await t.test("renders nested XML and decoded values", async () => {
    assert.equal(
      await page.evaluate(
        () =>
          byXMLviewer(root, '<root><item id="one">value &amp; more</item></root>', {
            animations: false
          }).ready
      ),
      true
    );
    assert.match(await page.locator(".byXMLtree").textContent(), /item/);
    assert.match(await page.locator(".byXMLtree").textContent(), /value & more/);
  });

  await t.test("reports singular and empty search results", async () => {
    await page.evaluate(() => byXMLviewer(root, "<fruit>pear</fruit>", { search: true }).ready);
    const search = page.getByRole("searchbox");
    const status = page.locator('#viewer[aria-busy="false"] .byVIEWstatus');
    await search.fill("pear");
    assert.equal(await status.textContent(), "1 matching node");
    await search.fill("absent");
    assert.equal(await status.textContent(), "0 matching nodes");
  });

  await t.test("rejects malformed XML and DTDs, and keeps markup inert", async () => {
    const result = await page.evaluate(async () => {
      const malformed = await byXMLviewer(root, "<a><b></a>").ready;
      const dtd = await byXMLviewer(root, '<!DOCTYPE r [<!ENTITY x SYSTEM "https://invalid.test/secret">]><r>&x;</r>').ready;
      await byXMLviewer(root, '<r><img src="x" onerror="window.injected=1"/><script>window.injected=1</script></r>').ready;
      return {
        malformed,
        dtd,
        elements: root.querySelectorAll("img, script").length,
        injected: Boolean(window.injected)
      };
    });
    assert.deepEqual(result, { malformed: false, dtd: false, elements: 0, injected: false });
  });

  await t.test("replacement and disposal respect the current instance", async () => {
    const result = await page.evaluate(async () => {
      const old = byXMLviewer(root, "<old/>");
      await old.ready;
      const current = byXMLviewer(root, "<current/>");
      const ready = await current.ready;
      old.destroy();
      const preserved = root.textContent.includes("current");
      current.destroy();
      return { ready, preserved, empty: root.childNodes.length === 0 };
    });
    assert.deepEqual(result, { ready: true, preserved: true, empty: true });
  });

  await t.test("loads a source URL through the public API", async () => {
    const url = "https://files.test/sample";
    await page.route(url, (route) =>
      route.fulfill({
        contentType: "text/plain",
        headers: { "Access-Control-Allow-Origin": "*" },
        body: "<item>example-file</item>"
      })
    );
    const displayed = await page.evaluate(async (url) => {
      const viewer = byXMLviewer(root, url);
      const copy = root.querySelector(".byVIEWcopy");
      if (!copy.disabled) throw new Error("Copy enabled before loading");
      const ready = await viewer.ready;
      if (copy.disabled) throw new Error("Copy disabled after loading");
      return ready && root.textContent;
    }, url);
    assert.match(displayed, /example-file/);
  });

  await t.test("copy stays unavailable after a failed load and a toolbar rebuild", async () => {
    const url = "https://files.test/missing";
    await page.route(url, (route) => route.fulfill({ status: 404, headers: { "Access-Control-Allow-Origin": "*" } }));
    const ready = await page.evaluate(async (url) => {
      const viewer = byXMLviewer(root, url, { copyButton: false });
      const result = await viewer.ready;
      viewer.setOptions({ copyButton: true });
      return result;
    }, url);
    assert.equal(ready, false);
    assert.equal(await page.locator(".byVIEWcopy").isDisabled(), true);
  });

  await t.test("ordinary XHTML parsererror elements remain document content", async () => {
    const xml = '<r><parsererror xmlns="http://www.w3.org/1999/xhtml">ordinary text</parsererror></r>';
    assert.equal(await page.evaluate((xml) => byXMLviewer(root, xml).ready, xml), true);
    assert.match(await page.locator(".byXMLtree").textContent(), /ordinary text/);
  });

  await t.test("clearing search restores the reader's collapsed branches", async () => {
    await page.evaluate(() => byXMLviewer(root, "<root><name>alpha</name><other>beta</other></root>", { search: true, collapsed: false }).ready);
    const branch = page.locator("details").nth(1);
    await branch.evaluate((entry) => {
      entry.open = false;
    });
    const search = page.getByRole("searchbox");
    for (const query of ["alpha", "alp", ""]) {
      await search.fill(query);
      await page.waitForSelector('#viewer[aria-busy="false"]');
      assert.equal(await branch.evaluate((entry) => entry.open), Boolean(query));
    }
  });

  assert.deepEqual(errors, [], "No uncaught browser errors");
});
