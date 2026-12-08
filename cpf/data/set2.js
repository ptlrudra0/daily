registerSet({
id: 2, co: "CO1", hours: 4, color: "#0891b2",
title: "Problem Analysis + First SRMS Prototype",
intro: "Analyse a real problem (Student Record Management System) before coding: inputs, outputs, IPO chart, decomposition, algorithm, flowchart, test cases - then build the first working registration program.",
revision: [
"<b>IPO chart:</b> Input (student details) -> Process (store + format) -> Output (formatted report).",
"<b>Decomposition</b> = breaking SRMS into modules: registration, search, update, delete, attendance, result, report, storage.",
"<b>Algorithm</b> = numbered steps in plain English. <b>Flowchart</b> = same logic as boxes/arrows. <b>Pseudocode</b> = half-English half-code.",
"<b>Test cases:</b> valid, invalid and boundary (e.g. semester 0 and 9 both invalid for semesters 1-8).",
"<b>Dry run</b> = tracing your algorithm by hand with sample inputs to catch logic errors before coding."
],
practicals: [
{
id: "2.1", title: "Student registration with formatted output",
aim: "Accept enrolment number, name, branch, semester, mobile; display them neatly.",
learn: [
"printf for output, scanf for input",
"Format specifiers: %s string, %d integer, %ld long",
"How to print a title banner and a formatted report",
"What an IPO chart and module decomposition look like for SRMS"
],
code: String.raw`#include <stdio.h>          // for printf and scanf

int main()
{
    char enrol[20], name[50], branch[20];   // character arrays = strings
    int sem;                                // semester is a whole number
    long mobile;                            // 10 digits need long

    printf("*****************************************\n");
    printf("  STUDENT RECORD MANAGEMENT SYSTEM\n");    // app title banner
    printf("*****************************************\n");

    printf("Enter Enrollment Number : ");
    scanf("%s", enrol);            // %s reads a word; no & for arrays
    printf("Enter Student Name : ");
    scanf(" %[^\n]", name);        // reads a full line incl. spaces
    printf("Enter Branch : ");
    scanf("%s", branch);
    printf("Enter Semester : ");
    scanf("%d", &sem);             // & = address of the variable
    printf("Enter Mobile Number : ");
    scanf("%ld", &mobile);

    printf("\n------------------------------------------\n");
    printf("         Student Information\n");
    printf("------------------------------------------\n");
    printf("Enrollment Number : %s\n", enrol);
    printf("Student Name      : %s\n", name);
    printf("Branch            : %s\n", branch);
    printf("Semester          : %d\n", sem);
    printf("Mobile Number     : %ld\n", mobile);
    printf("------------------------------------------\n");
    return 0;
}`,
output: String.raw`*****************************************
  STUDENT RECORD MANAGEMENT SYSTEM
*****************************************
Enter Enrollment Number : 26CSE001
Enter Student Name : Akshar Patel
Enter Branch : CSE
Enter Semester : 1
Enter Mobile Number : 9999999999

------------------------------------------
         Student Information
------------------------------------------
Enrollment Number : 26CSE001
Student Name      : Akshar Patel
Branch            : CSE
Semester          : 1
Mobile Number     : 9999999999
------------------------------------------`,
steps: [
"Declare variables first: strings are char arrays, semester an int, mobile a long (10 digits overflow int on some systems).",
"scanf needs the ADDRESS of the variable, so &sem - except char arrays, whose name is already an address.",
"scanf(\"%s\") stops at the first space, so a full name needs scanf(\" %[^\\n]\", name) (reads until newline) or gets().",
"The second half simply prints the same values back with aligned labels - that is the 'formatted report'.",
"Before coding, the practical wants: stakeholders (students, exam cell, admin), IPO chart, module diagram, algorithm, flowchart, and test cases (TC01 valid enrolment, TC02 blank name, TC03 semester 0 invalid, TC04 semester 9 invalid)."
]
},
{
id: "2.2", title: "Add project info header (version, year, institute)",
aim: "Enhance 2.1: show software version, academic year and institute name before taking input.",
learn: [
"Printing fixed program metadata before user input",
"Same scanf/printf pattern as 2.1, just more of it",
"Why version info matters in real software"
],
code: String.raw`#include <stdio.h>

int main()
{
    char enrol[20], name[50], branch[20];
    int sem;
    long mobile;

    // Project information shown before any input
    printf("*****************************************\n");
    printf("  STUDENT RECORD MANAGEMENT SYSTEM\n");
    printf("*****************************************\n");
    printf("Software Version : 1.0\n");       // static info
    printf("Academic Year    : 2026-27\n");
    printf("Institute        : CHARUSAT University\n");
    printf("-----------------------------------------\n");

    // Same input section as Practical 2.1
    printf("Enter Enrollment Number : "); scanf("%s", enrol);
    printf("Enter Student Name : ");      scanf(" %[^\n]", name);
    printf("Enter Branch : ");            scanf("%s", branch);
    printf("Enter Semester : ");          scanf("%d", &sem);
    printf("Enter Mobile Number : ");     scanf("%ld", &mobile);

    // Same formatted report as Practical 2.1
    printf("\n---------- Student Report ----------\n");
    printf("%s | %s | %s | Sem %d | %ld\n", enrol, name, branch, sem, mobile);
    return 0;
}`,
output: String.raw`*****************************************
  STUDENT RECORD MANAGEMENT SYSTEM
*****************************************
Software Version : 1.0
Academic Year    : 2026-27
Institute        : CHARUSAT University
-----------------------------------------
Enter Enrollment Number : 26CSE001
Enter Student Name : Akshar Patel
Enter Branch : CSE
Enter Semester : 1
Enter Mobile Number : 9999999999

---------- Student Report ----------
26CSE001 | Akshar Patel | CSE | Sem 1 | 9999999999`,
steps: [
"Only change vs 2.1: three extra printf lines for version, year and institute, printed before input begins.",
"This is the incremental-development idea used all semester: each practical adds a small feature to the previous program.",
"In the exam, write 2.1 first, then say 'to enhance, add the header block' - you will not be penalised for shared code."
]
}
],
viva: [
{q:"Identify Input, Process and Output of the SRMS.", a:"<b>Input:</b> enrolment no, name, branch, semester, mobile, marks. <b>Process:</b> validate, store, calculate totals/results, search/update. <b>Output:</b> formatted student reports, results, grades."},
{q:"How does problem decomposition simplify development?", a:"A big system is split into small independent modules (registration, search, result, report...). Each module is easier to design, code, test and fix; different people can build different modules; changes in one module don't break the rest."},
{q:"Compare algorithm, flowchart and pseudocode. Which is best in planning?", a:"<b>Algorithm:</b> step list in plain English. <b>Flowchart:</b> diagram with standard symbols (oval=start/end, parallelogram=I/O, rectangle=process, diamond=decision). <b>Pseudocode:</b> informal code-like English. Flowcharts are most suitable during planning because logic and branches are visible at a glance and easy to discuss."},
{q:"Why test with valid, invalid AND boundary test cases?", a:"Valid cases confirm the program works normally; invalid cases confirm it rejects bad data gracefully; boundary cases (semester 0, 9) catch off-by-one logic errors, which are the most common bugs."},
{q:"How does manual tracing (dry run) help find logical errors?", a:"You execute the algorithm on paper line by line with sample values, watching each variable change. If the final values differ from the expected output, the logic is wrong - found without even compiling."}
],
quiz: [
{q:"scanf(\"%d\", &sem) needs & because:", o:["It looks nice","scanf must know the address where the value is stored","& makes it faster","It is optional"], a:1, w:"scanf writes into your variable, so it needs its address."},
{q:"In an IPO chart, 'formatted student report' is:", o:["Input","Process","Output","None"], a:2, w:"The report is what the system produces = Output."},
{q:"Semester = 9 (for a course with semesters 1-8) is which kind of test case?", o:["Valid","Invalid boundary","Syntax","Compile"], a:1, w:"It sits just outside the allowed range - a boundary invalid case."},
{q:"A diamond symbol in a flowchart means:", o:["Start","Input","Decision","Process"], a:2, w:"Diamond = decision/condition (yes-no branch)."},
{q:"Which reads a full name with a space?", o:["scanf(\"%s\", name)","scanf(\" %[^\\n]\", name)","scanf(\"%c\", name)","printf(\"%s\", name)"], a:1, w:"%[^\\n] reads everything up to the newline, including spaces."}
]
});
