# State management in jison-lex

The example [action-example.l](action-example.l) illustrates the use of active states in a lexer.

It recognizes identifiers, string literals, and comments. 

1. Compile the lexer with the following command:
  
  ```
  npx jison-lex action-example.jison -o action-example.js
  ```
2. Open a node REPL loop and issue the following commands:

    ```
    ael = require("./action-example.js").lexer
    ael.setInput('abc "string literal" /* comment */')
    lookahead = ael.lex() // 'ID'
    lookahead = ael.lex() // Current stack: [ 'INITIAL', 'STRING' ] // 'STRING'
    > lookahead = ael.next()
      // Leaving: STRING
      // false
    ```