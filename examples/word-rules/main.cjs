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
