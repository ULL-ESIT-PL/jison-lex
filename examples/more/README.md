# Introduction to some advanced lexer methods and attributes

The lexical specification at file 
- [examples/more/more.l](./more.l) 

  ```js
  %%
  x             { return 'X'; }
  y             { return 'Y'; }
  \"[^"]*       {  
                   if(yytext.charAt(yyleng-1) == '\\') { 
                     this.more(); 
                   } else {
                      yytext += this.input(); // swallow end quote
                      return "STRING";
                   }
                 } 
  .              return 'INVALID';
  $              return 'EOF';
  
  %%
  ```
- and the driver [examples/more/main.cjs](examples/more/main.cjs) 

    ```js
    // Compile first `npx jison-lex examples/more/more.l -t commonjs -o examples/more/lexer.js` and 
    // Compile first `npx jison-lex examples/more/more.l -t commonjs -o examples/more/lexer.js` and 
    // then run `node examples/more/main.cjs` 
    const { lexer, lex } = require("./lexer.js");
    const input = process.argv[2] || 'x"h\\nello\\"world\\""y';
    lexer.options.ranges = true; // Enable range tracking
    lexer.setInput(input);
    
    const results = [];
    
    while ((token = lex()) !== 'EOF') {
        results.push({ 
            type: token, 
            lexeme: lexer.yytext, 
            loc: lexer.yylloc, 
            matched: lexer.matched,
            _input: lexer._input, 
    
        });
    }
    
    console.log(JSON.stringify(results, null, 2));
    ```

 Notice how we set the `ranges` option inside the driver `lexer.options.ranges = true;` to enable `range` tracking. See the `range` attribute inside the `loc` in the output below

This example demonstrates 
the use of some of the lexer methods and attributes, such as the use of 
`this`, the methods `input()`, and `more()`, the attributes `matched` and `_input`.

Compile the lexer with the command:

```
npx jison-lex examples/more/more.l -t commonjs -o examples/more/lexer.js
```

and run the driver [examples/more/main.cjs](examples/more/main.cjs) with the command:

```
node main.cjs 'x"he\nl\"lo"x'
```
You should see the following output:

```json
[
  {
    "type": "X",
    "lexeme": "x",
    "loc": {
      "first_line": 1,
      "last_line": 1,
      "first_column": 0,
      "last_column": 1,
      "range": [
        0,
        1
      ]
    },
    "matched": "x",
    "_input": "\"he\\nl\\\"lo\"x"
  },
  {
    "type": "STRING",
    "lexeme": "\"he\\nl\\\"lo\"",
    "loc": {
      "first_line": 1,
      "last_line": 1,
      "first_column": 8,
      "last_column": 12,
      "range": [
        8,
        19
      ]
    },
    "matched": "x\"he\\nl\\\"lo\"",
    "_input": "x"
  },
  {
    "type": "X",
    "lexeme": "x",
    "loc": {
      "first_line": 1,
      "last_line": 1,
      "first_column": 12,
      "last_column": 13,
      "range": [
        19,
        20
      ]
    },
    "matched": "x\"he\\nl\\\"lo\"x",
    "_input": ""
  }
]
```

This example demonstrates the following points:

1. Inside an action you can access the lexer object via `this`
2. Use the `this.input()` method to get the next incoming character from the input stream. Here is the implementation of the `input()` method in the [generated lexer](/examples/more/lexer.js#L37):

   ```js
   { // File `lexer.js` within the generated lexer
     input: function () {
       var ch = this._input[0];
       this.yytext += ch;
       this.yyleng++;
       this.offset++;
       this.match += ch;
       this.matched += ch; // Append to the matched text so far
       var lines = ch.match(/(?:\r\n?|\n).*/g);
       if (lines) { // Update line and column tracking if we matched newlines
           this.yylineno++;
           this.yylloc.last_line++;
       } else {
           this.yylloc.last_column++;
       }
       if (this.options.ranges) {
           this.yylloc.range[1]++;
       }

       this._input = this._input.slice(1); // Remove the matched character from the input stream
       return ch;
     }
   }
   ```

   The `matched` attribute contains the entire matched text so far, including any text matched in previous calls to `more()`. The `_input` attribute contains the remaining input that has not yet been processed by the lexer.
3. Use the `more()` method to indicate that the next matched text should be appended to the current `yytext` instead of replacing it. This method changes the behavior of the lexer so that it appends the next matched text to the current `yytext` instead of replacing it. This is achieved by setting the internal property `this._more` to `true`. 

   ```js
   { // File `lexer.js` within the generated lexer
     more: function () {
       this._more = true;
       return this;
     }
   }
   ```
   and if we go to the [next](/examples/more/lexer.js#L215) method of the generated lexer, we can see:
   ```js
   next:function () {
        if (this.done) { return this.EOF; }
        if (!this._input) { this.done = true; }

        var token, match, tempMatch, index;
        if (!this._more) { // only reset the position tracking if we're not continuing a previous match
            this.yytext = '';
            this.match = '';
        }
        ...
        }
    ```
