# Awards Night

A betting game for an awards ceremony: players bet on which nomination will win each category, and are scored once the winners are set.

## Language

### Years and their phases

**Year**:
One edition of the awards, with its categories, nominations, bets and winners.
_Avoid_: Edition, season

**Betting open**:
The first phase of a year. Players can place, move and remove bets; winners can't be set. An admin can add, change or remove nominations.

**Ceremony**:
The second phase of a year, after betting closes and before the year is finished. Bets are locked, and an admin sets winners. Nominations are locked, except for fixes to a nominee's name.
_Avoid_: Live, closed

**Finished**:
The last phase of a year. Bets and winners are both locked. Nominations are locked, except for fixes to a nominee's name.
_Avoid_: Complete, closed

### Films and nominations

**Film**:
A movie that can be nominated, identified by its IMDb ID. Its details are copied from TMDB when an admin adds it.
_Avoid_: Movie

**Poster**:
A film's TMDB poster image. A film may have none.

**Category**:
An award given each year, such as Best Picture. Each year uses a chosen set of categories.

**Nomination**:
A film put forward in one category for one year, optionally naming a nominee. It is what bets are placed on and what can be marked as a winner. Its film was released in its year or one of the two years before.

**Nominee**:
The person or people named on a nomination, such as an actor or a director. Categories like Best Picture have none.

### Bets and winners

**Bet**:
A player's prediction of which nomination will win a category. A player has at most one bet per category.
_Avoid_: Prediction, guess

**Winner**:
A nomination an admin has marked as having won its category. A category can have more than one.

**Decided category**:
A category with at least one winner.

### Players and groups

**Player**:
A person taking part in the game, who places bets. A player can sign in only once they have accepted an invite.
_Avoid_: User, account, member

**Admin**:
A player who can also run the game: manage years and their nominations, and set winners.
_Avoid_: Organizer, superuser

**Invite**:
A one-time link an admin creates for a player and sends them however they like. Opening it lets the player choose how they sign in.
_Avoid_: Invitation code, sign-up link

**Group**:
A set of players who compete against each other. A player can be in several groups, and sees only their own groups' bets.

**Presentation view**:
The view shown during the ceremony, one category at a time, with one group's bets and leaderboard.
_Avoid_: Presentation mode
