import { generatedEsm, lex } from "./generated-esm.mjs";
import { lexer } from "./commonjs/lexer.js";

generatedEsm.setInput("x");
const token: unknown = lex();
const next: unknown = lexer.next();
void [token, next];
