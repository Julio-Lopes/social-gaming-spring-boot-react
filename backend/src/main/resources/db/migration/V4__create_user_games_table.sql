CREATE TABLE user_games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    game_id UUID NOT NULL REFERENCES games (id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('quero_jogar', 'jogando', 'zerado', 'abandonado')),
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    rating SMALLINT CHECK (rating BETWEEN 1 AND 10),
    review TEXT,
    completed_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, game_id)
);

CREATE INDEX idx_user_games_user_id ON user_games (user_id);
CREATE INDEX idx_user_games_game_id ON user_games (game_id);
CREATE INDEX idx_user_games_status ON user_games (status);
