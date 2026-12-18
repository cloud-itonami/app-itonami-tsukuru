# OSDK definitions (dual-maintenance mode)

Generated Palantir OSDK definitions for this repository's EDN data
(Kanji #655, Phase 2 / Wave 1, Yataverse item 880).

**The `.edn` files remain canonical.** Nothing here replaces them; every `.edn`
file in the repository is unchanged. The `.mts` files mirror them and are
checked against them by `osdk/parity.mts`. Until cutover, edit the `.edn` and
regenerate; never hand-edit the generated `.mts`. (The generated file headers
say ".mts is canonical"; that is the generator's cutover wording, not the
current mode.)

`osdk/` is hosted tooling. No build, test or runtime path reads it, the CI job
is not a required check, and it grants no runtime authority. It is separate
from the app's own `ontology/` (`pnpm osdk:compile`, `pnpm osdk:all`), which is
unchanged, and it is outside the `tsconfig.json` `include`.

| Path | What |
|---|---|
| `ontology.mts` | `@osdk/maker` ontology: `EdnArtifactIndex` + 11 inferred object types, 11 links, create/modify actions |
| `data/*.osdk.mts` | one typed data module per mirrored EDN data file (8), with `CANONICAL_EDN_FORMS` |
| `index.mts` | barrel with package metadata and module list |
| `parity.mts` | lossless EDN ↔ `.osdk.mts` parity gate, including the deferral rules and a public-repo content guard |
| `tools/edn-parser.mts` | EDN parser vendored unchanged from the generator |

## Commands

```sh
pnpm osdk:parity                    # no install needed (Node >= 22.18); exits 1 on any drift
pnpm install --frozen-lockfile      # only for osdk:edn-compile
pnpm osdk:edn-compile               # compiles osdk/ontology.mts to osdk/ontology.json (gitignored)
```

CI runs both in `.github/workflows/osdk-parity.yml`.

`osdk:parity` covers the git-tracked `.edn` files only. It skips toolchain
configs (`deps.edn`, `nbb.edn`, `bb.edn`, `cljk-origin.edn`, ...), sensitive
files (such as `secrets.edn`) and GFTD/MITHRIL paths, and fails on: canonical
EDN mismatch, source sha256 drift (the `.edn` changed without regenerating),
unmapped keys, tagged-literal count mismatch, malformed seed records, a data
`.edn` with no module that no deferral rule covers, a module for a deferred
file, an unparseable `.edn` that is not a listed invalid fixture, a listed
invalid fixture that now parses, an orphan module, or a module whose text
contains a host-local absolute path or a GFTD/MITHRIL reference.

## Deferred files

The deferral rules are the `DEFERRAL` constant in `parity.mts`, the same
contract as cloud-itonami/app-itonami-global-energy-datoms#18,
cloud-itonami/app-itonami-itonami-registry#142, cloud-itonami/itonami-agent#33
and cloud-itonami/app-itonami-dougaka#21: a file above 2 MiB (the generator's
inline ceiling) gets no module and no compact `.rows.jsonl`; the gate still
parses it and reports `DEFER`.

No tracked EDN data file here is above 2 MiB (the largest is
`status/sim-ledger.edn`, 31 KB), and no file needs a path rule: no tracked EDN
data file names a host-local absolute path, a private repository or
GFTD/MITHRIL. `DEFERRAL.pathGlobs` is empty, so nothing is deferred.

The three `status/*.edn` ledgers are multi-form files (several top-level
forms each); their modules keep every form in `CANONICAL_EDN_FORMS`. When a
ledger row lands, regenerate the module in the same change or the gate fails
with a sha256 drift.

## Invalid test fixtures

`INVALID_TEST_FIXTURES` in `parity.mts` is empty: every tracked EDN data file
parses.

## Provenance

Generated from `origin/main` at `da9cc68` with the EDN-to-OSDK generator
(Kanji #655), run unmodified with repo-relative source paths,
`maxFileBytes = 2 MiB` and the default inline output (no `--compact`):

| File | sha256 |
|---|---|
| `generator.mts` | `00e342a75345da024858c794280aba19e26fd8bfbfe10f4bab62debc566872fb` |
| `edn-parser.mts` (vendored as `tools/edn-parser.mts`) | `d85210019e88110cdb3724321a133de841497060f2e2db00bbbd1c0ee3203c39` |
| `parity.mts` (generator side) | `adea4eacd6f3645301dc08132d5b2eb078302321af2c53dbfc348b8ee8ec28a2` |
| `exclusions.mts` | `9c9b29340f19d196d2af26734a22fe683ef828234a2389f61711a8cd0728757c` |
| `scan.mts` | `0c4ec6fd74f9df436ca2b03db7aac99144076fbef414fdad22de6763ca4a1fb4` |

`pnpm osdk:edn-compile` uses the repository's existing `@osdk/maker` 0.95.0
(the generator compiles with 0.94.0); the output is byte-identical to the
generator's own maker compile (`ontology.json` sha256 `a5544998…3357a0`).
