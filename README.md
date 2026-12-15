<!--
SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government

SPDX-License-Identifier: CC0-1.0
-->

# REST API-profil - Lint Processor (RAP-LP)

[![Tag](https://img.shields.io/github/v/tag/diggsweden/rest-api-profil-lint-processor?style=for-the-badge&sort=semver&filter=%21*-*&color=green)](https://github.com/diggsweden/rest-api-profil-lint-processor/tags)

[![License: EUPL 1.2](https://img.shields.io/badge/License-European%20Union%20Public%20Licence%201.2-library?style=for-the-badge&&color=lightblue)](LICENSE)
[![REUSE](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.reuse.software%2Fstatus%2Fgithub.com%2Fdiggsweden%2Frest-api-profil-lint-processor&query=status&style=for-the-badge&label=REUSE&color=lightblue)](https://api.reuse.software/info/github.com/diggsweden/rest-api-profil-lint-processor)

[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/diggsweden/rest-api-profil-lint-processor/badge?style=for-the-badge)](https://scorecard.dev/viewer/?uri=github.com/diggsweden/rest-api-profil-lint-processor)

[![License: EUPL 1.2](https://img.shields.io/badge/publiccode.yml-library?style=for-the-badge&&color=orange)](publiccode.yml)

## Beskrivning

RAP-LP är ett verktyg för att validera OpenAPI v3-specifikationer (3.0.0, 3.1.0 och 3.2.0) mot den svenska REST API-profilen med hjälp av [Spectral](https://github.com/stoplightio/spectral).<br>

Det är specifikt utvecklat för att validera OpenAPI-definitioner enligt den svenska REST API-profilens [specifikation](https://dev.dataportal.se/rest-api-profil).

RAP-LP kan användas lokalt i CLI-läge eller API-läge, eller via [webbgränssnittet](https://raplp.digg.se).

### Språkstöd

Svenska är standardspråk i RAP-LP. Engelska kan väljas med `--lang en` eller miljövariabeln `RAP_LP_LANG=en`. Om båda anges har `--lang` företräde.

Språkvalet gäller CLI-hjälp, användningsinformation och vissa generella felmeddelanden. För API-anrop används Accept-Language, med svenska som standardspråk.

Regel-ID, regelbeskrivningar, valideringsmeddelanden och innehåll från den nationella REST API-profilen förblir på svenska, även när engelska har valts.

Översättningar finns i `locales/<locale>/translation.json`. Språkfilerna inkluderas i npm-paketet och kan läsas oavsett vilken arbetskatalog RAP-LP körs från.

## Innehållsförteckning

<details>
<summary><strong>Installationsguide</strong></summary>

- [Installationsguide](#installationsguide)
  - [Installera via npm](#installera-via-npm)
    - [Installera globalt med NPM](#installera-globalt-med-npm)

    - [Installera lokalt som npm run script](#installera-lokalt-som-npm-run-script)

  - [Installera via NPX](#installera-via-npx)

  - [Installera via Podman](#installera-via-podman)

  - [Installera via Docker](#installera-via-docker)

  - [Alternativ - kör från containern med podman/docker](#alternativ---kör-från-containern-med-podmandocker)

  - [Bygg från källkod](#bygg-från-källkod)

</details>

<details>
<summary><strong>Introduktion</strong></summary>

- [Introduktion](#introduktion)
  - [Regelfiltrering](#regelfiltrering)

  - [Strikt läge (OAS3 Validering)](#strikt-läge-oas3-validering)

</details>

<details>
<summary><strong>CLI-läge</strong></summary>

- [CLI-läge](#cli-läge)
  - [Flaggor för CLI-läge](#flaggor-för-cli-läge)

  - [Externa referenser i CLI-läge](#externa-referenser-i-cli-läge)

  - [Loggning i CLI-läge](#loggning-i-cli-läge)

  - [Snabbstart - CLI-läge](#snabbstart---cli-läge)

</details>

<details>
<summary><strong>API-läge</strong></summary>

- [API-läge](#api-läge)
  - [Flaggor för API-läge](#flaggor-för-api-läge)

  - [Endpoints för API-läge](#endpoints-för-api-läge)

  - [Serverkonfiguration](#serverkonfiguration)

  - [Exempel på requests](#exempel-på-requests)

  - [Snabbstart - API-läge](#snabbstart---api-läge)

  - [Statistik](#statistik)

</details>

<details>
<summary><strong>Mer information</strong></summary>

- [Mer information](#mer-information)
  - [Versioner](#versioner)

  - [Riktlinjer och förklaringar](#riktlinjer-och-förklaringar)

  - [Begränsningar](#begränsningar)

  - [Exempel på regelutfall](#exempel-på-regelutfall)
    - [Förklaring av översikt för regelutfall](#förklaring-av-översikt-för-regelutfall)

    - [Förklaring av detaljering för regelutfall](#förklaring-av-detaljering-för-regelutfall)

  - [FAQ](#faq)
    - [Hur skapar jag ett GitHub Personal Access Token (PAT)?](#hur-skapar-jag-ett-github-personal-access-token-pat)

    - [Skrivåtkomst till mount från container](#skrivåtkomst-till-mount-från-container)

  - [Support](#support)

  - [Bidra](#bidra)

  - [Utveckling](#utveckling)

  - [Licens](#licens)

  - [Underhållsansvariga](#Underhållsansvariga)

  - [Krediter och referenser](#krediter-och-referenser)

</details>

---

## Kom igång

### Installationsguide

Följande instruktioner förutsätter att det finns en `openapi.yaml` att validera i den aktuella katalogen. <br>

Beroende på hur man önskar att nyttja verktyget måste det finnas installerade versioner av `Node.js`,`npm`, `Podman` eller `Docker`.

---

#### Installera via npm

> Notera: Att GitHub Packages (npm) kräver autentisering.<br>
> Konfigurera `.npmrc` mot rätt registry och scope, antingen globalt eller lokalt för enskilda projekt - `@diggsweden:registry=https://npm.pkg.github.com`<br>
> Om du saknar inloggning med GitHub Personal access token (PAT), se [FAQ](#hur-skapar-jag-ett-github-personal-access-token-pat).
>
> Notera: Att `<version>` byts ut mot önskad version av verktyget, oftast senaste release tag. För mer information se [versioner](#versioner).
>
> Dist-taggen `latest` pekar på den senaste stabila releasen, så `npm install @diggsweden/rest-api-profil-lint-processor` utan version ger den. Ange en uttrycklig version för att låsa en viss release.

---

##### Installera globalt med NPM

```bash
npm i -g @diggsweden/rest-api-profil-lint-processor@<version>
raplp -f openapi.yaml
```

> Notera: Att en omstart av terminal kan behövas för att `raplp` ska kunna användas som kommando.

---

##### Installera lokalt som `npm run` script

Installera och lägg som `devDependencies`:

```text
npm i --save-dev @diggsweden/rest-api-profil-lint-processor@<version>
```

Lägg till ett [`npm run` script](https://docs.npmjs.com/commands/npm-run) i din `package.json` med rätt sökväg till filen du vill validera:

```json
{
  "scripts": {
    "lint-processor": "raplp -f openapi.yaml"
  }
}
```

Nu kan du använda `npm run lint-processor`.

---

#### Installera via NPX

Kör utan installation och package.json:

```bash
npx @diggsweden/rest-api-profil-lint-processor@<version> -f openapi.yaml
```

> Notera: Att npx laddar ned paketet till en tillfällig cache-mapp om det inte redan finns en version i node_modules/.bin

---

#### Installera via Podman

Kör med podman:

```bash
podman run --rm -v $(pwd):/data ghcr.io/diggsweden/rest-api-profil-lint-processor:<version> -f /data/openapi.yaml
```

---

#### Installera via Docker

Kör med docker:

```bash
docker run --rm -v $(pwd):/data ghcr.io/diggsweden/rest-api-profil-lint-processor:<version> -f /data/openapi.yaml
```

> Notera: Sökvägar kan hanteras olika beroende på miljö:
>
> - Podman (Linux/macOS/WSL): -v $(pwd):/app/example
> - Docker (PowerShell): -v "${PWD}:/app/example"
> - Docker (CMD): -v %cd%:/app/example

---

#### Alternativ - kör från containern med podman/docker

1. Starta en podman/docker container:

   ```bash
   podman run --rm -it --entrypoint /bin/sh -v $(pwd):/app/data ghcr.io/diggsweden/rest-api-profil-lint-processor:<version>
   ```

2. Kör din validering ifrån containern:

   ```bash
   npm start -- -f /data/openapi.yaml
   ```

> Notera: Att det kan uppstå problem vid körningar med podman och docker i kombination med [flaggor](#flaggor-för-cli-läge) som sparar information till filer. Användarens skrivrättigheter kan göra att filer inte dyker upp som önskat. Filerna kan finnas i containern men dyker inte i den mountade katalogen som specificerats. Se [FAQ](#skrivåtkomst-till-mount-från-container) för mer information.

---

#### Bygg från källkod

1. Klona ned projektet, gärna från senaste release tag.
2. Installera alla beroenden:

```bash
npm install
npm start -- -f openapi.yaml
```

> Notera: Att alla kommandon lokalt körs med `npm start --`.

---

## Introduktion

Verktyget går att köra lokalt i två olika lägen

**CLI** och **API** läge. Om inget läge sätts manuellt, är CLI alltid default.

**Lägesövergripande kommandon**

| Kommando          | Beskrivning                                                                                | Typ     | Standard | Obligatorisk |
| ----------------- | ------------------------------------------------------------------------------------------ | ------- | -------- | ------------ |
| `--help`          | Visar tillgängliga kommandon, flaggor och användningsinformation för verktyget.            | Boolean | `false`  | Nej          |
| `--version`       | Visar aktuell version av RAP-LP.                                                           | Boolean | `false`  | Nej          |
| `-m`,<br>`--mode` | Anger vilket körläge verktyget ska använda, om inget anges startas CLI-läge per automatik. | String  | `CLI`    | Nej          |

### Regelfiltrering

Oavsett vilket läge du kör går det att filtrera vilka regelkategorier du vill validera emot.

I dagsläget är följande regelkategorier från REST API-profilen tillgängliga:

| Regelkod | Regelkategori                            |
| -------- | ---------------------------------------- |
| DokRules | Dokumentation                            |
| DotRules | Datum- och tidsformat                    |
| ResRules | Resurser                                 |
| UfnRules | URL Format och namngivning               |
| MogRules | Mognad                                   |
| SakRules | Säkerhet                                 |
| SpaRules | Spårbarhet och korrelation               |
| AmeRules | API Message                              |
| ArqRules | API Request                              |
| FelRules | Felhantering                             |
| VerRules | Versionshantering                        |
| FnsRules | Filtrering, paginering och sökparametrar |
| ForRules | Förutsättningar                          |

Se information om hur du väljer regelkategorier vid validering under rubriken för antingen [CLI](#cli-läge) eller [API](#exempel-på-requests) läge.

### Strikt läge (OAS3 Validering)

Strikt-läge aktiverar validering av OpenAPI-specifikationens struktur och semantik enligt OpenAPI 3 (OAS3). OpenAPI 3.0, 3.1 och 3.2 stöds.

När `--strict` används kontrolleras OpenAPI-specifikationen med ett urval av Spectrals OAS-regler innan validering mot REST API-profilens regler utförs:

- **Structural**: validering mot OpenAPI-schemat för specifikationens version (`oas3-schema`).
- **Semantic**: `path-params`, `operation-operationId-unique` och `operation-parameters`.

Om strikt validering ger träffar avbryts körningen innan REST API-profilens regler körs. I CLI-läge avslutas verktyget med exit code 2, och i API-läge svarar servern med 400.

Flaggan `--strict` fungerar både med CLI och API-läge.
I API-mode är strikt läge default, men kan stängas av.<br>
Aktivera strikt-läge med:

```bash
raplp -f openapi.yaml --strict
```

Exempel på resultat när --strict används i kombination med CLI-läge:

```bash
Strict validation reported issues:
- Structural at components : should NOT have additional properties (line 6)
- Semantic at components.tags : Property "tags" is not expected to be here. (line 7)
```

---

## CLI-läge

### Flaggor för CLI-läge

| Flagga                  | Beskrivning                                                                                                                                                                                                                                              | Typ     | Standard | Obligatorisk |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------- | ------------ |
| `-f`,<br>`--file`       | Sökväg till OpenAPI-specifikation (YAML/JSON).                                                                                                                                                                                                           | String  | –        | Ja           |
| `-c`,<br>`--categories` | Regelkategorier separerade med kommatecken. Tillgängliga: `DokRules, DotRules, ResRules, UfnRules, MogRules, SakRules, SpaRules, AmeRules, ArqRules, FelRules, VerRules, FnsRules, ForRules`. En okänd kategori ger exitkod `2`.                         | String  | –        | Nej          |
| `--lang`                | Språk för utskrifter och generella felmeddelanden. Tillgängliga: `sv`, `en`. Regelrelaterade meddelanden förblir på svenska.                                                                                                                             | String  | `sv`     | Nej          |
| `--failOnError`         | Avsluta med exitkod `22` om något SKALL-krav inte uppfylls.                                                                                                                                                                                              | Boolean | `false`  | Nej          |
| `--failOnWarning`       | Avsluta med exitkod `22` om något SKALL- eller BÖR-krav inte uppfylls.                                                                                                                                                                                   | Boolean | `false`  | Nej          |
| `--minConformance`      | Avsluta med exitkod `22` om regeluppfyllnadsgraden understiger angivet heltal (1–100). Graden beräknas som andelen uppfyllda regler av de verkställda reglerna, avrundat nedåt; ej tillämpliga regler räknas inte.                                       | Number  | –        | Nej          |
| `--allowExternalRefs`   | Tillåt externa `$ref`-referenser till lokala filer och https-adresser. Se [Externa referenser i CLI-läge](#externa-referenser-i-cli-läge).                                                                                                               | Boolean | `false`  | Nej          |
| `--verbose`             | Visa alla regler (godkända, ej godkända och ej tillämpliga) samt detaljerat regelutfall. Utan flaggan visas ej godkända regler och en summering, samt kriterier och deras utfall om `--failOnError`, `--failOnWarning` eller `--minConformance` används. | Boolean | `false`  | Nej          |

### Exitkoder i CLI-läge

| Kod  | Beskrivning                                                                                                                                                                 |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `0`  | Valideringen genomfördes och eventuella aktiverade kriterier uppfylldes.                                                                                                    |
| `1`  | Oväntat internt fel, till exempel att en resultat- eller loggfil inte kunde skrivas.                                                                                        |
| `2`  | Ogiltiga eller saknade argument, till exempel okända flaggor, en flagga som saknar värde, en okänd regelkategori eller `--append` utan `--logError`. Ingen validering körs. |
| `21` | Fel i strict- eller sanity-validering, till exempel att specifikationen inte kan läsas eller parsas.                                                                        |
| `22` | Regelresultatet uppfyller inte aktiverade kriterier (`--failOnError`, `--failOnWarning`, `--minConformance`).                                                               |

Utan kriterieflaggor avslutas en genomförd validering med `0`, även om regler inte uppfylls. Använd en kriterieflagga för att låta exempelvis en CI-pipeline fallera när kraven inte uppfylls:

```bash
raplp -f openapi.yaml --failOnError
```

### Externa referenser i CLI-läge

Som standard tillåter RAP-LP endast interna `$ref`-referenser (som börjar med `#/`). Externa referenser, till exempel `$ref: './schemas/pet.yaml'`, är avaktiverade av säkerhetsskäl. En specifikation som innehåller sådana referenser avvisas.

Externa referenser stöds **endast i CLI-läge** och aktiveras med flaggan `--allowExternalRefs`:

```bash
raplp -f openapi.yaml --allowExternalRefs
raplp -f openapi.yaml --allowExternalRefs --strict
```

| Referenstyp                                    | CLI (standard) | CLI med `--allowExternalRefs` | API-läge  |
| ---------------------------------------------- | -------------- | ----------------------------- | --------- |
| Intern `$ref` (`#/components/...`)             | Tillåts        | Tillåts                       | Tillåts   |
| Relativ filreferens (`./schemas/pet.yaml`)     | Blockeras      | Tillåts                       | Blockeras |
| Absolut filreferens (`/data/schemas/pet.yaml`) | Blockeras      | Tillåts                       | Blockeras |
| HTTPS-referens (`https://example.se/pet.yaml`) | Blockeras      | Tillåts                       | Blockeras |
| HTTP-referens (`http://example.se/pet.yaml`)   | Blockeras      | Blockeras                     | Blockeras |

- Relativa referenser löses utifrån katalogen där den refererande filen ligger, oavsett vilken katalog RAP-LP körs från.
- Samma regler gäller för referenser i de refererade filerna, i flera led.
- I strikt läge valideras även strukturen i de refererade filerna.
- I API-läge avvisas externa referenser alltid. En uppladdad specifikation saknar egen katalog, och referenserna skulle annars läsas från serverns filsystem.

<details>
<summary><strong>Säkerhetsaspekter</strong></summary>
<br>
<!-- #### Säkerhetsaspekter -->

När `--allowExternalRefs` används läser RAP-LP de filer och hämtar de https-adresser som specifikationen pekar på. Validera därför bara specifikationer från okända källor med flaggan om du har granskat referenserna först. Tänk särskilt på följande:

- En filreferens kan peka på vilken fil som helst som användaren som kör RAP-LP har läsrättighet till, även utanför projektets katalog. Innehållet kan synas i valideringsresultatet.
- En https-referens gör att RAP-LP anropar den angivna adressen, även interna adresser som datorn eller CI-miljön når.
- I CI-miljöer som validerar specifikationer från externa bidrag, till exempel pull requests från forkar, bör flaggan inte användas.

</details>
<br>

<details>
<summary><strong>Proxykonfiguration</strong></summary>
<br>
<!-- #### Proxykonfiguration -->

Om du befinner dig bakom en http-proxy kan https-referenser misslyckas med ett `FetchError`. Node.js använder inte miljövariablerna `HTTP_PROXY`/`HTTPS_PROXY` som standard. Aktivera det med `NODE_USE_ENV_PROXY=1`:

```bash
HTTPS_PROXY=http://proxy.example.se:8080 NODE_USE_ENV_PROXY=1 raplp -f openapi.yaml --allowExternalRefs
```

</details>
<br>

### Loggning i CLI-läge

RAP-LP erbjuder stöd för att logga fel, exportera diagnostiseringsinformation samt generera rapporter baserade på resultatet från en validering. Läs mer om de olika alternativen för CLI-läge nedan.

<details>
<summary><strong>Flaggor för loggning</strong></summary>

| Flagga                | Beskrivning                                                                                         | Typ     | Standard | Obligatorisk |
| --------------------- | --------------------------------------------------------------------------------------------------- | ------- | -------- | ------------ |
| `-l, --logError`      | Sökväg till fil för felloggning från RAP-LP. Regelutfallet visas även i terminalen med `--verbose`. | string  | –        | Nej          |
| `-a, --append`        | Append - utökar loggen i befintlig felloggningsfil. Kräver `--logError`.                              | boolean | `false`  | Nej          |
| `-d, --logDiagnostic` | Sökväg till fil för diagnostiseringsinformation från RAP-LP i JSON-format.                          | string  | –        | Nej          |
| `--dex`               | Sökväg till avstämningsfil i Excel-format.                                                          | string  | –        | Nej          |
| `--sarif`             | Sökväg till fil för regelutfall från RAP-LP i SARIF-format (`.sarif` eller `.json`).                | string  | –        | Nej          |
| `--junit`             | Sökväg till fil för regelutfall från RAP-LP i Junit xml-format.                                     | string  | –        | Nej          |

</details>
<br>
<details>
<summary><strong>Validering som skriver felmeddelanden till en valfri loggfil</strong></summary>
För att skriva felmeddelanden till en valfri loggfil, lägg till `-l <FILE>`

```bash
raplp -f openapi.yaml -l raplp.log
```

> Notera: Att varje körning skriver över den tidigare loggfilen.

För att lägga till loggning i samma fil, lägg till `-a`

```bash
raplp -f openapi.yaml -l raplp.log -a
```

</details>
<br>
<details>
<summary><strong>Validering som sparar loggdiagnostik i en fil</strong></summary>
För att spara loggdiagnostik i en fil, lägg till `-d <FILE>`

```bash
raplp -f openapi.yaml -d logDiagnostic.log
```

</details>
<br>
<details>
<summary><strong>Validering som sparar information om regelutfall i en Excel-fil</strong></summary>

För att spara information om regelutfall från diagnostiseringen till en avstämningsfil i Excel, lägg till `--dex`.<br>
Om en specifik sökväg till avstämningsfilen ska anges, kan denna läggas till.<br>
Om ingen sökväg anges, genererar verktyget automatiskt en ny avstämningsfil i den katalog där det körs.<br>
Om en sökväg anges till en avstämningsfil som redan finns, uppdateras endast status för de regler som RAP-LP har verkställt. Kommentarer och övriga ändringar i filen bevaras.<br>
Regler med status `Pågående` behåller sin status tills valideringen av regeln ger `OK`, då ersätts statusen och verktyget informerar om vilka regler som berörts.

[Avstämningsfilen](document/Avstaemning_REST_API_profil_v_2_0_0_0.xlsx) i Excel har ett fast format, om en egen version av filen ska användas måste den utpekade resursen hämtas med en kompatibel version av REST API-profilen.

**Exempel utan sökväg till avstämningsfil i Excel**

```bash
raplp -f openapi.yaml --dex
```

**Exempel med sökväg till avstämningsfil i Excel**

```bash
raplp -f openapi.yaml --dex <PATH>
```

</details>

<br>
<details>
<summary><strong>Validering som genererar JUnit xml rapport med gräns för följsamhet</strong></summary>
För att spara information om regelutfall från diagnostiseringen till en JUnit xml-fil, lägg till `--junit`.

<br>

```bash
raplp -f openapi.yaml --junit reports/raplp.xml
```

</details>

<br>
<details>
<summary><strong>Validering som sparar regelutfall i SARIF-format</strong></summary>

För att spara regelutfallet i SARIF-format (2.1.0) vilket är ett standardformat som kan läsas av andra verktyg, lägg till `--sarif <FILE>`.<br>
Filen måste ha filändelsen `.sarif` eller `.json`. Filen sparas på angiven sökväg, relativt till katalogen där RAP-LP körs. En befintlig fil skrivs över. Kataloger i sökvägen skapas inte, utan måste finnas.

```bash
raplp -f openapi.yaml --sarif raplp.sarif
```

- Varje regelbrott blir ett resultat med regelns id, allvarlighetsgrad, krav, sökväg och position i specifikationen, samt en länk till designregeln.
- Med `--strict` skrivs fel från OAS3-valideringen som resultat under regeln `OAS3-STRICT`, eftersom profilreglerna då inte hunnit köras.
- Om specifikationen inte kan läsas eller parsas skrivs ingen fil.
- Filen skrivs även när ett kriterium (`--failOnError`, `--failOnWarning`, `--minConformance`) inte uppfylls och körningen avslutas med exitkod `22`.
- `--sarif` kan inte kombineras med `--allowExternalRefs`, eftersom fynd i externa filer då inte kan kopplas till rätt fil.

</details>

---

### Snabbstart - CLI-läge

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#fbf2f0",
    "primaryTextColor": "#000",
    "primaryBorderColor": "#cd7a6e",
    "lineColor": "#666",
    "secondaryColor": "#ffffff",
    "tertiaryColor": "#ffffff"
  }
}}%%
flowchart TD

    A["OpenAPI-specifikation"]

    A --> B["Ange fil med -f"]

    B --> C{Välj regelkategorier?}

    C -->|Nej| D["Alla regler används"]
    C -->|Ja| E["Ange -c <br> DokRules, UfnRules..."]

    D --> F{Använd strikt läge?}
    E --> F

    F -->|Nej| G["Validera"]
    F -->|Ja| H["Validera med --strict"]

    G --> I["Resultat visas i terminalen"]
    H --> I

    I --> J{Spara resultat?}

    J -->|Nej| K["Klart"]

    J -->|Fellogg| L["-l <fil>"]
    J -->|Diagnostik JSON| M["-d <fil>"]
    J -->|Excelrapport| N["--dex"]
    J -->|SARIF| O["--sarif <fil>"]
    J -->|JUNIT| P["--junit <fil>"]

    L --> K
    M --> K
    N --> K
    O --> K
    P --> K
```

---

## API-läge

Verktyget kan även köras som en lokal HTTP-server, via API (Application Programming Interface). I detta läge kan funktionaliteten anropas via HTTP i stället för CLI-flaggor.

### Flaggor för API-läge

| Flagga                      | Beskrivning                                                                   | Typ     | Standard                    | Obligatorisk |
| --------------------------- | ----------------------------------------------------------------------------- | ------- | --------------------------- | ------------ |
| `--enableUrlValidation`     | Aktiverar URL-validering i API-läge.                                          | boolean | `false`                     | Nej          |
| `--urlValidationConfigFile` | Konfigurationsfil för URL-validering (fallback: `./urlValidationConfig.cjs`). | string  | `./urlValidationConfig.cjs` | Nej          |

### Parameter för API-läge

| Parameter         | Beskrivning                                                                                                                             | Typ    | Standard | Obligatorisk |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- | ------------ |
| `Accept-Language` | HTTP-header som anger önskat språk för generella API-meddelanden. Tillgängliga: sv, en. Regelrelaterade meddelanden förblir på svenska. | String | `sv`     | Nej          |

### Endpoints för API-läge

| Endpoint                             | Beskrivning                                                                                        |
| ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `/api/v1/docs`                       | Används för att hämta aktuell API-dokumentation med Swagger UI.                                    |
| `/api/v1/api-info`                   | Används för att hämta information om API:et.                                                       |
| `/api/v1/validation/rules`           | Används för att hämta lista med tillgängliga regelkategorier som stöds av verktyget.               |
| `/api/v1/validation/validatespec`    | Används för att validera en OpenAPI-specifikation mot REST API-profilens regler.                   |
| `/api/v1/validation/url`             | Används för att validera en OpenAPI-specifikation från en angiven URL.                             |
| `/api/v1/validation/generate-report` | Används för att generera en rapport baserad på ett valideringsresultat.                            |
| `/api/v1/statistics/*`               | Används för att hämta statistik över regelutfall, anrop och klienter (se [Statistik](#statistik)). |

---

### Serverkonfiguration

Vid körning i API-läge från en lokal server kan RAP-LP konfigureras med hjälp av miljövariabler.

| Miljövariabel                         | Beskrivning                                                                                                                                                                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RAP_LP_JSON_BODY_LIMIT                | Maximalt tillåten storlek på JSON-requests. Defaultvärdet är `3mb`                                                                                                                                                     |
| RAP_LP_MAX_CONCURRENT_REPORTS         | Maximalt antal samtidiga rapportgenereringar som får bearbetas samtidigt. Defaultvärdet är `4`                                                                                                                         |
| RAP_LP_MAX_CONCURRENT_VALIDATIONS     | Maximalt antal samtidiga valideringar som får bearbetas samtidigt. Defaultvärdet är `4`                                                                                                                                |
| RAP_LP_PERF_LOGGING                   | Anger om prestandaloggning ska användas, kan sättas till `true` eller `false`. Funktionen är inaktiverad som standard.                                                                                                 |
| RAP_LP_LOG_TARGET                     | Anger var serverloggar ska skrivas, exempelvis `stdout` eller `stderr`. Defaultvärdet är `stderr`                                                                                                                      |
| RAP_LP_ALLOW_LOCALHOST_URL_VALIDATION | Anger om validering av specifikationer som lagras lokalt på localhost är tillåten. Inställningen används främst vid lokal utveckling och kan sättas till `true` eller `false`. Funktionen är inaktiverad som standard. |
| RAP_LP_PORT                           | Portkonfiguration för vilken port servern ska starta på och lyssna på inkommande requests. Defaultvärdet är `3000`.                                                                                                    |
| RAP_LP_PUBLIC_BASE_URL                | Publik bas-URL för servern, exempelvis `https://raplp.example.com`. Används för länken `apiDocumentation` i `/api/v1/api-info`. Om den inte är satt kommer länken peka mot `https://raplp.digg.se/api/v1/api-info`.    |
| RAP_LP_LANG                           | Standardspråk för generella meddelanden och felmeddelanden. Tillgängliga språk: `sv`, `en`. Standardvärdet är `sv`.                                                                                                    |
| RAP_LP_STATISTICS_ENABLED             | Anger om statistik ska vara aktiverat. Kan sättas till `true` eller `false`. Defaultvärdet `false` används om värdet saknas.                                                                                           |
| RAP_LP_STATISTICS_DATA_DIR            | Mapp där SQLite-databasen placeras. Defaultvärdet `/app/data` används om värdet saknas.                                                                                                                                |

---

### Exempel på requests

Nedan följer exempel på hur API:ets endpoints kan anropas, inklusive nödvändiga headers, request bodies och exempel med curl.

<details>
<summary><strong>Validera lokal OpenAPI-specifikation (/api/v1/validation/validatespec)</strong></summary>

**Request headers**

```http
Content-Type: application/json
Accept: application/json
```

**Request body**

```json
{
  "spec": "<base64encoded file>",
  "categories": ["DokRules", "UfnRules"],
  "strict": true
}
```

**Exempel med curl**

```bash
curl -X POST http://localhost:3000/api/v1/validation/validatespec \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"spec\": \"$(base64 -w 0 openapi.yaml)\",
    \"categories\": [\"DokRules\", \"UfnRules\"],
    \"strict\": true
  }"
```

</details>
<br>
<details>
<summary><strong>Validera OpenAPI-specifikation via URL (/api/v1/validation/url)</strong></summary>

> Kräver att API-läget startats med `--enableUrlValidation`.

**Request headers**

```http
Content-Type: application/json
Accept: application/json
```

**Request body**

```json
{
  "url": "<URL_TO_YAML_FILE>",
  "categories": ["DokRules", "UfnRules"],
  "strict": true
}
```

**Exempel med curl**

```bash
curl -X POST http://localhost:3000/api/v1/validation/url \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "url": "<URL_TO_YAML_FILE>",
    "categories": ["DokRules", "UfnRules"],
    "strict": true
  }'
```

</details>
<br>
<details>
<summary><strong>Generera Excel-rapport (/api/v1/validation/generate-report)</strong></summary>

**Request headers**

```http
Content-Type: application/json
Accept: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
```

**Request body**

```json
{
   "report":[
      {
         "note":"Godkända regler - RAP-LP",
         "rules":[
            ...
         ]
      },
      {
         "note":"Ej godkända regler - RAP-LP",
         "rules":[
           ...
         ]
      },
      {
         "note":"Ej tillämpade regler - RAP-LP",
         "rules":[
           ...
         ]
      }
   ]
}
```

**Exempel med curl**

```bash
curl -X POST http://localhost:3000/api/v1/validation/generate-report \
  -H "Content-Type: application/json" \
  -H "Accept: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" \
  -o avstamningsfil.xlsx \
  --data-binary @report-payload.json
```

</details>
<br>
<details>
<summary><strong>Hämta tillgängliga regelkategorier (/api/v1/validation/rules)</strong></summary>

**Exempel med curl**

```bash
curl -X GET http://localhost:3000/api/v1/validation/rules \
  -H "Accept: application/json"
```

</details>
<br>
<details>
<summary><strong>Hämta API-information (/api/v1/api-info)</strong></summary>

**Exempel med curl**

```bash
curl -X GET http://localhost:3000/api/v1/api-info \
  -H "Accept: application/json"
```

</details>

---

### Snabbstart - API-läge

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#fbf2f0",
    "primaryTextColor": "#000",
    "primaryBorderColor": "#cd7a6e",
    "lineColor": "#666",
    "secondaryColor": "#ffffff",
    "tertiaryColor": "#ffffff"
  }
}}%%
flowchart TD

    A[Starta RAP-LP i API-läge]

    A --> B{Validera via URL?}

    B -->|Nej| C["npm start -- -m api"]
    B -->|Ja| D["npm start -- -m api --enableUrlValidation"]

    C --> E["Server startad,<br> lyssnar på port"]
    D --> E

    E --> F{Vad vill du validera?}

    F -->|Lokal OpenAPI-specifikation| G["POST<br>/api/v1/validation/validatespec"]
    F -->|URL till OpenAPI-specifikation| H["POST<br>/api/v1/validation/url"]

    G --> I["Skicka OpenAPI-specifikation"]
    H --> I

    I --> J["Valfritt:<br> Skicka med categories"]

    J --> K["Valfritt:<br> Ange strict som <br>true eller false"]

    K --> L["Ta emot valideringsresultat"]

    L --> M{Vill du generera<br> Excel-rapport?}

    M -->|Nej| N[Klart]

    M -->|Ja| O["POST<br> /api/v1/validation/generate-report"]

    O --> P["Skicka tidigare<br> valideringsresultat"]

    P --> Q["Excel-fil med<br> regelutfall genereras"]

    Q --> N
```

### Statistik

RAP-LP har stöd för insamling av statistik om valideringsresultat och användning av verktyget. Statistiken kan användas som underlag för att:

- Följa upp tillämpningen av den nationella REST API-profilen.

- Identifiera återkommande regelavvikelser och förbättringsområden.

- Prioritera insatser inom API-utveckling, kvalitetssäkring och kompetensutveckling.

- Följa upp användning, prestanda och tillförlitlighet i den egna installationen av RAP-LP.

Funktionen är avstängd som standard och aktiveras med miljövariabeln `RAP_LP_STATISTICS_ENABLED=true` (se [Serverkonfiguration](#serverkonfiguration)). När funktionen är avstängd skapas ingen databas, ingen statistik sparas och statistik-endpoints svarar med `enabled: false`.

Statistiken lagras i den egna driftmiljön och skickas inte till Digg. Inga API-specifikationer, IP-adresser eller andra direkt identifierande uppgifter om användare eller organisationer sparas inom ramen för statistikinsamlingen.

#### Vad som sparas

**Regelutfall** sparas med en rad per regel för varje validering:

- Ett slumpat id för valideringen (så att rader från samma validering hör ihop)
- Regelns id, utfall (`ok` eller `violation`) och allvarlighetsgrad (`error`, `warning`, `none` för godkända regler)
- Antal förekomster av utfallet (antal brott, eller `1` för godkända regler)
- Tidpunkt samt version av RAP-LP

Regler som inte var tillämpliga sparas inte. Innehåll från den validerade specifikationen sparas aldrig.

**Anrop** sparas med en rad per HTTP-anrop:

- Tidpunkt, HTTP-metod och route
- Statuskod och svarstid i millisekunder
- Webbläsarfamilj och operativsystem, utlästa ur `User-Agent` (till exempel `chrome` och `windows`, API-klienter som curl blir `non_browser`)

Ingen IP-adress, hel `User-Agent`, cookie eller annan unik identifierare för en besökare sparas.

#### Lagring

Statistiken sparas som standard i en SQLite-databas (`statistics.db`) i mappen som anges av `RAP_LP_STATISTICS_DATA_DIR`. Mappen, databasen och tabellerna skapas vid uppstart om de ej redan finns.

Om databasen inte kan öppnas vid uppstart loggas en varning och applikationen fortsätter att fungera utan statistik tills den startas om.

#### Informationshantering

Den aktör som aktiverar statistikfunktionen ansvarar för informationshanteringen i den egna driftmiljön.

Vid aktivering bör aktören bedöma informationens skyddsvärde och tillhörande risker samt behovet av åtkomstbegränsningar, lagringstid och gallring. Bedömningen bör även beakta möjligheten att kombinera statistiken med andra informationskällor i driftmiljön.

Aktören ansvarar även för att vid behov informera sina användare om statistikinsamlingen och dess ändamål.

#### Hämta statistik

Statistiken kan hämtas genom att ansluta till databasen med valfri klient. Som ett enklare alternativ finns även tre endpoints. Alla svarar med `enabled`, perioden som gäller (`range`) och summeringar.

| Endpoint                          | Innehåll                                                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/statistics/rules`    | Antal valideringar, antal regelbrott och godkända regler samt antal per regel och utfall                         |
| `GET /api/v1/statistics/requests` | Antal anrop per route och metod, med genomsnittlig och högsta svarstid samt antal felsvar (status 400 och uppåt) |
| `GET /api/v1/statistics/clients`  | Antal anrop per webbläsarfamilj och operativsystem                                                               |

Query-parametrar (valfria):

| Parameter        | Beskrivning                                                         | Utan parametern        |
| ---------------- | ------------------------------------------------------------------- | ---------------------- |
| `from`           | Start på perioden, inklusive. Datum eller tidpunkt enligt ISO 8601. | Ingen nedre gräns      |
| `to`             | Slut på perioden, exklusive. Datum eller tidpunkt enligt ISO 8601.  | Ingen övre gräns       |
| `onlyViolations` | Endast för `/rules`. Vid `true` returneras bara regelbrott.         | Alla utfall returneras |

`from` och `to` kan användas var för sig eller tillsammans, och utan båda summeras all sparad statistik. Ett ogiltigt datum ignoreras, vilket innebär att gränsen inte tillämpas.

Exempel, regelbrott under oktober 2026:

```bash
curl "http://localhost:3000/api/v1/statistics/rules?from=2026-10-01&to=2026-11-01&onlyViolations=true"
```

Exempel på svar:

```json
{
  "enabled": true,
  "range": { "from": "2026-10-01T00:00:00.000Z", "to": "2026-11-01T00:00:00.000Z" },
  "validations": 31,
  "totalViolations": 3,
  "totalOk": 0,
  "byRule": [{ "ruleId": "DOK.03", "outcome": "violation", "severity": "error", "count": 3 }]
}
```

---

## Mer information

### Versioner

Main-branchen, feature-brancher, pre-release- och testversioner används med reservation för att de kan innehålla funktionalitet som inte är garanterad att den är testad på samma sätt som en stabil version.

**Stabila versioner**

[Release](https://github.com/diggsweden/rest-api-profil-lint-processor/releases) ska alltid vara stabil och testad, vilket gör den till den föredragna versionen för att nyttja verktyget.<br>
Dessa versioner är taggade med `vX.X.X` utan något suffix.

**Pre-release- och testversioner**

Pre-release-versioner är taggade med följande suffix:

- alpha → tidig testversion, ofta instabil
- beta → mer testad, men fortfarande pre-release
- rc → nära färdigställande, stabil release candidate

Rena testversioner (snapshots) byggs från en branch och får ingen Git-tagg och ingen release.<br>
NPM-paketet får versionen `X.X.X-snapshot-<branch>-<commit>` under dist-taggen `release-X.X.X-snapshot-<branch>-<commit>`, och containerimagen får en tagg på formen `X.X.X-<branch>-<branchhash>-<commit>-snapshot`.<br>
Dessa versioner är byggda för att testa funktionalitet som är under utveckling.

Alla versioner av verktyget hittar du här:

- [Container Image](https://github.com/diggsweden/rest-api-profil-lint-processor/pkgs/container/rest-api-profil-lint-processor)
- [NPM Package](https://github.com/diggsweden/rest-api-profil-lint-processor/pkgs/npm/rest-api-profil-lint-processor)

### Riktlinjer och förklaringar

Vill du veta mer om de specifika reglerna som verktyget tillämpar, se avsnittet [GUIDELINES](https://github.com/diggsweden/rest-api-profil-lint-processor/blob/main/GUIDELINES.md) för detaljer.

### Begränsningar

Det går endast att köra RAP-LP mot en enda OpenAPI-specifikation åt gången.

---

### Exempel på regelutfall

#### Förklaring av översikt för regelutfall

Om man väljer att köra verktyget i CLI-läge, så kommer diagnostiseringsinformationen på stdout.<br>
Som standard visas de ej godkända reglerna följt av en sammanställning. Med `--verbose` visas även de godkända och ej tillämpade reglerna.<br>
Sammanställningen visar antalet regler per utfall och regeluppfyllnadsgraden, det vill säga andelen uppfyllda regler av de verkställda reglerna. Om `--failOnError`, `--failOnWarning` eller `--minConformance` används visas även kriterierna och om de är uppfyllda.

- Verkställda och godkända regler:
  - OK = Krav bedömt och hanterat för att möta kravet
- Verkställda och ej godkända regler
  - EJ OK = Krav bedömt, men API:et möter inte kravet
- Ej tillämpade regler
  - N/A = Krav bedömt men inte applicerbart på API:et

**Exempel:**

![alt text](document/instructions/images/regelutfall.png)

I exemplet ovan framgår det att kraven för reglerna AME.05 och VER.05 är godkända och att det aktuella API:et uppfyller dessa.<br>
Däremot är kravet för regeln DOK.03 inte godkänt, vilket innebär att API:et inte möter detta krav.<br>
Dessutom framgår det att reglerna SAK.10 och DOK.01 inte är tillämpade för det aktuella API:et.

#### Förklaring av detaljering för regelutfall

Med `--verbose` följer en detaljerad beskrivning av informationen för regelutfallet tillsammans med diagnostiseringsinformationen. I denna beskrivning framgår följande:

- Allvarlighetsgrad: Anger allvaret av problemet som upptäckts av regeln. De möjliga värdena är error och warning, vilka tolkas enligt följande:
  - Error: Ett uppenbart fel som måste åtgärdas. I REST API-profilen motsvarar detta kravtypen SKALL och SKALL INTE.
  - Warning: Ett möjligt fel som kan behöva åtgärdas. Vissa avvikelser från specifika regler kan dock tolereras. I REST API-profilen motsvarar detta kravtypen BÖR och BÖR INTE.
- Område: Det aktuella området i REST API-profilen som regeln gäller för.
- Sökväg: Sökvägen till felet, det vill säga den JSONPath som pekar på det fält som diagnostiken avser och som orsakade felet.
- Omfattning: Det omfång som denna diagnostik gäller.
- Länk till specifik designregel av kravet som verktyget tillämpar.

**Exempel:**

![alt text](document/instructions/images/regelutfall-2.png)

I exemplet ovan framgår det att kravet för regeln med **id** DOK.06 inte är godkänt och att den aktuella API-specifikationen inte uppfyller detta.<br><br>
**Kravet** har bedömts ha **allvarlighetsgraden** Warning eftersom API-specifikationen bryter mot ett BÖR/BÖR INTE-krav i REST API-profilens **område** för regler som gäller dokumentation.<br><br>
Genom **sökvägen** kan vi se var i den aktuella OpenAPI-specifikationen problemet återfinns.<br><br>
**Omfattningen** visar på vilken rad i din API-specifikation felet börjar och slutar.<br><br>
Längst ned ser du även en hänvisning till specifik dokumentation om den **designregel** som verktyget tillämpat.

---

### FAQ

#### Hur skapar jag ett GitHub Personal Access Token (PAT)?

1. Gå till GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token → Generate new token (classic).
2. Sätt en beskrivning för ditt token under `Note` och ett utgångsdatum under `Expiration` (ha utgångsdatum!).
3. Select scopes → read:packages
4. Skapa token → kopiera värdet direkt (visas bara en gång).

```bash
npm login --registry=https://npm.pkg.github.com
# username: ditt GitHub-användarnamn
# password: GitHub PAT med read:packages
```

```bash
podman login ghcr.io
# username: ditt GitHub-användarnamn
# password: GitHub PAT med read:packages
```

#### Skrivåtkomst till mount från container

Vid körningar med podman och docker i kombination med flaggor som sparar information till filer kan det uppstå problem kring skrivrättigheter som gör att filer inte dyker upp som önskat. Filerna kan finnas i containern men dyker inte i den mountade katalogen som specificerats.

Se till att containern har rättigheter att skriva till den katalog som du mountar.

1. Kolla rättigheter

   ```bash
   ls -ld /path/to/mount
   ```

2. Prova köra som `root user`

   ```bash
   podman run -it -v $(pwd):/data --user root ghcr.io/diggsweden/rest-api-profil-lint-processor:<version> -f /data/openapi.yaml -l /data/raplp.log --dex /data/avstamning.xlsx
   ```

3. För att testa om det är ett åtkomstproblem kan du temporärt prova om det går efter du gett alla skrivrättigheter till den mountade katalogen:

   ```bash
   sudo chmod 777 /path/to/mount
   ```

4. Beroende på din miljö och vilka möjligheter du har, hantera åtkomstproblemet mer beständigt och återställ tidigare läs- och skrivrättigheter.

5. Du kan även prova:

   ```bash
   sudo podman run -it -v $(pwd):/data ghcr.io/diggsweden/rest-api-profil-lint-processor:<version> -f /data/openapi.yaml -l /data/raplp.log --dex /data/avstamning.xlsx
   ```

---

### Support

Om du har frågor, funderingar, buggrapporter etc. Vänligen kontakta [Digg - Agency for Digital Government](mailto:raplp-maintenance@digg.se).

### Bidra

Om du vill bidra till projektet, vänligen följ instruktionerna i avsnittet [Contributing](CONTRIBUTING.md).<br>
För utvecklare finns det mer information i avsnittet [Development](development/DEVELOPMENT.md).

### Utveckling

Vänligen kontakta [Digg - Agency for Digital Government](https://www.digg.se/)

### Licens

**Programkod**<br>
[European Union Public Licence v. 1.2](https://eupl.eu/1.2/en/)

**Dokumentation, övrigt**<br>
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

### Underhållsansvariga

[Digg - Agency for Digital Government](https://github.com/diggsweden)

### Krediter och referenser

Speciellt tack till [Arbetsförmedlingen – The Swedish Public Employment Service](https://arbetsformedlingen.se/)
