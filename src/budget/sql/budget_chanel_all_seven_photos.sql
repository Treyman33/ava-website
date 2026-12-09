-- Extend existing private shared-photo read policy. No client writes.
alter policy budget_chanel_shared_read on storage.objects using (bucket_id='budget-chanel-shared' and name in ('keyboard.webp','rest.webp','peek.webp','blanket.webp','christmas.webp','closet.webp','cuddle.webp') and exists(select 1 from public.budget_beta_members m where m.user_id=(select auth.uid())));
