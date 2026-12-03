# Reference

Form labels from the app are in brackets.

## The Model File

```yaml
version: 1        # optional; the format version
things: {...}
scenarios: {...}
me: [...]
plans: {...}
```

Any other top-level key is an error, and so is a key written twice.

## IDs

Every thing has an ID, and all things share one namespace. Scenarios and plans have names of their own. The app's forms make IDs from lowercase letters, digits and `_`, never a YAML word such as `yes`, `on` or `null`.

`and`, `or` and `unknown` are the words of a condition, so no thing can have them as its ID. `baseline` is the built-in baseline scenario, so no scenario can have it as its name. A `?` anywhere is an error that says to write `unknown`.

## Lists

A list of one can go without brackets: `in: home` = `in: [home]`. A list of multiple needs brackets, as in `in: [head, safe]`, since `in: head, safe` or `in: head or safe` would read as a single ID. `[]` is an empty list.

## Things

A thing with no `in` and no `needs` always exists. Apart from a state, a thing with no `in`, `access` or `recovery` is reached only from where a scenario starts.

### `kind` (Kind) {#kind}

One word, required. See [Kinds](#kinds).

### `check` (Check for) {#check}

A list: `lockout` (lockouts report it if you can't reach it), `breach` (breaches report it if an attacker can). [Check the ends, not the means](modelling.md#check-the-ends-not-the-means){ data-preview }.

### `in` (Lives in) {#in}

A list of IDs: where it lives, physically or digitally. It's reached through any one of these, and gone once all of them are. May include `unknown`, a place you don't know: never gone, and reached only by assuming it.

### `needs` (Needs) {#needs}

A [condition](#conditions). It exists only while this holds, reached or not. No `unknown`.

### `access` (Accessed with) {#access}

A [condition](#conditions). It's reached when this holds.

### `recovery` (Recovered with) {#recovery}

A [condition](#conditions). The same as `access`, reported as recovery.

### `lock` (Locked with) {#lock}

A [condition](#conditions). Every way in must meet this too, including a scenario's `has`: holding a thing isn't using it. An `unknown` here is named `id.lock`.

### `mirrors` (Mirrors) {#mirrors}

`{of, by}`: a synced copy of `of`, kept in step by `by`. It's gone once `of` is, while `by` still exists.

### `note`, `todo` {#note}

Free text. The app shows them with the thing, and the [command line](cli.md#reports) lists the todos.

## Kinds

| Kind | For |
| --- | --- |
| `account` | Something you sign in to: email, the bank, cloud storage. |
| `data` | Files you care about: documents, backups. |
| `device` | Hardware: `phone`, `laptop`, `hw_key`. |
| `location` | A place: `home`, `safe`, `offsite`, and the roots `head`, `body`, `carried`. |
| `secret` | What proves it's you: passwords, PINs, authenticator seeds, recovery codes, fingerprints. |
| `service` | Something that runs, which you use: the password manager, a phone number, a domain, a sync job. |
| `state` | A condition of the moment: the password manager unlocked on the laptop. |

### States {#state}

Only `state` changes how ReachLine treats a thing: it's an assumption, unless a scenario settles it with `assume` or `deny`. A state with no `in`, `access` or `recovery` holds for anyone, for as long as it exists, so it can't have a `lock`. One with them is reached like anything else, and is still an assumption: `{kind: state, in: phone}` is a session on the unlocked phone.

## Conditions

Conditions are things joined by `and` and `or`, with brackets, nested as deep as you like. The properties `needs`, `access`, `recovery` and `lock` each hold one condition.

```yaml
needs: vm and (proxy_a or proxy_b)
access: (github_pw and (github_totp or (yubikey and yubikey_pin))) or github_recovery
recovery: mail and unknown
```

- `and` and `or` can't share a level without brackets. `a and b or c` will error, to prevent ambiguity.
- Each option of a top-level `or` is a separate way in, and the results name the one used. Inside brackets, an `or` takes the option that relies on the fewest assumptions, or the first written on a tie.
- `unknown` is allowed in `access`, `recovery` and `lock`, and as a place in `in`. Nowhere else.

## Scenarios

### `kind` {#scenario-kind}

`lockout` or `breach`, required. A lockout reports what you can't reach, against the [baseline](#baseline); a breach reports what the attacker reaches, against an attacker with nothing.

### `has` (Has, Attacker has) {#has}

A list of IDs: where the scenario starts, and nothing else. A lockout without it starts from [`me`](#me); a breach without it, from nothing.

### `gone` (Gone) {#gone}

A list of IDs: no longer exists in this scenario, for anyone, along with everything that existed only through them.

### `assume`, `deny` {#assume}

Lists of [states](#state): `assume` the states that hold, `deny` the ones that don't.

### `note` {#scenario-note}

Text, shown under the scenario's name.

### The baseline {#baseline}

The baseline scenario, `baseline`, is built in: `me`, nothing gone, no states settled. It comes first in every list of scenarios.

## `me` (As a baseline you have) {#me}

A list of IDs: what you have without getting it through anything else, usually places. It's where the baseline starts, and every lockout that doesn't say `has`.

## Plans

Each plan under `plans:` may have the properties `note`, `things`, `scenarios` and `me`. A field replaces the model's whole field, a new ID adds a thing, `id: null` removes a thing or scenario, and plans apply in order. See [Plans](plans.md).

## Layout

The app writes the document in one layout when you edit through its forms or press Format: keys in the order written, two-space indents, a thing on one line when it fits, each condition as one string. It drops YAML comments, so keep explanations in `note` and `todo`.
