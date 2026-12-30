/**
 * Complete English translations for all curriculum structures, Advent Calendar days,
 * derivative rules, matching sets, drawing tasks, and step-by-step derivative rule tasks.
 * Keeps all German originals intact in data files while enabling instant EN <-> DE switching.
 */

export function translateDifficulty(diff, lang) {
  if (lang !== 'en') return diff;
  const map = {
    Leicht: 'Easy',
    Mittel: 'Medium',
    Schwer: 'Hard',
    'Leicht bis Schwer': 'Easy to Hard'
  };
  return map[diff] || diff;
}

const AREA_EN = {
  area1: {
    title: 'Match Function Graphs to Derivative Graphs',
    shortTitle: 'Graph Matching',
    description:
      'Analyze slope, extrema, and polynomial degree of quadratic and cubic functions and match complete sets of graphs to their corresponding derivatives.'
  },
  area2: {
    title: 'Sketch the Derivative Graph Yourself',
    shortTitle: 'Sketch Derivatives',
    description:
      "Sketch the shape of the derivative function f'(x) from a given graph f(x) using freehand drawing or draggable control points."
  },
  area3: {
    title: 'Identify & Apply Differentiation Rules Step by Step',
    shortTitle: 'Differentiation Rules',
    description:
      'First choose the best-suited main rule and then work through each calculation step yourself – from basic rules to the product, quotient, and chain rule.'
  }
};

export function localizeArea(area, lang) {
  if (!area || lang !== 'en') return area;
  const en = AREA_EN[area.id];
  if (!en) return { ...area, difficulty: translateDifficulty(area.difficulty, lang) };
  return {
    ...area,
    ...en,
    difficulty: translateDifficulty(area.difficulty, lang)
  };
}

const ADVENT_DAY_EN = {
  20: {
    title: 'Match Function Graphs',
    subtitle: 'Relationship between a function and its derivative',
    intro:
      'Match the four function graphs f₁ through f₄ with their corresponding derivative graphs A through D.',
    topicTag: 'Graph Matching'
  },
  21: {
    title: 'Sketch the Derivative Graph',
    subtitle: "From the shape of f(x) to sketching f'(x)",
    intro:
      "Using the given parabola f(x), sketch the graph of its derivative f'(x) directly in the coordinate system.",
    topicTag: 'Sketch Derivative'
  },
  22: {
    title: 'Find the Derivative – Part 1',
    subtitle: 'Which rule is best suited?',
    intro:
      "Analyze the function, choose the best-suited differentiation rule, and compute f'(x) step by step.",
    topicTag: 'Derivative I'
  },
  23: {
    title: 'Find the Derivative – Part 2',
    subtitle: 'Differentiate a composite product step by step',
    intro:
      'First recognize the outer structure of the function, select the best-suited rule, and compute the derivative step by step.',
    topicTag: 'Derivative II'
  },
  24: {
    title: 'Advent Finale: Find the Derivative',
    subtitle: 'The final challenge before the new year',
    intro:
      'Complete the last door of the year! Next, welcome 2027 and continue with the remaining exercises.',
    topicTag: 'Advent Finale'
  }
};

export function localizeAdventDay(dayObj, lang) {
  if (!dayObj || lang !== 'en') return dayObj;
  const en = ADVENT_DAY_EN[dayObj.day];
  return en ? { ...dayObj, ...en } : dayObj;
}

const RULE_META_EN = {
  konstantenregel: {
    label: 'Constant Rule',
    shortDesc: 'For functions with no dependence on x.'
  },
  potenzregel: {
    label: 'Power Rule',
    shortDesc: 'For powers of x with a fixed exponent.'
  },
  faktorregel: {
    label: 'Constant Multiple Rule',
    shortDesc: 'When a constant factor multiplies a term.'
  },
  summenregel: {
    label: 'Sum & Difference Rule',
    shortDesc: 'When multiple terms are added or subtracted.'
  },
  produktregel: {
    label: 'Product Rule',
    shortDesc: 'For products of two functions depending on x.'
  },
  quotientenregel: {
    label: 'Quotient Rule',
    shortDesc: 'For fractions with x in both numerator and denominator.'
  },
  kettenregel: {
    label: 'Chain Rule',
    shortDesc: 'For nested (composite) functions.'
  }
};

export function localizeRuleMeta(rule, lang) {
  if (!rule || lang !== 'en') return rule;
  const en = RULE_META_EN[rule.id];
  return en ? { ...rule, ...en } : rule;
}

