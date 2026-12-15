import { lexer } from "./lexer.mjs";
import type { LexerCore } from "./lexer.mjs";

type Token = "NUMBER" | "OPERATOR" | "INVALID" | "EOF";
const typedLexer = lexer as LexerCore<Token>;

typedLexer.setInput("12 + 3");
for (;;) {
  const token = typedLexer.lex();
  if (token === "EOF" || token === typedLexer.EOF) break;
  if (typeof token !== "string") throw new Error(`Unexpected token: ${String(token)}`);
  console.log(`${token}: ${typedLexer.yytext}`);
}
