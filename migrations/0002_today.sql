-- Today's table: each player's best run of the day, by the date in London. Old days are cleared out now and then.
CREATE TABLE today (
  day    TEXT NOT NULL,
  player TEXT NOT NULL,
  name   TEXT NOT NULL,
  score  INTEGER NOT NULL,
  crown  INTEGER NOT NULL DEFAULT 0,
  at     INTEGER NOT NULL,
  PRIMARY KEY (day, player)
);
CREATE INDEX today_by_score ON today (day, score DESC);
