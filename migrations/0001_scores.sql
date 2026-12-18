-- One row per player: their best run. player is a hash of a random id kept in their browser.
CREATE TABLE scores (
  player TEXT PRIMARY KEY,
  name   TEXT NOT NULL,
  score  INTEGER NOT NULL,
  level  INTEGER NOT NULL,
  crown  INTEGER NOT NULL DEFAULT 0,
  at     INTEGER NOT NULL
);
CREATE INDEX scores_by_score ON scores (score DESC);

-- A run is opened when a game starts and used up when its score is posted, so the server knows how long it took.
CREATE TABLE runs (
  id      TEXT PRIMARY KEY,
  started INTEGER NOT NULL
);
CREATE INDEX runs_by_start ON runs (started);
