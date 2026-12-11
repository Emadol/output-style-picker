# Output Style Picker

Mod per Claude Code: scegli lo **stile di risposta** da un **menù a tendina animato**.
Lo stile predefinito è **ASD-STE100 all'80%** (Simplified Technical English).

*English: a Claude Code mod with an animated dropdown to pick the output style. Default: ASD-STE100 at ~80%.*

## Installazione

```
/plugin marketplace add Emadol/output-style-picker
/plugin install output-style-picker@output-style-picker
```

Poi riavvia la sessione (o ricarica i plugin).

## Come funziona

1. **Stili definiti in `hooks/styles.ts`**: ognuno ha id, etichetta, colore e un testo di istruzioni.
2. **Iniezione nel system prompt**: l'hook `prompt.compose` aggiunge, come ultima sezione, le istruzioni dello stile attivo. Non modifica le tue impostazioni e non tocca i file di Claude Code.
3. **Due livelli di scelta**
   - **Sessione**: lo stile attivo ora (vive solo in questa sessione).
   - **Predefinito**: salvato nello store del plugin, vale per **ogni sessione futura**. Alla partenza lo stile di sessione è copiato dal predefinito.
4. **Off per una sola sessione**: `off` disattiva lo stile *solo* in quella sessione. Il predefinito non cambia: la sessione dopo torna ASD-STE100 80%.

## Uso

| Comando | Effetto |
|---|---|
| `/style` | Apre il banda sopra il prompt con il menù a tendina |
| `/style ste-80` | Imposta lo stile per questa sessione |
| `/style off` | Toglie lo stile solo per questa sessione |
| `/style default concise` | Cambia il predefinito per le sessioni future |

Nella banda: clicca la tendina, scegli uno stile (le voci compaiono una alla volta), poi usa **★ Set as default** per renderlo permanente. La ★ accanto a una voce indica il predefinito.

## Stili inclusi

| id | Descrizione |
|---|---|
| `ste-80` (predefinito) | ASD-STE100 al ~80%: regole applicate quasi sempre, con eccezioni se il testo diventa innaturale |
| `ste-100` | ASD-STE100 rigoroso |
| `concise` | Risposta più breve possibile |
| `explanatory` | Spiega il perché delle scelte |
| `step-by-step` | Procedure numerate, un'azione per passo |

### Cosa significa ASD-STE100 qui
Specifica di inglese tecnico semplificato: frasi corte (max ~20 parole per i passaggi), una idea per frase, forma attiva, parole semplici e coerenti, niente slang, avvisi prima del passaggio. Le regole ufficiali sono per l'inglese: questa mod le **adatta all'italiano**. Tutti gli stili fanno rispondere Claude **sempre in italiano**, e interfaccia e comandi sono in italiano. Codice, comandi e nomi di file non vengono mai modificati.

## Aggiungere uno stile

Aggiungi un oggetto all'array `STYLES` in `hooks/styles.ts`:

```ts
{ id: 'mio', label: 'Mio stile', color: 'magenta', hint: 'Breve descrizione', prompt: 'Istruzioni per Claude...' }
```

## Limiti

- Funziona con gli hook dei plugin di Claude Code (versione con supporto alle mod, 2.1.x).
- Se usi anche un output style nativo, le istruzioni della mod si **aggiungono** alle sue.

## Licenza

[MIT](LICENSE): uso libero, anche commerciale, con obbligo di mantenere l'avviso di copyright. Scelta perché è semplice, molto diffusa e non pone vincoli ai riutilizzi.
