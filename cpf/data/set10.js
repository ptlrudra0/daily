registerSet({
id: 10, co: "CO6", hours: 6, color: "#b45309",
title: "Structures, Nested Structures & Unions",
intro: "Model real-world entities: struct groups related data, nested structs group it hierarchically, arrays of structs hold a whole class, pointers to structs share by address, and unions share one memory block.",
revision: [
"struct = composite type grouping related fields: struct Student { ... };",
"Access members with . (s.name) or -> through a pointer (p->name).",
"Nested struct = a struct inside a struct (Student contains Academic, Contact).",
"Array of structs = the whole class: struct Student class[60];",
"<b>union</b> = all members share ONE memory block; size = largest member; only one member is valid at a time.",
"<b>Padding:</b> compiler inserts gaps for alignment, so member ORDER changes sizeof(struct)."
],
practicals: [
{
id: "10.1", title: "SRMS with structures, nesting, arrays, pointers",
aim: "Model a student as a struct with nested academic/contact structs, store many students, update through a pointer.",
learn: [
"Defining a struct and using the dot operator",
"Nested structures for grouped information",
"Passing a struct's address to a function (->)"
],
code: String.raw`#include <stdio.h>
#include <string.h>

struct Academic {                       // nested composite type
    int semester;
    float percentage;
    char grade[3];
};

struct Contact {
    char mobile[11];
    char email[40];
};

struct Student {                        // the main entity
    char enrol[15];
    char name[50];
    char branch[10];
    struct Academic acad;               // struct inside a struct
    struct Contact contact;
};

void showStudent(struct Student *s)     // receives the ADDRESS
{
    printf("%s  %s  %s\n", s->enrol, s->name, s->branch);
    printf("Sem %d | %.2f %% | %s\n", s->acad.semester,
           s->acad.percentage, s->acad.grade);
    printf("Mobile %s | %s\n", s->contact.mobile, s->contact.email);
}

void updateMobile(struct Student *s, char newMobile[])
{
    strcpy(s->contact.mobile, newMobile);   // -> = (*s).member
}

int main()
{
    struct Student class[60];           // array of structures
    int n, i;

    printf("Enter Number of Students : ");
    scanf("%d", &n);

    for (i = 0; i < n; i++)
    {
        printf("Enrollment, Name, Branch : ");
        scanf("%s %s %s", class[i].enrol, class[i].name, class[i].branch);
        printf("Semester, Percentage, Grade : ");
        scanf("%d %f %s", &class[i].acad.semester,
              &class[i].acad.percentage, class[i].acad.grade);
        printf("Mobile, Email : ");
        scanf("%s %s", class[i].contact.mobile, class[i].contact.email);
    }

    for (i = 0; i < n; i++) showStudent(&class[i]);   // pass by address

    updateMobile(&class[0], "9999999999");            // change through pointer
    printf("Updated mobile of %s : %s\n", class[0].name, class[0].contact.mobile);
    return 0;
}`,
output: String.raw`Enter Number of Students : 1
Enrollment, Name, Branch : 24CE001 Amit CE
Semester, Percentage, Grade : 1 86.40 A+
Mobile, Email : 9876543210 amit@gmail.com
24CE001  Amit  CE
Sem 1 | 86.40 % | A+
Mobile 9876543210 | amit@gmail.com
Updated mobile of Amit : 9999999999`,
steps: [
"struct defines a template; struct Student class[60] creates 60 records, each with all fields inside.",
"Nested access chains the dot: class[i].acad.percentage - read it as 'student i's academic block's percentage'.",
"showStudent(&class[i]) passes the address; inside, s->member reads the original record - no copying of the whole struct.",
"updateMobile proves address-based sharing: the function edits the caller's struct directly (call by reference).",
"Why structures at all? One entity per variable instead of five parallel arrays - the maintainability point from the scenario."
]
},
{
id: "10.2", title: "Structure vs Union + padding & alignment",
aim: "Measure struct sizes with sizeof, see padding change with member order, and watch union members overwrite each other.",
learn: [
"sizeof on structs and unions",
"Padding: order members big-to-small to save memory",
"Union = shared memory; last write wins"
],
code: String.raw`#include <stdio.h>

struct A {                  // badly ordered
    char c1;                // 1 byte  + padding
    int n;                  // 4 bytes (needs 4-byte alignment)
    char c2;                // 1 byte  + padding
};                          // total: 12 bytes, not 6!

struct B {                  // same members, better order
    int n;                  // 4 bytes
    char c1;                // 1 byte
    char c2;                // 1 byte (+ 2 padding at the end)
};                          // total: 8 bytes

union Data {                // SHARED memory composite
    int i;
    float f;
    char c;
};                          // size = largest member = 4 bytes

int main()
{
    printf("Size of struct A : %zu bytes\n", sizeof(struct A));  // 12
    printf("Size of struct B : %zu bytes\n", sizeof(struct B));  // 8
    printf("Size of union    : %zu bytes\n", sizeof(union Data));// 4

    union Data d;
    d.i = 120;
    printf("Integer : %d\n", d.i);
    d.f = 120.0;            // overwrites the SAME bytes
    printf("Float   : %.2f\n", d.f);
    printf("Integer now : %d\n", d.i);   // garbage! the float bits read as an int
    d.c = 'x';
    printf("Char    : %c\n", d.c);
    return 0;
}`,
output: String.raw`Size of struct A : 12 bytes
Size of struct B : 8 bytes
Size of union    : 4 bytes
Integer : 120
Float   : 120.00
Integer now : 1123024896
Char    : x`,
steps: [
"Padding: the CPU likes int at addresses divisible by 4, so the compiler inserts hidden bytes after char c1. Same members, different order -> different total size.",
"Rule of thumb: declare members largest-first to minimise padding.",
"Union stores all members at the SAME address. Writing d.f overwrites d.i's bytes - only the most recently written member is meaningful. Reading d.i after that prints garbage (1123024896 on gcc - the float's bits read as an int; the exact number can differ on other compilers, that is fine).",
"Trade-off table (learn it): struct = separate memory per member, all values valid together, bigger; union = shared memory, one value at a time, smallest possible, good for memory-critical/embedded uses."
]
}
],
viva: [
{q:"What is a composite data type? Advantages over primitives.", a:"A type built from several members treated as one unit (struct). It models real entities (a student), keeps related data together, and replaces many loose variables/parallel arrays - cleaner, maintainable code."},
{q:"Primitive vs composite types.", a:"Primitive: single value - int, char, float. Composite: group of related values under one name - struct Student holds enrol, name, marks together."},
{q:"How do structures model real-world entities?", a:"Each field of the entity becomes a member (Student: enrol, name, branch, percentage). One struct variable then IS one entity, and arrays of structs model collections of entities."},
{q:"Nested structures with an example.", a:"A struct used as a member of another struct: Student contains struct Academic {semester, percentage, grade} and struct Contact {mobile, email}. It groups related fields hierarchically, mirroring reality."},
{q:"Passing a struct by value vs by address.", a:"By value: the whole struct is copied - safe but slow for big structs, changes don't affect the caller. By address (pointer): only the address is copied; the function edits the original via ->."},
{q:"Union vs structure.", a:"Union members share one memory block sized to the largest member; only one member holds a valid value at a time. Struct members each have their own memory; all are valid simultaneously."},
{q:"Padding and alignment - why important?", a:"CPUs read aligned addresses fastest, so compilers insert padding bytes between members. It changes sizeof(struct), so member order affects memory use - crucial in memory-limited systems."},
{q:"How does member arrangement affect memory utilization?", a:"char, int, char needs padding around both chars (12 bytes); int, char, char packs tighter (8 bytes). Ordering largest-first minimises padding."},
{q:"Compare struct and union: allocation, storage, applications.", a:"Struct: sum of members + padding; all members live; records, databases. Union: largest member only; one live member; variant data, embedded/memory-critical code."},
{q:"Why is trade-off analysis important when choosing a representation?", a:"The choice balances memory vs capability: structs cost more memory but keep all data; unions save memory but store one thing at a time. Picking wrong wastes memory or loses data."},
{q:"How does composite modelling improve maintainability and scalability?", a:"Adding a field means editing one struct definition, not dozens of variables; functions take one struct instead of many parameters; arrays of structs scale to any class size."},
{q:"Real-world applications of structs and unions.", a:"Structs: student/employee records, bank accounts, inventory. Unions: embedded registers, network packets where a field can be one of several types, memory-constrained devices."}
],
quiz: [
{q:"Accessing a member through a struct POINTER uses:", o:[". (dot)","-> (arrow)","&","*"], a:1, w:"p->member is shorthand for (*p).member."},
{q:"sizeof a union equals:", o:["Sum of all members","Largest member","Smallest member","Always 8"], a:1, w:"All members share one block sized to the biggest."},
{q:"In a union, after writing member f, reading member i gives:", o:["The old int","Garbage/overwritten value","0","Error"], a:1, w:"The write to f replaced the bytes i used."},
{q:"struct { char c1; int n; char c2; } is larger than expected because of:", o:["Recursion","Padding for alignment","The compiler bug","printf"], a:1, w:"Hidden padding bytes align int to a 4-byte boundary."},
{q:"Nested structure access looks like:", o:["s->acad","s.acad.percentage","acad.s.percentage","s::acad"], a:1, w:"Chain the dot operator through each level."}
]
});
