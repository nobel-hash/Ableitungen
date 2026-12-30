/**
 * Aufgabenbereich 3: Ableitungsregeln erkennen und Schritt für Schritt anwenden.
 * Enthält alle 7 Ableitungsregeln (OHNE Logarithmus- oder Arkusfunktionen;
 * zusammengesetzte e- und Sinus-/Kosinusfunktionen fallen unter die Kettenregel).
 *
 * Alle Überschriften, Platzhalter und Fehlermeldungen sind bewusst spoilerfrei gestaltet
 * und geben ausschließlich methodische Tipps statt fertiger Lösungen.
 */

export const DERIVATIVE_RULES = [
  {
    id: 'konstantenregel',
    label: 'Konstantenregel',
    formulaTex: "(c)' = 0",
    shortDesc: 'Für Funktionen ohne Abhängigkeit von x.'
  },
  {
    id: 'potenzregel',
    label: 'Potenzregel',
    formulaTex: "(x^n)' = n \\cdot x^{n-1}",
    shortDesc: 'Für Potenzen von x mit festem Exponenten.'
  },
  {
    id: 'faktorregel',
    label: 'Faktorregel',
    formulaTex: "(c \\cdot g(x))' = c \\cdot g'(x)",
    shortDesc: 'Wenn ein konstanter Faktor vor einem Term steht.'
  },
  {
    id: 'summenregel',
    label: 'Summen- und Differenzregel',
    formulaTex: "(g(x) \\pm h(x))' = g'(x) \\pm h'(x)",
    shortDesc: 'Wenn mehrere Terme addiert oder subtrahiert werden.'
  },
  {
    id: 'produktregel',
    label: 'Produktregel',
    formulaTex: "(u \\cdot v)' = u' \\cdot v + u \\cdot v'",
    shortDesc: 'Für Produkte aus zwei von x abhängigen Funktionen.'
  },
  {
    id: 'quotientenregel',
    label: 'Quotientenregel',
    formulaTex: "\\left(\\frac{u}{v}\\right)' = \\frac{u' \\cdot v - u \\cdot v'}{v^2}",
    shortDesc: 'Für Brüche mit x im Zähler und im Nenner.'
  },
  {
    id: 'kettenregel',
    label: 'Kettenregel',
    formulaTex: "(g(u(x)))' = g'(u(x)) \\cdot u'(x)",
    shortDesc: 'Für ineinander verschachtelte (verkettete) Funktionen.'
  }
];

export function getRuleMeta(ruleId) {
  return DERIVATIVE_RULES.find((r) => r.id === ruleId) || DERIVATIVE_RULES[0];
}

/**
 * 8 kuratierte Aufgaben für Aufgabenbereich 3 (= 28 Punkte).
 * Neutral betitelt, spoilerfreie Platzhalter und rein methodische Tipps.
 */
