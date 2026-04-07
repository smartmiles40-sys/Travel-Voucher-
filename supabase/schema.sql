-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabela clients
CREATE TABLE clients (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  destination     text NOT NULL,
  travel_start    date NOT NULL,
  travel_end      date NOT NULL,
  cover_image_url text,
  internal_notes  text,
  slug            text UNIQUE NOT NULL,
  active          boolean DEFAULT true,
  created_at      timestamptz DEFAULT now()
);

-- Tabela travel_files
CREATE TABLE travel_files (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id    uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  category     text NOT NULL CHECK (category IN ('aereo','hospedagem','transfer','seguro','outros')),
  display_name text NOT NULL,
  file_url     text NOT NULL,
  file_type    text NOT NULL,
  file_size    bigint,
  created_at   timestamptz DEFAULT now()
);

-- RLS: Enable on both tables
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_files ENABLE ROW LEVEL SECURITY;

-- RLS policies for clients
CREATE POLICY "Portal público lê cliente ativo"
ON clients FOR SELECT
USING (active = true);

CREATE POLICY "Interno faz tudo"
ON clients FOR ALL
USING (auth.role() = 'authenticated');

-- RLS policies for travel_files
CREATE POLICY "Portal público lê arquivos"
ON travel_files FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM clients
    WHERE clients.id = travel_files.client_id
    AND clients.active = true
  )
);

CREATE POLICY "Interno faz tudo"
ON travel_files FOR ALL
USING (auth.role() = 'authenticated');
