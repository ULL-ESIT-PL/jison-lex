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

Start conditions are declared in the definitions (first) section of the input using unindented lines beginning with either `%s` or `%x` followed by a list of names. 

```
%x STRING COMMENT
```

1. The `%s` declares **inclusive** start conditions, the `%x` declares **exclusive** start conditions. 
2. A start condition is activated using the `this.begin('<STATE>')` call. 
3. Until the next `this.begin()` action is executed, rules with the given start condition will be **active** and rules with other start conditions will be **inactive**. 
4. If the start condition is **inclusive**, then *rules with no start conditions at all will also be active*. 
5. If it is **exclusive**, then *only rules qualified with the start condition will be active*. A set of rules contingent on the same exclusive start condition describe a scanner which is independent of any of the other rules in the flex input. Because of this, exclusive start conditions make it easy to specify *mini-scanners* which scan portions of the input that are syntactically different from the rest (e.g., comments).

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

## Example: A lexer returning an array of tokens

- The example of semantic whitespace in the [@ull-esit-pl/jison](https://github.com/ULL-ESIT-PL/jison) repository: https://github.com/ULL-ESIT-PL/jison/tree/master/examples#semantic-whitespace-example

The gramar describes a simple language where indentation is significant. The [jison grammar](https://github.com/ULL-ESIT-PL/jison/blob/master/examples/semwhitespace.jison) declares `%options token-stack` ** and the paarser must consume the tokens in reverse order.  
The lexer uses a stack to keep track of the indentation levels and returns `INDENT` and `DEDENT` tokens as needed.