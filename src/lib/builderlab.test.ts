import { describe, expect, it, vi } from "vitest";
import { connectBuilderlab, type Buzz } from "./builderlab";
import { createLane } from "./board";
import { KIND_GIT_ISSUE, KIND_REPO_ANNOUNCEMENT } from "./kinds";

const origin = "https://buzz.nothropic.com";
const viewer = "a".repeat(64);
const eventId = "b".repeat(64);
const pairing = { status: "accepted", pubkey: viewer, relays: ["wss://buzz.nothropic.com/"] };

function setup() {
  const account = {
    status: "signed-in", revision: "one",
    authority: { id: "bb-public", identityOrigin: "https://app.builderlab.xyz", apiBasePath: "/api/goose/" },
  };
  const channelId = "12345678-1234-4789-8901-123456789abc";
  const session = {
    channels: { channelIdentity: () => true },
    channelCreation: { available: true, create: vi.fn(async () => channelId) },
    channelWrites: { addAgents: vi.fn(async (): Promise<string[]> => []) },
  };
  const community = { origin, viewer, status: "ready", session };
  const request = vi.fn(async () => ({
    status: 200, body: JSON.stringify({ identity: { pubkey_hex: viewer } }),
  }));
  const signIn = vi.fn(async () => {
    account.status = "signed-in";
    return account;
  });
  const calls: string[] = [];
  const inputs: unknown[] = [];
  const responses: Record<string, unknown> = {
    pairings: [pairing], pair: {}, query: [], publish: { accepted: true, event_id: eventId },
  };
  const subscribe = () => () => {};
  const buzz: Buzz = {
    relay: { snapshot: () => community, subscribe },
    federatedIdentity: { snapshot: () => ({ ...account }), signIn, subscribe, request },
    host: {
      async spawn(id, { onStdout }) {
        calls.push(id);
        const result = JSON.stringify(responses[id]);
        onStdout(result.slice(0, 5));
        onStdout(result.slice(5));
        if (id === "pair") responses.pairings = [pairing];
        return {
          async end(text) { inputs.push(JSON.parse(text)); },
          exited: Promise.resolve(0),
          async kill() {},
        };
      },
    },
  };
  const controller = new AbortController();
  const connect = () => connectBuilderlab(buzz, origin, controller.signal, () => {});
  return { connect, buzz, account, community, request, signIn, controller, calls, inputs, responses, session, channelId };
}

describe("Builderlab swimlanes", () => {
  it("uses Buzz to create and staff an open channel, then uses the CLI for Canvas and dispatch", async () => {
    const test = setup();
    const relay = await test.connect();
    const agent = "c".repeat(64);
    const result = await createLane(relay, "迭代计划", "看板", "https://github.com/acme/widgets",
      [agent], null, undefined, agent, "bot");
    expect(result).toBeUndefined();
    expect(test.session.channelCreation.create).toHaveBeenCalledExactlyOnceWith({
      name: "迭代计划", description: "看板\n\nGitHub: https://github.com/acme/widgets\nSync agent: " + agent,
      visibility: "open", labels: ["buzzboard"],
    });
    expect(test.session.channelWrites.addAgents).toHaveBeenCalledExactlyOnceWith(
      test.channelId, [agent], expect.any(Function));
    expect(test.inputs).toMatchObject([
      [{ kinds: [40100], "#h": [test.channelId] }],
      { kind: 40100, content: expect.stringContaining("buzz://plugin?id=local.buzzboard") },
      { kind: 9, content: expect.stringContaining("buzzboard-" + test.channelId) },
    ]);
  });

  it("checks community capabilities, pairing and identity before creating a channel", async () => {
    const test = setup();
    const relay = await test.connect();
    const create = () => createLane(relay, "Lane", "", "", [], null);
    test.community.status = "connecting";
    await expect(create()).rejects.toThrow(/Reconnect/);
    test.community.status = "ready";
    test.session.channels.channelIdentity = () => false;
    await expect(create()).rejects.toThrow(/labeled channels/);
    test.session.channels.channelIdentity = () => true;
    test.responses.pairings = [];
    await expect(create()).rejects.toThrow(/expired/);
    test.responses.pairings = [pairing];
    test.account.revision = "new account";
    await expect(create()).rejects.toThrow(/changed/);
    expect(test.session.channelCreation.create).not.toHaveBeenCalled();
    expect(test.calls).not.toContain("publish");
  });

  it("reports a committed lane when later steps fail and skips unconfirmed agent dispatch", async () => {
    const test = setup();
    const relay = await test.connect();
    const agent = "c".repeat(64);
    test.responses.publish = { accepted: false };
    test.session.channelWrites.addAgents.mockResolvedValueOnce([agent]);
    const warning = await createLane(relay, "Lane", "", "https://github.com/acme/widgets", [], null, undefined, agent);
    expect(warning).toMatch(/Created .*Canvas.*pending approval/);
    expect(test.session.channelCreation.create).toHaveBeenCalledOnce();
    expect(test.calls.filter(call => call === "publish")).toHaveLength(1);
  });
});

