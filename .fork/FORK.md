# Fork parallela di Project FU (Dlico23)

Questa repository è una versione **parallela** di
[League-of-Fabulous-Developers/FoundryVTT-Fabula-Ultima](https://github.com/League-of-Fabulous-Developers/FoundryVTT-Fabula-Ultima).
Il progetto originale non accetta codice generato con AI (PR #1476 chiusa per questo motivo), quindi le nostre
modifiche vivono solo qui, nel ramo `allies`, e non vengono proposte a monte. Il codice di questo ramo è in parte
scritto con l'aiuto di un'AI: chi vuole il progetto "puro" deve usare l'originale.

## Cosa aggiunge rispetto all'originale
Alleati di supporto: compagni del gruppo con passive automatiche (selettori alleati/nemici, `targetStatus`,
eventi di inizio/fine fazione, ritiro gratuito dei dadi, traccia `direct` opt-in, aggiornamenti di tracce
serializzati, correzione del recupero in `resource-pipeline`). Dettagli nelle note dei commit.

## Usare gli alleati di supporto (solo da Foundry, nessuno script)
1. Dal compendio «Support Allies» (cartella Bestiary) importa gli alleati che vuoi: danno di luce, cure, pressione, ritiro gratuito.
   Nomi, numeri e regole si cambiano dalla scheda dell'attore, negli effetti.
2. Trascinali nella scheda del gruppo attivo, tra i compagni: agiscono da soli, senza entrare in combattimento.
3. Danni e cure automatici: Impostazioni di sistema > «Gestisci Opzioni di Automazione» > «Apply Damage». È spento di base; da spento
   compare in chat un pulsante per ogni bersaglio.
4. Il danno automatico di un attacco vale solo se il bersaglio era selezionato (tasto T) prima del tiro e il tiro lo colpisce.
   Senza bersaglio: il master seleziona il token e preme «Applica danno».
5. L'alleato della pressione richiede la regola opzionale «Pressure System».

## Rami
- `main`: specchio di upstream `main` (solo fast-forward, mai modifiche nostre).
- `allies`: ramo predefinito = upstream `main` + le nostre modifiche. Si aggiorna con merge, mai con rebase.

## Aggiornare da upstream
`.fork/sync.sh [riferimento]` (default `upstream/main`): fa fetch, merge nel ramo `allies`, lancia test e lint.
In caso di conflitti si risolvono a mano nel merge; non si riscrive la storia.

## Pubblicare una release
`.fork/release.sh <versione> [--publish]` (es. `5.0.2-allies.1`): costruisce `projectfu.zip` e `system.json`
(come il workflow di upstream, con gli URL di questa fork). Con `--publish` crea la release GitHub `v<versione>`.
Manifest da installare in Foundry: `https://github.com/Dlico23/FoundryVTT-Fabula-Ultima/releases/latest/download/system.json`

Convenzione di versione: `<versione upstream>-allies.<N>`; con una nuova versione di upstream N riparte da 1.
Le GitHub Actions non girano su questa fork, per questo la release si costruisce con lo script.
