import { generatedEsm, lex } from "./generated-esm.mjs";
import type { LexerCore } from "./generated-esm.mjs";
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
const typed = generatedEsm as LexerCore<"X" | 42, { token: "X" }>;
typed.setInput("x 9", { token: "X" });
const typedToken: "X" | 42 | number = typed.lex();
const typedNext: "X" | 42 | number | false | undefined = typed.next();
const contextToken: "X" | undefined = typed.yy?.token;
const range: [number, number] | undefined = typed.yylloc?.range;
// @ts-expect-error the supplied yy must match the declared context
typed.setInput("x", { token: 42 });
// @ts-expect-error a skipped rule or delegated error is possible
const nonSkipped: "X" | number = typed.next();
// @ts-expect-error locations use numeric offsets
const invalidRange: [string, string] | undefined = typed.yylloc?.range;
namedLexer.setInput("x");
apiLexer.setInput("x");
void [token, text, end, lexer, apiToken, typedToken, typedNext, contextToken, range, nonSkipped, invalidRange];
