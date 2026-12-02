import { authOrigin, handleAuth } from "./adminAuth.ts";

export async function csrfForPage(cookie: string | undefined) {
  const response = await handleAuth(new Request(`${authOrigin()}/api/auth/csrf`, {
    headers: cookie ? { cookie } : {},
  }));
  if (!response.ok) throw new Error("Unable to initialize the administrator form.");
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || !("csrfToken" in result) ||
      typeof result.csrfToken !== "string" || !/^[a-f0-9]{64}$/.test(result.csrfToken)) {
    throw new Error("Unable to initialize the administrator form.");
  }
  return { token: result.csrfToken, cookies: response.headers.getSetCookie() };
}

export function adminPage(title: string, content: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | GULF NET</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f9f8;color:#102a32;font:16px/1.5 "DM Sans",Arial,sans-serif}a{color:inherit}header{height:78px;background:#f7f9f8;border-bottom:1px solid #dfe8e5;display:flex;align-items:center;padding:0 max(24px,calc((100vw - 1200px)/2))}.brand{text-decoration:none;display:flex;flex-direction:column;line-height:1}.brand strong{font:800 21px Arial,sans-serif;letter-spacing:-.05em}.brand small{font-size:7px;letter-spacing:.13em;margin-top:4px}main{max-width:620px;margin:9vh auto;padding:0 24px}.eyebrow{font-size:11px;font-weight:700;letter-spacing:.14em;color:#138c69}.eyebrow:before{content:"";display:inline-block;width:25px;height:2px;background:#20b988;vertical-align:middle;margin-right:9px}h1{font:700 clamp(30px,5vw,45px)/1.1 Arial,sans-serif;letter-spacing:-.04em;margin:15px 0}p{color:#64777b}.card{background:white;border:1px solid #dfe8e5;padding:32px;margin-top:28px;box-shadow:0 12px 36px #071a2308}.card h2{margin:0 0 8px;font-size:20px}label{display:block;font-size:13px;font-weight:700;margin:18px 0 7px}input{width:100%;border:1px solid #cbd9d5;padding:12px;font:inherit;color:#102a32}button,.button{display:inline-block;border:0;background:#071a23;color:white;font:700 13px Arial,sans-serif;padding:14px 20px;cursor:pointer;text-decoration:none;margin-top:22px}button:hover,.button:hover{background:#0c2530}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #20b988;outline-offset:3px}.message{border-left:3px solid #b53b34;background:#fff2f0;padding:12px;color:#7a2520;font-size:14px}.help{font-size:13px}.back{display:inline-block;margin-top:24px;color:#64777b;font-size:13px}@media(max-width:600px){main{margin:5vh auto}.card{padding:22px}header{height:70px}}
</style></head><body><header><a class="brand" href="/"><strong>GULF NET</strong><small>NETWORKING SOLUTION</small></a></header><main><div class="eyebrow">PRIVATE ADMINISTRATION</div>${content}</main></body></html>`;
}