export const CURATED_RULE_TASKS = [
  // 1. Faktorregel
  {
    id: 'rule-factor-1',
    title: 'Ableitung bestimmen – Aufgabe 1',
    difficulty: 'Leicht',
    maxPoints: 3,
    primaryRuleId: 'faktorregel',
    secondaryRuleIds: ['summenregel', 'potenzregel'],
    functionTex: 'f(x) = 4 \\cdot (x^3 + 2x)',
    functionPlain: 'f(x) = 4 · (x^3 + 2x)',
    finalAnswerExpr: '4*(3*x^2 + 2)',
    finalAnswerTex: "f'(x) = 4 \\cdot (3x^2 + 2) = 12x^2 + 8",
    phaseAHint: 'Tipp: Vor dem gesamten Klammerausdruck steht eine feste Zahl als Multiplikator.',
    steps: [
      {
        id: 's1',
        type: 'choice',
        title: 'Schritt 1: Umgang mit dem Vorfaktor',
        prompt: 'Was passiert beim Ableiten mit der konstanten Zahl 4 vor der Klammer?',
        points: 2,
        options: [
          { id: 'a', label: 'Sie fällt weg bzw. wird zu 0', tex: '4 \\rightarrow 0' },
          { id: 'b', label: 'Sie bleibt als konstanter Faktor vor der Ableitung erhalten', tex: '4 \\cdot (\\dots)\'' },
          { id: 'c', label: 'Sie wird zur Ableitung addiert', tex: '4 + (\\dots)\'' }
        ],
        correctOptionId: 'b',
        hint: 'Tipp: Unterscheide zwischen einer allein stehenden Konstanten (+ c) und einem konstanten Vorfaktor (c · g(x)).'
      },
      {
        id: 's2',
        type: 'math-input',
        title: 'Schritt 2: Klammerinhalt ableiten',
        prompt: 'Leite die Funktion g(x) = x³ + 2x innerhalb der Klammer ab:',
        points: 2,
        prefix: "g'(x) =",
        placeholder: 'Term eingeben …',
        expectedExpr: '3*x^2 + 2',
        hint: 'Tipp: Leite beide Summanden in der Klammer einzeln ab (Potenzregel auf jeden Term anwenden).'
      },
      {
        id: 's3',
        type: 'math-input',
        title: 'Schritt 3: Ergebnis zusammensetzen',
        prompt: 'Setze den konstanten Vorfaktor und g\'(x) zu f\'(x) zusammen:',
        points: 2,
        prefix: "f'(x) =",
        placeholder: 'Ableitung eingeben …',
        expectedExpr: '12*x^2 + 8',
        hint: 'Tipp: Multipliziere dein Ergebnis aus Schritt 2 vollständig mit dem Vorfaktor vor der Klammer (Klammer setzen oder ausmultiplizieren).'
      }
    ]
  },

  // 2. Summen- und Differenzregel (auch Tag 22)
  {
    id: 'rule-sum-1',
    title: 'Ableitung bestimmen – Aufgabe 2',
    difficulty: 'Leicht',
    maxPoints: 3,
    primaryRuleId: 'summenregel',
    secondaryRuleIds: ['potenzregel'],
    functionTex: 'f(x) = 3x^4 - 2x^2 + 5x',
    functionPlain: 'f(x) = 3x^4 - 2x^2 + 5x',
    finalAnswerExpr: '12*x^3 - 4*x + 5',
    finalAnswerTex: "f'(x) = 12x^3 - 4x + 5",
    phaseAHint: 'Tipp: Achte auf die Rechenzeichen zwischen den einzelnen Termen – hier werden mehrere Bestandteile mit Plus und Minus verknüpft.',
    steps: [
      {
        id: 's1',
        type: 'dual-input',
        title: 'Schritt 1: Erste beiden Terme einzeln ableiten',
        prompt: 'Leite die ersten beiden Bestandteile separat ab (Vorzeichen beim zweiten Term beachten!):',
        points: 2,
        fields: [
          { key: 't1', prefix: '(3x⁴)\' =', placeholder: '1. Teilableitung …', expectedExpr: '12*x^3' },
          { key: 't2', prefix: '(−2x²)\' =', placeholder: '2. Teilableitung …', expectedExpr: '-4*x' }
        ],
        hint: 'Tipp: Wende auf jeden Term einzeln die Potenzregel an und nimm das Minuszeichen im zweiten Feld mit.'
      },
      {
        id: 's2',
        type: 'math-input',
        title: 'Schritt 2: Dritten Term ableiten',
        prompt: 'Wie lautet die Ableitung des linearen Terms 5x?',
        points: 1,
        prefix: "(5x)' =",
        placeholder: 'Zahlenwert oder Term …',
        expectedExpr: '5',
        hint: 'Tipp: Ein linearer Term a·x hat überall dieselbe konstante Steigung.'
      },
      {
        id: 's3',
        type: 'math-input',
        title: 'Schritt 3: Gesamtableitung zusammensetzen',
        prompt: 'Fasse alle drei abgeleiteten Terme zu f\'(x) zusammen:',
        points: 2,
        prefix: "f'(x) =",
        placeholder: 'Gesamtableitung eingeben …',
        expectedExpr: '12*x^3 - 4*x + 5',
        hint: 'Tipp: Verbinde deine drei Einzelergebnisse aus Schritt 1 und 2 mit den passenden Vorzeichen.'
      }
    ]
  },

  // 3. Produktregel (auch Tag 23)
  {
    id: 'rule-product-1',
    title: 'Ableitung bestimmen – Aufgabe 3',
    difficulty: 'Mittel',
    maxPoints: 4,
    primaryRuleId: 'produktregel',
    secondaryRuleIds: ['summenregel', 'potenzregel'],
    functionTex: 'f(x) = (x^2 + 3)(2x - 1)',
    functionPlain: 'f(x) = (x^2 + 3)(2x - 1)',
    finalAnswerExpr: '2*x*(2*x - 1) + 2*(x^2 + 3)',
    finalAnswerTex: "f'(x) = 2x(2x - 1) + 2(x^2 + 3) = 6x^2 - 2x + 6",
    phaseATitle: 'Phase A: Welche Regel ist am besten geeignet (ohne Ausmultiplizieren)?',
    phaseASubtitle:
      'Wähle die Ableitungsregel aus, die für diese Funktion ohne vorheriges Ausmultiplizieren am besten geeignet ist.',
    phaseAHint: 'Tipp: Betrachte die äußere Verknüpfung zwischen den beiden Klammern – enthalten beide Teile die Variable x?',
    steps: [
      {
        id: 's1',
        type: 'dual-input',
        title: 'Schritt 1: Funktion in u(x) und v(x) aufteilen',
        prompt: 'Zerlege f(x) = (x² + 3)(2x − 1) in die beiden Faktoren u(x) und v(x):',
        points: 2,
        fields: [
          { key: 'u', prefix: 'u(x) =', placeholder: 'Ersten Faktor eingeben …', expectedExpr: 'x^2 + 3' },
          { key: 'v', prefix: 'v(x) =', placeholder: 'Zweiten Faktor eingeben …', expectedExpr: '2*x - 1' }
        ],
        hint: 'Tipp: Übernimm den Inhalt der ersten Klammer als u(x) und den Inhalt der zweiten Klammer als v(x).'
      },
      {
        id: 's2',
        type: 'dual-input',
        title: 'Schritt 2: Einzelfunktionen ableiten',
        prompt: 'Bestimme nun die Ableitungen u\'(x) und v\'(x):',
        points: 2,
        fields: [
          { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: '2*x' },
          { key: 'dv', prefix: "v'(x) =", placeholder: "v'(x) eingeben …", expectedExpr: '2' }
        ],
        hint: 'Tipp: Leite u(x) und v(x) getrennt ab – denke daran, dass additive Konstanten beim Ableiten wegfallen.'
      },
      {
        id: 's3',
        type: 'choice',
        title: 'Schritt 3: Passende Formel wählen',
        prompt: 'Wie werden u, v, u\' und v\' korrekt miteinander verknüpft?',
        points: 1,
        options: [
          { id: 'a', label: 'Produkt der beiden Ableitungen', tex: "f'(x) = u'(x) \\cdot v'(x)" },
          { id: 'b', label: 'Summe der gemischten Produkte', tex: "f'(x) = u'(x) \\cdot v(x) + u(x) \\cdot v'(x)" },
          { id: 'c', label: 'Differenz der gemischten Produkte', tex: "f'(x) = u'(x) \\cdot v(x) - u(x) \\cdot v'(x)" }
        ],
        correctOptionId: 'b',
        hint: 'Tipp: Bei der Produktregel wird jeweils ein Faktor abgeleitet und der andere unverändert gelassen – beide Produkte werden addiert.'
      },
      {
        id: 's4',
        type: 'math-input',
        title: 'Schritt 4: Bestandteile einsetzen (und optional vereinfachen)',
        prompt: 'Setze u, v, u\' und v\' in die Formel ein (vereinfacht oder unvereinfacht):',
        points: 3,
        prefix: "f'(x) =",
        placeholder: 'Ableitung eingeben …',
        expectedExpr: '6*x^2 - 2*x + 6',
        hint: 'Tipp: Setze deine Terme aus Schritt 1 und 2 in u\'·v + u·v\' ein und vergiss die Klammern um Summen nicht.'
      }
    ]
  },

  // 4. Quotientenregel
  {
    id: 'rule-quotient-1',
    title: 'Ableitung bestimmen – Aufgabe 4',
    difficulty: 'Schwer',
    maxPoints: 4,
    primaryRuleId: 'quotientenregel',
    secondaryRuleIds: ['summenregel', 'potenzregel'],
    functionTex: 'f(x) = \\frac{x^2 + 1}{2x - 1}',
    functionPlain: 'f(x) = (x^2 + 1) / (2x - 1)',
    finalAnswerExpr: '(2*x*(2*x - 1) - 2*(x^2 + 1)) / (2*x - 1)^2',
    finalAnswerTex: "f'(x) = \\frac{2x(2x - 1) - 2(x^2 + 1)}{(2x - 1)^2} = \\frac{2x^2 - 2x - 2}{(2x - 1)^2}",
    phaseAHint: 'Tipp: Schau dir die Gesamtstruktur an – hier steht ein Bruch, bei dem x sowohl oben als auch unten auftritt.',
    steps: [
      {
        id: 's1',
        type: 'dual-input',
        title: 'Schritt 1: Zähler u(x) und Nenner v(x) bestimmen',
        prompt: 'Gib Zähler u(x) und Nenner v(x) an:',
        points: 2,
        fields: [
          { key: 'u', prefix: 'u(x) =', placeholder: 'Zähler eingeben …', expectedExpr: 'x^2 + 1' },
          { key: 'v', prefix: 'v(x) =', placeholder: 'Nenner eingeben …', expectedExpr: '2*x - 1' }
        ],
        hint: 'Tipp: u(x) steht über dem Bruchstrich, v(x) darunter.'
      },
      {
        id: 's2',
        type: 'dual-input',
        title: 'Schritt 2: Zähler und Nenner ableiten',
        prompt: 'Berechne u\'(x) und v\'(x):',
        points: 2,
        fields: [
          { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: '2*x' },
          { key: 'dv', prefix: "v'(x) =", placeholder: "v'(x) eingeben …", expectedExpr: '2' }
        ],
        hint: 'Tipp: Leite Zähler und Nenner getrennt mit Potenz- und Konstantenregel ab.'
      },
      {
        id: 's3',
        type: 'choice',
        title: 'Schritt 3: Passende Formel wählen',
        prompt: 'Achte auf das Vorzeichen im Zähler und die Potenz im Nenner – welche Formel stimmt?',
        points: 2,
        options: [
          {
            id: 'a',
            label: 'Minus im Zähler, Nenner quadriert',
            tex: "f'(x) = \\frac{u'(x) \\cdot v(x) - u(x) \\cdot v'(x)}{(v(x))^2}"
          },
          {
            id: 'b',
            label: 'Plus im Zähler, Nenner quadriert',
            tex: "f'(x) = \\frac{u'(x) \\cdot v(x) + u(x) \\cdot v'(x)}{(v(x))^2}"
          },
          {
            id: 'c',
            label: 'Minus im Zähler, Nenner nicht quadriert',
            tex: "f'(x) = \\frac{u'(x) \\cdot v(x) - u(x) \\cdot v'(x)}{v(x)}"
          }
        ],
        correctOptionId: 'a',
        hint: 'Tipp: Anders als bei der Produktregel wird im Zähler subtrahiert, und der ursprüngliche Nenner wird quadriert.'
      },
      {
        id: 's4',
        type: 'math-input',
        title: 'Schritt 4: Bestandteile einsetzen',
        prompt: 'Gib die vollständige Ableitung f\'(x) ein (vereinfacht oder direkt eingesetzt):',
        points: 3,
        prefix: "f'(x) =",
        placeholder: 'Bruchterm eingeben …',
        expectedExpr: '(2*x^2 - 2*x - 2) / (2*x - 1)^2',
        hint: 'Tipp: Setze den gesamten Zähler in Klammern, bevor du durch den quadrierten Nenner teilst: ( ... ) / ( ... )^2.'
      }
    ]
  },

  // 5. Kettenregel (auch Tag 24)
  {
    id: 'rule-chain-1',
    title: 'Ableitung bestimmen – Aufgabe 5',
    difficulty: 'Mittel',
    maxPoints: 4,
    primaryRuleId: 'kettenregel',
    secondaryRuleIds: ['potenzregel'],
    functionTex: 'f(x) = (3x^2 + 2)^4',
    functionPlain: 'f(x) = (3x^2 + 2)^4',
    finalAnswerExpr: '4*(3*x^2 + 2)^3 * 6*x',
    finalAnswerTex: "f'(x) = 4(3x^2 + 2)^3 \\cdot 6x = 24x(3x^2 + 2)^3",
    phaseAHint: 'Tipp: Hier steckt ein ganzer Ausdruck mit x im Inneren einer Potenz – zwei Funktionen sind ineinander verschachtelt.',
    steps: [
      {
        id: 's1',
        type: 'math-input',
        title: 'Schritt 1: Innere Funktion u(x) bestimmen',
        prompt: 'Was ist die innere Funktion u(x) innerhalb der Klammer?',
        points: 2,
        prefix: 'u(x) =',
        placeholder: 'Innere Funktion eingeben …',
        expectedExpr: '3*x^2 + 2',
        hint: 'Tipp: Schau dir genau an, welcher Ausdruck innerhalb der Klammer zuerst berechnet wird.'
      },
      {
        id: 's2',
        type: 'math-input',
        title: 'Schritt 2: Äußere Funktion g(u) angeben',
        prompt: 'Wie lautet die äußere Funktion g(u) in Abhängigkeit von u?',
        points: 1,
        variable: 'u',
        prefix: 'g(u) =',
        placeholder: 'Äußere Funktion mit u eingeben …',
        expectedExpr: 'u^4',
        hint: 'Tipp: Ersetze den gesamten Klammerinhalt gedanklich durch den Buchstaben u.'
      },
      {
        id: 's3',
        type: 'dual-input',
        title: 'Schritt 3: Äußere und innere Ableitung bestimmen',
        prompt: 'Leite g(u) nach u und u(x) nach x ab:',
        points: 2,
        fields: [
          { key: 'dg', prefix: "g'(u) =", placeholder: "g'(u) eingeben …", expectedExpr: '4*u^3', variable: 'u' },
          { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: '6*x', variable: 'x' }
        ],
        hint: 'Tipp: Wende links die Potenzregel auf die Variable u an und rechts auf deinen Term u(x).'
      },
      {
        id: 's4',
        type: 'math-input',
        title: 'Schritt 4: Ergebnis zusammensetzen',
        prompt: 'Multipliziere g\'(u(x)) · u\'(x) und setze u(x) wieder ein:',
        points: 3,
        prefix: "f'(x) =",
        placeholder: 'Ableitung eingeben …',
        expectedExpr: '24*x*(3*x^2 + 2)^3',
        hint: 'Tipp: Setze für u wieder die ursprüngliche Klammer ein und vergiss nicht, mit der inneren Ableitung zu multiplizieren.'
      }
    ]
  },

  // 6. Exponentialfunktion (Kettenregel)
  {
    id: 'rule-exp-1',
    title: 'Ableitung bestimmen – Aufgabe 6',
    difficulty: 'Mittel',
    maxPoints: 3,
    primaryRuleId: 'kettenregel',
    secondaryRuleIds: [],
    functionTex: 'f(x) = e^{2x}',
    functionPlain: 'f(x) = e^(2x)',
    finalAnswerExpr: '2*exp(2*x)',
    finalAnswerTex: "f'(x) = 2e^{2x}",
    phaseAHint: 'Tipp: Hier steht der Term 2x als innere Funktion im Exponenten der e-Funktion – zwei Funktionen sind ineinander verschachtelt.',
    steps: [
      {
        id: 's1',
        type: 'math-input',
        title: 'Schritt 1: Innere Funktion im Exponenten erkennen',
        prompt: 'Wie lautet die innere Funktion u(x) im Exponenten?',
        points: 2,
        prefix: 'u(x) =',
        placeholder: 'Exponent eingeben …',
        expectedExpr: '2*x',
        hint: 'Tipp: Lies den Term ab, der oben im Exponenten von e steht.'
      },
      {
        id: 's2',
        type: 'math-input',
        title: 'Schritt 2: Innere Ableitung bestimmen',
        prompt: 'Leite die innere Funktion u(x) ab:',
        points: 2,
        prefix: "u'(x) =",
        placeholder: "u'(x) eingeben …",
        expectedExpr: '2',
        hint: 'Tipp: Bestimme die Steigung des linearen Exponenten.'
      },
      {
        id: 's3',
        type: 'math-input',
        title: 'Schritt 3: Ableitung zusammensetzen',
        prompt: 'Setze äußere und innere Ableitung zu f\'(x) zusammen:',
        points: 2,
        prefix: "f'(x) =",
        placeholder: 'Ableitung eingeben …',
        expectedExpr: '2*exp(2*x)',
        hint: 'Tipp: Die e-Funktion reproduziert sich beim Ableiten selbst und wird zusätzlich mit der inneren Ableitung multipliziert.'
      }
    ]
  },

  // 7. Trigonometrische Funktion (Kettenregel)
  {
    id: 'rule-trig-1',
    title: 'Ableitung bestimmen – Aufgabe 7',
    difficulty: 'Mittel',
    maxPoints: 3,
    primaryRuleId: 'kettenregel',
    secondaryRuleIds: [],
    functionTex: 'f(x) = \\sin(2x)',
    functionPlain: 'f(x) = sin(2x)',
    finalAnswerExpr: '2*cos(2*x)',
    finalAnswerTex: "f'(x) = 2\\cos(2x)",
    phaseAHint: 'Tipp: Hier steht der lineare Term 2x im Inneren der Sinusfunktion – zwei Funktionen sind ineinander verschachtelt.',
    steps: [
      {
        id: 's1',
        type: 'choice',
        title: 'Schritt 1: Äußere Grundableitung bestimmen',
        prompt: 'Was ist die Ableitung der äußeren Sinusfunktion (sin(u))\'?',
        points: 2,
        options: [
          { id: 'a', label: 'cos(u)', tex: '\\cos(u)' },
          { id: 'b', label: '−cos(u)', tex: '-\\cos(u)' },
          { id: 'c', label: '−sin(u)', tex: '-\\sin(u)' }
        ],
        correctOptionId: 'a',
        hint: 'Tipp: Überlege dir die Steigung der Sinuskurve bei x = 0: Dort steigt sie mit Steigung +1.'
      },
      {
        id: 's2',
        type: 'math-input',
        title: 'Schritt 2: Innere Ableitung bestimmen',
        prompt: 'Leite das innere Argument u(x) = 2x ab:',
        points: 2,
        prefix: "u'(x) =",
        placeholder: "u'(x) eingeben …",
        expectedExpr: '2',
        hint: 'Tipp: Bestimme die Ableitung des linearen Terms innerhalb der Klammer.'
      },
      {
        id: 's3',
        type: 'math-input',
        title: 'Schritt 3: Ergebnis zusammensetzen',
        prompt: 'Kombiniere äußere und innere Ableitung zu f\'(x):',
        points: 2,
        prefix: "f'(x) =",
        placeholder: 'Ableitung eingeben …',
        expectedExpr: '2*cos(2*x)',
        hint: 'Tipp: Behalte das innere Argument in der Klammer bei und multipliziere den Ausdruck mit der inneren Ableitung.'
      }
    ]
  },

  // 8. Gemischte Finalaufgabe (Bereich 3 Schwer: Produktregel mit e-Funktion)
  {
    id: 'rule-mixed-2',
    title: 'Ableitung bestimmen – Aufgabe 8 (Finale)',
    difficulty: 'Schwer',
    maxPoints: 4,
    primaryRuleId: 'produktregel',
    secondaryRuleIds: [],
    functionTex: 'f(x) = (2x + 1) \\cdot e^x',
    functionPlain: 'f(x) = (2x + 1) * e^x',
    finalAnswerExpr: '2*exp(x) + (2*x + 1)*exp(x)',
    finalAnswerTex: "f'(x) = 2e^x + (2x + 1)e^x = (2x + 3)e^x",
    phaseAHint: 'Tipp: Schau auf die äußere Verknüpfung zwischen dem Klammerterm und der e-Funktion – beide hängen von x ab.',
    steps: [
      {
        id: 's1',
        type: 'dual-input',
        title: 'Schritt 1: Faktoren aufteilen',
        prompt: 'Bestimme die beiden Faktoren u(x) und v(x):',
        points: 2,
        fields: [
          { key: 'u', prefix: 'u(x) =', placeholder: 'Ersten Faktor eingeben …', expectedExpr: '2*x + 1' },
          { key: 'v', prefix: 'v(x) =', placeholder: 'Zweiten Faktor eingeben …', expectedExpr: 'exp(x)' }
        ],
        hint: 'Tipp: Trenne die Funktion genau am Malpunkt in den ersten und zweiten Faktor auf.'
      },
      {
        id: 's2',
        type: 'dual-input',
        title: 'Schritt 2: Beide Faktoren ableiten',
        prompt: 'Berechne u\'(x) und v\'(x):',
        points: 2,
        fields: [
          { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: '2' },
          { key: 'dv', prefix: "v'(x) =", placeholder: "v'(x) eingeben …", expectedExpr: 'exp(x)' }
        ],
        hint: 'Tipp: Leite den linearen Ausdruck und die natürliche Exponentialfunktion getrennt ab.'
      },
      {
        id: 's3',
        type: 'math-input',
        title: 'Schritt 3: Ergebnis zusammensetzen',
        prompt: 'Setze in u\'(x)·v(x) + u(x)·v\'(x) ein (vereinfacht oder ausformuliert):',
        points: 3,
        prefix: "f'(x) =",
        placeholder: 'Ableitung eingeben …',
        expectedExpr: '(2*x + 3)*exp(x)',
        hint: 'Tipp: Multipliziere jeweils die Ableitung des einen Faktors mit dem anderen Faktor und addiere beide Produkte.'
      }
    ]
  }
];

