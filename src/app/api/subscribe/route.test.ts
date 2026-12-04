// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(new Request("http://soten.test/api/subscribe", {
    method: "POST", headers: { host: "soten.test", origin: "http://soten.test", "x-real-ip": String(Math.random()), ...headers }, body: JSON.stringify(body),
  }));
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
const configure = () => { vi.stubEnv("KIT_API_KEY", "k"); vi.stubEnv("KIT_FORM_ID", "7"); };

describe("POST /api/subscribe", () => {
  it("rejects bad email", async () => expect((await post({ email: "no" })).status).toBe(400));
  it("rejects other origins", async () =>
    expect((await post({ email: "a@b.co" }, { origin: "https://evil.test" })).status).toBe(403));
  it("limits repeat requests from one address", async () => {
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await post({ email: "no" }, { "x-real-ip": "1.1.1.1" })).status);
    expect(codes).toEqual([400, 400, 400, 400, 400, 429]);
  });
  it("says unavailable rather than losing the email", async () => {
    vi.stubEnv("KIT_API_KEY", ""); expect((await post({ email: "a@b.co" })).status).toBe(503);
  });
  it("drops bots without calling Kit", async () => {
    configure(); const f = vi.fn(); vi.stubGlobal("fetch", f);
    expect((await post({ email: "a@b.co", company: "x" })).status).toBe(200);
    expect(f).not.toHaveBeenCalled();
  });
  it("creates then adds to the form", async () => {
    configure(); const f = vi.fn().mockResolvedValue(new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", f);
    expect((await post({ email: "a@b.co" })).status).toBe(200);
    expect(f.mock.calls.map((c) => c[0])).toEqual([
      "https://api.kit.com/v4/subscribers", "https://api.kit.com/v4/forms/7/subscribers"]);
  });
  it("reports Kit failure", async () => {
    configure(); vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 500 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await post({ email: "a@b.co" })).status).toBe(502);
  });
});
