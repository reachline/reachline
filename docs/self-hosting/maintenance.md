# Maintenance

## Backups

Copying ReachLine's data directory while the server runs can catch the database mid-write, so stop it first.

## Upgrading

A release comes out on the first of each month when there's something new, and at once for a security fix. Read its [notes](https://github.com/reachline/reachline/releases) first: anything you need to do, such as changing a setting, is under **Breaking changes**. Until v1.0.0, any release may have some.

!!! warning

    Take a [backup](#backups) first. The server upgrades the database when it starts, and downgrade is not supported: to go back to an older version, restore that backup.

```sh
docker compose pull
docker compose up -d
```

## Forgotten Passwords

Give the user a new random password, which also signs them out everywhere and revokes their command-line tokens:

```sh
docker compose exec reachline reset-password <username>
```

It prints the new password. Tell them to change it on their account page.
