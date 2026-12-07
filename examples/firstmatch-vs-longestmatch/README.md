# First March versus Longest Match
This example demonstrates the difference between first match and longest match. 
The lexer is defined in [lexer.l](lexer.l). Compile with:

```bash
npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js
```

## REPL loop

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