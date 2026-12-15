import RegExpLexer from "@ull-esit-pl/jison-lex";

type Token = "NUMBER" | "EOF";
type Context = { token: "NUMBER" };

const lexer = new RegExpLexer<Token, Context>({
  rules: [
    ["\\s+", ""],
    ["[0-9]+", "return yy.token;"],
    ["$", "return 'EOF';"]
  ]
});

lexer.setInput("12 3", { token: "NUMBER" });
for (;;) {
  const token = lexer.lex();
  if (token === "EOF" || token === lexer.EOF) break;
  if (token !== "NUMBER") throw new Error(`Unexpected token: ${String(token)}`);
  console.log(`${token}: ${lexer.yytext}`);
}
