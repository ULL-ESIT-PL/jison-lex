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

The driver is defined in [main.cjs](main.cjs). The code is as follows:

```js
// Compile first `npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js` and 
// then run `node examples/more/main.cjs` 
const { lexer, lex } = require("./lexer.js");
const input = process.argv[2] || '1;2;'; // jison-lex has a strange behavior with words. This is why we are using the semicolon as a separator. 
lexer.options.ranges = true; // Enable range tracking

function consumeTokens(mode) {
    lexer.options.flex = mode; // Enable flex mode

    const results = [];
    while ((token = lex()) !== lexer.EOF) {
        results.push({
            type: token,
            lexeme: lexer.yytext,
            loc: lexer.yylloc.range,
            matched: lexer.matched,
            _input: lexer._input,

        });
    }
    return results;
}

lexer.setInput(input);
console.log("Flex mode results:");
console.log(JSON.stringify(consumeTokens(true), null, 0));

lexer.setInput(input);
console.log("First match results:");
console.log(JSON.stringify(consumeTokens(false), null, 0));
```

Compile the lexer with the command:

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