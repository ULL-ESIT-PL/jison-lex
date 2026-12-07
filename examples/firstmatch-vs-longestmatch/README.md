# First Match versus Longest Match: The lexer option `flex`
This example demonstrates the difference between first match and longest match. 
The lexer is defined in [lexer.l](lexer.l). Compile with:

```bash
npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js
```

Follow the contents of the lexer file:

```js
%%
\s+                 /* skip whitespace */;
"1;"                { return 'ONE'; }
"2;"                { return 'TWO'; }

"1;2;"              { return 'ONE_TWO'; }
```

## Example of use in a REPL loop

The property `lexer.options.flex` can be set to `true` or `false` to enable or disable flex matching mode.

Open a node REPL loop and issue the following commands:

```js
    lexer = require("./lexer.js").lexer
    lexer.options.flex = true; // Enable flex mode
    lexer.setInput('1;2;')
    while ((lh = lexer.next()) !== lexer.EOF) console.log(lh); // ONE_TWO
```

alternatively: 

```
    lexer = require("./lexer.js").lexer
    lexer.options.flex = false; // Disable flex mode
    while ((lh = lexer.next()) !== lexer.EOF) console.log(lh); // ONE\nTWO
```

## Example of use in the driver main.cjs

The driver is defined in [main.cjs](main.cjs). Compile the lexer with the command:

```
npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js
```

and then run the driver with the command:

```
node examples/firstmatch-vs-longestmatch/main.cjs '1;2;'
```

the output should be:

```
Flex mode results:
```
```json
[{"type":"ONE_TWO","lexeme":"1;2;","loc":[0,4],"matched":"1;2;","_input":""}]
```
```
First match results:
```
```json
[{"type":"ONE","lexeme":"1;","loc":[0,2],"matched":"1;","_input":"2;"},{"type":"TWO","lexeme":"2;","loc":[2,4],"matched":"1;2;","_input":""}]
```