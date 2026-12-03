# Templates

A template adds a common service to a model in one go, as the service's own documentation describes it. How they're used in the app is in the [docs](https://reachline.github.io/reachline/templates/). New ones are welcome by pull request; see [CONTRIBUTING.md](../CONTRIBUTING.md).

## Writing one

Each template is one file here, a model fragment under a `template:` header. Shortened from [`github.yml`](github.yml):

```yaml
template:
  name: GitHub
  note: A GitHub account with two-factor authentication.
  checked: 2026-10-30
  links:
    About two-factor authentication: https://docs.github.com/...
  prefix: github
  slots:
    vault: Where the password is kept
    authenticator: Your authenticator app
    safe: Where the recovery codes are kept
  optional:
    github_totp: true
    github_codes: true

things:
  vault: {kind: service}
  authenticator: {kind: data}
  safe: {kind: location}

  github_pw: {kind: secret, in: vault}
  github_totp: {kind: secret, in: authenticator, note: an authenticator app}
  github_codes: {kind: secret, in: safe, note: recovery codes}
  github:
    kind: account
    check: [lockout, breach]
    access: github_pw and github_totp
    recovery: github_pw and github_codes
```

| Field | Meaning |
| --- | --- |
| `name`, `note` | What the dialog shows. |
| `checked` | When the facts were last checked against the service's docs, as `YYYY-MM-DD`. |
| `links` | Those docs: a title and an `https` URL each. Cite them for every claim the template makes. |
| `prefix` | IDs that are the prefix or start with `prefix_` take the prefix the user chooses. |
| `slots` | Things the user probably has, each with a label saying which of theirs it means. Use the starter's IDs where they fit, so the template binds to them unasked. |
| `optional` | Things the user may not have set up, labelled by their `note`. `true` means ticked to start with. |
| `stands_in` | Things that may be one the user already has, each with a question, such as `apple: Is this your email?`. They choose from their things of the same kind. |
| `icon` | For a template with no logo, such as a generic bank: one of the [Lucide](https://lucide.dev) icons listed in [`app/src/dialogs/template.ts`](../app/src/dialogs/template.ts). |

Where a service's settings rule each other out (security keys that turn off text codes), say so in the labels rather than enforcing it.

Under `things:`, give each slot a `kind` and little else, since it's usually replaced by the user's own thing. Give the service's things IDs that start with the prefix. The template file is never rewritten by the app, so comments are fine, and are a good place to say how the service's recovery really works. [`test/template.test.ts`](../test/template.test.ts) checks that each template loads with every option and with none, and adds cleanly to the starter.

## Logos

A template for one service shows its logo in the dialog: `icons/<id>.svg`, named after the template's file. Take it from [selfh.st/icons](https://selfh.st/icons/), the standard version. If it's too dark to see on a dark background, add the light version as `<id>.dark.svg`, which takes its place in the dark theme. A template with no logo there, or a generic one, names an `icon` instead. Every template needs one or the other.

The logos are from [selfh.st/icons](https://github.com/selfhst/icons), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), renamed and otherwise unchanged. The marks themselves belong to their owners, and are shown only to name the service each template describes.
