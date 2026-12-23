import { KIND_CANVAS, KIND_GIT_ISSUE, KIND_STREAM_MESSAGE, LANE_LABEL, STATUS_KINDS } from "./kinds";
import type { BoardRelay } from "./relay";

type IdentitySnapshot = {
  status: string;
  revision: string;
  authority: { id: string; identityOrigin: string; apiBasePath: string } | null;
};
type Community = {
  viewer?: string;
  origin?: string;
  status?: string;
  cached?: boolean;
  session?: {
    channels: { channelIdentity?(): boolean | undefined };
    channelCreation: {
      available: boolean;
      create(input: {
        name: string; description: string; visibility: "open"; labels: string[];
      }): Promise<string>;
    };
    channelWrites: {
      addAgents(id: string, keys: string[], active: () => boolean): Promise<readonly string[]>;
    };
  };
};
interface Service<T> {
  snapshot(): T;
  subscribe(listener: () => void): () => void;
}

export type Buzz = {
  federatedIdentity: Service<IdentitySnapshot> & {
    signIn(): Promise<IdentitySnapshot>;
    cancelSignIn?(): Promise<void>;
    request(input: {
      path: string; method: "POST"; headers: Record<string, string>; body: string;
    }): Promise<{ status: number; body: string }>;
  };
  relay: Service<Community>;
  host: {
    spawn(id: string, options: { onStdout(chunk: string): void }): Promise<{
      end(input: string): Promise<void>;
      exited: Promise<number | null>;
      kill(): Promise<void>;
    }>;
  };
};

const identityPath = "/api/goose/v1/buzz/nostr-identities/current";
const hexId = /^[0-9a-f]{64}$/;
const allowedWrites = [KIND_GIT_ISSUE, KIND_STREAM_MESSAGE, KIND_CANVAS, ...STATUS_KINDS];
const changed = "Your Buzz identity or community changed. Sign in again.";

type Operation = "pairings" | "pair" | "query" | "publish";
type Pairing = { status: string; relays: string[]; pubkey: string };

// Native sign-in can return just before its session reaches the plugin.
async function signIn(identity: Buzz["federatedIdentity"], signal: AbortSignal) {
  const previous = identity.snapshot().revision;
  const cancel = () => {
    if (identity.snapshot().status === "signing-in") void identity.cancelSignIn?.().catch(() => {});
  };
  signal.addEventListener("abort", cancel, { once: true });
  let result: IdentitySnapshot;
  try {
    result = await identity.signIn();
  } finally {
    signal.removeEventListener("abort", cancel);
  }
  signal.throwIfAborted();
  if (result.status !== "signed-in") throw new Error("Builderlab sign-in canceled or expired. Try again.");
  if (identity.snapshot().revision === result.revision) return;
  await new Promise<void>((resolve, reject) => {
    function check() {
      const now = identity.snapshot();
      if (!signal.aborted && now.revision !== result.revision &&
          (now.status === "signing-in" || now.revision === previous)) return;
      clearTimeout(timeout);
      stop();
      signal.removeEventListener("abort", check);
      if (!signal.aborted && now.status === "signed-in" && now.revision === result.revision) resolve();
      else reject(new Error(changed));
    }
    const stop = identity.subscribe(check);
    const timeout = setTimeout(() => {
      stop();
      signal.removeEventListener("abort", check);
      reject(new Error("Buzz is still syncing your sign-in. Try again."));
    }, 10000);
    signal.addEventListener("abort", check, { once: true });
    check();
  });
}

// Each process has fixed arguments in the manifest. Card text and filters go over stdin.
async function run(buzz: Buzz, operation: Operation, signal: AbortSignal, input?: unknown) {
  signal.throwIfAborted();
  let output = "";
  const process = await buzz.host.spawn(operation, {
    onStdout(chunk) { output += chunk; },
  });
  const stop = () => void process.kill().catch(() => {});
  signal.addEventListener("abort", stop, { once: true });
  const timeout = setTimeout(stop, operation === "pair" ? 130000 : 30000);
  try {
    signal.throwIfAborted();
    if (input !== undefined) await process.end(JSON.stringify(input));
    const status = await process.exited;
    signal.throwIfAborted();
    if (status !== 0) {
      if (operation === "pair") throw new Error("Pairing canceled or expired. Try again in Buzz.");
      if (operation === "pairings") throw new Error("Could not check CLI pairings. Use Buzz Desktop on macOS or Linux with an available keychain.");
      if (operation === "publish") throw new Error("Could not confirm the change. Refresh before retrying.");
      throw new Error("Buzz could not read the community. Check your connection and desktop pairing.");
    }
    return JSON.parse(output);
  } catch (error) {
    stop();
    if (error instanceof SyntaxError) throw new Error("Unexpected response from the Buzz CLI.");
    throw error;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", stop);
  }
}

function matchesRelay(origin: string | undefined, relayUrl: string) {
  return origin?.replace(/^wss:/, "https:").replace(/\/$/, "") === relayUrl;
}

