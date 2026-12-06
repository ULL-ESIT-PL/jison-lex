# Copilot instructions for jison-lex

## Project overview

`@ull-esit-pl/jison-lex` is a JavaScript lexical-analyzer generator used by Jison. The public API is exported from `index.js`, and `cli.js` exposes the `jison-lex` command.

The implementation pipeline is:

1. A grammar may be supplied as a lex-format string or as a JSON/object grammar.
2. `lex-parser` parses lex-format input.
3. `processGrammar()` prepares options and start conditions; `buildActions()` expands macros, compiles rule regexes, and builds the action dispatcher.
4. The lexer runtime is assembled from `RegExpLexer.prototype` and the generated `performAction`, rules, and conditions.
5. Generated source is emitted as an IIFE, CommonJS, AMD, or ES6/ESM module. CommonJS generation exports both `lexer` and a bound `lex` function.

Lexer rules are stateful: matching updates input, line/location data, `yytext`, and the active start-condition stack. Rule actions can skip input, return tokens, manipulate `yy`, use `more()`/`less()`/`unput()`, or change conditions with `begin()`/`pushState()`/`popState()`. The default scanner behavior is first matching rule; `options.flex` enables exhaustive longest-match behavior, while `backtrack_lexer` changes rule testing and permits `reject()`.

## Build, test, and documentation commands

Install dependencies with:

```bash
npm install
```

Run the full test suite:

```bash
npm test
```

The tests use the legacy `test` package. To run one test case directly, select it from `tests/regexplexer.js`:

```bash
node -e "const tests = require('./tests/regexplexer'); require('test').run({'test basic matchers': tests['test basic matchers']})"
```

There is no lint script configured in `package.json`. Generate API documentation with `npm run docs`; serve the generated `docs/` directory with `npm run docs:serve`.

The CI workflow runs `npm install` and `npm test` on Node.js 18, 20, and 22 for pushes and pull requests targeting `master` or `main`.

## CLI and examples

Compile a lex grammar to CommonJS, IIFE, AMD, or ES6 output with:

```bash
npx jison-lex -t commonjs examples/example.l -o examples/example.js
npx jison-lex -t js examples/example.l -o examples/js-generated-module/example-browser.js
npx jison-lex -t amd examples/example.l -o examples/amd-generated-module/example-amd.js
npx jison-lex -t es6 examples/example.l -o examples/ecma-generated-module/example-es6.mjs
```

The CLI accepts lex-format input or JSON grammar input, reads stdin when no file is supplied, and uses the output filename to derive the generated module name unless `moduleName` is set in grammar options. Generated example files are build artifacts; follow the existing example-specific README files when regenerating them.

## Repository conventions

- Keep runtime and generation changes in `index.js`; keep command-line parsing and file/stdin handling in `cli.js`.
- Preserve both supported grammar forms: object/JSON grammars and lex-format strings parsed through `lex-parser`.
- When changing generated output, update or extend tests for every affected module format (`generateModule`, CommonJS, AMD, and ES6/ESM) because the format wrappers are separate code paths.
- Use the existing exported-function style in `tests/regexplexer.js`; the suite discovers properties whose names start with `test`.
- Generated lexer actions are JavaScript source assembled as strings. Changes to macro expansion, token replacement, action code, start conditions, or module wrappers must be checked against both runtime lexing and generated-source execution.
- Keep generated examples and documentation consistent with the source grammar and the module format they demonstrate. The `clean` script removes only `examples/example.js` and `examples/parser.js`.
- Publishing uses GitHub Packages configuration from `.npmrc` and the `NODE_AUTH_TOKEN` environment variable; do not commit `.env` or credentials.
