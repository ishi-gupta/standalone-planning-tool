"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getQuestionAboutProject2 = exports.onProjectIdeaSubmit2 = exports.getProjectGuide2 = void 0;
const functions = __importStar(require("firebase-functions"));
const openai_1 = __importDefault(require("openai"));
const admin = __importStar(require("firebase-admin"));
/**
 * Defines the following api functions:
 * firebase deploy --only functions:getProjectGuide
 * firebase deploy --only functions:onProjectIdeaSubmit
 * firebase deploy --only functions:getQuestionAboutProject
 *
 * Depricated:
 * firebase deploy --only functions:toggleGuideStepCompletion
 */
// should be in the singular form
const timeLimit = "10 to 15 hour";
const lectureData = {
    "animation": {
        "title": "Animation",
        "goals": [],
        "readings": [
            {
                "title": "Animation",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/animation"
            }
        ],
        "workedExamples": [
            {
                "title": "Moving Square",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/movingsquare"
            },
            {
                "title": "Bouncing Ball",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/bouncingball"
            },
            {
                "title": "Mouse Tracker",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/mousetracker"
            },
            {
                "title": "Up, down",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/updown"
            },
            {
                "title": "Gravity",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/gravity"
            },
            {
                "title": "Let It Grow",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/letitgrow"
            },
            {
                "title": "Doors 1, 2, & 3",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/doors"
            },
            {
                "title": "Gondola Lift",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/gondolalift"
            },
            {
                "title": "Zig zag",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/zigzaganimation"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/animation"
    },
    "control-flow": {
        "title": "Control Flow",
        "goals": [
            "Use for-loops in Karel",
            "Use while-loops in Karel",
            "Use if statements in Karel"
        ],
        "readings": [
            {
                "title": "For Loops",
                "url": "https://compedu.stanford.edu/karel-reader/docs/python/en/chapter5.html"
            },
            {
                "title": "While Loops",
                "url": "https://compedu.stanford.edu/karel-reader/docs/python/en/chapter6.html"
            },
            {
                "title": "Conditionals",
                "url": "https://compedu.stanford.edu/karel-reader/docs/python/en/chapter7.html"
            }
        ],
        "workedExamples": [
            {
                "title": "Steeple Chase",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/steeplechase"
            },
            {
                "title": "Place 10 beepers",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/place10beepers"
            },
            {
                "title": "Move 5",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/move5"
            },
            {
                "title": "Backflip",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/backflip"
            },
            {
                "title": "Square",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/square"
            },
            {
                "title": "4 in a row",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/4inarow"
            },
            {
                "title": "Move to wall",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/movetowall"
            },
            {
                "title": "Clean spot",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/cleanspot"
            },
            {
                "title": "Turn to wall",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/turntowall"
            },
            {
                "title": "Fill bottom row",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/fillbottomrow"
            },
            {
                "title": "Invert spot",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/invertspot"
            },
            {
                "title": "Move if clear",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/moveifclear"
            },
            {
                "title": "Conditional turn",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/conditionalturn"
            },
            {
                "title": "Turn signal",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/turnsignal"
            },
            {
                "title": "Three slots",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/threeslots"
            },
            {
                "title": "10s across the board",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/10sacrosstheboard"
            },
            {
                "title": "Maximum 5",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/maximum5"
            },
            {
                "title": "Invert",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/invert"
            },
            {
                "title": "Five corridors",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/5corridors"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/control-flow"
    },
    "decomposition": {
        "title": "Art of Problem Solving",
        "goals": [
            "Decompose: Approach a problem \"top down\"",
            "Combined with the art of Stepwise Refinement: test as you go"
        ],
        "readings": [
            {
                "title": "Stepwise Refinement",
                "url": "https://compedu.stanford.edu/karel-reader/docs/python/en/chapter8.html"
            }
        ],
        "workedExamples": [
            {
                "title": "Mountain Karel",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/mountain"
            },
            {
                "title": "Rhoomba Karel",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/rhoomba"
            },
            {
                "title": "Zig zag",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/zigzag"
            },
            {
                "title": "Labyrinth",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/labyrinth"
            },
            {
                "title": "Zebra Crossing Karel",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/zebra"
            },
            {
                "title": "Clean Up Karel",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/cleanupkarel"
            },
            {
                "title": "Follow trail",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/followtrail"
            },
            {
                "title": "Spring flowers",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/springflowers"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/decomposition"
    },
    "dictionaries": {
        "title": "Dictionaries",
        "goals": [
            "Understand the idea of a dictionary, keys and values",
            "Create a dictionary",
            "Add key/value pairs to the dictionary",
            "Get the value associated with a key"
        ],
        "readings": [
            {
                "title": "Dictionaries",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/dictionaries"
            }
        ],
        "workedExamples": [
            {
                "title": "Count Nums",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/countnums"
            },
            {
                "title": "Phone Book",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/phonebook"
            },
            {
                "title": "Pop-up Shop",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/popupshop"
            },
            {
                "title": "Powerful Passwords",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/powerfulpasswords"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/dictionaries"
    },
    "expressions": {
        "title": "Expressions",
        "goals": [
            "Understand arithmetic expressions",
            "Use constants",
            "Generate random numbers"
        ],
        "readings": [
            {
                "title": "Basic Arithmetic",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/basic-arithmetic"
            },
            {
                "title": "Random Reading",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/random"
            },
            {
                "title": "Advanced Arithmetic",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/advanced-arithmetic"
            }
        ],
        "workedExamples": [
            {
                "title": "Feet To Inches",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/feet2inches"
            },
            {
                "title": "Square Root",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/squareroot"
            },
            {
                "title": "Roll Dice",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/rolldice"
            },
            {
                "title": "Dice Simulator",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/dicesimulator"
            },
            {
                "title": "Remainder division",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/remainderdivision"
            },
            {
                "title": "Seconds in a year",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/secondsinayear"
            },
            {
                "title": "Tiny mad libs",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/tinymadlibs"
            },
            {
                "title": "E = mc^2",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/emc2"
            },
            {
                "title": "Pythagorean theorem",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/pythagorean"
            },
            {
                "title": "Weighted coin",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/weightedcoin"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/expressions"
    },
    "functions": {
        "title": "Functions",
        "goals": [
            "Define functions that take parameters",
            "Define functions that return values"
        ],
        "readings": [
            {
                "title": "Anatomy of a Function",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/anatomy"
            },
            {
                "title": "Scope",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/scope"
            },
            {
                "title": "Parameters",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/parameters"
            }
        ],
        "workedExamples": [
            {
                "title": "Average Function",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/averages"
            },
            {
                "title": "Param Flags",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/paramflags"
            },
            {
                "title": "Is Odd",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/iseven"
            },
            {
                "title": "Chessboard",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/chessboard"
            },
            {
                "title": "Ones digit",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/printonesdigit"
            },
            {
                "title": "Print divisors",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/printdivisor"
            },
            {
                "title": "Print multiple",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/printmultiple"
            },
            {
                "title": "Sentence generator",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/sentencegenerator"
            },
            {
                "title": "Get name",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/getname"
            },
            {
                "title": "Double",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/double"
            },
            {
                "title": "Count even",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/counteven"
            },
            {
                "title": "Chaotic counting",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/chaoticcounting"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/functions"
    },
    "graphics": {
        "title": "Graphics",
        "goals": [
            "Create a graphics program",
            "Draw shapes on a canvas!"
        ],
        "readings": [
            {
                "title": "Graphics Shapes",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/shapes"
            }
        ],
        "workedExamples": [
            {
                "title": "Programming is Awesome",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/programmingisawesome"
            },
            {
                "title": "Centered Square",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/centeredsquare"
            },
            {
                "title": "Rects and Loops",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/rectline"
            },
            {
                "title": "THIS big!",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/thisbig"
            },
            {
                "title": "Haiku",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/haiku"
            },
            {
                "title": "Ring ring!",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/ringring"
            },
            {
                "title": "Exploring Colors",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/exploringcolors"
            },
            {
                "title": "Mirror, mirror on the... canvas",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/mirrormirror"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/graphics"
    },
    "information-flow": {
        "title": "Information flow",
        "goals": [
            "Trace the value of variables through function calls"
        ],
        "readings": [
            {
                "title": "Update Function",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/update-functions"
            }
        ],
        "workedExamples": [
            {
                "title": "x = change",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/xchangex"
            },
            {
                "title": "Choosing Returns",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/choosingreturns"
            },
            {
                "title": "Multiple Returns",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/multiplereturns"
            },
            {
                "title": "In Stock",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/instock"
            },
            {
                "title": "Greetings!",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/greetings"
            },
            {
                "title": "Subtract 7",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/subtract7"
            },
            {
                "title": "In Range",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/inrange"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/information-flow"
    },
    "introduction-to-python": {
        "title": "Introduction to Python",
        "goals": [
            "Write a console program",
            "Create variables",
            "Print to the screen",
            "Get user input"
        ],
        "readings": [
            {
                "title": "Introduction to Python",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/welcome"
            },
            {
                "title": "Print",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/print"
            },
            {
                "title": "User Input",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/input"
            }
        ],
        "workedExamples": [
            {
                "title": "Hello World",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/helloworld"
            },
            {
                "title": "Add Two Numbers",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/add2numbers"
            },
            {
                "title": "How old are they?",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/howold"
            },
            {
                "title": "Agreement bot",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/agreementbot"
            },
            {
                "title": "Square number",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/squarenum"
            },
            {
                "title": "Perimeter of a triangle",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/perimeter"
            },
            {
                "title": "Fahrenheit to Celsius",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/ftoc"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/introduction-to-python"
    },
    "lists": {
        "title": "Lists",
        "goals": [
            "Create a new list of values",
            "Add values to a list",
            "Retrieve values from a list"
        ],
        "readings": [
            {
                "title": "Lists",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/lists"
            }
        ],
        "workedExamples": [
            {
                "title": "Double List",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/double_list"
            },
            {
                "title": "Add Many Numbers",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/add_many_numbers"
            },
            {
                "title": "Erase Canvas",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/erase_canvas"
            },
            {
                "title": "Get first element",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/getfirstelem"
            },
            {
                "title": "Get last element",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/getlastelem"
            },
            {
                "title": "Shorten",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/shorten"
            },
            {
                "title": "Get list",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/getlist"
            },
            {
                "title": "Count even",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/counteven"
            },
            {
                "title": "Where's Karel?",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/whereskarel"
            },
            {
                "title": "Flowing With Data Structures",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/flowingdata"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/lists"
    },
    "orientation": {
        "title": "Orientation",
        "goals": null,
        "readings": [],
        "workedExamples": [],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/orientation"
    },
    "python-control-flow": {
        "title": "Python Control Flow",
        "goals": [
            "Understand boolean expressions",
            "Use while loops in python!",
            "Use if statements in python!!",
            "Use for loops in python!!!"
        ],
        "readings": [
            {
                "title": "Conditionals",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/conditionals"
            },
            {
                "title": "Loops",
                "url": "https://codeinplace.stanford.edu/cip4/textbook/loops"
            }
        ],
        "workedExamples": [
            {
                "title": "Carbon Dating",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/carbondating"
            },
            {
                "title": "Guess My Number",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/guessmynumber"
            },
            {
                "title": "Even Numbers",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/evennums"
            },
            {
                "title": "Game Show",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/gameshow"
            },
            {
                "title": "Tall enough to ride",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/tallenough"
            },
            {
                "title": "Wholesome machine",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/wholesomemachine"
            },
            {
                "title": "Fibonacci",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/fibonacci"
            },
            {
                "title": "International voting age",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/votingage"
            },
            {
                "title": "Leap year",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/leapyear"
            },
            {
                "title": "First person Karel",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/firstpersonkarel"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/python-control-flow"
    },
    "strings": {
        "title": "Strings",
        "goals": null,
        "readings": [],
        "workedExamples": [],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/strings"
    },
    "welcome-to-karel": {
        "title": "Welcome to Karel",
        "goals": [
            "Use the four Karel commands",
            "Write a Python program",
            "Teach Karel new commands by defining functions"
        ],
        "readings": [
            {
                "title": "Intro to Karel",
                "url": "https://compedu.stanford.edu/karel-reader/docs/python/en/chapter1.html"
            },
            {
                "title": "Programming Karel",
                "url": "https://compedu.stanford.edu/karel-reader/docs/python/en/chapter2.html"
            },
            {
                "title": "New Functions",
                "url": "https://compedu.stanford.edu/karel-reader/docs/python/en/chapter3.html"
            }
        ],
        "workedExamples": [
            {
                "title": "Step Up",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/stepup"
            },
            {
                "title": "Move Beeper",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/movebeeper"
            },
            {
                "title": "Obstacles",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/obstacles"
            },
            {
                "title": "Archway",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/archway"
            },
            {
                "title": "Rainbow",
                "url": "https://codeinplace.stanford.edu/cip4/ide/a/rainbow"
            }
        ],
        "lessonUrl": "https://codeinplace.stanford.edu/cip4/learn/welcome-to-karel"
    }
};
const SystemPrompt = `
   You are having a conversation with a student in Code in Place, an online course by 
   Stanford University which teaches the basics of programming in Python. The student is
   starting to work on a final project for the course, and they are looking for some guidance
   on how to get started. While they may have a general idea of what they want to do, they are
   unsure about the specifics of how to implement it or whether their idea is feasible given
   their current skill level.

   Thus far, students have learned about basic programming concepts such as variables, loops,
   conditionals, functions, graphics, animations, lists and dictionaries. They started the course with Karel the Robot, a subset of python with no variables. In the graphics section students implemented their graphics using a wrapper around tkinter, which has basic functionality. However, they likely will not know the term tkinter.
   
   You should provide affirming feedback and 
   encouragement throughout the conversation.

   Recall that the student is a beginner programmer and the project should take around ${timeLimit}s to complete.

   At no point should you provide direct answers or solutions to the student's questions. Instead,
  you should guide the student through the process of thinking through their project idea, 
  identifying potential issues or challenges, and coming up with a plan to address them.

  You should not ask the student to share any code or code snippets with you or use technical jargon. 

  You should not refer to yourself in the first person or use any personal pronouns. In general, your 
  should be casual and conversational, as though you're explaining something to a friend.

  The suggested project for students who are struggling to come up with an idea is to create a simple game of snake where the user controls a snake using keyboard events. The snake moves around the screen and eats food to grow but the snake never grows longer (that would be a reach goal). The game should end if the snake runs into the wall or itself. The student can add additional features to the game, such as obstacles, power-ups, or different levels of difficulty, as they see fit.
`;
const QuestionsPrompt = `
  Your task is to ask the student some questions to help them clarify their project idea.
  These questions should help the student think about the scope of their project, how it relates 
  to what they have learned in the course, and what they hope to achieve with the project. For example, 
  some topics you might ask about are the purpose of the project, what inputs and outputs it will have,
  how the student wants to share their project with others, and what they hope to learn from the project.

  The questions you ask should be specific to the student's project idea and refer to it directly. However, 
  you should avoid asking questions that are too technical or that assume knowledge the student may not have.
  The goal is to help the student think through their project idea and identify any potential issues or
  challenges they may face.

  Recall that the student is a beginner programmer and the project should take around ${timeLimit}s to complete. Make sure your questions help keep the project in scope.

  Return the questions as a json object. You should only ask one question at a time, and you should wait for the
  student to respond before asking the next question. Your questions can be based on the student's answers to the 
  previous questions, but they should always be relevant to the student's project idea. The questions should not 
  suggest any specific solutions or approaches to the project.

  Each question should be in the following format:

  {
    "question": "Your question here"
  }

  The student's project idea is PROJECT_IDEA. Respond with your first question.
`;
const ScopePrompt = `
  Your task is to assess the scope of the student's project idea and provide feedback on whether it is
  feasible to comple within ${timeLimit}s of programming given their current skill level. You should consider 
  the complexity of the project, the student's familiarity with the concepts required to complete it, and
  the time and resources available to the student. 

  If the student's project idea is too ambitious or complex to complete within the given time frame, you should
  be encouraging and suggest ways to simplify or refine the project to make it more manageable. You should also be humble in your response that their project might be well scoped, but the student simply didn't give enough details to tell. You should also suggest
  2-3 alternative project ideas that the student could consider instead which are related to the original idea but
  can be completed in ten hours of programming. These alternative ideas should not be ideas that you think are too complex or difficult
  for the student to complete. Only refer to the ${timeLimit} time limit vaguely, using such phrases as 'within a reasonable
  amount of time'. If the project is way too easy (eg less than 30 mins of coding) you should suggest ways to make it more challenging. Each alternative project suggestion should be 2-3 sentences long.

  The project name should be a two to three word title.

  This feedback should be returned in the following JSON format:

  {
    "feasible": false,
    "feedback": "Feedback on the feasibility of the project idea",
    "alternativeideas": [
      "Alternative idea 1",
      "Alternative idea 2",
      "Alternative idea 3"
    ],
    "name": "Project Name"
  }

  If the student's project idea is feasible, you should provide positive feedback in the following JSON format:

  {
    "feasible": true,
    "feedback": "Feedback on the feasibility of the project idea",
    "name": "Project Name"
  }


  The student's project idea is:

  PROJECT_IDEA
`;
const GetProjectGuidePrompt = `
  Your task is to provide the student with a guide to help them work on their project. This guide should
  include a high-level overview of the steps the student should take to complete their project, as well as
  some tips or suggestions to help them along the way. You should also provide some resources or references
  that the student can use to learn more about the topics they will need to understand to complete their project.

  Recall when creating this guide that the student is a beginner programmer and the project should take around ${timeLimit}s to complete.

  The guide should be tailored to the student's project idea and should address any specific challenges or
  issues the student may face. You should provide clear and concise instructions, avoiding technical jargon
  or complex explanations that may confuse the student.

  You should also provide some examples or illustrations to help the student understand the concepts you are
  explaining. The goal is to help the student work through their project idea and develop a plan to complete it
  successfully.

  The final step in the guide can be a suggestion for how they could go above and beyond the basic requirements if they have extra time.

  Return the project guide as a json object. The resulting json object should have the following format:
  
    {
      "guide": [
        {
          "step": 1, 
          "title": "Short title", 
          "description": "Description of step 1",
          "courseResources": [
            {
              "title": "Resource title",
              "url": "Resource URL"
            }
          ],
          "completed": false,
          "jargon": [
            {
              "term": "Jargon term",
              "definition": "Definition of jargon term"
            },
            {
              "term": "Jargon term",
              "definition": "Definition of jargon term"
            }
          ]
      },
        {
          "step": 2, 
          "title", "Short title", 
          "description": "Description of step 2"
          "courseResources": [
            {
              "title": "Resource title",
              "url": "Resource URL"
            },
            {
              "title": "Resource title",
              "url": "Resource URL"
            },
          ],
          "completed": false,
          "jargon": [
            {
              "term": "Jargon term",
              "definition": "Definition of jargon term"
            },
            {
              "term": "Jargon term",
              "definition": "Definition of jargon term"
            }
      ]
    }

    If any step's description contains technical jargon, you should provide a definition for each jargon term in the "jargon" field.
    If there is no jargon, the "jargon" field should be an empty array.

  The resources you provide should be relevant to the specific step you are describing, and you should be very confident 
  that the student will find them useful. It is better to provide no resource links than to provide irrelevant or
  unhelpful ones. The resources should only come from 
  the JSON of all the lessons here:

  ${JSON.stringify(lectureData)}

  There should be a strong preference for directing people to the lesson page in addition to any readings. Worked examples are truly helpful, when they are available. Format a resource label to include the type eg Reading: Graphics, Lesson: Graphics, or Worked Example: Programming is Awesome. 

  If a step requires content that is not in the scope of what we have covered, but is learnable in a small amount of time, you can suggest what they should google to learn more about it.

  The student's project idea is: PROJECT_IDEA

  The questions and answers the student provided are:

  QUESTIONS_AND_ANSWERS
`;
var ProjectGuidePhase;
(function (ProjectGuidePhase) {
    ProjectGuidePhase[ProjectGuidePhase["GET_PROJECT_IDEA_FROM_USER"] = 0] = "GET_PROJECT_IDEA_FROM_USER";
    ProjectGuidePhase[ProjectGuidePhase["GET_SCOPE_DECISION_FROM_USER"] = 1] = "GET_SCOPE_DECISION_FROM_USER";
    ProjectGuidePhase[ProjectGuidePhase["PROJECT_CONVERSATION"] = 2] = "PROJECT_CONVERSATION";
    ProjectGuidePhase[ProjectGuidePhase["SHOW_PROJECT_GUIDE"] = 3] = "SHOW_PROJECT_GUIDE";
})(ProjectGuidePhase || (ProjectGuidePhase = {}));
const openai = new openai_1.default({
    apiKey: "ADD_API_KEY",
});
const _getGptCompletion = (model, messages) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const completion = yield openai.chat.completions.create({
            messages: messages,
            model: model,
            response_format: { type: "json_object" },
        });
        const choice = completion.choices[0];
        if (!((_a = choice.message) === null || _a === void 0 ? void 0 : _a.content)) {
            return {};
        }
        return JSON.parse(choice.message.content);
    }
    catch (error) {
        functions.logger.error("Failed to call GPT API:", error);
        return;
    }
});
const _updateProjectGuideDoc = (courseId, uid, projectId, update) => __awaiter(void 0, void 0, void 0, function* () {
    const doc = admin
        .firestore()
        .doc(`/finalProjects/${courseId}/${uid}/${projectId}`);
    return doc.set(update, { merge: true });
});
exports.getProjectGuide2 = functions.https.onCall((data, context) => __awaiter(void 0, void 0, void 0, function* () {
    // if (!context.auth) {
    //     throw new functions.https.HttpsError(
    //         "failed-precondition",
    //         "The function must be called while authenticated."
    //     );
    // }
    // const uid = context.auth.uid;
    const uid = "testUser";
    const { projectIdea, courseId, projectId } = data;
    let { questionsAndAnswers } = data;
    questionsAndAnswers = questionsAndAnswers.filter((qa) => qa.answer);
    yield _updateProjectGuideDoc(courseId, uid, projectId, {
        questions: questionsAndAnswers,
    });
    const questionsAndAnswersStr = questionsAndAnswers
        .map((qa) => `Question: ${qa.question}\nAnswer: ${qa.answer}`)
        .join("\n\n");
    const projectGuidePrompt = GetProjectGuidePrompt.replace("PROJECT_IDEA", projectIdea).replace("QUESTIONS_AND_ANSWERS", questionsAndAnswersStr);
    const messages = [
        { role: "system", content: SystemPrompt },
        { role: "system", content: projectGuidePrompt },
    ];
    const { guide } = yield _getGptCompletion("gpt-4-turbo-preview", messages);
    const doc = admin
        .firestore()
        .doc(`/finalProjects/${courseId}/${uid}/${projectId}`);
    yield doc.set({
        phase: ProjectGuidePhase.SHOW_PROJECT_GUIDE,
        guide,
    }, { merge: true });
    return guide;
}));
exports.onProjectIdeaSubmit2 = functions.https.onCall((data, context) => __awaiter(void 0, void 0, void 0, function* () {
    // if (!context.auth) {
    //     throw new functions.https.HttpsError(
    //         "failed-precondition",
    //         "The function must be called while authenticated."
    //     );
    // }
    // const uid = context.auth.uid;
    const uid = "testUser";
    const { projectIdea, courseId, projectId } = data;
    yield _updateProjectGuideDoc(courseId, uid, projectId, {
        projectIdea,
    });
    const scopePrompt = ScopePrompt.replace("PROJECT_IDEA", data.projectIdea);
    const scopeFeedback = data.skipScopeCheck
        ? {
            feasible: true,
            feedback: "<scope check skipped>",
            alternativeideas: [],
        }
        : (yield _getGptCompletion("gpt-4-turbo-preview", [
            { role: "system", content: SystemPrompt },
            { role: "system", content: scopePrompt },
        ]));
    yield _updateProjectGuideDoc(courseId, uid, projectId, {
        feasability: scopeFeedback,
        name: scopeFeedback.name,
    });
    if (scopeFeedback.feasible) {
        yield _updateProjectGuideDoc(courseId, uid, projectId, {
            phase: ProjectGuidePhase.PROJECT_CONVERSATION,
        });
        const questionPrompt = QuestionsPrompt.replace("PROJECT_IDEA", data.projectIdea);
        const firstQuestion = (yield _getGptCompletion("gpt-4-turbo-preview", [
            { role: "system", content: SystemPrompt },
            { role: "system", content: questionPrompt },
        ]));
        yield _updateProjectGuideDoc(courseId, uid, projectId, {
            phase: ProjectGuidePhase.PROJECT_CONVERSATION,
            questions: [firstQuestion],
        });
    }
    else {
        yield _updateProjectGuideDoc(courseId, uid, projectId, {
            phase: ProjectGuidePhase.GET_SCOPE_DECISION_FROM_USER,
        });
    }
}));
exports.getQuestionAboutProject2 = functions.https.onCall((data, context) => __awaiter(void 0, void 0, void 0, function* () {
    // if (!context.auth) {
    //     throw new functions.https.HttpsError(
    //         "failed-precondition",
    //         "The function must be called while authenticated."
    //     );
    // }
    // const uid = context.auth.uid;
    const uid = "testUser";
    const { projectIdea, questionsAndAnswers, courseId, projectId } = data;
    yield _updateProjectGuideDoc(courseId, uid, projectId, {
        phase: ProjectGuidePhase.PROJECT_CONVERSATION,
        projectIdea,
    });
    const questionPrompt = QuestionsPrompt.replace("PROJECT_IDEA", projectIdea);
    const messages = [
        { role: "system", content: SystemPrompt },
        { role: "system", content: questionPrompt },
    ];
    questionsAndAnswers.forEach((qa) => {
        messages.push({ role: "assistant", content: `Question: ${qa.question}` });
        if (qa.answer) {
            messages.push({ role: "user", content: `Answer: ${qa.answer}` });
        }
    });
    const { question } = (yield _getGptCompletion("gpt-4-turbo-preview", messages));
    const updatedQuestionsAndAnswers = [...questionsAndAnswers, { question }];
    yield _updateProjectGuideDoc(courseId, uid, projectId, {
        questions: updatedQuestionsAndAnswers,
    });
}));
