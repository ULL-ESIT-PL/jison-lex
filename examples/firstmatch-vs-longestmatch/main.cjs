// Compile first `npx jison-lex examples/firstmatch-vs-longestmatch/lexer.l -t commonjs -o examples/firstmatch-vs-longestmatch/lexer.js` and 
// then run `node examples/more/main.cjs` 
const { lexer, lex } = require("./lexer.js");
const input = process.argv[2] || 'abc';
lexer.options.flex = true; // Enable flex mode
lexer.options.ranges = true; // Enable range tracking

lexer.setInput(input);

const results = [];

while ((token = lex()) !== lexer.EOF) {
    results.push({ 
        type: token, 
        lexeme: lexer.yytext, 
        loc: lexer.range, 
        matched: lexer.matched,
        _input: lexer._input, 

    });
}

console.log(JSON.stringify(results, null, 2));
