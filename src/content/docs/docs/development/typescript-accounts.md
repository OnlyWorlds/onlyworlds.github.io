---
title: Accounts, members and sharing
description: "The @onlyworlds/sdk calls that work with a person's account: signing in, invite links, who is in a world, a seat for your AI, a world on the account and proposed changes."
---

These calls are part of [`@onlyworlds/sdk`](/docs/development/typescript). They work with a person's OnlyWorlds account rather than one world: signing in, inviting people and AIs into a world, making a world, and changes a member proposes instead of writing.

Most of them need an account token (`ow_a_`), which stands for the person's account on one device (see [Keys and PINs](/docs/getting-started/keys#account-tokens)). In the examples, `account` is a client made with one: `new OwV2Client({ apiKey: token })`. `client` is a client made with a world key, as on the [TypeScript SDK](/docs/development/typescript) page, where installing the package, reading and writing are.

Everyone in a world has a [role](/docs/development/api/members#roles): `owner`, `co_builder`, `contributor` or `guest`, from the most they may see and change to the least. A keeper is the owner or a co-builder, who accepts or declines what others propose.

## Sign in with a password

`signInWithPassword` turns an OnlyWorlds email (or username) and password into an account token (`ow_a_`) for this device, so the person needs an account on onlyworlds.com. A client with no key can call it. With `OW_EMAIL` and `OW_PASSWORD` in a `.env` file, run this with `node --env-file=.env signin.mjs`:

```typescript
import { OwV2Client } from '@onlyworlds/sdk';

const { token } = await new OwV2Client().signInWithPassword({
  email: process.env.OW_EMAIL, // or username: '...'
  password: process.env.OW_PASSWORD!, // set in the environment
  tokenName: 'My app on iPhone', // the name the token is listed under
});
const account = new OwV2Client({ apiKey: token }); // store the token: it is shown once
```

Pass exactly one of `email` and `username`; both or neither is a `TypeError` before anything is sent.

The answer is `{ token, id, name, last4 }`. The token is listed under `tokenName` on the account's tokens page (**Settings → Account tokens** in the [account portal](https://www.onlyworlds.com/account/)), where it can be revoked. Only the token is kept: the password is sent once and held nowhere.

<details>
<summary>What the call sends</summary>

The SDK signs in at onlyworlds.com's sign-in service, mints the token with `POST /api/v2/account/tokens`, then ends the sign-in session, whether the mint worked or not.

</details>

A refusal throws `OwSignInError`, whose `reason` is one of:

- `invalid_credentials`: a wrong email, username or password
- `email_unverified`: the account's email address is not confirmed yet
- `rate_limited`: too many attempts; wait `err.retryAfter` seconds when it is set
- `offline`: onlyworlds.com was not reached
- `mint_failed`: signed in, but no token was made
- `failed`: anything else, with the server's message

The password is never in an error.

## Sign in with OnlyWorlds

A tool with a web page, or a native app, can instead send the person to onlyworlds.com to sign in, so the tool never sees a password. The tool registers first ([Registered tools](/docs/development/api/signin#registered-tools)). On a client with no key, `signInWithOnlyWorlds({ clientId, redirectUri })` sends the browser to onlyworlds.com's sign-in page, and on the return page `completeSignIn({ clientId })` gives back the account token. [Sign in with OnlyWorlds](/docs/development/api/signin#in-the-sdk) has the SDK's `signInWithOnlyWorlds` and `completeSignIn` in full.

In Node, `signInWithOnlyWorlds` needs Web Crypto as a global. Node has it from version 19 on; Node 18 has it only when started with `--experimental-global-webcrypto`, and without it the call refuses with a `TypeError` that names Web Crypto. The rest of the package runs on Node 18 as it is.

### The sign-in core

Since 4.234.0 the subpath `@onlyworlds/sdk/signin` holds what every tool that offers Sign in with OnlyWorlds does the same way. It draws no screen and sends nothing new.

```ts
import { OwV2Client } from '@onlyworlds/sdk';
import { finishSignIn, worldsOf } from '@onlyworlds/sdk/signin';

const done = await finishSignIn(new OwV2Client(), { clientId: 'my-tool' });
if (done.ok) {
  const { yours, shared } = await worldsOf(new OwV2Client({ apiKey: done.signedIn.token }));
} else {
  console.log(done.sentence ?? done.reason);
}
```

- `finishSignIn(client, opts)` is `completeSignIn`, with a refusal returned instead of thrown: `{ ok: false, reason, sentence, resume, error }`. On success, `signedIn` carries the token and `endsAt`, the token's end as a `Date` (null when it has none). `beginSignIn(client, opts)` is `signInWithOnlyWorlds` as it is.
- `worldsOf(client)` reads `listAccountWorlds()` once and splits it into `yours` and `shared`. Each list is ordered by name, trimmed and compared without regard to case, by code point, then by id. Each row has its `role` and a word for it from `ROLE_WORDS`: Owner, Co-builder, Contributor or Guest.
- `readWayIn(text)` says what a pasted text is, from its shape alone: a `key`, a `world` id, an `invite` (a join code or an invite link), an `address`, or `none` with a reason code such as `pin`, `refresh_token` or `other_ai_key`. Nothing is sent, so the server can still refuse a key that looks right.
- `SIGN_IN_WORDS` holds the sign-in's words. `signInSentence(reason, { tool })` gives the sentence for a cancelled sign-in, a refused one and one that ended, and null for any other reason. `hasEnded(signedIn)` and `isSignInEnded(err, client)` tell a tool when to show the ended sentence and sign out.
- `EXAMPLE_WORLD` is Moppetopia, the public demo world, with its id and read-only key, for a tool to show before anything is given.

A page with no build step cannot load the package's own files as they ship: the client comes from the main entry, which imports a dependency by its bare name. It can load both from a CDN that rewrites those imports, such as esm.sh, the same version from the same CDN:

```html
<script type="module">
  import { OwV2Client } from 'https://esm.sh/@onlyworlds/sdk@4.234.2';
  import { beginSignIn, finishSignIn, worldsOf } from 'https://esm.sh/@onlyworlds/sdk@4.234.2/signin';
</script>
```

esm.sh serves the client and the core as one copy of the package. jsDelivr's `+esm` builds each entry on its own, so the two are separate copies: since 4.234.1 the core still knows the client's refusals and an ended sign-in there; before it, `finishSignIn` threw a refusal instead of returning it and `isSignInEnded` answered false for an ended sign-in.

## Invite links

A world's owner can invite a person with a link (see [Invite links](/docs/development/api/members#invite-links)). The owner makes, lists and revokes the links with the account token (since 4.24.0). The code comes back once, in the answer that makes it:

```typescript
const made = await account.createWorldLink(worldId, { reader: 'person', role: 'contributor', days: 7 });
// made.link: https://www.onlyworlds.com/join#ow_j_…  (the link to send)
// made.code: ow_j_…  (the code: the part of the link after #)
// made.line: the one line to send (who invites, to which world, the link)
const links = await account.listWorldLinks(worldId);  // no codes: status pending | used | revoked | expired
await account.revokeWorldLink(worldId, made.id);
```

`reader` says who the link is for: `person` here, `agent` or `player` below.

On the invited person's side, the code is the part after `#`. Any client can preview it, since the preview sends no key, and the person accepts it with their own account token:

```typescript
const invite = await new OwV2Client().previewJoin(code); // who invites, which world, what role; sends no key
const membership = await account.acceptJoin(code);        // account: the invited person's client with an ow_a_ token
```

A bad code is one 404 (`err.isNotFound`). An empty code is a `TypeError` before anything is sent (since 4.191.0). Accepting can answer `err.isAlreadyMember`; it needs no account PIN, though a write key for the new membership waits for one. A refusal never uses up the code.

`reader: 'agent'` makes a link an AI agent redeems for a seat instead (an [AI seat](/docs/development/api/members#ai-seats): the AI's own membership, key and secret), with `redeemJoin`: the answer has `kind: 'agent'`, the seat's key and secret, and its `.env` lines.

`createWorldLink` is the owner's own: any other account gets a 404. A co-builder makes guest and contributor links through the API ([a co-builder's links](/docs/development/api/members#a-co-builders-links)), which has no SDK call yet.

`reader: 'player'` makes a link for a friend with no account, who reads the world as a guest playing one Character and writes nothing (see [Members and sharing](/docs/development/api/members)). The friend's side needs no key at all:

```typescript
const link = await account.createWorldLink(worldId, { reader: 'player', character: 'new' }); // or a Character's id
// on the friend's device:
const phone = new OwV2Client();                       // no key: only health, previewJoin, redeemJoin and the sign-in calls work
const joined = await phone.redeemJoin(code, { name: 'Ana' }); // joined.kind === 'player'
const reader = new OwV2Client({ apiKey: joined.key }); // a read key, no PIN, shown once
```

The code is spent on redeem, and the answer can't be replayed: if it is lost, the owner sees the row never used, and sends a new link.

One player link can also seat a whole table (see [A table of players](/docs/development/api/members#a-table-of-players)). Each player picks one Character from the owner's list, and a refusal spends nothing:

```typescript
import { OwApiError } from '@onlyworlds/sdk';

const table = await account.createWorldLink(worldId, { reader: 'player', maxUses: 4, characters: [aliceId, borinId] });
// on each player's device:
const seen = await phone.previewJoin(code);           // seen.uses_left, seen.characters: [{ id, name, image_url, taken }]
const free = seen.characters?.find((c) => !c.taken);  // the first Character nobody plays yet
if (!seen.name_required && !free) throw new Error('every Character on the list is taken');
try {
  const joined = seen.name_required || !free
    ? await phone.redeemJoin(code, { name: 'Ana' })   // no list: a fresh Character named for the player
    : await phone.redeemJoin(code, { character: free.id });
} catch (err) {
  if (!(err instanceof OwApiError)) throw err;
  if (err.isCharacterTaken || err.isCharacterInvalid) { /* preview again and pick another */ }
  else if (err.isWorldFull) { /* the world has its 50 players */ }
  else throw err;
}
```

## Who is in a world

Once in, a world key can ask who it is and who else is there (since 4.22.0; see [Who am I](/docs/development/api/members#who-am-i)):

```typescript
const me = await client.me();          // { world, scope, kind, role, membership, character, lenses, lenses_from, front_door, reading_aids }
const roster = await client.members(); // the roster's rows: { id, kind, role, character, status }, the owner's id null
```

`me.membership` is what `created_by` holds on the elements this key creates, and `me.role` decides what it may change. `me.reading_aids.charter` is the world's house rules: read it first ([Reading aids](/docs/development/typescript-readers#reading-aids)). `me()` is a world key's call: on an account token it is a `TypeError` before anything is sent.

An account token reads the roster too (since 4.116.0). On a client made with the token and `world` (`new OwV2Client({ apiKey: token, world: worldId })`), `members()` sends `GET /members?world=<id>` and reads it as the token's own access there: the owner as the owner, and a member as their own member key. An account with no access gets a `404`. Without `world` it refuses before sending.

## A seat for your AI

To let your own AI work in a world you own or belong to, make it a seat: its own membership, key and secret, with no link to pass around (see [Giving your AI access](/docs/development/agents#giving-your-ai-access)). With the account token:

```typescript
const made = await account.createSeat(worldId, { name: 'Quill', role: 'contributor', character: 'new' });
// made.env: the .env lines for the AI (OW_API_KEY, OW_API_PIN, OW_WORLD, ...), shown once
const seats = await account.listSeats(worldId);          // yours; every seat for the owner; no keys
const renewed = await account.rekeySeat(worldId, made.seat.id); // a new key and secret; the old stop
await account.removeSeat(worldId, made.seat.id);
```

`role` is at most your own; `character` is `new` (a Character of its own), `none`, or `mine` (it plays the Character you play).

None of these sends an `Idempotency-Key`, so a key is never stored for a replay: if an answer is lost, `listSeats` shows the seat, and `rekeySeat` gives it a new key.

## A world on the account

An account token makes a world: `createAccountWorld({ name, pin, keyName, source, producer })` (since 4.66.0) answers the world and its one write key, shown once. Pass an `idempotencyKey` of your own (since 4.276.0), and the same call sent again after a lost answer, or by a second press, makes no second world for 24 hours: it answers the first one, without `key`, and `mintWorldKey` gives the world another. `listAccountWorlds()` lists every world the account owns or is a member of, with its keys by name and last four (`keys` is absent on every row for the token of a client that registered itself, and optional in the type since 4.228.0), and `mintWorldKey(worldId, { scope, name })` mints a key for one: `scope` `'write'` (the default) or `'read'`, `name` as the key list shows it.

`pin` is the account's PIN. A fresh account has no PIN yet, so send four digits as `pin` on the first create, and they become the account's PIN; without it, the first create answers `422` with `err.param === 'pin'`. An account that has one may send it too, and the server checks it before it makes the world: a wrong one is a `401` with `err.param === 'pin'`, and nothing is made. Left out, the world takes the account's PIN, so a tool that holds the person's PIN can always send it.

`keyName` names the key (1 to 80 characters). `source` and `producer` are the [folder's provenance lines](/docs/schema/folders#worldjson), for a tool that makes the world from a folder, kept as the world's `origin`. `producer` names the tool that made the world and from what: `input: 'bare'` is a world born empty in a tool, one word from the folder format's closed list.

```typescript
const acct = new OwV2Client({ apiKey: 'ow_a_…' });
const made = await acct.createAccountWorld({ name: 'Hyperion', keyName: 'my tool', producer: { tool: 'my-tool', version: '1.0.0', input: 'bare' } });
```

The token also [reads a world](/docs/getting-started/keys#reading-a-world-with-an-account-token) with no key minted: give the client the world's id as `world`, and `list`, `listAll`, `get`, `search`, `getWorld`, `draught` and `backlinks` read it as the account's own access there, as `changes` and `changesHead` read its change feed. The account calls keep working on the same client. Any other world call on such a client (a write, `me`, files) is a `TypeError` before anything is sent.

With no key at all, the same option is the [public reader](/docs/development/api/public#the-keyless-reads), and `getWorld()` then carries `counts`.

```typescript
const reader = new OwV2Client({ apiKey: 'ow_a_…', world: worldId });
for await (const el of reader.listAll('character', { signal })) { /* … */ }
const open = new OwV2Client({ world: worldId });   // no key: what the public reads
```

A tool that stores a world key on the device mints it with `mintWorldKey(worldId, { keep: true })`, so signing out keeps the key; without `keep`, revoking a token from Sign in with OnlyWorlds revokes the keys it minted, unless another live sign-in token of the same tool remains that is not read-only. A token from `signInWithPassword`, or one made by hand on the account page, never takes its keys: those stay until you revoke them, or press **Sign out everywhere** ([the keys a token minted](/docs/development/api/signin#consent-and-revoking)). A key minted without `keep` by a token that ends (since 4.252.0 its rows say `ended: true`) stops with that token, and such a token is refused `keep: true`. `mintWorldKey(worldId, { bound: true })` ties the key to the token that minted it, so it never passes to the tool's newest token ([a key ends with its sign-in](/docs/development/api/signin#consent-and-revoking)).

## Proposed changes

A member can [propose a change](/docs/development/api/proposals) for a keeper to accept instead of writing it. A world's owner can make every AI seat work that way, with the switch **AI seats propose, a person accepts** on the world page ([the switch](/docs/development/api/proposals#the-switch)).

```typescript
const row = await client.propose('character', id, { fields: { reputation: 'Feared' }, evidence: 'Chapter 12', expires: new Date(Date.now() + 14 * 86_400_000).toISOString() });
const queue = await client.worldProposals({ state: 'open' });        // newest first; keepers see every row, others their own
const { proposal, element } = await client.acceptProposal('character', id, row.id); // the keeper's own write, one feed row
await client.declineProposal('character', id, row.id, { reason: 'not yet' });
await client.withdrawProposal('character', id, row.id);               // the proposer's
for (const r of queue.data) if (r.kind === 'new_element') await client.reviewNewElement(r.element_type, r.element_id, { decision: 'accept' }); // a seat's new element: accept clears the mark, decline deletes it
```

The queue holds two kinds of row, told apart by `kind`; narrow on it before reading a proposal's own keys:

- `OwProposal` (`kind: 'proposal'`): a proposed change. Its `fields` hold only the fields whose proposed value differs from the element's, and `omitted` names the fields an upsert (a whole replace) left out that were not empty on the element.
- `OwProposedNewElement` (`kind: 'new_element'`): a new element written as proposed, settled with `reviewNewElement`.

`next_cursor` is opaque. `listProposals(type, id)` lists one element's rows, newest first, the open ones unless you pass a `state`: every row for a keeper, a member's own for anyone else.

To poll either list cheaply (since 4.221.0), keep the `etag` a read hands back and pass it as `ifNoneMatch` on the next one. While nothing in the list moved, the server answers `304`, refunded against the request budget, and the call returns `{ unchanged: true, etag }` with no rows; narrow on `unchanged` before reading `data`. The tag covers the whole list the key sees, whatever `state`, `element` or `cursor` asks, and a new proposal or mark, a settled one or a lapse moves it. You hold the tag; the client keeps none.

`reviewNewElement` settles a new element a seat made under the switch; an element with no mark throws with `err.isNotProposed`.

With **AI seats propose, a person accepts** on for the world (`agent_writes_proposed` on `getWorld()`, read-only; `patchWorld` strips it), an AI seat's `patch`, `upsert` or `editLinks` on an existing element answers `202`. The client then throws `OwProposedError` (`err.isProposed`, `err.proposal`) rather than returning a body that is not the element; a `bulk` slot with `status: 202` stays in the result, typed, and carries `proposal`. The switch holds AI seats only: a person's key is never held.

An accept that finds a proposed field moved writes nothing and throws `OwStaleProposalError` (409, `err.isStaleProposal`, `err.conflicts`, one `{ field, base, current }` per moved field, and `err.current`, the element as it is now); the other codes are `isOwnProposal`, `isProposedOnly`, `isTooManyOpen` and `isFieldNotVisible`.

Nothing about a proposal reaches the change feed: poll the queue to learn of new ones.

How a reader shows an element still proposed, and leaves it out of what it hands on, is on the readers page: [Proposed elements](/docs/development/typescript-readers#proposed-elements).
