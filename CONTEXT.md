# Awards Night

A betting game for an awards ceremony: players bet on which nomination will win each category, and are scored once the winners are set.

## Language

### Years and their phases

**Year**:
One edition of the awards, with its categories, nominations, bets and winners.
_Avoid_: Edition, season

**Betting open**:
The first phase of a year. Players can place, move and remove bets; winners can't be set.

**Ceremony**:
The second phase of a year, after betting closes and before the year is finished. Bets are locked, and an admin sets winners.
_Avoid_: Live, closed

**Finished**:
The last phase of a year. Bets and winners are both locked.
_Avoid_: Complete, closed

### Bets and winners

**Bet**:
A player's prediction of which nomination will win a category. A player has at most one bet per category.
_Avoid_: Prediction, guess

**Winner**:
A nomination an admin has marked as having won its category. A category can have more than one.

**Decided category**:
A category with at least one winner.

### Films

**Film**:
A movie that can be nominated, identified by its IMDb ID. Its details are copied from TMDB when an admin adds it.
_Avoid_: Movie

**Poster**:
A film's TMDB poster image. A film may have none.
