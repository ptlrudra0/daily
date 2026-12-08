registerSet({
id: 9, co: "CO5", hours: 6, color: "#dc2626",
title: "Pointers & Memory Management",
intro: "The pointer set: addresses and indirect access, dynamic memory with malloc/free for SRMS, stack vs heap, multi-level pointers, and memory safety.",
revision: [
"Pointer = variable that stores an ADDRESS. int *p = &x;",
"&x = address of x. *p = value at the address p holds (dereference).",
"Array name is the address of element 0: a[i] == *(a + i).",
"<b>malloc(n * sizeof(int))</b> grabs heap memory; <b>free(p)</b> returns it; then set p = NULL.",
"Stack = automatic local variables; Heap = manual malloc/free.",
"Double pointer **pp stores the address of a pointer; **pp reaches the value."
],
practicals: [
{
id: "9.1", title: "Memory Address Explorer",
aim: "Show values and addresses of variables, modify via a pointer, walk an array by address arithmetic.",
learn: [
"Declaring pointers: int *p;",
"& (address-of) and * (dereference) operators",
"a[i] is exactly *(a + i)"
],
code: String.raw`#include <stdio.h>

int main()
{
    int num = 25;
    char ch = 'A';
    float f = 85.60;

    printf("Integer Value    : %d\n", num);
    printf("Memory Address   : %p\n", &num);   // %p prints an address

    int *p = &num;          // p stores the address of num
    printf("Stored Value     : %d\n", *p);     // *p reads num through p

    *p = 30;                // write THROUGH the pointer
    printf("Modified Value   : %d\n", num);    // num itself changed!

    int a[5] = {10, 20, 30, 40, 50}, i;

    printf("Array using Index\n");
    for (i = 0; i < 5; i++) printf("%d ", a[i]);

    printf("\nArray using Address-based Access\n");
    for (i = 0; i < 5; i++) printf("%d ", *(a + i));  // same memory!
    return 0;
}`,
output: String.raw`Integer Value    : 25
Memory Address   : 0x61FF08
Stored Value     : 25
Modified Value   : 30
Array using Index
10 20 30 40 50
Array using Address-based Access
10 20 30 40 50`,
steps: [
"int *p = &num; - p does not hold 25, it holds WHERE 25 lives.",
"*p = 30 writes to the pointed location, so num changes without naming it - indirect referencing.",
"*(a + i): adding i to an address moves forward i ELEMENTS (the compiler multiplies by the type size). Indexing is just sugar over this.",
"Observation to write: both loops access the same memory locations - indexing and address arithmetic are equivalent.",
"Addresses like 0x61FF08 in the output are EXAMPLES - your PC prints a different address every run. That is normal; write whatever your run shows."
]
},
{
id: "9.2", title: "Dynamic SRMS with malloc, offset access, free",
aim: "Allocate student storage at runtime, traverse by address arithmetic, pass the base address to functions, then release memory safely.",
learn: [
"malloc / free and NULL check",
"Offset-based traversal: *(per + i)",
"Passing the array address into functions"
],
code: String.raw`#include <stdio.h>
#include <stdlib.h>         // malloc, free

void showAll(float *per, int n)          // receives the base ADDRESS
{
    int i;
    for (i = 0; i < n; i++)
        printf("Record %d : %.2f  (at %p)\n", i + 1, *(per + i), per + i);
}

float classAverage(float *per, int n)
{
    float sum = 0; int i;
    for (i = 0; i < n; i++) sum += *(per + i);
    return sum / n;
}

int main()
{
    int n, i;
    float *per;                          // will point to heap memory

    printf("Enter Number of Students : ");
    scanf("%d", &n);

    per = (float *)malloc(n * sizeof(float));   // ask the heap for n floats
    if (per == NULL) { printf("Allocation failed!\n"); return 1; }
    printf("Dynamic Memory Allocated Successfully\n");

    for (i = 0; i < n; i++)
    {
        printf("Percentage of student %d : ", i + 1);
        scanf("%f", per + i);            // address of slot i
    }

    showAll(per, n);                     // pass address, not copies
    printf("Class Average : %.2f %%\n", classAverage(per, n));

    free(per);                           // hand the memory back
    per = NULL;                          // reset - no dangling pointer
    printf("Dynamic Memory Released Successfully\n");
    printf("Address Variable Reset Successfully\n");
    return 0;
}`,
output: String.raw`Enter Number of Students : 3
Dynamic Memory Allocated Successfully
Percentage of student 1 : 86.40
Percentage of student 2 : 82.60
Percentage of student 3 : 91.20
Record 1 : 86.40  (at 0x0034F5A0)
Record 2 : 82.60  (at 0x0034F5A4)
Record 3 : 91.20  (at 0x0034F5A8)
Class Average : 86.73 %
Dynamic Memory Released Successfully
Address Variable Reset Successfully`,
steps: [
"malloc(n * sizeof(float)) reserves n float-sized bytes on the heap and returns the base address. Always check for NULL.",
"Consecutive addresses differ by 4 bytes (sizeof(float)) - visible in the output and a favourite viva point.",
"Functions receive just the base address + count: no copying of the whole array - efficient.",
"free(per) releases the block; per = NULL prevents using a dangling pointer afterwards. The practical explicitly asks for both.",
"Note the syllabus language: 'address variables' = pointers, 'offset-based access' = pointer arithmetic, 'address-based function access' = passing pointers."
]
},
{
id: "9.3", title: "Memory Organization Analyzer: stack/heap, ***, safety",
aim: "Compare stack vs heap addresses, demonstrate up to three levels of referencing, and label safe vs unsafe references.",
learn: [
"Local (stack) vs malloc'd (heap) addresses",
"int ***ppp chains",
"NULL, dangling and uninitialized pointers"
],
code: String.raw`#include <stdio.h>
#include <stdlib.h>

int main()
{
    // ---- Part A: stack vs heap ----
    int local = 100;                              // lives on the STACK
    int *heap = (int *)malloc(sizeof(int));       // lives on the HEAP
    *heap = 250;
    printf("Stack value %d at %p\n", local, &local);
    printf("Heap  value %d at %p\n", *heap, heap);

    // ---- Part B: multi-level referencing ----
    int x = 50;
    int *p1 = &x;        // level 1: points to x
    int **p2 = &p1;      // level 2: points to the pointer
    int ***p3 = &p2;     // level 3: points to the pointer-to-pointer
    printf("Value through 1 level : %d\n", *p1);
    printf("Value through 2 levels: %d\n", **p2);
    printf("Value through 3 levels: %d\n", ***p3);

    // ---- Part C: memory safety ----
    int *safe = NULL;                       // NULL reference
    if (safe == NULL) printf("Null Reference : Safe (points to nothing)\n");

    free(heap);                             // release heap memory
    heap = NULL;                            // now safe to test
    if (heap == NULL) printf("Invalid Reference : released, reset to NULL\n");

    // int *bad;   *bad = 5;  <- UNINITIALISED: never do this!
    printf("Uninitialized Address Variable : Unsafe to Access\n");
    return 0;
}`,
output: String.raw`Stack value 100 at 0x61FF08
Heap  value 250 at 0x0034F5A0
Value through 1 level : 50
Value through 2 levels: 50
Value through 3 levels: 50
Null Reference : Safe (points to nothing)
Invalid Reference : released, reset to NULL
Uninitialized Address Variable : Unsafe to Access`,
steps: [
"Stack addresses (0x61FF...) and heap addresses (0x0034...) look different - that is how you 'identify' the regions in the observation.",
"***p3 walks three pointers to reach x: p3 -> p2 -> p1 -> x. Each extra * is one more hop.",
"NULL pointer = deliberately points nowhere; checking it before use is the safety habit.",
"After free, the old address is invalid (dangling). Resetting to NULL converts a dangerous dangling pointer into a checkable one - that is why the practical insists on it.",
"An uninitialized pointer holds a random address; dereferencing it can crash or corrupt anything - demonstrated 'for observation only'."
]
}
],
viva: [
{q:"Value vs memory address of a variable.", a:"The value is the data stored (25); the address is WHERE it is stored (0x61FF08). & gives the address; * on a pointer reads the value at that address."},
{q:"Indirect referencing and its significance.", a:"Accessing data through a pointer instead of the variable name. It lets functions modify caller data, enables dynamic memory, and allows data structures like linked lists."},
{q:"Sequential access vs address-based access.", a:"Sequential: a[0], a[1]... by index. Address-based: *(a+i) by pointer arithmetic. Both reach identical memory; the pointer form exposes how indexing really works."},
{q:"Explain offset-based memory access arithmetic.", a:"pointer + i advances i elements (i x sizeof(type) bytes). So per + 2 points to the third float, 8 bytes ahead - the offset is scaled by type size automatically."},
{q:"How does passing addresses to functions improve efficiency?", a:"Only an 8-byte address is copied instead of the whole array/record, and the function can update the caller's data directly - faster and memory-saving."},
{q:"Stack vs heap memory.", a:"Stack: automatic, for local variables, allocated/freed as functions are called and return, limited size. Heap: manual, via malloc/free, large, persists until freed - leak if you forget free."},
{q:"Multi-level referencing.", a:"A pointer can store the address of another pointer: int **pp. ***ppp means three hops to the value. Used for arrays of pointers and changing a caller's pointer itself."},
{q:"Null, invalid and uninitialized references - why avoid them?", a:"NULL: safe placeholder you can check. Invalid (dangling): points to freed memory - using it corrupts data. Uninitialized: random address - dereference can crash anything. Check for NULL, reset after free, always initialise."},
{q:"Importance of dynamic allocation and deallocation.", a:"Program sizes memory at runtime for exactly the records needed (no waste, no fixed limit). Deallocation (free) returns memory so long-running programs don't exhaust it."},
{q:"Why reset the address variable after freeing?", a:"A freed pointer still holds the old address (dangling). Setting it to NULL makes later misuse detectable with a simple NULL check instead of silent corruption."},
{q:"Static vs dynamic memory allocation.", a:"Static: size fixed at compile time (int a[50]) - may waste or overflow. Dynamic: size decided at runtime (malloc) - flexible, but you must free it yourself."},
{q:"Memory safety and good practices.", a:"Always initialise pointers, check malloc for NULL, never dereference freed or uninitialized pointers, free what you allocate, reset to NULL after free."}
],
quiz: [
{q:"int *p = &x; then *p means:", o:["Address of x","Value stored in x","Address of p","A new variable"], a:1, w:"* dereferences: it reads the value at the stored address."},
{q:"a[i] is equivalent to:", o:["*(a + i)","&a[i] only","a + i","*a[i]"], a:0, w:"Array indexing is pointer arithmetic underneath."},
{q:"malloc returns NULL when:", o:["Always","Memory could not be allocated","free was called","n = 0 only"], a:1, w:"NULL = allocation failed; always check it."},
{q:"After free(p), the correct next step is:", o:["Use p once more","p = NULL","malloc again immediately","Nothing"], a:1, w:"Resetting kills the dangling pointer."},
{q:"Local variables live on the:", o:["Heap","Stack","Register file","Disk"], a:1, w:"Locals are automatic = stack; malloc'd memory = heap."}
]
});
