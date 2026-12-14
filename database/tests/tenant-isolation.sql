\set ON_ERROR_STOP on
BEGIN;
DO $$ BEGIN
 IF current_database() <> 'id_rls_ci' THEN RAISE EXCEPTION 'Disposable CI database required'; END IF;
 IF (SELECT count(*) FROM pg_class WHERE oid IN ('public.id_profiles'::regclass,'public.id_organizations'::regclass,'public.id_memberships'::regclass) AND relrowsecurity) <> 3 THEN
  RAISE EXCEPTION 'All three tables must enable RLS';
 END IF;
END $$;
INSERT INTO auth.users VALUES
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003');
INSERT INTO public.id_profiles(user_id,display_name) VALUES
 ('00000000-0000-4000-8000-000000000001','Synthetic Alice'),
 ('00000000-0000-4000-8000-000000000002','Synthetic Bob');
INSERT INTO public.id_organizations(id,name,kind) VALUES
 ('10000000-0000-4000-8000-000000000001','Tenant A','company'),
 ('10000000-0000-4000-8000-000000000002','Tenant B','association'),
 ('10000000-0000-4000-8000-000000000003','Tenant C','family');
INSERT INTO public.id_memberships(organization_id,user_id,role,status) VALUES
 ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','owner','active'),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000001','admin','suspended'),
 ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','member','removed'),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000002','billing','active'),
 ('10000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000002','member','active');

SET LOCAL ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM * FROM public.id_profiles; RAISE EXCEPTION 'Anonymous profile read allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM * FROM public.id_organizations; RAISE EXCEPTION 'Anonymous organization read allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM * FROM public.id_memberships; RAISE EXCEPTION 'Anonymous membership read allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
\echo PASS anonymous access denied

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.id_profiles) OR EXISTS(SELECT 1 FROM public.id_organizations) OR EXISTS(SELECT 1 FROM public.id_memberships) THEN RAISE EXCEPTION 'Missing subject sees records'; END IF;
END $$;
\echo PASS missing identity fails closed

SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
DO $$ DECLARE changed int; BEGIN
 IF current_user <> 'authenticated' OR (SELECT rolsuper OR rolbypassrls FROM pg_roles WHERE rolname=current_user) THEN RAISE EXCEPTION 'RLS test role bypasses policies'; END IF;
 IF (SELECT count(*) FROM public.id_profiles) <> 1 OR NOT EXISTS(SELECT 1 FROM public.id_profiles WHERE display_name='Synthetic Alice') THEN RAISE EXCEPTION 'Profile isolation failed'; END IF;
 IF (SELECT count(*) FROM public.id_memberships) <> 2 OR EXISTS(SELECT 1 FROM public.id_memberships WHERE user_id <> auth.uid()) THEN RAISE EXCEPTION 'Membership isolation failed'; END IF;
 IF (SELECT count(*) FROM public.id_organizations) <> 1 OR NOT EXISTS(SELECT 1 FROM public.id_organizations WHERE name='Tenant A') THEN RAISE EXCEPTION 'Active/suspended tenant isolation failed'; END IF;
 UPDATE public.id_profiles SET display_name='Alice updated' WHERE user_id=auth.uid();
 GET DIAGNOSTICS changed=ROW_COUNT;
 IF changed<>1 THEN RAISE EXCEPTION 'Own profile update denied'; END IF;
 UPDATE public.id_profiles SET display_name='Forbidden' WHERE user_id='00000000-0000-4000-8000-000000000002';
 GET DIAGNOSTICS changed=ROW_COUNT;
 IF changed<>0 THEN RAISE EXCEPTION 'Cross-user update allowed'; END IF;
 BEGIN UPDATE public.id_profiles SET user_id='00000000-0000-4000-8000-000000000003' WHERE user_id=auth.uid(); RAISE EXCEPTION 'Profile ownership reassignment allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN INSERT INTO public.id_profiles(user_id,display_name) VALUES('00000000-0000-4000-8000-000000000003','Forbidden'); RAISE EXCEPTION 'Cross-user profile insert allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN DELETE FROM public.id_profiles WHERE user_id=auth.uid(); RAISE EXCEPTION 'Profile delete allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN UPDATE public.id_profiles SET created_at=now() WHERE user_id=auth.uid(); RAISE EXCEPTION 'Restricted profile column writable'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
\echo PASS own profile and cross-user write protection
\echo PASS active membership and suspended organization isolation

DO $$ BEGIN
 BEGIN INSERT INTO public.id_memberships(organization_id,user_id,role) VALUES('10000000-0000-4000-8000-000000000003',auth.uid(),'owner'); RAISE EXCEPTION 'Self membership grant allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN UPDATE public.id_memberships SET role='owner',status='active' WHERE user_id=auth.uid(); RAISE EXCEPTION 'Membership escalation allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN DELETE FROM public.id_memberships WHERE user_id=auth.uid(); RAISE EXCEPTION 'Membership delete allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN INSERT INTO public.id_organizations(name,kind) VALUES('Forbidden','company'); RAISE EXCEPTION 'Organization creation allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN UPDATE public.id_organizations SET name='Forbidden' WHERE name='Tenant A'; RAISE EXCEPTION 'Organization update allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN DELETE FROM public.id_organizations WHERE name='Tenant A'; RAISE EXCEPTION 'Organization delete allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
\echo PASS direct membership escalation and organization writes denied

SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.id_organizations) <> 2 OR EXISTS(SELECT 1 FROM public.id_organizations WHERE name='Tenant A') THEN RAISE EXCEPTION 'Multiple active tenants or removed membership isolation failed'; END IF;
 IF (SELECT count(*) FROM public.id_memberships)<>3 OR EXISTS(SELECT 1 FROM public.id_memberships WHERE user_id<>auth.uid()) THEN RAISE EXCEPTION 'Second user membership isolation failed'; END IF;
 IF (SELECT display_name FROM public.id_profiles WHERE user_id=auth.uid()) IS DISTINCT FROM 'Synthetic Bob' THEN RAISE EXCEPTION 'Other profile mutated'; END IF;
END $$;
\echo PASS multi-organization access and removed membership isolation

SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.id_organizations) OR EXISTS(SELECT 1 FROM public.id_memberships) OR EXISTS(SELECT 1 FROM public.id_profiles) THEN RAISE EXCEPTION 'Unassigned user sees records'; END IF;
 INSERT INTO public.id_profiles(user_id,display_name) VALUES(auth.uid(),'Synthetic Charlie');
 IF (SELECT count(*) FROM public.id_profiles)<>1 THEN RAISE EXCEPTION 'Own profile insert failed'; END IF;
END $$;
\echo PASS unassigned user isolation and own-profile creation

RESET ROLE;
UPDATE public.id_memberships SET status='suspended' WHERE organization_id='10000000-0000-4000-8000-000000000003' AND user_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.id_organizations)<>1 OR NOT EXISTS(SELECT 1 FROM public.id_organizations WHERE name='Tenant B') THEN RAISE EXCEPTION 'Revoked membership still grants organization access'; END IF;
END $$;
\echo PASS membership suspension removes organization visibility
RESET ROLE;
ROLLBACK;
\echo PASS all eight RLS scenario groups
