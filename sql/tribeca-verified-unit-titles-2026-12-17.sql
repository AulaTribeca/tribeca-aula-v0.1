-- Títulos contrastados con materiales de las propias unidades.
-- Conserva los ID, las asignaciones, los intentos y el progreso.
-- Las unidades cuyo título real no consta permanecen solo con su número.
with names(id, old_title, new_title) as (values
  ('dbb459e9-e9ce-4a64-bb4c-0f0d7076f85b'::uuid, 'Starter unit', 'Starter unit · My school week'),
  ('a0bfb201-61ec-46f0-ad93-4732fd076789'::uuid, 'Unit 1', 'Unit 1 · Sports day'),
  ('32989725-ec73-4ecd-8004-66abdae482b2'::uuid, 'Unit 2', 'Unit 2 · Safari Park'),
  ('29668761-542d-4438-b69c-8e1b5f1c69bd'::uuid, 'Unit 3', 'Unit 3 · Getting around town'),
  ('9ec902f4-8ad8-4d4c-9b1d-61905de4e680'::uuid, 'Unit 2', 'Unit 2 · In the countryside'),
  ('5efbdda3-eb4f-47dc-8178-f3cd868a540f'::uuid, 'Unit 3', 'Unit 3 · At the train station'),
  ('b838fec2-c338-489d-883f-e3c57b6c9393'::uuid, 'Unit 4', 'Unit 4 · At the coast'),
  ('8f758e9f-5629-4be5-ba88-c22c46611f47'::uuid, 'Unidad 1', 'Unidad 1 · Números naturales, potencias y raíces'),
  ('cc9c7f05-5148-446f-af27-80bce9420702'::uuid, 'Tema 1', 'Tema 1 · A Alta Idade Media')
)
update public.tribeca_class_units u
set title=names.new_title, updated_at=now()
from names
where u.id=names.id and u.title=names.old_title;
