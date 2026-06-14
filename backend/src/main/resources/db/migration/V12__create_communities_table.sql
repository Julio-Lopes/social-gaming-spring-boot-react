CREATE TABLE communities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(60) NOT NULL,
    slug VARCHAR(60) NOT NULL UNIQUE,
    description TEXT,
    tag VARCHAR(40),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
