import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { globSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";
import ts from "typescript";

test("the Vercel function loads its explicitly included TypeScript dependencies", async () => {
  const config = JSON.parse(await readFile("vercel.json", "utf8"));
  const included = globSync(config.functions["api/contact.ts"].includeFiles).map((file) =>
    file.replaceAll("\\", "/"),
  );
  assert.deepEqual(included.sort(), [
    "src/data/solutions.ts",
    "src/server/adminAuth.ts",
    "src/server/confirmationEmail.ts",
    "src/server/enquiries.ts",
  ]);

  const directory = await mkdtemp(path.join(process.cwd(), ".vercel-runtime-test-"));
  try {
    for (const file of included) {
      const target = path.join(directory, file);
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(file, target);
    }
    const source = await readFile("api/contact.ts", "utf8");
    const compiled = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
    }).outputText;
    await mkdir(path.join(directory, "api"));
    const entry = path.join(directory, "api", "contact.js");
    await writeFile(entry, compiled);
    const { default: handler } = await import(pathToFileURL(entry).href);
    const res = {
      statusCode: 0,
      setHeader() {},
      end(value) {
        this.body = JSON.parse(value);
      },
    };
    await handler(
      { method: "POST", headers: { "content-type": "application/json" }, body: {} },
      res,
    );
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, "Please check your enquiry and try again.");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("the analytics function packages its server dependencies and rejects anonymous requests", async () => {
  const config = JSON.parse(await readFile("vercel.json", "utf8"));
  const included = globSync(config.functions["api/admin*.ts"].includeFiles).map((file) =>
    file.replaceAll("\\", "/"),
  );
  assert.deepEqual(included.sort(), [
    "src/server/adminAuth.ts",
    "src/server/adminDashboard.ts",
    "src/server/adminLayout.ts",
    "src/server/analyticsReports.ts",
    "src/server/enquiries.ts",
  ]);
  const directory = await mkdtemp(path.join(process.cwd(), ".vercel-runtime-test-"));
  try {
    for (const file of included) {
      const target = path.join(directory, file);
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(file, target);
    }
    const source = await readFile("api/admin-analytics.ts", "utf8");
    const compiled = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
    }).outputText;
    await mkdir(path.join(directory, "api"));
    const entry = path.join(directory, "api", "admin-analytics.js");
    await writeFile(entry, compiled);
    const { default: handler } = await import(pathToFileURL(entry).href);
    const res = {
      statusCode: 0,
      setHeader() {},
      end(value) { this.body = JSON.parse(value); },
    };
    await handler({ method: "GET", headers: {}, url: "/api/admin/analytics/overview?startDate=2025-01-01&endDate=2025-01-02" }, res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.error.code, "unauthenticated");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
