const { analyzeDocumentation } = require('../../src/analyzer/documentation');

describe('Documentation Analyzer', () => {
  it('should score documented functions higher than undocumented ones', () => {
    const documented = `
      /**
       * Add two numbers
       * @param {number} a - first number
       * @param {number} b - second number
       * @returns {number} the sum
       */
      function add(a, b) {
        return a + b;
      }
    `;
    const undocumented = `
      function add(a, b) {
        return a + b;
      }
    `;

    const withDocs = analyzeDocumentation(documented);
    const withoutDocs = analyzeDocumentation(undocumented);

    expect(withDocs.documentedCount).toBe(1);
    expect(withoutDocs.documentedCount).toBe(0);
    expect(withDocs.score).toBeGreaterThan(withoutDocs.score);
  });

  it('should report undocumented functions by name and line', () => {
    const code = `
      function first() {
        return 1;
      }

      function second() {
        return 2;
      }
    `;

    const result = analyzeDocumentation(code);

    expect(result.totalFunctions).toBe(2);
    expect(result.undocumentedFunctions.map(fn => fn.name)).toEqual(['first', 'second']);
    expect(result.undocumentedFunctions[0].line).toBe(2);
  });

  it('should give a bonus for file-level documentation', () => {
    const withFileDoc = `
      /**
       * Module for arithmetic helpers
       */
      function add(a, b) {
        return a + b;
      }
    `;
    const withoutFileDoc = `
      function add(a, b) {
        return a + b;
      }
    `;

    expect(analyzeDocumentation(withFileDoc).hasFileDocumentation).toBe(true);
    expect(analyzeDocumentation(withoutFileDoc).hasFileDocumentation).toBe(false);
    expect(analyzeDocumentation(withFileDoc).score)
      .toBeGreaterThan(analyzeDocumentation(withoutFileDoc).score);
  });

  it('should parse the JSDoc block attached to a function', () => {
    const code = `
      /**
       * Greets a user
       * @param {string} name - who to greet
       * @returns {string} the greeting
       * @example greet('Sam')
       */
      function greet(name) {
        return 'hi ' + name;
      }
    `;

    const [fn] = analyzeDocumentation(code).functions;

    expect(fn.hasDocumentation).toBe(true);
    expect(fn.jsdoc.description).toBe('Greets a user');
    expect(fn.jsdoc.hasParams).toBe(true);
    expect(fn.jsdoc.hasReturns).toBe(true);
    expect(fn.jsdoc.hasExamples).toBe(true);
  });

  it('should return a zero coverage result for code with no functions', () => {
    const result = analyzeDocumentation('const answer = 42;');

    expect(result.totalFunctions).toBe(0);
    expect(result.coveragePercentage).toBe(0);
  });
});
