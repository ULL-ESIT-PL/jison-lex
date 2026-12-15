import { lexer, lex } from "./lexer.cjs";

lexer.setInput("12 + 3");
for (;;) {
  const token = lex();
  if (token === "EOF" || token === lexer.EOF) break;
  if (typeof token !== "string") throw new Error(`Unexpected token: ${String(token)}`);
  console.log(`${token}: ${lexer.yytext}`);
}