const MATCHING_SET_EN = {
  'match-1': {
    title: 'Set 1: Quadratic & Cubic Basics',
    description:
      'Match the four function graphs f₁–f₄ to the four derivative graphs A–D. Pay attention to zero-slope extrema, increasing/decreasing intervals, and polynomial degree.',
    explanations: {
      'm1-1':
        "f₁(x) = x² is an upward-opening parabola with a minimum at x = 0. Therefore f₁'(x) = 2x is an increasing line through the origin.",
      'm1-2':
        "f₂(x) = 2x² − 4x + 1 has a minimum at x = 1. Its derivative f₂'(x) = 4x − 4 is a steeper line crossing zero at x = 1.",
      'm1-3':
        "f₃(x) = x³ increases everywhere (with a saddle point at x = 0). Thus f₃'(x) = 3x² is an upward-opening parabola touching the x-axis at x = 0.",
      'm1-4':
        "f₄(x) = x³ − 3x² + 2 has a maximum at x = 0 and a minimum at x = 2. Hence the parabola f₄'(x) = 3x² − 6x has zeros at x = 0 and x = 2."
    }
  },
  'match-2': {
    title: 'Set 2: Sign Changes & Reflected Parabolas',
    description:
      'Compare upward- and downward-opening parabolas as well as cubic functions with positive and negative leading coefficients.',
    explanations: {
      'm2-1':
        "f₁(x) = −x² + 2x + 1 opens downward with a maximum at x = 1. Its derivative f₁'(x) = −2x + 2 is a decreasing line with a zero at x = 1.",
      'm2-2':
        "f₂(x) = x² + 2x − 1 has a minimum at x = −1. Its derivative f₂'(x) = 2x + 2 is an increasing line crossing zero at x = −1.",
      'm2-3':
        "f₃(x) = −x³ + 3x has a minimum at x = −1 and a maximum at x = 1. Its derivative f₃'(x) = −3x² + 3 is a downward-opening parabola with zeros at ±1.",
      'm2-4':
        "f₄(x) = x³ − 3x + 1 has a maximum at x = −1 and a minimum at x = 1. Its derivative f₄'(x) = 3x² − 3 is an upward-opening parabola with zeros at ±1."
    }
  },
  'match-3': {
    title: 'Set 3: Shifted Extrema & Slope Profiles',
    description:
      'Analyze the exact x-coordinates of extrema and monotonicity to match all four graphs unambiguously.',
    explanations: {
      'm3-1':
        "f₁(x) = ½x² − 2x + 1 has a minimum at x = 2. Its derivative f₁'(x) = x − 2 rises gently with slope 1 and crosses zero at x = 2.",
      'm3-2':
        "f₂(x) = −1.5x² − 3x + 2 has a maximum at x = −1. Its derivative f₂'(x) = −3x − 3 falls steeply through its zero at x = −1.",
      'm3-3':
        "f₃(x) = ½x³ + 1.5x² − 1 has a maximum at x = −2 and a minimum at x = 0. The parabola f₃'(x) = 1.5x² + 3x crosses the x-axis at −2 and 0.",
      'm3-4':
        "f₄(x) = −½x³ + 1 decreases everywhere (saddle point at x = 0). Its derivative f₄'(x) = −1.5x² never rises above the x-axis and touches it at x = 0."
    }
  }
};

export function localizeMatchingSet(set, lang) {
  if (!set || lang !== 'en') return set;
  const en = MATCHING_SET_EN[set.id];
  if (!en) {
    return {
      ...set,
      difficulty: translateDifficulty(set.difficulty, lang)
    };
  }
  return {
    ...set,
    title: en.title,
    description: en.description,
    difficulty: translateDifficulty(set.difficulty, lang),
    items: (set.items || []).map((it) => ({
      ...it,
      explanation: en.explanations[it.id] || it.explanation
    }))
  };
}

const DRAWING_TASK_EN = {
  'draw-1': {
    title: 'Differentiate a Parabola: Sketch the Slope Graph',
    hint: "Tip: First locate the minimum of f(x) – that's where f'(x) crosses the x-axis. Then check where f(x) is decreasing and where it is increasing.",
    keyPoints: [
      "Extremum of f(x) → zero of f'(x)",
      'For a parabola, the slope changes at a constant rate',
      "Increasing region → f'(x) above the x-axis"
    ]
  }
};

