const { analyzeComplexity, calculateComplexity, calculateMaxNesting, COMPLEXITY_THRESHOLD, NESTING_LIMIT } = require('../../src/analyzer/complexity');

describe('Cyclomatic Complexity Analyzer', () => {
  describe('calculateComplexity', () => {
    it('should return 1 for simple function with no decisions', () => {
      const code = `function simple() { return 1; }`;
      expect(calculateComplexity(code)).toBe(1);
    });
    
    it('should count if statements', () => {
      const code = `function test(x) { if (x) {} if (y) {} }`;
      expect(calculateComplexity(code)).toBe(3); // 1 base + 2 ifs
    });
    
    it('should count for loops', () => {
      const code = `function test() { for (let i = 0; i < 10; i++) {} }`;
      expect(calculateComplexity(code)).toBe(2); // 1 base + 1 for
    });
    
    it('should count while loops', () => {
      const code = `function test() { while (true) {} }`;
      expect(calculateComplexity(code)).toBe(2); // 1 base + 1 while
    });
    
    it('should count switch cases', () => {
      const code = `function test(x) { switch(x) { case 1: break; case 2: break; } }`;
      expect(calculateComplexity(code)).toBe(3); // 1 base + 2 cases
    });
    
    it('should count logical operators', () => {
      const code = `function test(a, b, c) { if (a && b || c) {} }`;
      expect(calculateComplexity(code)).toBe(4); // 1 base + 1 if + 2 operators
    });
    
    it('should count ternary operators', () => {
      const code = `function test(x) { return x ? 1 : 0; }`;
      expect(calculateComplexity(code)).toBe(2); // 1 base + 1 ternary
    });
    
    it('should handle nested conditions', () => {
      const code = `function test(x, y) { if (x) { if (y) {} } }`;
      expect(calculateComplexity(code)).toBe(3); // 1 base + 2 ifs
    });
    
    it('should not count catch blocks as complexity', () => {
      const code = `function test() { try { risky(); } catch(e) { handle(); } }`;
      expect(calculateComplexity(code)).toBe(1); // 1 base, catch doesn't add
    });
  });
  
  describe('calculateMaxNesting', () => {
    it('should report depth 1 for flat branches', () => {
      const code = `function test(x) { if (x) {} if (y) {} if (z) {} }`;
      expect(calculateMaxNesting(code)).toBe(1);
    });

    it('should report the deepest nesting level', () => {
      const code = `function test(x) { if (x) { if (y) { if (z) { for (;;) {} } } } }`;
      expect(calculateMaxNesting(code)).toBe(4);
    });

    it('should ignore braces that close before the next branch', () => {
      const code = `function test(x) { if (x) {} if (y) { if (z) {} } }`;
      expect(calculateMaxNesting(code)).toBe(2);
    });
  });

  describe('nesting in the score', () => {
    const flat = `
      function flat(x) {
        if (x > 1) { return 1; }
        if (x > 2) { return 2; }
        if (x > 3) { return 3; }
        if (x > 4) { return 4; }
        if (x > 5) { return 5; }
        if (x > 6) { return 6; }
        return 0;
      }
    `;
    const nested = `
      function nested(x) {
        if (x > 1) {
          if (x > 2) {
            if (x > 3) {
              if (x > 4) {
                if (x > 5) {
                  if (x > 6) { return 6; }
                }
              }
            }
          }
        }
        return 0;
      }
    `;

    it('should score deep nesting lower than the same branches written flat', () => {
      expect(analyzeComplexity(nested).score).toBeLessThan(analyzeComplexity(flat).score);
    });

    it('should report a deeply nested function even when its branch count is under the limit', () => {
      const result = analyzeComplexity(nested);
      expect(result.functions[0].complexity).toBeLessThanOrEqual(COMPLEXITY_THRESHOLD);
      expect(result.functions[0].nesting).toBeGreaterThan(NESTING_LIMIT);
      expect(result.highComplexityFunctions.map(f => f.name)).toEqual(['nested']);
      expect(result.highComplexityFunctions[0].reason).toContain('nests');
    });

    it('should not report a flat function with a few branches', () => {
      expect(analyzeComplexity(flat).highComplexityFunctions).toHaveLength(0);
      expect(analyzeComplexity(flat).score).toBe(100);
    });
  });

  describe('analyzeComplexity', () => {
    it('should return score of 100 for empty code', () => {
      const result = analyzeComplexity('');
      expect(result.score).toBe(100);
    });
    
    it('should identify high complexity functions', () => {
      const code = `
        function complex(a, b, c, d, e) {
          if (a) {
            if (b) {
              if (c) {
                if (d) {
                  if (e) {
                    for (let i = 0; i < 10; i++) {
                      if (i % 2 === 0) {}
                      while (false) {}
                      switch (i) {
                        case 1: break;
                        case 2: break;
                      }
                    }
                  }
                }
              }
            }
          }
          return a && b && c && d || e ? 1 : 0;
        }
      `;
      const result = analyzeComplexity(code);
      expect(result.highComplexityFunctions.length).toBeGreaterThan(0);
    });
    
    it('should report a function with more branches than the limit', () => {
      const branches = Array.from({ length: 11 }, (_, i) => `if (x > ${i}) { y++; }`).join('\n');
      const code = `function many(x) {\n${branches}\n}`;
      const result = analyzeComplexity(code);
      expect(result.functions[0].complexity).toBeGreaterThan(COMPLEXITY_THRESHOLD);
      expect(result.highComplexityFunctions.map(f => f.name)).toEqual(['many']);
      expect(result.highComplexityFunctions[0].reason).toContain('above the limit');
      expect(result.score).toBeLessThan(100);
    });

    it('should flag the deeply nested example that used to score 100', () => {
      const code = `var u = 1;
function em(x) { if (x>1) { if (x>2) { if (x>3) { if (x>4) { if (x>5) { if (x>6) { if (x>7) { if (x>8) { if (x>9) { if (x>10) { return 1 } } } } } } } } } } return 0 }
function v(a){try { return JSON.parse(a) } catch(e) {} }`;
      const result = analyzeComplexity(code);
      const em = result.functions.find(f => f.name === 'em');
      expect(em.nesting).toBe(10);
      expect(result.highComplexityFunctions.map(f => f.name)).toContain('em');
      expect(result.score).toBeLessThan(70);
    });

    it('should calculate average complexity', () => {
      const code = `
        function simple() { return 1; }
        function medium(x) { if (x) {} return x; }
      `;
      const result = analyzeComplexity(code);
      expect(result.averageComplexity).toBe(1.5);
    });
    
    it('should count functions correctly', () => {
      const code = `
        function first() {}
        function second() {}
        function third() {}
      `;
      const result = analyzeComplexity(code);
      expect(result.functionCount).toBe(3);
    });
    
    it('should analyze arrow functions', () => {
      const code = `const test = (x) => { if (x) { return x; } return null; }`;
      const result = analyzeComplexity(code);
      expect(result.functionCount).toBe(1);
    });
    
    it('should analyze async functions', () => {
      const code = `async function fetchData() { if (true) {} return await fetch(); }`;
      const result = analyzeComplexity(code);
      expect(result.functionCount).toBe(1);
    });
  });
});
