-- The party board: each team's best run. place: stage reached * 10,000,000 + score per player, so one number sorts by stage and then score.
-- player is the same hash as in scores, of whoever named the team. The same person can have several teams, told apart by name
CREATE TABLE teams (
  player TEXT NOT NULL,
  key    TEXT NOT NULL,
  name   TEXT NOT NULL,
  place  INTEGER NOT NULL,
  people INTEGER NOT NULL,
  crown  INTEGER NOT NULL DEFAULT 0,
  at     INTEGER NOT NULL,
  PRIMARY KEY (player, key)
);
CREATE INDEX teams_by_place ON teams (place DESC);
-- The same for each day, by the date in London
CREATE TABLE teams_today (
  day    TEXT NOT NULL,
  player TEXT NOT NULL,
  key    TEXT NOT NULL,
  name   TEXT NOT NULL,
  place  INTEGER NOT NULL,
  people INTEGER NOT NULL,
  crown  INTEGER NOT NULL DEFAULT 0,
  at     INTEGER NOT NULL,
  PRIMARY KEY (day, player, key)
);
CREATE INDEX teams_today_by_place ON teams_today (day, place DESC);
