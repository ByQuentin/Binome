alter table public.content_sheets add column if not exists subcategory text;

update public.content_sheets
set subcategory = case
  when category = 'SUAP' then case
    when title in ('Bilan initial','Victime inconsciente','Suspicion d’AVC','Crise convulsive','Malaise','Malaise hypoglycémique') then 'Conscience'
    when title in ('Obstruction des voies aériennes','Détresse respiratoire','Réaction allergique grave') then 'Ventilation'
    when title in ('Hémorragie','Arrêt cardiaque','Détresse circulatoire','Douleur thoracique') then 'Circulation'
    else subcategory end
  when category = 'INCENDIE' then 'Incendie'
  when category = 'SECOURS ROUTIER' then 'Secours routier'
  when category = 'FEUX ESPACES NATURELS' then 'Feux espaces naturels'
  when category = 'INONDATION' then 'Inondation'
  when category = 'ÉLECTRICITÉ' then 'Électricité'
  else subcategory end;

update public.content_sheets
set category = 'AUTRE'
where category in ('INCENDIE','SECOURS ROUTIER','FEUX ESPACES NATURELS','INONDATION','ÉLECTRICITÉ');

update public.content_sheets set subcategory = null where category = 'COMMANDEMENT';
