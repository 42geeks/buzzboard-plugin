import { useCallback, useEffect, useRef, useState } from "react";
import "./app.css";
import { Board, type Session } from "./Board";
import { cardOrder, fetchBoard, type BoardData } from "./lib/board";
import type { Column } from "./lib/kinds";
import { GearIcon, LogoIcon, UsersIcon } from "./Icons";
import { getDemoRelay } from "./lib/demo";
import { parsePrivateKey, Signer } from "./lib/nostr";
import { Relay, type RelayRequest } from "./lib/relay";
import { connectBuilderlab, type Buzz } from "./lib/builderlab";

type Desktop = Buzz & {
  relayUrl: string;
  request: RelayRequest;
};

export default function App({ desktop }: { desktop: Desktop }) {
  const [session, setSession] = useState<Session | null>(null);
  const [key, setKey] = useState("");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const attempt = useRef<AbortController | null>(null);
  const { relayUrl } = desktop;

  useEffect(() => () => attempt.current?.abort(), []);

  function disconnect() {
    attempt.current?.abort();
    attempt.current = null;
    setSession(null);
    setProgress("");
    setError("");
    setKey("");
  }

  async function signIn() {
    if (attempt.current) return;
    setError("");
    setKey("");
    const controller = new AbortController();
    const { signal } = controller;
    attempt.current = controller;
    try {
      const relay = await connectBuilderlab(desktop, relayUrl, signal, setProgress);
      signal.throwIfAborted();
      const onChange = () => {
        if (!signal.aborted && !relay.current()) {
          disconnect();
          setError("Your Buzz identity or community changed. Sign in again.");
        }
      };
      const stopIdentity = desktop.federatedIdentity.subscribe(onChange);
      const stopRelay = desktop.relay.subscribe(onChange);
      signal.addEventListener("abort", () => {
        stopIdentity();
        stopRelay();
      }, { once: true });
      setProgress("");
      setSession({ relay, builderlab: true });
      onChange();
    } catch (err) {
      if (signal.aborted) return;
      disconnect();
      setError(err instanceof Error ? err.message : "Builderlab sign-in failed. Try again.");
    }
  }

  function connectWithKey(event: React.FormEvent) {
    event.preventDefault();
    if (attempt.current) return;
    try {
      const signer = new Signer(parsePrivateKey(key));
      setSession({ relay: new Relay(relayUrl, signer, desktop.request) });
      setKey("");
      setError("");
    } catch {
      setError("Enter a valid nsec or 64-digit hex key.");
    }
  }

  if (session) {
    return <ConnectedBoard session={session} relayUrl={relayUrl} disconnect={disconnect} />;
  }

  return (
    <main className="settings">
      <div className="settings-brand"><LogoIcon /></div>
      <h1>buzzboard</h1>
      <p className="muted"><UsersIcon /> {new URL(relayUrl).hostname}</p>
      <div className="builderlab-login">
        {progress ? (
          <>
            <p role="status">{progress}</p>
            <button className="ghost" onClick={disconnect}>Cancel</button>
          </>
        ) : (
          <>
            <button onClick={signIn}>Sign in with Builderlab</button>
            <p className="muted">Use your linked Buzz identity. Buzz may ask you to pair its CLI for this community.</p>
          </>
        )}
      </div>
      {error && <div role="alert" className="error">{error}</div>}
      <details>
        <summary>Use a private key</summary>
        <form onSubmit={connectWithKey}>
          <label>
            Private key (nsec or hex)
            <input type="password" autoComplete="off" disabled={!!progress}
                   value={key} onChange={(e) => setKey(e.target.value)} required />
          </label>
          <p className="muted">Your key stays in memory until you disconnect or leave this page.</p>
          <button className="ghost" disabled={!!progress} type="submit">Connect</button>
        </form>
      </details>
      <div className="demo-invite">
        <button className="ghost" disabled={!!progress} onClick={() => {
          setKey("");
          setError("");
          setSession({ relay: getDemoRelay(), demo: true });
        }}>Explore the demo</button>
      </div>
    </main>
  );
}

function ConnectedBoard({ session, relayUrl, disconnect }: {
  session: Session;
  relayUrl: string;
  disconnect: () => void;
}) {
  const [data, setData] = useState<BoardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);
  const reading = useRef(false);
  const generation = useRef(0);

  const refresh = useCallback(async () => {
    const revision = ++generation.current;
    reading.current = true;
    try {
      const next = await fetchBoard(session.relay, session.relay.pubkey);
      if (revision === generation.current) {
        setData(next);
        setError(null);
      }
    } catch (err) {
      if (revision === generation.current) setError(String(err));
    } finally {
      if (revision === generation.current) reading.current = false;
    }
  }, [session]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      if (!busyRef.current && !reading.current) void refresh();
    }, 5000);
    return () => {
      clearInterval(timer);
      generation.current++;
    };
  }, [refresh]);

  // instant local echo of a drag — the relay publish + refetch reconcile later
  const optimisticMove = useCallback(
    (laneAddress: string, cardId: string, column: Column, rank: string) => {
      setData((d) => {
        if (!d) return d;
        const cards = new Map(d.cards);
        const list = [...(cards.get(laneAddress) ?? [])];
        const i = list.findIndex((c) => c.id === cardId);
        if (i < 0) return d;
        list[i] = { ...list[i], column, rank, blocked: false };
        list.sort(cardOrder);
        cards.set(laneAddress, list);
        return { ...d, cards };
      });
    },
    [],
  );

  const communityHost = new URL(relayUrl).hostname;
  const myName =
    data?.names.get(session.relay.pubkey) ?? `${session.relay.pubkey.slice(0, 8)}…`;

  return (
    <div>
      <header className="topbar">
        <div className="brand">
          <span className="logo"><LogoIcon /></span>
          <span className="wordmark"><em>buzz</em>board</span>
          <span className="brand-sep" aria-hidden />
          <span className="community" title={session.demo ? "in-memory demo" : relayUrl}>
            <UsersIcon />{session.demo ? "demo community" : communityHost}
          </span>
          {session.demo && (
            <span className="pill demo-pill" title="Fake data + simulated agents. Nothing leaves your browser; reload to reset.">
              demo
            </span>
          )}
        </div>
        <div className="topbar-right">
          {session.builderlab && <span className="muted">Builderlab</span>}
          <span className="user-chip" title={session.relay.pubkey}>{myName}</span>
          {session.demo ? (
            <button className="ghost-link" onClick={disconnect}>Exit demo</button>
          ) : (
            <button className="icon-btn" onClick={disconnect} title="Disconnect from Buzzboard">
              <GearIcon />
            </button>
          )}
        </div>
      </header>
      {error && <div className="error">{error}</div>}
      {data ? (
        <Board data={data} session={session} refresh={refresh} busyRef={busyRef}
               optimisticMove={optimisticMove} />
      ) : (
        <p className="muted center">Loading board…</p>
      )}
    </div>
  );
}
