import RegExpLexer = require("@ull-esit-pl/jison-lex");

const lexer = new RegExpLexer({
  rules: [
    ["\\s+", ""],
    ["[0-9]+", "return 'NUMBER';"],
    ["$", "return 'EOF';"]
  ]
});

lexer.setInput("12 3");
for (;;) {
  const token = lexer.lex();
  if (token === "EOF" || token === lexer.EOF) break;
  if (token !== "NUMBER") throw new Error(`Unexpected token: ${String(token)}`);
  console.log(`${token}: ${lexer.yytext}`);
}
