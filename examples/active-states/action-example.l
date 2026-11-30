// This example illustrates the use of active states in a lexer.
// It recognizes identifiers, string literals, and comments. 
// - compile the lexer with the following command:
//   npx jison-lex action-example.jison -o action-example.js
// - Open a node REPL loop and issue the following commands:
//     ael = require("./action-example.js").lexer
//     ael.setInput('abc "string literal" /* comment */')
//     lookahead = ael.lex() // 'ID'
//     lookahead = ael.lex() 
//       // Current stack: [ 'INITIAL', 'STRING' ]
//       // 'STRING_TEXT'
//     > lookahead = ael.next()
//       // Leaving: STRING
//       // false

%x STRING COMMENT

%%

'"'                     %{ 
                            this.begin('STRING'); 
                            console.log("Current stack:", this.conditionStack); // ['INITIAL', 'STRING']
                        %}

<STRING>'"'             %{ 
                            console.log("Leaving:", this.topState()); // 'STRING'
                            this.popState(); 
                        %}

<STRING>[^"\\]+         %{ return 'STRING_TEXT'; %}

"/*"                    %{ this.begin('COMMENT'); %}
<COMMENT>"*/"           %{ this.popState(); %}
<COMMENT>.|\n           %{ /* ignore */ %}

\s+                     %{ /* ignore whitespace */ %}
[a-zA-Z]+               %{ 
                            // Check whether we are in the initial state
                            if (this.topState() === 'INITIAL') {
                                return 'ID';
                            }
                        %}
<<EOF>>                 %{ return 'EOF'; %}