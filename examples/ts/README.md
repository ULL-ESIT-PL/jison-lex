# TypeScript examples

These examples use the current checkout of `@ull-esit-pl/jison-lex` and
TypeScript 5.0 or later. They cover:

- [`api-commonjs.cts`](api-commonjs.cts): importing the package with `require` and narrowing an
  `unknown` token.
- [`api-esm.mts`](api-esm.mts): importing the package in ESM and supplying token and `yy`
  types.
- [`generated-commonjs.cts`](generated-commonjs.cts): consuming a generated CommonJS lexer and its
  `.d.cts` declaration.
- [`generated-esm.mts`](generated-esm.mts): consuming an ESM lexer and its `.d.mts` declaration,
  with an explicit token type.

## Run

From the root of the `jison-lex` checkout, install its dependencies, including
the development dependencies:

```sh
npm install
cd examples/ts
```

Generate both lexers from the shared [example grammar](../example.l), then
compile the TypeScript examples:

```sh
node ../../cli.js ../example.l -t commonjs -o lexer.cjs --types
node ../../cli.js ../example.l -t esm -o lexer.mjs --types
../../node_modules/.bin/tsc -p tsconfig.json
```

Run the resulting programs:

```sh
node api-commonjs.cjs
node api-esm.mjs
node generated-commonjs.cjs
node generated-esm.mjs
```

Each API example prints:

```text
NUMBER: 12
NUMBER: 3
```

Each generated-lexer example prints:

```text
NUMBER: 12
OPERATOR: +
NUMBER: 3
```

The generated JavaScript and declarations are ignored by Git (see [`.gitignore`](.gitignore)) and can be
regenerated with the commands above. The `.mts` and `.cts` source files
compile to `.mjs` and `.cjs`, respectively.

The generated declarations (`lexer.d.mts` and `lexer.d.cts`) are standalone; the two generated lexers (`lexer.mjs` and `lexer.cjs`) do not
need `jison-lex` at runtime. The package API examples do need it. Token types
are not inferred from JavaScript actions: the ESM examples explicitly specify
the token contract, and callers must ensure it matches their grammars.
`yytext` and `yylloc` are optional in the declarations because lexer state is
initialized by `setInput`.

For installation outside this checkout, `.js` output, stdin, and programmatic
declaration generation, see the [TypeScript documentation](../../README.md#typescript).
