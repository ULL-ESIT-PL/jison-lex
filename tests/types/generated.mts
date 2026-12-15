import { generatedEsm, lex } from "./generated-esm.mjs";
import { lexer as jsLexer } from "./esm/lexer.js";
import { stdin } from "./stdin.mjs";
import { apiLexer, lex as apiLex } from "./api.mjs";
import { LexerCore as namedLexer } from "./LexerCore.mjs";
// @ts-expect-error ESM uses the actual moduleName, not a fixed lexer export
import { lexer } from "./generated-esm.mjs";

generatedEsm.setInput("x", { token: "X" });
const token: unknown = lex();
const text: string | undefined = jsLexer.yytext;
const end: number = stdin.EOF;
const apiToken: unknown = apiLex();
namedLexer.setInput("x");
apiLexer.setInput("x");
void [token, text, end, lexer, apiToken];
