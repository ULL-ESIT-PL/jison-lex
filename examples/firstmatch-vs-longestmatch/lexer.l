/* This example illustrates the current behavior of @ull-esit-pl/jison-lex when dealing with multiple possible matches. 
The current version of jison-lex uses the first match rule, not the longest match rule.  
- compile the lexer with the following command:
  npx jison-lex lexer.jison -o lexer.js
- Open a node REPL loop and issue the following commands:
    lexer = require("./lexer.js").lexer
    lexer.options.flex = true; // Enable flex mode
    lexer.setInput('1;2;')
    while ((lh = lexer.next()) !== lexer.EOF) console.log(lh); // ONE_TWO
    lexer = require("./lexer.js").lexer
    lexer.options.flex = false; // Disable flex mode
    while ((lh = lexer.next()) !== lexer.EOF) console.log(lh); // ONE\nTWO
*/
%%
\s+                 /* skip whitespace */;
"1;"                { return 'ONE'; }
"2;"                { return 'TWO'; }

"1;2;"              { return 'ONE_TWO'; }
