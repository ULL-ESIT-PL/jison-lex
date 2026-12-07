%%
\s+                 /* skip whitespace */;
"1"                { return 'ONE'; }
"2"                { return 'TWO'; }
"12"               { return 'ONE_TWO'; }
