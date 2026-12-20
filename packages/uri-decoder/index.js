// query-string 7 calls require('decode-uri-component') as a function.
// The workspace version denotes its required 0.2.x API. All decoding is
// delegated to upstream 0.5.1. Remove the adapter when the router moves on.
module.exports = require('decode-uri-component-esm').default;
