# State management in jison-lex

## Using the example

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
3. You can also use the script [use-active-example.js](use-active-example.js):

    ```
    ./use-active-example.js 'abc "string literal" /* comment */'
    ```
    Which produces the following output:

    ```
    Token: ID, Match: abc, Matched: abc, _input:  "string literal" /* comment */
    Current stack: [ 'INITIAL', 'STRING' ]
    Token: STRING_TEXT, Match: string literal, Matched: abc "string literal, _input:  /* comment */
    Leaving: STRING
    ```
## Start Conditions

The code of [action-example.l](action-example.l) illustrates the use of [start conditions](https://westes.github.io/flex/manual/Start-Conditions.html) in a lexer:

```js
%x STRING COMMENT

%%

'"'                     { 
                            this.begin('STRING'); 
                            console.log("Current stack:", this.conditionStack); // ['INITIAL', 'STRING']
                        }

<STRING>'"'             { 
                            console.log("Leaving:", this.topState()); // 'STRING'
                            this.popState(); 
                        }

<STRING>[^"\\]+         { return 'STRING'; }

"/*"                    { this.begin('COMMENT'); }
<COMMENT>"*/"           { this.popState(); }
<COMMENT>.|\n           { /* ignore */ }

\s+                     { /* ignore whitespace */ }
[a-zA-Z]+               { 
                            // Check whether we are in the initial state
                            //if (this.topState() === 'INITIAL') {
                                return 'ID';
                            //}
                        }
<<EOF>>                 { return 'EOF'; }
```
