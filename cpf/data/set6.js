registerSet({
id: 6, co: "CO3", hours: 4, color: "#2563eb",
title: "Arrays: Search, Sort, Insert, Delete, Matrix",
intro: "Store many records at once: 1-D arrays for the sports score system, searching and sorting, insert/update/delete in SRMS, and 2-D arrays for matrix multiplication and merging sorted arrays.",
revision: [
"Array = many values of the same type under one name: int score[50]; index starts at 0.",
"Traversal = visit every element with a for loop.",
"<b>Linear search:</b> check one by one - works on unsorted data. <b>Bubble sort:</b> swap neighbours that are out of order, repeat n-1 passes.",
"Insert at position p: shift elements right from the end, then place the new one. Delete: shift left to overwrite.",
"Matrix multiply: C[i][j] = sum over k of A[i][k] * B[k][j] - three nested loops.",
"Merging two sorted arrays: walk both with two fingers, always pick the smaller."
],
practicals: [
{
id: "6.1", title: "Sports score analysis (1-D arrays)",
aim: "Store participant scores in arrays; show table, total, average, highest, lowest.",
learn: [
"Declaring and filling arrays with a loop",
"Parallel arrays: id[], name[], score[] describe one record per index",
"Max/min tracking pattern"
],
code: String.raw`#include <stdio.h>

int main()
{
    int n, i;
    int score[50];                       // up to 50 participants
    char name[50][30];                   // 50 names, each up to 29 chars
    int total = 0, highest, lowest;
    float average;

    printf("Enter Number of Participants : ");
    scanf("%d", &n);

    for (i = 0; i < n; i++)              // index runs 0..n-1
    {
        printf("Enter Name and Score : ");
        scanf("%s %d", name[i], &score[i]);
        total = total + score[i];
    }

    highest = lowest = score[0];         // assume first is both
    for (i = 1; i < n; i++)
    {
        if (score[i] > highest) highest = score[i];
        if (score[i] < lowest)  lowest  = score[i];
    }
    average = (float)total / n;

    printf("\nID    Name      Score\n");
    for (i = 0; i < n; i++)
        printf("P10%d  %-8s  %d\n", i + 1, name[i], score[i]);

    printf("Total   : %d\n", total);
    printf("Average : %.2f\n", average);
    printf("Highest : %d\n", highest);
    printf("Lowest  : %d\n", lowest);
    return 0;
}`,
output: String.raw`Enter Number of Participants : 3
Enter Name and Score : Aarav 89
Enter Name and Score : Riya 76
Enter Name and Score : Karan 91

ID    Name      Score
P101  Aarav     89
P102  Riya      76
P103  Karan     91
Total   : 256
Average : 85.33
Highest : 91
Lowest  : 76`,
steps: [
"score[50] reserves 50 int slots; valid indexes are 0 to 49 - using score[50] is out of bounds, a classic viva trap.",
"name[i] is row i of a 2-D char array - one string per participant. This 'parallel arrays' style keeps the i-th name with the i-th score.",
"highest/lowest start at score[0], then every later element challenges them.",
"%-8s left-aligns the name in 8 columns - neat tables without tabs."
]
},
{
id: "6.2", title: "Search by ID + sort + top three",
aim: "Find a participant by ID (linear search), sort scores descending (bubble sort), show ranking and top 3.",
learn: [
"Linear search loop with a found flag",
"Bubble sort: nested loops, swap with a temp variable",
"After sorting, top 3 = first three elements"
],
code: String.raw`#include <stdio.h>

int main()
{
    int score[5] = {89, 76, 91, 82, 87};
    char name[5][10] = {"Aarav", "Riya", "Karan", "Neha", "Meera"};
    int n = 5, i, j, temp, key = 91, found = 0;
    char tname[10];

    // ---- Linear search for score 91 ----
    for (i = 0; i < n; i++)
        if (score[i] == key) { found = 1; break; }   // stop at first match
    if (found) printf("Found %d at position %d\n", key, i + 1);
    else       printf("Not found\n");

    // ---- Bubble sort, descending ----
    for (i = 0; i < n - 1; i++)              // n-1 passes
        for (j = 0; j < n - 1 - i; j++)      // compare neighbours
            if (score[j] < score[j + 1])     // wrong order? swap
            {
                temp = score[j]; score[j] = score[j + 1]; score[j + 1] = temp;
                // swap the matching names too so records stay together!
            }

    printf("\nRanking List\n");
    for (i = 0; i < n; i++)
        printf("%d. %d\n", i + 1, score[i]);

    printf("\nTop Three Performers\n");
    for (i = 0; i < 3; i++)
        printf("%d. %d\n", i + 1, score[i]);
    return 0;
}`,
output: String.raw`Found 91 at position 3

Ranking List
1. 91
2. 89
3. 87
4. 82
5. 76

Top Three Performers
1. 91
2. 89
3. 87`,
steps: [
"Linear search: compare the key with each element; break on first match; the found flag tells you afterwards whether it existed.",
"Bubble sort: each pass pushes the smallest remaining value to the end (for descending). After pass i, the last i elements are final, so the inner loop stops at n-1-i.",
"The swap needs a third variable temp - swapping without it loses one value.",
"In the full program you swap the parallel name array in the same if, so names stay attached to their scores (commented here to keep it short).",
"After sorting, printing the first three elements IS the top-three list."
]
},
{
id: "6.3", title: "Insert / update / delete student records in arrays",
aim: "Maintain class records: insert at a position, update by enrolment number, delete by position with shifting.",
learn: [
"Insert = shift right from the end, then write the new record",
"Delete = shift left to overwrite, then count--",
"Update = linear search by enrolment number, then overwrite"
],
code: String.raw`#include <stdio.h>
#include <string.h>                       // for strcmp

int main()
{
    char enrol[10][15] = {"25CS001", "25CS002", "25CS003"};
    float per[10]      = {86.4, 79.2, 91.6};
    int n = 3, i, pos;

    // ---- INSERT 25CS004 (88.6) at position 2 (index 1) ----
    pos = 1;
    for (i = n; i > pos; i--)             // shift RIGHT, starting from the end
    {
        strcpy(enrol[i], enrol[i - 1]);
        per[i] = per[i - 1];
    }
    strcpy(enrol[pos], "25CS004");        // now the slot is free
    per[pos] = 88.6;
    n++;                                  // one more record

    // ---- UPDATE the record of 25CS002 ----
    for (i = 0; i < n; i++)
        if (strcmp(enrol[i], "25CS002") == 0)   // strings compare with strcmp
            per[i] = 82.5;

    // ---- DELETE record at position 1 (index 0) ----
    pos = 0;
    for (i = pos; i < n - 1; i++)         // shift LEFT to overwrite it
    {
        strcpy(enrol[i], enrol[i + 1]);
        per[i] = per[i + 1];
    }
    n--;                                  // one fewer record

    for (i = 0; i < n; i++)
        printf("%s  %.2f\n", enrol[i], per[i]);
    return 0;
}`,
output: String.raw`25CS004  88.60
25CS002  82.50
25CS003  91.60`,
steps: [
"Insert: you must shift from the END backwards (i = n down to pos+1). Shifting forward would overwrite elements before copying them.",
"After insert n++; after delete n-- - n is the live count, not the array size.",
"strcmp(a, b) == 0 means the strings are equal. You cannot compare C strings with ==.",
"Delete doesn't erase memory; it just overwrites the record with the next one and shrinks n, so the leftover slot is never read."
]
},
{
id: "6.4", title: "Matrix multiplication + merge two sorted arrays",
aim: "3x3 matrix multiplication with 2-D arrays; merge two sorted 1-D arrays into a third sorted array.",
learn: [
"int a[3][3] - row major: a[row][col]",
"Triple loop for multiplication; the k-loop accumulates",
"Two-finger merge of sorted arrays"
],
code: String.raw`#include <stdio.h>

int main()
{
    // ---------- Part A: matrix multiplication ----------
    int a[3][3] = {{2,5,8},{3,6,9},{4,7,10}};
    int b[3][3] = {{2,3,4},{9,7,6},{1,5,2}};
    int c[3][3], i, j, k;

    for (i = 0; i < 3; i++)               // row of result
        for (j = 0; j < 3; j++)           // column of result
        {
            c[i][j] = 0;                  // start the cell at zero!
            for (k = 0; k < 3; k++)       // dot product row i x col j
                c[i][j] = c[i][j] + a[i][k] * b[k][j];
        }

    printf("Resultant Matrix\n");
    for (i = 0; i < 3; i++)
    {
        for (j = 0; j < 3; j++) printf("%4d", c[i][j]);
        printf("\n");
    }

    // ---------- Part B: merge two sorted arrays ----------
    int x[5] = {10, 20, 30, 40, 60};
    int y[5] = {15, 25, 35, 45, 55};
    int z[10], p = 0, q = 0, r = 0;

    while (p < 5 && q < 5)                // both arrays have elements left
        if (x[p] < y[q]) z[r++] = x[p++]; // take the smaller one
        else             z[r++] = y[q++];
    while (p < 5) z[r++] = x[p++];        // drain leftovers of x
    while (q < 5) z[r++] = y[q++];        // drain leftovers of y

    printf("Merged Sorted Array\n");
    for (i = 0; i < 10; i++) printf("%d ", z[i]);
    return 0;
}`,
output: String.raw`Resultant Matrix
  57  81  54
  69  96  66
  81 111  78
Merged Sorted Array
10 15 20 25 30 35 40 45 55 60`,
steps: [
"c[i][j] = sum of a[i][k] * b[k][j] for k = 0..2: row i of A dotted with column j of B. Check c[0][0] = 2*2 + 5*9 + 8*1 = 57.",
"Resetting c[i][j] = 0 before the k-loop is mandatory - otherwise you accumulate on garbage.",
"Merge: two fingers p and q walk the two sorted arrays; the smaller value is copied next. Because inputs are sorted, one pass produces a sorted result - no sorting needed.",
"The two drain-loops handle whichever array still has elements after the other is exhausted.",
"z[r++] = x[p++] copies then advances both counters - post-increment doing two jobs in one line."
]
}
],
viva: [
{q:"Differentiate linear and tabular data organisation.", a:"Linear (1-D array) stores a single list - one index. Tabular (2-D array) stores rows x columns like a marksheet - two indexes [row][col]."},
{q:"Why are arrays preferred for many records of the same type?", a:"One name with an index replaces hundreds of variables; loops can then process all elements uniformly, and memory is contiguous so access by index is instant."},
{q:"What is array traversal? Example.", a:"Visiting every element exactly once, usually with a for loop - e.g. printing all scores or summing them."},
{q:"Searching vs sorting.", a:"Searching finds whether/where a value exists (linear search). Sorting arranges elements in order (bubble sort). Sorting is done once to make later reporting/ranking easy."},
{q:"How are insertion and deletion done in an array? Why shifting?", a:"Array elements sit in contiguous memory with no gaps allowed. Insert shifts elements right to open a slot; delete shifts left to close the gap. Without shifting the order would break."},
{q:"Linear vs binary search. Why linear here?", a:"Binary search halves a SORTED array each step (very fast). Linear checks each element (slower) but works on unsorted data - the records here are not sorted by ID, so linear is correct."},
{q:"Advantages and limitations of fixed-size arrays.", a:"Fast indexed access, simple, contiguous memory. But size is fixed at compile time (waste or overflow), and insert/delete are slow due to shifting. Dynamic memory (Set 9) fixes the size problem."}
],
quiz: [
{q:"In int a[50], valid indexes are:", o:["1 to 50","0 to 49","0 to 50","1 to 49"], a:1, w:"C arrays are zero-based: 0..49."},
{q:"Bubble sort swapping needs:", o:["Two variables","A temp variable","goto","Pointers only"], a:1, w:"temp holds one value while you overwrite it."},
{q:"To insert at index pos you shift elements:", o:["Left, starting at pos","Right, starting from the last element","Nowhere","Randomly"], a:1, w:"Shift right from the end so nothing is overwritten before being copied."},
{q:"strcmp(a, b) == 0 means:", o:["a is longer","Strings are equal","Strings differ","Compile error"], a:1, w:"strcmp returns 0 when both strings match exactly."},
{q:"Matrix multiplication c[i][j] uses:", o:["One loop","Two loops","Three nested loops with k","No loops"], a:2, w:"i (row) x j (col) x k (dot product accumulation)."}
]
});
