const COMPLEXITY_THRESHOLD = 10;
const NESTING_LIMIT = 3;

function analyzeComplexity(code) {
  const functions = extractFunctions(code);
  const functionAnalyses = functions.map(fn => ({
    name: fn.name,
    startLine: fn.startLine,
    complexity: calculateComplexity(fn.body),
    nesting: calculateMaxNesting(fn.body),
    lines: fn.lineCount
  }));
  
  // A function is worth flagging when it has many branches or when those
  // branches are buried in deep nesting, which is hard to follow even when the
  // branch count alone looks acceptable.
  const highComplexityFunctions = functionAnalyses
    .filter(fn => fn.complexity > COMPLEXITY_THRESHOLD || fn.nesting > NESTING_LIMIT)
    .map(fn => ({
      ...fn,
      reason: describeReason(fn)
    }));
  
  const avgComplexity = functionAnalyses.length > 0
    ? functionAnalyses.reduce((sum, fn) => sum + fn.complexity, 0) / functionAnalyses.length
    : 0;
  
  const score = calculateComplexityScore(functionAnalyses);
  
  return {
    score,
    averageComplexity: Math.round(avgComplexity * 100) / 100,
    functionCount: functionAnalyses.length,
    highComplexityFunctions,
    threshold: COMPLEXITY_THRESHOLD,
    nestingLimit: NESTING_LIMIT,
    functions: functionAnalyses
  };
}

function describeReason(fn) {
  const reasons = [];
  if (fn.complexity > COMPLEXITY_THRESHOLD) {
    reasons.push(`scores ${fn.complexity}, above the limit of ${COMPLEXITY_THRESHOLD}`);
  }
  if (fn.nesting > NESTING_LIMIT) {
    reasons.push(`nests ${fn.nesting} levels deep, above the limit of ${NESTING_LIMIT}`);
  }
  return reasons.join(' and ');
}

function extractFunctions(code) {
  const lines = code.split('\n');
  const functions = [];
  const functionRegex = /(?:function\s+(\w+)|(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>|\w+\s*=>))/g;
  let match;
  
  while ((match = functionRegex.exec(code)) !== null) {
    const name = match[1] || match[2];
    const startLine = code.substring(0, match.index).split('\n').length;
    const body = extractFunctionBody(code, match.index);
    const lineCount = body.split('\n').length;
    
    functions.push({ name, startLine, body, lineCount });
  }
  
  return functions;
}

function extractFunctionBody(code, startIndex) {
  let braceCount = 0;
  let started = false;
  let endIndex = startIndex;
  
  for (let i = startIndex; i < code.length; i++) {
    if (code[i] === '{') {
      braceCount++;
      started = true;
    } else if (code[i] === '}') {
      braceCount--;
      if (started && braceCount === 0) {
        endIndex = i + 1;
        break;
      }
    }
  }
  
  return code.substring(startIndex, endIndex);
}

function calculateComplexity(code) {
  let complexity = 1; // Base complexity
  
  // Decision points
  const decisionPatterns = [
    /\bif\b/g,
    /\belse\s+if\b/g,
    /\bfor\b/g,
    /\bwhile\b/g,
    /\bdo\b/g,
    /\bcase\b/g,
    /\?\s*[^?]/g,  // Ternary (not nullish coalescing)
    /&&/g,
    /\|\|/g
  ];
  
  decisionPatterns.forEach(pattern => {
    const matches = code.match(pattern);
    if (matches) {
      complexity += matches.length;
    }
  });
  
  // Subtract catch blocks (they don't add to complexity)
  const catchMatches = code.match(/\bcatch\b/g);
  if (catchMatches) {
    complexity -= catchMatches.length;
  }
  
  return Math.max(1, complexity);
}

// Brace depth at which a control structure sits. A flat if inside a function
// body is 1, an if inside that if is 2, and so on.
function calculateMaxNesting(code) {
  let depth = 0;
  let max = 0;
  const tokenPattern = /[{}]|\b(?:if|for|while|switch|do)\b/g;
  let match;

  while ((match = tokenPattern.exec(code)) !== null) {
    if (match[0] === '{') {
      depth += 1;
    } else if (match[0] === '}') {
      depth = Math.max(0, depth - 1);
    } else if (depth > max) {
      max = depth;
    }
  }

  return max;
}

function calculateComplexityScore(functions) {
  if (functions.length === 0) return 100;
  
  let penalty = 0;
  
  functions.forEach(fn => {
    const branches = fn.complexity ?? 1;
    const nesting = fn.nesting ?? 0;
    if (branches > COMPLEXITY_THRESHOLD) {
      penalty += (branches - COMPLEXITY_THRESHOLD) * 4;
    }
    if (nesting > NESTING_LIMIT) {
      penalty += (nesting - NESTING_LIMIT) * 6;
    }
  });
  
  return Math.max(0, Math.min(100, Math.round(100 - penalty)));
}

module.exports = {
  analyzeComplexity,
  calculateComplexity,
  calculateMaxNesting,
  COMPLEXITY_THRESHOLD,
  NESTING_LIMIT
};
