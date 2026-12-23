
export const inject = ["react", "pages", "host", "relay", "federatedIdentity"];
export function apply(ctx) {
  const React = ctx.react;
  var BoardPage = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod2) => function __require() {
    return mod2 || (0, cb[__getOwnPropNames(cb)[0]])((mod2 = { exports: {} }).exports, mod2), mod2.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod2, isNodeMode, target) => (target = mod2 != null ? __create(__getProtoOf(mod2)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod2 || !mod2.__esModule ? __defProp(target, "default", { value: mod2, enumerable: true }) : target,
    mod2
  ));
  var __toCommonJS = (mod2) => __copyProps(__defProp({}, "__esModule", { value: true }), mod2);

  // host:react
  var require_react = __commonJS({
    "host:react"(exports, module) {
      module.exports = React;
    }
  });

  // src/App.tsx
  var App_exports = {};
  __export(App_exports, {
    default: () => App
  });
  var import_react3 = __toESM(require_react(), 1);

  // src/Board.tsx
  var import_react2 = __toESM(require_react(), 1);

  // src/lib/kinds.ts
  var KIND_PROFILE = 0;
  var KIND_STREAM_MESSAGE = 9;
  var KIND_GIT_ISSUE = 1621;
  var KIND_STATUS_OPEN = 1630;
  var KIND_STATUS_RESOLVED = 1631;
  var KIND_STATUS_CLOSED = 1632;
  var KIND_STATUS_DRAFT = 1633;
  var KIND_CREATE_CHANNEL = 9007;
  var KIND_ADD_MEMBER = 9e3;
  var KIND_CANVAS = 40100;
  var KIND_MANAGED_AGENT = 30177;
  var KIND_REPO_ANNOUNCEMENT = 30617;
  var KIND_GROUP_METADATA = 39e3;
  var KIND_GROUP_MEMBERS = 39002;
  var LANE_LABEL = "buzzboard";
  var STATUS_KINDS = [
    KIND_STATUS_OPEN,
    KIND_STATUS_RESOLVED,
    KIND_STATUS_CLOSED,
    KIND_STATUS_DRAFT
  ];
  var COLUMNS = ["triage", "backlog", "in_progress", "in_review", "done", "closed"];
  var COLUMN_LABELS = {
    triage: "Triage",
    backlog: "Backlog",
    in_progress: "In Progress",
    in_review: "In Review",
    done: "Done",
    closed: "Closed"
  };

  // src/lib/rank.ts
  var DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
  function rankBetween(a, b) {
    let result = "";
    let low = a;
    let high = b;
    let i2 = 0;
    for (; ; ) {
      const da = i2 < low.length ? DIGITS.indexOf(low[i2]) : 0;
      const db = i2 < high.length ? DIGITS.indexOf(high[i2]) : DIGITS.length;
      if (da === db) {
        result += DIGITS[da];
        i2++;
        continue;
      }
      const mid = Math.floor((da + db) / 2);
      if (mid > da) {
        return result + DIGITS[mid];
      }
      result += DIGITS[da];
      high = "";
      i2++;
    }
  }

  // src/lib/board.ts
  var githubSlug = (url) => url.match(/github\.com\/([^/\s]+\/[^/\s#?]+)/)?.[1]?.replace(/\.git$/, "") ?? null;
  var tagValue = (ev, name) => ev.tags.find((t) => t[0] === name && t.length >= 2)?.[1];
  var tagValues = (ev, name) => ev.tags.filter((t) => t[0] === name && t.length >= 2).map((t) => t[1]);
  var latestPerCoord = (events) => {
    const best = /* @__PURE__ */ new Map();
    for (const ev of events) {
      const key2 = `${ev.pubkey.toLowerCase()}:${tagValue(ev, "d") ?? ""}`;
      const seen = best.get(key2);
      if (!seen || ev.created_at > seen.created_at) best.set(key2, ev);
    }
    return [...best.values()];
  };
  var repoOwner = (address) => {
    const parts = address?.split(":");
    return parts?.length === 3 && parts[0] === "30617" && parts[1].length === 64 ? parts[1].toLowerCase() : null;
  };
  var columnFromLabels = (labels) => {
    const lower = labels.map((l) => l.toLowerCase());
    if (lower.includes("in-review") || lower.includes("review")) return "in_review";
    if (lower.includes("in-progress") || lower.includes("active")) return "in_progress";
    if (lower.includes("triage")) return "triage";
    return null;
  };
  var statusRecency = (a, b) => b.created_at - a.created_at || Number(a.kind === KIND_STATUS_OPEN) - Number(b.kind === KIND_STATUS_OPEN) || (a.id < b.id ? -1 : 1);
  function deriveCard(issue, statuses, names, syncAgent) {
    const referencing = statuses.filter((ev) => ev.tags.some((t) => t[0] === "e" && t[1] === issue.id)).sort(statusRecency);
    const assignee = referencing.find((ev) => ev.tags.some((t) => t[0] === "assignee"))?.tags.find((t) => t[0] === "assignee")?.[1] || null;
    const rank = referencing.find((ev) => tagValue(ev, "rank")) ? tagValue(referencing.find((ev) => tagValue(ev, "rank")), "rank") : null;
    const dispatchTag = referencing.find((ev) => ev.tags.some((t) => t[0] === "dispatch" && t.length >= 3))?.tags.find((t) => t[0] === "dispatch");
    const actors = /* @__PURE__ */ new Set([issue.pubkey.toLowerCase()]);
    const owner = repoOwner(tagValue(issue, "a"));
    if (owner) actors.add(owner);
    if (assignee) actors.add(assignee.toLowerCase());
    if (syncAgent) actors.add(syncAgent.toLowerCase());
    const githubIssueUrl = referencing.map((ev) => ev.content.match(/https:\/\/github\.com\/\S+\/issues\/\d+/)?.[0]).find(Boolean) ?? null;
    const statusEvent = referencing.find((ev) => actors.has(ev.pubkey.toLowerCase())) ?? null;
    let column = "backlog";
    let blocked = false;
    if (statusEvent) {
      const byAssignee = assignee && statusEvent.pubkey.toLowerCase() === assignee.toLowerCase();
      const statusLabels = columnFromLabels(tagValues(statusEvent, "t"));
      if (byAssignee && statusEvent.kind === KIND_STATUS_OPEN && !statusLabels) {
        column = "in_progress";
      } else if (byAssignee && statusEvent.kind === KIND_STATUS_RESOLVED) {
        column = "in_review";
      } else if (byAssignee && statusEvent.kind === KIND_STATUS_DRAFT) {
        column = "in_review";
        blocked = true;
      } else if (statusEvent.kind === KIND_STATUS_RESOLVED) {
        column = "done";
      } else if (statusEvent.kind === KIND_STATUS_CLOSED) {
        column = "closed";
      } else if (statusEvent.kind === KIND_STATUS_DRAFT) {
        column = "triage";
      } else {
        column = statusLabels ?? "backlog";
      }
    } else {
      column = columnFromLabels(tagValues(issue, "t")) ?? "backlog";
    }
    names.add(issue.pubkey.toLowerCase());
    if (assignee) names.add(assignee.toLowerCase());
    return {
      id: issue.id,
      subject: tagValue(issue, "subject") ?? "(untitled)",
      body: issue.content,
      labels: tagValues(issue, "t"),
      author: issue.pubkey.toLowerCase(),
      createdAt: issue.created_at,
      updatedAt: Math.max(issue.created_at, referencing[0]?.created_at ?? 0),
      column,
      blocked,
      rank,
      assignee,
      threadLink: dispatchTag ? `buzz://message?channel=${dispatchTag[2]}&id=${dispatchTag[1]}` : null,
      githubIssueUrl
    };
  }
  var cardOrder = (a, b) => {
    if (a.rank !== null && b.rank !== null) return a.rank < b.rank ? -1 : 1;
    if (a.rank !== null) return -1;
    if (b.rank !== null) return 1;
    return b.updatedAt - a.updatedAt;
  };
  var channelRepoId = (id) => `buzzboard-${id}`;
  var desktopBoardUrl = "buzz://plugin?id=local.buzzboard&page=main";
  var channelIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
  var githubFooter = /(?:^|\n\n)GitHub: (https:\/\/github\.com\/[\w-]+\/[\w.-]+)(?:\nSync agent: ([0-9a-f]{64}))?$/;
  function isOpenLane(event) {
    const [type, ...labels] = tagValues(event, "t");
    return type === "stream" && labels.includes(LANE_LABEL) && event.tags.some(([key2]) => key2 === "public") && !event.tags.some(([key2]) => ["private", "archived", "hidden"].includes(key2));
  }
  function channelLanes(events, repos) {
    const occupied = new Set(repos.map((lane) => `${lane.owner}:${lane.channelId}`));
    const addresses = new Set(repos.map((lane) => lane.address));
    const creations = /* @__PURE__ */ new Map();
    const metadata = [];
    for (const event of events) {
      if (event.kind === KIND_GROUP_METADATA) metadata.push(event);
      if (event.kind === KIND_CREATE_CHANNEL && tagValue(event, "visibility") === "open" && tagValues(event, "t").includes(LANE_LABEL)) {
        creations.set(`${event.pubkey}:${tagValue(event, "h")}`, event);
      }
    }
    const lanes = [];
    for (const event of latestPerCoord(metadata)) {
      const channelId = tagValue(event, "d");
      const owner = tagValue(event, "P");
      const name = tagValue(event, "name");
      if (!isOpenLane(event) || !name || !channelId || !channelIdPattern.test(channelId) || !owner || !/^[0-9a-f]{64}$/.test(owner)) continue;
      const key2 = `${owner}:${channelId}`;
      const repoId = channelRepoId(channelId);
      const address = `30617:${owner}:${repoId}`;
      if (occupied.has(key2) || addresses.has(address)) continue;
      const created = creations.get(key2);
      const about = tagValue(event, "about") ?? "";
      const github = githubFooter.exec(about);
      const original = created && githubFooter.exec(tagValue(created, "about") ?? "");
      const syncAgent = github && original && github[1] === original[1] && github[2] === original[2] ? original[2] : null;
      lanes.push({
        name,
        owner,
        repoId,
        address,
        channelId,
        channelBacked: true,
        description: about.replace(githubFooter, ""),
        githubUrl: github?.[1] ?? null,
        syncAgent: syncAgent ?? null
      });
      occupied.add(key2);
    }
    return lanes;
  }
  async function fetchBoard(relay, myPubkey) {
    const events = await relay.query([
      { kinds: [KIND_REPO_ANNOUNCEMENT], limit: 200 },
      { kinds: [KIND_GROUP_METADATA], "#t": [LANE_LABEL], limit: 200 },
      { kinds: [KIND_CREATE_CHANNEL], "#t": [LANE_LABEL], limit: 200 }
    ]);
    const repoEvents = latestPerCoord(events.filter((ev) => ev.kind === KIND_REPO_ANNOUNCEMENT));
    const lanes = repoEvents.flatMap((ev) => {
      const d = tagValue(ev, "d");
      if (!d) return [];
      return [{
        address: `30617:${ev.pubkey.toLowerCase()}:${d}`,
        owner: ev.pubkey.toLowerCase(),
        repoId: d,
        name: tagValue(ev, "name") ?? d,
        description: tagValue(ev, "description") ?? "",
        channelId: tagValue(ev, "buzz-channel") ?? null,
        githubUrl: tagValue(ev, "web") ?? null,
        syncAgent: tagValue(ev, "sync-agent") ?? null
      }];
    });
    lanes.push(...channelLanes(events, lanes));
    lanes.sort((a, b) => a.name.localeCompare(b.name));
    const addresses = lanes.map((l) => l.address);
    const cards = new Map(addresses.map((a) => [a, []]));
    const nameWanted = /* @__PURE__ */ new Set([myPubkey.toLowerCase()]);
    if (addresses.length) {
      const issues = await relay.query([
        { kinds: [KIND_GIT_ISSUE], "#a": addresses, limit: 500 }
      ]);
      const byA = await relay.query([{ kinds: STATUS_KINDS, "#a": addresses, limit: 500 }]);
      const ids = issues.map((ev) => ev.id);
      const byE = ids.length ? await relay.query([{ kinds: STATUS_KINDS, "#e": ids, limit: 500 }]) : [];
      const statuses = [...new Map([...byA, ...byE].map((ev) => [ev.id, ev])).values()];
      const laneByAddress = new Map(lanes.map((l) => [l.address, l]));
      for (const issue of issues) {
        const address = tagValue(issue, "a");
        if (address && cards.has(address)) {
          cards.get(address).push(
            deriveCard(issue, statuses, nameWanted, laneByAddress.get(address)?.syncAgent ?? null)
          );
        }
      }
      for (const list of cards.values()) list.sort(cardOrder);
    }
    const agents = await fetchAgents(relay, myPubkey, lanes);
    for (const agent of agents) nameWanted.add(agent.pubkey);
    const names = await fetchNames(relay, [...nameWanted]);
    for (const agent of agents) {
      if (names.has(agent.pubkey)) agent.name = names.get(agent.pubkey);
    }
    agents.sort((a, b) => a.name.localeCompare(b.name));
    return { lanes, cards, agents, names };
  }
  async function fetchNames(relay, pubkeys) {
    const names = /* @__PURE__ */ new Map();
    if (!pubkeys.length) return names;
    const events = await relay.query([{ kinds: [KIND_PROFILE], authors: pubkeys, limit: 500 }]);
    for (const ev of events.sort((a, b) => a.created_at - b.created_at)) {
      try {
        const content = JSON.parse(ev.content || "{}");
        const name = content.display_name || content.name;
        if (name) names.set(ev.pubkey.toLowerCase(), name);
      } catch {
      }
    }
    return names;
  }
  async function fetchAgents(relay, myPubkey, lanes) {
    const me = myPubkey.toLowerCase();
    const found = /* @__PURE__ */ new Map();
    const add = (pk, name) => {
      if (!pk || pk.length !== 64) return;
      pk = pk.toLowerCase();
      const existing = found.get(pk);
      if (existing) {
        if (name && existing.name === pk.slice(0, 12)) existing.name = name;
      } else {
        found.set(pk, { pubkey: pk, name: name ?? pk.slice(0, 12), channels: /* @__PURE__ */ new Set() });
      }
    };
    for (const ev of await relay.query([{ kinds: [KIND_MANAGED_AGENT], authors: [me], limit: 200 }])) {
      try {
        add(tagValue(ev, "d"), JSON.parse(ev.content || "{}").name);
      } catch {
        add(tagValue(ev, "d"));
      }
    }
    for (const ev of await relay.query([{ kinds: [KIND_PROFILE], limit: 500 }])) {
      const auth = ev.tags.find((t) => t[0] === "auth" && t.length === 4);
      if (auth && auth[1]?.toLowerCase() === me) {
        try {
          const c = JSON.parse(ev.content || "{}");
          add(ev.pubkey, c.display_name || c.name);
        } catch {
          add(ev.pubkey);
        }
      }
    }
    const channelIds = lanes.map((l) => l.channelId).filter((c) => Boolean(c));
    if (channelIds.length) {
      const rosters = await relay.query([
        { kinds: [KIND_GROUP_MEMBERS], "#d": channelIds, limit: 100 }
      ]);
      for (const ev of rosters) {
        const channel = tagValue(ev, "d");
        if (!channel) continue;
        for (const t of ev.tags) {
          if (t[0] !== "p" || !t[1]) continue;
          const pk = t[1].toLowerCase();
          if (t[3] === "bot") add(pk);
          found.get(pk)?.channels.add(channel);
        }
      }
    }
    return [...found.values()];
  }
  var COLUMN_TO_STATUS = {
    triage: { kind: KIND_STATUS_DRAFT, labels: [] },
    backlog: { kind: KIND_STATUS_OPEN, labels: [] },
    in_progress: { kind: KIND_STATUS_OPEN, labels: ["in-progress"] },
    in_review: { kind: KIND_STATUS_OPEN, labels: ["in-review"] },
    done: { kind: KIND_STATUS_RESOLVED, labels: [] },
    closed: { kind: KIND_STATUS_CLOSED, labels: [] }
  };
  function statusTags(card, lane, extra) {
    const tags = [["e", card.id, "", "root"], ["a", lane.address], ["p", lane.owner]];
    return tags.concat(extra);
  }
  async function createCard(relay, lane, subject, body, labels, syncAgentName) {
    const tags = [["a", lane.address], ["p", lane.owner], ["subject", subject]];
    for (const label of labels) tags.push(["t", label]);
    const issueId = await relay.publish(KIND_GIT_ISSUE, tags, body);
    const slug = lane.githubUrl ? githubSlug(lane.githubUrl) : null;
    if (lane.syncAgent && lane.channelId && slug) {
      const content = `@${syncAgentName ?? "sync-agent"} new card in ${lane.name}: **${subject}** (issue \`${issueId}\`).
Mirror it to GitHub (\`${slug}\`): read it with \`buzz issues get --event ${issueId}\`, create the matching GitHub issue with \`gh issue create -R ${slug}\` and include \`buzz:${issueId}\` in the GitHub issue body, then record the cross-link with \`buzz issues status --issue ${issueId} --status open --content "GitHub: <github-issue-url>"\`. Skip if a GitHub issue containing that marker already exists.`;
      await relay.publish(
        KIND_STREAM_MESSAGE,
        [["h", lane.channelId], ["p", lane.syncAgent]],
        content
      );
    }
  }
  async function moveCard(relay, lane, card, column, neighbors) {
    const { kind, labels } = COLUMN_TO_STATUS[column];
    const rank = rankBetween(neighbors.before?.rank ?? "", neighbors.after?.rank ?? "");
    const extra = labels.map((l) => ["t", l]);
    extra.push(["rank", rank]);
    await relay.publish(kind, statusTags(card, lane, extra), "");
  }
  async function assignCard(relay, lane, card, assignee, agentName, dispatch, myName) {
    const extra = [["assignee", assignee]];
    if (assignee && dispatch && lane.channelId) {
      const content = `@${agentName} you've been assigned: **${card.subject}**
- issue: \`${card.id}\`
- repo: \`${lane.address}\`

Read it with \`buzz issues get --event ${card.id}\`. When you start, run \`buzz issues status --issue ${card.id} --status open\` (the board moves the card to In Progress) and reply in this thread with progress. When you're done, set \`--status resolved\` \u2014 the board moves the card to In Review for human sign-off; don't close it yourself. If you're blocked, set \`--status draft\` \u2014 the card is flagged as blocked for human review \u2014 and explain in this thread what you need. (assigned by ${myName})`;
      const messageId = await relay.publish(
        KIND_STREAM_MESSAGE,
        [["h", lane.channelId], ["p", assignee]],
        content
      );
      extra.push(["dispatch", messageId, lane.channelId]);
    }
    const { kind, labels } = COLUMN_TO_STATUS[card.column];
    const tags = statusTags(card, lane, labels.map((l) => ["t", l]).concat(extra));
    await relay.publish(kind, tags, "");
  }
  function syncInstruction(agentName, laneName, slug, repoOwner2, repoId) {
    return `@${agentName} you are the **GitHub sync agent** for the "${laneName}" lane (buzz repo \`30617:${repoOwner2}:${repoId}\` \u2194 GitHub \`${slug}\`). Your standing duties:

1. **Board \u2192 GitHub**: when asked to mirror a card (you'll be mentioned), create the matching GitHub issue via \`gh issue create -R ${slug}\`, always including the marker \`buzz:<issue-id>\` in the GitHub issue body. Then record the cross-link on the buzz side: \`buzz issues status --issue <issue-id> --status open --content "GitHub: <github-issue-url>"\`.
2. **State sync**: when a mirrored card reaches Done or Closed on the board (its buzz issue gets status resolved/closed), close the GitHub issue with \`gh issue close\`; reopen on the reverse. When a mirrored GitHub issue is closed on GitHub, run \`buzz issues status --issue <issue-id> --status resolved --content "GitHub: <url>"\`.
3. **GitHub \u2192 board**: when a GitHub issue exists with no \`buzz:\` marker and no matching card, create the card: \`buzz issues create --repo-owner ${repoOwner2} --repo-id ${repoId} --title "<gh title>" --content "<gh body>\\n\\nGitHub: <url>" --label triage\` \u2014 the triage label lands imported issues in the board's Triage column for a human to accept. Then add the \`buzz:<new-issue-id>\` marker to the GitHub issue body via \`gh issue edit\`.
4. **Reconcile**: whenever you're mentioned with the word "sync" (or on your heartbeat), diff \`gh issue list -R ${slug} --state all\` against \`buzz issues list --repo-owner ${repoOwner2} --repo-id ${repoId}\` and repair both directions.

Match strictly by the \`buzz:<issue-id>\` markers and "GitHub: <url>" cross-links \u2014 never create a mirror twice. Reply in this thread with a short report after each sync pass.`;
  }
  async function createChannelLane(relay, channels, name, description, githubUrl, agentPubkeys, syncAgent, syncAgentName) {
    if (!name || name.startsWith("#") || [...name].length > 120) {
      throw new Error("Enter a lane name of 1\u2013120 characters without a leading #.");
    }
    const slug = githubSlug(githubUrl);
    if (githubUrl && (!slug || !/^[\w-]+\/[\w.-]+$/.test(slug) || !/^https:\/\/github\.com\//i.test(githubUrl))) {
      throw new Error("Use a GitHub repository URL such as https://github.com/owner/repo.");
    }
    if (syncAgent && (!slug || !/^[0-9a-f]{64}$/.test(syncAgent))) {
      throw new Error("Choose a GitHub repository and a sync agent.");
    }
    const footer = slug ? `GitHub: https://github.com/${slug}` : "";
    const about = [description, footer].filter(Boolean).join("\n\n") + (syncAgent ? `
Sync agent: ${syncAgent}` : "");
    if ([...about].length > 1e3) throw new Error("Shorten the channel description to fit 1,000 characters.");
    const channelId = await channels.create(name, about);
    const repoId = channelRepoId(channelId);
    const warnings = [];
    try {
      await addBoardLinkToCanvas(relay, channelId, desktopBoardUrl, relay.pubkey, repoId);
    } catch {
      warnings.push("Use the clipboard button to add the Canvas link.");
    }
    const staff = new Set(agentPubkeys);
    if (syncAgent) staff.add(syncAgent);
    if (staff.size) {
      try {
        await channels.addAgents(channelId, [...staff]);
        if (syncAgent && slug) {
          await relay.publish(
            KIND_STREAM_MESSAGE,
            [["h", channelId], ["p", syncAgent]],
            syncInstruction(syncAgentName ?? "sync-agent", name, slug, relay.pubkey, repoId)
          );
        }
      } catch (error) {
        warnings.push("Check agent setup in Buzz. " + (error instanceof Error ? error.message : String(error)));
      }
    }
    if (warnings.length) return `Created \u201C${name}\u201D. ${warnings.join(" ")}`;
  }
  async function createLane(relay, name, description, githubUrl, agentPubkeys, existingChannelId, boardOrigin, syncAgent, syncAgentName) {
    if (relay.laneChannels) {
      if (existingChannelId) throw new Error("Choose a new channel when creating a Builderlab swimlane.");
      return createChannelLane(
        relay,
        relay.laneChannels,
        name,
        description,
        githubUrl,
        agentPubkeys,
        syncAgent,
        syncAgentName
      );
    }
    const repoId = name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^[.-]+|[-.]+$/g, "").slice(0, 64) || "lane";
    let channelId = existingChannelId;
    if (!channelId) {
      channelId = crypto.randomUUID();
      await relay.publish(
        KIND_CREATE_CHANNEL,
        [["h", channelId], ["name", name], ["about", `buzzboard lane: ${name}`]],
        ""
      );
      for (const pk of agentPubkeys) {
        await relay.publish(
          KIND_ADD_MEMBER,
          [["h", channelId], ["p", pk], ["role", "bot"]],
          ""
        );
      }
      if (boardOrigin) {
        await addBoardLinkToCanvas(
          relay,
          channelId,
          laneBoardUrl(boardOrigin, { repoId }),
          relay.pubkey,
          repoId
        );
      }
    }
    const slug = githubUrl ? githubSlug(githubUrl) : null;
    const tags = [["d", repoId], ["name", name], ["buzz-channel", channelId]];
    if (description) tags.push(["description", description]);
    if (githubUrl) {
      tags.push(["web", githubUrl]);
      tags.push(["clone", `${githubUrl.replace(/\/+$/, "")}.git`]);
    }
    if (syncAgent && slug) tags.push(["sync-agent", syncAgent]);
    await relay.publish(KIND_REPO_ANNOUNCEMENT, tags, "");
    if (syncAgent && slug) {
      await relay.publish(
        KIND_STREAM_MESSAGE,
        [["h", channelId], ["p", syncAgent]],
        syncInstruction(
          syncAgentName ?? "sync-agent",
          name,
          slug,
          relay.pubkey,
          repoId
        )
      );
    }
  }
  var BLOCK_START = "<!-- buzzboard -->";
  var BLOCK_END = "<!-- /buzzboard -->";
  function boardCanvasBlock(boardUrl, owner, repoId) {
    return [
      BLOCK_START,
      `\u{1F4CB} [Open buzzboard](${boardUrl})`,
      "",
      "\u{1F916} Agents: to file a ticket for this lane, run",
      `\`buzz issues create --repo-owner ${owner} --repo-id ${repoId} --title "<title>" --content "<details>" --label triage\``,
      "Always include `--label triage` \u2014 new cards wait in the board's **Triage** column until a human accepts them.",
      BLOCK_END
    ].join("\n");
  }
  function mergeBoardBlock(current, block) {
    if (current.includes(BLOCK_START) && current.includes(BLOCK_END)) {
      const start = current.indexOf(BLOCK_START);
      const end = current.indexOf(BLOCK_END) + BLOCK_END.length;
      return current.slice(0, start) + block + current.slice(end);
    }
    if (current.includes("Open buzzboard](")) {
      return current.replace(/^.*Open buzzboard\]\(.*$/m, block);
    }
    return current ? `${current.trimEnd()}

${block}
` : `${block}
`;
  }
  async function addBoardLinkToCanvas(relay, channelId, boardUrl, owner, repoId) {
    const events = await relay.query([
      { kinds: [KIND_CANVAS], "#h": [channelId], limit: 1 }
    ]);
    const current = events[0]?.content ?? "";
    const next = mergeBoardBlock(current, boardCanvasBlock(boardUrl, owner, repoId));
    if (next === current) return;
    await relay.publish(KIND_CANVAS, [["h", channelId], ["expected-revision", events[0]?.id ?? "none"]], next);
  }
  var laneBoardUrl = (origin, lane) => lane.channelBacked ? desktopBoardUrl : `${origin}/#lane-${lane.repoId}`;
  async function attachChannel(relay, lane, channelId) {
    const tags = [["d", lane.repoId], ["name", lane.name], ["buzz-channel", channelId]];
    if (lane.description) tags.push(["description", lane.description]);
    if (lane.githubUrl) tags.push(["web", lane.githubUrl]);
    if (lane.syncAgent) tags.push(["sync-agent", lane.syncAgent]);
    await relay.publish(KIND_REPO_ANNOUNCEMENT, tags, "");
  }
  async function fetchMyChannels(relay, myPubkey) {
    const memberships = await relay.query([
      { kinds: [KIND_GROUP_MEMBERS], "#p": [myPubkey], limit: 200 }
    ]);
    const uuids = [...new Set(memberships.map((ev) => tagValue(ev, "d")).filter(Boolean))];
    if (!uuids.length) return [];
    const metas = await relay.query([{ kinds: [KIND_GROUP_METADATA], "#d": uuids, limit: 200 }]);
    return latestPerCoord(metas).filter((ev) => !ev.tags.some((t) => t[0] === "hidden")).flatMap((ev) => {
      const d = tagValue(ev, "d");
      return d ? [{ uuid: d, name: tagValue(ev, "name") ?? d.slice(0, 8) }] : [];
    }).sort((a, b) => a.name.localeCompare(b.name));
  }

  // src/Icons.tsx
  var base = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };
  var LogoIcon = () => /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 840 550", fill: "currentColor", "aria-hidden": true }, /* @__PURE__ */ React.createElement("path", { d: "M548 0C580.033 4.57425e-06 606 25.9675 606 58V123.254C626.632 114.093 649.471 109 673.5 109C765.455 109 840 183.545 840 275.5C840 367.455 765.455 442 673.5 442C649.471 442 626.632 436.906 606 427.745V492C606 524.033 580.033 550 548 550H291C258.967 550 233 524.033 233 492V428.188C212.631 437.071 190.141 442 166.5 442C74.5446 442 0 367.455 0 275.5C0 183.545 74.5446 109 166.5 109C190.141 109 212.631 113.928 233 122.812V58C233 25.9675 258.967 0 291 0H548ZM195 220C189.477 220 185 224.477 185 230V385C185 390.523 189.477 395 195 395H310C315.523 395 320 390.523 320 385V230C320 224.477 315.523 220 310 220H195ZM362 220C356.477 220 352 224.477 352 230V385C352 390.523 356.477 395 362 395H477C482.523 395 487 390.523 487 385V230C487 224.477 482.523 220 477 220H362ZM529 220C523.477 220 519 224.477 519 230V385C519 390.523 523.477 395 529 395H644C649.523 395 654 390.523 654 385V230C654 224.477 649.523 220 644 220H529ZM459 314C464.523 314 469 318.477 469 324V361C469 366.523 464.523 371 459 371H380C374.477 371 370 366.523 370 361V324C370 318.477 374.477 314 380 314H459ZM459 239C464.523 239 469 243.477 469 249V286C469 291.523 464.523 296 459 296H380C374.477 296 370 291.523 370 286V249C370 243.477 374.477 239 380 239H459ZM626 239C631.523 239 636 243.477 636 249V286C636 291.523 631.523 296 626 296H547C541.477 296 537 291.523 537 286V249C537 243.477 541.477 239 547 239H626ZM292 238C297.523 238 302 242.477 302 248V285C302 290.523 297.523 295 292 295H213C207.477 295 203 290.523 203 285V248C203 242.477 207.477 238 213 238H292ZM348.5 103C322.266 103 301 124.266 301 150.5C301 176.734 322.266 198 348.5 198C374.734 198 396 176.734 396 150.5C396 124.266 374.734 103 348.5 103ZM496.5 103C470.266 103 449 124.266 449 150.5C449 176.734 470.266 198 496.5 198C522.734 198 544 176.734 544 150.5C544 124.266 522.734 103 496.5 103Z" }));
  var MessageIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" }));
  var GithubIcon = () => /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": true }, /* @__PURE__ */ React.createElement("path", { d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" }));
  var BotIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "M12 8V4H8" }), /* @__PURE__ */ React.createElement("rect", { width: "16", height: "12", x: "4", y: "8", rx: "2" }), /* @__PURE__ */ React.createElement("path", { d: "M2 14h2" }), /* @__PURE__ */ React.createElement("path", { d: "M20 14h2" }), /* @__PURE__ */ React.createElement("path", { d: "M15 13v2" }), /* @__PURE__ */ React.createElement("path", { d: "M9 13v2" }));
  var AlertIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" }), /* @__PURE__ */ React.createElement("path", { d: "M12 9v4" }), /* @__PURE__ */ React.createElement("path", { d: "M12 17h.01" }));
  var XIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "M18 6 6 18" }), /* @__PURE__ */ React.createElement("path", { d: "m6 6 12 12" }));
  var GearIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "3" }));
  var ClipboardIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1" }), /* @__PURE__ */ React.createElement("path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }), /* @__PURE__ */ React.createElement("path", { d: "M9 13h6" }), /* @__PURE__ */ React.createElement("path", { d: "M9 17h4" }));
  var CheckIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "M20 6 9 17l-5-5" }));
  var PlusIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "M5 12h14" }), /* @__PURE__ */ React.createElement("path", { d: "M12 5v14" }));
  var SearchIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("circle", { cx: "11", cy: "11", r: "8" }), /* @__PURE__ */ React.createElement("path", { d: "m21 21-4.3-4.3" }));
  var UsersIcon = () => /* @__PURE__ */ React.createElement("svg", { ...base }, /* @__PURE__ */ React.createElement("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }), /* @__PURE__ */ React.createElement("circle", { cx: "9", cy: "7", r: "4" }), /* @__PURE__ */ React.createElement("path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }), /* @__PURE__ */ React.createElement("path", { d: "M16 3.13a4 4 0 0 1 0 7.75" }));

  // src/Modals.tsx
  var import_react = __toESM(require_react(), 1);
  function Overlay({ children, close, onSubmit, actions, error }) {
    const content = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "modal-content" }, children), error && /* @__PURE__ */ React.createElement("div", { className: "error", role: "alert" }, error), actions && /* @__PURE__ */ React.createElement("div", { className: "actions" }, actions));
    return /* @__PURE__ */ React.createElement("div", { className: "overlay", onClick: (e) => {
      if (e.target === e.currentTarget) close();
    } }, onSubmit ? /* @__PURE__ */ React.createElement("form", { className: "modal", onSubmit }, content) : /* @__PURE__ */ React.createElement("div", { className: "modal" }, content));
  }
  function useAction(close, refresh) {
    const [busy, setBusy] = (0, import_react.useState)(false);
    const [error, setError] = (0, import_react.useState)(null);
    const run2 = async (fn) => {
      setBusy(true);
      setError(null);
      try {
        await fn();
        await refresh();
        close();
      } catch (err) {
        setError(String(err));
        setBusy(false);
      }
    };
    return { busy, error, run: run2 };
  }
  function NewCardModal({ lane, session, syncAgentName, spinFrom, close, refresh }) {
    const [subject, setSubject] = (0, import_react.useState)(spinFrom ? `Follow-up: ${spinFrom.subject}` : "");
    const [body, setBody] = (0, import_react.useState)(
      spinFrom ? `Follow-up to "${spinFrom.subject}" (\`${spinFrom.id}\`).

What's needed:
` : ""
    );
    const [labels, setLabels] = (0, import_react.useState)("");
    const [needsTriage, setNeedsTriage] = (0, import_react.useState)(Boolean(spinFrom));
    const [closeOriginal, setCloseOriginal] = (0, import_react.useState)(Boolean(spinFrom));
    const { busy, error, run: run2 } = useAction(close, refresh);
    return /* @__PURE__ */ React.createElement(
      Overlay,
      {
        close,
        error,
        onSubmit: (e) => {
          e.preventDefault();
          const parsed = labels.split(",").map((l) => l.trim()).filter(Boolean);
          if (needsTriage && !parsed.some((l) => l.toLowerCase() === "triage")) {
            parsed.push("triage");
          }
          run2(async () => {
            await createCard(
              session.relay,
              lane,
              subject.trim(),
              body,
              parsed,
              syncAgentName
            );
            if (spinFrom && closeOriginal) {
              await moveCard(
                session.relay,
                lane,
                spinFrom,
                "closed",
                { before: null, after: null }
              );
            }
          });
        },
        actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { type: "button", className: "ghost", onClick: close }, "Cancel"), /* @__PURE__ */ React.createElement("button", { type: "submit", disabled: busy }, busy ? "Creating\u2026" : "Create"))
      },
      /* @__PURE__ */ React.createElement("h2", null, spinFrom ? "Spin off a new ticket" : `New card in ${lane.name}`),
      spinFrom && /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Cards are immutable \u2014 a sharper ticket replaces editing. The original stays linked via its id in the description."),
      lane.syncAgent && /* @__PURE__ */ React.createElement("p", { className: "muted" }, "This lane is GitHub-synced \u2014 the sync agent will be asked to mirror the card."),
      /* @__PURE__ */ React.createElement(
        "input",
        {
          autoFocus: true,
          required: true,
          placeholder: "Title",
          value: subject,
          onChange: (e) => setSubject(e.target.value)
        }
      ),
      /* @__PURE__ */ React.createElement(
        "textarea",
        {
          rows: 5,
          placeholder: "Description (markdown)",
          value: body,
          onChange: (e) => setBody(e.target.value)
        }
      ),
      /* @__PURE__ */ React.createElement(
        "input",
        {
          placeholder: "labels, comma-separated",
          value: labels,
          onChange: (e) => setLabels(e.target.value)
        }
      ),
      /* @__PURE__ */ React.createElement("label", { className: "check" }, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          checked: needsTriage,
          onChange: (e) => setNeedsTriage(e.target.checked)
        }
      ), "Needs triage \u2014 start in the Triage column until someone accepts it"),
      spinFrom && /* @__PURE__ */ React.createElement("label", { className: "check" }, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          checked: closeOriginal,
          onChange: (e) => setCloseOriginal(e.target.checked)
        }
      ), "Close the original card")
    );
  }
  function CardModal({ card, lane, session, agents, nameOf, onDemoThread, onSpinOff, close, refresh }) {
    const [column, setColumn] = (0, import_react.useState)(card.column);
    const [assignee, setAssignee] = (0, import_react.useState)(card.assignee ?? "");
    const [dispatch, setDispatch] = (0, import_react.useState)(true);
    const { busy, error, run: run2 } = useAction(close, refresh);
    const canDispatch = Boolean(lane.channelId);
    return /* @__PURE__ */ React.createElement(Overlay, { close, error }, /* @__PURE__ */ React.createElement("div", { className: "modal-head" }, /* @__PURE__ */ React.createElement("h2", null, card.subject), /* @__PURE__ */ React.createElement("button", { className: "icon-btn", onClick: close, title: "Close" }, /* @__PURE__ */ React.createElement(XIcon, null))), /* @__PURE__ */ React.createElement("p", { className: "muted mono" }, card.id.slice(0, 16), "\u2026 \xB7 ", lane.name, " \xB7 by ", nameOf(card.author)), card.blocked && /* @__PURE__ */ React.createElement("div", { className: "notice" }, /* @__PURE__ */ React.createElement("strong", null, "\u26A0 The agent is blocked"), " and needs your input.", " ", card.threadLink && /* @__PURE__ */ React.createElement(React.Fragment, null, "Read its report and reply in", " ", onDemoThread ? /* @__PURE__ */ React.createElement("a", { href: "#thread", onClick: (e) => {
      e.preventDefault();
      onDemoThread(card);
    } }, "the Buzz thread") : /* @__PURE__ */ React.createElement("a", { href: card.threadLink }, "the Buzz thread"), " \u2014 "), "or", " ", /* @__PURE__ */ React.createElement("a", { href: "#spin-off", onClick: (e) => {
      e.preventDefault();
      onSpinOff();
    } }, "spin the ask into a new ticket"), ", or move this card back to Backlog."), card.body && /* @__PURE__ */ React.createElement("pre", { className: "body" }, card.body), card.threadLink && !card.blocked && /* @__PURE__ */ React.createElement("p", null, onDemoThread ? /* @__PURE__ */ React.createElement("a", { href: "#thread", onClick: (e) => {
      e.preventDefault();
      onDemoThread(card);
    } }, "\u{1F4AC} Open the agent thread") : /* @__PURE__ */ React.createElement("a", { href: card.threadLink }, "\u{1F4AC} Open the agent thread in Buzz")), card.githubIssueUrl && /* @__PURE__ */ React.createElement("p", { className: "inline-link" }, /* @__PURE__ */ React.createElement(GithubIcon, null), /* @__PURE__ */ React.createElement("a", { href: card.githubIssueUrl, target: "_blank", rel: "noreferrer" }, "Mirrored GitHub issue")), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("label", null, "Column", /* @__PURE__ */ React.createElement("select", { value: column, onChange: (e) => setColumn(e.target.value) }, COLUMNS.map((c) => /* @__PURE__ */ React.createElement("option", { key: c, value: c }, COLUMN_LABELS[c])))), /* @__PURE__ */ React.createElement(
      "button",
      {
        disabled: busy || column === card.column,
        onClick: () => run2(() => moveCard(
          session.relay,
          lane,
          card,
          column,
          { before: null, after: null }
        ))
      },
      "Move"
    )), !card.blocked && /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Need a sharper version of this ticket?", " ", /* @__PURE__ */ React.createElement("a", { href: "#spin-off", onClick: (e) => {
      e.preventDefault();
      onSpinOff();
    } }, "Spin off a new one"), " ", "(cards are immutable)."), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("label", null, "Assignee", /* @__PURE__ */ React.createElement("select", { value: assignee, onChange: (e) => setAssignee(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "\u2014 unassigned \u2014"), agents.map((a) => /* @__PURE__ */ React.createElement("option", { key: a.pubkey, value: a.pubkey }, a.name, " \xB7 ", a.pubkey.slice(0, 8), a.inChannel ? "" : "  \u26A0 not in lane channel")))), /* @__PURE__ */ React.createElement(
      "button",
      {
        disabled: busy,
        onClick: () => run2(() => assignCard(
          session.relay,
          lane,
          card,
          assignee,
          nameOf(assignee),
          dispatch && canDispatch,
          nameOf(session.relay.pubkey) || session.relay.pubkey.slice(0, 8)
        ))
      },
      "Assign"
    )), /* @__PURE__ */ React.createElement("label", { className: "check" }, /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "checkbox",
        checked: dispatch,
        disabled: !canDispatch,
        onChange: (e) => setDispatch(e.target.checked)
      }
    ), "Post assignment message in the lane channel (wakes the agent)", !canDispatch && /* @__PURE__ */ React.createElement("span", { className: "error-inline" }, " \u2014 lane has no channel")));
  }
  function NewLaneModal({ session, agents, close, refresh, onCreated }) {
    const [name, setName] = (0, import_react.useState)("");
    const [description, setDescription] = (0, import_react.useState)("");
    const [githubUrl, setGithubUrl] = (0, import_react.useState)("");
    const [staff, setStaff] = (0, import_react.useState)(/* @__PURE__ */ new Set());
    const [syncEnabled, setSyncEnabled] = (0, import_react.useState)(false);
    const [syncAgent, setSyncAgent] = (0, import_react.useState)("");
    const { busy, error, run: run2 } = useAction(close, refresh);
    const githubLinked = Boolean(githubSlug(githubUrl.trim() || ""));
    const syncing = githubLinked && syncEnabled && syncAgent;
    return /* @__PURE__ */ React.createElement(
      Overlay,
      {
        close: () => {
          if (!busy) close();
        },
        error,
        onSubmit: (e) => {
          e.preventDefault();
          if (busy || !name.trim()) return;
          const staffed = syncing ? new Set(staff).add(syncAgent) : staff;
          run2(async () => {
            const warning = await createLane(
              session.relay,
              name.trim(),
              description.trim(),
              githubUrl.trim(),
              [...staffed],
              null,
              "https://oloapiu.github.io/buzzboard",
              syncing ? syncAgent : null,
              syncing ? agents.find((a) => a.pubkey === syncAgent)?.name : void 0
            );
            onCreated(warning || "");
          });
        },
        actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { type: "button", className: "ghost", onClick: close, disabled: busy }, "Cancel"), /* @__PURE__ */ React.createElement("button", { type: "submit", disabled: busy || !name.trim() || githubLinked && syncEnabled && !syncAgent }, busy ? "Creating\u2026" : "Create lane"))
      },
      /* @__PURE__ */ React.createElement("h2", null, "New swimlane"),
      /* @__PURE__ */ React.createElement("p", { className: "muted" }, session.builderlab ? "Buzz will create an open channel with this name. The lane and its cards will be visible to the community." : "Creates a channel for the lane's discussion and agent dispatch."),
      /* @__PURE__ */ React.createElement(
        "input",
        {
          autoFocus: true,
          required: true,
          placeholder: "Lane name",
          value: name,
          onChange: (e) => setName(e.target.value)
        }
      ),
      /* @__PURE__ */ React.createElement(
        "input",
        {
          placeholder: "Description (optional)",
          value: description,
          onChange: (e) => setDescription(e.target.value)
        }
      ),
      /* @__PURE__ */ React.createElement(
        "input",
        {
          placeholder: "GitHub repo URL (optional)",
          value: githubUrl,
          onChange: (e) => setGithubUrl(e.target.value)
        }
      ),
      githubLinked && /* @__PURE__ */ React.createElement("fieldset", null, /* @__PURE__ */ React.createElement("legend", null, "GitHub sync"), /* @__PURE__ */ React.createElement("label", { className: "check" }, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          checked: syncEnabled,
          onChange: (e) => setSyncEnabled(e.target.checked)
        }
      ), "Ask an agent to keep GitHub issues in sync with this lane"), syncEnabled && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("select", { value: syncAgent, onChange: (e) => setSyncAgent(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "\u2014 pick the sync agent \u2014"), agents.map((a) => /* @__PURE__ */ React.createElement("option", { key: a.pubkey, value: a.pubkey }, a.name, " \xB7 ", a.pubkey.slice(0, 8)))), /* @__PURE__ */ React.createElement("p", { className: "muted" }, "The agent mirrors cards to GitHub issues and back using its own machine's `gh` login \u2014 the board never stores a GitHub token. It'll be added to the lane channel and briefed there."))),
      agents.length > 0 && /* @__PURE__ */ React.createElement("fieldset", null, /* @__PURE__ */ React.createElement("legend", null, "Staff the lane (adds agents to its channel)"), agents.map((a) => /* @__PURE__ */ React.createElement("label", { key: a.pubkey, className: "check" }, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          checked: staff.has(a.pubkey),
          onChange: (e) => {
            const next = new Set(staff);
            if (e.target.checked) next.add(a.pubkey);
            else next.delete(a.pubkey);
            setStaff(next);
          }
        }
      ), /* @__PURE__ */ React.createElement("span", { className: "agent-name" }, /* @__PURE__ */ React.createElement(BotIcon, null), a.name))))
    );
  }
  function DemoThreadModal({ card, nameOf, close }) {
    const agent = nameOf(card.assignee) || "the agent";
    return /* @__PURE__ */ React.createElement(Overlay, { close }, /* @__PURE__ */ React.createElement("div", { className: "modal-head" }, /* @__PURE__ */ React.createElement("h2", null, "Agent thread ", /* @__PURE__ */ React.createElement("span", { className: "muted" }, "(demo)")), /* @__PURE__ */ React.createElement("button", { className: "icon-btn", onClick: close, title: "Close" }, /* @__PURE__ */ React.createElement(XIcon, null))), /* @__PURE__ */ React.createElement("div", { className: "thread" }, /* @__PURE__ */ React.createElement("div", { className: "msg me" }, /* @__PURE__ */ React.createElement("span", { className: "who" }, "Ada"), "@", agent, " you've been assigned: ", /* @__PURE__ */ React.createElement("strong", null, card.subject), " \u2014 read it, report progress in this thread, move the card as you go."), /* @__PURE__ */ React.createElement("div", { className: "msg" }, /* @__PURE__ */ React.createElement("span", { className: "who" }, /* @__PURE__ */ React.createElement(BotIcon, null), agent), card.blocked ? /* @__PURE__ */ React.createElement(React.Fragment, null, "I'm blocked: I need a decision from you before I can continue \u2014 see the card. I've set the status to draft so the board flags it.") : /* @__PURE__ */ React.createElement(React.Fragment, null, "Claimed. I'll set the card to In Progress while I work and to In Review when it's ready for your sign-off."))), /* @__PURE__ */ React.createElement("div", { className: "explain" }, "In the real app this button deep-links into the ", /* @__PURE__ */ React.createElement("strong", null, "Buzz desktop app"), " at this exact thread (", /* @__PURE__ */ React.createElement("code", null, "buzz://message?\u2026"), "). There you'd read the agent's full report and reply to ", card.blocked ? "unblock it \u2014 it resumes and moves the card itself" : "steer it \u2014 every status change you see here is the agent publishing signed events", `. In demo mode the "agent" is a local simulation, so there's no thread to open.`));
  }
  function AttachChannelModal({ lane, session, close, refresh }) {
    const [channels, setChannels] = (0, import_react.useState)(null);
    const [choice, setChoice] = (0, import_react.useState)("");
    const { busy, error, run: run2 } = useAction(close, refresh);
    (0, import_react.useEffect)(() => {
      fetchMyChannels(session.relay, session.relay.pubkey).then(setChannels).catch(() => setChannels([]));
    }, [session]);
    return /* @__PURE__ */ React.createElement(
      Overlay,
      {
        close,
        error,
        actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "ghost", onClick: close }, "Cancel"), /* @__PURE__ */ React.createElement(
          "button",
          {
            disabled: busy || !choice,
            onClick: () => run2(async () => {
              await attachChannel(session.relay, lane, choice);
              await addBoardLinkToCanvas(
                session.relay,
                choice,
                laneBoardUrl("https://oloapiu.github.io/buzzboard", lane),
                lane.owner,
                lane.repoId
              );
            })
          },
          "Attach"
        ))
      },
      /* @__PURE__ */ React.createElement("h2", null, "Attach a channel to ", lane.name),
      /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Dispatch messages and agent threads for this lane will live in the chosen channel."),
      channels === null ? /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Loading channels\u2026") : /* @__PURE__ */ React.createElement("select", { value: choice, onChange: (e) => setChoice(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "\u2014 pick a channel \u2014"), channels.map((c) => /* @__PURE__ */ React.createElement("option", { key: c.uuid, value: c.uuid }, "#", c.name)))
    );
  }

  // src/Board.tsx
  function Board({ data, session, refresh, busyRef, optimisticMove }) {
    const [modal, setModalState] = (0, import_react2.useState)({ kind: "none" });
    const [dropTarget, setDropTarget] = (0, import_react2.useState)(null);
    const [query, setQuery] = (0, import_react2.useState)("");
    const [laneNotice, setLaneNotice] = (0, import_react2.useState)("");
    const searchRef = (0, import_react2.useRef)(null);
    const dragging = (0, import_react2.useRef)(null);
    (0, import_react2.useEffect)(() => {
      const onKey = (e) => {
        const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
        if (e.key === "/" && !typing) {
          e.preventDefault();
          searchRef.current?.focus();
        } else if (e.key === "Escape" && e.target === searchRef.current) {
          setQuery("");
          searchRef.current?.blur();
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);
    const setModal = (m) => {
      busyRef.current = m.kind !== "none";
      setModalState(m);
    };
    const nameOf = (pk) => {
      if (!pk) return "";
      return data.names.get(pk.toLowerCase()) ?? pk.slice(0, 8);
    };
    const q = query.trim().toLowerCase();
    const laneMatches = (lane) => {
      if (!q) return true;
      if ([lane.name, lane.repoId, lane.description].some((s) => s.toLowerCase().includes(q))) {
        return true;
      }
      return (data.cards.get(lane.address) ?? []).some(
        (c) => c.subject.toLowerCase().includes(q) || c.labels.some((l) => l.toLowerCase().includes(q)) || (c.assignee ? nameOf(c.assignee).toLowerCase().includes(q) : false)
      );
    };
    const visibleLanes = data.lanes.filter(laneMatches);
    function onDrop(lane, column, e) {
      e.preventDefault();
      setDropTarget(null);
      const drag = dragging.current;
      dragging.current = null;
      if (!drag || drag.lane !== lane.address) {
        busyRef.current = false;
        return;
      }
      const all = data.cards.get(lane.address) ?? [];
      const card = all.find((c) => c.id === drag.cardId);
      if (!card) {
        busyRef.current = false;
        return;
      }
      const cell = e.currentTarget;
      const others = [...cell.querySelectorAll("[data-card]")].filter((el) => el.dataset.card !== card.id);
      let index = others.length;
      for (let i2 = 0; i2 < others.length; i2++) {
        const rect = others[i2].getBoundingClientRect();
        if (e.clientY < rect.top + rect.height / 2) {
          index = i2;
          break;
        }
      }
      const target = all.filter((c) => c.column === column && c.id !== card.id);
      const before = target.slice(0, index).reverse().find((c) => c.rank !== null) ?? null;
      const after = target.slice(index).find((c) => c.rank !== null) ?? null;
      const rank = rankBetween(before?.rank ?? "", after?.rank ?? "");
      optimisticMove(lane.address, card.id, column, rank);
      busyRef.current = true;
      moveCard(session.relay, lane, card, column, { before, after }).then(() => refresh()).catch((err) => {
        alert(String(err));
        return refresh();
      }).finally(() => {
        busyRef.current = modal.kind !== "none";
      });
    }
    return /* @__PURE__ */ React.createElement("main", { className: "board" }, laneNotice && /* @__PURE__ */ React.createElement("div", { className: "lane-notice", role: "status" }, /* @__PURE__ */ React.createElement("span", null, laneNotice), /* @__PURE__ */ React.createElement("button", { className: "icon-btn", title: "Dismiss", onClick: () => setLaneNotice("") }, /* @__PURE__ */ React.createElement(XIcon, null))), data.lanes.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "board-toolbar" }, /* @__PURE__ */ React.createElement("div", { className: "search" }, /* @__PURE__ */ React.createElement(SearchIcon, null), /* @__PURE__ */ React.createElement(
      "input",
      {
        ref: searchRef,
        value: query,
        onChange: (e) => setQuery(e.target.value),
        placeholder: "Filter lanes and cards\u2026",
        "aria-label": "Filter swimlanes"
      }
    ), query ? /* @__PURE__ */ React.createElement("button", { className: "icon-btn sm", title: "Clear", onClick: () => setQuery("") }, /* @__PURE__ */ React.createElement(XIcon, null)) : /* @__PURE__ */ React.createElement("kbd", { title: "Press / to search" }, "/")), q && /* @__PURE__ */ React.createElement("span", { className: "muted" }, visibleLanes.length, " of ", data.lanes.length, " lanes")), data.lanes.length === 0 && /* @__PURE__ */ React.createElement("p", { className: "muted center" }, "No lanes yet. Create a swimlane to start adding cards."), data.lanes.length > 0 && visibleLanes.length === 0 && /* @__PURE__ */ React.createElement("p", { className: "muted center" }, "No lanes or cards match \u201C", query, "\u201D."), visibleLanes.map((lane) => /* @__PURE__ */ React.createElement("section", { key: lane.address, className: "lane", id: `lane-${lane.repoId}` }, /* @__PURE__ */ React.createElement("div", { className: "lane-head" }, /* @__PURE__ */ React.createElement("div", { className: "lane-info" }, /* @__PURE__ */ React.createElement("div", { className: "lane-title-row" }, /* @__PURE__ */ React.createElement("h2", { className: "lane-name" }, lane.name), /* @__PURE__ */ React.createElement("div", { className: "lane-actions" }, lane.githubUrl && /* @__PURE__ */ React.createElement(
      "a",
      {
        className: "icon-btn sm",
        href: lane.githubUrl,
        target: "_blank",
        rel: "noreferrer",
        title: "GitHub repository"
      },
      /* @__PURE__ */ React.createElement(GithubIcon, null)
    ), lane.channelId && /* @__PURE__ */ React.createElement(CanvasLinkChip, { lane, session }), !session.builderlab && !lane.channelId && lane.owner === session.relay.pubkey && /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "pill warn",
        onClick: () => setModal({ kind: "attach-channel", lane })
      },
      /* @__PURE__ */ React.createElement(AlertIcon, null),
      "attach channel"
    ))), lane.description && /* @__PURE__ */ React.createElement("p", { className: "lane-desc" }, lane.description)), /* @__PURE__ */ React.createElement("button", { className: "ghost sm", onClick: () => setModal({ kind: "new-card", lane }) }, /* @__PURE__ */ React.createElement(PlusIcon, null), "Card")), /* @__PURE__ */ React.createElement("div", { className: "columns" }, COLUMNS.map((col) => {
      const cell = (data.cards.get(lane.address) ?? []).filter((c) => c.column === col);
      const cellKey = `${lane.address}:${col}`;
      return /* @__PURE__ */ React.createElement("div", { key: col, className: "column" }, /* @__PURE__ */ React.createElement("div", { className: "column-head" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: `dot dot-${col}` }), COLUMN_LABELS[col]), /* @__PURE__ */ React.createElement("span", { className: "count" }, cell.length)), /* @__PURE__ */ React.createElement(
        "div",
        {
          className: `cell${dropTarget === cellKey ? " drop-over" : ""}`,
          onDragOver: (e) => {
            if (dragging.current?.lane === lane.address) {
              e.preventDefault();
              if (dropTarget !== cellKey) setDropTarget(cellKey);
            }
          },
          onDragLeave: (e) => {
            if (e.currentTarget === e.target && dropTarget === cellKey) {
              setDropTarget(null);
            }
          },
          onDrop: (e) => onDrop(lane, col, e)
        },
        cell.map((card) => /* @__PURE__ */ React.createElement(
          "div",
          {
            key: card.id,
            "data-card": card.id,
            className: "card",
            draggable: true,
            onDragStart: () => {
              busyRef.current = true;
              dragging.current = { cardId: card.id, lane: lane.address };
            },
            onDragEnd: () => {
              busyRef.current = modal.kind !== "none";
              dragging.current = null;
              setDropTarget(null);
            },
            onClick: () => setModal({ kind: "card", card, lane })
          },
          /* @__PURE__ */ React.createElement("div", { className: "card-title" }, card.subject),
          /* @__PURE__ */ React.createElement("div", { className: "card-meta" }, card.blocked && /* @__PURE__ */ React.createElement("span", { className: "badge blocked" }, /* @__PURE__ */ React.createElement(AlertIcon, null), "Blocked"), card.labels.map((l) => /* @__PURE__ */ React.createElement("span", { key: l, className: "badge" }, l)), card.threadLink && (session.demo ? /* @__PURE__ */ React.createElement(
            "button",
            {
              className: "icon-btn sm",
              title: "Agent thread (demo)",
              onClick: (e) => {
                e.stopPropagation();
                setModal({ kind: "demo-thread", card });
              }
            },
            /* @__PURE__ */ React.createElement(MessageIcon, null)
          ) : /* @__PURE__ */ React.createElement(
            "a",
            {
              href: card.threadLink,
              className: "icon-btn sm",
              onClick: (e) => e.stopPropagation(),
              title: "Open thread in Buzz"
            },
            /* @__PURE__ */ React.createElement(MessageIcon, null)
          )), card.githubIssueUrl && /* @__PURE__ */ React.createElement(
            "a",
            {
              href: card.githubIssueUrl,
              className: "icon-btn sm",
              target: "_blank",
              rel: "noreferrer",
              onClick: (e) => e.stopPropagation(),
              title: "Mirrored GitHub issue"
            },
            /* @__PURE__ */ React.createElement(GithubIcon, null)
          ), card.assignee && /* @__PURE__ */ React.createElement("span", { className: "badge assignee", title: card.assignee }, /* @__PURE__ */ React.createElement(BotIcon, null), nameOf(card.assignee)))
        ))
      ));
    })))), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: data.lanes.length ? "new-lane" : "first-lane",
        onClick: () => setModal({ kind: "new-lane" })
      },
      "+ New swimlane"
    ), modal.kind === "card" && /* @__PURE__ */ React.createElement(
      CardModal,
      {
        card: modal.card,
        lane: modal.lane,
        session,
        agents: agentsForLane(data.agents, modal.lane),
        nameOf,
        onDemoThread: session.demo ? (card) => setModal({ kind: "demo-thread", card }) : void 0,
        onSpinOff: () => setModal({ kind: "new-card", lane: modal.lane, spinFrom: modal.card }),
        close: () => setModal({ kind: "none" }),
        refresh
      }
    ), modal.kind === "demo-thread" && /* @__PURE__ */ React.createElement(
      DemoThreadModal,
      {
        card: modal.card,
        nameOf,
        close: () => setModal({ kind: "none" })
      }
    ), modal.kind === "new-card" && /* @__PURE__ */ React.createElement(
      NewCardModal,
      {
        lane: modal.lane,
        session,
        spinFrom: modal.spinFrom,
        syncAgentName: modal.lane.syncAgent ? nameOf(modal.lane.syncAgent) : void 0,
        close: () => setModal({ kind: "none" }),
        refresh
      }
    ), modal.kind === "new-lane" && /* @__PURE__ */ React.createElement(
      NewLaneModal,
      {
        session,
        agents: data.agents,
        onCreated: (warning) => {
          setLaneNotice(warning);
          setQuery("");
        },
        close: () => setModal({ kind: "none" }),
        refresh
      }
    ), modal.kind === "attach-channel" && /* @__PURE__ */ React.createElement(
      AttachChannelModal,
      {
        lane: modal.lane,
        session,
        close: () => setModal({ kind: "none" }),
        refresh
      }
    ));
  }
  function CanvasLinkChip({ lane, session }) {
    const [state, setState] = (0, import_react2.useState)("idle");
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        className: `icon-btn sm${state === "done" ? " ok" : ""}`,
        disabled: state !== "idle",
        title: "Write an 'Open buzzboard' link into the lane channel's canvas",
        onClick: async () => {
          setState("busy");
          try {
            await addBoardLinkToCanvas(
              session.relay,
              lane.channelId,
              laneBoardUrl("https://oloapiu.github.io/buzzboard", lane),
              lane.owner,
              lane.repoId
            );
            setState("done");
            setTimeout(() => setState("idle"), 2e3);
          } catch (err) {
            setState("idle");
            alert(String(err));
          }
        }
      },
      state === "done" ? /* @__PURE__ */ React.createElement(CheckIcon, null) : /* @__PURE__ */ React.createElement(ClipboardIcon, null)
    );
  }
  function agentsForLane(agents, lane) {
    return agents.map((a) => ({
      ...a,
      inChannel: lane.channelId ? a.channels.has(lane.channelId) : false
    })).sort((a, b) => Number(b.inChannel) - Number(a.inChannel) || a.name.localeCompare(b.name));
  }

  // node_modules/@noble/hashes/utils.js
  function isBytes(a) {
    return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
  }
  function anumber(n, title = "") {
    if (!Number.isSafeInteger(n) || n < 0) {
      const prefix = title && `"${title}" `;
      throw new Error(`${prefix}expected integer >= 0, got ${n}`);
    }
  }
  function abytes(value, length, title = "") {
    const bytes = isBytes(value);
    const len = value?.length;
    const needsLen = length !== void 0;
    if (!bytes || needsLen && len !== length) {
      const prefix = title && `"${title}" `;
      const ofLen = needsLen ? ` of length ${length}` : "";
      const got = bytes ? `length=${len}` : `type=${typeof value}`;
      throw new Error(prefix + "expected Uint8Array" + ofLen + ", got " + got);
    }
    return value;
  }
  function aexists(instance, checkFinished = true) {
    if (instance.destroyed)
      throw new Error("Hash instance has been destroyed");
    if (checkFinished && instance.finished)
      throw new Error("Hash#digest() has already been called");
  }
  function aoutput(out, instance) {
    abytes(out, void 0, "digestInto() output");
    const min = instance.outputLen;
    if (out.length < min) {
      throw new Error('"digestInto() output" expected to be of length >=' + min);
    }
  }
  function clean(...arrays) {
    for (let i2 = 0; i2 < arrays.length; i2++) {
      arrays[i2].fill(0);
    }
  }
  function createView(arr) {
    return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
  }
  function rotr(word, shift) {
    return word << 32 - shift | word >>> shift;
  }
  var hasHexBuiltin = /* @__PURE__ */ (() => (
    // @ts-ignore
    typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
  ))();
  var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i2) => i2.toString(16).padStart(2, "0"));
  function bytesToHex(bytes) {
    abytes(bytes);
    if (hasHexBuiltin)
      return bytes.toHex();
    let hex = "";
    for (let i2 = 0; i2 < bytes.length; i2++) {
      hex += hexes[bytes[i2]];
    }
    return hex;
  }
  var asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
  function asciiToBase16(ch) {
    if (ch >= asciis._0 && ch <= asciis._9)
      return ch - asciis._0;
    if (ch >= asciis.A && ch <= asciis.F)
      return ch - (asciis.A - 10);
    if (ch >= asciis.a && ch <= asciis.f)
      return ch - (asciis.a - 10);
    return;
  }
  function hexToBytes(hex) {
    if (typeof hex !== "string")
      throw new Error("hex string expected, got " + typeof hex);
    if (hasHexBuiltin)
      return Uint8Array.fromHex(hex);
    const hl = hex.length;
    const al = hl / 2;
    if (hl % 2)
      throw new Error("hex string expected, got unpadded hex of length " + hl);
    const array = new Uint8Array(al);
    for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
      const n1 = asciiToBase16(hex.charCodeAt(hi));
      const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
      if (n1 === void 0 || n2 === void 0) {
        const char = hex[hi] + hex[hi + 1];
        throw new Error('hex string expected, got non-hex character "' + char + '" at index ' + hi);
      }
      array[ai] = n1 * 16 + n2;
    }
    return array;
  }
  function concatBytes(...arrays) {
    let sum = 0;
    for (let i2 = 0; i2 < arrays.length; i2++) {
      const a = arrays[i2];
      abytes(a);
      sum += a.length;
    }
    const res = new Uint8Array(sum);
    for (let i2 = 0, pad = 0; i2 < arrays.length; i2++) {
      const a = arrays[i2];
      res.set(a, pad);
      pad += a.length;
    }
    return res;
  }
  function createHasher(hashCons, info = {}) {
    const hashC = (msg, opts) => hashCons(opts).update(msg).digest();
    const tmp = hashCons(void 0);
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.create = (opts) => hashCons(opts);
    Object.assign(hashC, info);
    return Object.freeze(hashC);
  }
  function randomBytes(bytesLength = 32) {
    const cr = typeof globalThis === "object" ? globalThis.crypto : null;
    if (typeof cr?.getRandomValues !== "function")
      throw new Error("crypto.getRandomValues must be defined");
    return cr.getRandomValues(new Uint8Array(bytesLength));
  }
  var oidNist = (suffix) => ({
    oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
  });

  // node_modules/@noble/hashes/_md.js
  function Chi(a, b, c) {
    return a & b ^ ~a & c;
  }
  function Maj(a, b, c) {
    return a & b ^ a & c ^ b & c;
  }
  var HashMD = class {
    blockLen;
    outputLen;
    padOffset;
    isLE;
    // For partial updates less than block size
    buffer;
    view;
    finished = false;
    length = 0;
    pos = 0;
    destroyed = false;
    constructor(blockLen, outputLen, padOffset, isLE) {
      this.blockLen = blockLen;
      this.outputLen = outputLen;
      this.padOffset = padOffset;
      this.isLE = isLE;
      this.buffer = new Uint8Array(blockLen);
      this.view = createView(this.buffer);
    }
    update(data) {
      aexists(this);
      abytes(data);
      const { view, buffer, blockLen } = this;
      const len = data.length;
      for (let pos = 0; pos < len; ) {
        const take = Math.min(blockLen - this.pos, len - pos);
        if (take === blockLen) {
          const dataView = createView(data);
          for (; blockLen <= len - pos; pos += blockLen)
            this.process(dataView, pos);
          continue;
        }
        buffer.set(data.subarray(pos, pos + take), this.pos);
        this.pos += take;
        pos += take;
        if (this.pos === blockLen) {
          this.process(view, 0);
          this.pos = 0;
        }
      }
      this.length += data.length;
      this.roundClean();
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const { buffer, view, blockLen, isLE } = this;
      let { pos } = this;
      buffer[pos++] = 128;
      clean(this.buffer.subarray(pos));
      if (this.padOffset > blockLen - pos) {
        this.process(view, 0);
        pos = 0;
      }
      for (let i2 = pos; i2 < blockLen; i2++)
        buffer[i2] = 0;
      view.setBigUint64(blockLen - 8, BigInt(this.length * 8), isLE);
      this.process(view, 0);
      const oview = createView(out);
      const len = this.outputLen;
      if (len % 4)
        throw new Error("_sha2: outputLen must be aligned to 32bit");
      const outLen = len / 4;
      const state = this.get();
      if (outLen > state.length)
        throw new Error("_sha2: outputLen bigger than state");
      for (let i2 = 0; i2 < outLen; i2++)
        oview.setUint32(4 * i2, state[i2], isLE);
    }
    digest() {
      const { buffer, outputLen } = this;
      this.digestInto(buffer);
      const res = buffer.slice(0, outputLen);
      this.destroy();
      return res;
    }
    _cloneInto(to) {
      to ||= new this.constructor();
      to.set(...this.get());
      const { blockLen, buffer, length, finished, destroyed, pos } = this;
      to.destroyed = destroyed;
      to.finished = finished;
      to.length = length;
      to.pos = pos;
      if (length % blockLen)
        to.buffer.set(buffer);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
  };
  var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
    1779033703,
    3144134277,
    1013904242,
    2773480762,
    1359893119,
    2600822924,
    528734635,
    1541459225
  ]);

  // node_modules/@noble/hashes/sha2.js
  var SHA256_K = /* @__PURE__ */ Uint32Array.from([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]);
  var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
  var SHA2_32B = class extends HashMD {
    constructor(outputLen) {
      super(64, outputLen, 8, false);
    }
    get() {
      const { A, B, C, D, E, F, G, H } = this;
      return [A, B, C, D, E, F, G, H];
    }
    // prettier-ignore
    set(A, B, C, D, E, F, G, H) {
      this.A = A | 0;
      this.B = B | 0;
      this.C = C | 0;
      this.D = D | 0;
      this.E = E | 0;
      this.F = F | 0;
      this.G = G | 0;
      this.H = H | 0;
    }
    process(view, offset) {
      for (let i2 = 0; i2 < 16; i2++, offset += 4)
        SHA256_W[i2] = view.getUint32(offset, false);
      for (let i2 = 16; i2 < 64; i2++) {
        const W15 = SHA256_W[i2 - 15];
        const W2 = SHA256_W[i2 - 2];
        const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
        const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
        SHA256_W[i2] = s1 + SHA256_W[i2 - 7] + s0 + SHA256_W[i2 - 16] | 0;
      }
      let { A, B, C, D, E, F, G, H } = this;
      for (let i2 = 0; i2 < 64; i2++) {
        const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
        const T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i2] + SHA256_W[i2] | 0;
        const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
        const T2 = sigma0 + Maj(A, B, C) | 0;
        H = G;
        G = F;
        F = E;
        E = D + T1 | 0;
        D = C;
        C = B;
        B = A;
        A = T1 + T2 | 0;
      }
      A = A + this.A | 0;
      B = B + this.B | 0;
      C = C + this.C | 0;
      D = D + this.D | 0;
      E = E + this.E | 0;
      F = F + this.F | 0;
      G = G + this.G | 0;
      H = H + this.H | 0;
      this.set(A, B, C, D, E, F, G, H);
    }
    roundClean() {
      clean(SHA256_W);
    }
    destroy() {
      this.set(0, 0, 0, 0, 0, 0, 0, 0);
      clean(this.buffer);
    }
  };
  var _SHA256 = class extends SHA2_32B {
    // We cannot use array here since array allows indexing by variable
    // which means optimizer/compiler cannot use registers.
    A = SHA256_IV[0] | 0;
    B = SHA256_IV[1] | 0;
    C = SHA256_IV[2] | 0;
    D = SHA256_IV[3] | 0;
    E = SHA256_IV[4] | 0;
    F = SHA256_IV[5] | 0;
    G = SHA256_IV[6] | 0;
    H = SHA256_IV[7] | 0;
    constructor() {
      super(32);
    }
  };
  var sha256 = /* @__PURE__ */ createHasher(
    () => new _SHA256(),
    /* @__PURE__ */ oidNist(1)
  );

  // node_modules/@noble/curves/utils.js
  var _0n = /* @__PURE__ */ BigInt(0);
  var _1n = /* @__PURE__ */ BigInt(1);
  function abool(value, title = "") {
    if (typeof value !== "boolean") {
      const prefix = title && `"${title}" `;
      throw new Error(prefix + "expected boolean, got type=" + typeof value);
    }
    return value;
  }
  function abignumber(n) {
    if (typeof n === "bigint") {
      if (!isPosBig(n))
        throw new Error("positive bigint expected, got " + n);
    } else
      anumber(n);
    return n;
  }
  function hexToNumber(hex) {
    if (typeof hex !== "string")
      throw new Error("hex string expected, got " + typeof hex);
    return hex === "" ? _0n : BigInt("0x" + hex);
  }
  function bytesToNumberBE(bytes) {
    return hexToNumber(bytesToHex(bytes));
  }
  function bytesToNumberLE(bytes) {
    return hexToNumber(bytesToHex(copyBytes(abytes(bytes)).reverse()));
  }
  function numberToBytesBE(n, len) {
    anumber(len);
    n = abignumber(n);
    const res = hexToBytes(n.toString(16).padStart(len * 2, "0"));
    if (res.length !== len)
      throw new Error("number too large");
    return res;
  }
  function numberToBytesLE(n, len) {
    return numberToBytesBE(n, len).reverse();
  }
  function copyBytes(bytes) {
    return Uint8Array.from(bytes);
  }
  function asciiToBytes(ascii) {
    return Uint8Array.from(ascii, (c, i2) => {
      const charCode = c.charCodeAt(0);
      if (c.length !== 1 || charCode > 127) {
        throw new Error(`string contains non-ASCII character "${ascii[i2]}" with code ${charCode} at position ${i2}`);
      }
      return charCode;
    });
  }
  var isPosBig = (n) => typeof n === "bigint" && _0n <= n;
  function bitLen(n) {
    let len;
    for (len = 0; n > _0n; n >>= _1n, len += 1)
      ;
    return len;
  }
  var bitMask = (n) => (_1n << BigInt(n)) - _1n;
  function validateObject(object, fields = {}, optFields = {}) {
    if (!object || typeof object !== "object")
      throw new Error("expected valid options object");
    function checkField(fieldName, expectedType, isOpt) {
      const val = object[fieldName];
      if (isOpt && val === void 0)
        return;
      const current = typeof val;
      if (current !== expectedType || val === null)
        throw new Error(`param "${fieldName}" is invalid: expected ${expectedType}, got ${current}`);
    }
    const iter = (f, isOpt) => Object.entries(f).forEach(([k, v]) => checkField(k, v, isOpt));
    iter(fields, false);
    iter(optFields, true);
  }
  function memoized(fn) {
    const map = /* @__PURE__ */ new WeakMap();
    return (arg, ...args) => {
      const val = map.get(arg);
      if (val !== void 0)
        return val;
      const computed = fn(arg, ...args);
      map.set(arg, computed);
      return computed;
    };
  }

  // node_modules/@noble/curves/abstract/modular.js
  var _0n2 = /* @__PURE__ */ BigInt(0);
  var _1n2 = /* @__PURE__ */ BigInt(1);
  var _2n = /* @__PURE__ */ BigInt(2);
  var _3n = /* @__PURE__ */ BigInt(3);
  var _4n = /* @__PURE__ */ BigInt(4);
  var _5n = /* @__PURE__ */ BigInt(5);
  var _7n = /* @__PURE__ */ BigInt(7);
  var _8n = /* @__PURE__ */ BigInt(8);
  var _9n = /* @__PURE__ */ BigInt(9);
  var _16n = /* @__PURE__ */ BigInt(16);
  function mod(a, b) {
    const result = a % b;
    return result >= _0n2 ? result : b + result;
  }
  function pow2(x, power, modulo) {
    let res = x;
    while (power-- > _0n2) {
      res *= res;
      res %= modulo;
    }
    return res;
  }
  function invert(number, modulo) {
    if (number === _0n2)
      throw new Error("invert: expected non-zero number");
    if (modulo <= _0n2)
      throw new Error("invert: expected positive modulus, got " + modulo);
    let a = mod(number, modulo);
    let b = modulo;
    let x = _0n2, y = _1n2, u = _1n2, v = _0n2;
    while (a !== _0n2) {
      const q = b / a;
      const r = b % a;
      const m = x - u * q;
      const n = y - v * q;
      b = a, a = r, x = u, y = v, u = m, v = n;
    }
    const gcd2 = b;
    if (gcd2 !== _1n2)
      throw new Error("invert: does not exist");
    return mod(x, modulo);
  }
  function assertIsSquare(Fp, root, n) {
    if (!Fp.eql(Fp.sqr(root), n))
      throw new Error("Cannot find square root");
  }
  function sqrt3mod4(Fp, n) {
    const p1div4 = (Fp.ORDER + _1n2) / _4n;
    const root = Fp.pow(n, p1div4);
    assertIsSquare(Fp, root, n);
    return root;
  }
  function sqrt5mod8(Fp, n) {
    const p5div8 = (Fp.ORDER - _5n) / _8n;
    const n2 = Fp.mul(n, _2n);
    const v = Fp.pow(n2, p5div8);
    const nv = Fp.mul(n, v);
    const i2 = Fp.mul(Fp.mul(nv, _2n), v);
    const root = Fp.mul(nv, Fp.sub(i2, Fp.ONE));
    assertIsSquare(Fp, root, n);
    return root;
  }
  function sqrt9mod16(P) {
    const Fp_ = Field(P);
    const tn = tonelliShanks(P);
    const c1 = tn(Fp_, Fp_.neg(Fp_.ONE));
    const c2 = tn(Fp_, c1);
    const c3 = tn(Fp_, Fp_.neg(c1));
    const c4 = (P + _7n) / _16n;
    return (Fp, n) => {
      let tv1 = Fp.pow(n, c4);
      let tv2 = Fp.mul(tv1, c1);
      const tv3 = Fp.mul(tv1, c2);
      const tv4 = Fp.mul(tv1, c3);
      const e1 = Fp.eql(Fp.sqr(tv2), n);
      const e2 = Fp.eql(Fp.sqr(tv3), n);
      tv1 = Fp.cmov(tv1, tv2, e1);
      tv2 = Fp.cmov(tv4, tv3, e2);
      const e3 = Fp.eql(Fp.sqr(tv2), n);
      const root = Fp.cmov(tv1, tv2, e3);
      assertIsSquare(Fp, root, n);
      return root;
    };
  }
  function tonelliShanks(P) {
    if (P < _3n)
      throw new Error("sqrt is not defined for small field");
    let Q = P - _1n2;
    let S = 0;
    while (Q % _2n === _0n2) {
      Q /= _2n;
      S++;
    }
    let Z = _2n;
    const _Fp = Field(P);
    while (FpLegendre(_Fp, Z) === 1) {
      if (Z++ > 1e3)
        throw new Error("Cannot find square root: probably non-prime P");
    }
    if (S === 1)
      return sqrt3mod4;
    let cc = _Fp.pow(Z, Q);
    const Q1div2 = (Q + _1n2) / _2n;
    return function tonelliSlow(Fp, n) {
      if (Fp.is0(n))
        return n;
      if (FpLegendre(Fp, n) !== 1)
        throw new Error("Cannot find square root");
      let M = S;
      let c = Fp.mul(Fp.ONE, cc);
      let t = Fp.pow(n, Q);
      let R = Fp.pow(n, Q1div2);
      while (!Fp.eql(t, Fp.ONE)) {
        if (Fp.is0(t))
          return Fp.ZERO;
        let i2 = 1;
        let t_tmp = Fp.sqr(t);
        while (!Fp.eql(t_tmp, Fp.ONE)) {
          i2++;
          t_tmp = Fp.sqr(t_tmp);
          if (i2 === M)
            throw new Error("Cannot find square root");
        }
        const exponent = _1n2 << BigInt(M - i2 - 1);
        const b = Fp.pow(c, exponent);
        M = i2;
        c = Fp.sqr(b);
        t = Fp.mul(t, c);
        R = Fp.mul(R, b);
      }
      return R;
    };
  }
  function FpSqrt(P) {
    if (P % _4n === _3n)
      return sqrt3mod4;
    if (P % _8n === _5n)
      return sqrt5mod8;
    if (P % _16n === _9n)
      return sqrt9mod16(P);
    return tonelliShanks(P);
  }
  var FIELD_FIELDS = [
    "create",
    "isValid",
    "is0",
    "neg",
    "inv",
    "sqrt",
    "sqr",
    "eql",
    "add",
    "sub",
    "mul",
    "pow",
    "div",
    "addN",
    "subN",
    "mulN",
    "sqrN"
  ];
  function validateField(field) {
    const initial = {
      ORDER: "bigint",
      BYTES: "number",
      BITS: "number"
    };
    const opts = FIELD_FIELDS.reduce((map, val) => {
      map[val] = "function";
      return map;
    }, initial);
    validateObject(field, opts);
    return field;
  }
  function FpPow(Fp, num2, power) {
    if (power < _0n2)
      throw new Error("invalid exponent, negatives unsupported");
    if (power === _0n2)
      return Fp.ONE;
    if (power === _1n2)
      return num2;
    let p = Fp.ONE;
    let d = num2;
    while (power > _0n2) {
      if (power & _1n2)
        p = Fp.mul(p, d);
      d = Fp.sqr(d);
      power >>= _1n2;
    }
    return p;
  }
  function FpInvertBatch(Fp, nums, passZero = false) {
    const inverted = new Array(nums.length).fill(passZero ? Fp.ZERO : void 0);
    const multipliedAcc = nums.reduce((acc, num2, i2) => {
      if (Fp.is0(num2))
        return acc;
      inverted[i2] = acc;
      return Fp.mul(acc, num2);
    }, Fp.ONE);
    const invertedAcc = Fp.inv(multipliedAcc);
    nums.reduceRight((acc, num2, i2) => {
      if (Fp.is0(num2))
        return acc;
      inverted[i2] = Fp.mul(acc, inverted[i2]);
      return Fp.mul(acc, num2);
    }, invertedAcc);
    return inverted;
  }
  function FpLegendre(Fp, n) {
    const p1mod2 = (Fp.ORDER - _1n2) / _2n;
    const powered = Fp.pow(n, p1mod2);
    const yes = Fp.eql(powered, Fp.ONE);
    const zero = Fp.eql(powered, Fp.ZERO);
    const no = Fp.eql(powered, Fp.neg(Fp.ONE));
    if (!yes && !zero && !no)
      throw new Error("invalid Legendre symbol result");
    return yes ? 1 : zero ? 0 : -1;
  }
  function nLength(n, nBitLength) {
    if (nBitLength !== void 0)
      anumber(nBitLength);
    const _nBitLength = nBitLength !== void 0 ? nBitLength : n.toString(2).length;
    const nByteLength = Math.ceil(_nBitLength / 8);
    return { nBitLength: _nBitLength, nByteLength };
  }
  var _Field = class {
    ORDER;
    BITS;
    BYTES;
    isLE;
    ZERO = _0n2;
    ONE = _1n2;
    _lengths;
    _sqrt;
    // cached sqrt
    _mod;
    constructor(ORDER, opts = {}) {
      if (ORDER <= _0n2)
        throw new Error("invalid field: expected ORDER > 0, got " + ORDER);
      let _nbitLength = void 0;
      this.isLE = false;
      if (opts != null && typeof opts === "object") {
        if (typeof opts.BITS === "number")
          _nbitLength = opts.BITS;
        if (typeof opts.sqrt === "function")
          this.sqrt = opts.sqrt;
        if (typeof opts.isLE === "boolean")
          this.isLE = opts.isLE;
        if (opts.allowedLengths)
          this._lengths = opts.allowedLengths?.slice();
        if (typeof opts.modFromBytes === "boolean")
          this._mod = opts.modFromBytes;
      }
      const { nBitLength, nByteLength } = nLength(ORDER, _nbitLength);
      if (nByteLength > 2048)
        throw new Error("invalid field: expected ORDER of <= 2048 bytes");
      this.ORDER = ORDER;
      this.BITS = nBitLength;
      this.BYTES = nByteLength;
      this._sqrt = void 0;
      Object.preventExtensions(this);
    }
    create(num2) {
      return mod(num2, this.ORDER);
    }
    isValid(num2) {
      if (typeof num2 !== "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof num2);
      return _0n2 <= num2 && num2 < this.ORDER;
    }
    is0(num2) {
      return num2 === _0n2;
    }
    // is valid and invertible
    isValidNot0(num2) {
      return !this.is0(num2) && this.isValid(num2);
    }
    isOdd(num2) {
      return (num2 & _1n2) === _1n2;
    }
    neg(num2) {
      return mod(-num2, this.ORDER);
    }
    eql(lhs, rhs) {
      return lhs === rhs;
    }
    sqr(num2) {
      return mod(num2 * num2, this.ORDER);
    }
    add(lhs, rhs) {
      return mod(lhs + rhs, this.ORDER);
    }
    sub(lhs, rhs) {
      return mod(lhs - rhs, this.ORDER);
    }
    mul(lhs, rhs) {
      return mod(lhs * rhs, this.ORDER);
    }
    pow(num2, power) {
      return FpPow(this, num2, power);
    }
    div(lhs, rhs) {
      return mod(lhs * invert(rhs, this.ORDER), this.ORDER);
    }
    // Same as above, but doesn't normalize
    sqrN(num2) {
      return num2 * num2;
    }
    addN(lhs, rhs) {
      return lhs + rhs;
    }
    subN(lhs, rhs) {
      return lhs - rhs;
    }
    mulN(lhs, rhs) {
      return lhs * rhs;
    }
    inv(num2) {
      return invert(num2, this.ORDER);
    }
    sqrt(num2) {
      if (!this._sqrt)
        this._sqrt = FpSqrt(this.ORDER);
      return this._sqrt(this, num2);
    }
    toBytes(num2) {
      return this.isLE ? numberToBytesLE(num2, this.BYTES) : numberToBytesBE(num2, this.BYTES);
    }
    fromBytes(bytes, skipValidation = false) {
      abytes(bytes);
      const { _lengths: allowedLengths, BYTES, isLE, ORDER, _mod: modFromBytes } = this;
      if (allowedLengths) {
        if (!allowedLengths.includes(bytes.length) || bytes.length > BYTES) {
          throw new Error("Field.fromBytes: expected " + allowedLengths + " bytes, got " + bytes.length);
        }
        const padded = new Uint8Array(BYTES);
        padded.set(bytes, isLE ? 0 : padded.length - bytes.length);
        bytes = padded;
      }
      if (bytes.length !== BYTES)
        throw new Error("Field.fromBytes: expected " + BYTES + " bytes, got " + bytes.length);
      let scalar = isLE ? bytesToNumberLE(bytes) : bytesToNumberBE(bytes);
      if (modFromBytes)
        scalar = mod(scalar, ORDER);
      if (!skipValidation) {
        if (!this.isValid(scalar))
          throw new Error("invalid field element: outside of range 0..ORDER");
      }
      return scalar;
    }
    // TODO: we don't need it here, move out to separate fn
    invertBatch(lst) {
      return FpInvertBatch(this, lst);
    }
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov(a, b, condition) {
      return condition ? b : a;
    }
  };
  function Field(ORDER, opts = {}) {
    return new _Field(ORDER, opts);
  }
  function getFieldBytesLength(fieldOrder) {
    if (typeof fieldOrder !== "bigint")
      throw new Error("field order must be bigint");
    const bitLength = fieldOrder.toString(2).length;
    return Math.ceil(bitLength / 8);
  }
  function getMinHashLength(fieldOrder) {
    const length = getFieldBytesLength(fieldOrder);
    return length + Math.ceil(length / 2);
  }
  function mapHashToField(key2, fieldOrder, isLE = false) {
    abytes(key2);
    const len = key2.length;
    const fieldLen = getFieldBytesLength(fieldOrder);
    const minLen = getMinHashLength(fieldOrder);
    if (len < 16 || len < minLen || len > 1024)
      throw new Error("expected " + minLen + "-1024 bytes of input, got " + len);
    const num2 = isLE ? bytesToNumberLE(key2) : bytesToNumberBE(key2);
    const reduced = mod(num2, fieldOrder - _1n2) + _1n2;
    return isLE ? numberToBytesLE(reduced, fieldLen) : numberToBytesBE(reduced, fieldLen);
  }

  // node_modules/@noble/curves/abstract/curve.js
  var _0n3 = /* @__PURE__ */ BigInt(0);
  var _1n3 = /* @__PURE__ */ BigInt(1);
  function negateCt(condition, item) {
    const neg = item.negate();
    return condition ? neg : item;
  }
  function normalizeZ(c, points) {
    const invertedZs = FpInvertBatch(c.Fp, points.map((p) => p.Z));
    return points.map((p, i2) => c.fromAffine(p.toAffine(invertedZs[i2])));
  }
  function validateW(W, bits) {
    if (!Number.isSafeInteger(W) || W <= 0 || W > bits)
      throw new Error("invalid window size, expected [1.." + bits + "], got W=" + W);
  }
  function calcWOpts(W, scalarBits) {
    validateW(W, scalarBits);
    const windows = Math.ceil(scalarBits / W) + 1;
    const windowSize = 2 ** (W - 1);
    const maxNumber = 2 ** W;
    const mask = bitMask(W);
    const shiftBy = BigInt(W);
    return { windows, windowSize, mask, maxNumber, shiftBy };
  }
  function calcOffsets(n, window2, wOpts) {
    const { windowSize, mask, maxNumber, shiftBy } = wOpts;
    let wbits = Number(n & mask);
    let nextN = n >> shiftBy;
    if (wbits > windowSize) {
      wbits -= maxNumber;
      nextN += _1n3;
    }
    const offsetStart = window2 * windowSize;
    const offset = offsetStart + Math.abs(wbits) - 1;
    const isZero = wbits === 0;
    const isNeg = wbits < 0;
    const isNegF = window2 % 2 !== 0;
    const offsetF = offsetStart;
    return { nextN, offset, isZero, isNeg, isNegF, offsetF };
  }
  var pointPrecomputes = /* @__PURE__ */ new WeakMap();
  var pointWindowSizes = /* @__PURE__ */ new WeakMap();
  function getW(P) {
    return pointWindowSizes.get(P) || 1;
  }
  function assert0(n) {
    if (n !== _0n3)
      throw new Error("invalid wNAF");
  }
  var wNAF = class {
    BASE;
    ZERO;
    Fn;
    bits;
    // Parametrized with a given Point class (not individual point)
    constructor(Point, bits) {
      this.BASE = Point.BASE;
      this.ZERO = Point.ZERO;
      this.Fn = Point.Fn;
      this.bits = bits;
    }
    // non-const time multiplication ladder
    _unsafeLadder(elm, n, p = this.ZERO) {
      let d = elm;
      while (n > _0n3) {
        if (n & _1n3)
          p = p.add(d);
        d = d.double();
        n >>= _1n3;
      }
      return p;
    }
    /**
     * Creates a wNAF precomputation window. Used for caching.
     * Default window size is set by `utils.precompute()` and is equal to 8.
     * Number of precomputed points depends on the curve size:
     * 2^(𝑊−1) * (Math.ceil(𝑛 / 𝑊) + 1), where:
     * - 𝑊 is the window size
     * - 𝑛 is the bitlength of the curve order.
     * For a 256-bit curve and window size 8, the number of precomputed points is 128 * 33 = 4224.
     * @param point Point instance
     * @param W window size
     * @returns precomputed point tables flattened to a single array
     */
    precomputeWindow(point, W) {
      const { windows, windowSize } = calcWOpts(W, this.bits);
      const points = [];
      let p = point;
      let base2 = p;
      for (let window2 = 0; window2 < windows; window2++) {
        base2 = p;
        points.push(base2);
        for (let i2 = 1; i2 < windowSize; i2++) {
          base2 = base2.add(p);
          points.push(base2);
        }
        p = base2.double();
      }
      return points;
    }
    /**
     * Implements ec multiplication using precomputed tables and w-ary non-adjacent form.
     * More compact implementation:
     * https://github.com/paulmillr/noble-secp256k1/blob/47cb1669b6e506ad66b35fe7d76132ae97465da2/index.ts#L502-L541
     * @returns real and fake (for const-time) points
     */
    wNAF(W, precomputes, n) {
      if (!this.Fn.isValid(n))
        throw new Error("invalid scalar");
      let p = this.ZERO;
      let f = this.BASE;
      const wo = calcWOpts(W, this.bits);
      for (let window2 = 0; window2 < wo.windows; window2++) {
        const { nextN, offset, isZero, isNeg, isNegF, offsetF } = calcOffsets(n, window2, wo);
        n = nextN;
        if (isZero) {
          f = f.add(negateCt(isNegF, precomputes[offsetF]));
        } else {
          p = p.add(negateCt(isNeg, precomputes[offset]));
        }
      }
      assert0(n);
      return { p, f };
    }
    /**
     * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
     * @param acc accumulator point to add result of multiplication
     * @returns point
     */
    wNAFUnsafe(W, precomputes, n, acc = this.ZERO) {
      const wo = calcWOpts(W, this.bits);
      for (let window2 = 0; window2 < wo.windows; window2++) {
        if (n === _0n3)
          break;
        const { nextN, offset, isZero, isNeg } = calcOffsets(n, window2, wo);
        n = nextN;
        if (isZero) {
          continue;
        } else {
          const item = precomputes[offset];
          acc = acc.add(isNeg ? item.negate() : item);
        }
      }
      assert0(n);
      return acc;
    }
    getPrecomputes(W, point, transform) {
      let comp = pointPrecomputes.get(point);
      if (!comp) {
        comp = this.precomputeWindow(point, W);
        if (W !== 1) {
          if (typeof transform === "function")
            comp = transform(comp);
          pointPrecomputes.set(point, comp);
        }
      }
      return comp;
    }
    cached(point, scalar, transform) {
      const W = getW(point);
      return this.wNAF(W, this.getPrecomputes(W, point, transform), scalar);
    }
    unsafe(point, scalar, transform, prev) {
      const W = getW(point);
      if (W === 1)
        return this._unsafeLadder(point, scalar, prev);
      return this.wNAFUnsafe(W, this.getPrecomputes(W, point, transform), scalar, prev);
    }
    // We calculate precomputes for elliptic curve point multiplication
    // using windowed method. This specifies window size and
    // stores precomputed values. Usually only base point would be precomputed.
    createCache(P, W) {
      validateW(W, this.bits);
      pointWindowSizes.set(P, W);
      pointPrecomputes.delete(P);
    }
    hasCache(elm) {
      return getW(elm) !== 1;
    }
  };
  function mulEndoUnsafe(Point, point, k1, k2) {
    let acc = point;
    let p1 = Point.ZERO;
    let p2 = Point.ZERO;
    while (k1 > _0n3 || k2 > _0n3) {
      if (k1 & _1n3)
        p1 = p1.add(acc);
      if (k2 & _1n3)
        p2 = p2.add(acc);
      acc = acc.double();
      k1 >>= _1n3;
      k2 >>= _1n3;
    }
    return { p1, p2 };
  }
  function createField(order, field, isLE) {
    if (field) {
      if (field.ORDER !== order)
        throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
      validateField(field);
      return field;
    } else {
      return Field(order, { isLE });
    }
  }
  function createCurveFields(type, CURVE, curveOpts = {}, FpFnLE) {
    if (FpFnLE === void 0)
      FpFnLE = type === "edwards";
    if (!CURVE || typeof CURVE !== "object")
      throw new Error(`expected valid ${type} CURVE object`);
    for (const p of ["p", "n", "h"]) {
      const val = CURVE[p];
      if (!(typeof val === "bigint" && val > _0n3))
        throw new Error(`CURVE.${p} must be positive bigint`);
    }
    const Fp = createField(CURVE.p, curveOpts.Fp, FpFnLE);
    const Fn = createField(CURVE.n, curveOpts.Fn, FpFnLE);
    const _b = type === "weierstrass" ? "b" : "d";
    const params = ["Gx", "Gy", "a", _b];
    for (const p of params) {
      if (!Fp.isValid(CURVE[p]))
        throw new Error(`CURVE.${p} must be valid field element of CURVE.Fp`);
    }
    CURVE = Object.freeze(Object.assign({}, CURVE));
    return { CURVE, Fp, Fn };
  }
  function createKeygen(randomSecretKey, getPublicKey2) {
    return function keygen(seed) {
      const secretKey = randomSecretKey(seed);
      return { secretKey, publicKey: getPublicKey2(secretKey) };
    };
  }

  // node_modules/@noble/curves/abstract/weierstrass.js
  var divNearest = (num2, den) => (num2 + (num2 >= 0 ? den : -den) / _2n2) / den;
  function _splitEndoScalar(k, basis, n) {
    const [[a1, b1], [a2, b2]] = basis;
    const c1 = divNearest(b2 * k, n);
    const c2 = divNearest(-b1 * k, n);
    let k1 = k - c1 * a1 - c2 * a2;
    let k2 = -c1 * b1 - c2 * b2;
    const k1neg = k1 < _0n4;
    const k2neg = k2 < _0n4;
    if (k1neg)
      k1 = -k1;
    if (k2neg)
      k2 = -k2;
    const MAX_NUM = bitMask(Math.ceil(bitLen(n) / 2)) + _1n4;
    if (k1 < _0n4 || k1 >= MAX_NUM || k2 < _0n4 || k2 >= MAX_NUM) {
      throw new Error("splitScalar (endomorphism): failed, k=" + k);
    }
    return { k1neg, k1, k2neg, k2 };
  }
  var _0n4 = BigInt(0);
  var _1n4 = BigInt(1);
  var _2n2 = BigInt(2);
  var _3n2 = BigInt(3);
  var _4n2 = BigInt(4);
  function weierstrass(params, extraOpts = {}) {
    const validated = createCurveFields("weierstrass", params, extraOpts);
    const { Fp, Fn } = validated;
    let CURVE = validated.CURVE;
    const { h: cofactor, n: CURVE_ORDER } = CURVE;
    validateObject(extraOpts, {}, {
      allowInfinityPoint: "boolean",
      clearCofactor: "function",
      isTorsionFree: "function",
      fromBytes: "function",
      toBytes: "function",
      endo: "object"
    });
    const { endo } = extraOpts;
    if (endo) {
      if (!Fp.is0(CURVE.a) || typeof endo.beta !== "bigint" || !Array.isArray(endo.basises)) {
        throw new Error('invalid endo: expected "beta": bigint and "basises": array');
      }
    }
    const lengths = getWLengths(Fp, Fn);
    function assertCompressionIsSupported() {
      if (!Fp.isOdd)
        throw new Error("compression is not supported: Field does not have .isOdd()");
    }
    function pointToBytes2(_c, point, isCompressed) {
      const { x, y } = point.toAffine();
      const bx = Fp.toBytes(x);
      abool(isCompressed, "isCompressed");
      if (isCompressed) {
        assertCompressionIsSupported();
        const hasEvenY = !Fp.isOdd(y);
        return concatBytes(pprefix(hasEvenY), bx);
      } else {
        return concatBytes(Uint8Array.of(4), bx, Fp.toBytes(y));
      }
    }
    function pointFromBytes(bytes) {
      abytes(bytes, void 0, "Point");
      const { publicKey: comp, publicKeyUncompressed: uncomp } = lengths;
      const length = bytes.length;
      const head = bytes[0];
      const tail = bytes.subarray(1);
      if (length === comp && (head === 2 || head === 3)) {
        const x = Fp.fromBytes(tail);
        if (!Fp.isValid(x))
          throw new Error("bad point: is not on curve, wrong x");
        const y2 = weierstrassEquation(x);
        let y;
        try {
          y = Fp.sqrt(y2);
        } catch (sqrtError) {
          const err = sqrtError instanceof Error ? ": " + sqrtError.message : "";
          throw new Error("bad point: is not on curve, sqrt error" + err);
        }
        assertCompressionIsSupported();
        const evenY = Fp.isOdd(y);
        const evenH = (head & 1) === 1;
        if (evenH !== evenY)
          y = Fp.neg(y);
        return { x, y };
      } else if (length === uncomp && head === 4) {
        const L = Fp.BYTES;
        const x = Fp.fromBytes(tail.subarray(0, L));
        const y = Fp.fromBytes(tail.subarray(L, L * 2));
        if (!isValidXY(x, y))
          throw new Error("bad point: is not on curve");
        return { x, y };
      } else {
        throw new Error(`bad point: got length ${length}, expected compressed=${comp} or uncompressed=${uncomp}`);
      }
    }
    const encodePoint = extraOpts.toBytes || pointToBytes2;
    const decodePoint = extraOpts.fromBytes || pointFromBytes;
    function weierstrassEquation(x) {
      const x2 = Fp.sqr(x);
      const x3 = Fp.mul(x2, x);
      return Fp.add(Fp.add(x3, Fp.mul(x, CURVE.a)), CURVE.b);
    }
    function isValidXY(x, y) {
      const left = Fp.sqr(y);
      const right = weierstrassEquation(x);
      return Fp.eql(left, right);
    }
    if (!isValidXY(CURVE.Gx, CURVE.Gy))
      throw new Error("bad curve params: generator point");
    const _4a3 = Fp.mul(Fp.pow(CURVE.a, _3n2), _4n2);
    const _27b2 = Fp.mul(Fp.sqr(CURVE.b), BigInt(27));
    if (Fp.is0(Fp.add(_4a3, _27b2)))
      throw new Error("bad curve params: a or b");
    function acoord(title, n, banZero = false) {
      if (!Fp.isValid(n) || banZero && Fp.is0(n))
        throw new Error(`bad point coordinate ${title}`);
      return n;
    }
    function aprjpoint(other) {
      if (!(other instanceof Point))
        throw new Error("Weierstrass Point expected");
    }
    function splitEndoScalarN(k) {
      if (!endo || !endo.basises)
        throw new Error("no endo");
      return _splitEndoScalar(k, endo.basises, Fn.ORDER);
    }
    const toAffineMemo = memoized((p, iz) => {
      const { X, Y, Z } = p;
      if (Fp.eql(Z, Fp.ONE))
        return { x: X, y: Y };
      const is0 = p.is0();
      if (iz == null)
        iz = is0 ? Fp.ONE : Fp.inv(Z);
      const x = Fp.mul(X, iz);
      const y = Fp.mul(Y, iz);
      const zz = Fp.mul(Z, iz);
      if (is0)
        return { x: Fp.ZERO, y: Fp.ZERO };
      if (!Fp.eql(zz, Fp.ONE))
        throw new Error("invZ was invalid");
      return { x, y };
    });
    const assertValidMemo = memoized((p) => {
      if (p.is0()) {
        if (extraOpts.allowInfinityPoint && !Fp.is0(p.Y))
          return;
        throw new Error("bad point: ZERO");
      }
      const { x, y } = p.toAffine();
      if (!Fp.isValid(x) || !Fp.isValid(y))
        throw new Error("bad point: x or y not field elements");
      if (!isValidXY(x, y))
        throw new Error("bad point: equation left != right");
      if (!p.isTorsionFree())
        throw new Error("bad point: not in prime-order subgroup");
      return true;
    });
    function finishEndo(endoBeta, k1p, k2p, k1neg, k2neg) {
      k2p = new Point(Fp.mul(k2p.X, endoBeta), k2p.Y, k2p.Z);
      k1p = negateCt(k1neg, k1p);
      k2p = negateCt(k2neg, k2p);
      return k1p.add(k2p);
    }
    class Point {
      // base / generator point
      static BASE = new Point(CURVE.Gx, CURVE.Gy, Fp.ONE);
      // zero / infinity / identity point
      static ZERO = new Point(Fp.ZERO, Fp.ONE, Fp.ZERO);
      // 0, 1, 0
      // math field
      static Fp = Fp;
      // scalar field
      static Fn = Fn;
      X;
      Y;
      Z;
      /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
      constructor(X, Y, Z) {
        this.X = acoord("x", X);
        this.Y = acoord("y", Y, true);
        this.Z = acoord("z", Z);
        Object.freeze(this);
      }
      static CURVE() {
        return CURVE;
      }
      /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
      static fromAffine(p) {
        const { x, y } = p || {};
        if (!p || !Fp.isValid(x) || !Fp.isValid(y))
          throw new Error("invalid affine point");
        if (p instanceof Point)
          throw new Error("projective point not allowed");
        if (Fp.is0(x) && Fp.is0(y))
          return Point.ZERO;
        return new Point(x, y, Fp.ONE);
      }
      static fromBytes(bytes) {
        const P = Point.fromAffine(decodePoint(abytes(bytes, void 0, "point")));
        P.assertValidity();
        return P;
      }
      static fromHex(hex) {
        return Point.fromBytes(hexToBytes(hex));
      }
      get x() {
        return this.toAffine().x;
      }
      get y() {
        return this.toAffine().y;
      }
      /**
       *
       * @param windowSize
       * @param isLazy true will defer table computation until the first multiplication
       * @returns
       */
      precompute(windowSize = 8, isLazy = true) {
        wnaf.createCache(this, windowSize);
        if (!isLazy)
          this.multiply(_3n2);
        return this;
      }
      // TODO: return `this`
      /** A point on curve is valid if it conforms to equation. */
      assertValidity() {
        assertValidMemo(this);
      }
      hasEvenY() {
        const { y } = this.toAffine();
        if (!Fp.isOdd)
          throw new Error("Field doesn't support isOdd");
        return !Fp.isOdd(y);
      }
      /** Compare one point to another. */
      equals(other) {
        aprjpoint(other);
        const { X: X1, Y: Y1, Z: Z1 } = this;
        const { X: X2, Y: Y2, Z: Z2 } = other;
        const U1 = Fp.eql(Fp.mul(X1, Z2), Fp.mul(X2, Z1));
        const U2 = Fp.eql(Fp.mul(Y1, Z2), Fp.mul(Y2, Z1));
        return U1 && U2;
      }
      /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
      negate() {
        return new Point(this.X, Fp.neg(this.Y), this.Z);
      }
      // Renes-Costello-Batina exception-free doubling formula.
      // There is 30% faster Jacobian formula, but it is not complete.
      // https://eprint.iacr.org/2015/1060, algorithm 3
      // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
      double() {
        const { a, b } = CURVE;
        const b3 = Fp.mul(b, _3n2);
        const { X: X1, Y: Y1, Z: Z1 } = this;
        let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
        let t0 = Fp.mul(X1, X1);
        let t1 = Fp.mul(Y1, Y1);
        let t2 = Fp.mul(Z1, Z1);
        let t3 = Fp.mul(X1, Y1);
        t3 = Fp.add(t3, t3);
        Z3 = Fp.mul(X1, Z1);
        Z3 = Fp.add(Z3, Z3);
        X3 = Fp.mul(a, Z3);
        Y3 = Fp.mul(b3, t2);
        Y3 = Fp.add(X3, Y3);
        X3 = Fp.sub(t1, Y3);
        Y3 = Fp.add(t1, Y3);
        Y3 = Fp.mul(X3, Y3);
        X3 = Fp.mul(t3, X3);
        Z3 = Fp.mul(b3, Z3);
        t2 = Fp.mul(a, t2);
        t3 = Fp.sub(t0, t2);
        t3 = Fp.mul(a, t3);
        t3 = Fp.add(t3, Z3);
        Z3 = Fp.add(t0, t0);
        t0 = Fp.add(Z3, t0);
        t0 = Fp.add(t0, t2);
        t0 = Fp.mul(t0, t3);
        Y3 = Fp.add(Y3, t0);
        t2 = Fp.mul(Y1, Z1);
        t2 = Fp.add(t2, t2);
        t0 = Fp.mul(t2, t3);
        X3 = Fp.sub(X3, t0);
        Z3 = Fp.mul(t2, t1);
        Z3 = Fp.add(Z3, Z3);
        Z3 = Fp.add(Z3, Z3);
        return new Point(X3, Y3, Z3);
      }
      // Renes-Costello-Batina exception-free addition formula.
      // There is 30% faster Jacobian formula, but it is not complete.
      // https://eprint.iacr.org/2015/1060, algorithm 1
      // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
      add(other) {
        aprjpoint(other);
        const { X: X1, Y: Y1, Z: Z1 } = this;
        const { X: X2, Y: Y2, Z: Z2 } = other;
        let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
        const a = CURVE.a;
        const b3 = Fp.mul(CURVE.b, _3n2);
        let t0 = Fp.mul(X1, X2);
        let t1 = Fp.mul(Y1, Y2);
        let t2 = Fp.mul(Z1, Z2);
        let t3 = Fp.add(X1, Y1);
        let t4 = Fp.add(X2, Y2);
        t3 = Fp.mul(t3, t4);
        t4 = Fp.add(t0, t1);
        t3 = Fp.sub(t3, t4);
        t4 = Fp.add(X1, Z1);
        let t5 = Fp.add(X2, Z2);
        t4 = Fp.mul(t4, t5);
        t5 = Fp.add(t0, t2);
        t4 = Fp.sub(t4, t5);
        t5 = Fp.add(Y1, Z1);
        X3 = Fp.add(Y2, Z2);
        t5 = Fp.mul(t5, X3);
        X3 = Fp.add(t1, t2);
        t5 = Fp.sub(t5, X3);
        Z3 = Fp.mul(a, t4);
        X3 = Fp.mul(b3, t2);
        Z3 = Fp.add(X3, Z3);
        X3 = Fp.sub(t1, Z3);
        Z3 = Fp.add(t1, Z3);
        Y3 = Fp.mul(X3, Z3);
        t1 = Fp.add(t0, t0);
        t1 = Fp.add(t1, t0);
        t2 = Fp.mul(a, t2);
        t4 = Fp.mul(b3, t4);
        t1 = Fp.add(t1, t2);
        t2 = Fp.sub(t0, t2);
        t2 = Fp.mul(a, t2);
        t4 = Fp.add(t4, t2);
        t0 = Fp.mul(t1, t4);
        Y3 = Fp.add(Y3, t0);
        t0 = Fp.mul(t5, t4);
        X3 = Fp.mul(t3, X3);
        X3 = Fp.sub(X3, t0);
        t0 = Fp.mul(t3, t1);
        Z3 = Fp.mul(t5, Z3);
        Z3 = Fp.add(Z3, t0);
        return new Point(X3, Y3, Z3);
      }
      subtract(other) {
        return this.add(other.negate());
      }
      is0() {
        return this.equals(Point.ZERO);
      }
      /**
       * Constant time multiplication.
       * Uses wNAF method. Windowed method may be 10% faster,
       * but takes 2x longer to generate and consumes 2x memory.
       * Uses precomputes when available.
       * Uses endomorphism for Koblitz curves.
       * @param scalar by which the point would be multiplied
       * @returns New point
       */
      multiply(scalar) {
        const { endo: endo2 } = extraOpts;
        if (!Fn.isValidNot0(scalar))
          throw new Error("invalid scalar: out of range");
        let point, fake;
        const mul = (n) => wnaf.cached(this, n, (p) => normalizeZ(Point, p));
        if (endo2) {
          const { k1neg, k1, k2neg, k2 } = splitEndoScalarN(scalar);
          const { p: k1p, f: k1f } = mul(k1);
          const { p: k2p, f: k2f } = mul(k2);
          fake = k1f.add(k2f);
          point = finishEndo(endo2.beta, k1p, k2p, k1neg, k2neg);
        } else {
          const { p, f } = mul(scalar);
          point = p;
          fake = f;
        }
        return normalizeZ(Point, [point, fake])[0];
      }
      /**
       * Non-constant-time multiplication. Uses double-and-add algorithm.
       * It's faster, but should only be used when you don't care about
       * an exposed secret key e.g. sig verification, which works over *public* keys.
       */
      multiplyUnsafe(sc) {
        const { endo: endo2 } = extraOpts;
        const p = this;
        if (!Fn.isValid(sc))
          throw new Error("invalid scalar: out of range");
        if (sc === _0n4 || p.is0())
          return Point.ZERO;
        if (sc === _1n4)
          return p;
        if (wnaf.hasCache(this))
          return this.multiply(sc);
        if (endo2) {
          const { k1neg, k1, k2neg, k2 } = splitEndoScalarN(sc);
          const { p1, p2 } = mulEndoUnsafe(Point, p, k1, k2);
          return finishEndo(endo2.beta, p1, p2, k1neg, k2neg);
        } else {
          return wnaf.unsafe(p, sc);
        }
      }
      /**
       * Converts Projective point to affine (x, y) coordinates.
       * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
       */
      toAffine(invertedZ) {
        return toAffineMemo(this, invertedZ);
      }
      /**
       * Checks whether Point is free of torsion elements (is in prime subgroup).
       * Always torsion-free for cofactor=1 curves.
       */
      isTorsionFree() {
        const { isTorsionFree } = extraOpts;
        if (cofactor === _1n4)
          return true;
        if (isTorsionFree)
          return isTorsionFree(Point, this);
        return wnaf.unsafe(this, CURVE_ORDER).is0();
      }
      clearCofactor() {
        const { clearCofactor } = extraOpts;
        if (cofactor === _1n4)
          return this;
        if (clearCofactor)
          return clearCofactor(Point, this);
        return this.multiplyUnsafe(cofactor);
      }
      isSmallOrder() {
        return this.multiplyUnsafe(cofactor).is0();
      }
      toBytes(isCompressed = true) {
        abool(isCompressed, "isCompressed");
        this.assertValidity();
        return encodePoint(Point, this, isCompressed);
      }
      toHex(isCompressed = true) {
        return bytesToHex(this.toBytes(isCompressed));
      }
      toString() {
        return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
      }
    }
    const bits = Fn.BITS;
    const wnaf = new wNAF(Point, extraOpts.endo ? Math.ceil(bits / 2) : bits);
    Point.BASE.precompute(8);
    return Point;
  }
  function pprefix(hasEvenY) {
    return Uint8Array.of(hasEvenY ? 2 : 3);
  }
  function getWLengths(Fp, Fn) {
    return {
      secretKey: Fn.BYTES,
      publicKey: 1 + Fp.BYTES,
      publicKeyUncompressed: 1 + 2 * Fp.BYTES,
      publicKeyHasPrefix: true,
      signature: 2 * Fn.BYTES
    };
  }

  // node_modules/@noble/curves/secp256k1.js
  var secp256k1_CURVE = {
    p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
    n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
    h: BigInt(1),
    a: BigInt(0),
    b: BigInt(7),
    Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
    Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
  };
  var secp256k1_ENDO = {
    beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
    basises: [
      [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
      [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
    ]
  };
  var _0n5 = /* @__PURE__ */ BigInt(0);
  var _2n3 = /* @__PURE__ */ BigInt(2);
  function sqrtMod(y) {
    const P = secp256k1_CURVE.p;
    const _3n3 = BigInt(3), _6n = BigInt(6), _11n = BigInt(11), _22n = BigInt(22);
    const _23n = BigInt(23), _44n = BigInt(44), _88n = BigInt(88);
    const b2 = y * y * y % P;
    const b3 = b2 * b2 * y % P;
    const b6 = pow2(b3, _3n3, P) * b3 % P;
    const b9 = pow2(b6, _3n3, P) * b3 % P;
    const b11 = pow2(b9, _2n3, P) * b2 % P;
    const b22 = pow2(b11, _11n, P) * b11 % P;
    const b44 = pow2(b22, _22n, P) * b22 % P;
    const b88 = pow2(b44, _44n, P) * b44 % P;
    const b176 = pow2(b88, _88n, P) * b88 % P;
    const b220 = pow2(b176, _44n, P) * b44 % P;
    const b223 = pow2(b220, _3n3, P) * b3 % P;
    const t1 = pow2(b223, _23n, P) * b22 % P;
    const t2 = pow2(t1, _6n, P) * b2 % P;
    const root = pow2(t2, _2n3, P);
    if (!Fpk1.eql(Fpk1.sqr(root), y))
      throw new Error("Cannot find square root");
    return root;
  }
  var Fpk1 = Field(secp256k1_CURVE.p, { sqrt: sqrtMod });
  var Pointk1 = /* @__PURE__ */ weierstrass(secp256k1_CURVE, {
    Fp: Fpk1,
    endo: secp256k1_ENDO
  });
  var TAGGED_HASH_PREFIXES = {};
  function taggedHash(tag, ...messages) {
    let tagP = TAGGED_HASH_PREFIXES[tag];
    if (tagP === void 0) {
      const tagH = sha256(asciiToBytes(tag));
      tagP = concatBytes(tagH, tagH);
      TAGGED_HASH_PREFIXES[tag] = tagP;
    }
    return sha256(concatBytes(tagP, ...messages));
  }
  var pointToBytes = (point) => point.toBytes(true).slice(1);
  var hasEven = (y) => y % _2n3 === _0n5;
  function schnorrGetExtPubKey(priv) {
    const { Fn, BASE } = Pointk1;
    const d_ = Fn.fromBytes(priv);
    const p = BASE.multiply(d_);
    const scalar = hasEven(p.y) ? d_ : Fn.neg(d_);
    return { scalar, bytes: pointToBytes(p) };
  }
  function lift_x(x) {
    const Fp = Fpk1;
    if (!Fp.isValidNot0(x))
      throw new Error("invalid x: Fail if x \u2265 p");
    const xx = Fp.create(x * x);
    const c = Fp.create(xx * x + BigInt(7));
    let y = Fp.sqrt(c);
    if (!hasEven(y))
      y = Fp.neg(y);
    const p = Pointk1.fromAffine({ x, y });
    p.assertValidity();
    return p;
  }
  var num = bytesToNumberBE;
  function challenge(...args) {
    return Pointk1.Fn.create(num(taggedHash("BIP0340/challenge", ...args)));
  }
  function schnorrGetPublicKey(secretKey) {
    return schnorrGetExtPubKey(secretKey).bytes;
  }
  function schnorrSign(message, secretKey, auxRand = randomBytes(32)) {
    const { Fn } = Pointk1;
    const m = abytes(message, void 0, "message");
    const { bytes: px, scalar: d } = schnorrGetExtPubKey(secretKey);
    const a = abytes(auxRand, 32, "auxRand");
    const t = Fn.toBytes(d ^ num(taggedHash("BIP0340/aux", a)));
    const rand = taggedHash("BIP0340/nonce", t, px, m);
    const { bytes: rx, scalar: k } = schnorrGetExtPubKey(rand);
    const e = challenge(rx, px, m);
    const sig = new Uint8Array(64);
    sig.set(rx, 0);
    sig.set(Fn.toBytes(Fn.create(k + e * d)), 32);
    if (!schnorrVerify(sig, m, px))
      throw new Error("sign: Invalid signature produced");
    return sig;
  }
  function schnorrVerify(signature, message, publicKey) {
    const { Fp, Fn, BASE } = Pointk1;
    const sig = abytes(signature, 64, "signature");
    const m = abytes(message, void 0, "message");
    const pub = abytes(publicKey, 32, "publicKey");
    try {
      const P = lift_x(num(pub));
      const r = num(sig.subarray(0, 32));
      if (!Fp.isValidNot0(r))
        return false;
      const s = num(sig.subarray(32, 64));
      if (!Fn.isValidNot0(s))
        return false;
      const e = challenge(Fn.toBytes(r), pointToBytes(P), m);
      const R = BASE.multiplyUnsafe(s).add(P.multiplyUnsafe(Fn.neg(e)));
      const { x, y } = R.toAffine();
      if (R.is0() || !hasEven(y) || x !== r)
        return false;
      return true;
    } catch (error) {
      return false;
    }
  }
  var schnorr = /* @__PURE__ */ (() => {
    const size = 32;
    const seedLength = 48;
    const randomSecretKey = (seed = randomBytes(seedLength)) => {
      return mapHashToField(seed, secp256k1_CURVE.n);
    };
    return {
      keygen: createKeygen(randomSecretKey, schnorrGetPublicKey),
      getPublicKey: schnorrGetPublicKey,
      sign: schnorrSign,
      verify: schnorrVerify,
      Point: Pointk1,
      utils: {
        randomSecretKey,
        taggedHash,
        lift_x,
        pointToBytes
      },
      lengths: {
        secretKey: size,
        publicKey: size,
        publicKeyHasPrefix: false,
        signature: size * 2,
        seed: seedLength
      }
    };
  })();

  // node_modules/nostr-tools/lib/esm/pure.js
  var utf8Decoder = new TextDecoder("utf-8");
  var utf8Encoder = new TextEncoder();
  function isHex32(input) {
    for (let i2 = 0; i2 < 64; i2++) {
      let cc = input.charCodeAt(i2);
      if (isNaN(cc) || cc < 48 || cc > 102 || cc > 57 && cc < 97) {
        return false;
      }
    }
    return true;
  }
  var verifiedSymbol = Symbol("verified");
  var isRecord = (obj) => obj instanceof Object;
  function validateEvent(event) {
    if (!isRecord(event))
      return false;
    if (typeof event.kind !== "number")
      return false;
    if (typeof event.content !== "string")
      return false;
    if (typeof event.created_at !== "number")
      return false;
    if (typeof event.pubkey !== "string")
      return false;
    if (!isHex32(event.pubkey))
      return false;
    if (!Array.isArray(event.tags))
      return false;
    for (let i2 = 0; i2 < event.tags.length; i2++) {
      let tag = event.tags[i2];
      if (!Array.isArray(tag))
        return false;
      for (let j = 0; j < tag.length; j++) {
        if (typeof tag[j] !== "string")
          return false;
      }
    }
    return true;
  }
  var JS = class {
    generateSecretKey() {
      return schnorr.utils.randomSecretKey();
    }
    getPublicKey(secretKey) {
      return bytesToHex(schnorr.getPublicKey(secretKey));
    }
    finalizeEvent(t, secretKey) {
      const event = t;
      event.pubkey = bytesToHex(schnorr.getPublicKey(secretKey));
      event.id = getEventHash(event);
      event.sig = bytesToHex(schnorr.sign(hexToBytes(getEventHash(event)), secretKey));
      event[verifiedSymbol] = true;
      return event;
    }
    verifyEvent(event) {
      if (typeof event[verifiedSymbol] === "boolean")
        return event[verifiedSymbol];
      try {
        const hash = getEventHash(event);
        if (hash !== event.id) {
          event[verifiedSymbol] = false;
          return false;
        }
        const valid = schnorr.verify(hexToBytes(event.sig), hexToBytes(hash), hexToBytes(event.pubkey));
        event[verifiedSymbol] = valid;
        return valid;
      } catch (err) {
        event[verifiedSymbol] = false;
        return false;
      }
    }
  };
  function serializeEvent(evt) {
    if (!validateEvent(evt))
      throw new Error("can't serialize event with wrong or missing properties");
    return JSON.stringify([0, evt.pubkey, evt.created_at, evt.kind, evt.tags, evt.content]);
  }
  function getEventHash(event) {
    let eventHash = sha256(utf8Encoder.encode(serializeEvent(event)));
    return bytesToHex(eventHash);
  }
  var i = new JS();
  var generateSecretKey = i.generateSecretKey;
  var getPublicKey = i.getPublicKey;
  var finalizeEvent = i.finalizeEvent;
  var verifyEvent = i.verifyEvent;

  // node_modules/@scure/base/index.js
  function isBytes2(a) {
    return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
  }
  function isArrayOf(isString, arr) {
    if (!Array.isArray(arr))
      return false;
    if (arr.length === 0)
      return true;
    if (isString) {
      return arr.every((item) => typeof item === "string");
    } else {
      return arr.every((item) => Number.isSafeInteger(item));
    }
  }
  function afn(input) {
    if (typeof input !== "function")
      throw new Error("function expected");
    return true;
  }
  function astr(label, input) {
    if (typeof input !== "string")
      throw new Error(`${label}: string expected`);
    return true;
  }
  function anumber2(n) {
    if (!Number.isSafeInteger(n))
      throw new Error(`invalid integer: ${n}`);
  }
  function aArr(input) {
    if (!Array.isArray(input))
      throw new Error("array expected");
  }
  function astrArr(label, input) {
    if (!isArrayOf(true, input))
      throw new Error(`${label}: array of strings expected`);
  }
  function anumArr(label, input) {
    if (!isArrayOf(false, input))
      throw new Error(`${label}: array of numbers expected`);
  }
  // @__NO_SIDE_EFFECTS__
  function chain(...args) {
    const id = (a) => a;
    const wrap = (a, b) => (c) => a(b(c));
    const encode = args.map((x) => x.encode).reduceRight(wrap, id);
    const decode2 = args.map((x) => x.decode).reduce(wrap, id);
    return { encode, decode: decode2 };
  }
  // @__NO_SIDE_EFFECTS__
  function alphabet(letters) {
    const lettersA = typeof letters === "string" ? letters.split("") : letters;
    const len = lettersA.length;
    astrArr("alphabet", lettersA);
    const indexes = new Map(lettersA.map((l, i2) => [l, i2]));
    return {
      encode: (digits) => {
        aArr(digits);
        return digits.map((i2) => {
          if (!Number.isSafeInteger(i2) || i2 < 0 || i2 >= len)
            throw new Error(`alphabet.encode: digit index outside alphabet "${i2}". Allowed: ${letters}`);
          return lettersA[i2];
        });
      },
      decode: (input) => {
        aArr(input);
        return input.map((letter) => {
          astr("alphabet.decode", letter);
          const i2 = indexes.get(letter);
          if (i2 === void 0)
            throw new Error(`Unknown letter: "${letter}". Allowed: ${letters}`);
          return i2;
        });
      }
    };
  }
  // @__NO_SIDE_EFFECTS__
  function join(separator = "") {
    astr("join", separator);
    return {
      encode: (from) => {
        astrArr("join.decode", from);
        return from.join(separator);
      },
      decode: (to) => {
        astr("join.decode", to);
        return to.split(separator);
      }
    };
  }
  var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  var radix2carry = /* @__NO_SIDE_EFFECTS__ */ (from, to) => from + (to - gcd(from, to));
  var powers = /* @__PURE__ */ (() => {
    let res = [];
    for (let i2 = 0; i2 < 40; i2++)
      res.push(2 ** i2);
    return res;
  })();
  function convertRadix2(data, from, to, padding) {
    aArr(data);
    if (from <= 0 || from > 32)
      throw new Error(`convertRadix2: wrong from=${from}`);
    if (to <= 0 || to > 32)
      throw new Error(`convertRadix2: wrong to=${to}`);
    if (/* @__PURE__ */ radix2carry(from, to) > 32) {
      throw new Error(`convertRadix2: carry overflow from=${from} to=${to} carryBits=${/* @__PURE__ */ radix2carry(from, to)}`);
    }
    let carry = 0;
    let pos = 0;
    const max = powers[from];
    const mask = powers[to] - 1;
    const res = [];
    for (const n of data) {
      anumber2(n);
      if (n >= max)
        throw new Error(`convertRadix2: invalid data word=${n} from=${from}`);
      carry = carry << from | n;
      if (pos + from > 32)
        throw new Error(`convertRadix2: carry overflow pos=${pos} from=${from}`);
      pos += from;
      for (; pos >= to; pos -= to)
        res.push((carry >> pos - to & mask) >>> 0);
      const pow = powers[pos];
      if (pow === void 0)
        throw new Error("invalid carry");
      carry &= pow - 1;
    }
    carry = carry << to - pos & mask;
    if (!padding && pos >= from)
      throw new Error("Excess padding");
    if (!padding && carry > 0)
      throw new Error(`Non-zero padding: ${carry}`);
    if (padding && pos > 0)
      res.push(carry >>> 0);
    return res;
  }
  // @__NO_SIDE_EFFECTS__
  function radix2(bits, revPadding = false) {
    anumber2(bits);
    if (bits <= 0 || bits > 32)
      throw new Error("radix2: bits should be in (0..32]");
    if (/* @__PURE__ */ radix2carry(8, bits) > 32 || /* @__PURE__ */ radix2carry(bits, 8) > 32)
      throw new Error("radix2: carry overflow");
    return {
      encode: (bytes) => {
        if (!isBytes2(bytes))
          throw new Error("radix2.encode input should be Uint8Array");
        return convertRadix2(Array.from(bytes), 8, bits, !revPadding);
      },
      decode: (digits) => {
        anumArr("radix2.decode", digits);
        return Uint8Array.from(convertRadix2(digits, bits, 8, revPadding));
      }
    };
  }
  function unsafeWrapper(fn) {
    afn(fn);
    return function(...args) {
      try {
        return fn.apply(null, args);
      } catch (e) {
      }
    };
  }
  var BECH_ALPHABET = /* @__PURE__ */ chain(/* @__PURE__ */ alphabet("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ join(""));
  var POLYMOD_GENERATORS = [996825010, 642813549, 513874426, 1027748829, 705979059];
  function bech32Polymod(pre) {
    const b = pre >> 25;
    let chk = (pre & 33554431) << 5;
    for (let i2 = 0; i2 < POLYMOD_GENERATORS.length; i2++) {
      if ((b >> i2 & 1) === 1)
        chk ^= POLYMOD_GENERATORS[i2];
    }
    return chk;
  }
  function bechChecksum(prefix, words, encodingConst = 1) {
    const len = prefix.length;
    let chk = 1;
    for (let i2 = 0; i2 < len; i2++) {
      const c = prefix.charCodeAt(i2);
      if (c < 33 || c > 126)
        throw new Error(`Invalid prefix (${prefix})`);
      chk = bech32Polymod(chk) ^ c >> 5;
    }
    chk = bech32Polymod(chk);
    for (let i2 = 0; i2 < len; i2++)
      chk = bech32Polymod(chk) ^ prefix.charCodeAt(i2) & 31;
    for (let v of words)
      chk = bech32Polymod(chk) ^ v;
    for (let i2 = 0; i2 < 6; i2++)
      chk = bech32Polymod(chk);
    chk ^= encodingConst;
    return BECH_ALPHABET.encode(convertRadix2([chk % powers[30]], 30, 5, false));
  }
  // @__NO_SIDE_EFFECTS__
  function genBech32(encoding) {
    const ENCODING_CONST = encoding === "bech32" ? 1 : 734539939;
    const _words = /* @__PURE__ */ radix2(5);
    const fromWords = _words.decode;
    const toWords = _words.encode;
    const fromWordsUnsafe = unsafeWrapper(fromWords);
    function encode(prefix, words, limit = 90) {
      astr("bech32.encode prefix", prefix);
      if (isBytes2(words))
        words = Array.from(words);
      anumArr("bech32.encode", words);
      const plen = prefix.length;
      if (plen === 0)
        throw new TypeError(`Invalid prefix length ${plen}`);
      const actualLength = plen + 7 + words.length;
      if (limit !== false && actualLength > limit)
        throw new TypeError(`Length ${actualLength} exceeds limit ${limit}`);
      const lowered = prefix.toLowerCase();
      const sum = bechChecksum(lowered, words, ENCODING_CONST);
      return `${lowered}1${BECH_ALPHABET.encode(words)}${sum}`;
    }
    function decode2(str, limit = 90) {
      astr("bech32.decode input", str);
      const slen = str.length;
      if (slen < 8 || limit !== false && slen > limit)
        throw new TypeError(`invalid string length: ${slen} (${str}). Expected (8..${limit})`);
      const lowered = str.toLowerCase();
      if (str !== lowered && str !== str.toUpperCase())
        throw new Error(`String must be lowercase or uppercase`);
      const sepIndex = lowered.lastIndexOf("1");
      if (sepIndex === 0 || sepIndex === -1)
        throw new Error(`Letter "1" must be present between prefix and data only`);
      const prefix = lowered.slice(0, sepIndex);
      const data = lowered.slice(sepIndex + 1);
      if (data.length < 6)
        throw new Error("Data must be at least 6 characters long");
      const words = BECH_ALPHABET.decode(data).slice(0, -6);
      const sum = bechChecksum(prefix, words, ENCODING_CONST);
      if (!data.endsWith(sum))
        throw new Error(`Invalid checksum in ${str}: expected "${sum}"`);
      return { prefix, words };
    }
    const decodeUnsafe = unsafeWrapper(decode2);
    function decodeToBytes(str) {
      const { prefix, words } = decode2(str, false);
      return { prefix, words, bytes: fromWords(words) };
    }
    function encodeFromBytes(prefix, bytes) {
      return encode(prefix, toWords(bytes));
    }
    return {
      encode,
      decode: decode2,
      encodeFromBytes,
      decodeToBytes,
      decodeUnsafe,
      fromWords,
      fromWordsUnsafe,
      toWords
    };
  }
  var bech32 = /* @__PURE__ */ genBech32("bech32");

  // node_modules/nostr-tools/lib/esm/nip19.js
  var utf8Decoder2 = new TextDecoder("utf-8");
  var utf8Encoder2 = new TextEncoder();
  var Bech32MaxSize = 5e3;
  function decode(code) {
    let { prefix, words } = bech32.decode(code, Bech32MaxSize);
    let data = new Uint8Array(bech32.fromWords(words));
    switch (prefix) {
      case "nprofile": {
        let tlv = parseTLV(data);
        if (!tlv[0]?.[0])
          throw new Error("missing TLV 0 for nprofile");
        if (tlv[0][0].length !== 32)
          throw new Error("TLV 0 should be 32 bytes");
        return {
          type: "nprofile",
          data: {
            pubkey: bytesToHex(tlv[0][0]),
            relays: tlv[1] ? tlv[1].map((d) => utf8Decoder2.decode(d)) : []
          }
        };
      }
      case "nevent": {
        let tlv = parseTLV(data);
        if (!tlv[0]?.[0])
          throw new Error("missing TLV 0 for nevent");
        if (tlv[0][0].length !== 32)
          throw new Error("TLV 0 should be 32 bytes");
        if (tlv[2] && tlv[2][0].length !== 32)
          throw new Error("TLV 2 should be 32 bytes");
        if (tlv[3] && tlv[3][0].length !== 4)
          throw new Error("TLV 3 should be 4 bytes");
        return {
          type: "nevent",
          data: {
            id: bytesToHex(tlv[0][0]),
            relays: tlv[1] ? tlv[1].map((d) => utf8Decoder2.decode(d)) : [],
            author: tlv[2]?.[0] ? bytesToHex(tlv[2][0]) : void 0,
            kind: tlv[3]?.[0] ? parseInt(bytesToHex(tlv[3][0]), 16) : void 0
          }
        };
      }
      case "naddr": {
        let tlv = parseTLV(data);
        if (!tlv[0]?.[0])
          throw new Error("missing TLV 0 for naddr");
        if (!tlv[2]?.[0])
          throw new Error("missing TLV 2 for naddr");
        if (tlv[2][0].length !== 32)
          throw new Error("TLV 2 should be 32 bytes");
        if (!tlv[3]?.[0])
          throw new Error("missing TLV 3 for naddr");
        if (tlv[3][0].length !== 4)
          throw new Error("TLV 3 should be 4 bytes");
        return {
          type: "naddr",
          data: {
            identifier: utf8Decoder2.decode(tlv[0][0]),
            pubkey: bytesToHex(tlv[2][0]),
            kind: parseInt(bytesToHex(tlv[3][0]), 16),
            relays: tlv[1] ? tlv[1].map((d) => utf8Decoder2.decode(d)) : []
          }
        };
      }
      case "nsec":
        return { type: prefix, data };
      case "npub":
      case "note":
        return { type: prefix, data: bytesToHex(data) };
      default:
        throw new Error(`unknown prefix ${prefix}`);
    }
  }
  function parseTLV(data) {
    let result = {};
    let rest = data;
    while (rest.length > 0) {
      if (rest.length < 2)
        throw new Error("not enough data to read TLV");
      let t = rest[0];
      let l = rest[1];
      let v = rest.slice(2, 2 + l);
      rest = rest.slice(2 + l);
      if (v.length < l)
        throw new Error(`not enough data to read on TLV ${t}`);
      result[t] = result[t] || [];
      result[t].push(v);
    }
    return result;
  }

  // src/lib/nostr.ts
  function hexToBytes2(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i2 = 0; i2 < bytes.length; i2++) {
      bytes[i2] = parseInt(hex.slice(i2 * 2, i2 * 2 + 2), 16);
    }
    return bytes;
  }
  function bytesToHex2(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function sha256Hex(text) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return bytesToHex2(new Uint8Array(digest));
  }
  function parsePrivateKey(value) {
    const trimmed = value.trim();
    if (trimmed.toLowerCase().startsWith("nsec1")) {
      const decoded = decode(trimmed);
      if (decoded.type !== "nsec") throw new Error("invalid nsec");
      return decoded.data;
    }
    const cleaned = trimmed.toLowerCase().replace(/^0x/, "");
    if (!/^[0-9a-f]{64}$/.test(cleaned)) {
      throw new Error("expected nsec1\u2026 or 64-char hex private key");
    }
    return hexToBytes2(cleaned);
  }
  var Signer = class {
    pubkey;
    secret;
    constructor(secret) {
      this.secret = secret;
      this.pubkey = getPublicKey(secret);
    }
    signEvent(kind, tags, content) {
      return finalizeEvent(
        { kind, tags, content, created_at: Math.floor(Date.now() / 1e3) },
        this.secret
      );
    }
    /** NIP-98: kind-27235 event with u/method/nonce[/payload] tags, base64-encoded. */
    async nip98Header(method, url, body) {
      const tags = [
        ["u", url],
        ["method", method.toUpperCase()],
        ["nonce", crypto.randomUUID()]
      ];
      if (body) {
        tags.push(["payload", await sha256Hex(body)]);
      }
      const event = this.signEvent(27235, tags, "");
      const token = btoa(
        String.fromCharCode(...new TextEncoder().encode(JSON.stringify(event)))
      );
      return `Nostr ${token}`;
    }
  };

  // src/lib/demo.ts
  var key = (n) => new Signer(hexToBytes2(n.padStart(64, "0")));
  var demoSigner = key("05");
  var bumble = key("11");
  var fizz = key("12");
  var honey = key("13");
  var CH_PAYMENTS = "aaaaaaaa-0000-4000-8000-000000000001";
  var CH_MOBILE = "aaaaaaaa-0000-4000-8000-000000000002";
  var CH_OPS = "aaaaaaaa-0000-4000-8000-000000000003";
  var seq = 0;
  var fx = (kind, pubkey, created_at, tags, content = "") => ({
    id: `de${(++seq).toString(16).padStart(62, "0")}`,
    kind,
    pubkey,
    created_at,
    tags,
    content,
    sig: "0".repeat(128)
  });
  var DemoRelay = class {
    constructor(events) {
      this.events = events;
    }
    async query(filters) {
      const out = [];
      for (const f of filters) {
        for (const e of this.events) {
          if (out.includes(e)) continue;
          if (Array.isArray(f.kinds) && !f.kinds.includes(e.kind)) continue;
          if (Array.isArray(f.authors) && !f.authors.includes(e.pubkey)) continue;
          if (Array.isArray(f.ids) && !f.ids.includes(e.id)) continue;
          let ok = true;
          for (const [k, want] of Object.entries(f)) {
            if (!k.startsWith("#")) continue;
            const have = e.tags.filter((t) => t[0] === k.slice(1)).map((t) => t[1]);
            if (!want.some((v) => have.includes(v))) ok = false;
          }
          if (ok) out.push(e);
        }
      }
      return out;
    }
    pubkey = demoSigner.pubkey;
    async publish(kind, tags, content) {
      const event = demoSigner.signEvent(kind, tags, content);
      this.events.push(event);
      return event.id;
    }
  };
  function buildDemoEvents(now) {
    const me = demoSigner.pubkey;
    const lane = (d) => `30617:${me}:${d}`;
    const events = [];
    const roster = [[bumble, "Bumble"], [fizz, "Fizz"], [honey, "Honey"]];
    events.push(fx(0, me, now - 9e3, [], JSON.stringify({ name: "Ada" })));
    for (const [agent, name] of roster) {
      events.push(fx(0, agent.pubkey, now - 9e3, [["auth", me, "", "sig"]], JSON.stringify({ name })));
      events.push(fx(KIND_MANAGED_AGENT, me, now - 9e3, [["d", agent.pubkey]], JSON.stringify({ name })));
    }
    events.push(fx(KIND_REPO_ANNOUNCEMENT, me, now - 8e3, [
      ["d", "payments"],
      ["name", "Payments"],
      ["description", "Billing, invoicing, refunds"],
      ["buzz-channel", CH_PAYMENTS],
      ["web", "https://github.com/acme/payments"],
      ["clone", "https://github.com/acme/payments.git"],
      ["sync-agent", honey.pubkey]
    ]));
    events.push(fx(KIND_REPO_ANNOUNCEMENT, me, now - 8e3, [
      ["d", "mobile-app"],
      ["name", "Mobile app"],
      ["description", "iOS & Android client"],
      ["buzz-channel", CH_MOBILE]
    ]));
    events.push(fx(KIND_REPO_ANNOUNCEMENT, me, now - 8e3, [
      ["d", "ops"],
      ["name", "Ops"],
      ["description", "Infra & on-call"],
      ["buzz-channel", CH_OPS]
    ]));
    for (const ch of [CH_PAYMENTS, CH_MOBILE, CH_OPS]) {
      events.push(fx(KIND_GROUP_MEMBERS, me, now - 8e3, [
        ["d", ch],
        ["p", me, "", "owner"],
        ...roster.map(([a]) => ["p", a.pubkey, "", "bot"])
      ]));
    }
    const card = (laneD, subject, at, labels = [], body = "") => {
      const ev = fx(
        KIND_GIT_ISSUE,
        me,
        at,
        [["a", lane(laneD)], ["p", me], ["subject", subject], ...labels.map((l) => ["t", l])],
        body
      );
      events.push(ev);
      return ev;
    };
    const status = (issue, laneD, kind, at, by, extra = [], content = "") => {
      events.push(fx(
        kind,
        (by ?? demoSigner).pubkey,
        at,
        [["e", issue.id, "", "root"], ["a", lane(laneD)], ...extra],
        content
      ));
    };
    const dispatch = (laneCh, agent, issue, at) => {
      const msg = fx(
        KIND_STREAM_MESSAGE,
        me,
        at,
        [["h", laneCh], ["p", agent.pubkey]],
        `you've been assigned: ${issue.tags.find((t) => t[0] === "subject")?.[1]}`
      );
      events.push(msg);
      return ["dispatch", msg.id, laneCh];
    };
    const sim = card(
      "payments",
      "Rate-limit webhook retries",
      now - 7e3,
      ["backend"],
      "Retries hammer the payment provider when it's already down. Add exponential backoff with jitter, cap at 6 attempts."
    );
    status(
      sim,
      "payments",
      KIND_STATUS_OPEN,
      now - 6900,
      null,
      [["assignee", bumble.pubkey], ["rank", "i"], dispatch(CH_PAYMENTS, bumble, sim, now - 6950)]
    );
    const blocked = card(
      "payments",
      "Refund flow returns 500 on partial capture",
      now - 7100,
      ["bug"],
      "Repro: capture 40% of an auth, then refund the rest. The refund endpoint 500s."
    );
    status(
      blocked,
      "payments",
      KIND_STATUS_OPEN,
      now - 7e3,
      null,
      [["assignee", fizz.pubkey], ["rank", "r"], dispatch(CH_PAYMENTS, fizz, blocked, now - 7050)]
    );
    status(blocked, "payments", KIND_STATUS_DRAFT, now - 5e3, fizz);
    const synced = card("payments", "Reconcile provider payouts nightly", now - 7200, ["backend"]);
    status(
      synced,
      "payments",
      KIND_STATUS_OPEN,
      now - 7100,
      null,
      [["assignee", honey.pubkey], ["rank", "x"], dispatch(CH_PAYMENTS, honey, synced, now - 7150)]
    );
    status(
      synced,
      "payments",
      KIND_STATUS_RESOLVED,
      now - 4e3,
      honey,
      [],
      "Done \u2014 nightly job in place. GitHub: https://github.com/acme/payments/issues/42"
    );
    const doneCard = card("payments", "Migrate billing webhooks to v2", now - 8600, []);
    status(doneCard, "payments", KIND_STATUS_RESOLVED, now - 6e3, null);
    card("payments", "Chargeback email templates", now - 6500, ["design"]);
    const push = card("mobile-app", "Push notifications for blocked cards", now - 7300, ["feature"]);
    status(
      push,
      "mobile-app",
      KIND_STATUS_OPEN,
      now - 7200,
      null,
      [["assignee", bumble.pubkey], ["rank", "i"], dispatch(CH_MOBILE, bumble, push, now - 7250)]
    );
    status(push, "mobile-app", KIND_STATUS_OPEN, now - 3e3, bumble);
    card("mobile-app", "Offline queue for card drags", now - 6200, ["feature"]);
    const icon = card("mobile-app", "App icon dark-mode variant", now - 8e3, ["design"]);
    status(icon, "mobile-app", KIND_STATUS_RESOLVED, now - 5500, null);
    const certs = card("ops", "Rotate relay TLS certificates", now - 6e3, []);
    status(certs, "ops", KIND_STATUS_DRAFT, now - 5900, null);
    const alerting = card("ops", "Alert when the sync agent falls behind", now - 6400, ["monitoring"]);
    status(
      alerting,
      "ops",
      KIND_STATUS_OPEN,
      now - 6300,
      null,
      [["assignee", honey.pubkey], ["rank", "i"]]
    );
    return { events, simIssueId: sim.id };
  }
  function startSimulation(relay, simIssueId) {
    let phase = 0;
    const mine = [];
    setInterval(() => {
      const laneAddr = `30617:${demoSigner.pubkey}:payments`;
      if (phase === 0) {
        const ev = bumble.signEvent(
          KIND_STATUS_OPEN,
          [["e", simIssueId, "", "root"], ["a", laneAddr]],
          "Claimed \u2014 starting on the backoff logic."
        );
        mine.push(ev);
        relay.events.push(ev);
      } else if (phase === 1) {
        const ev = bumble.signEvent(
          KIND_STATUS_RESOLVED,
          [["e", simIssueId, "", "root"], ["a", laneAddr]],
          "Backoff + jitter implemented, tests added."
        );
        mine.push(ev);
        relay.events.push(ev);
      } else {
        relay.events = relay.events.filter((e) => !mine.includes(e));
        mine.length = 0;
      }
      phase = (phase + 1) % 3;
    }, 8e3);
  }
  var singleton = null;
  function getDemoRelay() {
    if (!singleton) {
      const { events, simIssueId } = buildDemoEvents(Math.floor(Date.now() / 1e3));
      singleton = new DemoRelay(events);
      startSimulation(singleton, simIssueId);
    }
    return singleton;
  }

  // src/lib/relay.ts
  function normalizeRelayUrl(url) {
    let base2 = url.trim().replace(/\/+$/, "");
    if (base2.startsWith("ws://")) base2 = `http://${base2.slice(5)}`;
    else if (base2.startsWith("wss://")) base2 = `https://${base2.slice(6)}`;
    else if (!/^https?:\/\//.test(base2)) base2 = `https://${base2}`;
    return base2;
  }
  var Relay = class {
    constructor(url, signer, request = fetch) {
      this.request = request;
      this.base = normalizeRelayUrl(url);
      this.signer = signer;
    }
    base;
    signer;
    get pubkey() {
      return this.signer.pubkey;
    }
    async post(path, payload) {
      const url = `${this.base}${path}`;
      const body = JSON.stringify(payload);
      const { request } = this;
      return request(url, {
        method: "POST",
        headers: {
          Authorization: await this.signer.nip98Header("POST", url, body),
          "Content-Type": "application/json"
        },
        body
      });
    }
    async query(filters) {
      const resp = await this.post("/query", filters);
      if (!resp.ok) {
        throw new Error(`query failed (${resp.status}): ${(await resp.text()).slice(0, 300)}`);
      }
      return await resp.json();
    }
    async publish(kind, tags, content) {
      const event = this.signer.signEvent(kind, tags, content);
      const resp = await this.post("/events", event);
      if (!resp.ok) {
        throw new Error(`publish failed (${resp.status}): ${(await resp.text()).slice(0, 300)}`);
      }
      const receipt = await resp.json().catch(() => null);
      if (receipt?.accepted === false) throw new Error(receipt.message || "Publication rejected");
      return event.id;
    }
  };

  // src/lib/builderlab.ts
  var identityPath = "/api/goose/v1/buzz/nostr-identities/current";
  var hexId = /^[0-9a-f]{64}$/;
  var allowedWrites = [KIND_GIT_ISSUE, KIND_STREAM_MESSAGE, KIND_CANVAS, ...STATUS_KINDS];
  var changed = "Your Buzz identity or community changed. Sign in again.";
  async function signIn(identity, signal) {
    const previous = identity.snapshot().revision;
    const cancel = () => {
      if (identity.snapshot().status === "signing-in") void identity.cancelSignIn?.().catch(() => {
      });
    };
    signal.addEventListener("abort", cancel, { once: true });
    let result;
    try {
      result = await identity.signIn();
    } finally {
      signal.removeEventListener("abort", cancel);
    }
    signal.throwIfAborted();
    if (result.status !== "signed-in") throw new Error("Builderlab sign-in canceled or expired. Try again.");
    if (identity.snapshot().revision === result.revision) return;
    await new Promise((resolve, reject) => {
      function check() {
        const now = identity.snapshot();
        if (!signal.aborted && now.revision !== result.revision && (now.status === "signing-in" || now.revision === previous)) return;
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
      }, 1e4);
      signal.addEventListener("abort", check, { once: true });
      check();
    });
  }
  async function run(buzz, operation, signal, input) {
    signal.throwIfAborted();
    let output = "";
    const process = await buzz.host.spawn(operation, {
      onStdout(chunk) {
        output += chunk;
      }
    });
    const stop = () => void process.kill().catch(() => {
    });
    signal.addEventListener("abort", stop, { once: true });
    const timeout = setTimeout(stop, operation === "pair" ? 13e4 : 3e4);
    try {
      signal.throwIfAborted();
      if (input !== void 0) await process.end(JSON.stringify(input));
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
  function matchesRelay(origin, relayUrl) {
    return origin?.replace(/^wss:/, "https:").replace(/\/$/, "") === relayUrl;
  }
  async function connectBuilderlab(buzz, relayUrl, signal, progress) {
    signal.throwIfAborted();
    const identity = buzz.federatedIdentity;
    const initial = identity?.snapshot();
    if (!initial || initial.authority?.id !== "bb-public" || initial.authority.identityOrigin !== "https://app.builderlab.xyz" || initial.authority.apiBasePath !== "/api/goose/" || !buzz.host.spawn) {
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
      progress("Finish signing in to Builderlab in your browser\u2026");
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
      return !signal.aborted && now.status === "signed-in" && now.revision === snapshot.revision && active.viewer === viewer && matchesRelay(active.origin, relayUrl);
    }
    function check() {
      signal.throwIfAborted();
      if (!current()) throw new Error(changed);
    }
    async function verifyAccount(retries = 0) {
      check();
      const response = await identity.request({
        method: "POST",
        path: identityPath,
        headers: { Origin: "https://app.builderlab.xyz", "Content-Type": "application/json" },
        body: "{}"
      });
      check();
      let result;
      try {
        result = JSON.parse(response.body);
      } catch {
        throw new Error("Unexpected response from Builderlab. Try again.");
      }
      if (retries > 0 && (result?.error?.setup_needed || response.status === 200 && !result?.identity && !result?.error)) {
        await new Promise((resolve) => setTimeout(resolve, 1e3));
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
      const rows = await run(buzz, "pairings", signal);
      check();
      if (!Array.isArray(rows) || rows.some((row) => !Array.isArray(row?.relays) || !["accepted", "not accepted", "not running"].includes(row.status))) {
        throw new Error("Buzz could not verify the existing CLI pairing. Try again in a moment.");
      }
      const active = rows.filter((row) => row.status === "accepted");
      const matching = active.filter((row) => row.relays.some((url) => matchesRelay(url, relayUrl)));
      if (matching.some((row) => row.pubkey !== viewer)) {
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
    progress("Checking your Buzz identity\u2026");
    await verifyAccount(initial.status === "signed-in" ? 0 : 4);
    if (!await paired()) {
      progress("Approve the Buzzboard CLI pairing in Buzz to continue\u2026");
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
            name,
            description,
            visibility: "open",
            labels: [LANE_LABEL]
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
        }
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
      }
    };
  }

  // src/App.tsx
  function App({ desktop }) {
    const [session, setSession] = (0, import_react3.useState)(null);
    const [key2, setKey] = (0, import_react3.useState)("");
    const [progress, setProgress] = (0, import_react3.useState)("");
    const [error, setError] = (0, import_react3.useState)("");
    const attempt = (0, import_react3.useRef)(null);
    const { relayUrl } = desktop;
    (0, import_react3.useEffect)(() => () => attempt.current?.abort(), []);
    function disconnect() {
      attempt.current?.abort();
      attempt.current = null;
      setSession(null);
      setProgress("");
      setError("");
      setKey("");
    }
    async function signIn2() {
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
    function connectWithKey(event) {
      event.preventDefault();
      if (attempt.current) return;
      try {
        const signer = new Signer(parsePrivateKey(key2));
        setSession({ relay: new Relay(relayUrl, signer, desktop.request) });
        setKey("");
        setError("");
      } catch {
        setError("Enter a valid nsec or 64-digit hex key.");
      }
    }
    if (session) {
      return /* @__PURE__ */ React.createElement(ConnectedBoard, { session, relayUrl, disconnect });
    }
    return /* @__PURE__ */ React.createElement("main", { className: "settings" }, /* @__PURE__ */ React.createElement("div", { className: "settings-brand" }, /* @__PURE__ */ React.createElement(LogoIcon, null)), /* @__PURE__ */ React.createElement("h1", null, "buzzboard"), /* @__PURE__ */ React.createElement("p", { className: "muted" }, /* @__PURE__ */ React.createElement(UsersIcon, null), " ", new URL(relayUrl).hostname), /* @__PURE__ */ React.createElement("div", { className: "builderlab-login" }, progress ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { role: "status" }, progress), /* @__PURE__ */ React.createElement("button", { className: "ghost", onClick: disconnect }, "Cancel")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { onClick: signIn2 }, "Sign in with Builderlab"), /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Use your linked Buzz identity. Buzz may ask you to pair its CLI for this community."))), error && /* @__PURE__ */ React.createElement("div", { role: "alert", className: "error" }, error), /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, "Use a private key"), /* @__PURE__ */ React.createElement("form", { onSubmit: connectWithKey }, /* @__PURE__ */ React.createElement("label", null, "Private key (nsec or hex)", /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "password",
        autoComplete: "off",
        disabled: !!progress,
        value: key2,
        onChange: (e) => setKey(e.target.value),
        required: true
      }
    )), /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Your key stays in memory until you disconnect or leave this page."), /* @__PURE__ */ React.createElement("button", { className: "ghost", disabled: !!progress, type: "submit" }, "Connect"))), /* @__PURE__ */ React.createElement("div", { className: "demo-invite" }, /* @__PURE__ */ React.createElement("button", { className: "ghost", disabled: !!progress, onClick: () => {
      setKey("");
      setError("");
      setSession({ relay: getDemoRelay(), demo: true });
    } }, "Explore the demo")));
  }
  function ConnectedBoard({ session, relayUrl, disconnect }) {
    const [data, setData] = (0, import_react3.useState)(null);
    const [error, setError] = (0, import_react3.useState)(null);
    const busyRef = (0, import_react3.useRef)(false);
    const reading = (0, import_react3.useRef)(false);
    const generation = (0, import_react3.useRef)(0);
    const refresh = (0, import_react3.useCallback)(async () => {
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
    (0, import_react3.useEffect)(() => {
      void refresh();
      const timer = setInterval(() => {
        if (!busyRef.current && !reading.current) void refresh();
      }, 5e3);
      return () => {
        clearInterval(timer);
        generation.current++;
      };
    }, [refresh]);
    const optimisticMove = (0, import_react3.useCallback)(
      (laneAddress, cardId, column, rank) => {
        setData((d) => {
          if (!d) return d;
          const cards = new Map(d.cards);
          const list = [...cards.get(laneAddress) ?? []];
          const i2 = list.findIndex((c) => c.id === cardId);
          if (i2 < 0) return d;
          list[i2] = { ...list[i2], column, rank, blocked: false };
          list.sort(cardOrder);
          cards.set(laneAddress, list);
          return { ...d, cards };
        });
      },
      []
    );
    const communityHost = new URL(relayUrl).hostname;
    const myName = data?.names.get(session.relay.pubkey) ?? `${session.relay.pubkey.slice(0, 8)}\u2026`;
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("header", { className: "topbar" }, /* @__PURE__ */ React.createElement("div", { className: "brand" }, /* @__PURE__ */ React.createElement("span", { className: "logo" }, /* @__PURE__ */ React.createElement(LogoIcon, null)), /* @__PURE__ */ React.createElement("span", { className: "wordmark" }, /* @__PURE__ */ React.createElement("em", null, "buzz"), "board"), /* @__PURE__ */ React.createElement("span", { className: "brand-sep", "aria-hidden": true }), /* @__PURE__ */ React.createElement("span", { className: "community", title: session.demo ? "in-memory demo" : relayUrl }, /* @__PURE__ */ React.createElement(UsersIcon, null), session.demo ? "demo community" : communityHost), session.demo && /* @__PURE__ */ React.createElement("span", { className: "pill demo-pill", title: "Fake data + simulated agents. Nothing leaves your browser; reload to reset." }, "demo")), /* @__PURE__ */ React.createElement("div", { className: "topbar-right" }, session.builderlab && /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Builderlab"), /* @__PURE__ */ React.createElement("span", { className: "user-chip", title: session.relay.pubkey }, myName), session.demo ? /* @__PURE__ */ React.createElement("button", { className: "ghost-link", onClick: disconnect }, "Exit demo") : /* @__PURE__ */ React.createElement("button", { className: "icon-btn", onClick: disconnect, title: "Disconnect from Buzzboard" }, /* @__PURE__ */ React.createElement(GearIcon, null)))), error && /* @__PURE__ */ React.createElement("div", { className: "error" }, error), data ? /* @__PURE__ */ React.createElement(
      Board,
      {
        data,
        session,
        refresh,
        busyRef,
        optimisticMove
      }
    ) : /* @__PURE__ */ React.createElement("p", { className: "muted center" }, "Loading board\u2026"));
  }
  return __toCommonJS(App_exports);
})();
/*! Bundled license information:

@noble/hashes/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@noble/curves/utils.js:
@noble/curves/abstract/modular.js:
@noble/curves/abstract/curve.js:
@noble/curves/abstract/weierstrass.js:
@noble/curves/secp256k1.js:
  (*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@scure/base/index.js:
  (*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/

  const relayUrl = "https://buzz.nothropic.com";
  async function request(url, options) {
    if (url !== relayUrl + "/query" && url !== relayUrl + "/events") {
      throw new Error("Unexpected Buzzboard endpoint");
    }
    const { status, body } = await ctx.host.request({ url, ...options });
    return new Response(status === 204 || status === 205 ? null : body, { status });
  }

  const desktop = {
    relayUrl, request,
    federatedIdentity: ctx.federatedIdentity,
    host: ctx.host, relay: ctx.relay
  };
  ctx.pages.register({
    id: "main",
    title: "Buzzboard",
    primary: true,
    layout: "workspace",
    component: function Buzzboard() {
      return React.createElement("div", { className: "buzzboard-page" },
        React.createElement("style", null, "@scope (.buzzboard-page) {/* Catppuccin Latte / Macchiato with mauve primary — mirrors buzz desktop's\n   theme tokens (desktop/src/shared/styles/globals/theme.css). */\n\n:scope {\n  --radius: 0.625rem;\n  /* Latte */\n  --background: hsl(220 23% 95%);\n  --surface: hsl(220 22% 92%);          /* mantle — lanes, topbar, modals */\n  --card: hsl(220 40% 98.5%);           /* elevated card face */\n  --well: hsl(223 16% 88%);             /* column wells */\n  --foreground: hsl(234 16% 35%);\n  --muted-foreground: hsl(233 13% 47%);\n  --faint-foreground: hsl(232 10% 58%);\n  --border: hsl(225 14% 80%);\n  --border-strong: hsl(225 14% 70%);\n  --primary: hsl(266 85% 58%);          /* mauve */\n  --primary-soft: hsl(266 85% 58% / 0.11);\n  --primary-foreground: hsl(220 23% 95%);\n  --destructive: hsl(347 87% 44%);\n  --destructive-soft: hsl(347 87% 44% / 0.1);\n  --green: hsl(109 58% 40%);\n  --yellow: hsl(35 77% 49%);\n  --blue: hsl(220 91% 54%);\n  --overlay: hsl(228 11% 65%);\n  --shadow-card: 0 1px 2px hsl(234 16% 35% / 0.08), 0 1px 1px hsl(234 16% 35% / 0.05);\n  --shadow-card-hover: 0 3px 8px hsl(234 16% 35% / 0.14), 0 1px 2px hsl(234 16% 35% / 0.08);\n  --shadow-modal: 0 20px 50px hsl(234 16% 25% / 0.3);\n}\n\n@media (prefers-color-scheme: dark) {\n  :scope {\n    /* Macchiato */\n    --background: hsl(232 23% 18%);\n    --surface: hsl(233 23% 15%);\n    --card: hsl(230 19% 26%);\n    --well: hsl(231 23% 16%);\n    --foreground: hsl(227 68% 88%);\n    --muted-foreground: hsl(228 39% 73%);\n    --faint-foreground: hsl(228 24% 60%);\n    --border: hsl(230 19% 30%);\n    --border-strong: hsl(230 17% 40%);\n    --primary: hsl(267 83% 80%);\n    --primary-soft: hsl(267 83% 80% / 0.14);\n    --primary-foreground: hsl(232 23% 18%);\n    --destructive: hsl(351 74% 73%);\n    --destructive-soft: hsl(351 74% 73% / 0.14);\n    --green: hsl(105 48% 72%);\n    --yellow: hsl(40 70% 78%);\n    --blue: hsl(220 83% 75%);\n    --overlay: hsl(230 12% 49%);\n    --shadow-card: 0 1px 2px hsl(232 23% 8% / 0.5);\n    --shadow-card-hover: 0 4px 10px hsl(232 23% 8% / 0.6);\n    --shadow-modal: 0 20px 50px hsl(232 23% 6% / 0.7);\n  }\n}\n\n* { box-sizing: border-box; margin: 0; }\n/* Keep fixed overlays inside the Buzz workspace, independent of the board scroll. */\n:scope {\n  height: 100%; contain: paint; overflow: clip; container-type: inline-size;\n  color-scheme: light dark;\n}\n.buzzboard-scroll { height: 100%; overflow: auto; }\n.buzzboard-scroll:has(.overlay) { overflow: hidden; }\n:scope {\n  font-family: \"Inter Variable\", Inter, \"Avenir Next\", \"Segoe UI\", sans-serif;\n  background: transparent;\n  color: var(--foreground);\n  line-height: 1.45;\n  font-size: 0.9375rem;\n  overflow-wrap: anywhere;\n}\n/* Brand watermark behind the board. */\n:scope::before {\n  content: \"\";\n  position: fixed;\n  right: -3.5rem;\n  bottom: -2.5rem;\n  width: 30rem;\n  height: 19.64rem; /* 840:550 */\n  background: var(--foreground);\n  opacity: 0.03;\n  -webkit-mask: url(\"/icon.svg\") no-repeat center / contain;\n  mask: url(\"/icon.svg\") no-repeat center / contain;\n  pointer-events: none;\n  z-index: -1;\n}\n::selection { background: var(--primary-soft); }\n\n.muted { color: var(--muted-foreground); font-size: 0.84em; }\n.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }\n.center { text-align: center; margin-top: 4rem; }\na { color: var(--primary); }\n\n.error {\n  margin: 0.75rem 1rem; padding: 0.6rem 0.85rem; border-radius: var(--radius);\n  background: var(--destructive-soft); border: 1px solid var(--destructive);\n  color: var(--destructive); font-size: 0.85rem;\n}\n.error-inline { color: var(--destructive); font-size: 0.8rem; }\n.notice {\n  padding: 0.7rem 0.9rem; border-radius: var(--radius);\n  background: var(--destructive-soft); border: 1px solid var(--destructive);\n  color: var(--foreground); font-size: 0.88rem;\n}\n.notice a { color: var(--destructive); font-weight: 600; }\n\nbutton {\n  border: none; border-radius: calc(var(--radius) - 2px); padding: 0.48rem 1rem;\n  cursor: pointer; background: var(--primary); color: var(--primary-foreground);\n  font: inherit; font-size: 0.85rem; font-weight: 500;\n  transition: filter 120ms ease, background 120ms ease;\n}\nbutton:hover:not(:disabled) { filter: brightness(1.08); }\nbutton:disabled { opacity: 0.45; cursor: default; }\nbutton.ghost {\n  background: transparent; color: var(--foreground); border: 1px solid var(--border);\n}\nbutton.ghost:hover:not(:disabled) { background: var(--primary-soft); border-color: var(--border-strong); filter: none; }\n\ninput, textarea, select {\n  width: 100%; min-width: 0; padding: 0.5rem 0.7rem; border: 1px solid var(--border);\n  border-radius: calc(var(--radius) - 2px); font: inherit; font-size: 0.88rem;\n  background: var(--card); color: var(--foreground);\n  transition: border-color 120ms ease, box-shadow 120ms ease;\n}\ntextarea { resize: vertical; }\nselect {\n  appearance: none; cursor: pointer; padding-right: 2.1rem;\n  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238c8fa1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\");\n  background-repeat: no-repeat; background-position: right 0.65rem center;\n}\nselect:hover { border-color: var(--border-strong); }\ninput:focus, textarea:focus, select:focus {\n  outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-soft);\n}\ninput::placeholder, textarea::placeholder { color: var(--faint-foreground); }\n\n/* --- settings --- */\n.settings { max-width: 26rem; margin: 5rem auto; padding: 0 1rem; }\n.settings h1 { letter-spacing: -0.02em; margin-bottom: 0.25rem; }\n.settings .builderlab-login, .settings form { margin: 1.35rem 0; display: grid; gap: 0.7rem; }\n.settings .builderlab-login button { min-height: 2.65rem; font-weight: 600; }\n.settings .builderlab-login p { line-height: 1.55; }\n.settings .error { margin: 0.75rem 0; }\n.settings details { border-block: 1px solid var(--border); }\n.settings summary { padding: 0.9rem 0; font-size: 0.88rem; cursor: pointer; }\n.settings summary:hover { color: var(--primary); }\n.settings form { margin-top: 0; }\n.settings label { display: grid; gap: 0.35rem; font-size: 0.82rem; color: var(--muted-foreground); font-weight: 500; }\n\n/* --- icons, pills, icon buttons --- */\nsvg { width: 1em; height: 1em; flex-shrink: 0; }\n\n.icon-btn {\n  display: inline-flex; align-items: center; justify-content: center;\n  width: 1.9rem; height: 1.9rem; padding: 0; border-radius: calc(var(--radius) - 3px);\n  background: transparent; border: none; color: var(--faint-foreground);\n  font-size: 1rem; cursor: pointer;\n  transition: color 120ms ease, background 120ms ease;\n}\n.icon-btn:hover { background: var(--primary-soft); color: var(--primary); filter: none; }\n.icon-btn.sm { width: 1.55rem; height: 1.55rem; font-size: 0.85rem; }\n.icon-btn.ok { color: var(--green); }\n\n.pill {\n  display: inline-flex; align-items: center; gap: 0.32rem;\n  padding: 0.18rem 0.65rem; border-radius: 999px; border: none; cursor: pointer;\n  font: inherit; font-size: 0.72rem; font-weight: 500;\n  background: var(--primary-soft); color: var(--primary);\n  transition: filter 120ms ease;\n}\n.pill:hover { filter: brightness(1.12); }\n.pill.warn { background: var(--destructive-soft); color: var(--destructive); }\n.pill svg { font-size: 0.8rem; }\n\n/* --- chrome --- */\n.topbar {\n  position: sticky; top: 0; z-index: 5;\n  display: flex; justify-content: space-between; align-items: center;\n  padding: 0.5rem 1.1rem; background: var(--surface);\n  border-bottom: 1px solid var(--border);\n}\n.brand { display: flex; align-items: center; gap: 0.7rem; min-width: 0; }\n.logo { display: inline-flex; color: var(--primary); }\n.logo svg { width: 1.5rem; height: auto; }\n.brand .logo { margin-right: -0.15rem; }\n.settings-brand { color: var(--primary); margin-bottom: 0.6rem; }\n.settings-brand svg { width: 3.2rem; height: auto; }\n.wordmark { font-weight: 700; font-size: 1.02rem; letter-spacing: -0.02em; }\n.wordmark em { font-style: normal; color: var(--primary); }\n.brand-sep { width: 1px; height: 1.1rem; background: var(--border-strong); }\n.community {\n  display: inline-flex; align-items: center; gap: 0.4rem; min-width: 0;\n  font-size: 0.8rem; color: var(--muted-foreground);\n  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;\n}\n.community svg { color: var(--faint-foreground); font-size: 0.85rem; }\n.topbar-right { display: flex; align-items: center; gap: 0.5rem; min-width: 0; }\n.user-chip {\n  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;\n  padding: 0.2rem 0.7rem; border-radius: 999px; font-size: 0.78rem; font-weight: 500;\n  background: var(--primary-soft); color: var(--primary);\n}\n@container (max-width: 32rem) {\n  .topbar { flex-wrap: wrap; gap: 0.5rem; }\n  .brand-sep, .community { display: none; }\n}\n\n/* --- board --- */\n.board { padding: 1.1rem; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.1rem; }\n.board-toolbar { display: flex; align-items: center; gap: 0.8rem; }\n.search {\n  position: relative; display: flex; align-items: center;\n  width: 100%; max-width: 22rem;\n}\n.search > svg {\n  position: absolute; left: 0.7rem; font-size: 0.9rem;\n  color: var(--faint-foreground); pointer-events: none;\n}\n.search input { padding-left: 2.1rem; padding-right: 2.1rem; }\n.search .icon-btn { position: absolute; right: 0.3rem; }\n.search kbd {\n  position: absolute; right: 0.55rem;\n  padding: 0.05rem 0.42rem; border-radius: 4px;\n  border: 1px solid var(--border); border-bottom-width: 2px;\n  background: var(--well); color: var(--faint-foreground);\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.72rem;\n  pointer-events: none;\n}\n.search:focus-within kbd { display: none; }\n.lane {\n  background: var(--surface); border: 1px solid var(--border);\n  border-radius: var(--radius); overflow: hidden;\n}\n.lane-head {\n  display: flex; justify-content: space-between; align-items: center; gap: 1rem;\n  padding: 0.65rem 0.95rem 0.6rem; border-bottom: 1px solid var(--border);\n}\n.lane-info { min-width: 0; }\n.lane-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; }\n.lane-head > button { flex-shrink: 0; }\n.lane-name { font-size: 0.95rem; font-weight: 600; letter-spacing: -0.01em; }\n.lane-actions { display: flex; align-items: center; gap: 0.15rem; margin-left: 0.35rem; }\n.lane-desc {\n  margin-top: 0.05rem; font-size: 0.78rem; color: var(--muted-foreground);\n  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\n}\nbutton.sm { padding: 0.32rem 0.75rem; font-size: 0.78rem; display: inline-flex; align-items: center; gap: 0.35rem; }\nbutton.sm svg { font-size: 0.8rem; }\n\n.columns {\n  display: grid; grid-template-columns: repeat(6, minmax(8rem, 1fr));\n  gap: 0.55rem; padding: 0.65rem; overflow-x: auto;\n}\n.column {\n  background: var(--well); border-radius: calc(var(--radius) - 2px);\n  padding: 0.45rem; min-height: 7.5rem; display: flex; flex-direction: column;\n}\n.column-head {\n  display: flex; justify-content: space-between; align-items: center; gap: 0.25rem;\n  padding: 0 0.3rem 0.45rem;\n  font-size: 0.68rem; font-weight: 600; text-transform: uppercase;\n  letter-spacing: 0.05em; color: var(--muted-foreground);\n}\n.column-head .count { color: var(--faint-foreground); font-weight: 500; font-variant-numeric: tabular-nums; }\n.dot {\n  display: inline-block; width: 0.5rem; height: 0.5rem; border-radius: 999px;\n  margin-right: 0.35rem; vertical-align: 1px; background: var(--overlay);\n}\n.dot-triage { background: var(--yellow); }\n.dot-in_progress { background: var(--blue); }\n.dot-in_review { background: var(--primary); }\n.dot-done { background: var(--green); }\n\n.cell {\n  display: grid; gap: 0.45rem; align-content: start; flex: 1;\n  border-radius: calc(var(--radius) - 4px); padding: 0.1rem;\n  transition: background 120ms ease, box-shadow 120ms ease;\n}\n.cell.drop-over {\n  background: var(--primary-soft);\n  box-shadow: inset 0 0 0 2px var(--primary);\n}\n\n.card {\n  background: var(--card); border: 1px solid var(--border);\n  border-radius: calc(var(--radius) - 3px); padding: 0.55rem 0.65rem;\n  cursor: grab; font-size: 0.85rem; box-shadow: var(--shadow-card);\n  transition: box-shadow 130ms ease, transform 130ms ease, border-color 130ms ease;\n}\n.card:hover {\n  border-color: var(--border-strong); box-shadow: var(--shadow-card-hover);\n  transform: translateY(-1px);\n}\n.card:active { cursor: grabbing; }\n.card-title { font-weight: 500; line-height: 1.35; }\n.card-meta { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-top: 0.4rem; align-items: center; }\n.card-meta:empty { display: none; }\n.badge {\n  display: inline-flex; align-items: center; gap: 0.28rem;\n  padding: 0.1rem 0.45rem; border-radius: 5px; font-size: 0.7rem;\n  background: var(--well); color: var(--muted-foreground); text-decoration: none;\n}\n.badge svg { font-size: 0.78rem; }\n.badge.blocked { background: var(--destructive-soft); color: var(--destructive); font-weight: 600; }\n.badge.assignee { background: var(--primary-soft); color: var(--primary); font-weight: 500; margin-left: auto; }\n.card-meta .icon-btn.sm { color: var(--faint-foreground); }\n.card-meta .icon-btn.sm:hover { color: var(--primary); }\n.inline-link { display: flex; align-items: center; gap: 0.45rem; font-size: 0.85rem; color: var(--muted-foreground); }\n.agent-name { display: inline-flex; align-items: center; gap: 0.4rem; color: var(--foreground); }\n.agent-name svg { color: var(--primary); }\n\n.first-lane { justify-self: center; }\n.lane-notice {\n  display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;\n  background: var(--primary-soft); padding: 0.65rem 1rem; border-radius: var(--radius);\n}\n.new-lane {\n  justify-self: start; background: transparent; color: var(--muted-foreground);\n  border: 1.5px dashed var(--border-strong);\n}\n.new-lane:hover:not(:disabled) { color: var(--primary); border-color: var(--primary); background: var(--primary-soft); filter: none; }\n\n/* --- modals --- */\n.overlay {\n  position: fixed; inset: 0; background: hsl(232 23% 8% / 0.45);\n  backdrop-filter: blur(2px);\n  display: flex; align-items: center; justify-content: center;\n  padding: 0.75rem; container-type: size; z-index: 10;\n}\n.modal {\n  --modal-padding: 1.5rem;\n  --modal-gap: 0.8rem;\n  background: var(--surface); border: 1px solid var(--border);\n  border-radius: var(--radius);\n  width: 100%; max-width: 34rem; max-height: 100%; min-width: 0;\n  display: flex; flex-direction: column; overflow: hidden;\n  box-shadow: var(--shadow-modal);\n  animation: modal-in 140ms ease;\n}\n.modal-content {\n  display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--modal-gap);\n  padding: var(--modal-padding); overflow-y: auto; overscroll-behavior: contain;\n}\n.modal-content:not(:last-child) { padding-bottom: 0.25rem; }\n.modal > .error {\n  flex: none; max-height: 25cqh; overflow-y: auto;\n  margin: var(--modal-gap) var(--modal-padding) 0;\n}\n.modal > .error:last-child { margin-bottom: var(--modal-padding); }\n@container (max-height: 28rem) or (max-width: 26rem) {\n  .modal { --modal-padding: 1rem; --modal-gap: 0.6rem; }\n}\n@container (max-height: 24rem) {\n  .modal textarea { height: 6rem; }\n}\n@keyframes modal-in {\n  from { opacity: 0; transform: translateY(6px) scale(0.99); }\n  to { opacity: 1; transform: none; }\n}\n.modal h2 { font-size: 1.1rem; letter-spacing: -0.01em; }\n.modal-head { display: flex; justify-content: space-between; align-items: start; gap: 1rem; }\n.modal-head button { flex-shrink: 0; }\n.modal .body {\n  background: var(--well); border-radius: calc(var(--radius) - 3px); padding: 0.75rem;\n  font-size: 0.85rem; white-space: pre-wrap; font-family: inherit;\n  max-height: 16rem; overflow-y: auto;\n}\n.row { display: flex; gap: 0.6rem; align-items: end; }\n.row label { flex: 1; min-width: 0; display: grid; gap: 0.3rem; font-size: 0.78rem; color: var(--muted-foreground); font-weight: 500; }\n.check { display: flex; gap: 0.5rem; align-items: center; font-size: 0.85rem; color: var(--muted-foreground); }\n.check input { width: auto; accent-color: var(--primary); }\n/* keep fieldset in normal flow — display:grid collapses the legend to\n   min-content width and it wraps word-by-word */\nfieldset {\n  border: 1px solid var(--border); border-radius: calc(var(--radius) - 2px);\n  padding: 0.55rem 0.85rem 0.75rem; min-width: 0;\n}\nfieldset > * + * { margin-top: 0.5rem; }\nlegend {\n  font-size: 0.78rem; color: var(--muted-foreground); font-weight: 500;\n  padding: 0 0.35rem; max-width: 100%;\n}\n.actions {\n  flex: none; display: flex; justify-content: flex-end; gap: 0.6rem;\n  padding: var(--modal-gap) var(--modal-padding) var(--modal-padding);\n}\n\n/* --- demo mode --- */\n.demo-pill { background: var(--yellow); color: var(--background); cursor: help; }\n.demo-invite { margin-top: 1.2rem; text-align: center; }\n.ghost-link {\n  font-size: 0.82rem; color: var(--muted-foreground); text-decoration: none;\n  border: 1px solid var(--border); border-radius: calc(var(--radius) - 3px);\n  padding: 0.32rem 0.75rem;\n}\n.ghost-link:hover { color: var(--primary); border-color: var(--border-strong); }\n.thread { display: grid; gap: 0.55rem; }\n.msg {\n  background: var(--well); border-radius: calc(var(--radius) - 3px);\n  padding: 0.6rem 0.75rem; font-size: 0.86rem; max-width: 92%;\n}\n.msg.me { background: var(--primary-soft); justify-self: end; }\n.msg .who {\n  display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.2rem;\n  font-size: 0.72rem; font-weight: 600; color: var(--muted-foreground);\n}\n.msg .who svg { color: var(--primary); }\n.explain {\n  border-left: 3px solid var(--primary); background: var(--primary-soft);\n  border-radius: 0 calc(var(--radius) - 3px) calc(var(--radius) - 3px) 0;\n  padding: 0.7rem 0.85rem; font-size: 0.84rem; color: var(--foreground);\n}\n.explain code { font-size: 0.78rem; }\n}"),
        React.createElement("div", { className: "buzzboard-scroll" },
          React.createElement(BoardPage.default, { desktop })
        )
      );
    }
  });
}
