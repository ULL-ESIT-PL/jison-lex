/* This example illustrates the current behavior of @ull-esit-pl/jison-lex when dealing with multiple possible matches. 
The current version of jison-lex uses the first match rule, not the longest match rule.  
- compile the lexer with the following command:
  npx jison-lex firstmatch-vs-longestmatch.jison -o firstmatch-vs-longestmatch.js
- Open a node REPL loop and issue the following commands:
    fmvslm = require("./firstmatch-vs-longestmatch.js").lexer
    fmvslm.setInput('abc')
    lookahead = fmvslm.lex() // 'ab'
    lookahead = fmvslm.lex() // 'c'
    lookahead = fmvslm.lex() // '1'
*/
%%
\s+                                /* skip whitespace */;
ab|abc|abcde|abcd|c|d|e|cd|de|cde  { return yytext; }
