/* This example illustrates the current behavior of @ull-esit-pl/jison-lex when dealing with multiple possible matches. 
The current version of jison-lex uses the first match rule, not the longest match rule.  
- compile the lexer with the following command:
  npx jison-lex lexer.jison -o lexer.js
- Open a node REPL loop and issue the following commands:
    fmvslm = require("./lexer.js").lexer
    fmvslm.setInput('abc')
    lookahead = fmvslm.lex() // 'AB'
    lookahead = fmvslm.lex() // 'C'
    lookahead = fmvslm.lex() // '1' (EOF)
    lookahead === fmvslm.EOF // true
*/
%%
\s+                                /* skip whitespace */;
ab|abc|abcde|abcd|c|d|e|cd|de|cde  { return yytext.toUpperCase(); }
