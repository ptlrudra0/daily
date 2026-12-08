registerSet({
id: 11, co: "CO7", hours: 3, color: "#4f46e5",
title: "Error Handling & File Operations",
intro: "The final set: compile-time vs run-time memory, overflow, aliasing, memory leaks, division-by-zero handling, and permanent storage with text files (write, read, copy, ftell/fseek/rewind).",
revision: [
"Compile-time memory = declared variables (fixed). Run-time = malloc'd (flexible).",
"<b>Arithmetic overflow:</b> value exceeds the type's capacity and wraps around.",
"<b>Pointer aliasing:</b> two pointers, one memory location - a change through one is visible through the other.",
"<b>Memory leak:</b> malloc without free - memory lost until the program ends.",
"<b>Files:</b> FILE *fp = fopen(\"f.txt\", \"w\"); modes r, w, a. Always check fp == NULL.",
"fprintf/fscanf for formatted file I/O; feof detects end; ftell tells position; fseek moves; rewind resets to start."
],
practicals: [
{
id: "11.1", title: "Program Execution & Error Handling Analyzer",
aim: "Observe compile vs run-time memory, demonstrate overflow/aliasing/leak safely, and handle division-by-zero and file-open errors.",
learn: [
"Global/local/dynamic memory in one program",
"Overflow and aliasing demos",
"Validating input and checking fopen for NULL"
],
code: String.raw`#include <stdio.h>
#include <stdlib.h>

int globalVar = 100;                    // compile-time, lives in data segment

int main()
{
    // ---- Part A: three kinds of memory ----
    int localVar = 200;                             // compile-time (stack)
    int *dyn = (int *)malloc(sizeof(int));          // run-time (heap)
    *dyn = 300;
    printf("Global : %d\nLocal : %d\nDynamic : %d\n", globalVar, localVar, *dyn);

    // ---- Part B: low-level errors, safely ----
    char small = 127;              // max value of signed char
    small = small + 1;             // OVERFLOW: wraps to -128
    printf("Overflow result : %d\n", small);

    int x = 50;
    int *a1 = &x, *a2 = &x;        // ALIASING: two names, one location
    *a1 = 75;
    printf("Aliasing sees : %d\n", *a2);   // 75 through the other pointer

    free(dyn);                     // no leak: release what you allocated
    dyn = NULL;
    printf("Memory Released Successfully\n");

    // ---- Part C: error handling ----
    int dividend, divisor;
    printf("Enter Dividend : "); scanf("%d", &dividend);
    printf("Enter Divisor : ");  scanf("%d", &divisor);
    if (divisor == 0)
        printf("Error : Division by Zero is not Allowed.\n");
    else
        printf("Quotient : %d\n", dividend / divisor);

    FILE *fp = fopen("NoSuchFile.txt", "r");
    if (fp == NULL)
        printf("Unable to Open File.\n");     // graceful, not a crash
    else
        fclose(fp);

    printf("Program Executed Successfully\n");
    return 0;
}`,
output: String.raw`Global : 100
Local : 200
Dynamic : 300
Overflow result : -128
Aliasing sees : 75
Memory Released Successfully
Enter Dividend : 25
Enter Divisor : 0
Error : Division by Zero is not Allowed.
Unable to Open File.
Program Executed Successfully`,
steps: [
"Three values 100/200/300 come from three memory regions: global (data segment), local (stack), malloc'd (heap) - the compile-time vs run-time contrast.",
"signed char holds -128..127; adding 1 to 127 wraps around to -128 - arithmetic overflow in one visible line.",
"Aliasing: *a1 = 75 changes x, so *a2 reads 75. Powerful but dangerous - a change through one alias surprises readers of the other.",
"The leak demo is conceptual: allocate, then free. Forgetting free is the leak; the memory stays reserved until the program exits.",
"Error handling pattern to memorise: check the condition BEFORE the risky operation (divisor == 0), and check fopen's return for NULL."
]
},
{
id: "11.2", title: "File Organization & Operations Utility",
aim: "Create Document.txt, write lines, read them back, copy to BackupDocument.txt, and move around with ftell/fseek/rewind.",
learn: [
"fopen modes: \"r\" read, \"w\" write (erases), \"a\" append",
"fgets/fputs and feof",
"ftell, fseek(fp, offset, SEEK_SET), rewind"
],
code: String.raw`#include <stdio.h>

int main()
{
    FILE *fp, *bk;
    char line[100];

    // ---- A: create and write ----
    fp = fopen("Document.txt", "w");        // w = create/overwrite
    if (fp == NULL) { printf("Cannot create file!\n"); return 1; }
    fputs("Programming Fundamentals Laboratory\n", fp);
    fputs("Student Record Management System\n", fp);
    fputs("File Handling Practical\n", fp);
    fclose(fp);                             // always close after writing
    printf("Document.txt Created Successfully\n");

    // ---- B: read the whole file ----
    fp = fopen("Document.txt", "r");
    if (fp == NULL) { printf("Unable to Open File.\n"); return 1; }
    printf("Reading Document.txt\n");
    while (fgets(line, 100, fp) != NULL)    // NULL = end of file
        printf("%s", line);
    if (feof(fp)) printf("End of File Reached Successfully\n");

    // ---- C: copy to backup ----
    bk = fopen("BackupDocument.txt", "w");
    if (bk == NULL) { printf("Backup failed!\n"); fclose(fp); return 1; }
    rewind(fp);                             // back to the start
    while (fgets(line, 100, fp) != NULL)
        fputs(line, bk);
    fclose(bk);
    printf("Contents Copied Successfully\n");

    // ---- D: random access ----
    printf("Current File Position : %ld\n", ftell(fp));  // where are we?
    fseek(fp, 36L, SEEK_SET);               // jump to byte 36 = start of line 2
    fgets(line, 100, fp);
    printf("After Repositioning : %s", line);
    rewind(fp);                             // reset to beginning
    fgets(line, 100, fp);
    printf("After rewind : %s", line);
    fclose(fp);
    return 0;
}`,
output: String.raw`Document.txt Created Successfully
Reading Document.txt
Programming Fundamentals Laboratory
Student Record Management System
File Handling Practical
End of File Reached Successfully
Contents Copied Successfully
Current File Position : 93
After Repositioning : Student Record Management System
After rewind : Programming Fundamentals Laboratory`,
steps: [
"Pattern: fopen -> check NULL -> work -> fclose. Every file program in the exam is this skeleton.",
"fgets returns NULL at end of file, which ends the while loop; feof(fp) then confirms WHY it ended.",
"Copying is just read-from-one, write-to-other - but rewind first so you copy from the beginning.",
"ftell reports the byte offset of the file pointer - after reading all 3 lines it is 93, the file size in bytes. fseek(fp, 36L, SEEK_SET) jumps to byte 36: line 1 is 35 letters + newline = 36 bytes, so byte 36 is exactly the start of line 2. rewind(fp) is fseek(fp, 0, SEEK_SET).",
"SEEK_SET = from start, SEEK_CUR = from current, SEEK_END = from end - know the three constants."
]
},
{
id: "11.3", title: "Persistent SRMS with sequential files",
aim: "Save student records permanently to StudentRecords.txt, read them back, make a backup, handle every file error gracefully.",
learn: [
"fprintf/fscanf for structured records",
"Why files = persistence (RAM data dies with the program)",
"Error handling at create / read / backup steps"
],
code: String.raw`#include <stdio.h>

int main()
{
    FILE *fp, *bk;
    char enrol[15], name[50], branch[10], grade[3];
    int sem, n, i;
    float per;

    // ---- A: create and write records ----
    fp = fopen("StudentRecords.txt", "w");
    if (fp == NULL) { printf("Error: cannot create file.\n"); return 1; }
    printf("Enter Number of Students : ");
    scanf("%d", &n);
    for (i = 0; i < n; i++)
    {
        printf("Enrol Name Branch Sem Percentage Grade : ");
        scanf("%s %s %s %d %f %s", enrol, name, branch, &sem, &per, grade);
        fprintf(fp, "%s %s %s %d %.2f %s\n",
                enrol, name, branch, sem, per, grade);   // like printf, to a file
    }
    fclose(fp);
    printf("Student Records Stored Successfully\n");

    // ---- B: read and display all records ----
    fp = fopen("StudentRecords.txt", "r");
    if (fp == NULL) { printf("Error: cannot open file.\n"); return 1; }
    while (fscanf(fp, "%s %s %s %d %f %s",
                  enrol, name, branch, &sem, &per, grade) == 6)
        printf("%s | %s | %s | Sem %d | %.2f | %s\n",
               enrol, name, branch, sem, per, grade);
    printf("End of File Reached Successfully\n");

    // ---- C: backup copy ----
    bk = fopen("BackupStudentRecords.txt", "w");
    if (bk == NULL) { printf("Error: backup failed.\n"); fclose(fp); return 1; }
    rewind(fp);
    int ch;
    while ((ch = fgetc(fp)) != EOF) fputc(ch, bk);   // character-by-character copy
    fclose(bk);
    fclose(fp);
    printf("Backup Completed Successfully\n");
    return 0;
}`,
output: String.raw`Enter Number of Students : 2
Enrol Name Branch Sem Percentage Grade : 24CE001 Amit CE 1 86.40 A+
Enrol Name Branch Sem Percentage Grade : 24CE002 Riya IT 1 82.60 A
Student Records Stored Successfully
24CE001 | Amit | CE | Sem 1 | 86.40 | A+
24CE002 | Riya | IT | Sem 1 | 82.60 | A
End of File Reached Successfully
Backup Completed Successfully`,
steps: [
"fprintf works exactly like printf but takes a FILE* first - records are written as formatted text lines.",
"fscanf returns the number of fields successfully read; == 6 means a complete record, and it fails at end of file, ending the loop naturally.",
"The backup loop copies one character at a time with fgetc/fputc until EOF - simple and always correct.",
"Every fopen is followed by a NULL check and a graceful exit (return 1) - that is the 'error handling' rubric.",
"Key concept for viva: arrays lose everything when the program ends; files keep records permanently (persistent storage)."
]
}
],
viva: [
{q:"Compile-time vs run-time memory management.", a:"Compile-time: size fixed by declarations (arrays, locals, globals) - fast but inflexible. Run-time: malloc/free decide size during execution - flexible but you must manage and release it."},
{q:"Causes and effects of memory leaks.", a:"Caused by malloc'd memory that is never freed (or by losing the only pointer to it). Effect: memory usage grows while the program runs; long programs can slow down or crash."},
{q:"What is pointer aliasing? Advantages and drawbacks.", a:"Two pointers referring to the same location. Advantage: efficient sharing, functions can update caller data. Drawback: a change through one alias silently affects the other - bugs that are hard to trace."},
{q:"Arithmetic overflow vs logical errors.", a:"Overflow: a computed value exceeds the type's capacity and wraps (127 + 1 -> -128 in signed char) - a representation limit. Logical error: the formula/algorithm itself is wrong - any type would give a wrong answer."},
{q:"Importance of error handling.", a:"Programs meet bad input, missing files and full disks in the real world. Handling errors (checks + messages + graceful exit) keeps software reliable instead of crashing or corrupting data."},
{q:"Text vs binary files.", a:"Text: human-readable characters, portable, edited anywhere (.txt). Binary: raw memory bytes - compact and fast, but not readable and less portable. Records as text are easier to verify."},
{q:"Sequential file organization - advantages and limits.", a:"Records stored one after another, read in order. Simple and efficient for reading everything; slow for finding one record (must scan from the start) and awkward for updates."},
{q:"Purpose of feof, ferror, ftell, fseek, rewind.", a:"feof: true when end of file was reached. ferror: true if a file operation failed. ftell: current byte position. fseek: jump to a position (SEEK_SET/CUR/END). rewind: back to the beginning."},
{q:"Why verify a file opened successfully before using it?", a:"fopen returns NULL on failure (missing file, no permission). Using a NULL pointer crashes the program; checking lets you show a message and exit gracefully."},
{q:"How does persistent storage improve SRMS?", a:"Records survive after the program closes - the university keeps data between sessions, can back it up, and the system becomes genuinely usable instead of a demo."},
{q:"Temporary vs persistent storage.", a:"Temporary: variables/arrays in RAM - gone when the program ends. Persistent: files on disk - survive restarts, shareable and back-up-able."},
{q:"Role of error handling in file-based applications.", a:"Every step can fail: create, open, write, read, backup. Checking each one (fopen NULL, ferror, feof) means the program degrades gracefully and never silently loses records."}
],
quiz: [
{q:"fopen(\"data.txt\", \"w\") when the file already exists:", o:["Appends to it","Erases and rewrites it","Fails","Reads it"], a:1, w:"\"w\" creates or truncates. Use \"a\" to append."},
{q:"fgets returns NULL when:", o:["The file is empty only","End of file is reached","fopen failed","Always"], a:1, w:"NULL from fgets = nothing more to read."},
{q:"ftell(fp) tells you:", o:["File size","Current byte position of the file pointer","Number of lines","Errors"], a:1, w:"It reports where the pointer currently is."},
{q:"signed char 127 + 1 becomes -128. This is:", o:["Logical error","Arithmetic overflow","Syntax error","Aliasing"], a:1, w:"The value exceeded the type's capacity and wrapped."},
{q:"A memory leak happens when:", o:["free is called twice","malloc'd memory is never freed","A file is left open","divisor is 0"], a:1, w:"Allocated but never released = leaked."}
]
});
