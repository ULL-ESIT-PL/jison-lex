#!/usr/bin/env node
const { lexer, lex } = require('./action-example.js');
const input = process.argv[2] || 'XYZ /* this is a comment */ "this is a string"';

lexer.setInput(input);

while (true) {
  const token = lex();
  if (token === 'EOF') break;
  console.log(`Token: ${token}, Match: ${lexer.match}, Matched: ${lexer.matched}, _input: ${lexer._input}`);
}