# jison-lex

A lexical analyzer generator used by [@ull-esit-pl/jison](https://github.com/ull-esit-pl/jison). It takes a lexical grammar definition (either in JSON or Bison's lexical grammar format) and outputs a JavaScript lexer.

This fork has been created as an effort to keep an updated version of [zaach/jison-lex](https://github.com/zaach/jison-lex), including the latest JS/TS standards and features.

## Installation

### From the GitHub Packages registry

To install the published package from the GitHub Packages registry, configure your `~/.npmrc` file with:

```ini
@ull-esit-pl:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN
```

Replace `YOUR_GITHUB_TOKEN` with your personal GitHub token that has `read:packages` permissions. Then you can install the package with npm:  

```console
npm install @ull-esit-pl/jison-lex
```

Versions **0.4.0** and later include the TypeScript declarations described below.

For more information see the section : https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry#authenticating-with-a-personal-access-token of the GitHub documentation.

### From the GitHub repository

Alternatively, install the current `master` branch from GitHub:

```sh
npm install https://github.com/ull-esit-pl/jison-lex.git
```

This installs the latest version from `master` and creates a dependency like:

```json
{
  "dependencies": {
    "@ull-esit-pl/jison-lex": "github:ull-esit-pl/jison-lex"
  }
}
```

## Usage

```
Usage: jison-lex [file] [options]

file     file containing a lexical grammar

Options:
   -o FILE, --outfile FILE       Filename and base module name of the generated parser
   -t TYPE, --module-type TYPE   Module type to generate:
                                 "commonjs" - CommonJS (Node.js require/exports)
                                 "js" - IIFE standalone (global variable)
                                 "amd" - AMD/RequireJS modules
                                 "es6" (or "esm") - ES6 Modules (import/export)
   --types                       Generate a TypeScript declaration (requires -o)
   --version                     print version and exit
```

## The `lexer.lex()` function 

Given the following [examples/example.l](examples/example.l) file:

```flex
comment [/][*](.|[\r\n])*?[*][/]
%%
\s+|{comment}         /* skip whitespace */
[0-9]+                return 'NUMBER';
[-+*/]                return 'OPERATOR';
<<EOF>>               return 'EOF';
.                     return 'INVALID';
```
Which we can compile with the following command:

```console
npx jison-lex -t commonjs examples/example.l  -o examples/commonjs-generated-module/lexer.js
```

And the following [main.cjs](examples/commonjs-generated-module/main.cjs) file:


```js
// Compile first `npx jison-lex -t commonjs examples/example.l  -o examples/commonjs-generated-module/lexer.js` and 
// then run `node examples/commonjs-generated-module/main.js 
const { lexer, lex } = require("./lexer.js");
const input = process.argv[2] || "2\n-/* a comment*/\n3";
lexer.setInput(input);
let token;
let tokens = [];

while ((token = lex()) !== 'EOF') {
    tokens.push({
        token,
        lexeme: lexer.yytext,
        loc: lexer.yylloc, // { first_line, last_line, first_column, last_column }
        line: lexer.yylineno + 1
    });
}
tokens.forEach((t, index) => {
    console.log(`  Token ${index + 1}: ${t.token.padEnd(10)} | Lexeme: "${t.lexeme}" | Location: ${t.loc.first_line}:${t.loc.first_column}`);
});
```
The output of running `node examples/commonjs-generated-module/main.cjs` should be the following:

```js
  Token 1: NUMBER     | Lexeme: "2" | Location: 1:0
  Token 2: OPERATOR   | Lexeme: "-" | Location: 2:0
  Token 3: NUMBER     | Lexeme: "3" | Location: 3:0
```

## The `lexer.next()` function

Given the following [examples/commonjs-generated-module/main-next.cjs](examples/commonjs-generated-module/main-next.cjs) file:

```js
// Compile first `npx jison-lex -t commonjs examples/example.l  -o examples/commonjs-generated-module/lexer.js` and 
// then run `node examples/commonjs-generated-module/main-next.cjs 
const { lexer } = require("./lexer.js");
const next = lexer.next.bind(lexer);
const input = process.argv[2] || "2\n-/* a comment*/\n3";
lexer.setInput(input);
let token;
let tokens = [];

while (!lexer.done) {
    token = next(); // next returns even for comments and white spaces but in such case returns false
    
    if (!token) {
        tokens.push({
            token: "WHITE",  
            lexeme: /* escape new lines and carriage returns for better console output */ lexer.yytext.replace(/\n/g, "\\\\n").replace(/\r/g, "\\r"),
            loc: lexer.yylloc,
            line: lexer.yylineno
        });
    }
    else { // New token available
        tokens.push({
            token,
            lexeme: lexer.yytext.replace(/\n/g, "\\\\n").replace(/\r/g, "\\r"), // Replace newlines and carriage returns for better console output
            loc: lexer.yylloc, // { first_line, last_line, first_column, last_column }
            line: lexer.yylineno + 1
        });
    }
}
tokens.forEach((t, index) => {
    console.log(`  Token ${index + 1}: ${t.token.padEnd(8)} | Lexeme: "${t.lexeme.padEnd(15)}" | Location: ${t.loc.first_line}:${t.loc.first_column}`);
});
```
When running `node examples/commonjs-generated-module/main-next.cjs`, the output should be:

```
  Token 1: NUMBER   | Lexeme: "2              " | Location: 1:0
  Token 2: WHITE    | Lexeme: "\\n            " | Location: 1:1
  Token 3: OPERATOR | Lexeme: "-              " | Location: 2:0
  Token 4: WHITE    | Lexeme: "/* a comment*/ " | Location: 2:1
  Token 5: WHITE    | Lexeme: "\\n            " | Location: 2:15
  Token 6: NUMBER   | Lexeme: "3              " | Location: 3:0
  Token 7: EOF      | Lexeme: "               " | Location: 3:1
```
## The way it works

The way it works is that the lexer maintains an internal state, including the current input, the position in the input, and the matched text so far. 

Here is an example using the node.js REPL. First we require the `@ull-esit-pl/jison-lex` package and create a lexer from a simple grammar:

```js
➜  test-jison-lex node
> JisonLex = require('@ull-esit-pl/jison-lex');
[Function: RegExpLexer] { generate: [Function: generate] }
> grammar = { rules: [ ["x", "return 'X';" ], ["y", "return 'Y';"], ["$", "return 'EOF'"] ] } 
> // or load from a file
> // var grammar = fs.readFileSync('mylexer.l', 'utf8');
{
  rules: [
    [ 'x', "return 'X';" ],
    [ 'y', "return 'Y';" ],
    [ '$', "return 'EOF'" ]
  ]
}
```

We can create a lexer object from the grammar using the constructor `new JisonLex(grammar)`:

```js
> lexer = new JisonLex(grammar);
{
  EOF: 1,
  parseError: [Function: parseError],
  setInput: [Function: setInput],
  input: [Function: input],
  unput: [Function: unput],
  more: [Function: more],
  reject: [Function: reject],
  less: [Function: less],
  pastInput: [Function: pastInput],
  upcomingInput: [Function: upcomingInput],
  showPosition: [Function: showPosition],
  test_match: [Function: test_match],
  next: [Function: next],
  lex: [Function: lex],
  begin: [Function: begin],
  popState: [Function: popState],
  _currentRules: [Function: _currentRules],
  topState: [Function: topState],
  pushState: [Function: pushState],
  stateStackSize: [Function: stateStackSize],
  options: {},
  performAction: [Function: anonymous],
  rules: [ /^(?:x)/, /^(?:y)/, /^(?:$)/ ],
  conditions: { INITIAL: { rules: [Array], inclusive: true } },
  yy: {},
  generate: [Function (anonymous)],
  generateModule: [Function (anonymous)],
  generateCommonJSModule: [Function (anonymous)],
  generateAMDModule: [Function (anonymous)],
  generateESModule: [Function (anonymous)]
}
```

We already seen how to use the `lexer.setInput`, `lexer.lex()` and `lexer.next()` methods:

```js
> lexer.setInput('xyxxy');
```
The way the lexer works is by modifying its internal state. For example, the previous call to `lexer.setInput('xyxxy')` modifies or introduces new properties in the `lexer` object such as `_input`, `done`, `yylineno`, `yytext`, `yylloc`, etc.:

```js
> lexer
{ 
  ... /* other properties as before */
  _input: 'xyxxy', // internal input string
  done: false,     // indicates if the lexer has reached the end of the input
  yylineno: 0,     // current line number (0-based)
  _backtrack: false,
  _more: false, // indicates if the lexer is in "more" mode
  yyleng: 0,
  yylineno: 0,
  match: '', // the last matched string
  matched: '', // the entire matched string so far
  yytext: '',  // the current matched text
  conditionStack: [ 'INITIAL' ],
  yylloc: { first_line: 1, first_column: 0, last_line: 1, last_column: 0 },
  offset: 0 // the current offset in the input string
}
```
When we call `lexer.lex()` it will return the next token and update the internal state of the lexer accordingly:
```js
> lexer.lex();
'X'
```
Now the internal state of the lexer has changed:

```js 
> lexer
{
   ... /* other properties as before */
  _input: 'yxxy',
  done: false,
  _backtrack: false,
  _more: false,
  yyleng: 1,
  yylineno: 0,
  match: 'x',
  matched: 'x',
  yytext: 'x',
  conditionStack: [ 'INITIAL' ],
  yylloc: { first_line: 1, last_line: 1, first_column: 0, last_column: 1 },
  offset: 0,
  matches: [ 'x', index: 0, input: 'xyxxy', groups: undefined ]
}
```
We can call `lexer.lex()` again to get the next token:
```js
> lexer.lex();
'Y'
```
And the internal state of the lexer has changed again:

```js
{
  ... /* other properties as before */
  _input: 'xxy', // remaining input after matching  'x' and 'y'
  done: false,
  _backtrack: false,
  _more: false,
  yyleng: 1,
  yylineno: 0,
  match: 'y',
  matched: 'xy', // the entire matched string so far
  yytext: 'y',
  conditionStack: [ 'INITIAL' ],
  yylloc: { first_line: 1, last_line: 1, first_column: 1, last_column: 2 }, // Now the last_column is 2 because we have matched two characters so far
  offset: 0,
  matches: [ 'y', index: 0, input: 'yxxy', groups: undefined ]
}
```
Let us consume the rest of the input:

```js

> while (lexer.lex() !== 'EOF') ;
undefined
> lexer
{
  /* ... other properties as before */
  done: true, // indicates that the lexer has reached the end of the input
  yytext: '',
  match: '',
  _input: '',
  _backtrack: false,
  _more: false,
  yyleng: 0,
  yylineno: 0,
  matched: 'xyxxy',
  conditionStack: [ 'INITIAL' ],
  yylloc: { first_line: 1, last_line: 1, first_column: 5, last_column: 5 },
  offset: 0,
  matches: [ '', index: 0, input: '', groups: undefined ]
}
```

## The `lexer.generate*Module()` methods

The `lexer.generate*Module()` methods can be used to generate a string containing the source code of a module in the corresponding format that exports the lexer and the `lex` function. 

The `JisonLex.generate(grammar)` method returns a string containing the source code of a lexer. Continuing with the previous REPL loop:

```js
> lexerSource = JisonLex.generate(grammar);
'/* generated by jison-lex 0.3.13 */\n' +
  'var lexer = (function(){\n' +
  'var lexer = ({\n' +
  '        if (this.conditionStack.length && this.conditionStack[this.co'... 1199 more characters
```
The `lexer.generateCommonJSModule()` method creates a string containing the source code of a CommonJS module that exports the `lexer` object and the `lex` function:

```js
> target = lexer.generateCommonJSModule() 
> target.length                           
11295
> target.substr(11100) // The last 195 characters of the generated module, which contains the export statements
'?:y)/,/^(?:$)/],\n' +
  'conditions: {"INITIAL":{"rules":[0,1,2],"inclusive":true}}\n' +
  '});\n' +
  'return lexer;\n' +
  '})();\n' +
  'exports.lexer = lexer;\n' +
  'exports.lex = function () { return lexer.lex.apply(lexer, arguments); };'
>
```

You can also generate ES6 modules using the `lexer.generateESModule()` method:

```js
> target = lexer.generateESModule()
> target.substr(-100)  // Shows the ES6 export statements
'})();\n' +
  '\n' +
  'export { lexer };\n' +
  'export const lex = lexer.lex.bind(lexer);'
```


### ES6 Modules Support

This version of jison-lex supports generating lexers as ES6 Modules, the official JavaScript module standard.

Generate ES6 Module Lexer

```bash
jison-lex -t es6 input.l -o output.mjs
# or use the esm alias:
jison-lex -t esm input.l -o output.mjs
```

Use in Node.js

```js
import { lexer, lex } from './lexer.mjs';

lexer.setInput('input text');
const token = lexer.lex();
```

Use in Browser

```html
<script type="module">
  import { lexer } from './lexer.mjs';
  window.lexer = lexer;
</script>
```

For a complete example with HTML, CSS, and application code, see [examples/ecma-generated-module/](examples/ecma-generated-module/).


### Module Types Comparison

| Feature | CommonJS | IIFE Standalone | AMD/RequireJS | ES6 Modules |
|---------|----------|-----------------|---------------|-------------|
| **Command** | `-t commonjs` | `-t js` | `-t amd` | `-t es6` / `-t esm` |
| **Environment** | Node.js | Browser | Browser + RequireJS | Browser + Node.js |
| **Export Syntax** | `exports.lexer` | Global variable | AMD `define()` | ES6 `export { }` |
| **Import Syntax** | `require()` | `<script>` tag | `require()` | `import` |
| **Tree-shaking** | ❌ No | ❌ No | ❌ No | ✅ Yes |
| **Standard** | Node.js custom | IIFE pattern | AMD spec | ES6/ESM official |
| **Use Case** | Server-side apps | Simple scripts | Legacy SPAs | Modern apps |

**Tree-shaking** is a technique of optimization that consists of removing dead code from your final JavaScript bundle.

### Module Type Examples

**CommonJS (Node.js):**
```js
const { lexer, lex } = require('./lexer.js');
lexer.setInput('input');
```

- See **[CommonJS Example](examples/commonjs-generated-module/)** - Node.js usage

**IIFE Standalone (Browser):**
```html
<script src="lexer.js"></script>
<script>
  lexer.setInput('input');  // lexer is global
</script>
```

- See **[IIFE Standalone Example](examples/js-generated-module/)** - Browser with global variable

**AMD/RequireJS (Browser):**
```js
require(['lexer'], function(lexer) {
  lexer.setInput('input');
});
```

- See **[AMD/RequireJS Example](examples/amd-generated-module/)** - Browser with RequireJS
  
**ES6 Modules (Browser + Node.js):**
```js
import { lexer } from './lexer.mjs';
lexer.setInput('input');
```

- See **[ES6 Modules Example](examples/ecma-generated-module/)** - Modern browser and Node.js

For detailed documentation and setup instructions for each module type, see [examples/README.md](examples/README.md).

## Manually writing a lexer for Jison

See folder [examples/manual-lexer](examples/manual-lexer) for an example of a hand written lexer compatible with a [@ull-esit-pl/jison parser](https://github.com/ull-esit-pl/jison).

## Introduction to some advanced lexer methods and attributes

See folder [examples/more/](examples/more/) for an example demonstrating the use of some of the lexer methods and attributes, such as the use of `this`, the methods `input()`, and `more()`, the attributes `matched` and `_input`.

## Longest match vs first match

See folder [/examples/firstmatch-vs-longestmatch](/examples/firstmatch-vs-longestmatch) for an example 
on how to use the *flex* matching mode.
The lexer `options.flex` property can be used to enable or disable flex matching mode: whether the lexer should use the first match or the longest match rule.

## Word Rules and Word Boundaries

A "Word Rule" is a rule whose pattern matches `/\w+/`.
The lexer generated by jison-lex appends a word boundary `\b` to the end of each "word rule" in the grammar. This is to ensure that the lexer does not match substrings of longer words. For example, if you have a rule for the word "cat", it will not match "caterpillar" because jison-lex appends the word boundary (`/cat\b/`). Therefore, when matching "word rules", the lexer will always match the longest possible word, even if the lexer `options.flex` property is set to `false`. See the example in folder [examples/word-rules/](examples/word-rules/) for a demonstration of this behavior.


## Active State Stack

See [examples/active-states/](examples/active-states/) folder for an example of how to use active states in a lexer.


## TypeScript

The package includes declarations for TypeScript 5.0 and later. Install it
as described above and add TypeScript to your project if needed:

```sh
npm install --save-dev typescript
```

### Using the package API

The runtime package is CommonJS. In an ES module (`example.mts` with
`module: "NodeNext"`), import its default export:

```ts
import RegExpLexer from "@ull-esit-pl/jison-lex";

const lexer = new RegExpLexer<"NUMBER", { count: number }>({
  rules: [["[0-9]+", "return 'NUMBER';"]]
});
lexer.setInput("42", { count: 0 });
const token = lexer.lex(); // "NUMBER" | number (including the default EOF)
```

In a CommonJS TypeScript module (`example.cts`), use `import = require`:

```ts
import RegExpLexer = require("@ull-esit-pl/jison-lex");

const lexer = new RegExpLexer({
  rules: [["[0-9]+", "return 'NUMBER';"]]
});
lexer.setInput("42");
const token: unknown = lexer.lex();
```

The function can also be called without `new`, and `RegExpLexer.Grammar`
describes grammar objects. For Node projects, use `module: "NodeNext"` and
`moduleResolution: "NodeNext"`; the package is also tested with bundler
resolution.

To run the TypeScript consumer checks separately, use `npm run test:types`.
For runnable package and generated-lexer examples, see
[`examples/ts`](examples/ts/README.md).

### Declarations for generated lexers

For these examples, create a file named `lexer.l`:

```flex
%%
[0-9]+    return 'NUMBER';
\s+       /* skip whitespace */
<<EOF>>   return 'EOF';
```

Pass `--types` to generate a standalone declaration alongside an ESM lexer:

```sh
npx jison-lex lexer.l -t esm -o lexer.mjs --types
# Produces lexer.mjs and lexer.d.mts
```

For example, use it from `use-esm.mts`:

```ts
import { lexer, lex } from "./lexer.mjs";

lexer.setInput("42");
const token = lex(); // unknown
if (token === "NUMBER") console.log(lexer.yytext);
```

Alternatively, generate CommonJS and its declaration:

```sh
npx jison-lex lexer.l -t commonjs -o lexer.cjs --types
# Produces lexer.cjs and lexer.d.cts
```

Use it from `use-commonjs.cts`:

```ts
import { lexer, lex } from "./lexer.cjs";

lexer.setInput("42");
const token = lex(); // unknown
if (token === "NUMBER") console.log(lexer.yytext);
```

Compile and run either example in a project with TypeScript installed:

```sh
npx tsc --module NodeNext --moduleResolution NodeNext --target ES2022 use-esm.mts use-commonjs.cts
node use-esm.mjs
node use-commonjs.cjs
```

Each prints `42`. The generated declarations are standalone: compiling and
running these generated lexers does not require `jison-lex` to remain
installed in the consuming project.

`--types` requires `-o`, including when the grammar is read from stdin. In
that case both files are written to disk:

```sh
cat lexer.l | npx jison-lex -t esm -o lexer.mjs --types
```

Without `--types`, existing output behavior is unchanged. AMD and IIFE
declarations are not supported.

The output extension must match the selected module format: `.mjs` for ESM,
`.cjs` for CommonJS, or `.js` with a matching nearest `package.json` `type`
(`module` for ESM, `commonjs` or absent for CommonJS):

| JavaScript output | Declaration |
| --- | --- |
| `lexer.mjs` | `lexer.d.mts` |
| `lexer.cjs` | `lexer.d.cts` |
| `lexer.js` | `lexer.d.ts` |

Incompatible formats, invalid module names and unsupported extensions produce
an error instead of writing the files. Select the format with `-t`: the
extension alone does not select it.

The generated declarations export the same lexer and `lex` names as the
JavaScript. CommonJS uses `lexer`; ESM uses the actual `moduleName` (by default
the output filename). Additional properties or exports introduced by
`moduleInclude` cannot be inferred.

### Token and context types

Semantic actions are arbitrary JavaScript and are not analyzed. Consequently,
`lex()` on a generated lexer returns `unknown`, rather than an inferred token
union. If you know the contract of your actions, you can assert a more specific
type and use the lexer's method:

```ts
import { lexer } from "./lexer.mjs";
import type { LexerCore } from "./lexer.mjs";

const typed = lexer as LexerCore<"NUMBER" | "EOF">;
typed.setInput("42");
const token = typed.lex(); // "NUMBER" | "EOF" | number
```

The number includes the built-in EOF value. The assertion is the caller's
responsibility and does not check the actions at runtime; it does not change
the type of the separately exported `lex` function. A second generic parameter
can describe `yy`, for example `LexerCore<"NUMBER", { count: number }>`.
`next()` may also return `false` for a rule that skips input or `undefined`
when an error is delegated.

The same limitation applies to the package API's optional token and `yy`
generics. Without a token type, `lex()` returns `unknown`. State fields such
as `yytext` and `yylloc` are optional because they are initialized by
`setInput`; `yy` is partial and, by default, is absent on a generated lexer
until input is initialized.

### Generating declarations from the API

The API also returns declarations as a string without changing `generate()`:

```js
const RegExpLexer = require("@ull-esit-pl/jison-lex");
const grammar = {
  rules: [["x", "return 'X';"]],
  options: { moduleType: "esm", moduleName: "lexer" }
};
const types = RegExpLexer.generateTypes(grammar);
const javascript = RegExpLexer.generate(grammar);
```

An instance provides `lexer.generateTypes()`. Both forms accept an optional
module format (`"commonjs"`, `"es6"`, or `"esm"`) as the last argument,
which is useful when generating a specific format directly:
`lexer.generateTypes("esm")` for `lexer.generateESModule()`. The caller must
ensure the selected format matches the generated JavaScript.

## Author

[Zach Carter](https://github.com/zaach) <hi@znc.dev>

### Contributors 

Casiano Rodríguez León (2026-).

See details at
-  https://github.com/ULL-ESIT-PL/jison-lex/graphs/contributors?all=1
- https://github.com/zaach/jison-lex/graphs/contributors?all=1
- https://github.com/ULL-ESIT-PL/jison-lex/blame/master/index.js

## Development

### Running Tests

```bash
npm test
```

### Generating API Documentation

JSDoc documentation is available for the main API functions. To generate HTML documentation:

```bash
npm run docs
```

Documentation will be generated in the `./docs` directory.

To serve the documentation locally:

```bash
npm run docs:serve
```

Then open `http://localhost:8080/docs` in your browser.

### See also

- See [DEVELOPMENT.md](DEVELOPMENT.md) for instructions on how to publish the package and test it during development.
-  Folder [developers](developers)
  

## license
MIT
