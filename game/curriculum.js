/* Authored engineering missions with worked teaching examples and guided practice. */
window.QUESTS = [
  {
    "id": "q01",
    "title": "Docking thrusters",
    "topic": "Vector addition",
    "tier": "Basic",
    "sector": "Orbital Dock",
    "brief": "Combine two impulse commands.",
    "lesson": "Vectors add component by component; each coordinate carries the same physical unit.",
    "prompt": "Thrusters deliver impulses (3, −1, 2) and (−1, 4, 0) N·s. Enter the resultant x, y, z.",
    "answer": [
      2,
      3,
      2
    ],
    "labels": [
      "x impulse",
      "y impulse",
      "z impulse"
    ],
    "tolerance": 0.01,
    "hints": [
      "Add the x components first.",
      "The z components are 2 and 0."
    ],
    "solution": "(3−1, −1+4, 2+0) = (2,3,2) N·s.",
    "xp": 100,
    "prereqs": [],
    "artifact": {
      "name": "Vector compass",
      "description": "A coordinate frame for navigating the guild."
    },
    "teaching": {
      "intuition": "A vector is a list of numbers in a fixed order, one number for each direction. In space we use three directions: x (say east), y (north) and z (up). The vector (3, −1, 2) means 3 units along x, 1 unit backwards along y (a minus sign means the opposite way) and 2 units up along z. Picture each vector as an arrow. Adding two vectors means doing one push and then the other: put the tail of the second arrow at the tip of the first, and the sum is the arrow from the very start to the final tip. Because the three directions are independent, that arrow is found by adding the x numbers together, the y numbers together and the z numbers together; nothing ever moves from one slot to another. Thruster impulses are measured in newton-seconds (N·s), and every slot carries that same unit. This is the first move of linear algebra: almost everything later is built from adding vectors and scaling them.",
      "steps": [
        "Write the two vectors one above the other so that the x, y and z slots line up.",
        "Add the numbers in each slot separately, keeping their signs: adding a negative number takes away.",
        "Write the three sums back in the same order, (x, y, z), with the unit.",
        "Check with the picture: the sum should point roughly the way the two pushes together would push."
      ],
      "example": {
        "prompt": "Combine the impulses (2, 1, −3) and (4, −2, 1) N·s.",
        "steps": [
          "x slot: 2 + 4 = 6.",
          "y slot: 1 + (−2) = −1.",
          "z slot: −3 + 1 = −2."
        ],
        "answer": "(6, −1, −2) N·s."
      },
      "pitfalls": [
        "Adding all six numbers into one total. A vector keeps one number per direction, so the answer is still a list of three.",
        "Dropping a minus sign: adding −2 is the same as taking away 2, so 5 + (−2) = 3, not 7.",
        "Mixing up slots, for example adding the x of one vector to the y of the other. Line them up first."
      ]
    },
    "guidance": [
      {
        "prompt": "What is the resultant x impulse: 3+(−1)?",
        "answer": [
          2
        ],
        "labels": [
          "x impulse"
        ],
        "explanation": "Both x impulses act on the same axis, so their signed sum is 2 N·s."
      },
      {
        "prompt": "What are the resultant y and z impulses: −1+4 and 2+0?",
        "answer": [
          3,
          2
        ],
        "labels": [
          "y impulse",
          "z impulse"
        ],
        "explanation": "The remaining components are 3 and 2 N·s; retain x,y,z order."
      }
    ]
  },
  {
    "id": "q02",
    "title": "Cable length",
    "topic": "Norm and unit vectors",
    "tier": "Basic",
    "sector": "Orbital Dock",
    "brief": "Calibrate a diagonal support cable.",
    "lesson": "The Euclidean norm is √(x²+y²+z²). Divide a nonzero vector by its norm to obtain a unit direction.",
    "prompt": "A cable displacement is (3,4,0) m. Enter its length and the x, y components of its unit direction.",
    "answer": [
      5,
      0.6,
      0.8
    ],
    "labels": [
      "length",
      "unit x",
      "unit y"
    ],
    "tolerance": 0.01,
    "hints": [
      "Use the 3–4–5 triangle.",
      "Divide each displacement component by 5."
    ],
    "solution": "Length √(9+16)=5 m; direction (0.6,0.8,0).",
    "xp": 100,
    "prereqs": [
      "q01"
    ],
    "teaching": {
      "intuition": "The norm of a vector is its length: how long the arrow is, whatever way it points. It is written with double bars, ‖v‖. In the plane, the arrow (6, 8) is the long side of a right-angled triangle whose other sides are 6 and 8, so Pythagoras' rule gives its length: √(6² + 8²) = √100 = 10. In space we add one more square: ‖(x, y, z)‖ = √(x² + y² + z²). Squaring matters because it makes every part count as positive: a step of −4 is as long as a step of 4, so negative parts cannot cancel positive ones. A unit vector is an arrow of length exactly 1. To get the unit vector that points the same way as v, divide every component of v by its length. The result keeps the direction and throws away the size, which is how we describe a pure direction such as a cable, a heading or a line of sight. Its components have no units, because metres divided by metres cancel.",
      "steps": [
        "Square each component; squares are never negative.",
        "Add the squares and take the positive square root: that is the length ‖v‖.",
        "Divide each component by the length to get the unit vector.",
        "Check: the squares of the unit vector's components add up to 1."
      ],
      "example": {
        "prompt": "Find the length of (2, 1, −2) m and the unit vector that points the same way.",
        "steps": [
          "Squares: 2² + 1² + (−2)² = 4 + 1 + 4 = 9 m².",
          "Length: √9 = 3 m.",
          "Divide each component by 3: (2/3, 1/3, −2/3). Check: 4/9 + 1/9 + 4/9 = 1."
        ],
        "answer": "Length 3 m; unit vector (2/3, 1/3, −2/3), about (0.67, 0.33, −0.67)."
      },
      "pitfalls": [
        "Adding the components instead of their squares: 2 + 1 − 2 = 1 is not the length of (2, 1, −2).",
        "Forgetting the square root, or dividing by the squared length (9 here) instead of the length (3).",
        "Trying to make a unit vector from the zero vector. Its length is 0 and dividing by 0 is impossible, so it has no direction."
      ]
    },
    "guidance": [
      {
        "prompt": "For (3,4,0), what is the sum of squared coordinates?",
        "answer": [
          25
        ],
        "labels": [
          "squared length"
        ],
        "explanation": "3²+4²+0²=9+16=25 m²."
      },
      {
        "prompt": "Take the square root, then divide the x component by it. Enter length and unit x.",
        "answer": [
          5,
          0.6
        ],
        "labels": [
          "length",
          "unit x"
        ],
        "explanation": "√25=5 m and 3/5=0.6. The remaining unit y is 4/5."
      }
    ]
  },
  {
    "id": "q03",
    "title": "Work at the airlock",
    "topic": "Dot product",
    "tier": "Basic",
    "sector": "Orbital Dock",
    "brief": "Measure useful work from an angled force.",
    "lesson": "The dot product F·d gives work for a constant force; perpendicular force components contribute zero.",
    "prompt": "Force F=(4,−2,1) N moves a panel by d=(3,1,2) m. Enter the work in joules.",
    "answer": [
      12
    ],
    "labels": [
      "work"
    ],
    "tolerance": 0.01,
    "hints": [
      "Multiply matching coordinates.",
      "Sum 12, −2, and 2."
    ],
    "solution": "F·d=4·3−2·1+1·2=12 J.",
    "xp": 100,
    "prereqs": [
      "q01"
    ],
    "teaching": {
      "intuition": "The dot product turns two vectors into one ordinary number. Multiply the components that sit in the same slot and add the results: (a, b, c)·(p, q, r) = ap + bq + cr. It measures how much two arrows point the same way. If they point the same way the dot product is large and positive; if they are at right angles it is exactly 0; if they point against each other it is negative. Work is the classic example. When a constant force F pushes a panel through a displacement d, only the part of the force along the motion does work. A sideways push does nothing, and a push against the motion takes energy away. The dot product F·d does this bookkeeping slot by slot. Force in newtons (N) times distance in metres (m) gives newton-metres, which are joules (J), the unit of work and energy. The answer is a scalar, a single number with no direction.",
      "steps": [
        "Line up the two vectors slot by slot.",
        "Multiply the matching components, keeping their signs.",
        "Add the products: the result is one number, a scalar.",
        "Read the sign: positive means the force helps the motion, 0 means it pushes sideways, negative means it works against it."
      ],
      "example": {
        "prompt": "A force F = (2, 1, −1) N moves a crate through d = (1, 3, 2) m. Find the work.",
        "steps": [
          "Products: 2 × 1 = 2, 1 × 3 = 3 and (−1) × 2 = −2 N·m.",
          "Sum: 2 + 3 − 2 = 3 N·m. The z part of the force pushes against the motion and takes 2 J away."
        ],
        "answer": "The work is 3 J."
      },
      "pitfalls": [
        "Writing the answer as a vector such as (2, 3, −2). The dot product adds those products into a single number.",
        "Dropping a negative product. A component that pushes against the motion takes work away and must be subtracted.",
        "Thinking a dot product of 0 means one of the vectors is zero. It also happens when two nonzero vectors are at right angles."
      ]
    },
    "guidance": [
      {
        "prompt": "Enter the three coordinate products 4·3, (−2)·1, and 1·2.",
        "answer": [
          12,
          -2,
          2
        ],
        "labels": [
          "x product",
          "y product",
          "z product"
        ],
        "explanation": "Each product pairs a force coordinate with the displacement coordinate on that same axis."
      },
      {
        "prompt": "Add the y and z contributions, −2+2.",
        "answer": [
          0
        ],
        "labels": [
          "y plus z work"
        ],
        "explanation": "They cancel, leaving only the x contribution in the total work."
      }
    ]
  },
  {
    "id": "q04",
    "title": "Attitude torque",
    "topic": "Cross product",
    "tier": "Basic",
    "sector": "Orbital Dock",
    "brief": "Find the torque of an offset thruster.",
    "lesson": "Torque τ=r×F follows the right-hand rule. Its components are (r_yF_z−r_zF_y, r_zF_x−r_xF_z, r_xF_y−r_yF_x).",
    "prompt": "A force F=(0,3,0) N acts at r=(2,0,0) m. Enter τ_x, τ_y, τ_z in N·m.",
    "answer": [
      0,
      0,
      6
    ],
    "labels": [
      "torque x",
      "torque y",
      "torque z"
    ],
    "tolerance": 0.01,
    "hints": [
      "Both vectors lie in the xy plane.",
      "The z component is 2·3−0·0."
    ],
    "solution": "r×F=(0,0,6) N·m; reversing the cross product would reverse the sign.",
    "xp": 100,
    "prereqs": [
      "q02",
      "q03"
    ],
    "teaching": {
      "intuition": "Push on a spanner and it turns a bolt. How hard it turns depends on how far from the bolt you push (the lever arm r) and how hard you push (the force F), and only the part of the push across the spanner helps. The cross product r × F captures this as a vector, the torque τ (the Greek letter tau). Its length is the turning strength and its direction is the axis of the turn, at right angles to both r and F. To find which way it points, use the right-hand rule: curl the fingers of your right hand from r towards F, and your thumb points along r × F. Order matters: F × r is the same arrow pointing the opposite way. In components, (r_x, r_y, r_z) × (F_x, F_y, F_z) = (r_yF_z − r_zF_y, r_zF_x − r_xF_z, r_xF_y − r_yF_x), where r_x means the x component of r. Each slot uses the two other axes, never its own. The unit is the newton-metre, N·m.",
      "steps": [
        "Write the lever arm r first and the force F second: the order sets the sign.",
        "For the x slot, ignore the x components and work out r_yF_z − r_zF_y.",
        "Do the same for the y slot (r_zF_x − r_xF_z) and the z slot (r_xF_y − r_yF_x).",
        "Check: τ·r and τ·F should both be 0, because the torque is at right angles to both."
      ],
      "example": {
        "prompt": "Find the torque for r = (0, 3, 1) m and F = (2, 0, 0) N.",
        "steps": [
          "x slot: r_yF_z − r_zF_y = 3 × 0 − 1 × 0 = 0.",
          "y slot: r_zF_x − r_xF_z = 1 × 2 − 0 × 0 = 2.",
          "z slot: r_xF_y − r_yF_x = 0 × 0 − 3 × 2 = −6.",
          "Check: (0, 2, −6)·(0, 3, 1) = 6 − 6 = 0 and (0, 2, −6)·(2, 0, 0) = 0."
        ],
        "answer": "τ = (0, 2, −6) N·m."
      },
      "pitfalls": [
        "Swapping the order: F × r = −(r × F), so every sign flips.",
        "Using the dot product. A torque has a direction, so the answer is a vector of three numbers.",
        "Mixing up the pattern inside a slot. In the x slot no x component appears; the same holds for y and z."
      ]
    },
    "guidance": [
      {
        "prompt": "For r=(2,0,0), F=(0,3,0), compute τx and τy.",
        "answer": [
          0,
          0
        ],
        "labels": [
          "torque x",
          "torque y"
        ],
        "explanation": "Both products in each of these components contain a zero factor."
      },
      {
        "prompt": "Compute rₓFᵧ and rᵧFₓ separately.",
        "answer": [
          6,
          0
        ],
        "labels": [
          "first z product",
          "second z product"
        ],
        "explanation": "The z torque is their difference: 6−0."
      }
    ]
  },
  {
    "id": "q05",
    "title": "Sensor alignment",
    "topic": "Angles and similarity",
    "tier": "Basic",
    "sector": "Sensor Array",
    "brief": "Test whether two sensor directions agree.",
    "lesson": "For nonzero vectors, cos θ=(u·v)/(‖u‖‖v‖). Cosine similarity is independent of positive rescaling.",
    "prompt": "Directions u=(1,0) and v=(1,√3) define an angle. Enter cos θ and θ in degrees.",
    "answer": [
      0.5,
      60
    ],
    "labels": [
      "cosine",
      "angle degrees"
    ],
    "tolerance": 0.01,
    "hints": [
      "The two lengths are 1 and 2.",
      "Their dot product is 1."
    ],
    "solution": "cos θ=1/(1·2)=0.5, hence θ=60°.",
    "xp": 100,
    "prereqs": [
      "q02",
      "q03"
    ],
    "teaching": {
      "intuition": "The dot product mixes two things: how long the arrows are and how much they point the same way. Dividing by both lengths removes the lengths and leaves only the direction. The number left is the cosine of the angle θ (the Greek letter theta) between them: cos θ = (u·v) ÷ (‖u‖‖v‖). The cosine runs from 1 (same direction, θ = 0°) through 0 (a right angle, θ = 90°) to −1 (opposite directions, θ = 180°). To turn the cosine back into an angle, use the inverse cosine, written cos⁻¹, which answers the question 'which angle has this cosine?'. Because the lengths are divided out, making a vector twice as long does not change the angle; only reversing it does. That is why the cosine is used as a similarity score: two sensors, two documents or two tastes in music are compared by their direction, not their size. It is called cosine similarity.",
      "steps": [
        "Compute the dot product u·v.",
        "Compute each length, ‖u‖ and ‖v‖; neither may be 0.",
        "Divide: cos θ = u·v ÷ (‖u‖‖v‖), a number between −1 and 1.",
        "Take the inverse cosine, in degrees if the question asks for degrees."
      ],
      "example": {
        "prompt": "Find the angle between u = (2, 0) and v = (1, 1).",
        "steps": [
          "u·v = 2 × 1 + 0 × 1 = 2.",
          "‖u‖ = 2 and ‖v‖ = √(1 + 1) = √2.",
          "cos θ = 2 ÷ (2√2) = 1/√2 ≈ 0.7071, and cos⁻¹(0.7071) = 45°."
        ],
        "answer": "cos θ ≈ 0.7071 and θ = 45°."
      },
      "pitfalls": [
        "A calculator set to radians: cos⁻¹(0.7071) then shows 0.785, which is 45° measured in radians. Switch it to degrees.",
        "Dividing by only one of the lengths. Both lengths go in the bottom.",
        "Using a zero vector. It has no direction, so its angle with anything is undefined."
      ]
    },
    "guidance": [
      {
        "prompt": "For u=(1,0), v=(1,√3), enter their dot product and the length of v.",
        "answer": [
          1,
          2
        ],
        "labels": [
          "dot product",
          "length v"
        ],
        "explanation": "u·v=1 and ‖v‖=√(1+3)=2."
      },
      {
        "prompt": "The length product is 2. What is 1/2?",
        "answer": [
          0.5
        ],
        "labels": [
          "cosine"
        ],
        "explanation": "The angle is the inverse cosine of this ratio, expressed in degrees."
      }
    ]
  },
  {
    "id": "q06",
    "title": "Telemetry mixer",
    "topic": "Matrix-vector products",
    "tier": "Basic",
    "sector": "Sensor Array",
    "brief": "Mix raw channels into calibrated outputs.",
    "lesson": "Each output of Ax is a row of A dotted with x. A 2×3 matrix maps three input channels to two outputs.",
    "prompt": "A has rows (1,2,−1), (0,3,2). Raw x=(2,1,4). Enter the two outputs Ax.",
    "answer": [
      0,
      11
    ],
    "labels": [
      "output 1",
      "output 2"
    ],
    "tolerance": 0.01,
    "hints": [
      "Compute one dot product per row.",
      "The first row gives 2+2−4."
    ],
    "solution": "Ax=(2+2−4, 0+3+8)=(0,11).",
    "xp": 100,
    "prereqs": [
      "q03"
    ],
    "teaching": {
      "intuition": "A matrix is a grid of numbers that turns an input vector into an output vector. Read it row by row: each row is a recipe for one output, saying how much of each input to mix in. Multiplying A by x means taking the dot product of each row with x. A matrix with 2 rows and 3 columns, a 2 × 3 matrix, takes 3 inputs and gives 2 outputs, so the number of columns must match the length of the input. Think of a sound mixer with three microphones and two speakers: each speaker's row says how loud each microphone is in that speaker. A 0 means that input is left out of that output; a negative number means it is subtracted. Read by columns instead, Ax is a mix of the columns of A, weighted by the inputs: x₁ lots of column 1, plus x₂ lots of column 2, and so on. Both views give the same answer, and both come back again and again.",
      "steps": [
        "Check the sizes: the number of columns of A must equal the length of x.",
        "Dot row 1 of A with x: that is output 1.",
        "Repeat for every row, keeping the outputs in row order.",
        "Check that the output has one number per row of A."
      ],
      "example": {
        "prompt": "A has rows (3, 1, 0) and (−2, 0, 5), and x = (1, 4, 2). Find Ax.",
        "steps": [
          "Output 1: 3 × 1 + 1 × 4 + 0 × 2 = 7.",
          "Output 2: (−2) × 1 + 0 × 4 + 5 × 2 = 8.",
          "By columns: 1 × (3, −2) + 4 × (1, 0) + 2 × (0, 5) = (7, 8), the same."
        ],
        "answer": "Ax = (7, 8)."
      },
      "pitfalls": [
        "Dotting the columns of A with x. Each output uses a whole row of A.",
        "Expecting as many outputs as inputs. A 2 × 3 matrix gives 2 outputs from 3 inputs.",
        "Skipping a 0 entry and shifting the other numbers into the wrong place: a 0 still holds its position."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the first output: 1·2+2·1−1·4.",
        "answer": [
          0
        ],
        "labels": [
          "first output"
        ],
        "explanation": "The three contributions are 2,2,−4, summing to 0."
      },
      {
        "prompt": "Compute the two nonzero contributions to the second output: 3·1 and 2·4.",
        "answer": [
          3,
          8
        ],
        "labels": [
          "second-row middle term",
          "second-row last term"
        ],
        "explanation": "Add these to the zero first term to obtain the second output."
      }
    ]
  },
  {
    "id": "q07",
    "title": "Rotate the rover",
    "topic": "Planar transformations",
    "tier": "Basic",
    "sector": "Rover Bay",
    "brief": "Turn a rover heading through a right angle.",
    "lesson": "A counterclockwise rotation by θ has matrix [[cos θ,−sin θ],[sin θ,cos θ]].",
    "prompt": "Rotate the position (3,−2) counterclockwise by 90°. Enter the new x and y.",
    "answer": [
      2,
      3
    ],
    "labels": [
      "new x",
      "new y"
    ],
    "tolerance": 0.01,
    "hints": [
      "At 90°, cos θ=0 and sin θ=1.",
      "The rule is (x,y)↦(−y,x)."
    ],
    "solution": "R(3,−2)=(−(−2),3)=(2,3).",
    "xp": 100,
    "prereqs": [
      "q06"
    ],
    "teaching": {
      "intuition": "A rotation turns every point around the origin, the point (0, 0), by the same angle without stretching anything: lengths and angles stay the same. Counterclockwise is the positive direction, the way from the positive x axis towards the positive y axis. The matrix [[cos θ, −sin θ], [sin θ, cos θ]] rotates by the angle θ. Its first column (cos θ, sin θ) is where the point (1, 0) lands, and its second column (−sin θ, cos θ) is where (0, 1) lands; every other point follows, because a rotation is a linear map. For a quarter turn, θ = 90°, so cos θ = 0 and sin θ = 1. The matrix is then [[0, −1], [1, 0]] and the rule is simply (x, y) → (−y, x). Picture the point (1, 0) on the east side: a quarter turn counterclockwise takes it to (0, 1) on the north side, and (0, 1) goes on to (−1, 0) on the west side.",
      "steps": [
        "Pick the matrix for the angle and the direction: counterclockwise uses [[cos θ, −sin θ], [sin θ, cos θ]].",
        "For 90° counterclockwise this is [[0, −1], [1, 0]], the rule (x, y) → (−y, x).",
        "Put in the coordinates with their signs: the new x is minus the old y, and the new y is the old x.",
        "Check that the length √(x² + y²) has not changed."
      ],
      "example": {
        "prompt": "Rotate the point (−4, 1) counterclockwise by 90°.",
        "steps": [
          "New x = −(old y) = −1.",
          "New y = old x = −4.",
          "Check: both points have length √(16 + 1) = √17."
        ],
        "answer": "The point moves to (−1, −4)."
      },
      "pitfalls": [
        "Using the clockwise rule (x, y) → (y, −x) for a counterclockwise turn. They differ by signs.",
        "Losing a sign: minus a negative y gives a positive x.",
        "Using this matrix to turn about a point other than the origin. It always turns about (0, 0)."
      ]
    },
    "guidance": [
      {
        "prompt": "For a 90° counterclockwise rotation, enter cos θ and sin θ.",
        "answer": [
          0,
          1
        ],
        "labels": [
          "cosine",
          "sine"
        ],
        "explanation": "The matrix becomes [[0,−1],[1,0]]."
      },
      {
        "prompt": "For (3,−2), compute −y.",
        "answer": [
          2
        ],
        "labels": [
          "new x"
        ],
        "explanation": "Negating −2 gives +2; the new y is the old x."
      }
    ]
  },
  {
    "id": "q08",
    "title": "Ordered actuators",
    "topic": "Matrix multiplication",
    "tier": "Basic",
    "sector": "Rover Bay",
    "brief": "Compose a stretch and a shear in the correct order.",
    "lesson": "If B acts first and A second, their combined matrix is AB. Matrix multiplication generally depends on order.",
    "prompt": "First apply B=[[2,0],[0,1]], then A=[[1,1],[0,1]]. Enter AB in row-major order.",
    "answer": [
      2,
      1,
      0,
      1
    ],
    "labels": [
      "entry 11",
      "entry 12",
      "entry 21",
      "entry 22"
    ],
    "tolerance": 0.01,
    "hints": [
      "Multiply each row of A by each column of B.",
      "The first column becomes (2,0)."
    ],
    "solution": "AB=[[2,1],[0,1]]. The shear uses the already stretched coordinates.",
    "xp": 100,
    "prereqs": [
      "q06",
      "q07"
    ],
    "teaching": {
      "intuition": "A matrix is a move: a stretch, a shear, a turn. Doing one move after another is again a move, and its matrix is the product. If B acts first and A second, the combined move is AB. Read it right to left, because the matrix nearest the vector acts first: ABx = A(Bx). To build AB, each entry is a row of A dotted with a column of B: the entry in row i and column j uses row i of A and column j of B. Order matters. Stretching and then shearing usually gives a different result from shearing and then stretching, so AB and BA are usually different matrices. This is new: with ordinary numbers 2 × 3 = 3 × 2, but with matrices the order is part of the meaning. A quick check: the first column of AB is A times the first column of B, because the first column of B is where (1, 0) lands after B acts.",
      "steps": [
        "Write the moves from right to left: first B, then A, is AB.",
        "For the entry in row i and column j, dot row i of A with column j of B.",
        "Fill in all four entries and write the matrix row by row.",
        "Check one column: column 1 of AB should equal A times column 1 of B."
      ],
      "example": {
        "prompt": "First apply B = [[0, 1], [2, 1]], then A = [[1, 1], [0, 3]]. Find AB.",
        "steps": [
          "Row 1 of A is (1, 1). With column 1 of B, (0, 2), it gives 2; with column 2, (1, 1), it gives 2.",
          "Row 2 of A is (0, 3). With column 1 it gives 6; with column 2 it gives 3.",
          "In the other order, BA = [[0, 3], [2, 5]], a different matrix."
        ],
        "answer": "AB = [[2, 2], [6, 3]]."
      },
      "pitfalls": [
        "Multiplying matching entries only. Each entry of AB is a row times a column, a sum of products.",
        "Writing BA when B acts first. The first move goes on the right.",
        "Entering the entries column by column. The answer boxes go row by row: 11, 12, 21, 22."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the first column of AB by applying A to B’s first column (2,0).",
        "answer": [
          2,
          0
        ],
        "labels": [
          "first column top",
          "first column bottom"
        ],
        "explanation": "A(2,0)=(2,0). This is the first column of the product."
      },
      {
        "prompt": "Compute the second column by applying A to (0,1).",
        "answer": [
          1,
          1
        ],
        "labels": [
          "second column top",
          "second column bottom"
        ],
        "explanation": "A(0,1)=(1,1). Interleave the two columns correctly when entering row-major values."
      }
    ]
  },
  {
    "id": "q09",
    "title": "Area certificate",
    "topic": "Determinants",
    "tier": "Basic",
    "sector": "Rover Bay",
    "brief": "Check whether a coordinate map reverses orientation.",
    "lesson": "For [[a,b],[c,d]], det A=ad−bc. Absolute determinant is the area scale; its sign records orientation.",
    "prompt": "A=[[2,1],[3,1]]. Enter det A and its absolute area scale.",
    "answer": [
      -1,
      1
    ],
    "labels": [
      "determinant",
      "area scale"
    ],
    "tolerance": 0.01,
    "hints": [
      "Compute 2·1−1·3.",
      "Area scale cannot be negative."
    ],
    "solution": "det A=2−3=−1, so areas are preserved while orientation reverses.",
    "xp": 100,
    "prereqs": [
      "q08"
    ],
    "teaching": {
      "intuition": "Every 2 × 2 matrix reshapes the plane, and its determinant says by how much it changes areas. Picture the unit square with corners (0, 0), (1, 0), (0, 1) and (1, 1). The matrix sends it to a parallelogram whose sides are the two columns of the matrix. For A = [[a, b], [c, d]] that parallelogram has area |ad − bc|, and the number ad − bc is the determinant, det A. The bars |…| mean the size of the number without its sign. Every shape's area is multiplied by the same factor, |det A|. The sign carries extra news: a negative determinant means the plane has been flipped over, like a mirror image, so clockwise becomes counterclockwise. A determinant of 0 means the square has been squashed flat onto a line or a point: some direction is crushed to nothing, and the move cannot be undone. The determinant returns in every later chapter, from inverses to eigenvalues.",
      "steps": [
        "Name the entries: a top left, b top right, c bottom left, d bottom right.",
        "Multiply along the main diagonal, a × d, and along the other diagonal, b × c.",
        "Subtract: det A = ad − bc, keeping the sign.",
        "For the area scale take the size |det A|; a negative sign means the plane is flipped."
      ],
      "example": {
        "prompt": "Find the determinant and the area scale of [[1, 4], [2, 3]].",
        "steps": [
          "ad = 1 × 3 = 3 and bc = 4 × 2 = 8.",
          "det = 3 − 8 = −5. It is negative, so the plane is flipped.",
          "Area scale |−5| = 5: every area becomes 5 times as large."
        ],
        "answer": "Determinant −5; area scale 5."
      },
      "pitfalls": [
        "Adding instead of subtracting: the determinant is ad − bc, not ad + bc.",
        "Giving a negative area scale. Areas are multiplied by |det A|, which is never negative.",
        "Reading det A = 0 as 'nothing happens'. It means the plane is squashed flat."
      ]
    },
    "guidance": [
      {
        "prompt": "For A=[[2,1],[3,1]], enter the diagonal products ad and bc.",
        "answer": [
          2,
          3
        ],
        "labels": [
          "ad",
          "bc"
        ],
        "explanation": "The products are 2·1=2 and 1·3=3."
      },
      {
        "prompt": "Subtract these products: ad−bc.",
        "answer": [
          -1
        ],
        "labels": [
          "determinant"
        ],
        "explanation": "A negative determinant means the map reverses orientation. Its magnitude gives the area scale."
      }
    ]
  },
  {
    "id": "q10",
    "title": "Undo calibration",
    "topic": "Matrix inverse",
    "tier": "Basic",
    "sector": "Sensor Array",
    "brief": "Recover two uncalibrated channels.",
    "lesson": "An invertible matrix has a unique inverse. For 2×2 matrices swap the diagonal, negate off-diagonal entries, and divide by the determinant.",
    "prompt": "A=[[2,1],[1,1]]. Enter A inverse in row-major order.",
    "answer": [
      1,
      -1,
      -1,
      2
    ],
    "labels": [
      "inverse 11",
      "inverse 12",
      "inverse 21",
      "inverse 22"
    ],
    "tolerance": 0.01,
    "hints": [
      "The determinant is 1.",
      "The adjugate is [[1,−1],[−1,2]]."
    ],
    "solution": "A⁻¹=[[1,−1],[−1,2]]; multiplying by A gives the identity.",
    "xp": 100,
    "prereqs": [
      "q09"
    ],
    "artifact": {
      "name": "Inverse calibration key",
      "description": "A machined two-channel calibration key. Its paired channels undo mixing and restore the original instrument readings."
    },
    "teaching": {
      "intuition": "The inverse of a matrix A, written A⁻¹, is the move that undoes A: if A sends x to y, then A⁻¹ sends y back to x. Doing one and then the other changes nothing, so AA⁻¹ = A⁻¹A = I, where I is the identity matrix [[1, 0], [0, 1]] that leaves every vector alone. Not every move can be undone. If A squashes the plane flat (det A = 0), two different points land on the same spot, and no move can tell them apart again. For a 2 × 2 matrix [[a, b], [c, d]] whose determinant ad − bc is not 0 there is a short recipe: swap a and d, change the signs of b and c, and divide every entry by the determinant. The middle matrix [[d, −b], [−c, a]] is called the adjugate. Dividing by the determinant makes sense: if A makes areas twice as large, its inverse must halve them.",
      "steps": [
        "Compute det A = ad − bc. If it is 0, stop: there is no inverse.",
        "Form the adjugate [[d, −b], [−c, a]]: swap the diagonal entries and change the signs of the other two.",
        "Divide every entry of the adjugate by det A.",
        "Check by multiplying: A times your answer must give [[1, 0], [0, 1]]."
      ],
      "example": {
        "prompt": "Invert A = [[3, 1], [2, 2]].",
        "steps": [
          "det A = 3 × 2 − 1 × 2 = 4, which is not 0.",
          "Adjugate: swap 3 and 2 on the diagonal and change the signs of 1 and 2, giving [[2, −1], [−2, 3]].",
          "Divide every entry by 4: [[0.5, −0.25], [−0.5, 0.75]]. Check row 1 of A against both columns: 3 × 0.5 + 1 × (−0.5) = 1 and 3 × (−0.25) + 1 × 0.75 = 0."
        ],
        "answer": "A⁻¹ = [[0.5, −0.25], [−0.5, 0.75]]."
      },
      "pitfalls": [
        "Changing the signs of the diagonal entries instead of the two entries off the diagonal.",
        "Forgetting to divide by the determinant. It only looks unnecessary when the determinant is 1.",
        "Inverting each entry, 1/a and so on. That is not the inverse of the matrix."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the determinant of [[2,1],[1,1]].",
        "answer": [
          1
        ],
        "labels": [
          "determinant"
        ],
        "explanation": "2·1−1·1=1, so inversion is valid."
      },
      {
        "prompt": "Enter the first row of its adjugate.",
        "answer": [
          1,
          -1
        ],
        "labels": [
          "adjugate 11",
          "adjugate 12"
        ],
        "explanation": "The first row is (d,−b)=(1,−1). Division by determinant 1 leaves it unchanged."
      }
    ]
  },
  {
    "id": "q11",
    "title": "Two-loop balance",
    "topic": "Linear systems",
    "tier": "Basic",
    "sector": "Power Grid",
    "brief": "Solve two coupled current constraints.",
    "lesson": "A linear system Ax=b asks which input x produces the measured output b. Elimination combines equations without changing their common solutions.",
    "prompt": "Currents satisfy 2x+y=7 and x−y=2. Enter x and y in amperes.",
    "answer": [
      3,
      1
    ],
    "labels": [
      "current x",
      "current y"
    ],
    "tolerance": 0.01,
    "hints": [
      "Add the two equations to eliminate y.",
      "3x=9."
    ],
    "solution": "Adding yields x=3; then 3−y=2 gives y=1 A.",
    "xp": 100,
    "prereqs": [
      "q06"
    ],
    "teaching": {
      "intuition": "A linear system is a set of equations that must all hold at once, such as 3x + 2y = 12 and x − y = −1. Each equation on its own has many solutions: in the plane, all the points of one straight line. The solution of the system is the point that lies on every line at once, where the lines cross. In matrix form the system is Ax = b: A holds the numbers in front of the unknowns, x the unknowns and b the right-hand sides, and the question is which input x gives the output b. Elimination finds it. Adding the same amount to both sides of an equation keeps it true, so you may add one equation, or a multiple of it, to another. Choose the multiple so that one unknown cancels, solve the single equation that is left, then put that value back into an original equation to find the other unknown. Two parallel lines never cross, so some systems have no solution at all.",
      "steps": [
        "Choose an unknown to remove and, if needed, multiply one equation so that the numbers in front of that unknown are opposites.",
        "Add the equations, left side to left side and right side to right side; that unknown cancels.",
        "Solve the one-unknown equation that is left.",
        "Put the value back into an original equation to find the other unknown, then check both equations."
      ],
      "example": {
        "prompt": "Solve 3x + 2y = 12 and x − y = −1.",
        "steps": [
          "Multiply the second equation by 2: 2x − 2y = −2.",
          "Add it to the first: 5x = 10, so x = 2.",
          "Then 2 − y = −1, so y = 3. Check: 3 × 2 + 2 × 3 = 12 and 2 − 3 = −1."
        ],
        "answer": "x = 2 and y = 3."
      },
      "pitfalls": [
        "Adding only the left sides. Whatever is done to one side of an equation must be done to the other.",
        "Multiplying only part of an equation: every term, including the right side, gets the same factor.",
        "Not checking in both original equations, which is what catches sign slips."
      ]
    },
    "guidance": [
      {
        "prompt": "Add 2x+y=7 and x−y=2. Enter the coefficient of x and the right-hand side.",
        "answer": [
          3,
          9
        ],
        "labels": [
          "x coefficient",
          "right-hand side"
        ],
        "explanation": "The y terms cancel; the resulting equation is 3x=9."
      },
      {
        "prompt": "Use x=3 in x−y=2. What is y?",
        "answer": [
          1
        ],
        "labels": [
          "y"
        ],
        "explanation": "3−y=2 implies −y=−1, so y=1."
      }
    ]
  },
  {
    "id": "q12",
    "title": "Three-stage elimination",
    "topic": "Gaussian elimination",
    "tier": "Intermediate",
    "sector": "Power Grid",
    "brief": "Recover three flow rates from nested balances.",
    "lesson": "Back-substitution solves an upper triangular system from its last equation upward.",
    "prompt": "Solve x+2y−z=3, 2y+z=5, and 2z=2. Enter x,y,z.",
    "answer": [
      0,
      2,
      1
    ],
    "labels": [
      "flow x",
      "flow y",
      "flow z"
    ],
    "tolerance": 0.01,
    "hints": [
      "Start with 2z=2.",
      "Then 2y+1=5."
    ],
    "solution": "z=1, y=2, and x=3−4+1=0.",
    "xp": 150,
    "prereqs": [
      "q11"
    ],
    "teaching": {
      "intuition": "Gaussian elimination solves a system of equations by turning it into a staircase. Using the move from the last lesson (add a multiple of one equation to another), it clears the first unknown out of every equation below the first, then the second unknown out of every equation below the second, and so on. What is left is an upper triangular system: the last equation has one unknown, the one above it has two, and the top one has them all. A triangular system is easy, because it is a chain. The bottom equation gives the last unknown straight away. Put that value into the equation above, and it has only one unknown left. Keep climbing until the top. This climb is called back-substitution. Computers solve huge systems this way, with millions of unknowns, because each step is simple and nothing has to be guessed.",
      "steps": [
        "Start with the bottom equation, which has one unknown, and solve it.",
        "Put that value into the equation above, move the known part to the right side and solve for the next unknown.",
        "Repeat up to the top equation.",
        "Check the values in every original equation."
      ],
      "example": {
        "prompt": "Solve x − y + 2z = 5, y + 3z = 7 and 4z = 8.",
        "steps": [
          "Bottom: 4z = 8, so z = 2.",
          "Middle: y + 3 × 2 = 7, so y = 1.",
          "Top: x − 1 + 2 × 2 = 5, so x = 2."
        ],
        "answer": "(x, y, z) = (2, 1, 2)."
      },
      "pitfalls": [
        "Starting at the top, where all three unknowns are still mixed together.",
        "Dropping a sign when substituting: in x − y + 2z, putting in y = 1 subtracts 1.",
        "Forgetting to divide by the number in front: 4z = 8 gives z = 2, not 8."
      ]
    },
    "guidance": [
      {
        "prompt": "From 2z=2, find z.",
        "answer": [
          1
        ],
        "labels": [
          "z"
        ],
        "explanation": "Divide both sides by 2."
      },
      {
        "prompt": "Insert z=1 into 2y+z=5 and solve for y.",
        "answer": [
          2
        ],
        "labels": [
          "y"
        ],
        "explanation": "2y=4, so y=2. Now use the first equation to finish."
      }
    ]
  },
  {
    "id": "q13",
    "title": "Redundant sensors",
    "topic": "Rank",
    "tier": "Intermediate",
    "sector": "Sensor Array",
    "brief": "Count independent measurements.",
    "lesson": "Rank counts independent columns or rows. A row that is a combination of others adds no new information.",
    "prompt": "A has rows (1,2,3), (2,4,6), (0,1,1). Enter rank(A) and nullity(A).",
    "answer": [
      2,
      1
    ],
    "labels": [
      "rank",
      "nullity"
    ],
    "tolerance": 0.01,
    "hints": [
      "Row 2 is twice row 1.",
      "The independent row count plus nullity equals three columns."
    ],
    "solution": "Rows 1 and 3 are independent, giving rank 2; rank-nullity gives nullity 3−2=1.",
    "xp": 150,
    "prereqs": [
      "q12"
    ],
    "teaching": {
      "intuition": "Rank measures how much real information a matrix carries. Each row of a matrix can be read as one measurement, a recipe that mixes the inputs. If one row is just a multiple of another, or a sum of others, it repeats what you already know: a sensor that always reads exactly twice what another sensor reads adds nothing new. Rank counts the rows that are truly independent, rows that cannot be built from the others. Counting independent columns always gives the same number. Nullity counts the opposite: how many independent input directions the matrix cannot see at all, because it sends them to zero. Between them they share out the inputs: rank + nullity = the number of columns. This is the rank–nullity theorem. Elimination finds the rank reliably: subtract multiples of rows to clear the entries below each leading number, and the rows that are not all zeros at the end are the independent ones.",
      "steps": [
        "Look for rows that are multiples or sums of other rows; elimination turns them into rows of zeros.",
        "Count the rows that are left nonzero: that is the rank.",
        "Count the columns of the matrix, the number of inputs.",
        "Nullity = number of columns − rank."
      ],
      "example": {
        "prompt": "A has rows (1, 2, 0, 1), (2, 4, 0, 2) and (0, 0, 1, 3). Find its rank and nullity.",
        "steps": [
          "Row 2 is 2 × row 1, so subtracting 2 × row 1 leaves a row of zeros.",
          "Rows 1 and 3 are independent (only row 3 has anything in column 3), so the rank is 2.",
          "There are 4 columns, so the nullity is 4 − 2 = 2."
        ],
        "answer": "Rank 2; nullity 2."
      },
      "pitfalls": [
        "Counting the nonzero rows without checking whether one row is built from others.",
        "Subtracting the rank from the number of rows. Nullity uses the number of columns.",
        "Expecting the rank to exceed the number of rows or of columns. It is at most the smaller of the two."
      ]
    },
    "guidance": [
      {
        "prompt": "Row 2 is what scalar multiple of row 1?",
        "answer": [
          2
        ],
        "labels": [
          "row multiplier"
        ],
        "explanation": "(2,4,6)=2(1,2,3), so row 2 adds no independent information."
      },
      {
        "prompt": "Rows (1,2,3) and (0,1,1) are independent. If rank is 2 and there are 3 columns, find nullity.",
        "answer": [
          1
        ],
        "labels": [
          "nullity"
        ],
        "explanation": "Rank-nullity gives 3−2=1 invisible input direction."
      }
    ]
  },
  {
    "id": "q14",
    "title": "Invisible actuator motion",
    "topic": "Nullspace",
    "tier": "Intermediate",
    "sector": "Rover Bay",
    "brief": "Find an input that sensors cannot detect.",
    "lesson": "The nullspace consists of all x with Ax=0. A nonzero null vector describes an invisible input direction.",
    "prompt": "A has rows (1,2,3), (0,1,1). Find a null vector with third component 1. Enter all three components.",
    "answer": [
      -1,
      -1,
      1
    ],
    "labels": [
      "null x",
      "null y",
      "null z"
    ],
    "tolerance": 0.01,
    "hints": [
      "The second equation gives y=−1.",
      "Substitute into x+2y+3=0."
    ],
    "solution": "z=1 implies y=−1 and x=−1. A(−1,−1,1)=0.",
    "xp": 150,
    "prereqs": [
      "q13"
    ],
    "teaching": {
      "intuition": "The nullspace of a matrix A is the set of all inputs x that A sends to zero: Ax = 0. A nonzero vector in it is an invisible direction. Push the inputs that way and every output stays exactly the same, like turning two linked dials so that their effects cancel. The nullspace always contains the zero vector, and it is a whole subspace: if x is invisible, so are 2x and −5x, and so is the sum of two invisible vectors. That means a null vector is only fixed up to a scale, so a question has to pin one down, for example by fixing one of its components. To find one, write Ax = 0 as equations, one per row of A, each set equal to 0. When the matrix is already a staircase, fix the chosen component, solve the bottom equation, then climb up as in back-substitution. The number of independent null vectors is the nullity from the last lesson.",
      "steps": [
        "Write one equation per row of A, each equal to 0.",
        "Put in the component that the question fixes.",
        "Solve the simplest equation first, then substitute upwards.",
        "Check: A times your vector must give 0 in every row."
      ],
      "example": {
        "prompt": "A has rows (1, −1, 2) and (0, 2, −1). Find the null vector with z = 4.",
        "steps": [
          "Row 2: 2y − 4 = 0, so y = 2.",
          "Row 1: x − 2 + 2 × 4 = 0, so x = −6.",
          "Check: −6 − 2 + 8 = 0 and 4 − 4 = 0."
        ],
        "answer": "(−6, 2, 4)."
      },
      "pitfalls": [
        "Giving the zero vector. It is always in the nullspace, but it does not have the fixed component.",
        "Writing a vector with as many entries as A has rows. The input has one entry per column.",
        "Checking only one row. Every output must be 0."
      ]
    },
    "guidance": [
      {
        "prompt": "With z=1, solve y+z=0.",
        "answer": [
          -1
        ],
        "labels": [
          "y"
        ],
        "explanation": "The second row equation forces y=−1."
      },
      {
        "prompt": "With y=−1 and z=1, what is 2y+3z?",
        "answer": [
          1
        ],
        "labels": [
          "known terms in row 1"
        ],
        "explanation": "2(−1)+3(1)=1; x must cancel that value for zero output."
      }
    ]
  },
  {
    "id": "q15",
    "title": "Independent toolkit",
    "topic": "Basis and coordinates",
    "tier": "Intermediate",
    "sector": "Rover Bay",
    "brief": "Express a displacement in an oblique frame.",
    "lesson": "A basis is an independent spanning set. Coordinates are coefficients in its linear combination, not necessarily Cartesian coordinates.",
    "prompt": "Basis vectors b₁=(1,1), b₂=(1,−1). Find c₁,c₂ so (4,2)=c₁b₁+c₂b₂.",
    "answer": [
      3,
      1
    ],
    "labels": [
      "coefficient 1",
      "coefficient 2"
    ],
    "tolerance": 0.01,
    "hints": [
      "Use c₁+c₂=4 and c₁−c₂=2.",
      "Add the equations."
    ],
    "solution": "2c₁=6, hence c₁=3 and c₂=1.",
    "xp": 150,
    "prereqs": [
      "q11",
      "q13"
    ],
    "teaching": {
      "intuition": "A basis is a set of building-block vectors from which every vector can be made in exactly one way. In the plane you need two blocks that do not lie along the same line. They must be independent (neither is a multiple of the other) and they must span the plane (together they reach every point). The usual blocks are (1, 0) and (0, 1), and then the coordinates of (5, 4) are simply 5 and 4. But any two independent arrows will do. With blocks b₁ and b₂, the coordinates of a vector v are the two numbers c₁ and c₂ with v = c₁b₁ + c₂b₂: how many of each block you need. Picture a slanted grid drawn along b₁ and b₂; the coordinates count steps along that grid. The same point has different coordinates in different bases, just as one place has different grid references on different maps. Finding them means solving a small linear system.",
      "steps": [
        "Write v = c₁b₁ + c₂b₂ with unknown c₁ and c₂.",
        "Match the x entries and the y entries: that gives two equations.",
        "Solve them by elimination.",
        "Rebuild c₁b₁ + c₂b₂ and check that it gives v."
      ],
      "example": {
        "prompt": "With b₁ = (2, 1) and b₂ = (1, 1), write v = (5, 4) as c₁b₁ + c₂b₂.",
        "steps": [
          "x entries: 2c₁ + c₂ = 5. y entries: c₁ + c₂ = 4.",
          "Subtract the second equation from the first: c₁ = 1, so c₂ = 3.",
          "Check: 1 × (2, 1) + 3 × (1, 1) = (5, 4)."
        ],
        "answer": "c₁ = 1 and c₂ = 3."
      },
      "pitfalls": [
        "Giving the ordinary x and y of the point. In another basis the coordinates are usually different numbers.",
        "Using two blocks on one line, such as (1, 2) and (2, 4). They are not independent, so they are not a basis.",
        "Mixing up the order: c₁ always goes with b₁."
      ]
    },
    "guidance": [
      {
        "prompt": "For target (4,2), add c₁+c₂=4 and c₁−c₂=2. Enter the right-hand side of 2c₁.",
        "answer": [
          6
        ],
        "labels": [
          "combined right side"
        ],
        "explanation": "The second coefficient cancels, leaving 2c₁=6."
      },
      {
        "prompt": "Solve 2c₁=6, then c₂=4−c₁.",
        "answer": [
          3,
          1
        ],
        "labels": [
          "c1",
          "c2"
        ],
        "explanation": "The coefficients are 3 and 1; reconstruct 3(1,1)+(1,−1)=(4,2)."
      }
    ]
  },
  {
    "id": "q16",
    "title": "Shared motion plane",
    "topic": "Subspaces and intersections",
    "tier": "Intermediate",
    "sector": "Orbital Dock",
    "brief": "Find motions allowed by two safety constraints.",
    "lesson": "The intersection of homogeneous linear constraints is a subspace. Independent constraints reduce the number of free coordinates.",
    "prompt": "Allowed v=(x,y,z) obey x+y+z=0 and x−y=0. Enter the allowed vector with z=2 as x,y,z. Then enter the dimension of the whole intersection, counted before z is fixed.",
    "answer": [
      -1,
      -1,
      2,
      1
    ],
    "labels": [
      "x",
      "y",
      "z",
      "dimension"
    ],
    "tolerance": 0.01,
    "hints": [
      "The second equation sets x=y.",
      "Then 2x+2=0."
    ],
    "solution": "x=y=−1. Two independent constraints in R³ leave a one-dimensional line.",
    "xp": 150,
    "prereqs": [
      "q14",
      "q15"
    ],
    "teaching": {
      "intuition": "A subspace is a flat collection of vectors through the origin that is closed: add two of its vectors, or scale one, and you stay inside. Lines and planes through (0, 0, 0) are subspaces; a plane that misses the origin is not. An equation like x + 2y − z = 0, with 0 on the right, is called homogeneous, and its solutions always form a subspace, here a plane through the origin. Asking for vectors that satisfy two such equations means intersecting two planes, and two different planes through the origin meet in a line. The dimension counts the free choices that are left. Three-dimensional space, R³, starts with 3, and each independent equation removes one, so two independent equations leave 3 − 2 = 1: a line. Fixing one coordinate, such as z = 5, then picks out a single point of that line, but the subspace itself is the whole line.",
      "steps": [
        "Use the simpler equation to write one unknown in terms of another.",
        "Substitute into the other equation, then put in the fixed coordinate.",
        "Solve for the rest and check both equations.",
        "For the dimension: number of unknowns − number of independent equations."
      ],
      "example": {
        "prompt": "Find the vector with z = 1 that satisfies x + 2y − z = 0 and y + z = 0, and the dimension of all such vectors.",
        "steps": [
          "y + z = 0 gives y = −z = −1.",
          "Then x + 2 × (−1) − 1 = 0, so x = 3.",
          "Two independent equations in three unknowns leave 3 − 2 = 1 free choice."
        ],
        "answer": "(3, −1, 1); all the solutions form a line, of dimension 1."
      },
      "pitfalls": [
        "Giving the dimension of the single chosen point (0) instead of the whole solution set.",
        "Counting equations that repeat each other. Only independent equations remove a dimension.",
        "Calling a plane that misses the origin a subspace. A subspace must contain the zero vector."
      ]
    },
    "guidance": [
      {
        "prompt": "Use x−y=0 to substitute y=x into x+y+z=0. Enter the resulting coefficient on x and the number of free coordinates after the two independent constraints.",
        "answer": [
          2,
          1
        ],
        "labels": [
          "x coefficient after substitution",
          "free coordinates"
        ],
        "explanation": "Replacing y with x gives x+x+z=2x+z=0, so the x coefficient is 2. Two independent constraints in three coordinates leave one free coordinate; fixing z then selects a particular point on that line."
      },
      {
        "prompt": "Set z=2 and x=y. Solve 2x+2=0; enter x and y.",
        "answer": [
          -1,
          -1
        ],
        "labels": [
          "x",
          "y"
        ],
        "explanation": "Both coordinates are −1. The full intersection still has one free parameter before z is fixed."
      }
    ]
  },
  {
    "id": "q17",
    "title": "Map from probes",
    "topic": "Linear maps",
    "tier": "Intermediate",
    "sector": "Sensor Array",
    "brief": "Reconstruct a linear calibration from basis probes.",
    "lesson": "A linear map is determined by its values on a basis. In standard coordinates these images are the columns of its matrix.",
    "prompt": "T(e₁)=(2,1), T(e₂)=(−1,3). Enter T(3,2).",
    "answer": [
      4,
      9
    ],
    "labels": [
      "output x",
      "output y"
    ],
    "tolerance": 0.01,
    "hints": [
      "Use 3T(e₁)+2T(e₂).",
      "Combine (6,3) and (−2,6)."
    ],
    "solution": "T(3,2)=3(2,1)+2(−1,3)=(4,9).",
    "xp": 150,
    "prereqs": [
      "q06",
      "q15"
    ],
    "teaching": {
      "intuition": "A linear map is a rule T that turns vectors into vectors and respects the two basic operations: T(u + v) = T(u) + T(v) and T(cv) = cT(v). Stretches, turns, shears and projections are all linear; adding a fixed shift is not, because it moves the origin. The striking consequence is that you only need to know where T sends the basis vectors. In the plane these are e₁ = (1, 0) and e₂ = (0, 1). Any vector (x, y) is x lots of e₁ plus y lots of e₂, so T(x, y) = xT(e₁) + yT(e₂). Two probe measurements tell you everything about the map. This is also why every linear map has a matrix: put T(e₁) in the first column and T(e₂) in the second, and multiplying by that matrix is the map. Matrices and linear maps are two views of the same thing.",
      "steps": [
        "Write the input as x e₁ + y e₂.",
        "Scale the known image T(e₁) by x and T(e₂) by y.",
        "Add the two scaled vectors.",
        "Check with the matrix whose columns are T(e₁) and T(e₂)."
      ],
      "example": {
        "prompt": "T(e₁) = (1, 2) and T(e₂) = (3, −1). Find T(2, 1).",
        "steps": [
          "(2, 1) = 2e₁ + e₂, so T(2, 1) = 2T(e₁) + T(e₂).",
          "2 × (1, 2) = (2, 4); adding (3, −1) gives (5, 3).",
          "Matrix check: [[1, 3], [2, −1]] times (2, 1) is (2 + 3, 4 − 1) = (5, 3)."
        ],
        "answer": "T(2, 1) = (5, 3)."
      },
      "pitfalls": [
        "Putting T(e₁) and T(e₂) in the rows of the matrix. They are its columns.",
        "Using the method on a map with a shift, such as T(v) = v + (1, 0). That map is not linear.",
        "Adding T(e₁) and T(e₂) without scaling them by the input's coordinates."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute 3T(e₁) when T(e₁)=(2,1).",
        "answer": [
          6,
          3
        ],
        "labels": [
          "first image x",
          "first image y"
        ],
        "explanation": "Scale both coordinates by the input coefficient 3."
      },
      {
        "prompt": "Compute 2T(e₂) when T(e₂)=(−1,3).",
        "answer": [
          -2,
          6
        ],
        "labels": [
          "second image x",
          "second image y"
        ],
        "explanation": "Scale both coordinates by 2, then add this vector to the first scaled image."
      }
    ]
  },
  {
    "id": "q18",
    "title": "Project a load",
    "topic": "Orthogonal projection",
    "tier": "Intermediate",
    "sector": "Orbital Dock",
    "brief": "Isolate force along a support rail.",
    "lesson": "The projection onto nonzero u is u(u·v)/(u·u). The residual is perpendicular to u.",
    "prompt": "Project v=(4,2) onto the line spanned by u=(1,1). Enter the projected x,y.",
    "answer": [
      3,
      3
    ],
    "labels": [
      "projection x",
      "projection y"
    ],
    "tolerance": 0.01,
    "hints": [
      "u·v=6 and u·u=2.",
      "Multiply u by 3."
    ],
    "solution": "projᵤv=(6/2)(1,1)=(3,3); residual (1,−1) is perpendicular to u.",
    "xp": 150,
    "prereqs": [
      "q03",
      "q15"
    ],
    "teaching": {
      "intuition": "Shine a light straight down onto a line, and a vector v casts a shadow on it. That shadow is the orthogonal projection of v onto the line: the point of the line closest to the tip of v. The leftover piece, the residual (v minus the shadow), sticks out at a right angle to the line; orthogonal means at right angles. If the line runs along a nonzero vector u, the shadow is some multiple αu, where α is the Greek letter alpha. The right multiple is α = (u·v) ÷ (u·u). The dot product u·v measures how far v reaches along u, and dividing by u·u corrects for the length of u, so the formula works whatever the length of u. The projection is projᵤv = ((u·v) ÷ (u·u)) u. Projections split any vector into a part along a direction and a part across it, the idea behind least squares, which finds the best fit to data by projecting.",
      "steps": [
        "Compute u·v and u·u.",
        "Divide: α = (u·v) ÷ (u·u).",
        "Multiply u by α: that vector is the projection.",
        "Check: the residual v − αu has dot product 0 with u."
      ],
      "example": {
        "prompt": "Project v = (1, 7) onto the line along u = (1, 2).",
        "steps": [
          "u·v = 1 + 14 = 15 and u·u = 1 + 4 = 5.",
          "α = 15 ÷ 5 = 3, so the projection is 3u = (3, 6).",
          "Residual: (1, 7) − (3, 6) = (−2, 1), and (−2, 1)·(1, 2) = 0."
        ],
        "answer": "The projection is (3, 6)."
      },
      "pitfalls": [
        "Dividing by the length ‖u‖ instead of u·u, which is the length squared (they agree only when u has length 1).",
        "Giving the number α as the answer. The projection is the vector αu.",
        "Projecting onto the zero vector, which does not define a line."
      ]
    },
    "guidance": [
      {
        "prompt": "For u=(1,1), v=(4,2), compute u·v and u·u.",
        "answer": [
          6,
          2
        ],
        "labels": [
          "numerator",
          "denominator"
        ],
        "explanation": "The dot products are 4+2=6 and 1+1=2."
      },
      {
        "prompt": "Find α=6/2, then the projected x coordinate α·1.",
        "answer": [
          3,
          3
        ],
        "labels": [
          "projection coefficient",
          "projection x"
        ],
        "explanation": "The same coefficient multiplies the y coordinate of u as well."
      }
    ]
  },
  {
    "id": "q19",
    "title": "Build orthonormal axes",
    "topic": "Gram–Schmidt",
    "tier": "Intermediate",
    "sector": "Sensor Array",
    "brief": "Remove overlap between two measurement channels.",
    "lesson": "Gram–Schmidt subtracts projections onto previous orthonormal directions, then normalizes the residual.",
    "prompt": "Let a₁=(1,0,0), a₂=(1,2,0). After Gram–Schmidt, enter q₂.",
    "answer": [
      0,
      1,
      0
    ],
    "labels": [
      "q2 x",
      "q2 y",
      "q2 z"
    ],
    "tolerance": 0.01,
    "hints": [
      "Subtract the projection (1,0,0) from a₂.",
      "Normalize (0,2,0)."
    ],
    "solution": "q₁=(1,0,0); a₂−(q₁·a₂)q₁=(0,2,0), so q₂=(0,1,0).",
    "xp": 150,
    "prereqs": [
      "q18",
      "q02"
    ],
    "teaching": {
      "intuition": "Perpendicular unit axes make every calculation easy: lengths, projections and coordinates all become plain dot products. Vectors that are perpendicular to each other and each of length 1 are called orthonormal. Gram–Schmidt is a recipe that turns any independent vectors a₁, a₂, … into orthonormal ones q₁, q₂, … that span the same space. First, q₁ is a₁ divided by its length. Next, a₂ usually leans partly along q₁, so remove that part, the projection (q₁·a₂)q₁. What is left, the residual, is perpendicular to q₁ by construction. Divide it by its length to get q₂; dividing by the length is called normalizing. With more vectors, keep going: from each new vector subtract its projections onto every q found so far, then normalize. Picture straightening a leaning post until it stands at right angles to the floor, then cutting it to length 1.",
      "steps": [
        "Normalize the first vector: q₁ = a₁ ÷ ‖a₁‖.",
        "Find how far a₂ reaches along q₁: the number q₁·a₂.",
        "Subtract the projection: r = a₂ − (q₁·a₂)q₁, which is perpendicular to q₁.",
        "Normalize what is left: q₂ = r ÷ ‖r‖."
      ],
      "example": {
        "prompt": "Apply Gram–Schmidt to a₁ = (3, 0, 4) and a₂ = (3, 0, −1).",
        "steps": [
          "‖a₁‖ = 5, so q₁ = (0.6, 0, 0.8).",
          "q₁·a₂ = 1.8 + 0 − 0.8 = 1, so the projection is 1 × q₁ = (0.6, 0, 0.8).",
          "Residual: a₂ − (0.6, 0, 0.8) = (2.4, 0, −1.8), with length √(5.76 + 3.24) = 3."
        ],
        "answer": "q₁ = (0.6, 0, 0.8) and q₂ = (0.8, 0, −0.6)."
      },
      "pitfalls": [
        "Normalizing a₂ before subtracting the projection. Subtract first, then divide by the new length.",
        "Subtracting the number q₁·a₂ instead of the vector (q₁·a₂)q₁.",
        "Trying to normalize a zero residual. It means a₂ lay on the same line as a₁, so the vectors were not independent."
      ]
    },
    "guidance": [
      {
        "prompt": "For q₁=(1,0,0), a₂=(1,2,0), compute q₁·a₂.",
        "answer": [
          1
        ],
        "labels": [
          "projection coefficient"
        ],
        "explanation": "Only the first coordinate contributes."
      },
      {
        "prompt": "Subtract the projection (1,0,0) from a₂. Enter the residual and its length.",
        "answer": [
          0,
          2,
          0,
          2
        ],
        "labels": [
          "residual x",
          "residual y",
          "residual z",
          "residual length"
        ],
        "explanation": "The residual is (0,2,0), whose Euclidean length is 2. Divide by 2 to get q₂."
      }
    ]
  },
  {
    "id": "q20",
    "title": "Noisy constant signal",
    "topic": "Least squares",
    "tier": "Intermediate",
    "sector": "Sensor Array",
    "brief": "Estimate a fixed signal from noisy samples.",
    "lesson": "Least squares minimizes the sum of squared residuals. A constant fit equals the sample mean.",
    "prompt": "A constant voltage c is fitted to measurements 2,4,9 V with equal weights. Enter c and the sum of squared residuals.",
    "answer": [
      5,
      26
    ],
    "labels": [
      "fitted voltage",
      "squared error"
    ],
    "tolerance": 0.01,
    "hints": [
      "Average all three samples.",
      "Residuals are −3,−1,4."
    ],
    "solution": "c=15/3=5 V. Squared error=9+1+16=26 V².",
    "xp": 150,
    "prereqs": [
      "q18"
    ],
    "teaching": {
      "intuition": "Measure the same voltage three times and you get three different readings, because every measurement has some noise. Which single value c should you report? Each reading y misses c by a residual, y − c. Least squares picks the c that makes the sum of the squared residuals as small as possible. Squaring does two jobs: misses above and below both count as positive, and big misses count much more than small ones. For a constant the winner is the ordinary average, the mean: add the readings and divide by how many there are. At the mean the residuals balance out to zero, and moving c either way makes the squared total grow. The sum of squared residuals that is left says how scattered the data are around the fit. With equal weights every reading counts the same. This is the simplest case of the method used to fit lines and curves to data in the next lessons.",
      "steps": [
        "Add the readings and divide by how many there are: that is the best constant c.",
        "Subtract c from each reading to get the residuals; they add up to 0.",
        "Square each residual and add the squares."
      ],
      "example": {
        "prompt": "Fit a constant to the readings 2, 3 and 7 V.",
        "steps": [
          "Mean: (2 + 3 + 7) ÷ 3 = 4 V.",
          "Residuals: −2, −1 and 3 V, which add up to 0.",
          "Squares: 4 + 1 + 9 = 14 V². Trying c = 5 instead gives 9 + 4 + 4 = 17, which is worse."
        ],
        "answer": "c = 4 V, with a sum of squared residuals of 14 V²."
      },
      "pitfalls": [
        "Adding the residuals instead of their squares: at the mean they always add up to 0, which says nothing about the fit.",
        "Dividing the sum of squares by the number of readings when the question asks for the sum itself; that would be the mean squared error.",
        "Using the middle reading, the median, instead of the mean. The median makes a different total smallest."
      ]
    },
    "guidance": [
      {
        "prompt": "Sum the three readings 2,4,9 and enter the count.",
        "answer": [
          15,
          3
        ],
        "labels": [
          "sum",
          "count"
        ],
        "explanation": "The equal-weight least-squares constant is their sum divided by their count."
      },
      {
        "prompt": "For fitted value 5, enter squared residuals from readings 2 and 4.",
        "answer": [
          9,
          1
        ],
        "labels": [
          "first squared residual",
          "second squared residual"
        ],
        "explanation": "(2−5)²=9 and (4−5)²=1. Add the third squared residual to finish."
      }
    ]
  },
  {
    "id": "q21",
    "title": "Trend from telemetry",
    "topic": "Normal equations",
    "tier": "Intermediate",
    "sector": "Sensor Array",
    "brief": "Fit a line to three noisy observations.",
    "lesson": "For a full column rank design A, least squares solves AᵀAx=Aᵀb. The residual is orthogonal to the design columns.",
    "prompt": "Fit y=a+bt to samples (t,y)=(0,1),(1,2),(2,2). Enter a and b.",
    "answer": [
      1.1666666666666667,
      0.5
    ],
    "labels": [
      "intercept a",
      "slope b"
    ],
    "tolerance": 0.01,
    "hints": [
      "The normal equations are 3a+3b=5 and 3a+5b=6.",
      "Subtract them to get 2b=1."
    ],
    "solution": "b=1/2; 3a=5−3/2=7/2, so a=7/6.",
    "xp": 150,
    "prereqs": [
      "q20",
      "q12"
    ],
    "teaching": {
      "intuition": "Three or more points rarely lie on one straight line, so no line y = a + bt passes through them all. Least squares picks the intercept a (the height at t = 0) and the slope b (the rise per unit of t) that make the sum of squared vertical misses smallest. In matrix form, each point gives a row (1, t) of a design matrix A, the unknowns are x = (a, b), and we would like Ax = y, which has no exact solution. The best fit solves the normal equations AᵀAx = Aᵀy instead. Here Aᵀ is the transpose of A, its rows and columns swapped, so its first row is all ones and its second row lists the times. The normal equations say that the leftover misses are perpendicular to both columns of A. Written out they are na + (Σt)b = Σy and (Σt)a + (Σt²)b = Σty, where Σ (sigma) means 'add up over all the points' and n is the number of points.",
      "steps": [
        "Work out the sums n, Σt, Σt², Σy and Σty.",
        "Write the normal equations na + (Σt)b = Σy and (Σt)a + (Σt²)b = Σty.",
        "Solve the 2 × 2 system by elimination.",
        "Check: the residuals y − (a + bt) add up to 0."
      ],
      "example": {
        "prompt": "Fit y = a + bt to the points (0, 2), (1, 2) and (2, 5).",
        "steps": [
          "n = 3, Σt = 3, Σt² = 5, Σy = 9 and Σty = 0 + 2 + 10 = 12.",
          "Normal equations: 3a + 3b = 9 and 3a + 5b = 12.",
          "Subtract: 2b = 3, so b = 1.5 and then a = 1.5. The residuals 0.5, −1 and 0.5 add up to 0."
        ],
        "answer": "a = 1.5 and b = 1.5."
      },
      "pitfalls": [
        "Forcing the line through two of the points. The best line usually passes through none of them.",
        "Mixing up Σt² (add the squares) with (Σt)² (square the sum).",
        "Expecting a unique line when every t is the same. The columns of A must be independent (full column rank).",
        "Swapping the answers: the intercept a comes first, then the slope b."
      ]
    },
    "guidance": [
      {
        "prompt": "For times 0,1,2, enter Σ1, Σt, and Σt².",
        "answer": [
          3,
          3,
          5
        ],
        "labels": [
          "sample count",
          "sum times",
          "sum squared times"
        ],
        "explanation": "These define AᵀA=[[3,3],[3,5]]."
      },
      {
        "prompt": "For y=1,2,2, enter Σy and Σty.",
        "answer": [
          5,
          6
        ],
        "labels": [
          "sum y",
          "sum time times y"
        ],
        "explanation": "Σy=5 and Σty=0·1+1·2+2·2=6, the right-hand side of the normal equations."
      }
    ]
  },
  {
    "id": "q22",
    "title": "QR engine",
    "topic": "QR factorization",
    "tier": "Intermediate",
    "sector": "Sensor Array",
    "brief": "Factor a tall calibration matrix without squaring its condition number.",
    "lesson": "For thin QR, A=QR with orthonormal columns in Q and upper triangular R. Entries rᵢⱼ=qᵢ·aⱼ.",
    "prompt": "A has columns (1,0,0) and (1,2,0). Using positive diagonal R, enter r₁₁,r₁₂,r₂₂.",
    "answer": [
      1,
      1,
      2
    ],
    "labels": [
      "R11",
      "R12",
      "R22"
    ],
    "tolerance": 0.01,
    "hints": [
      "Use the axes from Gram–Schmidt.",
      "Q columns are (1,0,0) and (0,1,0)."
    ],
    "solution": "Dot products give R=[[1,1],[0,2]], with Q the first two coordinate axes.",
    "xp": 150,
    "prereqs": [
      "q19",
      "q21"
    ],
    "artifact": {
      "name": "Orthogonal array prism",
      "description": "A sensor-bay prism whose perpendicular faces represent the Q directions, with etched R coefficients preserving the original calibration."
    },
    "teaching": {
      "intuition": "QR factorization splits a matrix A into two simpler pieces, A = QR. Q has orthonormal columns: perpendicular directions of length 1, written compactly as QᵀQ = I, where Qᵀ is the transpose and I is the identity. R is upper triangular, with zeros below its diagonal. Q holds clean directions and R holds the recipe for rebuilding each original column from them. Each entry of R is a dot product, rᵢⱼ = qᵢ·aⱼ: how far column j reaches along direction i. The directions come from Gram–Schmidt on the columns of A, so r₁₁ is the length of a₁, r₁₂ is how far a₂ reaches along q₁, and r₂₂ is the length of what is left of a₂. R is triangular because a₁ uses only q₁, while a₂ uses q₁ and q₂. Thin QR keeps only as many directions as A has columns. Solving Rx = Qᵀb by back-substitution is how computers do least squares reliably.",
      "steps": [
        "Run Gram–Schmidt on the columns a₁ and a₂ to get q₁ and q₂.",
        "r₁₁ = q₁·a₁, which is the length of a₁.",
        "r₁₂ = q₁·a₂, how far a₂ reaches along q₁.",
        "r₂₂ = q₂·a₂, the length of the residual of a₂. With the usual sign choice the diagonal of R is positive, and the entry below it is 0."
      ],
      "example": {
        "prompt": "A has columns a₁ = (0, 3, 4) and a₂ = (5, 3, 4). Find R.",
        "steps": [
          "r₁₁ = ‖a₁‖ = 5 and q₁ = (0, 0.6, 0.8).",
          "r₁₂ = q₁·a₂ = 1.8 + 3.2 = 5.",
          "Residual: a₂ − 5q₁ = (5, 0, 0), so r₂₂ = 5 and q₂ = (1, 0, 0)."
        ],
        "answer": "R = [[5, 5], [0, 5]], and Q has columns (0, 0.6, 0.8) and (1, 0, 0)."
      },
      "pitfalls": [
        "Putting a number below the diagonal of R. R is upper triangular, so its bottom-left entry is 0.",
        "Taking r₁₂ as a₁·a₂ instead of q₁·a₂. Use the unit direction, not the original column.",
        "Choosing a negative diagonal entry. Flipping a column of Q and a row of R is allowed, but the usual convention, and the answer, uses a positive diagonal."
      ]
    },
    "guidance": [
      {
        "prompt": "Using q₁=(1,0,0), compute q₁·a₁ and q₁·a₂.",
        "answer": [
          1,
          1
        ],
        "labels": [
          "R11",
          "R12"
        ],
        "explanation": "These are the top row coefficients of R."
      },
      {
        "prompt": "Using q₂=(0,1,0), compute q₂·a₂ for a₂=(1,2,0).",
        "answer": [
          2
        ],
        "labels": [
          "R22"
        ],
        "explanation": "The second orthonormal axis extracts the second coordinate, giving 2."
      }
    ]
  },
  {
    "id": "q23",
    "title": "Natural growth modes",
    "topic": "Eigenvalues",
    "tier": "Intermediate",
    "sector": "Dynamics Lab",
    "brief": "Identify independent amplification rates.",
    "lesson": "An eigenvector preserves its direction under A; its eigenvalue is the scale factor. Eigenvalues solve det(A−λI)=0.",
    "prompt": "For A=[[3,1],[0,2]], enter its eigenvalues in ascending order.",
    "answer": [
      2,
      3
    ],
    "labels": [
      "smaller eigenvalue",
      "larger eigenvalue"
    ],
    "tolerance": 0.01,
    "hints": [
      "A triangular matrix has its diagonal entries as eigenvalues.",
      "The characteristic polynomial is (3−λ)(2−λ)."
    ],
    "solution": "The roots are λ=2 and λ=3.",
    "xp": 150,
    "prereqs": [
      "q09",
      "q17"
    ],
    "teaching": {
      "intuition": "Most vectors change direction when a matrix acts on them. A few special ones do not: the matrix only stretches, shrinks or flips them along their own line. These are eigenvectors, and the stretch factor is the eigenvalue, written λ (the Greek letter lambda): Av = λv. They are the matrix's natural modes, the directions in which growth or vibration is simple. To find λ without knowing v, rewrite Av = λv as (A − λI)v = 0, where I is the identity. A nonzero v can be sent to 0 only if A − λI squashes the plane flat, so det(A − λI) = 0. For A = [[a, b], [c, d]] this works out to λ² − (a + d)λ + (ad − bc) = 0. Here a + d, the sum of the diagonal, is the trace, and ad − bc is the determinant, so the characteristic equation is λ² − (trace)λ + det = 0. Its two roots add up to the trace and multiply to the determinant. Shortcut: if b or c is 0, the matrix is triangular and the roots are just a and d.",
      "steps": [
        "Find the trace, a + d, and the determinant, ad − bc.",
        "Write the characteristic equation λ² − (trace)λ + det = 0.",
        "Solve it: look for two numbers that add up to the trace and multiply to the determinant, or use the quadratic formula.",
        "Shortcut for a triangular matrix (a 0 above or below the diagonal): the eigenvalues are the diagonal entries.",
        "Check: the two eigenvalues add up to the trace and multiply to the determinant."
      ],
      "example": {
        "prompt": "Find the eigenvalues of A = [[1, 2], [3, 2]].",
        "steps": [
          "Trace: 1 + 2 = 3. Determinant: 1 × 2 − 2 × 3 = −4.",
          "Characteristic equation: λ² − 3λ − 4 = 0.",
          "Two numbers that add up to 3 and multiply to −4 are −1 and 4, so (λ + 1)(λ − 4) = 0.",
          "Check λ = 4 with v = (2, 3): Av = (2 + 6, 6 + 6) = (8, 12) = 4v."
        ],
        "answer": "The eigenvalues are −1 and 4, in ascending order."
      },
      "pitfalls": [
        "Reading the eigenvalues off the diagonal of a matrix that is not triangular. The diagonal of [[1, 2], [3, 2]] says 1 and 2, but its eigenvalues are −1 and 4.",
        "Sign slips in the characteristic equation: it is λ² minus the trace times λ, plus the determinant.",
        "Thinking the entries off the diagonal never matter. They do not change the eigenvalues of a triangular matrix, but in a full matrix they change the determinant, and so the eigenvalues.",
        "Expecting whole numbers every time. Some matrices have irrational eigenvalues, and a rotation has complex ones."
      ]
    },
    "guidance": [
      {
        "prompt": "For A=[[3,1],[0,2]], enter its two diagonal entries in their original order.",
        "answer": [
          3,
          2
        ],
        "labels": [
          "first diagonal",
          "second diagonal"
        ],
        "explanation": "Because A is triangular, these are its eigenvalues."
      },
      {
        "prompt": "Evaluate det(A−2I).",
        "answer": [
          0
        ],
        "labels": [
          "determinant at lambda 2"
        ],
        "explanation": "One diagonal factor is 2−2=0, so the determinant vanishes and 2 is an eigenvalue."
      }
    ]
  },
  {
    "id": "q24",
    "title": "Mode shape",
    "topic": "Eigenvectors",
    "tier": "Intermediate",
    "sector": "Dynamics Lab",
    "brief": "Recover a vibration direction from its rate.",
    "lesson": "For known λ solve (A−λI)v=0. Eigenvectors may be rescaled, so a normalization constraint makes the answer unique.",
    "prompt": "For A=[[3,1],[0,2]] and λ=2, find an eigenvector with y=1. Enter x,y.",
    "answer": [
      -1,
      1
    ],
    "labels": [
      "eigenvector x",
      "eigenvector y"
    ],
    "tolerance": 0.01,
    "hints": [
      "The first row gives x+y=0.",
      "Use y=1."
    ],
    "solution": "(A−2I)v=0 gives x=−y. Thus v=(−1,1), and Av=(−2,2)=2v.",
    "xp": 150,
    "prereqs": [
      "q23",
      "q14"
    ],
    "teaching": {
      "intuition": "Once you know an eigenvalue λ, its eigenvectors are the vectors v that the matrix only scales by λ: Av = λv, or (A − λI)v = 0. Subtract λ from each diagonal entry of A, then look for the nonzero vectors that the new matrix sends to 0, exactly as for a nullspace. Because det(A − λI) = 0, the two rows of A − λI are multiples of each other (one may be all zeros), so together they give only one real equation, such as 3x − 2y = 0. That equation fixes the direction, not the size: (2, 3), (4, 6) and (−2, −3) all satisfy it, since any nonzero multiple of an eigenvector is again an eigenvector for the same λ. So a question pins the scale, for example by asking for the eigenvector with a given y. Picture a sheet of rubber being stretched: an eigenvector is a line drawn on the sheet that stays on its own line, only longer or shorter.",
      "steps": [
        "Subtract λ from both diagonal entries of A to get A − λI.",
        "Take a row that is not all zeros: it gives one equation in x and y, equal to 0.",
        "Put in the coordinate that the question fixes and solve for the other.",
        "Check that Av equals λv."
      ],
      "example": {
        "prompt": "For A = [[1, 2], [3, 2]] and λ = 4, find the eigenvector with y = 3.",
        "steps": [
          "A − 4I = [[−3, 2], [3, −2]]; the second row is minus the first.",
          "Row 1: −3x + 2y = 0. With y = 3: −3x + 6 = 0, so x = 2.",
          "Check: A(2, 3) = (2 + 6, 6 + 6) = (8, 12) = 4 × (2, 3)."
        ],
        "answer": "v = (2, 3)."
      },
      "pitfalls": [
        "Giving the zero vector. It satisfies (A − λI)v = 0, but it is never an eigenvector.",
        "Subtracting λ from every entry of A. Only the diagonal changes, because λI has λ only on its diagonal.",
        "Expecting two different equations. When λ is a true eigenvalue the rows of A − λI repeat each other, so one equation is all you get, and the scale must come from the question."
      ]
    },
    "guidance": [
      {
        "prompt": "For A−2I, enter the first row.",
        "answer": [
          1,
          1
        ],
        "labels": [
          "first-row x coefficient",
          "first-row y coefficient"
        ],
        "explanation": "Subtracting 2 from the diagonal gives [[1,1],[0,0]]."
      },
      {
        "prompt": "With y=1, solve x+1=0.",
        "answer": [
          -1
        ],
        "labels": [
          "x"
        ],
        "explanation": "x must be −1. The second row adds no restriction."
      }
    ]
  },
  {
    "id": "q25",
    "title": "Fast repeated dynamics",
    "topic": "Diagonalization",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Advance a state using its independent modes.",
    "lesson": "If A=PDP⁻¹, then Aⁿ=PDⁿP⁻¹. Raising diagonal eigenvalues to powers advances each mode separately.",
    "prompt": "A=[[3,1],[0,2]], x₀=(0,1). Enter x₃=A³x₀.",
    "answer": [
      19,
      8
    ],
    "labels": [
      "state x",
      "state y"
    ],
    "tolerance": 0.01,
    "hints": [
      "One step gives (1,2); two give (5,4).",
      "The third step is (3·5+4,2·4)."
    ],
    "solution": "x₁=(1,2), x₂=(5,4), x₃=(19,8). Equivalently x₀=(1,0)+(−1,1), so x₃=27(1,0)+8(−1,1).",
    "xp": 200,
    "prereqs": [
      "q24",
      "q10"
    ],
    "teaching": {
      "intuition": "Applying the same matrix again and again, x₁ = Ax₀, x₂ = Ax₁ and so on, is how many systems evolve: a population year by year, a signal bouncing around, a game state turn by turn. Multiplying out Aⁿ (A used n times) is slow, but eigenvectors make it easy. Along an eigenvector the matrix just multiplies by its eigenvalue λ, so after n steps that part has been multiplied by λⁿ. So split the start into eigenvector parts, x₀ = c₁v₁ + c₂v₂; then xₙ = c₁λ₁ⁿv₁ + c₂λ₂ⁿv₂. Each mode grows or shrinks on its own, and the one with the largest |λ| soon takes over. In matrix language this is diagonalization, A = PDP⁻¹: P has the eigenvectors as its columns, D is a diagonal matrix of the eigenvalues, and P⁻¹ is the inverse of P. Then Aⁿ = PDⁿP⁻¹, and Dⁿ just raises each diagonal entry to the power n. This needs two independent eigenvectors, which not every matrix has.",
      "steps": [
        "Find the eigenvalues and an eigenvector for each.",
        "Split the start: solve x₀ = c₁v₁ + c₂v₂ for the amounts c₁ and c₂.",
        "Multiply each amount by its eigenvalue raised to the number of steps.",
        "Recombine: xₙ = c₁λ₁ⁿv₁ + c₂λ₂ⁿv₂. For a few steps, check by multiplying directly."
      ],
      "example": {
        "prompt": "A = [[1, 2], [3, 2]] has the eigenvalue −1 with v₁ = (1, −1) and the eigenvalue 4 with v₂ = (2, 3). Find x₂ = A²x₀ for x₀ = (3, 2).",
        "steps": [
          "Split: c₁(1, −1) + c₂(2, 3) = (3, 2) gives c₁ + 2c₂ = 3 and −c₁ + 3c₂ = 2, so c₂ = 1 and c₁ = 1.",
          "After 2 steps the amounts are 1 × (−1)² = 1 and 1 × 4² = 16.",
          "Recombine: 1 × (1, −1) + 16 × (2, 3) = (33, 47). Direct check: Ax₀ = (7, 13) and A(7, 13) = (33, 47)."
        ],
        "answer": "x₂ = (33, 47)."
      },
      "pitfalls": [
        "Raising each entry of A to the power n. Aⁿ means multiplying the whole matrix by itself n times.",
        "Multiplying by λ × n instead of λⁿ: three steps with λ = 2 multiply by 8, not 6.",
        "Assuming every matrix can be diagonalized. A shear such as [[1, 1], [0, 1]] has only one eigenvector direction."
      ]
    },
    "guidance": [
      {
        "prompt": "Advance x₀=(0,1) once under A=[[3,1],[0,2]].",
        "answer": [
          1,
          2
        ],
        "labels": [
          "x1 first",
          "x1 second"
        ],
        "explanation": "Multiply each row by (0,1) to get x₁=(1,2)."
      },
      {
        "prompt": "Advance x₁=(1,2) once more.",
        "answer": [
          5,
          4
        ],
        "labels": [
          "x2 first",
          "x2 second"
        ],
        "explanation": "x₂=(3·1+2,2·2)=(5,4). One final multiplication gives x₃."
      }
    ]
  },
  {
    "id": "q26",
    "title": "Symmetric mode splitter",
    "topic": "Spectral theorem",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Separate orthogonal modes of a coupled device.",
    "lesson": "Every real symmetric matrix has an orthonormal eigenbasis and real eigenvalues. This allows energy to split cleanly across perpendicular modes.",
    "prompt": "A=[[2,1],[1,2]]. For normalized mode q=(1,1)/√2, enter its eigenvalue and the other eigenvalue.",
    "answer": [
      3,
      1
    ],
    "labels": [
      "q eigenvalue",
      "other eigenvalue"
    ],
    "tolerance": 0.01,
    "hints": [
      "A(1,1)=(3,3).",
      "The trace equals the sum of the two eigenvalues."
    ],
    "solution": "q has eigenvalue 3. The perpendicular direction (1,−1)/√2 has eigenvalue 1.",
    "xp": 200,
    "prereqs": [
      "q24",
      "q19"
    ],
    "teaching": {
      "intuition": "A matrix is symmetric when it equals its own transpose, Aᵀ = A: the entry in row i, column j matches the entry in row j, column i, so the matrix mirrors across its diagonal. Symmetric matrices appear whenever a relation goes both ways equally: stiffness, energy, covariance, distances. The spectral theorem says that every real symmetric matrix has real eigenvalues and eigenvectors that are perpendicular to each other. Divide each eigenvector by its length and you get an orthonormal eigenbasis: perpendicular unit directions along which the matrix is a pure stretch. The spectrum is the list of eigenvalues. Picture a circle: a symmetric matrix stretches it into an ellipse whose two axes are at right angles, and the eigenvalues are the stretches along the axes (a negative one also flips that axis). Two checks help: the eigenvalues add up to the trace, and once one eigenvector is known, the other is simply the perpendicular direction.",
      "steps": [
        "Check that the matrix is symmetric: the two entries off the diagonal are equal.",
        "Apply the matrix to the given direction and read off the scale factor: that is its eigenvalue.",
        "Find the other eigenvalue from the trace (the two add up to it) or by testing the perpendicular direction.",
        "Normalize if asked: dividing by the length changes an eigenvector's length but never its eigenvalue."
      ],
      "example": {
        "prompt": "S = [[5, 3], [3, −3]] is symmetric, and u = (3, 1)/√10 is one of its unit eigenvectors. Find its eigenvalue, the other eigenvalue and the other unit eigenvector.",
        "steps": [
          "S(3, 1) = (15 + 3, 9 − 3) = (18, 6) = 6 × (3, 1). Dividing by √10 does not change the factor, so u has the eigenvalue 6.",
          "The trace is 5 + (−3) = 2, so the other eigenvalue is 2 − 6 = −4. Check with the determinant: 6 × (−4) = −24 = 5 × (−3) − 3 × 3.",
          "The other eigenvector is perpendicular to (3, 1), so it points along (1, −3): S(1, −3) = (5 − 9, 3 + 9) = (−4, 12) = −4 × (1, −3). Its length is √10 too, so the unit vector is (1, −3)/√10."
        ],
        "answer": "Eigenvalues 6 and −4, with perpendicular unit eigenvectors (3, 1)/√10 and (1, −3)/√10."
      },
      "pitfalls": [
        "Using the theorem on a matrix that is not symmetric. [[1, 1], [0, 2]] has the eigenvectors (1, 0) and (1, 1), which are not perpendicular.",
        "Thinking that dividing by √2 or √10 changes the eigenvalue. It only changes the length of the eigenvector.",
        "Expecting the eigenvalues to be positive. Symmetry guarantees real eigenvalues, not positive ones; that needs positive definiteness."
      ]
    },
    "guidance": [
      {
        "prompt": "Apply A=[[2,1],[1,2]] to (1,1).",
        "answer": [
          3,
          3
        ],
        "labels": [
          "output first",
          "output second"
        ],
        "explanation": "The result is three times the input direction."
      },
      {
        "prompt": "Compute trace(A), the sum of diagonal entries.",
        "answer": [
          4
        ],
        "labels": [
          "trace"
        ],
        "explanation": "The two eigenvalues must sum to 4, so knowing one determines the other."
      }
    ]
  },
  {
    "id": "q27",
    "title": "Stretch spectrum",
    "topic": "Singular value decomposition",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Measure strongest and weakest signal amplification.",
    "lesson": "Singular values are square roots of eigenvalues of AᵀA. They are nonnegative and describe stretching between orthonormal input and output directions.",
    "prompt": "A=[[3,0],[0,−2],[0,0]]. Enter its singular values in descending order.",
    "answer": [
      3,
      2
    ],
    "labels": [
      "largest singular value",
      "second singular value"
    ],
    "tolerance": 0.01,
    "hints": [
      "AᵀA=diag(9,4).",
      "Take nonnegative square roots."
    ],
    "solution": "AᵀA has eigenvalues 9 and 4; singular values are 3 and 2.",
    "xp": 200,
    "prereqs": [
      "q26",
      "q22"
    ],
    "artifact": {
      "name": "Singular spectrum lens",
      "description": "An adjustable survey lens engraved with principal stretch factors. It reveals which input directions amplify signal and which conceal it."
    },
    "teaching": {
      "intuition": "Every matrix, even a rectangular one, does the same simple thing in the right coordinates: it takes certain perpendicular input directions, stretches each by a fixed amount, and sends them to perpendicular output directions. This is the singular value decomposition, A = UΣVᵀ. The columns of V are the input directions, the columns of U the output directions, and Σ (capital sigma) holds the stretches, the singular values σ₁ ≥ σ₂ ≥ … ≥ 0. Picture a circle of inputs: A turns it into an ellipse, perhaps tilted in space, and the singular values are the half-lengths of the ellipse's axes. To compute them, form AᵀA, where Aᵀ is the transpose of A (rows and columns swapped). AᵀA is square and symmetric, its eigenvalues are never negative, and the singular values are their square roots. Singular values are lengths, so they are never negative, even when A has negative entries.",
      "steps": [
        "Form AᵀA: its entry in row i, column j is column i of A dotted with column j of A.",
        "Find the eigenvalues of AᵀA; for a 2 × 2 use the trace and the determinant.",
        "Take their nonnegative square roots.",
        "List them from largest to smallest."
      ],
      "example": {
        "prompt": "Find the singular values of A = [[1, 0], [1, 1], [0, 1]].",
        "steps": [
          "The columns are (1, 1, 0) and (0, 1, 1). Each dotted with itself gives 2, and with the other gives 1, so AᵀA = [[2, 1], [1, 2]].",
          "Its trace is 4 and its determinant is 3, so its eigenvalues are 3 and 1.",
          "Square roots: √3 ≈ 1.732 and 1."
        ],
        "answer": "The singular values are √3 ≈ 1.732 and 1."
      },
      "pitfalls": [
        "Giving a negative singular value because A has a negative entry. Singular values are lengths and are never negative.",
        "Using A² instead of AᵀA. A² is not even defined for a rectangular matrix.",
        "Forgetting the square root: the eigenvalues of AᵀA are the squares of the singular values."
      ]
    },
    "guidance": [
      {
        "prompt": "For the mission A, enter the diagonal of AᵀA.",
        "answer": [
          9,
          4
        ],
        "labels": [
          "Gram diagonal 1",
          "Gram diagonal 2"
        ],
        "explanation": "The squared column lengths are 3²=9 and (−2)²=4; columns are perpendicular."
      },
      {
        "prompt": "Take the nonnegative square root of the larger eigenvalue 9.",
        "answer": [
          3
        ],
        "labels": [
          "largest singular value"
        ],
        "explanation": "The largest stretch is 3; take the square root of 4 for the other stretch."
      }
    ]
  },
  {
    "id": "q28",
    "title": "Compress the survey",
    "topic": "Principal component analysis",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Choose the most informative survey axis.",
    "lesson": "PCA diagonalizes the covariance matrix. The leading eigenvector maximizes variance captured by a unit direction.",
    "prompt": "A centered survey has covariance [[4,0],[0,1]]. Enter the fraction of total variance captured by the first principal component and its x,y unit direction with positive x.",
    "answer": [
      0.8,
      1,
      0
    ],
    "labels": [
      "variance fraction",
      "direction x",
      "direction y"
    ],
    "tolerance": 0.01,
    "hints": [
      "Total variance is the trace, 5.",
      "The largest eigenvalue is 4 along the x axis."
    ],
    "solution": "The x axis captures 4/(4+1)=0.8 of the variance; direction (1,0).",
    "xp": 200,
    "prereqs": [
      "q26",
      "q27"
    ],
    "teaching": {
      "intuition": "Principal component analysis, PCA, finds the directions in which a cloud of data points is most spread out. First the data are centred: the average is subtracted, so the cloud sits around the origin. The spread is summed up in the covariance matrix. Its diagonal entries are the variances of the coordinates (the average squared distance from the mean), and the entries off the diagonal, the covariances, say how strongly two coordinates rise and fall together. The covariance matrix is symmetric, so by the spectral theorem it has perpendicular eigenvectors, the principal axes, and the eigenvalue of each axis is the variance of the data along it. The first principal component is the unit eigenvector with the largest eigenvalue: the single direction that keeps the most information. The total variance is the trace, so the share kept by that direction is its eigenvalue divided by the trace. Picture a cigar-shaped cloud: PCA finds its long axis.",
      "steps": [
        "Make sure the data are centred and write down the covariance matrix.",
        "Find its eigenvalues; the largest one belongs to the first principal component.",
        "Find the unit eigenvector for it, with the sign the question asks for.",
        "Share of variance = largest eigenvalue ÷ trace, a number between 0 and 1."
      ],
      "example": {
        "prompt": "Centred data have the covariance matrix [[3, 1], [1, 3]]. Find the first principal component and the share of variance it keeps.",
        "steps": [
          "Trace 6 and determinant 9 − 1 = 8, so the eigenvalues are 4 and 2.",
          "For 4: A − 4I = [[−1, 1], [1, −1]] gives x = y, so the unit direction with positive x is (1, 1)/√2 ≈ (0.707, 0.707).",
          "Share: 4 ÷ 6 ≈ 0.667."
        ],
        "answer": "Direction (0.707, 0.707); it keeps about 0.667 of the variance."
      },
      "pitfalls": [
        "Giving the eigenvalue itself as the share. Divide by the total variance, the trace, to get a number between 0 and 1.",
        "Running PCA on data that are not centred: the first direction then mostly points at the mean.",
        "Ignoring units: if one coordinate is in metres and another in grams, rescaling one changes the answer, so choose the scales on purpose."
      ]
    },
    "guidance": [
      {
        "prompt": "For covariance diag(4,1), enter total variance and largest eigenvalue.",
        "answer": [
          5,
          4
        ],
        "labels": [
          "total variance",
          "leading variance"
        ],
        "explanation": "The trace is 5 and the leading eigenvalue is 4."
      },
      {
        "prompt": "Which positive unit x direction corresponds to the leading diagonal entry?",
        "answer": [
          1,
          0
        ],
        "labels": [
          "direction x",
          "direction y"
        ],
        "explanation": "The x axis is the principal direction because its variance 4 exceeds y variance 1."
      }
    ]
  },
  {
    "id": "q29",
    "title": "Minimum-effort recovery",
    "topic": "Pseudoinverse",
    "tier": "Advanced",
    "sector": "Rover Bay",
    "brief": "Distribute demand across redundant actuators.",
    "lesson": "The Moore–Penrose pseudoinverse chooses the least Euclidean norm solution among exact solutions when the system is underdetermined.",
    "prompt": "Two equal actuators satisfy x₁+x₂=6. Enter the minimum-norm solution x₁,x₂.",
    "answer": [
      3,
      3
    ],
    "labels": [
      "actuator 1",
      "actuator 2"
    ],
    "tolerance": 0.01,
    "hints": [
      "By symmetry, equal sharing is the candidate.",
      "Minimize x₁²+(6−x₁)²."
    ],
    "solution": "The derivative 4x₁−12 vanishes at x₁=3; x₂=3. A⁺=(1/2,1/2)ᵀ.",
    "xp": 200,
    "prereqs": [
      "q27",
      "q20"
    ],
    "teaching": {
      "intuition": "When there are more unknowns than equations, a system has many exact solutions. Two actuators that must deliver a total push of 8 could split it 4 and 4, 8 and 0, or 11 and −3. Which one should a controller choose? A natural answer is the solution that uses the least effort, measured by the Euclidean norm √(x₁² + x₂²), the length of the command vector. Making the length smallest is the same as making its square smallest, which is easier to work with. That choice is exactly what the Moore–Penrose pseudoinverse A⁺ gives: x = A⁺b. Geometrically, all the solutions of one equation such as x₁ + 2x₂ = 10 form a line, and the minimum-norm solution is the point of that line closest to the origin, where a perpendicular from the origin meets it. For one equation a·x = b that point lies along the row of coefficients a: x = (b ÷ (a·a)) a. With equal coefficients this means equal sharing.",
      "steps": [
        "Write the demand as one equation and read off its row of coefficients a.",
        "The closest solution to the origin points along a, so it is x = t·a for some number t.",
        "Put x = t·a into the equation: t = b ÷ (a·a).",
        "Check that the commands meet the demand; any other exact solution is longer."
      ],
      "example": {
        "prompt": "Find the minimum-norm solution of x₁ + 2x₂ = 10.",
        "steps": [
          "a = (1, 2) and a·a = 1 + 4 = 5, so t = 10 ÷ 5 = 2.",
          "x = 2 × (1, 2) = (2, 4). Check: 2 + 2 × 4 = 10.",
          "Its squared length is 4 + 16 = 20, against 100 for the exact solution (10, 0)."
        ],
        "answer": "(x₁, x₂) = (2, 4)."
      },
      "pitfalls": [
        "Assuming equal sharing always. It is the answer only when the coefficients are equal, as in x₁ + x₂ = b.",
        "Trying to make the plain sum x₁ + x₂ smallest. The equation fixes that sum; the norm squares each command.",
        "Picking any exact solution. It meets the demand but usually wastes effort."
      ]
    },
    "guidance": [
      {
        "prompt": "Write x₂=6−x₁. At equal sharing, what is x₁?",
        "answer": [
          3
        ],
        "labels": [
          "first actuator"
        ],
        "explanation": "The symmetry condition x₁=x₂ turns the constraint into 2x₁=6."
      },
      {
        "prompt": "For x₁=3, compute x₂ and the squared norm x₁²+x₂².",
        "answer": [
          3,
          18
        ],
        "labels": [
          "second actuator",
          "squared norm"
        ],
        "explanation": "The solution meets demand 6 with squared norm 9+9=18."
      }
    ]
  },
  {
    "id": "q30",
    "title": "Fragile calibration",
    "topic": "Condition number",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Identify a measurement direction that magnifies error.",
    "lesson": "For full rank A, κ₂(A)=σmax/σmin. A large ratio means some relative input errors can be greatly amplified in solving Ax=b.",
    "prompt": "A=diag(10,0.1). Enter κ₂(A). If b=(10,0.1), then its second coordinate rises to 0.11; enter the new solution x₂.",
    "answer": [
      100,
      1.1
    ],
    "labels": [
      "condition number",
      "new x2"
    ],
    "tolerance": 0.01,
    "hints": [
      "The singular values are 10 and 0.1.",
      "The second equation is 0.1x₂=0.11."
    ],
    "solution": "κ₂=10/0.1=100. The perturbed second equation gives x₂=1.1.",
    "xp": 200,
    "prereqs": [
      "q27",
      "q10"
    ],
    "teaching": {
      "intuition": "Some systems Ax = b are touchy: a tiny change in the measurements b gives a big change in the answer x. The condition number measures this risk. Using the singular values of A, its stretches, it is κ₂(A) = σmax ÷ σmin, the strongest stretch divided by the weakest. κ is the Greek letter kappa, and the 2 says lengths are measured the usual Euclidean way. Why does the weakest stretch matter? To solve Ax = b you undo A, and undoing a direction that A shrinks a lot means blowing that direction back up, together with any error in it. A diagonal matrix is the clearest case: its singular values are the sizes of its diagonal entries. With diag(5, 0.01) the second equation is 0.01x₂ = b₂, so x₂ = 100b₂, and an error of 0.001 in b₂ becomes an error of 0.1 in x₂. A condition number near 1 is safe; a huge one warns that the answer may be mostly noise.",
      "steps": [
        "Find the largest and the smallest singular values; for a diagonal matrix they are the sizes of the diagonal entries.",
        "Divide: κ₂ = σmax ÷ σmin. A singular matrix (σmin = 0) has an infinite condition number.",
        "To see the effect of a change in b, solve the changed equation directly, dividing by its coefficient.",
        "Compare relative changes: the relative change in x is at most κ₂ times the relative change in b."
      ],
      "example": {
        "prompt": "A = diag(8, 0.2) and b = (8, 0.2), so x = (1, 1). Find κ₂, then the new x₂ when b₂ rises to 0.24.",
        "steps": [
          "The singular values are 8 and 0.2, so κ₂ = 8 ÷ 0.2 = 40.",
          "The second equation becomes 0.2x₂ = 0.24, so x₂ = 1.2.",
          "Measured against the whole vectors, b changed by about 0.5% but x by about 14%: about 28 times as much, within the bound of 40."
        ],
        "answer": "κ₂ = 40, and the new x₂ is 1.2."
      },
      "pitfalls": [
        "Multiplying by the small coefficient instead of dividing: 0.2x₂ = 0.24 gives x₂ = 1.2, not 0.048.",
        "Reading κ₂ as the exact error factor for every change. It is the worst case; many changes are amplified less.",
        "Dividing the smallest singular value by the largest. κ₂ is always at least 1."
      ]
    },
    "guidance": [
      {
        "prompt": "For diag(10,0.1), enter largest and smallest singular values.",
        "tolerance": 0.000001,
        "answer": [
          10,
          0.1
        ],
        "labels": [
          "largest stretch",
          "smallest stretch"
        ],
        "explanation": "Positive diagonal entries are the singular values here."
      },
      {
        "prompt": "What is the absolute change in b₂ from 0.1 to 0.11, and the new x₂?",
        "tolerance": 0.000001,
        "answer": [
          0.01,
          1.1
        ],
        "labels": [
          "measurement change",
          "new solution x2"
        ],
        "explanation": "The change is 0.01; dividing new b₂ by 0.1 gives x₂=1.1."
      }
    ]
  },
  {
    "id": "q31",
    "title": "Elastic energy",
    "topic": "Quadratic forms",
    "tier": "Intermediate",
    "sector": "Dynamics Lab",
    "brief": "Evaluate stored energy in a coupled spring model.",
    "lesson": "For symmetric K, elastic energy is ½xᵀKx. Off-diagonal terms contribute twice inside xᵀKx.",
    "prompt": "K=[[4,1],[1,2]] N/m and x=(1,2) m. Enter xᵀKx and the elastic energy.",
    "answer": [
      16,
      8
    ],
    "labels": [
      "quadratic form",
      "energy joules"
    ],
    "tolerance": 0.01,
    "hints": [
      "Kx=(6,5).",
      "Dot (1,2) with (6,5)."
    ],
    "solution": "xᵀKx=6+10=16; stored energy is 8 J.",
    "xp": 150,
    "prereqs": [
      "q06",
      "q03"
    ],
    "teaching": {
      "intuition": "Stretch a spring by x and it stores the energy ½kx², where k is its stiffness. A structure with two coupled springs needs a matrix version. Its stiffness matrix K is symmetric, and for a displacement x = (x₁, x₂) the stored energy is ½xᵀKx. Here xᵀ is the transpose of x: the column x written as a row. So xᵀKx is a row times a matrix times a column, which is a single number, called a quadratic form. Work it out in two moves: first Kx, a vector (the restoring forces), then the dot product of x with it. Written out for K = [[a, b], [b, c]], xᵀKx = ax₁² + 2bx₁x₂ + cx₂². The stiffness b off the diagonal appears twice, because it links x₁ to x₂ and x₂ to x₁: that is the coupling between the springs. The ½ comes from the physics, as in ½kx², so the energy is half the quadratic form. Stiffness in N/m times metres squared gives joules.",
      "steps": [
        "Multiply K by x to get the vector Kx.",
        "Dot x with Kx: that number is xᵀKx.",
        "Check with the expanded form ax₁² + 2bx₁x₂ + cx₂².",
        "Halve it to get the stored energy in joules."
      ],
      "example": {
        "prompt": "K = [[2, 1], [1, 3]] N/m and x = (2, 1) m. Find xᵀKx and the stored energy.",
        "steps": [
          "Kx = (2 × 2 + 1 × 1, 1 × 2 + 3 × 1) = (5, 5) N.",
          "xᵀKx = 2 × 5 + 1 × 5 = 15. Check: 2 × 4 + 2 × 1 × 2 × 1 + 3 × 1 = 8 + 4 + 3 = 15.",
          "Energy: ½ × 15 = 7.5 J."
        ],
        "answer": "xᵀKx = 15, and the stored energy is 7.5 J."
      },
      "pitfalls": [
        "Counting the coupling term once: the expanded form has 2bx₁x₂, not bx₁x₂.",
        "Reporting xᵀKx as the energy. The energy is half of it.",
        "Treating xᵀKx as a matrix or a vector. A row times a matrix times a column gives one number."
      ]
    },
    "guidance": [
      {
        "prompt": "For mission K and x, compute Kx.",
        "answer": [
          6,
          5
        ],
        "labels": [
          "Kx first",
          "Kx second"
        ],
        "explanation": "The rows give 4·1+1·2=6 and 1·1+2·2=5 N."
      },
      {
        "prompt": "Dot x=(1,2) with (6,5).",
        "answer": [
          16
        ],
        "labels": [
          "quadratic form"
        ],
        "explanation": "1·6+2·5=16 J; halve it to obtain stored energy."
      }
    ]
  },
  {
    "id": "q32",
    "title": "Stable stiffness",
    "topic": "Positive definiteness",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Certify that every nonzero displacement stores positive energy.",
    "lesson": "A symmetric 2×2 matrix is positive definite exactly when its first leading principal minor and determinant are positive (Sylvester criterion).",
    "prompt": "K=[[4,1],[1,2]]. Enter its first leading principal minor, determinant, and 1 if positive definite or 0 otherwise.",
    "answer": [
      4,
      7,
      1
    ],
    "labels": [
      "first minor",
      "determinant",
      "positive definite"
    ],
    "tolerance": 0.01,
    "hints": [
      "The first minor is the upper-left entry.",
      "The determinant is 8−1."
    ],
    "solution": "The leading minors are 4 and 7, both positive; K is positive definite.",
    "xp": 200,
    "prereqs": [
      "q31",
      "q09"
    ],
    "teaching": {
      "intuition": "A symmetric matrix K is positive definite when its quadratic form xᵀKx is positive for every nonzero x. For a stiffness matrix this means every possible displacement stores positive energy, so the structure springs back however it is pushed: it is stable. If some displacement gave zero or negative energy, the structure could sag or buckle that way for free. Checking every x is impossible, but for a symmetric 2 × 2 matrix two numbers settle it, by Sylvester's criterion. The leading principal minors are the determinants of the top-left corners: first the 1 × 1 corner, which is just the top-left entry, then the whole 2 × 2 determinant. K is positive definite exactly when both are strictly positive. Positive diagonal entries are not enough: strong coupling off the diagonal can still create a direction of negative energy. A positive definite matrix also has only positive eigenvalues.",
      "steps": [
        "Check that the matrix is symmetric.",
        "First leading minor: the top-left entry.",
        "Second leading minor: the determinant ad − bc.",
        "Positive definite (enter 1) only if both are strictly positive; otherwise it is not (enter 0)."
      ],
      "example": {
        "prompt": "Is K = [[1, 3], [3, 2]] positive definite?",
        "steps": [
          "K is symmetric, and its first minor is 1, which is positive.",
          "Its determinant is 1 × 2 − 3 × 3 = −7, which is negative, so K fails the test.",
          "Indeed x = (1, −1) gives xᵀKx = 1 − 6 + 2 = −3: negative energy."
        ],
        "answer": "The minors are 1 and −7, so K is not positive definite (0)."
      },
      "pitfalls": [
        "Deciding from the diagonal alone. [[1, 3], [3, 2]] has a positive diagonal and is not positive definite.",
        "Accepting a zero minor. The test needs both minors strictly greater than 0.",
        "Using the test on a matrix that is not symmetric; the criterion is for symmetric matrices."
      ]
    },
    "guidance": [
      {
        "prompt": "Enter the first leading principal minor of [[4,1],[1,2]].",
        "answer": [
          4
        ],
        "labels": [
          "first minor"
        ],
        "explanation": "The leading 1×1 submatrix contains only 4."
      },
      {
        "prompt": "Compute its determinant and enter 1 if both leading minors are positive.",
        "answer": [
          7,
          1
        ],
        "labels": [
          "determinant",
          "positive definite flag"
        ],
        "explanation": "det=4·2−1·1=7. Both 4 and 7 are positive, so the flag is 1."
      }
    ]
  },
  {
    "id": "q33",
    "title": "Cholesky assembly",
    "topic": "Cholesky factorization",
    "tier": "Advanced",
    "sector": "Power Grid",
    "brief": "Build a stable triangular solver for a positive definite system.",
    "lesson": "A real symmetric positive definite A has A=LLᵀ with lower triangular L and positive diagonal.",
    "prompt": "A=[[4,2],[2,5]]. Enter L₁₁,L₂₁,L₂₂ for its Cholesky factor.",
    "answer": [
      2,
      1,
      2
    ],
    "labels": [
      "L11",
      "L21",
      "L22"
    ],
    "tolerance": 0.01,
    "hints": [
      "L₁₁²=4, and L₂₁L₁₁=2.",
      "L₂₁²+L₂₂²=5."
    ],
    "solution": "L=[[2,0],[1,2]]; LLᵀ=[[4,2],[2,5]].",
    "xp": 200,
    "prereqs": [
      "q32"
    ],
    "teaching": {
      "intuition": "A positive number has a square root. A symmetric positive definite matrix has something similar: the Cholesky factorization A = LLᵀ, where L is lower triangular (zeros above its diagonal) with positive diagonal entries, and Lᵀ is its transpose. The T means transpose, rows and columns swapped, not a power. Writing L = [[l₁₁, 0], [l₂₁, l₂₂]] and multiplying out LLᵀ gives [[l₁₁², l₁₁l₂₁], [l₁₁l₂₁, l₂₁² + l₂₂²]]. Matching this with A entry by entry gives the recipe: l₁₁ is the square root of the top-left entry, l₂₁ is the entry off the diagonal divided by l₁₁, and l₂₂ is the square root of what is left of the bottom-right entry after taking away l₂₁². Positive definiteness is exactly what keeps those square roots real and positive. Engineers use Cholesky to solve stiffness systems: two triangular systems are quick to solve, and it takes about half the work of general elimination.",
      "steps": [
        "l₁₁ = √a₁₁, the positive square root of the top-left entry.",
        "l₂₁ = a₂₁ ÷ l₁₁.",
        "l₂₂ = √(a₂₂ − l₂₁²), again the positive root.",
        "Check by multiplying L by Lᵀ."
      ],
      "example": {
        "prompt": "Factor A = [[25, −10], [−10, 13]] as LLᵀ.",
        "steps": [
          "l₁₁ = √25 = 5.",
          "l₂₁ = −10 ÷ 5 = −2. The sign stays: only the diagonal of L must be positive.",
          "l₂₂ = √(13 − (−2)²) = √(13 − 4) = 3. Check: LLᵀ = [[25, −10], [−10, 4 + 9]] = A."
        ],
        "answer": "L = [[5, 0], [−2, 3]]."
      },
      "pitfalls": [
        "Forgetting to take away l₂₁² before the last square root: l₂₂ = √(a₂₂ − l₂₁²), not √a₂₂.",
        "Reading Lᵀ as a power of L, or as its inverse.",
        "Choosing a negative square root. The factor with a positive diagonal is the standard one, and it is unique.",
        "Using it on a matrix that is not positive definite: the number under the last root comes out zero or negative."
      ]
    },
    "guidance": [
      {
        "prompt": "Solve L₁₁²=4 using the positive root.",
        "answer": [
          2
        ],
        "labels": [
          "L11"
        ],
        "explanation": "The required positive diagonal gives L₁₁=2."
      },
      {
        "prompt": "Solve 2L₂₁=2, then L₂₂=√(5−L₂₁²).",
        "answer": [
          1,
          2
        ],
        "labels": [
          "L21",
          "L22"
        ],
        "explanation": "L₂₁=1 and L₂₂=√4=2."
      }
    ]
  },
  {
    "id": "q34",
    "title": "Phasor inner product",
    "topic": "Complex vectors",
    "tier": "Advanced",
    "sector": "Signal Forge",
    "brief": "Measure a complex signal against itself.",
    "lesson": "The complex inner product is u* v, where * conjugates and transposes. Conjugation makes u* u real and nonnegative.",
    "prompt": "For z=(1+i,2−i), enter the real and imaginary parts of z* z.",
    "answer": [
      7,
      0
    ],
    "labels": [
      "real part",
      "imaginary part"
    ],
    "tolerance": 0.01,
    "hints": [
      "Each term is the squared magnitude of one component.",
      "|1+i|²=2 and |2−i|²=5."
    ],
    "solution": "z* z=2+5=7+0i; its norm is √7.",
    "xp": 200,
    "prereqs": [
      "q03",
      "q02"
    ],
    "teaching": {
      "intuition": "Signals such as alternating currents are often written with complex numbers a + bi, where i is a number with i² = −1; a is the real part and b the imaginary part. Picture a + bi as the point (a, b) in a plane: its size |a + bi| is the distance √(a² + b²) from the origin. The conjugate of a + bi is a − bi, the same number with the sign of its imaginary part flipped, and a number times its conjugate is its size squared: (a + bi)(a − bi) = a² + b². For complex vectors the plain dot product goes wrong: (2 + i)(2 + i) = 3 + 4i, which is not a size at all. So the complex inner product conjugates the first vector first: u*v, where * means conjugate and transpose. Then z*z adds up |zₖ|² over all the components zₖ, which gives a real, nonnegative total: the squared length of z. Its imaginary part is always 0, which makes a good check.",
      "steps": [
        "Conjugate each component of the first vector: flip the sign of its imaginary part.",
        "Multiply each conjugated component by the matching component of the second vector.",
        "Add the products. For z*z each product is |zₖ|² = a² + b².",
        "Check: z*z has imaginary part 0 and a real part that is not negative."
      ],
      "example": {
        "prompt": "Find z*z for z = (2 + i, 1 − 3i).",
        "steps": [
          "|2 + i|² = 2² + 1² = 5.",
          "|1 − 3i|² = 1² + (−3)² = 10.",
          "Sum: 5 + 10 = 15, with imaginary part 0, so the length of z is √15."
        ],
        "answer": "z*z = 15 + 0i."
      },
      "pitfalls": [
        "Leaving out the conjugate: (2 + i)(2 + i) = 3 + 4i, which is not a size.",
        "Using a² − b² instead of a² + b² for |a + bi|². The conjugate turns the i² = −1 into a plus sign.",
        "Conjugating both vectors. In u*v only the first vector is conjugated."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute |1+i|².",
        "answer": [
          2
        ],
        "labels": [
          "first squared magnitude"
        ],
        "explanation": "Multiply (1−i)(1+i)=1−i²=2."
      },
      {
        "prompt": "Compute |2−i|² and the imaginary part of its squared magnitude.",
        "answer": [
          5,
          0
        ],
        "labels": [
          "second squared magnitude",
          "imaginary part"
        ],
        "explanation": "(2+i)(2−i)=4−i²=5, a real number."
      }
    ]
  },
  {
    "id": "q35",
    "title": "Hermitian coupler",
    "topic": "Hermitian matrices",
    "tier": "Advanced",
    "sector": "Signal Forge",
    "brief": "Check the real spectral behavior of complex coupling.",
    "lesson": "A Hermitian matrix equals its conjugate transpose. Its eigenvalues are real, and it admits a unitary eigenbasis.",
    "prompt": "H=[[2,i],[−i,2]]. Enter its eigenvalues in ascending order.",
    "answer": [
      1,
      3
    ],
    "labels": [
      "smaller eigenvalue",
      "larger eigenvalue"
    ],
    "tolerance": 0.01,
    "hints": [
      "det(H−λI)=(2−λ)²−1.",
      "Solve (2−λ)²=1."
    ],
    "solution": "The characteristic roots are 1 and 3; conjugate off-diagonal entries make H Hermitian.",
    "xp": 200,
    "prereqs": [
      "q34",
      "q26"
    ],
    "teaching": {
      "intuition": "Some signals are easiest to describe with complex numbers, numbers of the form a + bi where i is the imaginary unit with i² = −1. The complex conjugate of a + bi is a − bi: the sign of the imaginary part flips. For a matrix of complex numbers, the conjugate transpose H* swaps rows and columns (the transpose) and then conjugates every entry. A matrix is Hermitian when H* = H. In practice that means every diagonal entry is a real number, and each entry is the conjugate of its mirror image across the diagonal, like i above and −i below. Picture a symmetric matrix whose mirror also flips the sign of every i. Hermitian matrices are the complex version of symmetric ones and keep their best property: every eigenvalue λ (a number with Hv = λv for some nonzero vector v) is real, and the eigenvectors can be chosen at right angles. That is why physics and signal processing use them for quantities that must come out as real measurements, such as energy or power.",
      "steps": [
        "Check that H is Hermitian: the diagonal entries are real and each off-diagonal entry is the conjugate of its mirror entry.",
        "Write H − λI by subtracting λ from each diagonal entry, and take the determinant: (top-left)(bottom-right) − (top-right)(bottom-left).",
        "Multiply the off-diagonal pair with i² = −1. Conjugates multiply to a positive real number: (a + bi)(a − bi) = a² + b².",
        "Solve the resulting real quadratic equation for λ and list the roots from smallest to largest."
      ],
      "example": {
        "prompt": "Find the eigenvalues of H = [[4, 1 + i], [1 − i, 3]].",
        "steps": [
          "The diagonal entries 4 and 3 are real, and 1 − i below is the conjugate of 1 + i above, so H is Hermitian.",
          "det(H − λI) = (4 − λ)(3 − λ) − (1 + i)(1 − i) = (λ² − 7λ + 12) − (1 + 1) = λ² − 7λ + 10.",
          "λ² − 7λ + 10 = (λ − 2)(λ − 5) = 0, so λ = 2 or λ = 5."
        ],
        "answer": "Eigenvalues 2 and 5, both real even though H has complex entries."
      },
      "pitfalls": [
        "Using the plain transpose. Hermitian means equal to the conjugate transpose, so the mirror entry of i must be −i, not i.",
        "Getting the sign of the off-diagonal product wrong. (i)(−i) = −i² = +1, and in general (a + bi)(a − bi) = a² + b² is positive.",
        "Expecting complex eigenvalues because some entries are complex. A Hermitian matrix always has real eigenvalues."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the real and imaginary parts of i(−i).",
        "answer": [
          1,
          0
        ],
        "labels": [
          "product real",
          "product imaginary"
        ],
        "explanation": "i(−i)=−i²=1."
      },
      {
        "prompt": "For det(H−λI)=(2−λ)²−1, what positive number must |2−λ| equal?",
        "answer": [
          1
        ],
        "labels": [
          "absolute difference"
        ],
        "explanation": "Setting the determinant to zero gives (2−λ)²=1, hence two real roots."
      }
    ]
  },
  {
    "id": "q36",
    "title": "Defective drive",
    "topic": "Jordan chains",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Handle a system without enough eigenvectors.",
    "lesson": "A Jordan block J=λI+N with N²=0 satisfies Jⁿ=λⁿI+nλⁿ⁻¹N. Generalized eigenvectors complete the chain when ordinary eigenvectors do not.",
    "prompt": "J=[[2,1],[0,2]]. Enter the entries of J³ in row-major order.",
    "answer": [
      8,
      12,
      0,
      8
    ],
    "labels": [
      "entry 11",
      "entry 12",
      "entry 21",
      "entry 22"
    ],
    "tolerance": 0.01,
    "hints": [
      "Use N=[[0,1],[0,0]], for which N²=0.",
      "The off-diagonal coefficient is 3·2²."
    ],
    "solution": "J³=8I+12N=[[8,12],[0,8]]. J has only one independent eigenvector despite its repeated eigenvalue.",
    "xp": 200,
    "prereqs": [
      "q25"
    ],
    "artifact": {
      "name": "Jordan chain stabilizer",
      "description": "A drive-lab diagnostic module that tracks generalized modes when ordinary eigenvectors cannot span the full state space."
    },
    "teaching": {
      "intuition": "Most 2 × 2 matrices have two independent eigenvectors, two directions they only stretch. Some matrices with a repeated eigenvalue have only one. The standard example is a Jordan block J = [[λ, 1], [0, λ]]. Split it as J = λI + N. Here I is the identity matrix (1s on the diagonal, 0s elsewhere), so λI stretches everything by λ, and N = [[0, 1], [0, 0]] is a push: it sends (x, y) to (y, 0), moving the second coordinate into the first slot and emptying the second. Push twice and nothing is left, so N² = 0. Because λI is plain scaling, it commutes with N (the order of multiplying does not matter), so (λI + N)ⁿ expands like (a + b)ⁿ in ordinary algebra, and every term with N² or a higher power vanishes. What remains is Jⁿ = λⁿI + nλⁿ⁻¹N. That extra factor n is the mark of a defective matrix: a mode that should grow like λⁿ picks up a growing factor n. The ordinary eigenvector v = (1, 0) and the vector w = (0, 1) with (J − λI)w = v form a Jordan chain; w is a generalized eigenvector.",
      "steps": [
        "Read λ from the diagonal and split J = λI + N, where N = J − λI = [[0, 1], [0, 0]].",
        "Check that N² = 0: N moves the second coordinate into the first, and doing that twice leaves nothing.",
        "Expand Jⁿ = (λI + N)ⁿ. Only the first two terms survive: Jⁿ = λⁿI + nλⁿ⁻¹N.",
        "Write the result out: λⁿ on both diagonal entries, nλⁿ⁻¹ in the top-right corner and 0 bottom-left. Enter it row by row."
      ],
      "example": {
        "prompt": "J = [[3, 1], [0, 3]]. Find J⁴.",
        "steps": [
          "λ = 3 and N = [[0, 1], [0, 0]], with N² = 0.",
          "J⁴ = 3⁴I + 4 × 3³N = 81I + 108N.",
          "Check by squaring twice: J² = [[9, 6], [0, 9]] and J⁴ = (J²)² = [[81, 108], [0, 81]]."
        ],
        "answer": "J⁴ = [[81, 108], [0, 81]]."
      },
      "pitfalls": [
        "Raising each entry to the power. The corner of Jⁿ is not 1ⁿ = 1; it grows like nλⁿ⁻¹.",
        "Dropping the factor n. The corner is nλⁿ⁻¹, not λⁿ⁻¹.",
        "Using the two-term formula on a bigger block. A 3 × 3 Jordan block has N² ≠ 0 (only N³ = 0), so a third term appears.",
        "Thinking a repeated eigenvalue always gives two eigenvectors. This J has only one eigenvector direction, (1, 0)."
      ]
    },
    "guidance": [
      {
        "prompt": "For the mission λ=2 and n=3, compute λⁿ.",
        "answer": [
          8
        ],
        "labels": [
          "diagonal coefficient"
        ],
        "explanation": "2³=8 multiplies the identity."
      },
      {
        "prompt": "Compute nλⁿ⁻¹=3·2².",
        "answer": [
          12
        ],
        "labels": [
          "off-diagonal coefficient"
        ],
        "explanation": "This coefficient multiplies N, producing the upper-right entry 12."
      }
    ]
  },
  {
    "id": "q37",
    "title": "Coupled subsystem tensor",
    "topic": "Kronecker products",
    "tier": "Advanced",
    "sector": "Signal Forge",
    "brief": "Combine operators for two separable subsystems.",
    "lesson": "A⊗B replaces each scalar aᵢⱼ by the block aᵢⱼB. Eigenvalue products describe independent tensor-product modes.",
    "prompt": "A=diag(2,3), B=[[1,1],[0,1]]. Enter the four diagonal entries of A⊗B in order.",
    "answer": [
      2,
      2,
      3,
      3
    ],
    "labels": [
      "diagonal 1",
      "diagonal 2",
      "diagonal 3",
      "diagonal 4"
    ],
    "tolerance": 0.01,
    "hints": [
      "The diagonal blocks are 2B and 3B.",
      "Each B block has diagonal (1,1)."
    ],
    "solution": "A⊗B has blocks 2B and 3B on its diagonal, giving (2,2,3,3).",
    "xp": 200,
    "prereqs": [
      "q08",
      "q23"
    ],
    "teaching": {
      "intuition": "Imagine two separate parts of a machine, say a valve with 2 states and a pump with 2 states. Together they have 2 × 2 = 4 joint states: (valve 1, pump 1), (valve 1, pump 2), (valve 2, pump 1), (valve 2, pump 2), listed first-part index first, like reading a two-digit number. If matrix A describes the first part and B the second, the Kronecker product A ⊗ B (read “A kron B”) describes both together. It is built from blocks: take A and replace each number aᵢⱼ in it (the entry in row i, column j) by a whole copy of B multiplied by that number. So a 2 × 2 A and a 2 × 2 B give a 4 × 4 result: sizes multiply rather than add. The shorthand diag(a, b) means the matrix with a and b on the diagonal and 0 elsewhere. A useful fact: every eigenvalue of A ⊗ B is an eigenvalue of A times an eigenvalue of B, because independent parts combine by multiplying. Engineers and quantum physicists build big models from small ones this way.",
      "steps": [
        "Note the sizes: if A is m × n and B is p × q, then A ⊗ B is mp × nq.",
        "Replace each entry aᵢⱼ of A by the block aᵢⱼB. A zero entry of A gives a whole block of zeros.",
        "The diagonal of A ⊗ B runs through the diagonal blocks a₁₁B, a₂₂B, …; read each block's diagonal in turn.",
        "Check: each diagonal entry is a diagonal entry of A times a diagonal entry of B."
      ],
      "example": {
        "prompt": "A = diag(3, −1) and B = [[2, 5], [0, 4]]. Find A ⊗ B and its diagonal.",
        "steps": [
          "The blocks are 3B top-left and −1B bottom-right; the off-diagonal blocks are 0B = 0.",
          "3B = [[6, 15], [0, 12]] and −1B = [[−2, −5], [0, −4]].",
          "A ⊗ B = [[6, 15, 0, 0], [0, 12, 0, 0], [0, 0, −2, −5], [0, 0, 0, −4]], so the diagonal is 6, 12, −2, −4."
        ],
        "answer": "Diagonal (6, 12, −2, −4)."
      },
      "pitfalls": [
        "Multiplying A and B as ordinary matrices. A ⊗ B is a block construction and is bigger than either.",
        "Swapping the order. B ⊗ A holds the same numbers in another arrangement, so its diagonal can come out in a different order.",
        "Scaling only one entry. Each aᵢⱼ multiplies every entry of its copy of B."
      ]
    },
    "guidance": [
      {
        "prompt": "For 2×2 A and 2×2 B, enter the row and column counts of A⊗B.",
        "answer": [
          4,
          4
        ],
        "labels": [
          "rows",
          "columns"
        ],
        "explanation": "Both dimensions multiply: 2·2=4."
      },
      {
        "prompt": "For the block 2B, enter its two diagonal entries.",
        "answer": [
          2,
          2
        ],
        "labels": [
          "block diagonal 1",
          "block diagonal 2"
        ],
        "explanation": "B has diagonal (1,1), so the first block diagonal is (2,2). The other block is 3B."
      }
    ]
  },
  {
    "id": "q38",
    "title": "Traffic equilibrium",
    "topic": "Markov chains",
    "tier": "Advanced",
    "sector": "Network Hub",
    "brief": "Predict the long-run distribution of packet routes.",
    "lesson": "For a column-stochastic transition matrix P, state probabilities evolve by p_next=Pp. A stationary distribution satisfies Pp=p and sums to one.",
    "prompt": "P=[[0.8,0.3],[0.2,0.7]]. Enter the stationary probabilities p₁,p₂.",
    "answer": [
      0.6,
      0.4
    ],
    "labels": [
      "state 1 probability",
      "state 2 probability"
    ],
    "tolerance": 0.01,
    "hints": [
      "The first equation reduces to 0.2p₁=0.3p₂.",
      "Combine the ratio p₁/p₂=1.5 with p₁+p₂=1."
    ],
    "solution": "Balance gives p₁=1.5p₂, hence p₂=0.4 and p₁=0.6.",
    "xp": 200,
    "prereqs": [
      "q24",
      "q11"
    ],
    "teaching": {
      "intuition": "Picture a fleet of drones moving between two depots every hour: some stay, some switch. A Markov chain describes this with a transition matrix P, where the entry in row i, column j is the probability of moving from state j to state i in one step. Each column lists where everything leaving one state goes, so each column adds up to 1; this is the column-stochastic convention. If p = (p₁, p₂) lists the probabilities of being in state 1 and state 2, then one step later the list is p_next = Pp. Run the chain long enough and, when all entries of P are positive, the shares settle down to a stationary distribution: a p that one step leaves unchanged, Pp = p. In the language of eigenvalues, p is an eigenvector of P with eigenvalue 1, scaled so its entries add up to 1 because they are probabilities. At balance, the flow out of each state equals the flow into it. The long-run shares depend only on the switching rates, not on where you start.",
      "steps": [
        "Check that each column of P adds up to 1, so p_next = Pp keeps the total probability at 1.",
        "Write the first row of Pp = p and collect terms: this says flow out of state 1 equals flow into state 1.",
        "That gives a ratio between p₁ and p₂. Combine it with p₁ + p₂ = 1 to find both.",
        "Check that both probabilities lie between 0 and 1 and that Pp gives p back."
      ],
      "example": {
        "prompt": "Find the stationary distribution of P = [[0.9, 0.4], [0.1, 0.6]].",
        "steps": [
          "Row 1 of Pp = p: 0.9p₁ + 0.4p₂ = p₁, so 0.4p₂ = 0.1p₁ and p₁ = 4p₂.",
          "p₁ + p₂ = 1 becomes 5p₂ = 1, so p₂ = 0.2 and p₁ = 0.8.",
          "Check: 0.9 × 0.8 + 0.4 × 0.2 = 0.72 + 0.08 = 0.8 = p₁."
        ],
        "answer": "p = (0.8, 0.2)."
      },
      "pitfalls": [
        "Mixing up conventions. Here columns add up to 1 and p_next = Pp; some books use rows that add up to 1 and multiply on the other side.",
        "Leaving out p₁ + p₂ = 1. The balance equation alone only fixes a ratio, so every multiple of p would pass it.",
        "Giving the larger share to the wrong state. The state that is harder to leave ends up with the larger long-run share.",
        "Using the starting distribution. The stationary distribution does not depend on where the chain starts."
      ]
    },
    "guidance": [
      {
        "prompt": "From 0.2p₁=0.3p₂, compute the ratio p₁/p₂.",
        "answer": [
          1.5
        ],
        "labels": [
          "probability ratio"
        ],
        "explanation": "Divide by 0.2 to obtain p₁=1.5p₂."
      },
      {
        "prompt": "Use 1.5p₂+p₂=1 to find p₂.",
        "answer": [
          0.4
        ],
        "labels": [
          "state 2 probability"
        ],
        "explanation": "2.5p₂=1, so p₂=0.4; use normalization to finish."
      }
    ]
  },
  {
    "id": "q39",
    "title": "Network consensus",
    "topic": "Graph Laplacians",
    "tier": "Advanced",
    "sector": "Network Hub",
    "brief": "Read conservation and connectivity from a network.",
    "lesson": "For an undirected graph, L=D−A is positive semidefinite and L1=0. The dimension of its nullspace equals the number of connected components.",
    "prompt": "A three-node path has L=[[1,−1,0],[−1,2,−1],[0,−1,1]]. Enter L(2,2,2), followed by the number of connected components.",
    "answer": [
      0,
      0,
      0,
      1
    ],
    "labels": [
      "output 1",
      "output 2",
      "output 3",
      "components"
    ],
    "tolerance": 0.01,
    "hints": [
      "A constant state has zero differences across edges.",
      "The path connects all three nodes."
    ],
    "solution": "Every row sums to zero, so L(2,2,2)=0. A connected path has one component and a one-dimensional nullspace.",
    "xp": 200,
    "prereqs": [
      "q14",
      "q32"
    ],
    "teaching": {
      "intuition": "A graph is a set of nodes (dots) joined by edges (lines), like sensors linked by cables. Its adjacency matrix A has a 1 in row i, column j when nodes i and j are joined, and 0 otherwise. The degree of a node is how many edges touch it, and D is the diagonal matrix of degrees. The graph Laplacian is L = D − A. Give every node a value, say a temperature, and collect them in a vector x. Row i of Lx is (degree of i) × (value at i) minus the sum of its neighbours' values: it adds up how much node i disagrees with each neighbour. If all nodes hold the same value there is no disagreement anywhere, so Lx = 0. Writing 1 for the all-ones vector (1, 1, …, 1), this says L1 = 0: every row of L adds up to zero. If the network falls into separate pieces, called connected components, each piece can hold its own constant without any disagreement. So the nullspace of L (all x with Lx = 0) has one dimension per piece, and counting the zero directions of L counts the pieces of the network.",
      "steps": [
        "Build L = D − A: degrees on the diagonal, −1 for each edge between two different nodes, 0 elsewhere.",
        "For Lx, each row is (degree × own value) − (sum of the neighbours' values).",
        "For a constant vector every row gives 0, because every row of L adds up to 0.",
        "Count the connected components (groups of nodes linked by paths). That number is the dimension of the nullspace of L."
      ],
      "example": {
        "prompt": "Nodes 1, 2 and 3 form a triangle and node 4 has no edges. Find L(5, 5, 5, 7) and the number of connected components.",
        "steps": [
          "The degrees are 2, 2, 2 and 0, so L = [[2, −1, −1, 0], [−1, 2, −1, 0], [−1, −1, 2, 0], [0, 0, 0, 0]].",
          "Rows 1 to 3 give 2 × 5 − 5 − 5 = 0. Row 4 is all zeros, so it gives 0 as well.",
          "There are two pieces, the triangle and the lone node, so two components: each piece holds its own constant (5 and 7)."
        ],
        "answer": "L(5, 5, 5, 7) = (0, 0, 0, 0); 2 connected components and a two-dimensional nullspace."
      },
      "pitfalls": [
        "Thinking only the all-ones vector gives Lx = 0. Any vector that is constant on each component does.",
        "Counting nodes or edges instead of connected components.",
        "Forgetting the degrees on the diagonal, or writing +1 for an edge. In L = D − A the off-diagonal entries for edges are −1.",
        "Expecting a connected graph to have no zero eigenvalue. It has exactly one."
      ]
    },
    "guidance": [
      {
        "prompt": "For the middle row (−1,2,−1), compute its dot product with (2,2,2).",
        "answer": [
          0
        ],
        "labels": [
          "middle output"
        ],
        "explanation": "−2+4−2=0, expressing no local disagreement."
      },
      {
        "prompt": "How many connected components does a three-node path have, and what is its Laplacian nullity?",
        "answer": [
          1,
          1
        ],
        "labels": [
          "components",
          "nullity"
        ],
        "explanation": "Every node is reachable from every other, so there is one component and one constant null direction."
      }
    ]
  },
  {
    "id": "q40",
    "title": "Optimal power dispatch",
    "topic": "Quadratic optimization",
    "tier": "Advanced",
    "sector": "Power Grid",
    "brief": "Choose a dispatch that minimizes a convex cost.",
    "lesson": "For f(x)=½xᵀQx−bᵀx with symmetric positive definite Q, the unique minimizer solves Qx=b because ∇f=Qx−b.",
    "prompt": "Q=diag(2,4), b=(6,8). Enter the minimizer x₁,x₂ and minimum f.",
    "answer": [
      3,
      2,
      -17
    ],
    "labels": [
      "optimal x1",
      "optimal x2",
      "minimum cost"
    ],
    "tolerance": 0.01,
    "hints": [
      "Solve 2x₁=6 and 4x₂=8.",
      "Evaluate ½(2·9+4·4)−(18+16)."
    ],
    "solution": "x=(3,2). f=17−34=−17; positive definiteness guarantees the unique global minimum.",
    "xp": 200,
    "prereqs": [
      "q32",
      "q11"
    ],
    "teaching": {
      "intuition": "Many engineering costs are quadratic: they grow with the square of how hard you push. With one command x, the cost f(x) = ½qx² − bx with q > 0 is a bowl, and its lowest point is where its slope qx − b is zero, at x = b ÷ q. With several commands x = (x₁, x₂), the same bowl is f(x) = ½xᵀQx − bᵀx. Here xᵀ is x written as a row, so xᵀQx is one number; for Q = diag(2, 4), the matrix with 2 and 4 on its diagonal and 0 elsewhere, it is 2x₁² + 4x₂². Likewise bᵀx = b₁x₁ + b₂x₂. Q is symmetric (equal to its transpose) and positive definite, meaning xᵀQx > 0 for every nonzero x, so the bowl curves upward in every direction and has exactly one lowest point. The gradient ∇f is the list of slopes in each coordinate direction (the partial derivatives), and for this f it is ∇f = Qx − b. At the bottom of the bowl every slope is zero, so the best x solves the linear system Qx = b. The ½ is there so the 2 from differentiating a square cancels. Optimization becomes solving equations.",
      "steps": [
        "Check that Q is symmetric and positive definite (for a diagonal Q, all diagonal entries positive), so there is one lowest point.",
        "Set the gradient to zero: Qx = b. For a diagonal Q this is one division per coordinate.",
        "Put the answer back into the original cost, keeping the ½: f = ½xᵀQx − bᵀx.",
        "Quick check: at the minimizer, f = −½bᵀx."
      ],
      "example": {
        "prompt": "Minimize f(x) = ½xᵀQx − bᵀx with Q = diag(4, 2) and b = (8, 2).",
        "steps": [
          "Qx = b means 4x₁ = 8 and 2x₂ = 2, so x = (2, 1).",
          "½xᵀQx = ½(4 × 2² + 2 × 1²) = ½ × 18 = 9, and bᵀx = 8 × 2 + 2 × 1 = 18.",
          "f = 9 − 18 = −9. Check: −½bᵀx = −½ × 18 = −9."
        ],
        "answer": "Minimizer x = (2, 1); minimum cost −9."
      },
      "pitfalls": [
        "Dropping the ½ when evaluating the cost. The minimizer stays right but the minimum value comes out wrong.",
        "Expecting a positive minimum. Because of the −bᵀx term, the lowest cost is often negative.",
        "Setting x = b instead of solving Qx = b.",
        "Using ∇f = Qx − b for a matrix that is not symmetric. The formula assumes Q is symmetric."
      ]
    },
    "guidance": [
      {
        "prompt": "Solve 2x₁=6 and 4x₂=8.",
        "answer": [
          3,
          2
        ],
        "labels": [
          "optimal x1",
          "optimal x2"
        ],
        "explanation": "The diagonal quadratic separates into two scalar linear equations."
      },
      {
        "prompt": "At x=(3,2), compute xᵀQx and bᵀx.",
        "answer": [
          34,
          34
        ],
        "labels": [
          "quadratic term before half",
          "linear term"
        ],
        "explanation": "xᵀQx=2·9+4·4=34 and bᵀx=6·3+8·2=34; apply the half factor only to the first."
      }
    ]
  },
  {
    "id": "q41",
    "title": "Constrained allocation",
    "topic": "Lagrange multipliers",
    "tier": "Advanced",
    "sector": "Power Grid",
    "brief": "Minimize actuator effort under a conservation law.",
    "lesson": "Equality-constrained quadratic problems combine the gradient condition with the constraint. With unequal costs, optimal sharing need not be equal.",
    "prompt": "Minimize f=x²+2y² subject to x+y=6. Enter optimal x,y and f.",
    "answer": [
      4,
      2,
      24
    ],
    "labels": [
      "optimal x",
      "optimal y",
      "minimum effort"
    ],
    "tolerance": 0.01,
    "hints": [
      "Gradient balance gives 2x=4y.",
      "Use x=2y in the constraint."
    ],
    "solution": "x=2y and x+y=6 give y=2,x=4. Cost is 16+8=24; strict convexity guarantees uniqueness.",
    "xp": 200,
    "prereqs": [
      "q40",
      "q29"
    ],
    "teaching": {
      "intuition": "Suppose two motors must share a fixed job: their outputs x and y must add up to 6, but motor y costs twice as much effort per unit squared. The constraint x + y = 6 limits you to a line of allowed choices, and the cost f = x² + 2y² is a bowl over the plane. The best point on the line is where moving a little load from one motor to the other no longer helps. Write ∂f/∂x (read “partial f by partial x”) for the slope of f when only x changes. Moving a small amount from y to x changes the cost by about (∂f/∂x − ∂f/∂y) times that amount, so at the optimum the two marginal costs must match: 2x = 4y. Lagrange turned this into a rule: at the best point the gradient of the cost is a multiple of the gradient of the constraint, ∇f = λ∇g, where g(x, y) = x + y and the number λ is the Lagrange multiplier. Here ∇g = (1, 1), so ∇f = (λ, λ): equal marginal costs. λ also means something: it is how fast the minimum cost rises per extra unit of required total. The cheaper motor does more of the work.",
      "steps": [
        "Write the cost f and the constraint g = (required total).",
        "Set each partial derivative of f equal to λ times the matching partial derivative of g. Here both partials of g are 1, so the partials of f are equal.",
        "Solve that balance together with the constraint.",
        "Evaluate the original cost at the solution. A bowl-shaped cost on a line has exactly one minimum."
      ],
      "example": {
        "prompt": "Minimize f = x² + 4y² subject to x + y = 10.",
        "steps": [
          "∂f/∂x = 2x and ∂f/∂y = 8y. Both equal λ, so 2x = 8y and x = 4y.",
          "The constraint gives 4y + y = 10, so y = 2 and x = 8.",
          "Cost: 8² + 4 × 2² = 64 + 16 = 80, and λ = 2x = 16."
        ],
        "answer": "(x, y) = (8, 2); minimum cost 80; multiplier λ = 16."
      },
      "pitfalls": [
        "Splitting the load equally. With unequal weights the cheaper variable carries more.",
        "Minimizing f without the constraint. The free minimum (0, 0) does not add up to the required total.",
        "Equating the costs instead of the marginal costs. For x² + 2y² the condition is equal slopes, 2x = 4y, not x² = 2y²."
      ]
    },
    "guidance": [
      {
        "prompt": "For f=x²+2y², enter the coefficients in marginal costs ∂f/∂x and ∂f/∂y.",
        "answer": [
          2,
          4
        ],
        "labels": [
          "x derivative coefficient",
          "y derivative coefficient"
        ],
        "explanation": "The gradients are 2x and 4y; optimal feasible redistribution equates them."
      },
      {
        "prompt": "Use x=2y and x+y=6 to find y.",
        "answer": [
          2
        ],
        "labels": [
          "optimal y"
        ],
        "explanation": "3y=6, so y=2. Then determine x and evaluate the cost."
      }
    ]
  },
  {
    "id": "q42",
    "title": "Weighted sensor fusion",
    "topic": "Weighted least squares",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Give accurate sensors greater influence.",
    "lesson": "Weighted least squares minimizes Σwᵢ(c−yᵢ)². The constant estimate is Σwᵢyᵢ/Σwᵢ; inverse-variance weights favor precise measurements.",
    "prompt": "Two sensors read 2 and 8 V with weights 3 and 1. Enter the fused voltage and weighted squared error.",
    "answer": [
      3.5,
      27
    ],
    "labels": [
      "fused voltage",
      "weighted error"
    ],
    "tolerance": 0.01,
    "hints": [
      "Compute (3·2+1·8)/(3+1).",
      "The residuals are 1.5 and −4.5."
    ],
    "solution": "c=14/4=3.5 V. Weighted error=3·2.25+20.25=27.",
    "xp": 200,
    "prereqs": [
      "q20",
      "q21"
    ],
    "teaching": {
      "intuition": "Two sensors measure the same voltage but disagree, and one is more trustworthy. Plain averaging treats them equally. Weighted least squares gives each reading yᵢ a positive weight wᵢ (the subscript i numbers the readings) and picks the single value c that makes the weighted squared error E(c) = Σwᵢ(c − yᵢ)² as small as possible. The symbol Σ means: add up the term for every reading. Each term is a squared miss multiplied by how much we trust that sensor, so missing a trusted reading costs more. Setting the slope of E to zero gives Σwᵢ(c − yᵢ) = 0, so c = Σwᵢyᵢ ÷ Σwᵢ, a weighted average. Picture a seesaw with weights wᵢ hung at positions yᵢ: c is the balance point, pulled toward the heavy end. In statistics the usual weights are 1 ÷ variance, so a sensor with half the noise spread counts four times as much. The error left over, E(c), tells you how badly the readings disagree even after the best compromise.",
      "steps": [
        "Multiply each reading by its weight and add: Σwᵢyᵢ.",
        "Divide by the total weight Σwᵢ (not by the number of readings) to get c.",
        "Find each residual c − yᵢ, square it, multiply by its weight, and add to get the weighted squared error."
      ],
      "example": {
        "prompt": "Three sensors read 1, 4 and 10 V with weights 2, 2 and 1. Find the fused voltage and the weighted squared error.",
        "steps": [
          "Σwᵢyᵢ = 2 × 1 + 2 × 4 + 1 × 10 = 20 and Σwᵢ = 5, so c = 20 ÷ 5 = 4 V.",
          "The residuals c − yᵢ are 3, 0 and −6.",
          "Weighted error = 2 × 3² + 2 × 0² + 1 × 6² = 18 + 0 + 36 = 54."
        ],
        "answer": "Fused voltage 4 V; weighted squared error 54 V²."
      },
      "pitfalls": [
        "Dividing by the number of sensors instead of the total weight.",
        "Weighting the residual before squaring it. The weight multiplies the square, w(c − y)², not (w(c − y))².",
        "Expecting the estimate halfway between the readings. It moves toward the reading with the larger weight."
      ]
    },
    "guidance": [
      {
        "prompt": "For readings 2,8 with weights 3,1, enter Σwy and Σw.",
        "answer": [
          14,
          4
        ],
        "labels": [
          "weighted sum",
          "weight sum"
        ],
        "explanation": "3·2+1·8=14, and 3+1=4."
      },
      {
        "prompt": "At c=3.5, compute the first weighted squared residual 3(2−3.5)².",
        "answer": [
          6.75
        ],
        "labels": [
          "first weighted error"
        ],
        "explanation": "The residual is −1.5, its square is 2.25, and weighting gives 6.75. Add the second weighted error to finish."
      }
    ]
  },
  {
    "id": "q43",
    "title": "Matrix workbench",
    "topic": "Matrix arithmetic and transpose",
    "tier": "Basic",
    "sector": "Sensor Array",
    "brief": "Combine two calibration corrections and exchange input/output indexing.",
    "lesson": "Matrix addition and scalar multiplication act entry by entry. Transposition exchanges rows and columns: (Aᵀ)ᵢⱼ=Aⱼᵢ.",
    "prompt": "A=[[1,2],[3,4]], B=[[2,0],[−1,1]]. Enter (2A+B)ᵀ in row-major order.",
    "answer": [
      4,
      5,
      4,
      9
    ],
    "labels": [
      "entry 11",
      "entry 12",
      "entry 21",
      "entry 22"
    ],
    "tolerance": 0.01,
    "hints": [
      "First compute 2A+B=[[4,4],[5,9]].",
      "Exchange its off-diagonal entries when transposing."
    ],
    "solution": "2A=[[2,4],[6,8]], so 2A+B=[[4,4],[5,9]]. Transposing gives [[4,5],[4,9]].",
    "xp": 100,
    "prereqs": [
      "q06"
    ],
    "teaching": {
      "intuition": "A matrix is a rectangular table of numbers. An m × n matrix has m rows (across) and n columns (down), and the entry in row i, column j is written aᵢⱼ. The notation [[1, 2], [3, 4]] lists the rows: the first row is 1, 2 and the second row is 3, 4. Two matrices of the same shape add entry by entry: top-left plus top-left, and so on, like adding two price lists item by item. Multiplying by a single number, a scalar, multiplies every entry, so 2A doubles everything. The transpose Aᵀ flips the table over its main diagonal (top-left to bottom-right): row 1 becomes column 1, row 2 becomes column 2, so (Aᵀ)ᵢⱼ = aⱼᵢ. Diagonal entries stay where they are and every other entry swaps with its mirror image; an m × n matrix becomes n × m. Transposes matter because they turn “what goes into output i” into “where input i goes”, and they appear in dot products, least squares and symmetric matrices. Row-major order means listing the entries row by row, left to right.",
      "steps": [
        "Scale: multiply every entry of the matrix by the number in front of it.",
        "Add: add matching entries. Both matrices must have the same shape.",
        "Transpose: write row 1 as column 1 and row 2 as column 2. For a 2 × 2 matrix the diagonal stays and the two off-diagonal entries swap.",
        "List the final entries in row-major order: row 1 left to right, then row 2."
      ],
      "example": {
        "prompt": "A = [[2, −1], [0, 3]] and B = [[1, 4], [−2, 1]]. Find (3A − B)ᵀ.",
        "steps": [
          "3A = [[6, −3], [0, 9]].",
          "3A − B = [[6 − 1, −3 − 4], [0 − (−2), 9 − 1]] = [[5, −7], [2, 8]].",
          "Transposing keeps the diagonal 5 and 8 and swaps −7 with 2: [[5, 2], [−7, 8]]."
        ],
        "answer": "(3A − B)ᵀ = [[5, 2], [−7, 8]], or 5, 2, −7, 8 in row-major order."
      },
      "pitfalls": [
        "Transposing only one matrix of a sum. (2A + B)ᵀ = 2Aᵀ + Bᵀ, so transpose both parts or the finished sum.",
        "Confusing the transpose with the inverse. Aᵀ only rearranges entries; it does not undo A.",
        "Moving the diagonal. Transposing keeps a₁₁ and a₂₂ in place.",
        "Adding matrices of different shapes. A 2 × 3 matrix and a 3 × 2 matrix cannot be added."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the first row of 2A+B.",
        "answer": [
          4,
          4
        ],
        "labels": [
          "sum 11",
          "sum 12"
        ],
        "explanation": "2(1,2)+(2,0)=(4,4)."
      },
      {
        "prompt": "Compute the second row of 2A+B.",
        "answer": [
          5,
          9
        ],
        "labels": [
          "sum 21",
          "sum 22"
        ],
        "explanation": "2(3,4)+(−1,1)=(5,9). Now use these rows as columns of the transpose."
      }
    ]
  },
  {
    "id": "q44",
    "title": "Eliminate the coupled manifold",
    "topic": "Full row reduction",
    "tier": "Intermediate",
    "sector": "Power Grid",
    "brief": "Separate three tightly coupled flow constraints.",
    "lesson": "Elementary row operations preserve the solution set. Reduce the augmented matrix by creating pivots and clearing their columns, including entries above each pivot.",
    "prompt": "Reduce the augmented system x+y+z=6, 2x+3y+z=11, x−y+2z=5 to reduced row echelon form. Enter the final right-hand column x,y,z.",
    "answer": [
      1,
      2,
      3
    ],
    "labels": [
      "x",
      "y",
      "z"
    ],
    "tolerance": 0.01,
    "hints": [
      "Use R₂←R₂−2R₁ and R₃←R₃−R₁ to get rows (0,1,−1|−1) and (0,−2,1|−1).",
      "Then R₃←R₃+2R₂ gives (0,0,−1|−3); normalize and clear above."
    ],
    "solution": "After eliminating the first column, the second and third equations are y−z=−1 and −2y+z=−1. Add twice the second row to the third: −z=−3. Normalize to z=3, clear z from the y row to get y=2, then clear y,z from row 1 to get x=1. The augmented RREF is [I | (1,2,3)ᵀ].",
    "xp": 150,
    "prereqs": [
      "q12",
      "q43"
    ],
    "teaching": {
      "intuition": "A system of equations such as x + y + z = 6 can be stored as an augmented matrix: each row holds one equation's coefficients, then a bar, then its right-hand side. Three row operations never change the solutions: swap two rows, multiply a row by a nonzero number, and add a multiple of one row to another. R₂ ← R₂ − 2R₁ means “replace row 2 by row 2 minus twice row 1”. Each operation is exactly what you could do to the equations themselves. The goal is reduced row echelon form, RREF: each nonzero row starts with a 1 called its pivot, each pivot sits to the right of the one above it, and every other entry in a pivot's column is 0, above as well as below. When the left part becomes the identity matrix I (1s on the diagonal, 0s elsewhere), each row reads x = …, y = …, z = …, and the right-hand column is the solution. Picture peeling the equations apart until each unknown stands alone. Row reduction is the engine behind solving systems, inverting matrices and finding rank.",
      "steps": [
        "Write the augmented matrix [A | b], one row per equation.",
        "Use row 1 to make zeros below its pivot by subtracting multiples of row 1 from the rows below.",
        "Move to the next column and repeat, so the left part becomes upper triangular (zeros below the diagonal).",
        "Scale each pivot to 1, then work upward, clearing the entries above each pivot.",
        "Read the solution from the right-hand column of [I | solution] and check it in the original equations."
      ],
      "example": {
        "prompt": "Reduce x + 2y + z = 7, 2x + y + z = 8, x + y + 2z = 9 to RREF.",
        "steps": [
          "R₂ ← R₂ − 2R₁ gives (0, −3, −1 | −6) and R₃ ← R₃ − R₁ gives (0, −1, 1 | 2). Swap these two rows so the simpler pivot −1 comes first.",
          "R₃ ← R₃ − 3R₂: (0, −3, −1 | −6) − 3(0, −1, 1 | 2) = (0, 0, −4 | −12). Divide by −4: z = 3.",
          "Multiply R₂ by −1 to get (0, 1, −1 | −2), then add the z row: (0, 1, 0 | 1), so y = 1.",
          "Clear row 1: (1, 2, 1 | 7) − (0, 0, 1 | 3) − 2(0, 1, 0 | 1) = (1, 0, 0 | 2), so x = 2. Check: 2 + 2 + 3 = 7."
        ],
        "answer": "RREF = [I | (2, 1, 3)ᵀ]: x = 2, y = 1, z = 3."
      },
      "pitfalls": [
        "Changing the left side but not the right. A row operation acts on the whole row, including the number after the bar.",
        "Stopping at triangular form. RREF also clears the entries above each pivot.",
        "Sign slips when subtracting rows. Subtract every entry, and subtracting a negative entry adds it.",
        "Multiplying a row by 0. That throws away an equation and is not an allowed row operation."
      ]
    },
    "guidance": [
      {
        "prompt": "Apply R₂←R₂−2R₁ to the actual system. Enter new coefficients of y,z and the right-hand side.",
        "answer": [
          1,
          -1,
          -1
        ],
        "labels": [
          "y coefficient",
          "z coefficient",
          "right-hand side"
        ],
        "explanation": "(2,3,1|11)−2(1,1,1|6)=(0,1,−1|−1)."
      },
      {
        "prompt": "The updated third row is (0,−2,1|−1). Add twice the updated second row. Enter z coefficient and right-hand side.",
        "answer": [
          -1,
          -3
        ],
        "labels": [
          "z coefficient",
          "right-hand side"
        ],
        "explanation": "1+2(−1)=−1 and −1+2(−1)=−3, so −z=−3. Back-substitute, then clear above pivots."
      }
    ]
  },
  {
    "id": "q45",
    "title": "Pivot before dividing",
    "topic": "Pivoted LU",
    "tier": "Intermediate",
    "sector": "Power Grid",
    "brief": "Factor a solvable system whose first diagonal entry is zero.",
    "lesson": "Partial pivoting swaps a larger available pivot into position before elimination. With the convention PA=LU, P records row swaps and L records elimination multipliers.",
    "prompt": "A=[[0,2],[1,3]]. Swap its two rows, then factor PA=LU with unit diagonal L. Enter the elimination multiplier L₂₁ and U₁₁,U₁₂,U₂₂.",
    "answer": [
      0,
      1,
      3,
      2
    ],
    "labels": [
      "L21",
      "U11",
      "U12",
      "U22"
    ],
    "tolerance": 0.01,
    "hints": [
      "After the swap, PA=[[1,3],[0,2]].",
      "The entry below the first pivot is already zero."
    ],
    "solution": "P=[[0,1],[1,0]] gives PA=[[1,3],[0,2]], already upper triangular. Thus L=I, multiplier L₂₁=0, and U=[[1,3],[0,2]]. The initial zero pivot indicates a need to swap, not singularity.",
    "xp": 150,
    "prereqs": [
      "q44",
      "q09"
    ],
    "teaching": {
      "intuition": "Elimination uses the top entry of the current column, the pivot, to clear the entries below it: from each lower row you subtract a multiple of the pivot row, and that multiple is (entry below) ÷ (pivot). A zero pivot cannot be divided by, and a tiny one makes huge multipliers that blow up rounding errors. The fix is to reorder the equations first: partial pivoting swaps up the row whose entry in that column is largest in size; this changes nothing about the solutions. LU factorization records elimination as a product. U is the upper triangular matrix left at the end. L is lower triangular with 1s on its diagonal, and each multiplier is stored where it was used, so the multiplier for row 2, column 1 is L₂₁. A permutation matrix P, the identity with its rows swapped, records the reordering. Together, PA = LU. Then solving Ax = b for many right-hand sides b is fast: swap, then two easy triangular solves. A zero in the corner calls for a swap; it does not mean A has no inverse.",
      "steps": [
        "Look down the first column, choose the entry largest in size as the pivot, and swap its row to the top. Record the swap in P.",
        "For each row below, the multiplier is (entry below the pivot) ÷ (pivot). Subtract that multiple of the pivot row.",
        "Store each multiplier in L at the same position (L₂₁ for row 2, column 1). L has 1s on its diagonal.",
        "What remains is upper triangular: that is U. Check by multiplying L times U and comparing with PA."
      ],
      "example": {
        "prompt": "A = [[1, 4], [2, 6]]. Use partial pivoting and factor PA = LU.",
        "steps": [
          "The first column is (1, 2). The larger entry 2 is in row 2, so swap: P = [[0, 1], [1, 0]] and PA = [[2, 6], [1, 4]].",
          "The multiplier is L₂₁ = 1 ÷ 2 = 0.5. Row 2 − 0.5 × row 1 = (1 − 1, 4 − 3) = (0, 1).",
          "U = [[2, 6], [0, 1]] and L = [[1, 0], [0.5, 1]]. Check: LU = [[2, 6], [0.5 × 2, 0.5 × 6 + 1]] = [[2, 6], [1, 4]] = PA."
        ],
        "answer": "P swaps the rows, L₂₁ = 0.5, U = [[2, 6], [0, 1]]."
      },
      "pitfalls": [
        "Thinking a zero pivot means the matrix is singular. [[0, 2], [1, 3]] has determinant −2 and is invertible; it only needs a swap.",
        "Mixing up PA = LU with A = PLU. Here P multiplies A, so the swap is applied first.",
        "Storing the multiplier with the wrong sign. L₂₁ is the amount subtracted: (entry below) ÷ (pivot).",
        "Putting the pivots in L. L has 1s on its diagonal; the pivots live on the diagonal of U."
      ]
    },
    "guidance": [
      {
        "prompt": "Swap the rows of actual A. Enter the new top row.",
        "answer": [
          1,
          3
        ],
        "labels": [
          "pivot row first",
          "pivot row second"
        ],
        "explanation": "The second original row becomes the first row, giving a nonzero leading pivot 1."
      },
      {
        "prompt": "The entry below the pivot is 0 and the pivot is 1. Compute its elimination multiplier 0/1 and the lower-right U entry.",
        "answer": [
          0,
          2
        ],
        "labels": [
          "L21",
          "U22"
        ],
        "explanation": "The multiplier is zero, so the bottom row remains (0,2)."
      }
    ]
  },
  {
    "id": "q46",
    "title": "Reframe the dynamics",
    "topic": "Change of basis and similarity",
    "tier": "Advanced",
    "sector": "Dynamics Lab",
    "brief": "Express an operator in the coordinates of its mode frame.",
    "lesson": "If P has the new basis vectors as columns in the old frame, then x=P[x]new and the operator in the new frame is B=P⁻¹AP. Similarity changes coordinates while preserving eigenvalues.",
    "prompt": "A=[[2,0],[0,3]], P=[[1,1],[0,1]]. Enter B=P⁻¹AP in row-major order.",
    "answer": [
      2,
      -1,
      0,
      3
    ],
    "labels": [
      "B11",
      "B12",
      "B21",
      "B22"
    ],
    "tolerance": 0.01,
    "hints": [
      "P⁻¹=[[1,−1],[0,1]].",
      "AP=[[2,2],[0,3]]."
    ],
    "solution": "P⁻¹AP=[[1,−1],[0,1]][[2,2],[0,3]]=[[2,−1],[0,3]]. The diagonal eigenvalues remain 2 and 3.",
    "xp": 200,
    "prereqs": [
      "q15",
      "q25",
      "q10"
    ],
    "teaching": {
      "intuition": "A basis is a set of reference directions, and coordinates say how much of each direction to combine. The same arrow has different coordinates in different bases, like one place described from two landmarks. Put the new basis vectors, written in old coordinates, as the columns of a matrix P. Then x = P[x]_new, where [x]_new lists the new coordinates of x: P turns new coordinates into old ones, and its inverse P⁻¹ (the matrix that undoes P) turns old coordinates into new ones. If A describes a linear map in old coordinates, the same map in new coordinates is B = P⁻¹AP. Read it right to left: convert to old coordinates with P, apply A, then convert back with P⁻¹. A and B are called similar: they are two descriptions of one machine. So they share everything that does not depend on the coordinates: eigenvalues, determinant and trace (the sum of the diagonal entries). This is the idea behind diagonalization: choose the basis in which the map looks simplest.",
      "steps": [
        "Read the columns of P as the new basis vectors written in old coordinates. P must be invertible.",
        "Find P⁻¹. For P = [[a, b], [c, d]], P⁻¹ = [[d, −b], [−c, a]] ÷ (ad − bc).",
        "Compute AP first (the map applied to each new basis vector), then multiply by P⁻¹ on the left.",
        "Check that B has the same trace and determinant as A."
      ],
      "example": {
        "prompt": "A = [[3, 0], [0, −1]] and P = [[2, 1], [1, 1]]. Find B = P⁻¹AP.",
        "steps": [
          "det P = 2 × 1 − 1 × 1 = 1, so P⁻¹ = [[1, −1], [−1, 2]].",
          "AP = [[6, 3], [−1, −1]]: each column of P sent through A.",
          "P⁻¹(AP) = [[1 × 6 + (−1)(−1), 1 × 3 + (−1)(−1)], [(−1) × 6 + 2(−1), (−1) × 3 + 2(−1)]] = [[7, 4], [−8, −5]].",
          "Check: trace 7 − 5 = 2 = 3 + (−1), and determinant 7(−5) − 4(−8) = −3 = 3 × (−1)."
        ],
        "answer": "B = [[7, 4], [−8, −5]], which has the same eigenvalues 3 and −1 as A."
      },
      "pitfalls": [
        "Multiplying in the wrong order. P⁻¹AP and PAP⁻¹ are different matrices that belong to opposite conventions.",
        "Using Pᵀ instead of P⁻¹. They agree only when the columns of P are perpendicular unit vectors.",
        "Expecting B to look like A. Similar matrices can have very different entries; only eigenvalues, trace and determinant must match."
      ]
    },
    "guidance": [
      {
        "prompt": "Compute the top row of AP for actual A=diag(2,3), P=[[1,1],[0,1]].",
        "answer": [
          2,
          2
        ],
        "labels": [
          "AP11",
          "AP12"
        ],
        "explanation": "Left multiplication by diagonal A scales the first row of P by 2."
      },
      {
        "prompt": "The first row of P⁻¹ is (1,−1), and the second column of AP is (2,3). Compute their dot product.",
        "answer": [
          -1
        ],
        "labels": [
          "B12"
        ],
        "explanation": "2−3=−1, the upper-right entry of the matrix in the new basis."
      }
    ]
  },
  {
    "id": "q47",
    "title": "Four spaces audit",
    "topic": "Fundamental subspaces",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Audit which inputs and measurements a redundant sensor matrix can represent.",
    "lesson": "For an m×n rank-r matrix, column and row spaces have dimension r, nullspace has dimension n−r, and left nullspace has dimension m−r. Null(A) is perpendicular to Row(A); Null(Aᵀ) is perpendicular to Col(A).",
    "prompt": "A=[[1,0,1],[0,1,1]]. Enter dimensions of Col(A), Row(A), Null(A), Null(Aᵀ), then the dot product of n=(−1,−1,1) with row r=(1,0,1).",
    "answer": [
      2,
      2,
      1,
      0,
      0
    ],
    "labels": [
      "column dimension",
      "row dimension",
      "null dimension",
      "left null dimension",
      "n dot r"
    ],
    "tolerance": 0.01,
    "hints": [
      "The two rows are independent, so rank is 2; there are 3 columns and 2 rows.",
      "n·r=−1+0+1."
    ],
    "solution": "Rank is 2, so dimensions are 2,2,3−2=1,2−2=0. The null vector n is perpendicular to both rows; n·r=0 verifies one orthogonality relation. Column space is all of R², whose orthogonal complement is the zero left nullspace.",
    "xp": 200,
    "prereqs": [
      "q13",
      "q14",
      "q18"
    ],
    "teaching": {
      "intuition": "Think of an m × n matrix A as a machine that takes n inputs and gives m outputs. Its rank r is the number of independent rows, which always equals the number of independent columns and of pivots. Four spaces describe the machine. On the input side, the row space Row(A), all combinations of the rows, holds the directions A responds to, and the nullspace Null(A), all x with Ax = 0, holds the directions A cannot see at all. On the output side, the column space Col(A), all combinations of the columns, is everything A can produce, and the left nullspace Null(Aᵀ), all y with Aᵀy = 0, is what A can never reach. The dimensions follow from r alone: Row(A) and Col(A) have dimension r, Null(A) has n − r and Null(Aᵀ) has m − r. The spaces also meet at right angles. The dot product u · v = u₁v₁ + u₂v₂ + … is zero exactly when u and v are perpendicular, and Ax = 0 says that every row has dot product zero with x. This tells you when equations can be solved and how many solutions they have.",
      "steps": [
        "Read the shape: m rows (outputs) and n columns (inputs).",
        "Find the rank r by counting independent rows, the pivots after row reduction.",
        "Dimensions: Col(A) = r, Row(A) = r, Null(A) = n − r, Null(Aᵀ) = m − r.",
        "Check perpendicularity: the dot product of a null vector with each row is 0."
      ],
      "example": {
        "prompt": "A = [[1, 2, 0], [2, 4, 0]]. Find the dimensions of its four subspaces, and check that n = (2, −1, 0) is perpendicular to the first row.",
        "steps": [
          "m = 2 and n = 3, and row 2 is twice row 1, so the rank is r = 1.",
          "Col(A) and Row(A) have dimension 1, Null(A) has 3 − 1 = 2, and Null(Aᵀ) has 2 − 1 = 1 (it contains y = (2, −1), because 2 × row 1 − row 2 = 0).",
          "n · (1, 2, 0) = 2 − 2 + 0 = 0, so n is perpendicular to the row, as every null vector must be."
        ],
        "answer": "Dimensions 1, 1, 2, 1 (column, row, null, left null); the dot product is 0."
      },
      "pitfalls": [
        "Using the wrong size. Null(A) has dimension n − r, where n counts columns; Null(Aᵀ) has m − r, where m counts rows.",
        "Mixing up where the spaces live. Row(A) and Null(A) contain lists of n numbers (inputs); Col(A) and Null(Aᵀ) contain lists of m numbers (outputs).",
        "Counting all rows instead of independent rows when finding the rank.",
        "Thinking a space of dimension 0 is empty. It still holds the zero vector."
      ]
    },
    "guidance": [
      {
        "prompt": "For actual 2×3 A with two independent rows, enter m,n,r.",
        "answer": [
          2,
          3,
          2
        ],
        "labels": [
          "outputs m",
          "inputs n",
          "rank r"
        ],
        "explanation": "There are two output rows, three input columns, and two independent measurements."
      },
      {
        "prompt": "Compute n−r, m−r, and (−1,−1,1)·(1,0,1).",
        "answer": [
          1,
          0,
          0
        ],
        "labels": [
          "nullity",
          "left nullity",
          "orthogonality dot"
        ],
        "explanation": "The dimensions are 3−2=1 and 2−2=0; the dot product is −1+0+1=0."
      }
    ]
  },
  {
    "id": "q48",
    "title": "Docking frame translation",
    "topic": "Affine homogeneous transforms",
    "tier": "Intermediate",
    "sector": "Orbital Dock",
    "brief": "Combine rotation and translation in a single coordinate transform.",
    "lesson": "A planar affine map uses homogeneous coordinates (x,y,1). A 3×3 matrix embeds a 2×2 linear map and a translation; points use final coordinate 1 and direction vectors use 0.",
    "prompt": "A docking transform rotates 90° counterclockwise, then translates by (5,−1). Its homogeneous matrix is [[0,−1,5],[1,0,−1],[0,0,1]]. Transform point (2,3,1). Enter all three homogeneous coordinates.",
    "answer": [
      2,
      1,
      1
    ],
    "labels": [
      "new x",
      "new y",
      "homogeneous coordinate"
    ],
    "tolerance": 0.01,
    "hints": [
      "The rotation alone sends (2,3) to (−3,2).",
      "Add the translation (5,−1)."
    ],
    "solution": "The product is (−3+5,2−1,1)=(2,1,1). Translation affects points because their last coordinate is 1.",
    "xp": 150,
    "prereqs": [
      "q07",
      "q08",
      "q43"
    ],
    "teaching": {
      "intuition": "Moving a docking frame usually means turning it and then sliding it. Turning (rotation) is a linear map: a 2 × 2 matrix times (x, y). Sliding by a fixed amount (translation) is not linear, because it moves the origin, and no 2 × 2 matrix can do that. The trick is homogeneous coordinates: write the point (x, y) as (x, y, 1), with an extra 1 at the end. Now one 3 × 3 matrix [[a, b, tx], [c, d, ty], [0, 0, 1]] does both jobs at once. Its top-left 2 × 2 block [[a, b], [c, d]] turns (x, y), and its last column (tx, ty) is added on, because it is multiplied by that final 1. A quarter turn (90°) counterclockwise sends (x, y) to (−y, x), so its block is [[0, −1], [1, 0]]. A direction, such as a velocity arrow, should turn but not slide, so it gets a final 0 instead, and the translation drops out. Writing each move as one matrix means a chain of moves is just a product of matrices, which is how robots, cameras and game engines keep track of frames.",
      "steps": [
        "Write the point with a final 1: (x, y, 1). A direction would get a final 0.",
        "Apply the 2 × 2 block to (x, y). For a 90° counterclockwise turn, (x, y) becomes (−y, x).",
        "Add the translation column (tx, ty), multiplied by the final coordinate.",
        "Keep the final coordinate: a point keeps its 1."
      ],
      "example": {
        "prompt": "Rotate 90° counterclockwise, then translate by (−2, 4). Transform the point (3, 1) and the direction (3, 1).",
        "steps": [
          "The homogeneous matrix is [[0, −1, −2], [1, 0, 4], [0, 0, 1]].",
          "Point (3, 1, 1): the rotation gives (−1, 3), and adding (−2, 4) × 1 gives (−3, 7). The last coordinate stays 1.",
          "Direction (3, 1, 0): the rotation gives (−1, 3), and the translation is multiplied by 0, so nothing is added."
        ],
        "answer": "Point → (−3, 7, 1); direction → (−1, 3, 0)."
      },
      "pitfalls": [
        "Translating first when the order says rotate first. The two orders give different results.",
        "Rotating the wrong way. Counterclockwise by 90° sends (1, 0) to (0, 1), so (x, y) becomes (−y, x).",
        "Dropping or changing the final 1. For a point it stays 1.",
        "Translating a direction. Directions end in 0 and are only rotated."
      ]
    },
    "guidance": [
      {
        "prompt": "Rotate actual point (2,3) counterclockwise by 90°, before translation.",
        "answer": [
          -3,
          2
        ],
        "labels": [
          "rotated x",
          "rotated y"
        ],
        "explanation": "The rule (x,y)→(−y,x) gives (−3,2)."
      },
      {
        "prompt": "Add translation (5,−1) to (−3,2).",
        "answer": [
          2,
          1
        ],
        "labels": [
          "translated x",
          "translated y"
        ],
        "explanation": "Add coordinatewise: (−3+5,2−1)=(2,1). Keep final homogeneous coordinate 1."
      }
    ]
  },
  {
    "id": "q49",
    "title": "Keep the dominant scan",
    "topic": "Low-rank SVD approximation",
    "tier": "Advanced",
    "sector": "Sensor Array",
    "brief": "Compress a scan while quantifying the discarded signal.",
    "lesson": "Truncating an SVD to its largest k singular values gives a best rank-k approximation in Frobenius and spectral norms. Its squared Frobenius error is the sum of squares of discarded singular values.",
    "prompt": "A=diag(5,3,1). Enter the diagonal of its best rank-1 SVD approximation, the squared Frobenius reconstruction error, and the spectral-norm error.",
    "answer": [
      5,
      0,
      0,
      10,
      3
    ],
    "labels": [
      "approx diagonal 1",
      "approx diagonal 2",
      "approx diagonal 3",
      "squared Frobenius error",
      "spectral error"
    ],
    "tolerance": 0.01,
    "hints": [
      "Keep singular value 5 and discard 3 and 1.",
      "The squared Frobenius error is 3²+1²; spectral error is the largest discarded singular value."
    ],
    "solution": "A₁=diag(5,0,0). The residual is diag(0,3,1), so ‖A−A₁‖F²=9+1=10 and ‖A−A₁‖₂=3. Frobenius error itself is √10.",
    "xp": 200,
    "prereqs": [
      "q27",
      "q28"
    ],
    "teaching": {
      "intuition": "The singular value decomposition (SVD) writes any matrix as a sum of simple layers: A = σ₁u₁v₁ᵀ + σ₂u₂v₂ᵀ + …. Each uᵢvᵢᵀ is a rank-1 pattern (one column shape times one row shape), and the singular values σ₁ ≥ σ₂ ≥ … ≥ 0 (sigma) say how strong each layer is. To compress, keep only the k strongest layers. The result Aₖ has rank k, and the Eckart–Young theorem says no other matrix of rank k is closer to A. How close is it? Call the error E = A − Aₖ and measure it in two standard ways. The Frobenius norm ‖E‖_F is the square root of the sum of the squares of all entries, the length of E written out as one long list; its square equals the sum of the squares of the discarded singular values. The spectral norm ‖E‖₂ is the most E can stretch a vector of length 1, and it equals the largest discarded singular value. Picture a photograph: the first few layers carry the broad shapes, and the rest is fine detail and noise. That is why truncated SVD powers image compression and data reduction.",
      "steps": [
        "List the singular values from largest to smallest. For a diagonal matrix with nonnegative entries, written diag(…) with its diagonal entries listed and 0 elsewhere, they are the diagonal entries.",
        "For rank k, keep the k largest and set the rest to 0: that is Aₖ.",
        "Squared Frobenius error: add the squares of the discarded singular values. Take the square root only if the plain error is asked for.",
        "Spectral error: the largest discarded singular value."
      ],
      "example": {
        "prompt": "A = diag(2, 6, 3, 1). Find its best rank-2 approximation, the squared Frobenius error and the spectral-norm error.",
        "steps": [
          "Sorted, the singular values are 6, 3, 2 and 1.",
          "Keep 6 and 3 where they are: A₂ = diag(0, 6, 3, 0). The error is E = diag(2, 0, 0, 1).",
          "‖E‖_F² = 2² + 1² = 5 (so ‖E‖_F = √5 ≈ 2.24), and ‖E‖₂ = 2, the largest discarded value."
        ],
        "answer": "A₂ = diag(0, 6, 3, 0); squared Frobenius error 5; spectral error 2."
      },
      "pitfalls": [
        "Giving ‖E‖_F when ‖E‖_F² is asked for, or the reverse. They differ by a square root.",
        "Keeping the first entries instead of the largest ones.",
        "Adding the discarded values for the spectral error. It is the largest discarded value alone.",
        "Thinking rank 1 means one nonzero entry. A rank-1 matrix is a full outer product uvᵀ; it only looks like one entry when the matrix is diagonal."
      ]
    },
    "guidance": [
      {
        "prompt": "For actual A=diag(5,3,1), enter the retained singular value and the two discarded ones.",
        "answer": [
          5,
          3,
          1
        ],
        "labels": [
          "retained",
          "discarded first",
          "discarded second"
        ],
        "explanation": "A rank-1 approximation keeps only the largest singular mode 5."
      },
      {
        "prompt": "From discarded values 3,1, compute squared Frobenius error and spectral error.",
        "answer": [
          10,
          3
        ],
        "labels": [
          "squared Frobenius error",
          "spectral error"
        ],
        "explanation": "3²+1²=10; the largest discarded singular value is 3."
      }
    ]
  },
  {
    "id": "q50",
    "title": "Guild master commissioning",
    "topic": "Engineering capstone",
    "tier": "Advanced",
    "sector": "Guild Citadel",
    "brief": "Commission an estimator, actuator allocation, and network monitor as one integrated station.",
    "lesson": "An engineering pipeline connects estimation, minimum-effort control, and stability analysis. Least squares reconciles inconsistent readings; a pseudoinverse allocates redundant actuators; eigenvalues reveal network mixing; covariance eigenvalues quantify compression.",
    "prompt": "A constant load is estimated from readings 2,4,6 using equal-weight least squares. Two identical actuators must sum to that estimate and use minimum Euclidean norm. Network P=[[0.75,0.25],[0.25,0.75]] monitors dispatch. A scan covariance is diag(9,1). Enter: estimated load; actuator 1; actuator 2; stationary network probability for node 1; nonstationary eigenvalue of P; fraction of scan variance retained by one PCA axis.",
    "answer": [
      4,
      2,
      2,
      0.5,
      0.5,
      0.9
    ],
    "labels": [
      "estimated load",
      "actuator 1",
      "actuator 2",
      "stationary p1",
      "mixing eigenvalue",
      "PCA retained fraction"
    ],
    "tolerance": 0.01,
    "hints": [
      "Average the readings; then share the resulting load equally between identical actuators.",
      "P is symmetric and stochastic, with eigenvalues 1 and 0.5; total scan variance is 10."
    ],
    "solution": "The least-squares load is (2+4+6)/3=4. Minimum-norm allocation is (2,2). Network symmetry gives stationary distribution (0.5,0.5); the difference mode (1,−1) has eigenvalue 0.5, so imbalance halves each step. The leading covariance eigenvalue retains 9/(9+1)=0.9 of scan variance. These checks commission the full sensing, dispatch, and monitoring pipeline.",
    "xp": 200,
    "prereqs": [
      "q29",
      "q30",
      "q38",
      "q39",
      "q41",
      "q46",
      "q47",
      "q48",
      "q49"
    ],
    "artifact": {
      "name": "Guild master seal",
      "description": "A titanium commissioning seal etched with the station’s validated estimation, control, and network certificates. It marks completion of the guild’s integrated engineering trial."
    },
    "teaching": {
      "intuition": "Commissioning means checking a whole system before it goes live, using four tools from this realm. Estimation: equal-weight least squares picks the c that makes the sum of squared misses Σ(c − yᵢ)² smallest, which is the mean of the readings. Allocation: two identical actuators must add up to that load, and the minimum-norm choice (smallest length √(u₁² + u₂²), as the pseudoinverse gives) shares it equally. Monitoring: a column-stochastic matrix P moves probability between two nodes. Its stationary vector (eigenvalue 1, entries adding up to 1) is the long-run share, and its other eigenvalue says how fast an imbalance dies out, because the difference pattern (1, −1) is multiplied by it at every step. Compression: a covariance matrix records how much the scan data spread in each direction. Its eigenvalues are those spreads, so keeping one principal axis (PCA) retains the fraction (largest eigenvalue) ÷ (sum of eigenvalues), and that sum is the trace. Read every field carefully.",
      "steps": [
        "Average the readings to get the least-squares load, then split it equally between the identical actuators for minimum norm.",
        "For a symmetric two-state stochastic matrix [[a, 1 − a], [1 − a, a]], the stationary vector is (0.5, 0.5).",
        "Apply P to the difference pattern (1, −1): the result is (2a − 1)(1, −1), so the other eigenvalue is 2a − 1.",
        "For a diagonal covariance (diag(…) lists the diagonal entries; every other entry is 0), the eigenvalues are the diagonal entries; divide the largest by their sum (the trace).",
        "Enter the six values in the order the mission asks for them."
      ],
      "example": {
        "prompt": "Readings 5, 7 and 12 feed two identical actuators. P = [[0.9, 0.1], [0.1, 0.9]] and the scan covariance is diag(3, 7). Find the six commissioning values.",
        "steps": [
          "Load = (5 + 7 + 12) ÷ 3 = 8, so the actuators take 4 and 4.",
          "P is symmetric, so p₁ = 0.5. P(1, −1) = (0.9 − 0.1, 0.1 − 0.9) = 0.8 × (1, −1), so the mixing eigenvalue is 0.8.",
          "The eigenvalues of diag(3, 7) are 3 and 7, so one axis keeps 7 ÷ (3 + 7) = 0.7 of the variance."
        ],
        "answer": "Load 8; actuators 4 and 4; p₁ = 0.5; mixing eigenvalue 0.8; retained fraction 0.7."
      },
      "pitfalls": [
        "Entering the stationary eigenvalue 1 when the other (nonstationary) eigenvalue is asked for.",
        "Taking the first diagonal entry of the covariance instead of the largest one.",
        "Giving the fraction lost (smaller ÷ trace) instead of the fraction retained.",
        "Splitting the load unequally. Identical actuators with minimum norm always share equally."
      ]
    },
    "guidance": [
      {
        "prompt": "Average actual readings 2,4,6, then divide that estimate equally between two identical actuators. Enter load and both commands.",
        "answer": [
          4,
          2,
          2
        ],
        "labels": [
          "estimated load",
          "actuator 1",
          "actuator 2"
        ],
        "explanation": "The average is 12/3=4. Equal sharing (2,2) meets that demand with minimum squared effort."
      },
      {
        "prompt": "For actual P, compute the coefficient on (1,−1); for covariance diag(9,1), compute its leading variance fraction.",
        "answer": [
          0.5,
          0.9
        ],
        "labels": [
          "difference-mode eigenvalue",
          "retained fraction"
        ],
        "explanation": "P(1,−1)=(0.5,−0.5), so the nonstationary eigenvalue is 0.5. The variance fraction is 9/(9+1)=0.9; symmetry gives stationary p₁=0.5."
      }
    ]
  }
];
