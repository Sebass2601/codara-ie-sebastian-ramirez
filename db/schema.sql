-- The tables that the guard would add to the PostgreSQL of one organisation.
-- Each organisation has its own database, so no table has a column for the client.

create table source (
  id text primary key,
  name text not null
);

-- The bookmark, or high watermark: everything up to here is saved, and it was checked.
create table checkpoint (
  source_id text primary key references source (id) on delete cascade,
  watermark timestamptz not null
);

-- One run of the job that reads a source.
create table reading (
  id bigint generated always as identity primary key,
  source_id text not null references source (id) on delete cascade,
  window_after timestamptz not null,
  window_up_to timestamptz not null,
  -- False when the guard could not walk the list back to the bookmark.
  reached_bookmark boolean not null default true,
  check (window_after <= window_up_to)
);
create index reading_source on reading (source_id);

-- What the job brought, exactly as it came. Rows are only added, so a repeated item leaves two rows.
create table landing (
  id bigint generated always as identity primary key,
  reading_id bigint not null references reading (id) on delete cascade,
  external_id text not null,
  page integer not null,
  updated_at timestamptz not null,
  body jsonb not null
);
create index landing_reading on landing (reading_id, external_id);

-- What the guard saw when it walked the source on its own.
create table manifest (
  reading_id bigint not null references reading (id) on delete cascade,
  external_id text not null,
  page integer not null,
  updated_at timestamptz not null,
  body jsonb not null,
  primary key (reading_id, external_id)
);

-- What PIOS uses. One row for each item, whatever number of times it arrived.
create table note (
  source_id text not null references source (id) on delete cascade,
  external_id text not null,
  updated_at timestamptz not null,
  body jsonb not null,
  -- The provenance: which reading brought it, from which page, and if the guard had to recover it.
  reading_id bigint not null references reading (id) on delete cascade,
  page integer not null,
  recovered boolean not null,
  primary key (source_id, external_id)
);
create index note_reading on note (reading_id);

-- One audit for each reading, also when nothing is wrong.
create table audit (
  reading_id bigint primary key references reading (id) on delete cascade,
  -- Null when nobody knows how many there are.
  published integer,
  arrived integer not null,
  recovered integer not null,
  repeated integer not null,
  gate text not null check (gate in ('open', 'closed')),
  -- The rule of the whole project: no open gate without proof.
  constraint gate_needs_proof check (
    gate = 'closed'
    or (
      published is not null
      and arrived + recovered = published
      and repeated = 0
    )
  )
);
