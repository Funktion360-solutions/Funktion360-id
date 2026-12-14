# Gendannelse af ID-adgangskode

Tilføj https://id.funktion360.dk/reset-password?** til Redirect URLs i Funktion360-ID Supabase. Bevar eksisterende redirects.

Authentication → Emails → Reset password: sæt linket til {{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery. RedirectTo indeholder allerede ?flow=recovery. Skift kun recovery-skabelonen, ikke signup-skabelonen.

Eksempel:
<h2>Vælg en ny adgangskode</h2>
<p><a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery">Vælg en ny Funktion360 ID-adgangskode</a></p>
<p>Ignorér mailen, hvis du ikke har bedt om en ny adgangskode.</p>

Token verificeres først ved indsendelse af ny adgangskode, så et GET fra en mailscanner ikke forbruger linket. Recovery bruger en isoleret in-memory Supabase-klient pr. serverkald uden browsercookies eller service-role. ID-MFA kræver frisk TOTP fra den valgte primære eller registrerede backup-authenticator, AAL2 og samme verificerede bruger; andre faktorformer afvises. En mislykket MFA-verifikation kræver nyt recovery-link, fordi OTP allerede er brugt. Ved succes forsøges global signout for ID-kontoens refresh-tokens. Ved fejl efter ændret adgangskode vises særskilt besked; lokal recovery-session ryddes efter bedste evne. Allerede udstedte access tokens kan være gyldige til udløb, og produkternes selvstændige sessioner lukkes ikke automatisk. Stagingverifikation er påkrævet. SMTP og Supabase rate limits gælder. Den offentlige send-besked afslører ikke, om kontoen findes. Serverlog viser kun fejlkode.

Test med en testkonto: anmod mail, vælg ny kode, login med ny kode, afvis gammel kode, gentaget token afvises. MFA-test: korrekt kode accepteres, forkert kode afvises. Maillevering og faktisk Auth skal verificeres efter opsætningen.
