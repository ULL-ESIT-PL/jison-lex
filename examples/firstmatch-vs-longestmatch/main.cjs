// Compile first `npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js` and 
// then run `node examples/more/main.cjs` 
const { lexer, lex } = require("./lexer.js");
const input = process.argv[2] || '1;2;'; // jison-lex has a strange behavior with words. This is why we are using the semicolon as a separator. 
lexer.options.ranges = true; // Enable range tracking

function consumeTokens(mode) {
    lexer.options.flex = mode; // Enable flex mode

    const results = [];
    while ((token = lex()) !== lexer.EOF) {
        results.push({
            type: token,
            lexeme: lexer.yytext,
            loc: lexer.yylloc.range,
            matched: lexer.matched,
            _input: lexer._input,

        });
    }
    return results;
}

lexer.setInput(input);
console.log("Flex mode results:");
console.log(JSON.stringify(consumeTokens(true), null, 0));

lexer.setInput(input);
console.log("First match results:");
console.log(JSON.stringify(consumeTokens(false), null, 0));
