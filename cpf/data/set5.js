registerSet({
id: 5, co: "CO3", hours: 6, color: "#db2777",
title: "Loops (for, while, do-while) + Patterns",
intro: "Make SRMS repeat work for you: N subjects with a for loop, batch registration with while, an ever-running menu with do-while, and pattern printing with nested loops.",
revision: [
"<b>for</b> = count known in advance (N subjects). <b>while</b> = repeat while a condition holds (register until user says stop). <b>do-while</b> = runs at least once (menus).",
"for (i = 0; i < n; i++) - init once, check before each round, update after each round.",
"do-while checks the condition AFTER the body, so the body always executes once.",
"Patterns = nested loops: outer loop = rows, inner loop = what prints in that row.",
"Printing a pyramid needs THREE inner loops: spaces, numbers ascending, numbers descending."
],
practicals: [
{
id: "5.1", title: "N subjects, marks with a for loop",
aim: "Ask how many subjects, accept that many marks, compute total/average/percentage/result/grade.",
learn: [
"for loop anatomy: init; condition; update",
"Running total pattern: total = total + marks",
"Why for fits 'I know how many times'"
],
code: String.raw`#include <stdio.h>

int main()
{
    int n, i, marks, total = 0;      // total MUST start at 0
    float percentage;

    printf("Enter number of subjects : ");
    scanf("%d", &n);

    for (i = 1; i <= n; i++)          // repeat n times: i = 1,2,...,n
    {
        printf("Enter marks of subject %d : ", i);
        scanf("%d", &marks);
        total = total + marks;        // add each mark into the running total
    }

    percentage = (float)total / (n * 100) * 100;   // each subject out of 100

    printf("Total      : %d / %d\n", total, n * 100);
    printf("Percentage : %.2f %%\n", percentage);
    if (percentage >= 40) printf("Result : PASS\n");
    else                  printf("Result : FAIL\n");
    return 0;
}`,
output: String.raw`Enter number of subjects : 3
Enter marks of subject 1 : 80
Enter marks of subject 2 : 75
Enter marks of subject 3 : 88
Total      : 243 / 300
Percentage : 81.00 %
Result : PASS`,
steps: [
"for (i = 1; i <= n; i++): i starts at 1, body runs while i <= n, i grows by 1 after every round - exactly n rounds.",
"total = total + marks accumulates. If you forget total = 0, it starts from garbage.",
"(float)total is a cast - converts int to float so the division keeps decimals.",
"Grade ladder from 4.2 can be pasted below the result to complete the full report."
]
},
{
id: "5.2", title: "Batch registration with while + do-while menu",
aim: "Register students one after another until the operator says stop; menu that runs at least once.",
learn: [
"while loop for 'keep going until user says no'",
"do-while for menus (body must run once)",
"The continue/exit choice pattern with a char answer"
],
code: String.raw`#include <stdio.h>

int main()
{
    char more = 'y';                       // loop-controlling answer
    char enrol[20], name[50];

    // ---- Batch registration with while ----
    while (more == 'y' || more == 'Y')     // repeat while user says yes
    {
        printf("Enrollment Number : ");
        scanf("%s", enrol);
        printf("Student Name : ");
        scanf(" %[^\n]", name);
        printf("Registered : %s - %s\n", enrol, name);

        printf("Register another student? (y/n) : ");
        scanf(" %c", &more);               // space before %c skips newline
    }

    // ---- Menu with do-while (runs at least once) ----
    int choice;
    do
    {
        printf("\n1. Register  2. Display  3. Marks  4. Result  5. Exit\n");
        printf("Choice : ");
        scanf("%d", &choice);
        // switch(choice) goes here exactly like Practical 4.3
    }
    while (choice != 5);                   // keep looping until Exit

    return 0;
}`,
output: String.raw`Enrollment Number : 26CSE001
Student Name : Akshar Patel
Registered : 26CSE001 - Akshar Patel
Register another student? (y/n) : y
Enrollment Number : 26CSE002
Student Name : Riya Shah
Registered : 26CSE002 - Riya Shah
Register another student? (y/n) : n

1. Register  2. Display  3. Marks  4. Result  5. Exit
Choice : 5`,
steps: [
"while checks BEFORE each round: if the first answer were 'n', zero students would be registered - correct for batch work.",
"scanf(\" %c\", &more) - the leading space eats the leftover newline from the previous input, a classic first-year bug.",
"do-while prints the menu once for sure, then repeats while choice != 5. This replaces the goto version from 4.3.",
"Exam favourite: 'why do-while for menus?' Because the menu must be shown at least once before we can know the user's choice."
]
},
{
id: "5.3", title: "Pattern printing with nested loops",
aim: "Print number and alphabet patterns: half triangles and full pyramids.",
learn: [
"Outer loop = rows, inner loop = columns",
"printf(\"%d\", j) without newline builds a row",
"Pyramid = spaces loop + ascending loop + descending loop",
"'A' + j - 1 prints letters (characters are numbers inside)"
],
code: String.raw`#include <stdio.h>

int main()
{
    int i, j, n = 5;

    // ---- Pattern 1: 1 / 12 / 123 / 1234 / 12345 ----
    for (i = 1; i <= n; i++)            // outer loop: one round per row
    {
        for (j = 1; j <= i; j++)        // inner: row i prints i numbers
            printf("%d", j);
        printf("\n");                   // end the row
    }

    // ---- Pattern 5: full number pyramid ----
    //        1
    //      1 2 1
    //    1 2 3 2 1  ...
    for (i = 1; i <= n; i++)
    {
        for (j = 1; j <= n - i; j++)    // leading spaces push numbers right
            printf(" ");
        for (j = 1; j <= i; j++)        // ascending part  1 2 3 ...
            printf("%d", j);
        for (j = i - 1; j >= 1; j--)    // descending part ... 2 1
            printf("%d", j);
        printf("\n");
    }

    // ---- Pattern 2 idea: lowercase alphabet ----
    // printf("%c", 'a' + j - 1);  prints a, b, c ...  (same loops!)

    return 0;
}`,
output: String.raw`1
12
123
1234
12345
    1
   121
  12321
 1234321
123454321`,
steps: [
"Every pattern is the same skeleton: outer loop counts rows 1..n; inner loop(s) decide what appears on that row.",
"Row i of the half triangle prints j = 1..i, which is why the row gets one number longer each time.",
"The pyramid needs the spaces loop first (n - i spaces), then ascending 1..i, then descending i-1..1.",
"Alphabet versions are identical loops with printf(\"%c\", 'a' + j - 1) or 'A' + j - 1 - characters are stored as ASCII numbers, so adding works."
]
}
],
viva: [
{q:"Why is for preferred when repetitions are known (subject marks)?", a:"The count n is known before the loop starts, and for packs init, condition and update in one readable line - ideal counter-controlled repetition."},
{q:"Why is while more suitable for batch registration?", a:"The number of students is not known in advance; the loop must continue while a condition (user says 'y') holds - condition-controlled repetition."},
{q:"Why must the main menu execute at least once, making do-while appropriate?", a:"The user must see the menu before choosing, so the body must run before any condition is checked - exactly the exit-controlled do-while behaviour."},
{q:"What if the menu used while instead of do-while?", a:"You would have to give choice a fake starting value (like 0) so the loop runs the first time; without it, an uninitialised choice might equal 5 and the menu would never appear."},
{q:"Differentiate for, while and do-while with SRMS examples.", a:"<b>for:</b> marks of n subjects - count known. <b>while:</b> register students until operator stops - count unknown, may be zero. <b>do-while:</b> main menu - must show at least once."},
{q:"How do loops improve menu-driven applications?", a:"They remove restarts: data entry, menus and batch work repeat as many times as needed in one run, and pattern/batch tasks that would need hundreds of lines shrink to a few."}
],
quiz: [
{q:"Which loop always runs its body at least once?", o:["for","while","do-while","if"], a:2, w:"do-while checks the condition after the body."},
{q:"for (i = 1; i <= n; i++) - the i++ part executes:", o:["Before the condition check","After each loop body","Once at the start","Never"], a:1, w:"Order: check condition, run body, then update."},
{q:"To print a pyramid row you need:", o:["One loop","Spaces loop + ascending loop + descending loop","goto","switch"], a:1, w:"Spaces first, then numbers up, then numbers down."},
{q:"total = total + marks inside a loop requires first:", o:["total = 0 before the loop","total = 100","delete total","nothing"], a:0, w:"Uninitialised total starts from garbage."},
{q:"printf(\"%c\", 'a' + 2) prints:", o:["a2","c","b","error"], a:1, w:"'a' is 97 in ASCII; 97 + 2 = 99 = 'c'."}
]
});