export function localizeDrawingTask(task, lang) {
  if (!task || lang !== 'en') return task;
  const en = DRAWING_TASK_EN[task.id];
  return {
    ...task,
    ...(en || {}),
    difficulty: translateDifficulty(task.difficulty, lang)
  };
}

const RULE_TASK_EN = {
  'rule-factor-1': {
    title: 'Find the Derivative – Task 1',
    phaseAHint: 'Tip: A fixed number stands in front of the entire parenthesized expression as a multiplier.',
    steps: {
      s1: {
        title: 'Step 1: Handling the Constant Factor',
        prompt: 'What happens to the constant number 4 in front of the parentheses when differentiating?',
        options: {
          a: 'It disappears / becomes 0',
          b: 'It remains as a constant factor in front of the derivative',
          c: 'It is added to the derivative'
        },
        hint: 'Tip: Distinguish between a standalone additive constant (+ c) and a constant multiplier (c · g(x)).'
      },
      s2: {
        title: 'Step 2: Differentiate Inside the Parentheses',
        prompt: 'Differentiate the function g(x) = x³ + 2x inside the parentheses:',
        placeholder: 'Enter expression …',
        hint: 'Tip: Differentiate both terms inside the parentheses separately using the power rule.'
      },
      s3: {
        title: 'Step 3: Combine into Final Result',
        prompt: "Combine the constant factor and g'(x) into f'(x):",
        placeholder: 'Enter derivative …',
        hint: 'Tip: Multiply your entire result from Step 2 by the constant factor in front of the parentheses (keep parentheses or expand).'
      }
    }
  },
  'rule-sum-1': {
    title: 'Find the Derivative – Task 2',
    phaseAHint: 'Tip: Look at the operators between the individual terms – multiple terms are combined with plus and minus.',
    steps: {
      s1: {
        title: 'Step 1: Differentiate the First Two Terms Separately',
        prompt: 'Differentiate the first two terms individually (watch the sign on the second term!):',
        fields: {
          t1: { placeholder: '1st term derivative …' },
          t2: { placeholder: '2nd term derivative …' }
        },
        hint: 'Tip: Apply the power rule to each term separately and carry the minus sign in the second field.'
      },
      s2: {
        title: 'Step 2: Differentiate the Third Term',
        prompt: 'What is the derivative of the linear term 5x?',
        placeholder: 'Enter value or term …',
        hint: 'Tip: A linear term a·x has the same constant slope everywhere.'
      },
      s3: {
        title: 'Step 3: Assemble the Full Derivative',
        prompt: "Combine all three differentiated terms into f'(x):",
        placeholder: 'Enter full derivative …',
        hint: 'Tip: Join your three partial results from Steps 1 and 2 with their respective signs.'
      }
    }
  },
  'rule-product-1': {
    title: 'Find the Derivative – Task 3',
    phaseATitle: 'Phase A: Which rule is best suited (without expanding)?',
    phaseASubtitle:
      'Select the differentiation rule that is best suited for this function without expanding the parentheses first.',
    phaseAHint: 'Tip: Look at the outer operation connecting the two parenthesized expressions – do both parts contain x?',
    steps: {
      s1: {
        title: 'Step 1: Split the Function into u(x) and v(x)',
        prompt: 'Split f(x) = (x² + 3)(2x − 1) into the two factors u(x) and v(x):',
        fields: {
          u: { placeholder: 'Enter first factor …' },
          v: { placeholder: 'Enter second factor …' }
        },
        hint: 'Tip: Take the first parenthesized expression as u(x) and the second as v(x).'
      },
      s2: {
        title: 'Step 2: Differentiate Each Factor',
        prompt: "Now compute the derivatives u'(x) and v'(x):",
        fields: {
          du: { placeholder: "Enter u'(x) …" },
          dv: { placeholder: "Enter v'(x) …" }
        },
        hint: 'Tip: Differentiate u(x) and v(x) separately – remember that additive constants drop out.'
      },
      s3: {
        title: 'Step 3: Choose the Matching Formula',
        prompt: "How are u, v, u', and v' correctly combined?",
        options: {
          a: 'Product of both derivatives',
          b: 'Sum of the mixed products',
          c: 'Difference of the mixed products'
        },
        hint: 'Tip: In the product rule, differentiate one factor while keeping the other unchanged, then add both products.'
      },
      s4: {
        title: 'Step 4: Substitute Components (and Optionally Simplify)',
        prompt: "Substitute u, v, u', and v' into the formula (simplified or unsimplified):",
        placeholder: 'Enter derivative …',
        hint: "Tip: Plug your expressions from Steps 1 and 2 into u'·v + u·v' and don't forget parentheses around sums."
      }
    }
  },
  'rule-quotient-1': {
    title: 'Find the Derivative – Task 4',
    phaseAHint: 'Tip: Look at the overall structure – this is a fraction where x appears in both the numerator and the denominator.',
    steps: {
      s1: {
        title: 'Step 1: Identify Numerator u(x) and Denominator v(x)',
        prompt: 'Enter the numerator u(x) and denominator v(x):',
        fields: {
          u: { placeholder: 'Enter numerator …' },
          v: { placeholder: 'Enter denominator …' }
        },
        hint: 'Tip: u(x) is above the fraction bar and v(x) is below it.'
      },
      s2: {
        title: 'Step 2: Differentiate Numerator & Denominator',
        prompt: "Compute u'(x) and v'(x):",
        fields: {
          du: { placeholder: "Enter u'(x) …" },
          dv: { placeholder: "Enter v'(x) …" }
        },
        hint: 'Tip: Differentiate numerator and denominator separately using the power and constant rules.'
      },
      s3: {
        title: 'Step 3: Choose the Matching Formula',
        prompt: 'Watch the sign in the numerator and the power in the denominator – which formula is right?',
        options: {
          a: 'Minus in numerator, denominator squared',
          b: 'Plus in numerator, denominator squared',
          c: 'Minus in numerator, denominator not squared'
        },
        hint: 'Tip: Unlike the product rule, the numerator uses subtraction and the original denominator is squared.'
      },
      s4: {
        title: 'Step 4: Substitute Components',
        prompt: "Enter the complete derivative f'(x) (simplified or directly substituted):",
        placeholder: 'Enter fraction …',
        hint: 'Tip: Put the entire numerator in parentheses before dividing by the squared denominator: ( ... ) / ( ... )^2.'
      }
    }
  },
  'rule-chain-1': {
    title: 'Find the Derivative – Task 5',
    phaseAHint: 'Tip: An entire expression containing x sits inside a power – two functions are nested inside each other.',
    steps: {
      s1: {
        title: 'Step 1: Identify the Inner Function u(x)',
        prompt: 'What is the inner function u(x) inside the parentheses?',
        placeholder: 'Enter inner function …',
        hint: 'Tip: Look closely at which expression inside the parentheses is evaluated first.'
      },
      s2: {
        title: 'Step 2: State the Outer Function g(u)',
        prompt: 'What is the outer function g(u) in terms of u?',
        placeholder: 'Enter outer function with u …',
        hint: 'Tip: Mentally replace the entire expression inside the parentheses with the letter u.'
      },
      s3: {
        title: 'Step 3: Compute Outer & Inner Derivatives',
        prompt: 'Differentiate g(u) with respect to u and u(x) with respect to x:',
        fields: {
          dg: { placeholder: "Enter g'(u) …" },
          du: { placeholder: "Enter u'(x) …" }
        },
        hint: 'Tip: Apply the power rule to variable u on the left and to your expression u(x) on the right.'
      },
      s4: {
        title: 'Step 4: Combine into Final Result',
        prompt: "Multiply g'(u(x)) · u'(x) and substitute u(x) back in:",
        placeholder: 'Enter derivative …',
        hint: 'Tip: Substitute the original parenthesized expression back in for u and remember to multiply by the inner derivative.'
      }
    }
  },
  'rule-exp-1': {
    title: 'Find the Derivative – Task 6',
    phaseAHint: 'Tip: The term 2x sits as an inner function in the exponent of the exponential function – two functions are nested.',
    steps: {
      s1: {
        title: 'Step 1: Identify the Inner Function in the Exponent',
        prompt: 'What is the inner function u(x) in the exponent?',
        placeholder: 'Enter exponent …',
        hint: 'Tip: Read off the term written up in the exponent of e.'
      },
      s2: {
        title: 'Step 2: Compute the Inner Derivative',
        prompt: 'Differentiate the inner function u(x):',
        placeholder: "Enter u'(x) …",
        hint: 'Tip: Determine the slope of the linear exponent.'
      },
      s3: {
        title: 'Step 3: Assemble the Derivative',
        prompt: "Combine the outer and inner derivatives into f'(x):",
        placeholder: 'Enter derivative …',
        hint: 'Tip: The exponential function reproduces itself when differentiated and is multiplied by the inner derivative.'
      }
    }
  },
  'rule-trig-1': {
    title: 'Find the Derivative – Task 7',
    phaseAHint: 'Tip: The linear term 2x sits inside the sine function – two functions are nested inside each other.',
    steps: {
      s1: {
        title: 'Step 1: Find the Outer Base Derivative',
        prompt: "What is the derivative of the outer sine function (sin(u))'?",
        options: {
          a: 'cos(u)',
          b: '−cos(u)',
          c: '−sin(u)'
        },
        hint: 'Tip: Think about the slope of the sine curve at x = 0: it rises with slope +1.'
      },
      s2: {
        title: 'Step 2: Compute the Inner Derivative',
        prompt: 'Differentiate the inner argument u(x) = 2x:',
        placeholder: "Enter u'(x) …",
        hint: 'Tip: Determine the derivative of the linear term inside the parentheses.'
      },
      s3: {
        title: 'Step 3: Combine into Final Result',
        prompt: "Combine the outer and inner derivatives into f'(x):",
        placeholder: 'Enter derivative …',
        hint: 'Tip: Keep the inner argument inside the parentheses and multiply the expression by the inner derivative.'
      }
    }
  },
  'rule-mixed-2': {
    title: 'Find the Derivative – Task 8 (Finale)',
    phaseAHint: 'Tip: Look at the outer operation between the parenthesized term and the exponential function – both depend on x.',
    steps: {
      s1: {
        title: 'Step 1: Split into Factors',
        prompt: 'Identify the two factors u(x) and v(x):',
        fields: {
          u: { placeholder: 'Enter first factor …' },
          v: { placeholder: 'Enter second factor …' }
        },
        hint: 'Tip: Split the function right at the multiplication sign into the first and second factor.'
      },
      s2: {
        title: 'Step 2: Differentiate Both Factors',
        prompt: "Compute u'(x) and v'(x):",
        fields: {
          du: { placeholder: "Enter u'(x) …" },
          dv: { placeholder: "Enter v'(x) …" }
        },
        hint: 'Tip: Differentiate the linear expression and the natural exponential function separately.'
      },
      s3: {
        title: 'Step 3: Assemble the Result',
        prompt: "Substitute into u'(x)·v(x) + u(x)·v'(x) (simplified or expanded):",
        placeholder: 'Enter derivative …',
        hint: 'Tip: Multiply each factor’s derivative by the other unchanged factor and add both products.'
      }
    }
  }
};

