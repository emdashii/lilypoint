#pragma once
#include <string>
using namespace std;


void getInput(const string &prompt, int &variable);
void getInput(const string &prompt, string &variable);

void GenerateNoteEnum();
void GenerateNoteVector();
void GenerateNoteConversionCases();
string getSuffix(int keyLabelNumber);

void tests1();
void tests2();