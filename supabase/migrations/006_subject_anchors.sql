-- 006: What Christine loves, and two small corrections.
--
-- important_anchors is a short free-text line the admin maintains — the
-- things that reliably reach her ("Loves: …" on the dashboard). It is a
-- plain column, not JSON, because settings is a typed one-row table.
--
-- Also: her surname is "de Graeve", not "Degraeve", and demo channel 04
-- gets a real English title.

alter table settings add column if not exists important_anchors text;

update settings
set important_anchors = 'Coffee on the balcony, Jacques Brel, walks in the park'
where important_anchors is null;

update settings
set full_name = 'Christine de Graeve'
where lower(replace(full_name, ' ', '')) = 'christinedegraeve';

update channels
set title = 'Sunday with Family'
where number = 4 and title = 'TEST';

-- ── Self-verifying checklist ─────────────────────────────────────────────
-- Each row must say OK. A silent "no rows" means the migration did nothing.

select 'important_anchors column' as check,
       case when exists (
         select 1 from information_schema.columns
         where table_name = 'settings' and column_name = 'important_anchors'
       ) then 'OK' else 'MISSING' end as result
union all
select 'anchors seeded',
       case when exists (select 1 from settings where important_anchors is not null)
            then 'OK' else 'MISSING' end
union all
select 'name is de Graeve',
       case when exists (select 1 from settings where full_name = 'Christine de Graeve')
            then 'OK' else 'CHECK MANUALLY' end
union all
select 'channel 04 renamed',
       case when exists (select 1 from channels where number = 4 and title = 'Sunday with Family')
            then 'OK' else 'CHECK MANUALLY' end;
