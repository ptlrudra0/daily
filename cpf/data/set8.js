registerSet({
id: 8, co: "CO4", hours: 6, color: "#0d9488",
title: "Functions, Parameter Passing & Recursion",
intro: "Break big programs into reusable functions, master the four function types, call by value vs reference, local vs global scope, and recursion (factorial, Fibonacci, number utilities).",
revision: [
"Function = declaration (prototype) + definition (body) + call.",
"<b>4 types:</b> no-arg/no-return, no-arg/with-return, with-arg/no-return, with-arg/with-return.",
"<b>Call by value:</b> function gets a COPY - original unchanged. <b>Call by reference:</b> function gets the ADDRESS (& and *) - original changes.",
"Local variables live inside their function; globals are visible everywhere.",
"<b>Recursion</b> = function calling itself; MUST have a base condition or it never stops (stack overflow).",
"factorial(n) = n * factorial(n-1), base: factorial(0) = 1. Fibonacci: fib(n) = fib(n-1) + fib(n-2)."
],
practicals: [
{
id: "8.1", title: "Modular SRMS with user-defined functions",
aim: "Redesign SRMS as displayHeader(), acceptStudentDetails(), calculateAcademicResult(), displayStudentReport().",
learn: [
"Why modularize: readability, reuse, easier debugging",
"Prototype above main, definition below main",
"Functions calling functions from main"
],
code: String.raw`#include <stdio.h>

// ---- Declarations (prototypes): promise these functions exist ----
void displayHeader();
void acceptStudentDetails();
void calculateAcademicResult();
void displayStudentReport();

int marks[5], total;          // globals: shared by all functions
float percentage;

int main()
{
    displayHeader();            // call 1: banner
    acceptStudentDetails();     // call 2: input
    calculateAcademicResult();  // call 3: processing
    displayStudentReport();     // call 4: output
    return 0;
}

// ---- Definitions ----
void displayHeader()                       // no parameter, no return
{
    printf("**** STUDENT RECORD MANAGEMENT SYSTEM ****\n");
}

void acceptStudentDetails()
{
    int i;
    for (i = 0; i < 5; i++)
    {
        printf("Subject %d marks : ", i + 1);
        scanf("%d", &marks[i]);
    }
}

void calculateAcademicResult()
{
    int i;
    total = 0;
    for (i = 0; i < 5; i++) total += marks[i];
    percentage = (float)total / 500 * 100;
}

void displayStudentReport()
{
    printf("Total : %d / 500\n", total);
    printf("Percentage : %.2f %%\n", percentage);
    if (percentage >= 40) printf("Result : PASS\n");
    else                  printf("Result : FAIL\n");
}`,
output: String.raw`**** STUDENT RECORD MANAGEMENT SYSTEM ****
Subject 1 marks : 85
Subject 2 marks : 79
Subject 3 marks : 88
Subject 4 marks : 91
Subject 5 marks : 83
Total : 426 / 500
Percentage : 85.20 %
Result : PASS`,
steps: [
"main() reads like a table of contents - each task is one function call. That is the whole point of modularization.",
"Prototypes above main tell the compiler the functions' names and signatures before they are used.",
"void means 'returns nothing'; empty () means 'takes nothing'.",
"marks, total and percentage are global here so all four functions share them (Set 8.2 shows the scope lesson)."
]
},
{
id: "8.2", title: "Four function types + call by value vs reference + scope",
aim: "Demonstrate all four function designs, parameter passing mechanisms, and local vs global scope.",
learn: [
"The 4 combinations of parameters x return values",
"swap that fails (by value) vs swap that works (by reference)",
"Local shadows global inside a function"
],
code: String.raw`#include <stdio.h>

int g = 100;                              // GLOBAL variable

void greet()                              // 1) no param, no return
{
    printf("Welcome!\n");
}

int getPassMark()                         // 2) no param, returns int
{
    return 40;
}

void printSquare(int x)                   // 3) param, no return
{
    printf("Square = %d\n", x * x);
}

int add(int a, int b)                     // 4) param + return
{
    return a + b;
}

void swapByValue(int a, int b)            // gets COPIES
{
    int t = a; a = b; b = t;              // swaps only the copies
}

void swapByRef(int *a, int *b)            // gets ADDRESSES
{
    int t = *a; *a = *b; *b = t;          // * = "value at that address"
}

int main()
{
    int x = 5, y = 9;
    int g = 7;                            // LOCAL g shadows global g

    greet();
    printf("Pass mark = %d\n", getPassMark());
    printSquare(6);
    printf("Sum = %d\n", add(3, 4));

    swapByValue(x, y);
    printf("After by-value  : x=%d y=%d\n", x, y);   // still 5, 9

    swapByRef(&x, &y);                    // & = "address of"
    printf("After by-ref    : x=%d y=%d\n", x, y);   // now 9, 5

    printf("Local g = %d, Global g = %d\n", g, g);   // local wins inside
    return 0;
}`,
output: String.raw`Welcome!
Pass mark = 40
Square = 36
Sum = 7
After by-value  : x=5 y=9
After by-ref    : x=9 y=5
Local g = 7, Global g = 7`,
steps: [
"The four types differ only in the signature: presence/absence of parameters and a return statement.",
"Call by value copies the arguments, so the swap is invisible to main. Call by reference passes &x, &y; the function dereferences with * and edits the ORIGINAL memory.",
"printf shows the classic exam output: values unchanged after by-value, swapped after by-reference.",
"Scope: the local g (7) hides the global g (100) inside main. Outside any function, only the global exists.",
"Function overloading (same name, different parameter lists) is NOT supported in C - use different names. It works in C++."
]
},
{
id: "8.3", title: "Factorial & Fibonacci: iterative vs recursive",
aim: "Implement both computations both ways and compare.",
learn: [
"Base condition = the stop rule",
"Recursive call = smaller version of the same problem",
"Readability (recursion) vs efficiency (iteration)"
],
code: String.raw`#include <stdio.h>

long factIter(int n)                    // iterative: multiply in a loop
{
    long f = 1;
    int i;
    for (i = 1; i <= n; i++) f = f * i;
    return f;
}

long factRec(int n)                     // recursive
{
    if (n == 0) return 1;               // BASE CONDITION - stops recursion
    return n * factRec(n - 1);          // smaller problem each time
}

int fibRec(int n)                       // recursive Fibonacci
{
    if (n <= 1) return n;               // base: fib(0)=0, fib(1)=1
    return fibRec(n - 1) + fibRec(n - 2);
}

int main()
{
    int n = 5, i, a = 0, b = 1, c;

    printf("Factorial (iterative) : %ld\n", factIter(n));
    printf("Factorial (recursive) : %ld\n", factRec(n));

    printf("Fibonacci (iterative) : ");
    for (i = 1; i <= 7; i++)
    {
        printf("%d ", a);
        c = a + b; a = b; b = c;        // slide the window forward
    }

    printf("\nFibonacci (recursive) : ");
    for (i = 0; i < 7; i++) printf("%d ", fibRec(i));
    return 0;
}`,
output: String.raw`Factorial (iterative) : 120
Factorial (recursive) : 120
Fibonacci (iterative) : 0 1 1 2 3 5 8
Fibonacci (recursive) : 0 1 1 2 3 5 8`,
steps: [
"factRec(5) = 5 * factRec(4) = 5 * 4 * factRec(3) ... down to factRec(0) = 1, then the multiplications happen on the way back up: 120.",
"Without if (n == 0) return 1 the calls never stop - the stack fills and the program crashes (stack overflow).",
"fibRec is beautifully short but recomputes the same values many times (more function calls); the loop version is longer but runs once. That trade-off is the comparison the practical asks for.",
"Viva comparison: recursion = readable, mirrors the maths, more calls/memory; iteration = faster, less memory, sometimes less elegant."
]
},
{
id: "8.4", title: "Recursive utilities: 1..N, reverse, digit sum, binary",
aim: "Print 1 to N and N to 1, reverse a number, sum digits, convert decimal to binary - all recursively.",
learn: [
"Print before vs after the recursive call = ascending vs descending",
"n % 10 peels the last digit; n / 10 removes it",
"Binary = print n/2 first (recursion), then n%2"
],
code: String.raw`#include <stdio.h>

void printUp(int n)                     // 1 2 3 ... N
{
    if (n == 0) return;                 // base
    printUp(n - 1);                     // first go deeper...
    printf("%d ", n);                   // ...print on the way back
}

void printDown(int n)                   // N ... 3 2 1
{
    if (n == 0) return;                 // base
    printf("%d ", n);                   // print first...
    printDown(n - 1);                   // ...then go deeper
}

int reverseNum(int n, int rev)          // call as reverseNum(1234, 0)
{
    if (n == 0) return rev;             // nothing left -> answer
    return reverseNum(n / 10, rev * 10 + n % 10);
}

int sumDigits(int n)
{
    if (n == 0) return 0;
    return n % 10 + sumDigits(n / 10);  // last digit + sum of the rest
}

void toBinary(int n)
{
    if (n == 0) return;
    toBinary(n / 2);                    // higher bits first
    printf("%d", n % 2);                // then this bit
}

int main()
{
    printUp(5);    printf("\n");        // 1 2 3 4 5
    printDown(5);  printf("\n");        // 5 4 3 2 1
    printf("Reverse of 1234 = %d\n", reverseNum(1234, 0));
    printf("Digit sum of 1234 = %d\n", sumDigits(1234));
    printf("Binary of 13 = "); toBinary(13);
    return 0;
}`,
output: String.raw`1 2 3 4 5
5 4 3 2 1
Reverse of 1234 = 4321
Digit sum of 1234 = 10
Binary of 13 = 1101`,
steps: [
"printUp prints AFTER the recursive call, so the deepest call (1) prints first - ascending. printDown prints BEFORE - descending. Same function body, different order: classic viva trick.",
"n % 10 gives the last digit (1234 % 10 = 4); n / 10 drops it (123). Every recursive number utility is built from these two.",
"reverseNum carries the answer in the extra parameter rev: 1234 -> rev 4 -> 43 -> 432 -> 4321.",
"toBinary(13): recursion reaches 13->6->3->1, prints on return: 1 1 0 1 = 1101. Printing after the call is what puts the most significant bit first."
]
}
],
viva: [
{q:"Advantages of modular over monolithic programming.", a:"Small functions are easier to understand, test, debug and reuse; many programmers can work in parallel; fixing one function doesn't risk the rest."},
{q:"User-defined vs built-in functions.", a:"User-defined: you write them (calculateAcademicResult). Built-in: provided by libraries (printf, scanf, strlen). Both are called the same way."},
{q:"Declaration vs definition vs calling.", a:"Declaration (prototype) announces name, parameters and return type. Definition contains the actual body. Calling executes it with arguments."},
{q:"The four categories of user-defined functions.", a:"1) no parameters, no return (greet). 2) no parameters, with return (getPassMark). 3) with parameters, no return (printSquare). 4) with parameters and return (add)."},
{q:"Call by value vs call by reference.", a:"By value: copies are passed; the original is safe (swap fails). By reference: addresses are passed with & and used with *; the function edits the original (swap works). C supports by value natively; reference is simulated with pointers."},
{q:"Scope and visibility of local and global variables.", a:"A local exists only inside its function and shadows a same-named global there. A global is declared outside all functions and visible everywhere below its declaration."},
{q:"What is function overloading? Advantages/limitations.", a:"Same function name with different parameter lists, chosen at compile time. Convenient naming, but NOT supported in C - it needs C++/Java; in C you use distinct names."},
{q:"What is recursion? Why is a base condition mandatory?", a:"A function solving a problem by calling itself on a smaller input. The base condition stops the chain; without it, calls never end and the stack overflows."},
{q:"Recursion vs iteration.", a:"Recursion: function calls itself - elegant, mirrors maths, but uses stack memory and more calls. Iteration: loops - faster, less memory, sometimes longer code."},
{q:"Recursive traversal and decomposition.", a:"Traversal: visiting data one recursive step at a time (printUp). Decomposition: splitting a problem into a piece you handle plus a smaller same problem (sumDigits = last digit + sum of rest)."}
],
quiz: [
{q:"A prototype is needed so that:", o:["The function runs faster","The compiler knows the function's signature before its use","Variables are global","main can be skipped"], a:1, w:"Declaration before use - the compiler checks calls against it."},
{q:"Call by value means the function receives:", o:["The address","A copy of the value","The variable itself","Nothing"], a:1, w:"Copies - the original can't change."},
{q:"Which swap actually swaps the caller's variables?", o:["swapByValue(a, b)","swapByRef(&a, &b)","Both","Neither"], a:1, w:"Only addresses let the function edit the originals."},
{q:"factRec without if (n == 0) return 1 would:", o:["Return 0","Crash with stack overflow","Run faster","Print once"], a:1, w:"No base condition = infinite recursion."},
{q:"fibRec(5) equals:", o:["3","5","8","13"], a:1, w:"fib: 0 1 1 2 3 5 -> fib(5) = 5."}
]
});