export function getRuleTaskMaxPoints(task) {
  if (task && Number.isFinite(task.maxPoints) && task.maxPoints > 0) {
    return task.maxPoints;
  }
  return 3;
}

// ===========================================================================
// PROCEDURAL TASK GENERATOR FOR ALL 7 DERIVATIVE RULES (LEICHT / MITTEL / SCHWER)
// ===========================================================================
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickDifferent(arr, avoid) {
  const filtered = arr.filter((v) => v !== avoid);
  return filtered[Math.floor(Math.random() * filtered.length)] ?? arr[0];
}

export function generateRandomRuleTask(ruleId = 'auto', difficulty = 'Mittel', prevSignature = '') {
  const chosenRule =
    ruleId === 'auto'
      ? pickDifferent(
          difficulty === 'Leicht'
            ? ['konstantenregel', 'potenzregel', 'faktorregel', 'summenregel']
            : difficulty === 'Schwer'
              ? ['quotientenregel', 'kettenregel', 'produktregel']
              : ['potenzregel', 'summenregel', 'produktregel', 'kettenregel'],
          prevSignature.split(':')[0]
        )
      : ruleId;

  const uid = `gen-${chosenRule}-${Date.now()}`;

  if (chosenRule === 'konstantenregel') {
    const c = pickDifferent([4, 9, 12, -5, 17, 23, -8], Number(prevSignature.split(':')[1]));
    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${c}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Leicht',
      maxPoints: 2,
      primaryRuleId: 'konstantenregel',
      secondaryRuleIds: [],
      functionTex: `f(x) = ${c}`,
      functionPlain: `f(x) = ${c}`,
      finalAnswerExpr: '0',
      finalAnswerTex: "f'(x) = 0",
      phaseAHint: 'Tipp: Prüfe, ob die Variable x überhaupt in diesem Term vorkommt.',
      steps: [
        {
          id: 's1',
          type: 'math-input',
          title: 'Schritt 1: Ableitung angeben',
          prompt: `Bestimme die Ableitung von f(x) = ${c}:`,
          points: 3,
          prefix: "f'(x) =",
          placeholder: 'Ableitung eingeben …',
          expectedExpr: '0',
          hint: 'Tipp: Überlege, welche Steigung eine waagerechte Gerade besitzt.'
        }
      ]
    };
  }

  if (chosenRule === 'potenzregel') {
    const a = randInt(2, 6);
    const n = pickDifferent([3, 4, 5, 6], Number(prevSignature.split(':')[1]));
    const coeff = a * n;
    const exp = n - 1;
    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${n}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Leicht',
      maxPoints: 2,
      primaryRuleId: 'potenzregel',
      secondaryRuleIds: ['faktorregel'],
      functionTex: `f(x) = ${a}x^{${n}}`,
      functionPlain: `f(x) = ${a}x^${n}`,
      finalAnswerExpr: `${coeff}*x^${exp}`,
      finalAnswerTex: `f'(x) = ${coeff}x^{${exp}}`,
      phaseAHint: 'Tipp: Hier steht eine einzelne Potenz von x mit festem Exponenten.',
      steps: [
        {
          id: 's1',
          type: 'choice',
          title: 'Schritt 1: Rechenweg wählen',
          prompt: `Wie bilden sich neuer Vorfaktor und neuer Exponent bei ${a}x^${n}?`,
          points: 2,
          options: [
            { id: 'a', label: 'Vorfaktor mit altem Exponenten multiplizieren, Exponent um 1 verringern', tex: `${a} \\cdot ${n} \\text{ und Exponent } ${n}-1` },
            { id: 'b', label: 'Vorfaktor und Exponent addieren, Exponent um 1 verringern', tex: `${a} + ${n} \\text{ und Exponent } ${n}-1` },
            { id: 'c', label: 'Vorfaktor mit Exponenten multiplizieren, Exponent um 1 erhöhen', tex: `${a} \\cdot ${n} \\text{ und Exponent } ${n}+1` }
          ],
          correctOptionId: 'a',
          hint: 'Tipp: Der ursprüngliche Exponent wandert als Faktor nach vorne und wird oben um 1 verkleinert.'
        },
        {
          id: 's2',
          type: 'math-input',
          title: 'Schritt 2: Ableitung eingeben',
          prompt: 'Gib f\'(x) vollständig ein:',
          points: 2,
          prefix: "f'(x) =",
          placeholder: 'Ableitung eingeben …',
          expectedExpr: `${coeff}*x^${exp}`,
          hint: 'Tipp: Multipliziere Vorfaktor und Exponenten und ziehe vom Exponenten 1 ab.'
        }
      ]
    };
  }

  if (chosenRule === 'faktorregel') {
    const k = pickDifferent([2, 3, 5, 6], Number(prevSignature.split(':')[1]));
    const p = randInt(2, 4);
    const c = randInt(2, 5);
    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${k}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Leicht',
      maxPoints: 2,
      primaryRuleId: 'faktorregel',
      secondaryRuleIds: ['summenregel', 'potenzregel'],
      functionTex: `f(x) = ${k} \\cdot (x^{${p}} + ${c}x)`,
      functionPlain: `f(x) = ${k}*(x^${p} + ${c}x)`,
      finalAnswerExpr: `${k}*(${p}*x^${p - 1} + ${c})`,
      finalAnswerTex: `f'(x) = ${k} \\cdot (${p}x^{${p - 1}} + ${c})`,
      phaseAHint: 'Tipp: Vor dem Klammerterm steht eine feste Zahl als Multiplikator.',
      steps: [
        {
          id: 's1',
          type: 'math-input',
          title: 'Schritt 1: Klammerinhalt ableiten',
          prompt: `Leite den Klammerinhalt g(x) = x^${p} + ${c}x ab:`,
          points: 2,
          prefix: "g'(x) =",
          placeholder: 'Term eingeben …',
          expectedExpr: `${p}*x^${p - 1} + ${c}`,
          hint: 'Tipp: Leite beide Summanden in der Klammer getrennt ab.'
        },
        {
          id: 's2',
          type: 'math-input',
          title: 'Schritt 2: Mit dem konstanten Faktor kombinieren',
          prompt: 'Verbinde den konstanten Vorfaktor mit g\'(x) zu f\'(x):',
          points: 2,
          prefix: "f'(x) =",
          placeholder: 'Ableitung eingeben …',
          expectedExpr: `${k}*(${p}*x^${p - 1} + ${c})`,
          hint: 'Tipp: Lasse den Vorfaktor vor einer Klammer um dein g\'(x) stehen oder multipliziere jeden Summanden aus.'
        }
      ]
    };
  }

  if (chosenRule === 'summenregel') {
    const a = randInt(2, 4);
    const b = pickDifferent([2, 3, 4, 5], Number(prevSignature.split(':')[1]));
    const c = randInt(2, 7);
    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${b}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Leicht',
      maxPoints: 2,
      primaryRuleId: 'summenregel',
      secondaryRuleIds: ['potenzregel'],
      functionTex: `f(x) = ${a}x^3 - ${b}x^2 + ${c}x - 4`,
      functionPlain: `f(x) = ${a}x^3 - ${b}x^2 + ${c}x - 4`,
      finalAnswerExpr: `${3 * a}*x^2 - ${2 * b}*x + ${c}`,
      finalAnswerTex: `f'(x) = ${3 * a}x^2 - ${2 * b}x + ${c}`,
      phaseAHint: 'Tipp: Mehrere einzelne Terme werden hier mit Plus und Minus verknüpft.',
      steps: [
        {
          id: 's1',
          type: 'dual-input',
          title: 'Schritt 1: Erste beiden Terme ableiten',
          prompt: 'Leite die ersten beiden Terme einzeln ab:',
          points: 2,
          fields: [
            { key: 't1', prefix: `(${a}x³)' =`, placeholder: '1. Teilableitung …', expectedExpr: `${3 * a}*x^2` },
            { key: 't2', prefix: `(−${b}x²)' =`, placeholder: '2. Teilableitung …', expectedExpr: `-${2 * b}*x` }
          ],
          hint: 'Tipp: Wende auf beide Terme einzeln die Potenzregel an und achte im zweiten Feld auf das Vorzeichen.'
        },
        {
          id: 's2',
          type: 'math-input',
          title: 'Schritt 2: Vollständige Ableitung zusammensetzen',
          prompt: 'Leite die übrigen Terme ab und fasse alles zu f\'(x) zusammen:',
          points: 2,
          prefix: "f'(x) =",
          placeholder: 'Gesamtableitung eingeben …',
          expectedExpr: `${3 * a}*x^2 - ${2 * b}*x + ${c}`,
          hint: 'Tipp: Vergiss den linearen Term nicht und überlege, was beim Ableiten mit der Konstanten am Ende passiert.'
        }
      ]
    };
  }

  if (chosenRule === 'produktregel') {
    const a = pickDifferent([1, 2, 3], Number(prevSignature.split(':')[1]));
    const c = randInt(1, 5);
    const m = randInt(2, 4);
    const b = randInt(1, 4);
    const uExpr = a === 1 ? `x^2 + ${c}` : `${a}*x^2 + ${c}`;
    const uTex = a === 1 ? `x^2 + ${c}` : `${a}x^2 + ${c}`;
    const vExpr = `${m}*x - ${b}`;
    const vTex = `${m}x - ${b}`;
    const duExpr = `${2 * a}*x`;
    const dvExpr = `${m}`;
    const finalExpr = `(${duExpr})*(${vExpr}) + (${uExpr})*(${dvExpr})`;

    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${a}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Mittel',
      maxPoints: 3,
      primaryRuleId: 'produktregel',
      secondaryRuleIds: ['summenregel', 'potenzregel'],
      functionTex: `f(x) = (${uTex})(${vTex})`,
      functionPlain: `f(x) = (${uTex})(${vTex})`,
      finalAnswerExpr: finalExpr,
      finalAnswerTex: `f'(x) = ${2 * a}x(${vTex}) + ${m}(${uTex})`,
      phaseAHint: 'Tipp: Zwei Klammerausdrücke werden multipliziert und beide enthalten x.',
      steps: [
        {
          id: 's1',
          type: 'dual-input',
          title: 'Schritt 1: u(x) und v(x) aufteilen',
          prompt: 'Gib die beiden Faktoren u(x) und v(x) an:',
          points: 2,
          fields: [
            { key: 'u', prefix: 'u(x) =', placeholder: 'Ersten Faktor eingeben …', expectedExpr: uExpr },
            { key: 'v', prefix: 'v(x) =', placeholder: 'Zweiten Faktor eingeben …', expectedExpr: vExpr }
          ],
          hint: 'Tipp: Teile die Funktion zwischen den beiden Klammern in u(x) und v(x) auf.'
        },
        {
          id: 's2',
          type: 'dual-input',
          title: 'Schritt 2: u\'(x) und v\'(x) berechnen',
          prompt: 'Leite beide Faktoren separat ab:',
          points: 2,
          fields: [
            { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: duExpr },
            { key: 'dv', prefix: "v'(x) =", placeholder: "v'(x) eingeben …", expectedExpr: dvExpr }
          ],
          hint: 'Tipp: Leite u(x) und v(x) einzeln ab; additive Konstanten fallen dabei weg.'
        },
        {
          id: 's3',
          type: 'math-input',
          title: 'Schritt 3: Ergebnis zusammensetzen',
          prompt: 'Setze in u\'·v + u·v\' ein (vereinfacht oder unvereinfacht):',
          points: 3,
          prefix: "f'(x) =",
          placeholder: 'Ableitung eingeben …',
          expectedExpr: finalExpr,
          hint: 'Tipp: Kombiniere deine Ergebnisse aus Schritt 1 und 2 nach dem Schema u\'·v + u·v\' und setze Klammern um Summen.'
        }
      ]
    };
  }

  if (chosenRule === 'quotientenregel') {
    const c = pickDifferent([1, 2, 3, 4], Number(prevSignature.split(':')[1]));
    const m = randInt(2, 3);
    const b = randInt(1, 3);
    const uExpr = `x^2 + ${c}`;
    const vExpr = `${m}*x + ${b}`;
    const vTex = `${m}x + ${b}`;
    const finalExpr = `(2*x*(${vExpr}) - ${m}*(${uExpr})) / (${vExpr})^2`;

    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${c}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Schwer',
      maxPoints: 3,
      primaryRuleId: 'quotientenregel',
      secondaryRuleIds: ['summenregel', 'potenzregel'],
      functionTex: `f(x) = \\frac{x^2 + ${c}}{${vTex}}`,
      functionPlain: `f(x) = (x^2 + ${c}) / (${vTex})`,
      finalAnswerExpr: finalExpr,
      finalAnswerTex: `f'(x) = \\frac{2x(${vTex}) - ${m}(x^2 + ${c})}{(${vTex})^2}`,
      phaseAHint: 'Tipp: Hier steht ein Bruch, bei dem x sowohl im Zähler als auch im Nenner vorkommt.',
      steps: [
        {
          id: 's1',
          type: 'dual-input',
          title: 'Schritt 1: Zähler u(x) und Nenner v(x) bestimmen',
          prompt: 'Trenne Zähler u(x) und Nenner v(x):',
          points: 2,
          fields: [
            { key: 'u', prefix: 'u(x) =', placeholder: 'Zähler eingeben …', expectedExpr: uExpr },
            { key: 'v', prefix: 'v(x) =', placeholder: 'Nenner eingeben …', expectedExpr: vExpr }
          ],
          hint: 'Tipp: Übernimm den Term über dem Bruchstrich als u(x) und den Term darunter als v(x).'
        },
        {
          id: 's2',
          type: 'dual-input',
          title: 'Schritt 2: u\'(x) und v\'(x) berechnen',
          prompt: 'Leite Zähler und Nenner ab:',
          points: 2,
          fields: [
            { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: '2*x' },
            { key: 'dv', prefix: "v'(x) =", placeholder: "v'(x) eingeben …", expectedExpr: `${m}` }
          ],
          hint: 'Tipp: Leite Zähler und Nenner getrennt mit den Grundregeln ab.'
        },
        {
          id: 's3',
          type: 'math-input',
          title: 'Schritt 3: Ergebnis zusammensetzen',
          prompt: 'Setze in (u\'·v − u·v\') / v² ein:',
          points: 3,
          prefix: "f'(x) =",
          placeholder: 'Bruchterm eingeben …',
          expectedExpr: finalExpr,
          hint: 'Tipp: Achte auf das Minuszeichen im Zähler, klammere den gesamten Zähler ein und quadriere den Nenner.'
        }
      ]
    };
  }

  if (chosenRule === 'kettenregel') {
    const a = pickDifferent([2, 3, 4], Number(prevSignature.split(':')[1]));
    const c = randInt(1, 5);
    const n = randInt(3, 5);
    const uExpr = `${a}*x^2 + ${c}`;
    const uTex = `${a}x^2 + ${c}`;
    const duExpr = `${2 * a}*x`;
    const finalExpr = `${n}*(${uExpr})^${n - 1} * (${duExpr})`;

    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${a}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Mittel',
      maxPoints: 3,
      primaryRuleId: 'kettenregel',
      secondaryRuleIds: ['potenzregel'],
      functionTex: `f(x) = (${uTex})^{${n}}`,
      functionPlain: `f(x) = (${uTex})^${n}`,
      finalAnswerExpr: finalExpr,
      finalAnswerTex: `f'(x) = ${n}(${uTex})^{${n - 1}} \\cdot ${2 * a}x`,
      phaseAHint: 'Tipp: Ein Ausdruck mit x steht im Inneren einer Potenz – zwei Funktionen sind verkettet.',
      steps: [
        {
          id: 's1',
          type: 'dual-input',
          title: 'Schritt 1: Innere & äußere Funktion bestimmen',
          prompt: 'Gib innere Funktion u(x) und äußere Funktion g(u) an:',
          points: 2,
          fields: [
            { key: 'u', prefix: 'u(x) =', placeholder: 'Innere Funktion eingeben …', expectedExpr: uExpr, variable: 'x' },
            { key: 'g', prefix: 'g(u) =', placeholder: 'Äußere Funktion mit u …', expectedExpr: `u^${n}`, variable: 'u' }
          ],
          hint: 'Tipp: Der Klammerinhalt ist u(x); ersetze die Klammer durch u, um g(u) zu erhalten.'
        },
        {
          id: 's2',
          type: 'dual-input',
          title: 'Schritt 2: Äußere & innere Ableitung berechnen',
          prompt: 'Bestimme g\'(u) und u\'(x):',
          points: 2,
          fields: [
            { key: 'dg', prefix: "g'(u) =", placeholder: "g'(u) eingeben …", expectedExpr: `${n}*u^${n - 1}`, variable: 'u' },
            { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: duExpr, variable: 'x' }
          ],
          hint: 'Tipp: Wende jeweils die Potenzregel auf g(u) (nach u) und auf u(x) (nach x) an.'
        },
        {
          id: 's3',
          type: 'math-input',
          title: 'Schritt 3: Ergebnis zusammensetzen',
          prompt: 'Bilde g\'(u(x)) · u\'(x):',
          points: 3,
          prefix: "f'(x) =",
          placeholder: 'Ableitung eingeben …',
          expectedExpr: finalExpr,
          hint: 'Tipp: Setze deinen Term u(x) wieder für u in g\'(u) ein und multipliziere mit der inneren Ableitung.'
        }
      ]
    };
  }

  if (chosenRule === 'exponentialregel') {
    const k = pickDifferent([3, 4, 5, -2], Number(prevSignature.split(':')[1]));
    const b = randInt(1, 3);
    const expStr = `${k}*x + ${b}`;
    const expTex = `${k}x + ${b}`;
    const finalExpr = `${k}*exp(${expStr})`;

    return {
      id: uid,
      isRandom: true,
      signature: `${chosenRule}:${k}`,
      title: 'Zufallsaufgabe: Ableitung bestimmen',
      difficulty: 'Mittel',
      maxPoints: 2,
      primaryRuleId: 'kettenregel',
      secondaryRuleIds: [],
      functionTex: `f(x) = e^{${expTex}}`,
      functionPlain: `f(x) = e^(${expTex})`,
      finalAnswerExpr: finalExpr,
      finalAnswerTex: `f'(x) = ${k}e^{${expTex}}`,
      phaseAHint: 'Tipp: Ein Ausdruck mit x steht als innere Funktion im Exponenten der e-Funktion.',
      steps: [
        {
          id: 's1',
          type: 'dual-input',
          title: 'Schritt 1: Innere Funktion & innere Ableitung',
          prompt: 'Bestimme u(x) im Exponenten und deren Ableitung u\'(x):',
          points: 2,
          fields: [
            { key: 'u', prefix: 'u(x) =', placeholder: 'Exponent eingeben …', expectedExpr: expStr },
            { key: 'du', prefix: "u'(x) =", placeholder: "u'(x) eingeben …", expectedExpr: `${k}` }
          ],
          hint: 'Tipp: Lies den gesamten Exponenten als u(x) ab und bilde rechts seine Steigung.'
        },
        {
          id: 's2',
          type: 'math-input',
          title: 'Schritt 2: Ableitung zusammensetzen',
          prompt: 'Gib f\'(x) = u\'(x) · e^(u(x)) ein:',
          points: 3,
          prefix: "f'(x) =",
          placeholder: 'Ableitung eingeben …',
          expectedExpr: finalExpr,
          hint: 'Tipp: Die e-Funktion bleibt erhalten und wird mit der inneren Ableitung multipliziert.'
        }
      ]
    };
  }

  // Fallback Kettenregel mit sin / cos
  const isSin = Math.random() >= 0.5;
  const k = pickDifferent([2, 3, 4, 5], Number(prevSignature.split(':')[1]));
  const fnTex = isSin ? `f(x) = \\sin(${k}x)` : `f(x) = \\cos(${k}x)`;
  const finalExpr = isSin ? `${k}*cos(${k}*x)` : `-${k}*sin(${k}*x)`;
  const finalTex = isSin ? `f'(x) = ${k}\\cos(${k}x)` : `f'(x) = -${k}\\sin(${k}x)`;

  return {
    id: uid,
    isRandom: true,
    signature: `kettenregel:${k}`,
    title: 'Zufallsaufgabe: Ableitung bestimmen',
    difficulty: 'Mittel',
    maxPoints: 2,
    primaryRuleId: 'kettenregel',
    secondaryRuleIds: [],
    functionTex: fnTex,
    functionPlain: isSin ? `f(x) = sin(${k}x)` : `f(x) = cos(${k}x)`,
    finalAnswerExpr: finalExpr,
    finalAnswerTex: finalTex,
    phaseAHint: 'Tipp: Ein linearer Term mit x steht im Inneren der Winkelfunktion – zwei Funktionen sind verkettet.',
    steps: [
      {
        id: 's1',
        type: 'math-input',
        title: 'Schritt 1: Innere Ableitung bestimmen',
        prompt: `Leite das innere Argument u(x) = ${k}x ab:`,
        points: 2,
        prefix: "u'(x) =",
        placeholder: "u'(x) eingeben …",
        expectedExpr: `${k}`,
        hint: 'Tipp: Bestimme die Ableitung des linearen Terms innerhalb der Klammer.'
      },
      {
        id: 's2',
        type: 'math-input',
        title: 'Schritt 2: Ableitung zusammensetzen',
        prompt: 'Kombiniere äußere und innere Ableitung zu f\'(x):',
        points: 3,
        prefix: "f'(x) =",
        placeholder: 'Ableitung eingeben …',
        expectedExpr: finalExpr,
        hint: isSin
          ? 'Tipp: Leite zuerst die äußere Winkelfunktion ab, behalte das innere Argument bei und multipliziere mit der inneren Ableitung.'
          : 'Tipp: Achte beim Ableiten von Kosinus besonders auf das Vorzeichen und vergiss die innere Ableitung nicht.'
      }
    ]
  };
}
