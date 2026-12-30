CREATE OR REPLACE FUNCTION public.ideathon_guard()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
BEGIN
 IF TG_TABLE_NAME='teams' THEN
  IF now() >= timestamptz '2026-12-12 13:00:00-03' THEN RAISE EXCEPTION 'Prazo encerrado: cadastro e alterações de times não são permitidos após 13h de 12/12/2026'; END IF;
  IF jsonb_typeof(NEW.members)<>'array' OR jsonb_array_length(NEW.members)<1 OR jsonb_array_length(NEW.members)>4 THEN RAISE EXCEPTION 'O time deve ter de 1 a 4 integrantes'; END IF;
  IF NOT NEW.consent THEN RAISE EXCEPTION 'É necessário aceitar o envio de dados'; END IF;
  IF length(trim(NEW.name))=0 OR length(NEW.name)>80 THEN RAISE EXCEPTION 'Nome do time inválido'; END IF;
 ELSE
  IF now() >= timestamptz '2026-12-12 15:25:00-03' THEN RAISE EXCEPTION 'Prazo encerrado: submissões e alterações não são permitidas após 15h25 de 12/12/2026'; END IF;
  IF NEW.lovable_link !~* '^https://[a-z0-9.-]*lovable\.(app|dev)(/.*)?$' THEN RAISE EXCEPTION 'Informe um link válido da Lovable'; END IF;
  IF length(NEW.summary)>1000 THEN RAISE EXCEPTION 'O resumo da solução deve ter no máximo 1.000 caracteres'; END IF;
 END IF;
 NEW.updated_at:=now();
 RETURN NEW;
END;
$function$;

CREATE POLICY "own sub update until 1525" ON public.submissions
FOR UPDATE TO authenticated
USING (auth.uid() = owner_id AND NOT public.is_jury_only() AND now() < timestamptz '2026-12-12 15:25:00-03')
WITH CHECK (auth.uid() = owner_id AND NOT public.is_jury_only() AND now() < timestamptz '2026-12-12 15:25:00-03');