export function localizeRuleTask(task, lang) {
  if (!task || lang !== 'en') return task;
  const en = RULE_TASK_EN[task.id];
  if (!en) {
    return {
      ...task,
      difficulty: translateDifficulty(task.difficulty, lang)
    };
  }
  return {
    ...task,
    title: en.title,
    difficulty: translateDifficulty(task.difficulty, lang),
    phaseATitle: en.phaseATitle || task.phaseATitle,
    phaseASubtitle: en.phaseASubtitle || task.phaseASubtitle,
    phaseAHint: en.phaseAHint,
    steps: (task.steps || []).map((step) => {
      const sEn = en.steps?.[step.id];
      if (!sEn) return step;
      return {
        ...step,
        title: sEn.title || step.title,
        prompt: sEn.prompt || step.prompt,
        placeholder: sEn.placeholder || step.placeholder,
        hint: sEn.hint || step.hint,
        options: step.options
          ? step.options.map((opt) => ({
              ...opt,
              label: sEn.options?.[opt.id] || opt.label
            }))
          : undefined,
        fields: step.fields
          ? step.fields.map((f) => ({
              ...f,
              placeholder: sEn.fields?.[f.key]?.placeholder || f.placeholder
            }))
          : undefined
      };
    })
  };
}

export function localizeCoreTaskTitle(task, lang) {
  if (!task || lang !== 'en') return task?.title || '';
  if (task.kind === 'matching') return MATCHING_SET_EN[task.id]?.title || task.title;
  if (task.kind === 'drawing') return DRAWING_TASK_EN[task.id]?.title || task.title;
  if (task.kind === 'rule') return RULE_TASK_EN[task.id]?.title || task.title;
  return task.title;
}
