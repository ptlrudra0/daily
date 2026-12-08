registerSet({
id: 4, co: "CO3", hours: 6, color: "#16a34a",
title: "Decision Making (if, else-if, switch)",
intro: "Teach SRMS to make decisions: pass/fail with if-else, grades with an else-if ladder, and a full menu-driven app with switch-case.",
revision: [
"<b>if</b> = one condition. <b>if-else</b> = two paths (PASS/FAIL). <b>else-if ladder</b> = many ranges (grades). <b>switch</b> = one variable, many exact values (menus).",
"Pass mark used in the practicals: percentage >= 40.",
"<b>Grades:</b> 90+ O, 80-89 A+, 70-79 A, 60-69 B+, 50-59 B, 40-49 C, below 40 F.",
"<b>switch</b> needs break after each case, otherwise execution falls through into the next case.",
"<b>goto</b> label; jumps - the practical uses it to return to the menu."
],
practicals: [
{
id: "4.1", title: "Pass or Fail with if-else",
aim: "Decide PASS/FAIL from the percentage and show it with the academic summary.",
learn: [
"Relational operators: >= < == !=",
"if and if-else structure",
"Why pass/fail needs exactly two branches"
],
code: String.raw`#include <stdio.h>

int main()
{
    float percentage;
    printf("Enter percentage : ");
    scanf("%f", &percentage);

    if (percentage >= 40)            // condition: is it 40 or more?
    {
        printf("Result : PASS\n");       // runs when condition is true
        printf("Congratulations!\n");
    }
    else
    {
        printf("Result : FAIL\n");       // runs when condition is false
        printf("Better luck next time.\n");
    }
    return 0;
}`,
output: String.raw`Enter percentage : 72.5
Result : PASS
Congratulations!`,
steps: [
"if (condition) { ... } else { ... } - exactly one of the two blocks runs, never both.",
"40 is the pass mark used across this syllabus.",
"Common exam trap: writing if (percentage = 40) with one = assigns instead of comparing - always use ==."
]
},
{
id: "4.2", title: "Grade + remark with the else-if ladder",
aim: "Assign O/A+/A/B+/B/C/F grade and a performance remark from the percentage.",
learn: [
"The official grading table (memorise it)",
"else-if ladder checks ranges top to bottom",
"First true condition wins; the rest are skipped"
],
code: String.raw`#include <stdio.h>

int main()
{
    float percentage;
    printf("Enter percentage : ");
    scanf("%f", &percentage);

    printf("Percentage : %.2f %%\n", percentage);

    if (percentage >= 90)      { printf("Grade : O\nRemark : Outstanding\n"); }
    else if (percentage >= 80) { printf("Grade : A+\nRemark : Excellent\n"); }
    else if (percentage >= 70) { printf("Grade : A\nRemark : Very Good\n"); }
    else if (percentage >= 60) { printf("Grade : B+\nRemark : Good\n"); }
    else if (percentage >= 50) { printf("Grade : B\nRemark : Satisfactory\n"); }
    else if (percentage >= 40) { printf("Grade : C\nRemark : Needs Improvement\n"); }
    else                       { printf("Grade : F\nRemark : Failed\n"); }
    return 0;
}`,
output: String.raw`Enter percentage : 85
Percentage : 85.00 %
Grade : A+
Remark : Excellent`,
steps: [
"The ladder works because conditions are checked from the top: 85 fails >= 90, then passes >= 80, so grade A+.",
"Writing the ranges in descending order means each else-if only needs ONE bound - the upper bound was already excluded by the checks above.",
"The final else catches everything below 40 = Failed.",
"Full report for the practical = total + average + percentage + result (4.1) + grade + remark (4.2) printed together."
]
},
{
id: "4.3", title: "Menu-driven SRMS with switch-case + goto",
aim: "One program, five menu options: register, display record, enter marks, show result, exit.",
learn: [
"switch(choice) { case 1: ... break; ... default: }",
"goto to jump back after an operation",
"How the pieces of 2.x-4.2 combine into one app"
],
code: String.raw`#include <stdio.h>

int main()
{
    int choice, sem = 0;
    char enrol[20] = "", name[50] = "", branch[20] = "";
    int maths = 0, physics = 0, cpf = 0, total;
    float percentage;

    printf("****** STUDENT RECORD MANAGEMENT SYSTEM ******\n");

menu:                                   // label - goto target
    printf("\n1. Register New Student\n");
    printf("2. Display Student Record\n");
    printf("3. Enter Student Marks\n");
    printf("4. Display Academic Result\n");
    printf("5. Exit\n");
    printf("Enter your choice : ");
    scanf("%d", &choice);

    switch (choice)
    {
        case 1:                                 // REGISTER
            printf("Enrollment Number : "); scanf("%s", enrol);
            printf("Student Name : ");      scanf(" %[^\n]", name);
            printf("Branch : ");            scanf("%s", branch);
            printf("Semester : ");          scanf("%d", &sem);
            printf("Student Registered Successfully.\n");
            goto menu;                          // back to menu
        case 2:                                 // DISPLAY RECORD
            printf("%s | %s | %s | Sem %d\n", enrol, name, branch, sem);
            goto menu;
        case 3:                                 // ENTER MARKS
            printf("Maths : "); scanf("%d", &maths);
            printf("Physics : "); scanf("%d", &physics);
            printf("CPF : "); scanf("%d", &cpf);
            printf("Marks Entered Successfully.\n");
            goto menu;
        case 4:                                 // RESULT
            total = maths + physics + cpf;
            percentage = total / 300.0 * 100;
            printf("Total : %d  Percentage : %.2f %%\n", total, percentage);
            if (percentage >= 40) printf("Result : PASS\n");
            else                  printf("Result : FAIL\n");
            if (percentage >= 90)      printf("Grade : O\n");
            else if (percentage >= 80) printf("Grade : A+\n");
            else if (percentage >= 70) printf("Grade : A\n");
            else if (percentage >= 60) printf("Grade : B+\n");
            else if (percentage >= 50) printf("Grade : B\n");
            else if (percentage >= 40) printf("Grade : C\n");
            else                       printf("Grade : F\n");
            goto menu;
        case 5:                                 // EXIT
            printf("Thank you!\n");
            break;                              // leave the switch, program ends
        default:
            printf("Invalid choice!\n");
            goto menu;
    }
    return 0;
}`,
output: String.raw`****** STUDENT RECORD MANAGEMENT SYSTEM ******

1. Register New Student
2. Display Student Record
3. Enter Student Marks
4. Display Academic Result
5. Exit
Enter your choice : 1
Enrollment Number : 26CSE001
Student Name : Akshar Patel
Branch : CSE
Semester : 1
Student Registered Successfully.
... (menu repeats) ...
Enter your choice : 4
Total : 243  Percentage : 81.00 %
Result : PASS
Grade : A+`,
steps: [
"Variables are declared once at the top so every menu option can use them.",
"menu: is a label; goto menu; jumps back after each operation - that is how the app keeps running (a do-while loop replaces this in Set 5).",
"switch compares choice against each case; break stops fall-through; default handles bad input.",
"Case 4 reuses the percentage formula from 3.1 and the grade ladder from 4.2 - the whole semester's code stacks up like this."
]
}
],
viva: [
{q:"Differentiate if, if-else, else-if ladder and switch-case.", a:"<b>if:</b> one condition, one optional block. <b>if-else:</b> two-way branch. <b>else-if ladder:</b> many mutually exclusive ranges checked in order. <b>switch:</b> one integer/char expression compared against fixed constant cases."},
{q:"Why is if-else suitable for PASS/FAIL?", a:"There are exactly two mutually exclusive outcomes based on one condition (percentage >= 40) - a perfect two-way branch."},
{q:"Why is else-if ladder better than multiple ifs for grading?", a:"With independent ifs, every condition is checked and several could match, printing wrong/multiple grades. The ladder stops at the first true condition, so exactly one grade is assigned and checking is faster."},
{q:"When is switch-case preferred over else-if ladder?", a:"When one variable is compared against many fixed constant values (menu choice 1-5). It is cleaner and can be faster. It cannot test ranges or floats - that needs else-if."},
{q:"How does a menu-driven app improve usability?", a:"The user runs many operations in one session without restarting the program; the interface is self-explanatory and errors are handled by the default case."},
{q:"How do decision constructs automate academic evaluation?", a:"Rules humans applied by hand (pass mark, grade boundaries, remarks) are encoded once as conditions, so every student is evaluated instantly and consistently."}
],
quiz: [
{q:"percentage = 85 gives grade:", o:["O","A+","A","B+"], a:1, w:"85 fails >= 90, passes >= 80 -> A+."},
{q:"Forgetting break in a switch case causes:", o:["Compile error","Fall-through into the next case","Infinite loop","Nothing"], a:1, w:"Execution continues into the following case's code."},
{q:"if (x = 5) is wrong because:", o:["= assigns 5 to x instead of comparing","Single = is faster","It needs two conditions","No reason"], a:0, w:"Use == to compare; = assigns (and the if is then always true for non-zero)."},
{q:"switch can test:", o:["Float ranges","One integer/char against fixed values","Strings","Multiple variables at once"], a:1, w:"switch works on integer/char constants only."},
{q:"default in switch runs when:", o:["Always","No case matches","After every case","Only with break"], a:1, w:"default catches anything no case matched."}
]
});
