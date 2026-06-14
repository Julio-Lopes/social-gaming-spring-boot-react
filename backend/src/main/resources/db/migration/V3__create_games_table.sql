CREATE TABLE games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rawg_id INTEGER NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    cover_url VARCHAR(500),
    genres VARCHAR(255),
    tags VARCHAR(500),
    developer VARCHAR(255),
    released_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_games_rawg_id ON games (rawg_id);
CREATE INDEX idx_games_title ON games (title);
