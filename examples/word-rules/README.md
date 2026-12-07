# Word rules always use the Longest Match

This example demonstrates that for "word rules" (those in wich the pattern matches `/\w+/) 
the longest match is always used. This is because the generated lexer appends a word boundary `\b` to the end of each "word rule" in the grammar. 

The lexer is defined in [lexer.l](lexer.l). Compile with:

```bash
npx jison-lex examples/word-rules/lexer.l -t commonjs -o examples/word-rules/lexer.js
```

Follow the contents of the lexer file:

```js
%%
\s+                 /* skip whitespace */;
"1"                { return 'ONE'; }
"2"                { return 'TWO'; }
"12"               { return 'ONE_TWO'; }
```

## Example of use in the driver main.cjs

The driver is defined in [main.cjs](main.cjs). The code is as follows:

```js
// Compile first `npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js` and 
// then run `node examples/more/main.cjs` 
const { lexer, lex } = require("./lexer.js");
const input = process.argv[2] || '12'; // jison-lex has a strange behavior with words. This is why we are using the semicolon as a separator. 
lexer.options.flex = false; // Disable flex mode

function consumeTokens() {

    const results = [];
    while ((token = lex()) !== lexer.EOF) {
        results.push({
            type: token,
            lexeme: lexer.yytext,
        });
    }
    return results;
}


lexer.setInput(input);
console.log(`lexer options.flex = ${lexer.options.flex}`);
console.log(JSON.stringify(consumeTokens(false), null, 0));
```

Compile the lexer with the command:

```
npx jison-lex examples/word-rules/lexer.l -t commonjs -o examples/word-rules/lexer.js
```

and then run the driver with the command:

```
node examples/word-rules/main.cjs '12'
```

the output should be:


```js
lexer options.flex = false
[{"type":"ONE_TWO","lexeme":"12"}]
```
