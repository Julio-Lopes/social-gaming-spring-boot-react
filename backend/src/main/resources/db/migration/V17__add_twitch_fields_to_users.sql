ALTER TABLE users
    ADD COLUMN twitch_id VARCHAR(50),
    ADD COLUMN twitch_login VARCHAR(50),
    ADD COLUMN twitch_access_token TEXT,
    ADD COLUMN twitch_refresh_token TEXT;

CREATE UNIQUE INDEX idx_users_twitch_id ON users (twitch_id) WHERE twitch_id IS NOT NULL;