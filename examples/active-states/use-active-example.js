const { lexer, lex } = require('./action-example.js');

lexer.setInput('XYZ /* this is a comment */ "this is a string"');

while (true) {
  const token = lex();
  if (token === 'EOF') break;
  console.log(`Token: ${token}, Matched: ${lexer.matched}`);
}