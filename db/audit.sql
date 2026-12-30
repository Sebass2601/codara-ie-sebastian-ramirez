-- The audit of one reading, step by step. Each statement can run twice without doing harm.

-- name: load
-- Moves what arrived into the notes. An older version never replaces a newer one.
insert into note (source_id, external_id, updated_at, body, reading_id, page, recovered)
select distinct on (l.external_id) r.source_id, l.external_id, l.updated_at, l.body, r.id, l.page, false
from landing l
join reading r on r.id = l.reading_id
where r.id = $1
order by l.external_id, l.updated_at desc
on conflict (source_id, external_id) do update
set updated_at = excluded.updated_at, body = excluded.body, reading_id = excluded.reading_id, page = excluded.page
where note.updated_at < excluded.updated_at;

-- name: find_gap
-- The reconciliation: what the source published and never landed.
select m.external_id, m.page
from manifest m
where m.reading_id = $1
  and not exists (select from landing l where l.reading_id = m.reading_id and l.external_id = m.external_id)
order by m.page, m.external_id;

-- name: backfill
-- Brings back only the missing items, and only from the pages that answered.
insert into note (source_id, external_id, updated_at, body, reading_id, page, recovered)
select r.source_id, m.external_id, m.updated_at, m.body, r.id, m.page, true
from manifest m
join reading r on r.id = m.reading_id
where r.id = $1
  and m.page = any ($2::integer[])
  and not exists (select from landing l where l.reading_id = m.reading_id and l.external_id = m.external_id)
on conflict (source_id, external_id) do nothing;

-- name: close_audit
-- Counts again, writes the audit, and moves the bookmark only if the gate opens. It is one statement, so both happen or neither does.
with landed as (
  select external_id, count(*) as copies from landing where reading_id = $1 group by external_id
), counted as (
  select
    count(*)::integer as published,
    count(l.external_id)::integer as arrived,
    (count(*) filter (where l.external_id is null and n.external_id is not null))::integer as recovered,
    (count(*) filter (where l.copies > 1))::integer as repeated
  from manifest m
  join reading r on r.id = m.reading_id
  left join landed l on l.external_id = m.external_id
  left join note n on n.source_id = r.source_id and n.external_id = m.external_id
  where m.reading_id = $1
), written as (
  insert into audit (reading_id, published, arrived, recovered, repeated, gate)
  select
    r.id,
    case when r.reached_bookmark then c.published end,
    c.arrived,
    c.recovered,
    c.repeated,
    case when r.reached_bookmark and c.arrived + c.recovered = c.published and c.repeated = 0 then 'open' else 'closed' end
  from counted c
  join reading r on r.id = $1
  on conflict (reading_id) do update
  set published = excluded.published, arrived = excluded.arrived, recovered = excluded.recovered,
      repeated = excluded.repeated, gate = excluded.gate
  returning reading_id, gate
)
update checkpoint c
set watermark = greatest(c.watermark, r.window_up_to)
from written w
join reading r on r.id = w.reading_id
where w.gate = 'open' and c.source_id = r.source_id;

-- name: read_audit
select published, arrived, recovered, repeated, gate from audit where reading_id = $1;

-- name: read_checkpoint
select to_char(watermark at time zone 'Europe/Madrid', 'YYYY-MM-DD"T"HH24:MI') as watermark from checkpoint;

-- name: trace_note
-- The provenance of one note, for the person who asks where it came from.
select n.external_id, n.page, r.window_after, r.window_up_to,
       case when n.recovered then 'recovered by the guard' else 'brought by the reader' end as how
from note n
join reading r on r.id = n.reading_id
where n.external_id = $1;
