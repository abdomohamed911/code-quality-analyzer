// Entry for the browser bundle. It exposes the same analyzeCode the CLI and API use.
const { analyzeCode } = require('../src/analyzer');
window.analyzeCode = analyzeCode;
