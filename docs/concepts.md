# Concepts

## Things

Every node in your model is a **thing**: the places you keep stuff, your devices, passwords and keys, the services and accounts you use, and your data. Each has an ID under `things:` and a `kind`, and is referred to by its ID everywhere else.

```yaml
things:
  home: {kind: location}
  laptop: {kind: device, in: home, lock: laptop_pw or finger}
  mail_pw: {kind: secret, in: vault}
  mail:
    kind: account
    access: mail_pw and (mail_totp or hw_key)
```

## Two questions

In every scenario, ReachLine asks two questions of every thing:

1. **Does it still exist?**
2. **Can it be reached?**

Each field answers one question or both:

| Field | Does it still exist? | Can it be reached? |
| --- | --- | --- |
| [`in`](reference.md#in){ data-preview } | yes, until every place it's in is gone | yes, through any one of those places |
| [`needs`](reference.md#needs){ data-preview } | only while the condition holds | — |
| [`access`](reference.md#access){ data-preview }, [`recovery`](reference.md#recovery){ data-preview } | — | when the condition holds |
| [`lock`](reference.md#lock){ data-preview } | — | only when this holds too, however it's reached |
| [`mirrors`](reference.md#mirrors){ data-preview } | not once its source is gone, while the sync still runs | — |

!!! note

    Your desktop computer is **in** your house, and destroyed in a fire. Your email with a custom domain **needs** you to have control of that domain name. Your password manager exists in the cloud, but **access** to it depends on what you possess.

## Facts and conditions

Fields come in two shapes.

**A list states facts, all true at once.** `in: [head, partner]` says a thing is in your memory *and* your partner's. What follows is that reaching either one reaches it, and it's gone only once both are.

**A condition says what it takes**, as IDs joined by `and` and `or`, with parentheses:

```yaml
access: mail_pw and (mail_totp or hw_key)
```

That reads as it sounds: the password, and either the authenticator code or the security key. Conditions appear in four fields, `needs`, `access`, `recovery` and `lock`. Every other list states facts.

## The baseline

Everything has to be reached from somewhere. `me` lists where you start: what you have without getting it through anything else. These are usually places.

```yaml
me: [head, body, carried, home]
```

`head` holds what you remember, `body` your fingerprints and face (and turning up in person), and `carried` what's on you when you're out. Someone who keeps something for you, such as a friend with your spare key, is a place of their own, in `me` if you could ask them for it.

`me` with nothing gone is the **baseline**. It's built in as a scenario called `baseline`, and every lockout is compared against it.

## Scenarios

A scenario is something going wrong.

A **lockout** asks what you can still reach: `house_fire: {kind: lockout, gone: [home, carried]}`. ReachLine starts from `me`, takes away what's gone and everything that existed only through it, and works out what you can still reach.

!!! tip

    A lockout can start from someone else's `has` instead of `me`. `{kind: lockout, has: [home, partner]}` asks what your partner could reach if you couldn't act, and it's still measured against your baseline, so it lists what you'd have that they can't get to.

A **breach** asks what someone else can reach: `thief_carried: {kind: breach, has: carried}`. ReachLine starts from what the attacker `has`, and nothing else (not your memory, not your face), and works out what they can reach.

## Checks

You don't want a flag on every password and device. `check` marks the "ends": what you care about for its own sake, such as your mail, your documents and your money.

```yaml
mail: {kind: account, check: [lockout, breach], access: ...}
```

ReachLine follows everything that leads to a checked thing, so a stolen key shows up as the accounts it opens. A lockout reports the checked things you lose, and a breach the checked things the attacker gets.

## Unknowns and states

Two things make a result less than certain:

- **`unknown`** stands for a fact about your setup you don't know, such as what support asks for once your second factor is gone: `recovery: unknown`. A result that relies on one is **UNSURE**.
- A **state** (a thing of [kind `state`](reference.md#state){ data-preview }) is a condition of the moment, such as the password manager being unlocked on the laptop. It might hold when something goes wrong, or it might not, so ReachLine never assumes either way. A result that relies only on states **DEPENDS**.

Every verdict names what it relies on, so you can see what to find out or what to fix. [Verdicts](results.md#verdicts){ data-preview } covers them in full.

## Plans

A plan is a change you're considering, written as an overlay on the model: a spare security key, or a backup instead of a sync. ReachLine shows the before and after for every scenario. See [Plans](plans.md).
