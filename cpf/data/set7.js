registerSet({
id: 7, co: "CO3", hours: 4, color: "#9333ea",
title: "Strings & Pattern Matching",
intro: "Text processing in C: strings are char arrays ending in '\\0'. Build the student reference ID, split names, search keywords, then the full Document Text Analyzer with manual and library versions.",
revision: [
"A string is a char array ending with the null character '\\0'.",
"<b>string.h:</b> strlen (length), strcpy (copy), strcat (join), strcmp (compare, 0 = equal), strstr (find substring).",
"<b>ctype.h:</b> toupper, tolower, isalpha, isdigit, isspace.",
"Words = count spaces + 1 (roughly). Palindrome = same forwards and backwards.",
"Manual version = loop over characters until '\\0'; library version = one function call. Know both."
],
practicals: [
{
id: "7.1", title: "String operations in SRMS",
aim: "Build 'Amit Patel-24CE001' reference ID, extract first/last name, search a keyword in the name.",
learn: [
"Concatenation with strcat (and the manual loop idea)",
"Finding the space to split first and last name",
"Keyword search with strstr"
],
code: String.raw`#include <stdio.h>
#include <string.h>          // strlen, strcpy, strcat, strstr

int main()
{
    char enrol[20], name[50], branch[10];
    char ref[80], first[30], last[30], keyword[30];
    int i, pos = -1;

    printf("Enter Enrollment Number : "); scanf("%s", enrol);
    printf("Enter Student Name : ");      scanf(" %[^\n]", name);
    printf("Enter Branch : ");            scanf("%s", branch);

    // 1) Reference ID = name + "-" + enrolment
    strcpy(ref, name);          // copy name into ref
    strcat(ref, "-");           // glue the dash on the end
    strcat(ref, enrol);         // then the enrolment number
    printf("Student Reference : %s\n", ref);

    // 2) Split at the first space
    for (i = 0; name[i] != '\0'; i++)
        if (name[i] == ' ') { pos = i; break; }   // remember space position

    for (i = 0; i < pos; i++) first[i] = name[i]; // copy up to the space
    first[pos] = '\0';                            // ALWAYS terminate!
    strcpy(last, name + pos + 1);                 // rest = last name
    printf("First Name : %s\nLast Name : %s\n", first, last);

    // 3) Keyword search
    printf("Enter Keyword : "); scanf("%s", keyword);
    if (strstr(name, keyword) != NULL)     // strstr = NULL when absent
        printf("Keyword Found.\n");
    else
        printf("Keyword Not Found.\n");
    return 0;
}`,
output: String.raw`Enter Enrollment Number : 24CE001
Enter Student Name : Amit Patel
Enter Branch : CE
Student Reference : Amit Patel-24CE001
First Name : Amit
Last Name : Patel
Enter Keyword : Patel
Keyword Found.`,
steps: [
"strcat appends at the '\\0' of the destination, so strcpy first to initialise ref, then strcat twice.",
"The split loop finds the first space; everything before it is the first name, everything after (name + pos + 1) is the last name.",
"first[pos] = '\\0' terminates the copied string - forgetting it prints garbage, a favourite viva point.",
"strstr(name, keyword) returns a pointer to the first match or NULL - that is the pattern-matching engine used everywhere in this set."
]
},
{
id: "7.2", title: "Document Text Analyzer",
aim: "Count characters/words/alphabets/digits/specials, extract first/last word, concatenate, search, upper/lower, reverse, palindrome - manually and with library functions.",
learn: [
"Character classification with isalpha/isdigit/isspace",
"Reversing a string by swapping ends",
"Palindrome check by comparing both ends",
"The seven library calls: strlen, strcpy, strcmp, strcat, strstr, toupper, tolower"
],
code: String.raw`#include <stdio.h>
#include <string.h>
#include <ctype.h>           // isalpha, isdigit, toupper, tolower

int main()
{
    char text[200], word[30];
    int i, len, chars = 0, words = 0, alpha = 0, digits = 0, special = 0;

    printf("Enter Paragraph\n");
    scanf(" %[^\n]", text);
    len = strlen(text);                  // library: total characters

    // ---- Part A: manual analysis, one pass over the text ----
    for (i = 0; text[i] != '\0'; i++)
    {
        chars++;
        if (isalpha(text[i]))      alpha++;
        else if (isdigit(text[i])) digits++;
        else if (text[i] == ' ')   words++;        // spaces separate words
        else                       special++;      // . , ! etc.
    }
    words = words + 1;                   // words = spaces + 1
    printf("Characters : %d\nWords : %d\n", chars, words);
    printf("Alphabets : %d\nDigits : %d\nSpecial : %d\n", alpha, digits, special);

    // ---- Uppercase / lowercase transformation ----
    printf("Uppercase\n");
    for (i = 0; text[i] != '\0'; i++) printf("%c", toupper(text[i]));
    printf("\nLowercase\n");
    for (i = 0; text[i] != '\0'; i++) printf("%c", tolower(text[i]));

    // ---- Reverse: print from the last character backwards ----
    printf("\nReverse\n");
    for (i = len - 1; i >= 0; i--) printf("%c", text[i]);

    // ---- Palindrome check ----
    printf("\nEnter Word : "); scanf("%s", word);
    int L = 0, R = strlen(word) - 1, pal = 1;
    while (L < R)
    {
        if (word[L] != word[R]) { pal = 0; break; }
        L++; R--;                          // walk inwards from both ends
    }
    printf("Result : %s\n", pal ? "Palindrome" : "Not Palindrome");

    // ---- Library versions (Part F) ----
    char copy[200];
    strcpy(copy, text);                  // copy
    printf("Length : %d\n", (int)strlen(text));
    printf("Compare : %s\n", strcmp(copy, text) == 0 ? "Equal" : "Different");
    printf("Substring : %s\n", strstr(text, "problem") ? "Found" : "Not found");
    return 0;
}`,
output: String.raw`Enter Paragraph
Programming makes problem solving easier.
Characters : 40
Words : 5
Alphabets : 35
Digits : 0
Special : 1
Uppercase
PROGRAMMING MAKES PROBLEM SOLVING EASIER.
Lowercase
programming makes problem solving easier.
Reverse
.reisae gnivlos melborp sekam gnimmargorP
Enter Word : level
Result : Palindrome
Length : 40
Compare : Equal
Substring : Found`,
steps: [
"The analysis loop walks the string once and classifies each character: alphabet, digit, space or special. Words = spaces + 1.",
"toupper/tolower convert one character at a time - they don't change the original string unless you assign back.",
"Reverse prints index len-1 down to 0; no extra array needed.",
"Palindrome: two fingers L and R walk towards the middle; any mismatch means not a palindrome. 'level' passes.",
"Part F repeats everything with one-line library calls so you can compare manual vs built-in - that comparison is itself a viva question.",
"Pattern matching position: strstr returns a POINTER; position = pointer - array name (+ 1 for human counting)."
]
}
],
viva: [
{q:"String data vs numerical data.", a:"Numbers (int, float) hold values you calculate with. Strings are sequences of characters ('Amit') stored in char arrays ending in '\\0'; you compare/copy them with functions, not operators."},
{q:"How is a string represented using a character array?", a:"One character per element, terminated by the null character '\\0' - e.g. \"Amit\" is 'A','m','i','t','\\0' = 5 bytes. All string functions rely on finding that '\\0'."},
{q:"Manual string manipulation vs library functions.", a:"Manual: your own loops until '\\0' - full control, shows the logic, more code and more bug chances. Library (string.h): one tested call (strlen, strcpy...) - shorter, faster, safer. Both give the same result."},
{q:"Working of concatenation and extraction.", a:"Concatenation (strcat) copies the source characters onto the end of the destination starting at its '\\0'. Extraction copies a chosen slice into a new array and terminates it with '\\0'."},
{q:"How does pattern matching help in searching text?", a:"It locates a keyword inside a larger text (strstr does this in C), giving found/not-found and the position - the basis of search features in editors and databases."},
{q:"strcmp() vs strstr().", a:"strcmp(a,b) compares two whole strings and returns 0 (equal), negative or positive. strstr(haystack, needle) searches for a substring and returns a pointer to its first occurrence or NULL."},
{q:"Purpose of toupper() and tolower().", a:"Convert one character to upper/lowercase (ctype.h) - used for case-insensitive comparisons and uniform display, e.g. converting a whole paragraph in a loop."},
{q:"strlen() vs strcpy() vs strcat().", a:"strlen counts characters before '\\0'. strcpy(dest, src) copies src over dest. strcat(dest, src) appends src after dest's existing content."}
],
quiz: [
{q:"Every C string ends with:", o:["'\\n'","'\\0'","'.'","space"], a:1, w:"The null character '\\0' marks the end; string functions depend on it."},
{q:"strcmp(\"abc\", \"abc\") returns:", o:["1","-1","0","true"], a:2, w:"0 means equal."},
{q:"strstr(name, \"Patel\") returns NULL when:", o:["Found at start","Found at end","Not present","name is empty"], a:2, w:"NULL means no match was found."},
{q:"Words in a sentence are usually counted as:", o:["characters / 5","spaces + 1","vowels","lines"], a:1, w:"Each space separates two words, so words = spaces + 1."},
{q:"Which header provides strlen and strcat?", o:["stdio.h","stdlib.h","string.h","ctype.h"], a:2, w:"string.h = string functions; ctype.h = character functions like toupper."}
]
});
