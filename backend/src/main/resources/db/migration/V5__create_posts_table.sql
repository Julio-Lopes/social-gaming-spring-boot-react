CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    game_id UUID REFERENCES games (id) ON DELETE SET NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('manual', 'activity')),
    activity_type VARCHAR(30),
    content TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_posts_user_id ON posts (user_id);
CREATE INDEX idx_posts_game_id ON posts (game_id);
CREATE INDEX idx_posts_created_at ON posts (created_at DESC);
