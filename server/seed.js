const mongoose = require('mongoose');
const Quiz = require('./models/Quiz');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/adaptive-quiz';

const sampleQuizzes = [
  {
    title: 'JavaScript Fundamentals',
    description: 'Test your knowledge of JavaScript basics',
    category: 'Programming',
    timeLimit: 600,
    questions: [
      {
        question: 'What is the correct way to declare a variable in JavaScript?',
        options: ['var x = 5;', 'variable x = 5;', 'v x = 5;', 'declare x = 5;'],
        correctAnswer: 0,
        explanation: 'var, let, and const are used to declare variables in JavaScript',
        topic: 'Variables',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What does the === operator do?',
        options: ['Assigns a value', 'Compares values and types', 'Compares only values', 'Checks if undefined'],
        correctAnswer: 1,
        explanation: '=== is the strict equality operator that compares both value and type',
        topic: 'Operators',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is a closure in JavaScript?',
        options: [
          'A function that has access to variables in its outer scope',
          'A way to close a file',
          'A method to stop execution',
          'A type of loop'
        ],
        correctAnswer: 0,
        explanation: 'A closure is a function that has access to variables in its outer (enclosing) lexical scope',
        topic: 'Functions',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the output of: console.log(typeof null)?',
        options: ['null', 'undefined', 'object', 'boolean'],
        correctAnswer: 2,
        explanation: 'This is a known quirk in JavaScript - typeof null returns "object"',
        topic: 'Types',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the event loop in JavaScript?',
        options: [
          'A loop that runs events',
          'A mechanism that handles asynchronous operations',
          'A type of for loop',
          'A way to handle errors'
        ],
        correctAnswer: 1,
        explanation: 'The event loop is a mechanism that allows JavaScript to perform non-blocking operations',
        topic: 'Asynchronous',
        difficulty: 'hard',
        points: 30
      }
    ]
  },
  {
    title: 'React Basics',
    description: 'Test your React knowledge',
    category: 'Programming',
    timeLimit: 600,
    questions: [
      {
        question: 'What is JSX?',
        options: [
          'A JavaScript extension',
          'A syntax extension for JavaScript that looks like HTML',
          'A type of variable',
          'A React component'
        ],
        correctAnswer: 1,
        explanation: 'JSX is a syntax extension for JavaScript that allows you to write HTML-like code',
        topic: 'JSX',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is a React Hook?',
        options: [
          'A way to hang components',
          'Functions that let you use state and other React features',
          'A type of component',
          'A way to style components'
        ],
        correctAnswer: 1,
        explanation: 'Hooks are functions that let you "hook into" React state and lifecycle features',
        topic: 'Hooks',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the purpose of useEffect hook?',
        options: [
          'To create effects',
          'To perform side effects in functional components',
          'To update state',
          'To render components'
        ],
        correctAnswer: 1,
        explanation: 'useEffect lets you perform side effects in function components',
        topic: 'Hooks',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the virtual DOM?',
        options: [
          'A real DOM element',
          'A JavaScript representation of the DOM',
          'A browser API',
          'A React component'
        ],
        correctAnswer: 1,
        explanation: 'The virtual DOM is a JavaScript representation of the real DOM that React uses for efficient updates',
        topic: 'Virtual DOM',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the difference between props and state?',
        options: [
          'Props are mutable, state is immutable',
          'Props are passed from parent, state is managed within component',
          'There is no difference',
          'Props are for functions, state is for classes'
        ],
        correctAnswer: 1,
        explanation: 'Props are passed down from parent components and are immutable, while state is managed within the component and can be changed',
        topic: 'State & Props',
        difficulty: 'hard',
        points: 30
      }
    ]
  },
  {
    title: 'Python Programming',
    description: 'Test your Python programming skills',
    category: 'Programming',
    timeLimit: 600,
    questions: [
      {
        question: 'Which of the following is used to define a function in Python?',
        options: ['function', 'def', 'define', 'func'],
        correctAnswer: 1,
        explanation: 'The "def" keyword is used to define a function in Python',
        topic: 'Functions',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the output of: print(2 ** 3)?',
        options: ['6', '8', '9', '5'],
        correctAnswer: 1,
        explanation: '** is the exponentiation operator, so 2 ** 3 = 8',
        topic: 'Operators',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is a list comprehension?',
        options: [
          'A way to create lists',
          'A concise way to create lists using a single line of code',
          'A type of loop',
          'A function'
        ],
        correctAnswer: 1,
        explanation: 'List comprehensions provide a concise way to create lists',
        topic: 'Data Structures',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What does the "self" parameter represent in a Python class?',
        options: [
          'The class itself',
          'The instance of the class',
          'A method',
          'A variable'
        ],
        correctAnswer: 1,
        explanation: 'self refers to the instance of the class',
        topic: 'OOP',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is a decorator in Python?',
        options: [
          'A function that modifies another function',
          'A variable',
          'A class',
          'A module'
        ],
        correctAnswer: 0,
        explanation: 'A decorator is a function that modifies another function or method',
        topic: 'Advanced',
        difficulty: 'hard',
        points: 30
      }
    ]
  },
  {
    title: 'Mathematics Basics',
    description: 'Test your mathematical knowledge',
    category: 'Mathematics',
    timeLimit: 600,
    questions: [
      {
        question: 'What is 15% of 200?',
        options: ['25', '30', '35', '40'],
        correctAnswer: 1,
        explanation: '15% of 200 = 0.15 × 200 = 30',
        topic: 'Percentages',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the square root of 144?',
        options: ['10', '11', '12', '13'],
        correctAnswer: 2,
        explanation: '12 × 12 = 144, so the square root of 144 is 12',
        topic: 'Square Roots',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the value of π (pi) approximately?',
        options: ['3.12', '3.14', '3.16', '3.18'],
        correctAnswer: 1,
        explanation: 'π (pi) is approximately 3.14159, often rounded to 3.14',
        topic: 'Geometry',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the area of a circle with radius 5?',
        options: ['25π', '10π', '15π', '20π'],
        correctAnswer: 0,
        explanation: 'Area of circle = πr² = π × 5² = 25π',
        topic: 'Geometry',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the derivative of x²?',
        options: ['x', '2x', 'x²', '2x²'],
        correctAnswer: 1,
        explanation: 'The derivative of x² is 2x using the power rule',
        topic: 'Calculus',
        difficulty: 'hard',
        points: 30
      }
    ]
  },
  {
    title: 'World History',
    description: 'Test your knowledge of world history',
    category: 'History',
    timeLimit: 600,
    questions: [
      {
        question: 'In which year did World War II end?',
        options: ['1943', '1944', '1945', '1946'],
        correctAnswer: 2,
        explanation: 'World War II ended in 1945',
        topic: 'World Wars',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'Who was the first person to walk on the moon?',
        options: ['Buzz Aldrin', 'Neil Armstrong', 'Michael Collins', 'John Glenn'],
        correctAnswer: 1,
        explanation: 'Neil Armstrong was the first person to walk on the moon on July 20, 1969',
        topic: 'Space Exploration',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'Which ancient civilization built the pyramids?',
        options: ['Greeks', 'Romans', 'Egyptians', 'Mayans'],
        correctAnswer: 2,
        explanation: 'The ancient Egyptians built the pyramids, most notably the Great Pyramid of Giza',
        topic: 'Ancient Civilizations',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'When did the Berlin Wall fall?',
        options: ['1987', '1988', '1989', '1990'],
        correctAnswer: 2,
        explanation: 'The Berlin Wall fell on November 9, 1989',
        topic: 'Cold War',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'Who painted the Mona Lisa?',
        options: ['Michelangelo', 'Leonardo da Vinci', 'Picasso', 'Van Gogh'],
        correctAnswer: 1,
        explanation: 'Leonardo da Vinci painted the Mona Lisa between 1503 and 1519',
        topic: 'Renaissance',
        difficulty: 'medium',
        points: 20
      }
    ]
  },
  {
    title: 'Science & Nature',
    description: 'Test your knowledge of science and nature',
    category: 'Science',
    timeLimit: 600,
    questions: [
      {
        question: 'What is the chemical symbol for water?',
        options: ['H2O', 'CO2', 'O2', 'NaCl'],
        correctAnswer: 0,
        explanation: 'H2O is the chemical formula for water (two hydrogen atoms and one oxygen atom)',
        topic: 'Chemistry',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'How many planets are in our solar system?',
        options: ['7', '8', '9', '10'],
        correctAnswer: 1,
        explanation: 'There are 8 planets in our solar system: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune',
        topic: 'Astronomy',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the hardest natural substance on Earth?',
        options: ['Gold', 'Diamond', 'Iron', 'Platinum'],
        correctAnswer: 1,
        explanation: 'Diamond is the hardest naturally occurring substance on Earth',
        topic: 'Geology',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What process do plants use to make food?',
        options: ['Respiration', 'Photosynthesis', 'Digestion', 'Fermentation'],
        correctAnswer: 1,
        explanation: 'Plants use photosynthesis to convert sunlight, water, and carbon dioxide into glucose',
        topic: 'Biology',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the speed of sound in air at room temperature?',
        options: ['300 m/s', '330 m/s', '343 m/s', '360 m/s'],
        correctAnswer: 2,
        explanation: 'The speed of sound in air at room temperature (20°C) is approximately 343 meters per second',
        topic: 'Physics',
        difficulty: 'hard',
        points: 30
      }
    ]
  },
  {
    title: 'Web Development',
    description: 'Test your web development knowledge',
    category: 'Technology',
    timeLimit: 600,
    questions: [
      {
        question: 'What does HTML stand for?',
        options: [
          'HyperText Markup Language',
          'High-Level Text Markup Language',
          'Hyperlink Text Markup Language',
          'Home Tool Markup Language'
        ],
        correctAnswer: 0,
        explanation: 'HTML stands for HyperText Markup Language',
        topic: 'HTML',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What does CSS stand for?',
        options: [
          'Computer Style Sheets',
          'Cascading Style Sheets',
          'Creative Style Sheets',
          'Colorful Style Sheets'
        ],
        correctAnswer: 1,
        explanation: 'CSS stands for Cascading Style Sheets',
        topic: 'CSS',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the purpose of the <div> tag?',
        options: [
          'To create a division or section',
          'To create a link',
          'To create a table',
          'To create a form'
        ],
        correctAnswer: 0,
        explanation: 'The <div> tag is used to create a division or section in an HTML document',
        topic: 'HTML',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is REST API?',
        options: [
          'A database',
          'An architectural style for designing web services',
          'A programming language',
          'A framework'
        ],
        correctAnswer: 1,
        explanation: 'REST (Representational State Transfer) is an architectural style for designing web services',
        topic: 'APIs',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the difference between GET and POST HTTP methods?',
        options: [
          'GET is for reading, POST is for creating/updating',
          'There is no difference',
          'GET is faster',
          'POST is for reading'
        ],
        correctAnswer: 0,
        explanation: 'GET is used to retrieve data, while POST is used to create or update data',
        topic: 'HTTP',
        difficulty: 'medium',
        points: 20
      }
    ]
  },
  {
    title: 'Geography Quiz',
    description: 'Test your geography knowledge',
    category: 'Geography',
    timeLimit: 600,
    questions: [
      {
        question: 'What is the largest ocean on Earth?',
        options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'],
        correctAnswer: 2,
        explanation: 'The Pacific Ocean is the largest ocean, covering about one-third of the Earth\'s surface',
        topic: 'Oceans',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the longest river in the world?',
        options: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'],
        correctAnswer: 1,
        explanation: 'The Nile River is the longest river in the world at approximately 6,650 km',
        topic: 'Rivers',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'Which is the smallest country in the world?',
        options: ['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'],
        correctAnswer: 1,
        explanation: 'Vatican City is the smallest country in the world by both area and population',
        topic: 'Countries',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the highest mountain in the world?',
        options: ['K2', 'Mount Everest', 'Kangchenjunga', 'Lhotse'],
        correctAnswer: 1,
        explanation: 'Mount Everest is the highest mountain in the world at 8,848.86 meters above sea level',
        topic: 'Mountains',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'Which desert is the largest in the world?',
        options: ['Gobi Desert', 'Sahara Desert', 'Arabian Desert', 'Kalahari Desert'],
        correctAnswer: 1,
        explanation: 'The Sahara Desert is the largest hot desert in the world',
        topic: 'Deserts',
        difficulty: 'medium',
        points: 20
      }
    ]
  },
  {
    title: 'Literature & Books',
    description: 'Test your knowledge of literature and famous books',
    category: 'Literature',
    timeLimit: 600,
    questions: [
      {
        question: 'Who wrote "1984"?',
        options: ['George Orwell', 'Aldous Huxley', 'Ray Bradbury', 'J.D. Salinger'],
        correctAnswer: 0,
        explanation: 'George Orwell wrote the dystopian novel "1984"',
        topic: 'Classic Literature',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'Who wrote "To Kill a Mockingbird"?',
        options: ['Harper Lee', 'Mark Twain', 'Ernest Hemingway', 'F. Scott Fitzgerald'],
        correctAnswer: 0,
        explanation: 'Harper Lee wrote "To Kill a Mockingbird"',
        topic: 'American Literature',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the first book in the "Harry Potter" series?',
        options: [
          'Harry Potter and the Chamber of Secrets',
          'Harry Potter and the Philosopher\'s Stone',
          'Harry Potter and the Prisoner of Azkaban',
          'Harry Potter and the Goblet of Fire'
        ],
        correctAnswer: 1,
        explanation: 'Harry Potter and the Philosopher\'s Stone (Sorcerer\'s Stone in US) is the first book',
        topic: 'Fantasy',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'Who wrote "Pride and Prejudice"?',
        options: ['Charlotte Brontë', 'Jane Austen', 'Emily Brontë', 'Virginia Woolf'],
        correctAnswer: 1,
        explanation: 'Jane Austen wrote "Pride and Prejudice"',
        topic: 'Classic Literature',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'What is the name of the author who wrote "The Great Gatsby"?',
        options: ['Ernest Hemingway', 'F. Scott Fitzgerald', 'John Steinbeck', 'William Faulkner'],
        correctAnswer: 1,
        explanation: 'F. Scott Fitzgerald wrote "The Great Gatsby"',
        topic: 'American Literature',
        difficulty: 'medium',
        points: 20
      }
    ]
  },
  {
    title: 'Sports & Games',
    description: 'Test your knowledge of sports and games',
    category: 'Sports',
    timeLimit: 600,
    questions: [
      {
        question: 'How many players are on a basketball team on the court at once?',
        options: ['4', '5', '6', '7'],
        correctAnswer: 1,
        explanation: 'A basketball team has 5 players on the court at once',
        topic: 'Basketball',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'In which sport would you perform a "slam dunk"?',
        options: ['Tennis', 'Basketball', 'Soccer', 'Baseball'],
        correctAnswer: 1,
        explanation: 'A slam dunk is a basketball move where a player jumps and forces the ball downward through the basket',
        topic: 'Basketball',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'How many players are on a soccer team on the field?',
        options: ['10', '11', '12', '13'],
        correctAnswer: 1,
        explanation: 'A soccer team has 11 players on the field at once',
        topic: 'Soccer',
        difficulty: 'easy',
        points: 10
      },
      {
        question: 'What is the maximum score in a single frame of bowling?',
        options: ['10', '20', '30', '40'],
        correctAnswer: 0,
        explanation: 'The maximum score in a single frame of bowling is 10 (a strike)',
        topic: 'Bowling',
        difficulty: 'medium',
        points: 20
      },
      {
        question: 'In tennis, what is it called when the score is 40-40?',
        options: ['Deuce', 'Advantage', 'Match Point', 'Set Point'],
        correctAnswer: 0,
        explanation: 'When both players have 40 points, it\'s called "deuce"',
        topic: 'Tennis',
        difficulty: 'medium',
        points: 20
      }
    ]
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await Quiz.deleteMany({});
    console.log('Cleared existing quizzes');

    await Quiz.insertMany(sampleQuizzes);
    console.log('Seeded sample quizzes');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();