describe("Builderlab desktop sign-in", () => {
  it("starts the native login and confirms a first-time CLI pairing", async () => {
    const test = setup();
    test.account.status = "signed-out";
    test.responses.pairings = [];
    const relay = await test.connect();
    expect(test.signIn).toHaveBeenCalledOnce();
    expect(test.request).toHaveBeenCalledWith({
      path: "/api/goose/v1/buzz/nostr-identities/current", method: "POST", body: "{}",
      headers: { Origin: "https://app.builderlab.xyz", "Content-Type": "application/json" },
    });
    expect(test.calls).toEqual(["pairings", "pair", "pairings"]);
    expect(relay.pubkey).toBe(viewer);
  });

  it("reuses the shared login and submits unsigned templates over stdin", async () => {
    const test = setup();
    const relay = await test.connect();
    const filters = [{ kinds: [KIND_GIT_ISSUE] }];
    await expect(relay.query(filters)).resolves.toEqual([]);
    const content = "完成登录 🐝";
    const tags = [["subject", "A card"]];
    await expect(relay.publish(KIND_GIT_ISSUE, tags, content)).resolves.toBe(eventId);
    expect(test.signIn).not.toHaveBeenCalled();
    expect(test.calls).toEqual(["pairings", "query", "pairings", "publish"]);
    expect(test.inputs).toEqual([filters, { kind: KIND_GIT_ISSUE, tags, content }]);
  });

  it("stops when the user cancels the browser login", async () => {
    const test = setup();
    test.account.status = "signed-out";
    test.signIn.mockResolvedValueOnce(test.account);
    await expect(test.connect()).rejects.toThrow(/canceled/);
    expect(test.request).not.toHaveBeenCalled();
    expect(test.calls).toEqual([]);
  });

  it("waits for the desktop to deliver the new signed-in session", async () => {
    const test = setup();
    test.account.status = "signed-out";
    const next = { ...test.account, status: "signed-in", revision: "two" };
    test.signIn.mockResolvedValueOnce(next);
    const unsubscribe = vi.fn();
    const subscribe = vi.fn((_listener: () => void) => unsubscribe);
    test.buzz.federatedIdentity.subscribe = subscribe;
    const login = test.connect();
    await vi.waitFor(() => expect(subscribe).toHaveBeenCalledOnce());
    const notify = subscribe.mock.calls[0][0];
    test.account.status = "signing-in";
    notify();
    expect(test.request).not.toHaveBeenCalled();
    Object.assign(test.account, next);
    notify();
    await expect(login).resolves.toMatchObject({ pubkey: viewer });
    expect(unsubscribe).toHaveBeenCalledOnce();
  });

  it("only asks to pair after the desktop links a new login", async () => {
    vi.useFakeTimers();
    try {
      const test = setup();
      test.account.status = "signed-out";
      test.responses.pairings = [];
      test.request.mockResolvedValueOnce({
        status: 404, body: JSON.stringify({ error: { setup_needed: true } }),
      });
      const login = test.connect();
      await vi.advanceTimersByTimeAsync(500);
      expect(test.calls).toEqual([]);
      await vi.advanceTimersByTimeAsync(1000);
      await expect(login).resolves.toMatchObject({ pubkey: viewer });
      expect(test.calls).toEqual(["pairings", "pair", "pairings"]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not reprompt for an unconfirmed pairing or a rejected request", async () => {
    const test = setup();
    test.responses.pairings = [{ ...pairing, status: "rate limited" }];
    await expect(test.connect()).rejects.toThrow(/verify the existing/);
    test.responses.pairings = [];
    const spawn = test.buzz.host.spawn;
    test.buzz.host.spawn = async (id, options) => {
      const proc = await spawn(id, options);
      return id === "pair" ? { ...proc, exited: Promise.resolve(3) } : proc;
    };
    await expect(test.connect()).rejects.toThrow(/Pairing canceled/);
    expect(test.calls).toEqual(["pairings", "pairings", "pair"]);
  });

  it("refuses access if the account link changes during approval", async () => {
    const test = setup();
    test.responses.pairings = [];
    test.request.mockResolvedValueOnce({
      status: 200, body: JSON.stringify({ identity: { pubkey_hex: viewer } }),
    }).mockResolvedValueOnce({
      status: 200, body: JSON.stringify({ identity: { pubkey_hex: "f".repeat(64) } }),
    });
    await expect(test.connect()).rejects.toThrow(/Link this Buzz identity/);
    expect(test.calls).toEqual(["pairings", "pair", "pairings"]);
  });

  it("refuses an unrelated community or identity before starting a process", async () => {
    const test = setup();
    test.community.origin = origin + ".example";
    await expect(test.connect()).rejects.toThrow(/Nothropic/);
    test.community.origin = origin;
    test.request.mockResolvedValueOnce({
      status: 200, body: JSON.stringify({ identity: { pubkey_hex: "f".repeat(64) } }),
    });
    await expect(test.connect()).rejects.toThrow(/Link this Buzz identity/);
    expect(test.calls).toEqual([]);
  });

  it("does not replace an active CLI pairing for another community or key", async () => {
    const test = setup();
    test.responses.pairings = [{ ...pairing, relays: ["wss://another.example"] }];
    await expect(test.connect()).rejects.toThrow(/another community/);
    test.responses.pairings = [{ ...pairing, pubkey: "f".repeat(64) }];
    await expect(test.connect()).rejects.toThrow(/Another Buzz identity/);
    expect(test.calls).toEqual(["pairings", "pairings"]);
  });

  it("discards data received after sign-out and rejects delayed writes", async () => {
    const test = setup();
    const relay = await test.connect();
    const pending = relay.query([]);
    test.account.revision = "two";
    await expect(pending).rejects.toThrow(/changed/);
    expect(relay.current()).toBe(false);
    await expect(relay.publish(KIND_GIT_ISSUE, [], "")).rejects.toThrow(/changed/);
    expect(test.calls).not.toContain("publish");
  });

  it("rejects unsupported events, revoked pairings and failed receipts", async () => {
    const test = setup();
    const relay = await test.connect();
    await expect(relay.publish(KIND_REPO_ANNOUNCEMENT, [], "")).rejects.toThrow(/private key/);
    test.responses.pairings = [];
    await expect(relay.publish(KIND_GIT_ISSUE, [], "")).rejects.toThrow(/expired/);
    expect(test.calls).not.toContain("publish");
    test.responses.pairings = [pairing];
    test.responses.publish = { accepted: false, event_id: eventId };
    await expect(relay.publish(KIND_GIT_ISSUE, [], "")).rejects.toThrow(/confirm/);
  });

  it("stops a pending CLI approval when the page closes", async () => {
    const test = setup();
    test.responses.pairings = [];
    const spawn = test.buzz.host.spawn;
    const kill = vi.fn();
    test.buzz.host.spawn = async (id, options) => {
      if (id !== "pair") return spawn(id, options);
      const exited = new Promise<null>(resolve => kill.mockImplementation(async () => resolve(null)));
      return { exited, kill, async end() {} };
    };
    const login = test.connect();
    await vi.waitFor(() => expect(kill.getMockImplementation()).toBeDefined());
    test.controller.abort();
    await expect(login).rejects.toMatchObject({ name: "AbortError" });
    expect(kill).toHaveBeenCalled();
  });
});
