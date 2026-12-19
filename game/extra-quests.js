/* Original missions; source links support further study, not copied exercises. */
(function(){
'use strict';
const sources = {
 core: {title:'MIT OpenCourseWare 18.06 — Linear Algebra: calendar',url:'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/calendar/',description:'Gilbert Strang; Spring 2010. Core linear algebra topic sequence.',verified:'2026-11-18'},
 syllabus: {title:'MIT OpenCourseWare 18.06 — syllabus',url:'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/syllabus/',description:'Course scope, prerequisites and learning context.',verified:'2026-11-18'},
 applied: {title:'MIT OpenCourseWare 18.065 — Matrix Methods: calendar',url:'https://ocw.mit.edu/courses/18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/pages/calendar/',description:'Gilbert Strang; Spring 2018. Applied matrix, Fourier, convolution and optimization topics.',verified:'2026-11-18'},
 text: {title:'UC Davis — Linear Algebra open textbook',url:'https://www.math.ucdavis.edu/~linear/linear-guest.pdf',description:'Open textbook by David Cherney, Tom Denton, Rohit Thomas and Andrew Waldron; vector spaces, linear maps and matrix methods.',verified:'2026-11-18'}
};
window.CURRICULUM_SOURCES=Object.values(sources);
window.CURRICULUM_SCOPE='A finite, original 68-mission engineering survey of foundational and selected advanced linear algebra: vectors, systems, spaces, decompositions, spectra, optimization, networks, signals and numerical methods. Topic coverage is cross-checked against MIT OpenCourseWare 18.06 and selected 18.065 topics, with UC Davis open-text support. Missions are introductory worked practice, not a complete university course or proof-based treatment. Neural networks, stochastic optimization, randomized algorithms, full FFT implementation and advanced functional analysis are outside this survey. Sources are further reading; MIT and UC Davis do not endorse this game. External readings require internet access; lessons and exercises remain available offline.';
const additions = [
  {
    "id": "q51",
    "title": "Redundant actuator",
    "topic": "Span and linear dependence",
    "tier": "Intermediate",
    "sector": "Rover Bay",
    "brief": "Redundant actuator. Complete the engineering check.",
    "lesson": "The span contains all linear combinations. A dependent vector adds no new direction; a basis removes redundancy without changing the span.",
    "prompt": "Actuator vectors are u=(1,0), v=(0,1), w=(2,3). Enter coefficients a,b in w=au+bv, then the dimension of their span.",
    "answer": [
      2,
      3,
      2
    ],
    "labels": [
      "a",
      "b",
      "dimension"
    ],
    "tolerance": 0.01,
    "hints": [
      "Compare x coordinates: a=2.",
      "u and v are independent, so the span has dimension 2; w adds no dimension."
    ],
    "solution": "Compare x coordinates: a=2. Compare y coordinates: b=3. u and v are independent, so the span has dimension 2; w adds no dimension.",
    "xp": 180,
    "prereqs": [
      "q13",
      "q15"
    ],
    "teaching": {
      "intuition": "A linear combination of vectors u and v is au + bv: stretch u by a number a, stretch v by a number b, and add the results tip to tail. The span of a set of vectors is every point you can reach this way. Picture two actuators that push in different directions: by mixing their pushes you can reach any point of the plane, so their span is the whole plane, which has dimension 2. Now add a third actuator w. If w can already be made from u and v, it is linearly dependent on them: it adds no new direction, and the span does not grow. The dimension of a span is the number of truly independent directions in it, not the number of vectors on the list. A basis is a set of independent vectors that spans the same space with nothing to spare; here u and v. Finding the coefficients a and b with w = au + bv proves the dependence and tells you how to replace w by the other two. This is why a redundant actuator gives backup but no extra reach.",
      "steps": [
        "Write w = au + bv and compare the coordinates one at a time.",
        "Solve for a and b. If a solution exists, w depends on u and v.",
        "The dimension of the span is the number of independent vectors left after removing the dependent ones."
      ],
      "example": {
        "prompt": "u = (1, 1), v = (1, −1) and w = (5, 1). Write w = au + bv and find the dimension of the span.",
        "steps": [
          "x coordinates: a + b = 5. y coordinates: a − b = 1.",
          "Adding the two equations gives 2a = 6, so a = 3 and b = 2. Check: 3(1, 1) + 2(1, −1) = (5, 1).",
          "u and v point in different directions, so they are independent; w adds nothing, and the span has dimension 2."
        ],
        "answer": "w = 3u + 2v; the span has dimension 2."
      },
      "pitfalls": [
        "Counting the vectors. Three vectors in the plane span at most 2 dimensions.",
        "Assuming every extra vector adds a direction. Check whether it is a combination of the others.",
        "Thinking dependence means one vector is a multiple of another. w can depend on two vectors together without being a multiple of either."
      ]
    },
    "guidance": [
      {
        "prompt": "Which coefficient of u gives the target x coordinate 2?",
        "answer": [
          2
        ],
        "labels": [
          "a"
        ],
        "explanation": "Only u contributes to x."
      },
      {
        "prompt": "Actuator vectors are u=(1,0), v=(0,1), w=(2,3). Enter coefficients a,b in w=au+bv, then the dimension of their span.",
        "answer": [
          2,
          3,
          2
        ],
        "labels": [
          "a",
          "b",
          "dimension"
        ],
        "explanation": "Compare x coordinates: a=2. Compare y coordinates: b=3. u and v are independent, so the span has dimension 2; w adds no dimension."
      }
    ]
  },
  {
    "id": "q52",
    "title": "Compatible power commands",
    "topic": "Consistency and free variables",
    "tier": "Intermediate",
    "sector": "Power Grid",
    "brief": "Compatible power commands. Complete the engineering check.",
    "lesson": "A system is consistent when its right side lies in the column space. Dependent equations can leave free variables; a contradictory zero row makes the system inconsistent.",
    "prompt": "Commands satisfy x+2y=5 and 2x+4y=10. Let y=t. Enter the constant and t coefficient in x=c+kt, then number of free variables.",
    "answer": [
      5,
      -2,
      1
    ],
    "labels": [
      "c",
      "k",
      "free variables"
    ],
    "tolerance": 0.01,
    "hints": [
      "The second equation is twice the first, so no contradiction occurs.",
      "One nonpivot variable y is free."
    ],
    "solution": "The second equation is twice the first, so no contradiction occurs. Solve the first equation: x=5−2t and y=t. One nonpivot variable y is free.",
    "xp": 180,
    "prereqs": [
      "q14",
      "q44"
    ],
    "teaching": {
      "intuition": "A system of equations is consistent when it has at least one solution. Picture each equation in two unknowns as a line in the plane. Two lines that cross give exactly one solution. Two parallel lines never meet, so the system is inconsistent, and elimination shows it as an impossible row such as 0 = 3. If both equations describe the same line, because one is a multiple of the other, every point on that line works and there are infinitely many solutions. In matrix language, Ax = b is consistent exactly when b lies in the column space of A, the set of all combinations of A's columns. After row reduction, the variables that have a pivot are pivot variables, and the rest are free variables: you may choose them freely, and the equations then fix the pivot variables. A free choice is named by a parameter, such as y = t, and the solution is written as a formula in t. The number of free variables counts how many independent ways you can move and still solve every equation.",
      "steps": [
        "Row-reduce: subtract multiples of one equation from the others.",
        "If a row reads 0 = (a nonzero number), stop: the system is inconsistent. A row 0 = 0 only means one equation was redundant.",
        "Variables without a pivot are free: set each one to a parameter, such as y = t.",
        "Solve the pivot equations for the pivot variables in terms of t, and count the free variables."
      ],
      "example": {
        "prompt": "Solve x − 3y = 4 and −2x + 6y = −8 with y = t.",
        "steps": [
          "R₂ + 2R₁ gives 0x + 0y = 0: the second equation is −2 times the first, so it is redundant.",
          "y has no pivot, so it is free: y = t. Then x − 3t = 4 gives x = 4 + 3t.",
          "Contrast: with −2x + 6y = 1 instead, R₂ + 2R₁ gives 0 = 9, a contradiction, and that system has no solution."
        ],
        "answer": "x = 4 + 3t, y = t: c = 4, k = 3 and one free variable."
      },
      "pitfalls": [
        "Thinking a free variable means there is no solution. Free variables mean many solutions; a row 0 = (nonzero) means none.",
        "Moving the t term across the equals sign without changing its sign. From x − 3t = 4 you get x = 4 + 3t.",
        "Counting equations instead of pivots. Two equations can have only one pivot.",
        "Checking only one equation. Substitute the formula into every original equation."
      ]
    },
    "guidance": [
      {
        "prompt": "At t=0, what is x?",
        "answer": [
          5
        ],
        "labels": [
          "c"
        ],
        "explanation": "Substitute y=0 in x+2y=5."
      },
      {
        "prompt": "Commands satisfy x+2y=5 and 2x+4y=10. Let y=t. Enter the constant and t coefficient in x=c+kt, then number of free variables.",
        "answer": [
          5,
          -2,
          1
        ],
        "labels": [
          "c",
          "k",
          "free variables"
        ],
        "explanation": "The second equation is twice the first, so no contradiction occurs. Solve the first equation: x=5−2t and y=t. One nonpivot variable y is free."
      }
    ]
  },
  {
    "id": "q53",
    "title": "Rectangular decoder",
    "topic": "Left and right inverses",
    "tier": "Intermediate",
    "sector": "Sensor Array",
    "brief": "Rectangular decoder. Complete the engineering check.",
    "lesson": "A tall full-column-rank matrix can have a left inverse L with LA=I. A wide full-row-rank matrix can have a right inverse R with AR=I; these are different conditions.",
    "prompt": "A maps x to (x,2x). L=[a,b] must recover x. Choose the minimum-norm L=Aᵀ/(AᵀA). Enter a,b.",
    "answer": [
      0.2,
      0.4
    ],
    "labels": [
      "a",
      "b"
    ],
    "tolerance": 0.01,
    "hints": [
      "AᵀA=1²+2²=5.",
      "Check LA=0.2+0.8=1; AL is a 2×2 projection, not I₂."
    ],
    "solution": "AᵀA=1²+2²=5. L=[1,2]/5=[0.2,0.4]. Check LA=0.2+0.8=1; AL is a 2×2 projection, not I₂.",
    "xp": 180,
    "prereqs": [
      "q10",
      "q13"
    ],
    "teaching": {
      "intuition": "A square matrix with an inverse can be undone from either side. A rectangular matrix cannot, but it may be undone from one side. A tall matrix (more rows than columns) sends a few inputs to more outputs, like a sensor that reports one quantity x on two channels as (x, 2x). If its columns are independent (full column rank), no information is lost, so some matrix L recovers the input: LA = I, where I is the identity. Such an L is a left inverse. There are many, but the one with the smallest entries is L = (AᵀA)⁻¹Aᵀ, built from the transpose Aᵀ. For a single column a, AᵀA is just the number a₁² + a₂² + …, so L is aᵀ divided by that number. The other order fails: AL is not the identity, because one input cannot produce every pair of outputs; AL is the projection onto the line of possible outputs. A wide matrix with independent rows has the mirror property, a right inverse R with AR = I. Left inverses undo a measurement; right inverses find some input that gives a required output.",
      "steps": [
        "Write A as a column of numbers (or a tall matrix) and check that its columns are independent.",
        "Compute AᵀA. For one column a, it is a₁² + a₂² + ….",
        "L = (AᵀA)⁻¹Aᵀ. For one column, divide each entry of aᵀ by AᵀA.",
        "Check that LA = 1 (or I). Do not expect AL = I."
      ],
      "example": {
        "prompt": "A maps x to (3x, 4x). Find its minimum-norm left inverse.",
        "steps": [
          "AᵀA = 3² + 4² = 25.",
          "L = [3, 4] ÷ 25 = [0.12, 0.16]. Check: LA = 0.12 × 3 + 0.16 × 4 = 0.36 + 0.64 = 1.",
          "Another left inverse is [1/3, 0] (read only the first channel), but its length 0.333 is larger than the length 0.2 of [0.12, 0.16].",
          "AL = [[0.36, 0.48], [0.48, 0.64]] is a projection, not the identity."
        ],
        "answer": "L = [0.12, 0.16]."
      },
      "pitfalls": [
        "Expecting AL = I. A tall matrix has only a left inverse.",
        "Forgetting to divide by AᵀA. Aᵀ alone gives LA = AᵀA, not 1.",
        "Thinking the left inverse is unique. Many matrices L work; (AᵀA)⁻¹Aᵀ is the one with minimum norm."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the first entry 1/(1²+2²)?",
        "answer": [
          0.2
        ],
        "labels": [
          "a"
        ],
        "explanation": "The denominator is the squared column norm 5."
      },
      {
        "prompt": "A maps x to (x,2x). L=[a,b] must recover x. Choose the minimum-norm L=Aᵀ/(AᵀA). Enter a,b.",
        "answer": [
          0.2,
          0.4
        ],
        "labels": [
          "a",
          "b"
        ],
        "explanation": "AᵀA=1²+2²=5. L=[1,2]/5=[0.2,0.4]. Check LA=0.2+0.8=1; AL is a 2×2 projection, not I₂."
      }
    ]
  },
  {
    "id": "q54",
    "title": "Pipeline conservation",
    "topic": "Incidence matrices and flow",
    "tier": "Intermediate",
    "sector": "Network Hub",
    "brief": "Pipeline conservation. Complete the engineering check.",
    "lesson": "A directed incidence column has −1 at the source and +1 at the destination. Multiplying by edge flows gives net inflow at each node; totals cancel.",
    "prompt": "Edges are A→B and B→C with flows 4 and 3. Enter net inflows at A,B,C.",
    "answer": [
      -4,
      1,
      3
    ],
    "labels": [
      "A inflow",
      "B inflow",
      "C inflow"
    ],
    "tolerance": 0.01,
    "hints": [
      "A only sends 4, giving −4.",
      "C receives 3; sum −4+1+3=0."
    ],
    "solution": "A only sends 4, giving −4. B receives 4 and sends 3, giving 1. C receives 3; sum −4+1+3=0.",
    "xp": 180,
    "prereqs": [
      "q39",
      "q06"
    ],
    "teaching": {
      "intuition": "A directed graph is a network of nodes joined by one-way edges, like pipes that carry fuel from tank to tank. Its incidence matrix records which edges touch which nodes: one row per node and one column per edge. In each edge's column, put −1 at the node where the edge starts (its source), +1 at the node where it ends (its destination) and 0 everywhere else. Now list the flow on each edge as a vector f. The product (incidence matrix) × f gives, for each node, the flow arriving minus the flow leaving: its net inflow. A positive number means fuel piles up at that node; a negative number means the node is supplying it. Every edge removes from one node exactly what it delivers to another, so the net inflows always add up to 0: nothing is created or lost in the pipes. Conservation laws in electric circuits (Kirchhoff's current law), traffic and supply chains are all this one matrix product. The graph Laplacian you met earlier is this incidence matrix times its own transpose.",
      "steps": [
        "Make one row per node and one column per edge. Put −1 at each edge's source and +1 at its destination.",
        "Multiply by the edge flows: each node's entry is (flow in) − (flow out).",
        "Check that the net inflows add up to 0."
      ],
      "example": {
        "prompt": "Edges A→B, A→C and C→B carry flows 5, 2 and 1. Find the net inflow at A, B and C.",
        "steps": [
          "With rows in the order A, B, C, the columns are A→B = (−1, 1, 0), A→C = (−1, 0, 1) and C→B = (0, 1, −1).",
          "Multiply by f = (5, 2, 1): A gets −5 − 2 = −7, B gets 5 + 1 = 6, C gets 2 − 1 = 1.",
          "Check: −7 + 6 + 1 = 0."
        ],
        "answer": "Net inflows (−7, 6, 1)."
      },
      "pitfalls": [
        "Putting +1 at the source. The source gets −1 and the destination +1, so a supplying node has a negative net inflow.",
        "Ignoring a node that passes flow through. Its net inflow is (in) − (out), which need not be 0.",
        "Totals that do not add up to 0. That always signals a sign slip."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the net inflow at A? ",
        "answer": [
          -4
        ],
        "labels": [
          "A inflow"
        ],
        "explanation": "The edge leaves A so its incidence sign is negative."
      },
      {
        "prompt": "Edges are A→B and B→C with flows 4 and 3. Enter net inflows at A,B,C.",
        "answer": [
          -4,
          1,
          3
        ],
        "labels": [
          "A inflow",
          "B inflow",
          "C inflow"
        ],
        "explanation": "A only sends 4, giving −4. B receives 4 and sends 3, giving 1. C receives 3; sum −4+1+3=0."
      }
    ]
  },
  {
    "id": "q55",
    "title": "Four-sample beacon",
    "topic": "Discrete Fourier transform and FFT",
    "tier": "Advanced",
    "sector": "Signal Forge",
    "brief": "Four-sample beacon. Complete the engineering check.",
    "lesson": "The DFT resolves samples into frequency modes. Use Xₖ=Σₙxₙ exp(−2πikn/N); the FFT evaluates this same transform efficiently by splitting even and odd samples.",
    "prompt": "For samples x=(1,0,−1,0), use the unnormalized four-point DFT. Enter the real values X₀,X₁,X₂,X₃ (all imaginary parts are zero).",
    "answer": [
      0,
      2,
      0,
      2
    ],
    "labels": [
      "X0",
      "X1",
      "X2",
      "X3"
    ],
    "tolerance": 0.01,
    "hints": [
      "X₀=1−1=0.",
      "For k=2 the n=2 factor is +1, so X₂=0."
    ],
    "solution": "X₀=1−1=0. For k=1 and k=3, the n=2 factor is −1, so 1+(−1)(−1)=2. For k=2 the n=2 factor is +1, so X₂=0.",
    "xp": 180,
    "prereqs": [
      "q34",
      "q35"
    ],
    "teaching": {
      "intuition": "A list of N samples x₀, x₁, …, x_(N−1), taken at equal time steps, can be rebuilt as a mix of waves that repeat 0, 1, 2, … times across the list. The discrete Fourier transform (DFT) measures how much of each wave is present: Xₖ = Σₙ xₙωᵏⁿ, adding over n = 0 to N − 1. Here ω = exp(−2πi/N) is the complex number of size 1 that sits one N-th of a full turn clockwise around the circle of radius 1, and i is the imaginary unit with i² = −1. For N = 4 a quarter turn clockwise gives ω = −i, so the powers of ω cycle through 1, −i, −1, i. X₀ is then the plain sum, the steady part of the signal, and X₂ adds the samples with alternating signs + − + −, the fastest wave. Picture each Xₖ as asking how strongly the signal matches a wave of k cycles. The fast Fourier transform (FFT) gives exactly the same numbers, only faster: it splits the samples into even and odd positions and reuses the half-size answers, about N log N steps instead of N². It runs inside audio, image and radio technology.",
      "steps": [
        "Work out the factors ωᵏⁿ. For N = 4 they are powers of −i: 1, −i, −1, i, repeating.",
        "X₀ is the sum of all the samples.",
        "For each other k, multiply sample n by (−i)ᵏⁿ and add.",
        "Check: for real samples, Xₖ and X_(N−k) are complex conjugates of each other."
      ],
      "example": {
        "prompt": "Find the unnormalized four-point DFT of x = (2, 1, 0, 1).",
        "steps": [
          "The factors are 1, −i, −1, i for k = 1; 1, −1, 1, −1 for k = 2; and 1, i, −1, −i for k = 3.",
          "X₀ = 2 + 1 + 0 + 1 = 4 and X₂ = 2 − 1 + 0 − 1 = 0.",
          "X₁ = 2 + 1(−i) + 0(−1) + 1(i) = 2 and X₃ = 2 + 1(i) + 0(−1) + 1(−i) = 2: the i parts cancel."
        ],
        "answer": "X = (4, 2, 0, 2)."
      },
      "pitfalls": [
        "Using the wrong sign in the exponent. This DFT uses exp(−2πikn/N), so ω = −i for N = 4.",
        "Dividing by N. The unnormalized DFT does not divide; some books put 1/N here or in the inverse transform.",
        "Thinking the FFT gives different values. It is a faster way to compute the same DFT.",
        "Starting the count at 1. Samples and frequencies are numbered from 0."
      ]
    },
    "guidance": [
      {
        "prompt": "What is X₀, the sum of the four samples?",
        "answer": [
          0
        ],
        "labels": [
          "X0"
        ],
        "explanation": "DC measures the total signal before normalization."
      },
      {
        "prompt": "For samples x=(1,0,−1,0), use the unnormalized four-point DFT. Enter the real values X₀,X₁,X₂,X₃ (all imaginary parts are zero).",
        "answer": [
          0,
          2,
          0,
          2
        ],
        "labels": [
          "X0",
          "X1",
          "X2",
          "X3"
        ],
        "explanation": "X₀=1−1=0. For k=1 and k=3, the n=2 factor is −1, so 1+(−1)(−1)=2. For k=2 the n=2 factor is +1, so X₂=0."
      }
    ]
  },
  {
    "id": "q56",
    "title": "Iterative thermal solve",
    "topic": "Jacobi iteration",
    "tier": "Advanced",
    "sector": "Power Grid",
    "brief": "Iterative thermal solve. Complete the engineering check.",
    "lesson": "Jacobi iteration solves each row for its diagonal variable, using only the previous iterate for other variables. Strict diagonal dominance is a sufficient convergence condition.",
    "prompt": "For 4x+y=9 and x+3y=7, start (x₀,y₀)=(0,0). Enter x₁,y₁ after one simultaneous Jacobi step.",
    "answer": [
      2.25,
      2.3333333333333335
    ],
    "labels": [
      "x1",
      "y1"
    ],
    "tolerance": 0.01,
    "hints": [
      "Isolate x=(9−y)/4 and y=(7−x)/3.",
      "Use old x₀=0 to obtain y₁=7/3."
    ],
    "solution": "Isolate x=(9−y)/4 and y=(7−x)/3. Use old y₀=0 to obtain x₁=9/4. Use old x₀=0 to obtain y₁=7/3.",
    "xp": 180,
    "prereqs": [
      "q11",
      "q30"
    ],
    "teaching": {
      "intuition": "For a very large system of equations, exact elimination can be too slow, so engineers guess and then improve the guess. Jacobi iteration does this. Solve each equation for its own diagonal unknown (equation 1 for x, equation 2 for y, and so on), then plug the old guess into the right-hand sides to get a new guess. Every unknown is updated at the same time, using only the previous round's values; that is what makes it Jacobi rather than Gauss–Seidel, which uses each new value as soon as it has it. Picture a row of thermostats, each adjusting to its neighbours' last readings, all at once. The method converges, meaning the guesses settle on the true solution, when the matrix is strictly diagonally dominant: in every row, the diagonal entry is larger in size than the sizes of all the other entries of that row added together. Then every round shrinks the error. Jacobi is simple, and every update can run in parallel, which is why it is used on huge heat and pressure grids.",
      "steps": [
        "Rewrite each equation as (its diagonal unknown) = (right side − the other terms) ÷ (diagonal coefficient).",
        "Put the old values into every right-hand side.",
        "Compute all the new values together. Do not use a new value inside the same round.",
        "Check diagonal dominance to know that repeating the step will settle on the solution."
      ],
      "example": {
        "prompt": "For 5x + 2y = 12 and x + 4y = 15, start at (0, 0) and take two Jacobi steps.",
        "steps": [
          "Rewrite: x = (12 − 2y) ÷ 5 and y = (15 − x) ÷ 4. The rows are diagonally dominant (5 > 2 and 4 > 1).",
          "Step 1 from (0, 0): x₁ = 12 ÷ 5 = 2.4 and y₁ = 15 ÷ 4 = 3.75.",
          "Step 2 uses only step-1 values: x₂ = (12 − 2 × 3.75) ÷ 5 = 0.9 and y₂ = (15 − 2.4) ÷ 4 = 3.15.",
          "The exact solution is (1, 3.5), and the guesses are closing in on it."
        ],
        "answer": "(x₁, y₁) = (2.4, 3.75), then (x₂, y₂) = (0.9, 3.15), heading for (1, 3.5)."
      },
      "pitfalls": [
        "Using the new x to compute y in the same step. That is Gauss–Seidel, not Jacobi.",
        "Forgetting to divide by the diagonal coefficient.",
        "Assuming the method always converges. Without diagonal dominance (or a similar condition) the guesses can run away.",
        "Rounding early. Keep fractions such as 2/3 exact, or keep several decimals, until the end."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute (9−0)/4.",
        "answer": [
          2.25
        ],
        "labels": [
          "x1"
        ],
        "explanation": "The first iterate uses the previous y value."
      },
      {
        "prompt": "For 4x+y=9 and x+3y=7, start (x₀,y₀)=(0,0). Enter x₁,y₁ after one simultaneous Jacobi step.",
        "answer": [
          2.25,
          2.3333333333333335
        ],
        "labels": [
          "x1",
          "y1"
        ],
        "explanation": "Isolate x=(9−y)/4 and y=(7−x)/3. Use old y₀=0 to obtain x₁=9/4. Use old x₀=0 to obtain y₁=7/3."
      }
    ]
  },
  {
    "id": "q57",
    "title": "Decay controller",
    "topic": "Matrix exponential and differential systems",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Decay controller. Complete the engineering check.",
    "lesson": "For a constant matrix A, x(t)=exp(tA)x(0) solves x′=Ax. A diagonal A exponentiates each diagonal entry; eigenvalues control growth and decay.",
    "prompt": "A=diag(0,−2), x(0)=(3,4). At time t=ln(2), enter x(t).",
    "answer": [
      3,
      1
    ],
    "labels": [
      "x1",
      "x2"
    ],
    "tolerance": 0.01,
    "hints": [
      "The first component is 3exp(0t)=3.",
      "Zero eigenvalues preserve a component; negative ones decay."
    ],
    "solution": "The first component is 3exp(0t)=3. The second is 4exp(−2ln2)=4/4=1. Zero eigenvalues preserve a component; negative ones decay.",
    "xp": 180,
    "prereqs": [
      "q25"
    ],
    "teaching": {
      "intuition": "A differential system x′ = Ax says that the rate of change of the state x(t) is A times the state; x′ means the derivative, how fast x changes as time t passes. With a single number, x′ = ax has the solution x(t) = e^(at)x(0), where e ≈ 2.718 is the base of natural logarithms: it grows if a > 0, decays if a < 0 and stays constant if a = 0. For a matrix the same formula holds with the matrix exponential: x(t) = exp(tA)x(0), where exp(tA) = I + tA + (tA)²/2! + (tA)³/3! + …, the same series that defines eᵃ (and k! = 1 × 2 × … × k). When A is diagonal, every power of A is diagonal, so exp(tA) is simply the diagonal matrix of the numbers e^(t·aᵢᵢ): each coordinate evolves on its own. For a general A, diagonalize it, and each eigen-direction grows or decays like e^(λt); the eigenvalues decide stability, and if all are negative every mode dies out. The natural logarithm ln undoes e: e^(ln 3) = 3 and e^(−ln 3) = 1/3.",
      "steps": [
        "If A is diagonal (diag(…) lists the diagonal entries; every other entry is 0), exp(tA) is diagonal with entries e^(t·aᵢᵢ).",
        "Multiply each starting coordinate by its own factor: xᵢ(t) = e^(t·aᵢᵢ)xᵢ(0).",
        "Simplify with e^(c·ln k) = k^c.",
        "Read stability from the eigenvalues (the diagonal entries): 0 keeps a coordinate, a negative value makes it decay, a positive value makes it grow."
      ],
      "example": {
        "prompt": "A = diag(1, −3) and x(0) = (5, 16). Find x(t) at t = ln(2).",
        "steps": [
          "exp(tA) = diag(e^t, e^(−3t)).",
          "At t = ln 2: e^(ln 2) = 2 and e^(−3 ln 2) = 2^(−3) = 1/8.",
          "x(ln 2) = (2 × 5, 16 ÷ 8) = (10, 2): the first mode grew and the second decayed."
        ],
        "answer": "x(ln 2) = (10, 2)."
      },
      "pitfalls": [
        "Exponentiating the entries of a matrix that is not diagonal. exp(tA) is not e^(t·aᵢⱼ) entry by entry unless A is diagonal.",
        "Thinking a zero eigenvalue sends a coordinate to 0. e⁰ = 1, so that coordinate stays as it started.",
        "Forgetting the time. Each factor is e^(λt), not e^λ."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the unchanged first component?",
        "answer": [
          3
        ],
        "labels": [
          "x1"
        ],
        "explanation": "Its differential equation is x₁′=0."
      },
      {
        "prompt": "A=diag(0,−2), x(0)=(3,4). At time t=ln(2), enter x(t).",
        "answer": [
          3,
          1
        ],
        "labels": [
          "x1",
          "x2"
        ],
        "explanation": "The first component is 3exp(0t)=3. The second is 4exp(−2ln2)=4/4=1. Zero eigenvalues preserve a component; negative ones decay."
      }
    ]
  },
  {
    "id": "q58",
    "title": "Polynomial trajectory space",
    "topic": "General vector spaces and polynomials",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Polynomial trajectory space. Complete the engineering check.",
    "lesson": "Polynomials of degree at most two form a vector space with basis (1,t,t²). Coefficients are coordinates, and differentiation is a linear map between polynomial spaces.",
    "prompt": "For p(t)=2−3t+4t², enter coordinates of p′(t) in basis (1,t).",
    "answer": [
      -3,
      8
    ],
    "labels": [
      "constant",
      "t coefficient"
    ],
    "tolerance": 0.01,
    "hints": [
      "Differentiate the constant 2 to zero.",
      "The derivative of 4t² is 8t, giving coordinates (−3,8)."
    ],
    "solution": "Differentiate the constant 2 to zero. The derivative of −3t is −3. The derivative of 4t² is 8t, giving coordinates (−3,8).",
    "xp": 180,
    "prereqs": [
      "q15",
      "q17"
    ],
    "teaching": {
      "intuition": "Vectors need not be arrows. Anything you can add and scale by numbers, following the usual rules, forms a vector space. Polynomials of degree at most 2, a + bt + ct², are an example: add two of them by adding matching coefficients, and scale one by scaling every coefficient. A basis is a list of building blocks that makes every element in exactly one way; for these polynomials the standard basis is (1, t, t²). The coordinates of a polynomial in that basis are just its coefficients, so p = 2 − 3t + 4t² has coordinates (2, −3, 4), and the polynomial becomes an ordinary list of numbers. Differentiation, written p′ (the rate of change of p as t changes), is a linear map: the derivative of a sum is the sum of the derivatives, and constant factors come out. It sends 1 to 0, t to 1 and t² to 2t, so it lowers the degree by one and lands in the space with basis (1, t). Being linear, it has a matrix, [[0, 1, 0], [0, 0, 2]], acting on coordinates, so matrices can handle functions too.",
      "steps": [
        "Write the coordinates of p in the basis (1, t, t²): its coefficients, in that order.",
        "Differentiate each basis term: 1 → 0, t → 1, t² → 2t.",
        "Combine: a + bt + ct² has derivative b + 2ct, so its coordinates in the basis (1, t) are (b, 2c).",
        "Check with the matrix [[0, 1, 0], [0, 0, 2]] times (a, b, c)."
      ],
      "example": {
        "prompt": "q(t) = −1 + 5t − 2t². Find the coordinates of q′(t) in the basis (1, t).",
        "steps": [
          "The coordinates of q in (1, t, t²) are (−1, 5, −2).",
          "Term by term: −1 → 0, 5t → 5 and −2t² → −4t, so q′(t) = 5 − 4t.",
          "Matrix check: [[0, 1, 0], [0, 0, 2]] times (−1, 5, −2) = (5, 2 × (−2)) = (5, −4)."
        ],
        "answer": "q′ has coordinates (5, −4) in the basis (1, t)."
      },
      "pitfalls": [
        "Keeping the constant term. The derivative of a constant is 0, so it disappears.",
        "Forgetting the 2 from t². The derivative of ct² is 2ct, not ct.",
        "Listing coordinates in a different order from the basis. The basis (1, t) means the constant comes first."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the constant coefficient of p′? ",
        "answer": [
          -3
        ],
        "labels": [
          "constant"
        ],
        "explanation": "The linear term contributes −3."
      },
      {
        "prompt": "For p(t)=2−3t+4t², enter coordinates of p′(t) in basis (1,t).",
        "answer": [
          -3,
          8
        ],
        "labels": [
          "constant",
          "t coefficient"
        ],
        "explanation": "Differentiate the constant 2 to zero. The derivative of −3t is −3. The derivative of 4t² is 8t, giving coordinates (−3,8)."
      }
    ]
  },
  {
    "id": "q59",
    "title": "Sensor as a functional",
    "topic": "Dual vectors and linear functionals",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Sensor as a functional. Complete the engineering check.",
    "lesson": "A linear functional maps a vector to one scalar. Its row coordinates act on column coordinates; after x=Bc, the functional row becomes ℓB in the new basis.",
    "prompt": "A sensor reads ℓ(x)=2x₁−x₂. The new basis columns are b₁=(1,1), b₂=(1,−1). Enter the two coefficients of ℓ in this basis.",
    "answer": [
      1,
      3
    ],
    "labels": [
      "ℓ(b1)",
      "ℓ(b2)"
    ],
    "tolerance": 0.01,
    "hints": [
      "Evaluate ℓ(b₁)=2−1=1.",
      "Thus ℓ(Bc)=c₁+3c₂."
    ],
    "solution": "Evaluate ℓ(b₁)=2−1=1. Evaluate ℓ(b₂)=2+1=3. Thus ℓ(Bc)=c₁+3c₂.",
    "xp": 180,
    "prereqs": [
      "q15",
      "q03"
    ],
    "teaching": {
      "intuition": "A linear functional is a linear rule that turns a vector into a single number, like a sensor that reads a weighted sum of two signals. We write it ℓ (a script letter l). In standard coordinates, ℓ(x) = 2x₁ − x₂ is the row of weights [2, −1] multiplied by the column x = (x₁, x₂). Functionals form their own vector space, called the dual space, and their coordinates are written as rows. What happens when the basis changes? If the new basis vectors b₁ and b₂ are the columns of a matrix B, a vector with new coordinates c is x = Bc. Then ℓ(x) = ℓ(Bc) = (ℓB)c, so the new row of weights is ℓB, and its entries are simply ℓ(b₁) and ℓ(b₂): what the sensor reads on each new basis vector. Notice the direction: vector coordinates change with B⁻¹, but functional coordinates change with B. That is why rows and columns are kept apart, and why a reading stays the same number whatever coordinates you use. Gradients and measuring devices are functionals.",
      "steps": [
        "Write ℓ as a row of weights in standard coordinates.",
        "Evaluate ℓ on each new basis vector: ℓ(b₁), ℓ(b₂).",
        "Those values, in order, are the coordinates of ℓ in the new basis (the row ℓB).",
        "Check: for any c, ℓ(Bc) equals the new row times c."
      ],
      "example": {
        "prompt": "ℓ(x) = 3x₁ + x₂ and the new basis is b₁ = (1, 2), b₂ = (−1, 1). Find the coordinates of ℓ in this basis.",
        "steps": [
          "ℓ is the row [3, 1].",
          "ℓ(b₁) = 3 × 1 + 2 = 5 and ℓ(b₂) = 3 × (−1) + 1 = −2.",
          "Check with c = (1, 1): x = b₁ + b₂ = (0, 3) and ℓ(x) = 3, while 5 × 1 + (−2) × 1 = 3."
        ],
        "answer": "ℓ has coordinates (5, −2) in the new basis."
      },
      "pitfalls": [
        "Converting the functional with B⁻¹, as you would a vector's coordinates. Functional rows multiply by B.",
        "Evaluating ℓ on the standard basis instead of on the new basis vectors.",
        "Treating a functional as the same kind of object as a vector. It takes in vectors and returns numbers."
      ]
    },
    "guidance": [
      {
        "prompt": "Evaluate 2(1)−1 for the first basis vector.",
        "answer": [
          1
        ],
        "labels": [
          "ℓ(b1)"
        ],
        "explanation": "The dual coefficients are the readings on each basis vector."
      },
      {
        "prompt": "A sensor reads ℓ(x)=2x₁−x₂. The new basis columns are b₁=(1,1), b₂=(1,−1). Enter the two coefficients of ℓ in this basis.",
        "answer": [
          1,
          3
        ],
        "labels": [
          "ℓ(b1)",
          "ℓ(b2)"
        ],
        "explanation": "Evaluate ℓ(b₁)=2−1=1. Evaluate ℓ(b₂)=2+1=3. Thus ℓ(Bc)=c₁+3c₂."
      }
    ]
  },
  {
    "id": "q60",
    "title": "Mass-weighted vibration",
    "topic": "Generalized eigenproblems",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Mass-weighted vibration. Complete the engineering check.",
    "lesson": "Vibration modes satisfy Kv=λMv, where stiffness K and positive definite mass M use different physical units. The frequency is √λ; solve the pair, not K alone.",
    "prompt": "K=diag(8,18), M=diag(2,2). Enter the two generalized eigenvalues in ascending order.",
    "answer": [
      4,
      9
    ],
    "labels": [
      "lambda1",
      "lambda2"
    ],
    "tolerance": 0.01,
    "hints": [
      "For mode e₁, 8=λ·2, so λ=4.",
      "Their natural angular frequencies are 2 and 3."
    ],
    "solution": "For mode e₁, 8=λ·2, so λ=4. For mode e₂, 18=λ·2, so λ=9. Their natural angular frequencies are 2 and 3.",
    "xp": 180,
    "prereqs": [
      "q24",
      "q32"
    ],
    "teaching": {
      "intuition": "A vibrating structure has stiffness, how hard it pushes back when bent, and mass, how hard it is to get moving. With several masses and springs these become matrices: the stiffness matrix K and the mass matrix M, both symmetric, with M positive definite (every motion carries some kinetic energy). A natural mode is a shape v that vibrates in step, every part moving at the same angular frequency ω (omega, in radians per second). Newton's law, force = mass × acceleration, turns into Kv = λMv with λ = ω². This is a generalized eigenproblem: instead of Av = λv, there is a matrix on both sides. You cannot just use the eigenvalues of K, because a heavy part vibrates more slowly than a light part on the same spring. Instead solve det(K − λM) = 0. When both matrices are diagonal, each coordinate is its own mode and λ is simply stiffness divided by mass. The angular frequencies are ω = √λ. Engineers check them so a machine never runs at a natural frequency and shakes itself apart.",
      "steps": [
        "Write the generalized eigenproblem Kv = λMv, or equivalently det(K − λM) = 0.",
        "For diagonal K and M (diag(…) lists the diagonal entries; every other entry is 0), each axis is a mode: λᵢ = Kᵢᵢ ÷ Mᵢᵢ.",
        "In general, expand det(K − λM) and solve the equation for λ.",
        "Sort the values of λ and, if asked, take square roots to get the angular frequencies."
      ],
      "example": {
        "prompt": "K = [[3, −2], [−2, 4]] and M = diag(1, 2). Find the generalized eigenvalues and the angular frequencies.",
        "steps": [
          "K − λM = [[3 − λ, −2], [−2, 4 − 2λ]].",
          "det(K − λM) = (3 − λ)(4 − 2λ) − (−2)(−2) = 2λ² − 10λ + 8 = 2(λ − 1)(λ − 4).",
          "So λ = 1 and λ = 4, and the angular frequencies are √1 = 1 and √4 = 2."
        ],
        "answer": "λ = 1 and 4; ω = 1 and 2."
      },
      "pitfalls": [
        "Using the eigenvalues of K alone. The masses change the answer.",
        "Inverting the ratio. For diagonal matrices λ = stiffness ÷ mass, not mass ÷ stiffness.",
        "Reporting λ as the frequency. The angular frequency is ω = √λ."
      ]
    },
    "guidance": [
      {
        "prompt": "What is 8/2 for the first mode?",
        "answer": [
          4
        ],
        "labels": [
          "lambda1"
        ],
        "explanation": "The mass scales the eigenvalue equation."
      },
      {
        "prompt": "K=diag(8,18), M=diag(2,2). Enter the two generalized eigenvalues in ascending order.",
        "answer": [
          4,
          9
        ],
        "labels": [
          "lambda1",
          "lambda2"
        ],
        "explanation": "For mode e₁, 8=λ·2, so λ=4. For mode e₂, 18=λ·2, so λ=9. Their natural angular frequencies are 2 and 3."
      }
    ]
  },
  {
    "id": "q61",
    "title": "Coupled subsystem elimination",
    "topic": "Block matrices and Schur complements",
    "tier": "Advanced",
    "sector": "Power Grid",
    "brief": "Coupled subsystem elimination. Complete the engineering check.",
    "lesson": "A block system can eliminate one subsystem first. For ax+by=f and cx+dy=g with a invertible, substitution gives (d−ca⁻¹b)y=g−ca⁻¹f; the coefficient is a Schur complement.",
    "prompt": "Solve 2x+y=5 and x+3y=5 by eliminating x. Enter the Schur coefficient S, y, then x.",
    "answer": [
      2.5,
      1,
      2
    ],
    "labels": [
      "S",
      "y",
      "x"
    ],
    "tolerance": 0.01,
    "hints": [
      "From the first row, x=(5−y)/2.",
      "Thus y=1 and x=2."
    ],
    "solution": "From the first row, x=(5−y)/2. S=3−1·(1/2)·1=2.5 and reduced right side is 5−2.5=2.5. Thus y=1 and x=2.",
    "xp": 180,
    "prereqs": [
      "q12",
      "q08"
    ],
    "teaching": {
      "intuition": "Big systems often split into parts: some unknowns belong to one subsystem, the rest to another, and a few terms couple them. Writing the matrix in blocks, [[A, B], [C, D]], lets you eliminate one subsystem first. In the simplest case every block is a single number: ax + by = f and cx + dy = g. Solve the first equation for x = (f − by) ÷ a, which needs a ≠ 0, and substitute into the second. You get (d − c·a⁻¹·b)y = g − c·a⁻¹·f, where a⁻¹ = 1/a. The number S = d − c·a⁻¹·b is called the Schur complement of a. It is what is left of the coefficient d once the first subsystem has been folded in: the term c·a⁻¹·b is the part of y's effect that travels through x. With larger blocks the same formula holds for matrices, S = D − CA⁻¹B. Solve the smaller reduced system for y, then go back for x. This is how engineers solve large coupled models piece by piece, and it is ordinary elimination done in blocks.",
      "steps": [
        "Identify a, b, c, d and the right sides f, g from ax + by = f and cx + dy = g.",
        "Schur coefficient: S = d − c × b ÷ a.",
        "Reduced right side: g − c × f ÷ a. Solve S × y = (reduced right side).",
        "Back-substitute: x = (f − by) ÷ a, and check both original equations."
      ],
      "example": {
        "prompt": "For 4x + 2y = 10 and 3x + 5y = 18, eliminate x. Find S, y and x.",
        "steps": [
          "a = 4, b = 2, c = 3, d = 5, f = 10 and g = 18.",
          "S = 5 − 3 × 2 ÷ 4 = 5 − 1.5 = 3.5, and the reduced right side is 18 − 3 × 10 ÷ 4 = 10.5.",
          "y = 10.5 ÷ 3.5 = 3, then x = (10 − 2 × 3) ÷ 4 = 1. Check: 3 × 1 + 5 × 3 = 18."
        ],
        "answer": "S = 3.5, y = 3, x = 1."
      },
      "pitfalls": [
        "Forgetting to reduce the right side too. It becomes g − c × f ÷ a, not g.",
        "Computing d − c × b without dividing by a.",
        "Eliminating the wrong unknown. Eliminating x leaves a coefficient for y; eliminating y would give a different Schur complement."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute 3−1/2.",
        "answer": [
          2.5
        ],
        "labels": [
          "S"
        ],
        "explanation": "This is the coefficient left after removing x."
      },
      {
        "prompt": "Solve 2x+y=5 and x+3y=5 by eliminating x. Enter the Schur coefficient S, y, then x.",
        "answer": [
          2.5,
          1,
          2
        ],
        "labels": [
          "S",
          "y",
          "x"
        ],
        "explanation": "From the first row, x=(5−y)/2. S=3−1·(1/2)·1=2.5 and reduced right side is 5−2.5=2.5. Thus y=1 and x=2."
      }
    ]
  },
  {
    "id": "q62",
    "title": "Coordinate rerouting",
    "topic": "Permutation and orthogonal matrices",
    "tier": "Advanced",
    "sector": "Rover Bay",
    "brief": "Coordinate rerouting. Complete the engineering check.",
    "lesson": "A permutation matrix reorders coordinates and is orthogonal: PᵀP=I. Orthogonal transformations preserve lengths and dot products, including reflections and permutations.",
    "prompt": "P swaps the first and third coordinates. For x=(2,−1,3), enter Px and its squared norm.",
    "answer": [
      3,
      -1,
      2,
      14
    ],
    "labels": [
      "new x",
      "new y",
      "new z",
      "squared norm"
    ],
    "tolerance": 0.01,
    "hints": [
      "Swap the first and third entries: Px=(3,−1,2).",
      "The original squared norm is also 4+1+9=14."
    ],
    "solution": "Swap the first and third entries: Px=(3,−1,2). Its squared norm is 9+1+4=14. The original squared norm is also 4+1+9=14.",
    "xp": 180,
    "prereqs": [
      "q43",
      "q19"
    ],
    "teaching": {
      "intuition": "A permutation matrix P reorders the coordinates of a vector without changing their values. It is the identity matrix with its rows shuffled, so each row and each column holds exactly one 1 and the rest 0s. Multiplying Px moves entries to new positions, like relabelling the cables in a patch panel. An orthogonal matrix Q is one whose columns are perpendicular vectors of length 1; equivalently QᵀQ = I, so its transpose is its inverse. Permutation matrices are orthogonal, and so are rotations and reflections. Their key property is that they preserve lengths and angles: ‖Qx‖ = ‖x‖, where the norm ‖x‖ is the length √(x₁² + x₂² + …) and the squared norm x₁² + x₂² + … is the same thing without the square root. A reordering keeps the same entries, so the sum of their squares cannot change. That is why orthogonal matrices are the safe moves of numerical computing: they never magnify errors. To undo a permutation, apply Pᵀ.",
      "steps": [
        "Read which positions P exchanges: row i of P has its 1 in the column whose entry moves to position i.",
        "Move the entries of x to their new positions; the values themselves do not change.",
        "Squared norm: add the squares of the entries. It is the same before and after.",
        "To undo P, multiply by Pᵀ."
      ],
      "example": {
        "prompt": "P = [[0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 0, 0, 0]] and x = (1, −2, 0, 4). Find Px and its squared norm.",
        "steps": [
          "Row 1 picks x₂, row 2 picks x₃, row 3 picks x₄ and row 4 picks x₁, so Px = (−2, 0, 4, 1).",
          "‖Px‖² = 4 + 0 + 16 + 1 = 21, the same as ‖x‖² = 1 + 4 + 0 + 16 = 21.",
          "Pᵀ shifts back: Pᵀ(−2, 0, 4, 1) = (1, −2, 0, 4)."
        ],
        "answer": "Px = (−2, 0, 4, 1); squared norm 21, before and after."
      },
      "pitfalls": [
        "Changing signs or values. A permutation only moves entries.",
        "Reporting the norm when the squared norm is asked for, or the reverse. They differ by a square root.",
        "Thinking every orthogonal matrix is a permutation. Rotations and reflections are orthogonal too, with entries other than 0 and 1."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the first coordinate after the swap?",
        "answer": [
          3
        ],
        "labels": [
          "new x"
        ],
        "explanation": "The first output reads the third input."
      },
      {
        "prompt": "P swaps the first and third coordinates. For x=(2,−1,3), enter Px and its squared norm.",
        "answer": [
          3,
          -1,
          2,
          14
        ],
        "labels": [
          "new x",
          "new y",
          "new z",
          "squared norm"
        ],
        "explanation": "Swap the first and third entries: Px=(3,−1,2). Its squared norm is 9+1+4=14. The original squared norm is also 4+1+9=14."
      }
    ]
  },
  {
    "id": "q63",
    "title": "Sparse heat stencil",
    "topic": "Sparse matrices and storage",
    "tier": "Advanced",
    "sector": "Power Grid",
    "brief": "Sparse heat stencil. Complete the engineering check.",
    "lesson": "Sparse matrices store only significant entries. A local one-dimensional diffusion stencil has diagonal 2 and adjacent entries −1; matrix-vector products can use this pattern without storing a dense array.",
    "prompt": "A is 4×4 with diagonal 2 and adjacent diagonals −1, all else zero. For x=(1,2,2,1), enter Ax, then the number of nonzero matrix entries.",
    "answer": [
      0,
      1,
      1,
      0,
      10
    ],
    "labels": [
      "row1",
      "row2",
      "row3",
      "row4",
      "nonzeros"
    ],
    "tolerance": 0.01,
    "hints": [
      "Rows give 2−2=0; −1+4−2=1.",
      "There are 4 diagonal and 3+3 off-diagonal entries, totaling 10."
    ],
    "solution": "Rows give 2−2=0; −1+4−2=1. The remaining rows give −2+4−1=1 and −2+2=0. There are 4 diagonal and 3+3 off-diagonal entries, totaling 10.",
    "xp": 180,
    "prereqs": [
      "q06",
      "q43"
    ],
    "teaching": {
      "intuition": "In large engineering models most entries of a matrix are zero. A heat model of a metal rod cut into n cells links each cell only to its two neighbours, so row i of its matrix has 2 on the diagonal, −1 on each side and zeros everywhere else. That pattern, nonzeros only on the main diagonal and the two diagonals beside it, is called tridiagonal, and a matrix that is mostly zeros is called sparse. Storing all n × n entries wastes memory: a million cells would need a trillion numbers. Sparse storage keeps only the nonzero entries and their positions. For this pattern that is n on the diagonal and n − 1 on each side, 3n − 2 in all. Multiplying by a vector gets cheap too: row i of Ax is −xᵢ₋₁ + 2xᵢ − xᵢ₊₁, with the missing neighbour simply left out in the first and last rows. Picture each cell comparing itself with its neighbours: 2xᵢ − xᵢ₋₁ − xᵢ₊₁ is zero where the values change at a steady rate and positive at a peak, which is why this same pattern measures curvature.",
      "steps": [
        "Write row i of Ax using only its nonzero entries: −xᵢ₋₁ + 2xᵢ − xᵢ₊₁.",
        "In the first and last rows one neighbour is missing; leave that term out.",
        "Count the nonzeros: n on the diagonal plus n − 1 on each side, 3n − 2 in total.",
        "Compare with the n² entries of dense storage to see the saving."
      ],
      "example": {
        "prompt": "Take the 5 × 5 version of this matrix (2 on the diagonal, −1 beside it) and x = (0, 1, 2, 3, 4). Find Ax and the number of nonzero entries.",
        "steps": [
          "Rows 2 to 4, each 2 × (own value) − (left) − (right): 2 × 1 − 0 − 2 = 0, 2 × 2 − 1 − 3 = 0 and 2 × 3 − 2 − 4 = 0. A straight-line pattern has no curvature.",
          "End rows, with one neighbour missing: 2 × 0 − 1 = −1 and 2 × 4 − 3 = 5.",
          "Nonzeros: 5 + 4 + 4 = 13, against 25 entries stored densely."
        ],
        "answer": "Ax = (−1, 0, 0, 0, 5); 13 nonzero entries."
      },
      "pitfalls": [
        "Adding a phantom neighbour in the first or last row. Those rows have only two nonzero entries.",
        "Counting n − 1 off-diagonal entries in total. There are n − 1 on each side.",
        "Storing the zeros. Sparse formats keep only the nonzero entries and where they are."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the first row: 2·1−2.",
        "answer": [
          0
        ],
        "labels": [
          "row1"
        ],
        "explanation": "The first node has only one neighbor in this stencil."
      },
      {
        "prompt": "A is 4×4 with diagonal 2 and adjacent diagonals −1, all else zero. For x=(1,2,2,1), enter Ax, then the number of nonzero matrix entries.",
        "answer": [
          0,
          1,
          1,
          0,
          10
        ],
        "labels": [
          "row1",
          "row2",
          "row3",
          "row4",
          "nonzeros"
        ],
        "explanation": "Rows give 2−2=0; −1+4−2=1. The remaining rows give −2+4−1=1 and −2+2=0. There are 4 diagonal and 3+3 off-diagonal entries, totaling 10."
      }
    ]
  },
  {
    "id": "q64",
    "title": "Stable calibration",
    "topic": "Ridge regularization",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Stable calibration. Complete the engineering check.",
    "lesson": "Ridge regression minimizes ||Ax−b||²+λ||x||² for λ>0. Its equation (AᵀA+λI)x=Aᵀb trades exact fit for smaller, more stable coefficients.",
    "prompt": "A=diag(1,2), b=(2,4), λ=1. Enter the ridge solution x.",
    "answer": [
      1,
      1.6
    ],
    "labels": [
      "x1",
      "x2"
    ],
    "tolerance": 0.01,
    "hints": [
      "AᵀA+I=diag(2,5).",
      "Divide coordinatewise: x=(1,8/5)=(1,1.6)."
    ],
    "solution": "AᵀA+I=diag(2,5). Aᵀb=(2,8). Divide coordinatewise: x=(1,8/5)=(1,1.6).",
    "xp": 180,
    "prereqs": [
      "q21",
      "q30"
    ],
    "teaching": {
      "intuition": "Least squares picks x to make ‖Ax − b‖² as small as possible: the squared misfit between what the model predicts, Ax, and what was measured, b. When the data barely pin some coefficient down, least squares can choose huge, wildly swinging values that fit the noise. Ridge regression adds a charge for size: minimize ‖Ax − b‖² + λ‖x‖², where ‖x‖² is the sum of the squares of the coefficients and λ > 0 (lambda; here a tuning knob, not an eigenvalue) sets how much you care about keeping x small. Setting the gradient to zero gives the ridge equation (AᵀA + λI)x = Aᵀb. Adding λI raises every eigenvalue of AᵀA by λ, so the system is always solvable and stable. The price is a small bias: x is pulled toward zero and no longer fits the data exactly. Picture a spring tying each coefficient to zero, with λ as the stiffness of the spring. With λ = 0 you get plain least squares; as λ grows, x shrinks toward 0.",
      "steps": [
        "Compute AᵀA and Aᵀb.",
        "Add λ to each diagonal entry of AᵀA: AᵀA + λI.",
        "Solve (AᵀA + λI)x = Aᵀb. For diagonal matrices (diag(…) lists the diagonal entries; every other entry is 0), divide coordinate by coordinate.",
        "Compare with the λ = 0 answer to see the shrinkage."
      ],
      "example": {
        "prompt": "A = diag(2, 1), b = (6, 3) and λ = 2. Find the ridge solution.",
        "steps": [
          "AᵀA = diag(4, 1) and Aᵀb = (2 × 6, 1 × 3) = (12, 3).",
          "AᵀA + 2I = diag(6, 3).",
          "x = (12 ÷ 6, 3 ÷ 3) = (2, 1). Plain least squares (λ = 0) would give (12 ÷ 4, 3 ÷ 1) = (3, 3), so ridge has pulled both coefficients toward 0."
        ],
        "answer": "x = (2, 1)."
      },
      "pitfalls": [
        "Adding λ to b, or to A, instead of to the diagonal of AᵀA.",
        "Forgetting Aᵀ on the right side. The equation uses Aᵀb, not b.",
        "Expecting the ridge answer to fit the data exactly. It trades some fit for smaller coefficients.",
        "Confusing this λ with an eigenvalue. Here it is a chosen penalty weight."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the first component 2/(1+1)?",
        "answer": [
          1
        ],
        "labels": [
          "x1"
        ],
        "explanation": "The regularized diagonal is 2."
      },
      {
        "prompt": "A=diag(1,2), b=(2,4), λ=1. Enter the ridge solution x.",
        "answer": [
          1,
          1.6
        ],
        "labels": [
          "x1",
          "x2"
        ],
        "explanation": "AᵀA+I=diag(2,5). Aᵀb=(2,8). Divide coordinatewise: x=(1,8/5)=(1,1.6)."
      }
    ]
  },
  {
    "id": "q65",
    "title": "Spatial gradient grid",
    "topic": "Finite differences as linear maps",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Spatial gradient grid. Complete the engineering check.",
    "lesson": "Finite differences turn sampled fields into discrete derivatives. A forward difference approximates f′ at a grid interval by (fᵢ₊₁−fᵢ)/h; spacing and boundary choices are part of the model.",
    "prompt": "Temperature samples are (1,4,9) at positions (0,0.5,1). Enter the two forward differences.",
    "answer": [
      6,
      10
    ],
    "labels": [
      "first slope",
      "second slope"
    ],
    "tolerance": 0.01,
    "hints": [
      "The common spacing is h=0.5.",
      "Second slope is (9−4)/0.5=10."
    ],
    "solution": "The common spacing is h=0.5. First slope is (4−1)/0.5=6. Second slope is (9−4)/0.5=10.",
    "xp": 180,
    "prereqs": [
      "q17",
      "q54"
    ],
    "teaching": {
      "intuition": "A computer cannot store a smooth temperature curve, only its values at grid points: f₀, f₁, f₂, … at positions a fixed distance h apart (h is the grid spacing). The slope, or derivative f′, is the rate of change. Over one grid interval it is approximated by the forward difference (fᵢ₊₁ − fᵢ) ÷ h: rise over run between neighbouring samples. Doing this on every interval turns a list of n samples into a list of n − 1 slopes. Each slope is a fixed combination of samples, so the whole operation is a matrix whose rows hold −1/h and +1/h side by side. Differentiation becomes a linear map, a matrix times a vector, and that is how computers solve heat, flow and wave equations. The approximation improves as h shrinks. It describes the interval between the two points, and is most accurate at its middle, not exactly at either end. Choices such as forward or central differences, and what to do at the edges, are part of building the model.",
      "steps": [
        "Find the spacing h between neighbouring positions.",
        "For each interval, subtract consecutive samples: fᵢ₊₁ − fᵢ.",
        "Divide each difference by h.",
        "As a matrix, rows (−1/h, 1/h) slide along the diagonal; n samples give n − 1 slopes."
      ],
      "example": {
        "prompt": "Samples (3, 2, 4, 9) are taken at positions (0, 0.25, 0.5, 0.75). Find the three forward differences.",
        "steps": [
          "h = 0.25, so 1/h = 4.",
          "Differences: 2 − 3 = −1, 4 − 2 = 2 and 9 − 4 = 5.",
          "Slopes: −1 × 4 = −4, 2 × 4 = 8 and 5 × 4 = 20; the same as the matrix [[−4, 4, 0, 0], [0, −4, 4, 0], [0, 0, −4, 4]] times (3, 2, 4, 9)."
        ],
        "answer": "Forward differences (−4, 8, 20)."
      },
      "pitfalls": [
        "Forgetting to divide by h. With h = 0.5, dividing doubles each difference.",
        "Subtracting in the wrong order. A forward difference is the next sample minus the current one.",
        "Expecting as many slopes as samples. n samples give n − 1 forward differences."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the first change divided by spacing: (4−1)/0.5.",
        "answer": [
          6
        ],
        "labels": [
          "first slope"
        ],
        "explanation": "The derivative is change per unit distance."
      },
      {
        "prompt": "Temperature samples are (1,4,9) at positions (0,0.5,1). Enter the two forward differences.",
        "answer": [
          6,
          10
        ],
        "labels": [
          "first slope",
          "second slope"
        ],
        "explanation": "The common spacing is h=0.5. First slope is (4−1)/0.5=6. Second slope is (9−4)/0.5=10."
      }
    ]
  },
  {
    "id": "q66",
    "title": "Resource allocation certificate",
    "topic": "Linear programming and duality",
    "tier": "Advanced",
    "sector": "Guild Citadel",
    "brief": "Resource allocation certificate. Complete the engineering check.",
    "lesson": "A linear program optimizes a linear objective under linear inequalities. A dual feasible price vector provides an upper bound; matching primal and dual values certifies global optimality.",
    "prompt": "Maximize 3x+2y with x+y≤4, x≤2, x,y≥0. Enter optimal x,y, then maximum value.",
    "answer": [
      2,
      2,
      10
    ],
    "labels": [
      "x",
      "y",
      "maximum"
    ],
    "tolerance": 0.01,
    "hints": [
      "Use x=2 and y=2, satisfying both resource limits.",
      "The feasible allocation reaches 10, so it is globally optimal."
    ],
    "solution": "Use x=2 and y=2, satisfying both resource limits. A dual price (2,1) on the two limits gives upper bound 2·4+1·2=10: 2(x+y)+x=3x+2y. The feasible allocation reaches 10, so it is globally optimal.",
    "xp": 180,
    "prereqs": [
      "q41",
      "q59"
    ],
    "teaching": {
      "intuition": "A linear program chooses amounts, here x and y, to make a linear objective such as the profit 3x + 2y as large as possible, subject to linear limits such as x + y ≤ 4 (≤ means at most) and x, y ≥ 0. The allowed choices form a flat region with straight edges, the feasible region. Because the objective is a straight ramp, its best value is always reached at a corner of that region. To prove a corner is best, use duality. Give each limit a price, a number of at least 0. If, for every variable, the prices times that variable's coefficients in the limits add up to at least its coefficient in the objective, then (each price × its limit value), added up, is an upper bound on every feasible profit: no plan can beat it. When a feasible plan's profit equals that bound, both are optimal: the plan cannot be improved and the bound cannot be lowered. The matching pair is a certificate anyone can check by arithmetic. The prices also say what one more unit of each resource is worth.",
      "steps": [
        "List the corners of the feasible region by intersecting the limit lines, including the axes.",
        "Evaluate the objective at each corner and pick the best.",
        "Find prices of at least 0 that combine the limits into a bound: price combination ≥ objective, coefficient by coefficient.",
        "If the bound equals the best corner's value, the plan is certified optimal."
      ],
      "example": {
        "prompt": "Maximize x + 3y subject to x + y ≤ 5, y ≤ 3 and x, y ≥ 0.",
        "steps": [
          "Corners: (0, 0), (5, 0), (2, 3) and (0, 3), with values 0, 5, 11 and 9. The best is (2, 3) with 11.",
          "Prices 1 on x + y ≤ 5 and 2 on y ≤ 3: 1 × (x + y) + 2 × y = x + 3y, so x + 3y ≤ 1 × 5 + 2 × 3 = 11 for every feasible plan.",
          "The plan (2, 3) reaches the bound 11, so it is optimal."
        ],
        "answer": "(x, y) = (2, 3); maximum 11, certified by prices (1, 2)."
      },
      "pitfalls": [
        "Checking only some corners. List every corner, including those on the axes.",
        "Using negative prices. A bound built from ≤ limits needs prices of at least 0.",
        "Calling a good-looking plan optimal without a matching bound or a full corner check."
      ]
    },
    "guidance": [
      {
        "prompt": "At x=2 and x+y=4, what is y?",
        "answer": [
          2
        ],
        "labels": [
          "y"
        ],
        "explanation": "The remaining shared resource allows y=2."
      },
      {
        "prompt": "Maximize 3x+2y with x+y≤4, x≤2, x,y≥0. Enter optimal x,y, then maximum value.",
        "answer": [
          2,
          2,
          10
        ],
        "labels": [
          "x",
          "y",
          "maximum"
        ],
        "explanation": "Use x=2 and y=2, satisfying both resource limits. A dual price (2,1) on the two limits gives upper bound 2·4+1·2=10: 2(x+y)+x=3x+2y. The feasible allocation reaches 10, so it is globally optimal."
      }
    ]
  },
  {
    "id": "q67",
    "title": "Short signal filter",
    "topic": "Convolution and Toeplitz matrices",
    "tier": "Advanced",
    "sector": "Signal Forge",
    "brief": "Short signal filter. Complete the engineering check.",
    "lesson": "Linear convolution applies a shift-invariant filter. For finite signals, zero padding produces a full output of length N+M−1; the same operation is multiplication by a Toeplitz matrix.",
    "prompt": "Convolve x=(1,2,3) with h=(1,−1), using zeros outside x. Enter all four output samples.",
    "answer": [
      1,
      1,
      1,
      -3
    ],
    "labels": [
      "y0",
      "y1",
      "y2",
      "y3"
    ],
    "tolerance": 0.01,
    "hints": [
      "The first output is 1.",
      "The final output is 0−3=−3."
    ],
    "solution": "The first output is 1. Interior outputs are 2−1=1 and 3−2=1. The final output is 0−3=−3.",
    "xp": 180,
    "prereqs": [
      "q08",
      "q55"
    ],
    "teaching": {
      "intuition": "A filter changes a signal the same way at every moment: it is shift-invariant. Linear convolution, written y = h * x, describes it. Slide the short filter h along the signal x, and at each position multiply the overlapping entries and add. In symbols yₙ = Σₖ hₖxₙ₋ₖ, where samples are numbered from 0 and any sample outside the signal counts as 0 (zero padding). With a signal of length N and a filter of length M, the full output has length N + M − 1: the filter starts hanging off one end and finishes hanging off the other. Picture a moving stamp. The filter h = (1, −1) gives yₙ = xₙ − xₙ₋₁, the change from one sample to the next, so it detects edges. Because every output is a fixed combination of inputs, convolution is a matrix: a Toeplitz matrix, with the filter copied down each column and shifted one row lower in each new column, so every diagonal is constant. Filtering, blurring and the layers of image-recognition networks are all this kind of matrix multiplication.",
      "steps": [
        "The full output has N + M − 1 samples, numbered from 0.",
        "For each n, add hₖ × xₙ₋ₖ over all k, treating missing samples as 0.",
        "Equivalently, build the Toeplitz matrix with the filter in each column, shifted down one row per column, and multiply it by x.",
        "Check: the outputs add up to (sum of h) × (sum of x)."
      ],
      "example": {
        "prompt": "Convolve x = (2, 0, 1) with h = (1, 2), using zeros outside x.",
        "steps": [
          "The output length is 3 + 2 − 1 = 4.",
          "y₀ = 1 × 2 = 2; y₁ = 1 × 0 + 2 × 2 = 4; y₂ = 1 × 1 + 2 × 0 = 1; y₃ = 2 × 1 = 2.",
          "Toeplitz check: [[1, 0, 0], [2, 1, 0], [0, 2, 1], [0, 0, 2]] times (2, 0, 1) = (2, 4, 1, 2), and 2 + 4 + 1 + 2 = 9 = 3 × 3."
        ],
        "answer": "y = (2, 4, 1, 2)."
      },
      "pitfalls": [
        "Stopping after N outputs. The full convolution has N + M − 1.",
        "Forgetting the flip. yₙ pairs hₖ with xₙ₋ₖ, so the filter runs backwards against the signal.",
        "Multiplying entry by entry instead of sliding and adding."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the first output x₀h₀?",
        "answer": [
          1
        ],
        "labels": [
          "y0"
        ],
        "explanation": "All other first-output terms are zero outside the signal."
      },
      {
        "prompt": "Convolve x=(1,2,3) with h=(1,−1), using zeros outside x. Enter all four output samples.",
        "answer": [
          1,
          1,
          1,
          -3
        ],
        "labels": [
          "y0",
          "y1",
          "y2",
          "y3"
        ],
        "explanation": "The first output is 1. Interior outputs are 2−1=1 and 3−2=1. The final output is 0−3=−3."
      }
    ]
  },
  {
    "id": "q68",
    "title": "Downhill controller tuning",
    "topic": "Gradient descent for quadratic systems",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Downhill controller tuning. Complete the engineering check.",
    "lesson": "For f(x)=½xᵀHx−bᵀx with symmetric H, ∇f=Hx−b. Gradient descent updates x⁺=x−α∇f; for positive definite H, 0<α<2/λmax ensures convergence.",
    "prompt": "H=diag(2,4), b=(2,4), x₀=(0,0), α=0.25. Enter x₁ and the largest eigenvalue of the update matrix I−αH.",
    "answer": [
      0.5,
      1,
      0.5
    ],
    "labels": [
      "x1 first",
      "x1 second",
      "update eigenvalue"
    ],
    "tolerance": 0.01,
    "hints": [
      "At zero, gradient is −b=(−2,−4).",
      "I−0.25H=diag(0.5,0), whose largest eigenvalue is 0.5."
    ],
    "solution": "At zero, gradient is −b=(−2,−4). Subtract 0.25 times the gradient to obtain (0.5,1). I−0.25H=diag(0.5,0), whose largest eigenvalue is 0.5.",
    "xp": 180,
    "prereqs": [
      "q40",
      "q32"
    ],
    "teaching": {
      "intuition": "For a bowl-shaped cost f(x) = ½xᵀHx − bᵀx with H symmetric positive definite, the exact answer solves Hx = b. For huge systems that is too costly, so instead walk downhill. The gradient ∇f = Hx − b points uphill, the direction of steepest increase, so step the other way: x⁺ = x − α∇f, where x⁺ is the next guess and α > 0 (alpha) is the step size. Each step multiplies the error e = x − x*, the distance from the true minimizer x*, by the update matrix I − αH: e⁺ = (I − αH)e. Its eigenvalues are 1 − αλ, one for each eigenvalue λ of H. The error shrinks when every |1 − αλ| < 1 (the bars mean size, ignoring sign), which means 0 < α < 2/λ_max, where λ_max is the largest eigenvalue of H. Too small a step crawls; too large a step overshoots and the guesses blow up. The largest of the sizes |1 − αλ| is the factor by which the error shrinks at each step, so it measures speed. The same idea trains machine-learning models.",
      "steps": [
        "Compute the gradient at the current point: ∇f = Hx − b.",
        "Step downhill: x⁺ = x − α∇f.",
        "Update matrix: I − αH. For a diagonal H (diag(…) lists the diagonal entries; every other entry is 0), its eigenvalues are 1 − αHᵢᵢ.",
        "The method is stable when every 1 − αλ lies strictly between −1 and 1, that is 0 < α < 2/λ_max."
      ],
      "example": {
        "prompt": "H = diag(1, 3), b = (2, 3), x₀ = (0, 0) and α = 0.5. Take one step and find the eigenvalues of I − αH.",
        "steps": [
          "∇f(x₀) = Hx₀ − b = (−2, −3).",
          "x₁ = (0, 0) − 0.5 × (−2, −3) = (1, 1.5). The true minimizer is x* = (2, 1): the first coordinate went halfway and the second overshot.",
          "I − 0.5H = diag(0.5, −0.5): each step halves the error, flipping its sign in the second coordinate. Any α below 2/3 converges; α = 0.8 would give 1 − 0.8 × 3 = −1.4 and blow up."
        ],
        "answer": "x₁ = (1, 1.5); the update matrix has eigenvalues 0.5 and −0.5."
      },
      "pitfalls": [
        "Stepping uphill. Subtract α times the gradient; do not add it.",
        "Getting the gradient's sign wrong at the start. At x = 0, ∇f = −b.",
        "Choosing α too large. If α × λ_max > 2, the error grows at every step.",
        "Confusing the eigenvalues of H with those of the update matrix I − αH."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the first update 0−0.25(−2).",
        "answer": [
          0.5
        ],
        "labels": [
          "x1 first"
        ],
        "explanation": "Moving opposite the negative gradient increases the first coordinate."
      },
      {
        "prompt": "H=diag(2,4), b=(2,4), x₀=(0,0), α=0.25. Enter x₁ and the largest eigenvalue of the update matrix I−αH.",
        "answer": [
          0.5,
          1,
          0.5
        ],
        "labels": [
          "x1 first",
          "x1 second",
          "update eigenvalue"
        ],
        "explanation": "At zero, gradient is −b=(−2,−4). Subtract 0.25 times the gradient to obtain (0.5,1). I−0.25H=diag(0.5,0), whose largest eigenvalue is 0.5."
      }
    ]
  }
];
window.QUESTS.push(...additions);
const appliedIds=new Set(['q27','q28','q29','q30','q37','q40','q41','q42','q49','q55','q64','q67','q68']);
const textIds=new Set(['q04','q36','q53','q58','q59','q60','q61','q63','q65']);
window.QUESTS.forEach(q=>{q.sources=[sources.core];if(appliedIds.has(q.id))q.sources.push(sources.applied);if(textIds.has(q.id))q.sources.push(sources.text);q.sourceNote='Original engineering example; references cover the underlying concepts. Links verified 18 November 2026.';});
})();
