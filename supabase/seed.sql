-- Ejemplo de datos: un integrante con dos regalos.
-- Opcional: corre esto en el SQL Editor de Supabase DESPUES de schema.sql.

insert into public.members (slug, name, emoji)
values ('josue', 'Josue', '🎁')
on conflict (slug) do nothing;

insert into public.gifts (member_id, title, url, price, note, position)
select m.id, 'Ejemplo: Auriculares inalambricos', 'https://www.amazon.com/dp/B0CX23V2ZK', 289900,
       'Negros, con cancelacion de ruido.', 0
from public.members m
where m.slug = 'josue'
  and not exists (
    select 1 from public.gifts g where g.member_id = m.id and g.title like 'Ejemplo:%'
  );

insert into public.gifts (member_id, title, url, price, note, position)
select m.id, 'Ejemplo: Libro de cocina', 'https://www.amazon.com/dp/1541456730', 85000,
       'Edicion en espanol.', 1
from public.members m
where m.slug = 'josue'
  and not exists (
    select 1 from public.gifts g where g.member_id = m.id and g.title like 'Ejemplo:%'
  );
