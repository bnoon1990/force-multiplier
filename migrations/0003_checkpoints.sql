-- Each run remembers the last stage it won, the score then, and when, so the server can follow a game as it goes
ALTER TABLE runs ADD COLUMN level INTEGER NOT NULL DEFAULT 0;
ALTER TABLE runs ADD COLUMN score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE runs ADD COLUMN at INTEGER;
