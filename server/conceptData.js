export const CONCEPT_CARD = {
  title: 'Binary Search',
  learningObjective:
    'By the end of the learning interaction, the learner should be able to explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.',
  rules: [
    'The input array must be sorted in ascending order.',
    'Array indexing starts from zero.',
    'Initialise low to the first index (0) and high to the last index (n - 1).',
    'Calculate the middle index: mid = floor((low + high) / 2).',
    'If array[mid] == target, the element has been found.',
    'If array[mid] < target, continue searching the right half by updating low = mid + 1.',
    'If array[mid] > target, continue searching the left half by updating high = mid - 1.',
    'Repeat while low <= high. If low > high, the target is not present.',
    'Each iteration eliminates approximately half of the remaining search range.',
    'Time complexity: O(log n). Auxiliary space (iterative): O(1).',
    'All array elements are assumed to be distinct.',
  ],
  practiceProblem: {
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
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
      'Start with low = 0 and high = 8. Iteration 1: mid = floor((0 + 8) / 2) = 4, array[4] = 23 < 31, so low = 5. Iteration 2: mid = floor((5 + 8) / 2) = 6, array[6] = 38 > 31, so high = 5. Iteration 3: mid = floor((5 + 5) / 2) = 5, array[5] = 31 == 31, so target 31 is found at index 5 after inspecting 3 middle elements.',
  },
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
