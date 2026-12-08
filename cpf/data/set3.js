registerSet({
id: 3, co: "CO2", hours: 4, color: "#ea580c",
title: "Operators, Errors & Coding Standards",
intro: "Add marks processing to SRMS (total, average, percentage), master pre/post increment-decrement, learn the 5 error types, and write code to professional standards.",
revision: [
"<b>++x (pre):</b> change first, then use. <b>x++ (post):</b> use first, then change. Same for --.",
"Total = sum of marks, Average = total/n, Percentage = total/(n*maxMarks)*100.",
"<b>5 error types:</b> lexical (bad token), syntax (grammar), semantic (meaningless but valid syntax), runtime (crash while running), logical (wrong answer, runs fine).",
"<b>Compiler phases:</b> lexical -> syntax -> semantic analysis -> intermediate code -> optimization -> code generation.",
"<b>Coding standards:</b> meaningful names, indentation, comments, naming conventions, consistent formatting."
],
practicals: [
{
id: "3.1", title: "Marks entry: total, average, percentage",
aim: "Accept marks of Maths, Physics, CPF; calculate total, average, percentage; show academic summary.",
learn: [
"int vs float - why percentage must be float",
"Arithmetic operators +, / and the integer-division trap",
"Printing floats with %.2f"
],
code: String.raw`#include <stdio.h>

int main()
{
    int maths, physics, cpf;        // subject marks (whole numbers)
    int total;                      // sum of the three
    float average, percentage;      // answers can have decimals

    printf("Enter Mathematics marks : ");   scanf("%d", &maths);
    printf("Enter Physics marks : ");       scanf("%d", &physics);
    printf("Enter CPF marks : ");           scanf("%d", &cpf);

    total      = maths + physics + cpf;        // add all three
    average    = total / 3.0;                  // 3.0 forces float division
    percentage = total / 300.0 * 100;          // out of 3 x 100 = 300

    printf("\n------ Academic Summary ------\n");
    printf("Maths      : %d\n", maths);
    printf("Physics    : %d\n", physics);
    printf("CPF        : %d\n", cpf);
    printf("Total      : %d / 300\n", total);
    printf("Average    : %.2f\n", average);        // 2 decimal places
    printf("Percentage : %.2f %%\n", percentage);  // %% prints one %
    return 0;
}`,
output: String.raw`Enter Mathematics marks : 80
Enter Physics marks : 75
Enter CPF marks : 88

------ Academic Summary ------
Maths      : 80
Physics    : 75
CPF        : 88
Total      : 243 / 300
Average    : 81.00
Percentage : 81.00 %`,
steps: [
"total is a plain int sum - no decimals needed.",
"average = total / 3.0: writing 3.0 (not 3) makes the division floating-point. total / 3 would chop off the fraction (integer division).",
"percentage = total / 300.0 * 100 because three subjects are out of 300.",
"%.2f prints two digits after the decimal; %% is how you print a literal % sign."
]
},
{
id: "3.2", title: "Increment/decrement lab + the big expression",
aim: "Observe ++cpfMarks, --cpfMarks, cpfMarks++, cpfMarks-- and evaluate a combined expression step by step.",
learn: [
"Pre-increment vs post-increment (and decrement)",
"How to fill the observation table: value before vs after",
"Evaluating result = ++cpfMarks + cpfMarks++ + --mathMarks + ++mathMarks - mathMarks--",
"Identifying lexical, syntax, semantic, runtime and logical errors"
],
code: String.raw`#include <stdio.h>

int main()
{
    int cpfMarks = 70, mathMarks = 80, result;

    // 1) Pre-increment: increase FIRST, then use
    printf("%d\n", ++cpfMarks);   // 71  (cpfMarks is now 71)

    // 2) Pre-decrement: decrease FIRST, then use
    printf("%d\n", --cpfMarks);   // 70  (cpfMarks back to 70)

    // 3) Post-increment: use FIRST, increase after
    printf("%d\n", cpfMarks++);   // prints 70, then cpfMarks becomes 71

    // 4) Post-decrement: use FIRST, decrease after
    printf("%d\n", cpfMarks--);   // prints 71, then cpfMarks becomes 70

    // The famous expression: ++cpfMarks + cpfMarks++ + --mathMarks + ++mathMarks - mathMarks--
    // Writing it as ONE statement is undefined behaviour in C (a variable changed
    // twice between sequence points - gcc actually prints 222 there!), so we
    // evaluate it term by term, strictly left to right:
    // cpfMarks = 70, mathMarks = 80
    int t1 = ++cpfMarks;   // cpf becomes 71, use 71
    int t2 = cpfMarks++;   // use 71, cpf becomes 72
    int t3 = --mathMarks;  // math becomes 79, use 79
    int t4 = ++mathMarks;  // math becomes 80, use 80
    int t5 = mathMarks--;  // use 80, math becomes 79
    result = t1 + t2 + t3 + t4 - t5;
    // result = 71 + 71 + 79 + 80 - 80 = 221
    printf("result = %d\n", result);        // 221
    printf("cpf = %d, math = %d\n", cpfMarks, mathMarks); // 72, 79
    return 0;
}`,
output: String.raw`71
70
70
71
result = 221
cpf = 72, math = 79`,
steps: [
"Observation table with cpfMarks = 70: ++cpfMarks -> 71 after; --cpfMarks -> 69; cpfMarks++ -> 71 after (old value used in the expression); cpfMarks-- -> 69 after.",
"For the big expression: walk left to right. PRE operations change the variable before its value is used; POST operations use the current value and change it afterwards.",
"Final memory state: cpfMarks = 72 (incremented twice), mathMarks = 79 (decremented once), result = 221.",
"In the exam, evaluate term by term, left to right: that gives 221, the expected answer. The original single expression is undefined behaviour in C, so compilers may differ (gcc gave 222 on one run) - the program above evaluates it term by term to get 221.",
"Error-hunting part: lexical error = invalid token (int x$;), syntax = missing ; or ), semantic = wrong types (assigning text to int), runtime = divide by zero while running, logical = program runs but the formula is wrong (average = total/3 written as total*3)."
]
}
],
viva: [
{q:"Differentiate procedural, object-oriented, meta and reflective paradigms.", a:"<b>Procedural:</b> program = sequence of procedures/functions (C). <b>Object-oriented:</b> program = objects with data + methods (Java, C++). <b>Meta:</b> programs that write/manipulate other programs. <b>Reflective:</b> programs that inspect and modify their own structure at runtime."},
{q:"Compare machine, assembly and high-level languages.", a:"<b>Machine:</b> binary 0/1, CPU runs it directly, unreadable. <b>Assembly:</b> mnemonics like MOV, ADD - one-to-one with machine code, needs an assembler. <b>High-level (C):</b> English-like, portable, needs a compiler."},
{q:"Role of editor, compiler, debugger, IDE.", a:"<b>Editor:</b> write source code. <b>Compiler:</b> translate source to machine code and report errors. <b>Debugger:</b> run step by step, inspect variables, find bugs. <b>IDE:</b> all three in one application (Code::Blocks, VS Code)."},
{q:"Functions of preprocessor, compiler, assembler, linker, loader.", a:"Preprocessor expands # directives; compiler translates C to assembly; assembler makes object code; linker joins object files + libraries into an executable; loader places it in memory for execution."},
{q:"Differentiate lexical, syntax, semantic, runtime and logical errors with examples.", a:"<b>Lexical:</b> invalid token - int 2marks;. <b>Syntax:</b> grammar violation - missing semicolon. <b>Semantic:</b> valid grammar, meaningless - assigning a string to an int. <b>Runtime:</b> crashes during execution - division by zero. <b>Logical:</b> runs fine but wrong output - using + instead of -."},
{q:"Why are meaningful identifiers, indentation, comments and naming conventions important?", a:"They make code readable, so others (and future you) can understand, debug and maintain it. In professional teams code is read far more often than it is written."},
{q:"Why is code optimization important?", a:"Optimized code runs faster and uses less memory - e.g. avoiding repeated calculation inside loops, choosing right data types, removing dead code."}
],
quiz: [
{q:"cpfMarks = 70. After ++cpfMarks the value is:", o:["70","71","69","Garbage"], a:1, w:"Pre-increment changes it before use -> 71."},
{q:"cpfMarks = 70. printf(\"%d\", cpfMarks++) prints:", o:["71","70","69","Error"], a:1, w:"Post-increment uses the old value (70), then increments."},
{q:"For result = ++cpfMarks + cpfMarks++ + --mathMarks + ++mathMarks - mathMarks-- with cpf=70, math=80, result is:", o:["220","221","219","223"], a:1, w:"Evaluated term by term, left to right: 71 + 71 + 79 + 80 - 80 = 221 - the exam answer. (Written as one single expression it is undefined behaviour in C, so compilers may differ: gcc printed 222 on one run. Answer 221 in the exam.)"},
{q:"A missing semicolon is which error?", o:["Lexical","Syntax","Runtime","Logical"], a:1, w:"Grammar of the language violated = syntax error."},
{q:"average = total / 3 (all ints) with total = 241 gives:", o:["80.33","80","81","Error"], a:1, w:"Integer division drops the fraction -> 80. Use 3.0 for the real answer."}
]
});
