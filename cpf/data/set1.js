registerSet({
id: 1, co: "CO1", hours: 4, color: "#7c3aed",
title: "Compiling & Running a C Program",
intro: "The foundation practical: write Hello World, then watch it travel through every stage - preprocessing, compilation, assembly, linking - until it runs on Ubuntu Linux, Turbo C and Code::Blocks.",
revision: [
"<b>6 stages:</b> Preprocessing -> Compilation -> Assembly -> Linking -> Loading -> Execution.",
"<b>Files:</b> A.c (source) -> A.i (preprocessed) -> A.s (assembly) -> A.o (object) -> A.exe (executable).",
"<b>Commands:</b> gcc -E makes .i, gcc -S makes .s, gcc -c makes .o, gcc A.o -o A.exe links.",
"<b>Linker</b> joins your object code with library code (like printf's code) - needed even for Hello World.",
"<b>Loader</b> copies the executable into memory so the CPU can run it."
],
practicals: [
{
id: "1", title: "Hello World + intermediate files (.i, .s, .o)",
aim: "Understand the full compilation process by generating and examining every intermediate file.",
learn: [
"What #include and main() do",
"The 6 compilation stages in order",
"Which gcc flag produces which file (.i, .s, .o, .exe)",
"The role of preprocessor, compiler, assembler, linker, loader"
],
code: String.raw`#include <stdio.h>   // Preprocessor pastes the stdio.h header here (gives us printf)

int main()                        // Entry point - execution always starts at main
{                                 
    printf("Hello World\n");      // printf prints text; \n = new line
    return 0;                     // 0 tells the OS "program ended successfully"
}                                 
`,
output: String.raw`$ gcc -E A.c -o A.i     # preprocessed file (all # lines expanded)
$ gcc -S A.c -o A.s     # assembly language file
$ gcc -c A.c -o A.o     # object file (machine code, not linked)
$ gcc A.o -o A.exe      # link -> final executable
$ ./A.exe
Hello World`,
steps: [
"<b>Preprocessing (gcc -E):</b> handles all # lines - #include is replaced by the actual contents of stdio.h, macros are expanded. Output: A.i (still pure C).",
"<b>Compilation (gcc -S):</b> translates C into assembly language (human-readable CPU instructions). Output: A.s.",
"<b>Assembly (gcc -c):</b> the assembler (as) converts assembly into machine code (binary). Output: A.o - object file.",
"<b>Linking (gcc A.o -o A.exe):</b> the linker joins A.o with library object code (printf lives in a library) and produces the executable.",
"<b>Loading + Execution:</b> ./A.exe - the loader copies the program into RAM and the CPU runs it; you see Hello World.",
"Same program in Turbo C / Code::Blocks: those IDEs hide the stages behind one Compile & Run button, but the same stages happen inside."
]
}
],
viva: [
{q:"Explain each stage of the compilation process.", a:"<b>Preprocessing:</b> expands #include and macros (makes .i). <b>Compilation:</b> C -> assembly (.s). <b>Assembly:</b> assembly -> machine code (.o). <b>Linking:</b> joins object files + libraries -> executable. <b>Loading:</b> OS loads the executable into memory. <b>Execution:</b> CPU runs it."},
{q:"Differentiate source code, assembly code, object code and executable code.", a:"<b>Source:</b> C you write (A.c). <b>Assembly:</b> low-level CPU instructions in text form (A.s). <b>Object:</b> machine code of your file only, unresolved external references (A.o). <b>Executable:</b> object + library code linked, ready to run (A.exe)."},
{q:"Why is the linker necessary even for Hello World?", a:"printf is not part of your source file - its machine code lives in the C standard library. The linker connects your call to printf with that library code and resolves addresses. Without linking, the object file cannot run."},
{q:"Compare compilation in Ubuntu Linux vs Turbo C / Code::Blocks.", a:"Same stages in all three. Ubuntu (gcc) exposes each stage through separate commands and files (.i/.s/.o); Turbo C and Code::Blocks are IDEs that run the stages automatically behind one Build/Run button. gcc is command-line and cross-platform; Turbo C is an old DOS-based IDE."}
],
quiz: [
{q:"Which command produces the preprocessed file A.i?", o:["gcc -S A.c","gcc -E A.c -o A.i","gcc -c A.c","gcc A.o -o A.exe"], a:1, w:"-E runs only the preprocessor."},
{q:"Which file contains assembly language?", o:["A.c","A.i","A.s","A.o"], a:2, w:"-S stops after compilation, leaving assembly in .s."},
{q:"What does the linker do?", o:["Expands #include","Converts C to assembly","Joins object code with library code into an executable","Loads the program into RAM"], a:2, w:"Linking = object files + libraries -> executable. Loading into RAM is the loader's job."},
{q:"return 0 in main() means:", o:["Print 0","Program ended successfully","Loop forever","Compile again"], a:1, w:"0 returned to the OS signals success."},
{q:"Correct order of stages:", o:["Compile -> Preprocess -> Link","Preprocess -> Compile -> Assemble -> Link","Assemble -> Preprocess -> Compile","Link -> Compile -> Preprocess"], a:1, w:"Source is preprocessed first, then compiled to assembly, then assembled to object, then linked."}
]
});
