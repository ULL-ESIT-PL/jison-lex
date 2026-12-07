# Word rules always use the Longest Match

This example demonstrates the difference between first match and longest match. 
The lexer is defined in [lexer.l](lexer.l). Compile with:

```bash
npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js
```

Follow the contents of the lexer file:

```js

```

## Example of use in the driver main.cjs

The driver is defined in [main.cjs](main.cjs). The code is as follows:

```js

```

Compile the lexer with the command:

```
npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js
```

and then run the driver with the command:

```
node examples/firstmatch-vs-longestmatch/main.cjs '12'
```

the output should be:


```js
lexer options.flex = false
[{"type":"ONE_TWO","lexeme":"12"}]
```