export async function connectBuilderlab(
  buzz: Buzz, relayUrl: string, signal: AbortSignal, progress: (message: string) => void,
): Promise<BoardRelay & { current(): boolean }> {
  signal.throwIfAborted();
  const identity = buzz.federatedIdentity;
  const initial = identity?.snapshot();
  if (!initial || initial.authority?.id !== "bb-public" ||
      initial.authority.identityOrigin !== "https://app.builderlab.xyz" ||
      initial.authority.apiBasePath !== "/api/goose/" || !buzz.host.spawn) {
    throw new Error("Open Buzz Desktop with Builderlab enabled, or use a private key.");
  }
  const { origin, viewer } = buzz.relay.snapshot();
  if (!matchesRelay(origin, relayUrl) || !viewer || !hexId.test(viewer)) {
    throw new Error("Open the Nothropic community in Buzz, then try again.");
  }
  if (initial.status === "signing-in" || initial.status === "restoring") {
    throw new Error("Wait for Buzz to finish signing in, then try again.");
  }
  if (initial.status !== "signed-in") {
    progress("Finish signing in to Builderlab in your browser…");
    await signIn(identity, signal);
  }
  signal.throwIfAborted();
  const snapshot = identity.snapshot();
  if (snapshot.status !== "signed-in" || snapshot.authority?.id !== initial.authority.id) {
    throw new Error("Builderlab sign-in canceled or expired. Try again.");
  }
  function current() {
    const now = identity.snapshot();
    const active = buzz.relay.snapshot();
    return !signal.aborted && now.status === "signed-in" && now.revision === snapshot.revision &&
      active.viewer === viewer && matchesRelay(active.origin, relayUrl);
  }
  function check() {
    signal.throwIfAborted();
    if (!current()) throw new Error(changed);
  }

  async function verifyAccount(retries = 0): Promise<void> {
    check();
    const response = await identity.request({
      method: "POST", path: identityPath,
      headers: { Origin: "https://app.builderlab.xyz", "Content-Type": "application/json" },
      body: "{}",
    });
    check();
    let result;
    try {
      result = JSON.parse(response.body);
    } catch {
      throw new Error("Unexpected response from Builderlab. Try again.");
    }
    // Buzz can still be finishing its first automatic identity link.
    if (retries > 0 && (result?.error?.setup_needed || (response.status === 200 && !result?.identity && !result?.error))) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return verifyAccount(retries - 1);
    }
    if (result?.error?.setup_needed) throw new Error("Connect your Buzz identity in Builderlab settings first.");
    if (response.status !== 200 || result?.error) {
      throw new Error("Check your Builderlab sign-in in Buzz settings and retry.");
    }
    const bound = result?.identity?.pubkey_hex;
    if (typeof bound !== "string" || bound.toLowerCase() !== viewer) {
      throw new Error("Link this Buzz identity to your Builderlab account in Buzz settings, then try again.");
    }
  }

  async function paired() {
    check();
    const rows: Pairing[] = await run(buzz, "pairings", signal);
    check();
    if (!Array.isArray(rows) || rows.some(row => !Array.isArray(row?.relays) ||
        !["accepted", "not accepted", "not running"].includes(row.status))) {
      throw new Error("Buzz could not verify the existing CLI pairing. Try again in a moment.");
    }
    const active = rows.filter(row => row.status === "accepted");
    const matching = active.filter(row => row.relays.some(url => matchesRelay(url, relayUrl)));
    if (matching.some(row => row.pubkey !== viewer)) {
      throw new Error("Another Buzz identity is paired for Nothropic. Check the CLI pairing in Buzz.");
    }
    if (matching.length === 0 && active.length) {
      throw new Error("Your Buzz CLI is paired to another community. Review the pairing in Buzz before switching.");
    }
    return matching.length > 0;
  }

  async function authorizeWrite() {
    await verifyAccount();
    if (!await paired()) throw new Error("Buzz pairing expired. Sign in again.");
    check();
  }

  // Buzz itself signs channel operations. The paired CLI only handles board events.
  async function channelSession() {
    await authorizeWrite();
    const { status, cached, session } = buzz.relay.snapshot();
    if (status !== "ready" || cached || !session) {
      throw new Error("Reconnect to Nothropic in Buzz before creating a swimlane.");
    }
    if (!session.channelCreation?.available || !session.channels?.channelIdentity?.()) {
      throw new Error("This community needs a Buzz version that supports creating labeled channels.");
    }
    return session;
  }

  progress("Checking your Buzz identity…");
  await verifyAccount(initial.status === "signed-in" ? 0 : 4);
  if (!await paired()) {
    progress("Approve the Buzzboard CLI pairing in Buzz to continue…");
    await run(buzz, "pair", signal);
    if (!await paired()) throw new Error("Buzz could not confirm the pairing. Try again.");
    await verifyAccount();
  }
  return {
    pubkey: viewer,
    current,
    laneChannels: {
      async create(name, description) {
        const session = await channelSession();
        check();
        const id = await session.channelCreation.create({
          name, description, visibility: "open", labels: [LANE_LABEL],
        });
        check();
        return id;
      },
      async addAgents(channelId, pubkeys) {
        const session = await channelSession();
        check();
        const requested = await session.channelWrites.addAgents(channelId, pubkeys, current);
        check();
        if (requested.length) throw new Error("Agent membership is pending approval in Buzz.");
      },
    },
    async query(filters) {
      check();
      const events = await run(buzz, "query", signal, filters);
      check();
      if (!Array.isArray(events)) throw new Error("Unexpected board response from Buzz.");
      return events;
    },
    async publish(kind, tags, content) {
      if (!allowedWrites.includes(kind)) throw new Error("This operation requires private key sign-in.");
      await authorizeWrite();
      const receipt = await run(buzz, "publish", signal, { kind, tags, content });
      check();
      if (receipt?.accepted !== true || typeof receipt.event_id !== "string" || !hexId.test(receipt.event_id)) {
        throw new Error("Could not confirm this change. Refresh before retrying.");
      }
      return receipt.event_id;
    },
  };
}
