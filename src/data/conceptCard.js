export const CONCEPT_CARD = {
  id: 'binary-search',
  title: 'Binary Search',
  subtitle: 'Concept Card · Algorithm Tracing',
  learningObjective:
    'By the end of the learning interaction, the learner should be able to explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.',
  overview: [
    'Binary Search is an efficient searching algorithm used to find an element in a sorted collection.',
    'Instead of checking every element one by one, it repeatedly divides the search range into two halves.',
  ],
  steps: [
    {
      step: 1,
      text: 'Initialise low to the first index and high to the last index.',
      code: 'low = 0, high = n - 1',
    },
    {
      step: 2,
      text: 'Calculate the middle index:',
      code: 'mid = floor((low + high) / 2)',
    },
    {
      step: 3,
      text: 'Compare the middle element with the target:',
      branches: [
        'If array[mid] == target, the element has been found.',
        'If array[mid] < target, search the right half: low = mid + 1.',
        'If array[mid] > target, search the left half: high = mid - 1.',
      ],
    },
    {
      step: 4,
      text: 'Repeat while low <= high.',
    },
    {
      step: 5,
      text: 'If low > high, the target is not present.',
    },
  ],
  importantPoints: [
    'The input must be sorted in ascending order.',
    'Array indexing starts from zero.',
    'Each iteration eliminates approximately half of the remaining search range.',
    'Time complexity: O(log n).',
    'Auxiliary space for the iterative approach: O(1).',
    'All array elements are assumed to be distinct.',
  ],
  practiceProblem: {
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    prompt: 'Explain how Binary Search locates the target.',
    requirements: [
      'The initial values of low and high.',
      'The mid index and corresponding array element in every iteration.',
      'How low or high changes after each comparison.',
      'The final index at which the target is found.',
      'The number of middle elements inspected.',
    ],
  },
  referenceSolution: {
    iterations: [
      {
        iteration: 1,
        low: 0,
        high: 8,
        mid: 4,
        arrayMid: 23,
        decision: '31 is greater. Set low = 5',
      },
      {
        iteration: 2,
        low: 5,
        high: 8,
        mid: 6,
        arrayMid: 38,
        decision: '31 is smaller. Set high = 5',
      },
      {
        iteration: 3,
        low: 5,
        high: 5,
        mid: 5,
        arrayMid: 31,
        decision: 'Target found',
      },
    ],
    finalResult: {
      targetElement: 31,
      foundAtIndex: 5,
      middleElementsInspected: 3,
      searchSuccessful: true,
    },
    conciseExplanation:
      'Start with low = 0 and high = 8. Iteration 1 checks mid = floor((0 + 8) / 2) = 4 (array[4] = 23 < 31), so low updates to 5. Iteration 2 checks mid = floor((5 + 8) / 2) = 6 (array[6] = 38 > 31), so high updates to 5. Iteration 3 checks mid = floor((5 + 5) / 2) = 5 (array[5] = 31 == 31), finding target 31 at index 5 after inspecting 3 middle elements.',
  },
  evaluationCheckpoints: [
    'Why Binary Search requires sorted input.',
    'How the middle index is calculated.',
    'Why one half of the search range can be discarded.',
    'How low and high are updated.',
    'Why the algorithm terminates when the target is found or the search range becomes invalid.',
  ],
};

export const RUN_LIMITS = {
  MAX_TURNS: 3,
  MAX_HINTS: 2,
  MAX_CLARIFICATIONS: 1,
};

export const UNDERSTANDING_LEVELS = {
  DEMONSTRATED: 'Demonstrated Understanding',
  DEVELOPING: 'Developing',
  GETTING_STARTED: 'Getting Started',
};

export const QUICK_SAMPLE_PROMPTS = [
  {
    label: 'Full Answer',
    tone: 'emerald',
    text: 'low = 0, high = 8. Iteration 1: mid = 4, array[4] = 23, 31 is greater, so low = 5. Iteration 2: mid = 6, array[6] = 38, 31 is smaller, so high = 5. Iteration 3: mid = 5, array[5] = 31, found at index 5. Three middle elements inspected.',
  },
  {
    label: 'Partial Answer',
    tone: 'amber',
    text: 'The first mid is 4 and the value is 23. Since 31 is bigger I go right. It ends at index 5.',
  },
  {
    label: 'Linear Misconception',
    tone: 'rose',
    text: 'Binary Search checks 3, 8, 12, 17, 23 and 31 one by one, so 6 elements are inspected.',
  },
  {
    label: 'Need Help',
    tone: 'sky',
    text: 'I am not sure where to start. Can you help me trace the first step?',
  },
];
