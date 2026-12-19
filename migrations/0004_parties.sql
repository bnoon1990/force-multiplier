-- How much of Cloudflare's free daily allowance parties have used, by UTC day because that is when it resets. secs: seconds rooms were open. reqs: requests, as Cloudflare counts them
CREATE TABLE party_use (
  day  TEXT PRIMARY KEY,
  secs REAL NOT NULL DEFAULT 0,
  reqs REAL NOT NULL DEFAULT 0
);
-- The parties open now. who: a scrambled form of the address that started it, deleted with the party. pass: started with the password
CREATE TABLE parties (
  code TEXT PRIMARY KEY,
  who  TEXT NOT NULL,
  pass INTEGER NOT NULL DEFAULT 0,
  seen INTEGER NOT NULL
);
