import assert from "node:assert/strict";
import { request } from "node:http";
import { test } from "node:test";
import { createServer } from "vite";
import { solutions } from "../src/data/solutions.ts";

test("Vite development server handles contact requests without a Vercel deployment", async () => {
  const previousKey = process.env.RESEND_API_KEY;
  const originalFetch = globalThis.fetch;
  process.env.RESEND_API_KEY = "test-key";
  const sent = [];
  globalThis.fetch = async (url, options) => {
    if (String(url).includes("supabase")) return Response.json({}, { status: 201 });
    sent.push(JSON.parse(options.body));
    return Response.json({ id: "test-message" });
  };
  const server = await createServer({
    logLevel: "silent",
    server: { host: "127.0.0.1", port: 0, hmr: false },
  });
  try {
    await server.listen();
    const port = server.httpServer.address().port;
    const post = (body) =>
      new Promise((resolve, reject) => {
        const req = request(
          {
            host: "127.0.0.1",
            port,
            path: "/api/contact",
            method: "POST",
            headers: { "content-type": "application/json" },
          },
          (res) => {
            let content = "";
            res.on("data", (chunk) => {
              content += chunk;
            });
            res.on("end", () => resolve({ status: res.statusCode, content }));
          },
        );
        req.on("error", reject);
        req.end(body);
      });

    assert.equal((await post("{")).status, 400);
    assert.equal((await post("{}")).status, 400);
    assert.equal((await post(JSON.stringify({ message: "x".repeat(65537) }))).status, 413);
    const response = await post(
      JSON.stringify({
        name: "Test Visitor",
        company: "",
        email: "visitor@example.com",
        phone: "",
        service: solutions[0].title,
        message: "Please contact me.",
      }),
    );
    assert.equal(response.status, 200);
    assert.equal(JSON.parse(response.content).message, "Enquiry submitted.");
    assert.equal(sent.length, 2);
    assert.equal(sent[0].to, "info@gulf-net.com");
    assert.equal(sent[1].to, "visitor@example.com");
    assert.equal(JSON.parse(response.content).confirmationAccepted, true);
  } finally {
    await server.close();
    globalThis.fetch = originalFetch;
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
  }
});
