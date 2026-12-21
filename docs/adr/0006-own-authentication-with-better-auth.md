# Own authentication with Better Auth, and move off Auth0 by trickle migration

Sign-in ran on Auth0. Linking a player to their login and granting the admin role both happened by hand in Auth0, outside the app, and local and test logins could only be faked. So authentication moves into the app with Better Auth. Logins, sessions and the admin role all live in our Postgres. Players sign in with email and password, join only through an invite from an admin, and reset a forgotten password through a link an admin creates. The app sends no email. The Auth0 tenant is on the Free plan, which can't export password hashes. Instead, for a fixed period after cutover, a player's first sign-in checks their password against Auth0's password grant, stores a new hash locally, and links the player through Auth0's `sub`, which matches `Player.auth0UserId`.

## Considered Options

- **A self-hosted identity provider on Coolify (Authentik, Keycloak, Zitadel):** still a separate system to run and configure outside the app.
- **Hand-rolled sessions:** more security-sensitive code to maintain, for no gain over a library.
- **Exporting password hashes from Auth0:** not available on the Free plan, and only through a support case with no ETA.
- **No password migration:** every player would need a reset link at cutover. Simpler, but every player would notice.

## Consequences

- Invites and reset links replace email, so an admin has to send them by hand.
- The trickle sign-in keeps the Auth0 tenants (production, and a separate one for staging) and the `auth0UserId` column alive until a later cleanup removes them. Players who didn't sign in during the window get an invite.
- The trickle sign-in needs the Password grant and a Default Directory set in each Auth0 tenant. It must also forward the player's IP, or Auth0's brute-force protection treats every sign-in as coming from the server.
- Everyone is signed out once at cutover, because Auth0 sessions can't be carried over.
- ADR 0004 still holds: the proxy gates routes from the session cookie alone. So the admin role has to travel in the cookie (Better Auth's cached session) as well as living in the database. The database copy stays the authoritative check next to the data, and a role change reaches the proxy's gate only when the cached session refreshes.
