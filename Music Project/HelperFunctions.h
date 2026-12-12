#pragma once
#include <functional>
#include <string>
using namespace std;


void getInput(const string &prompt, int &variable, const function<bool(int)> &isValid);
void getInput(const string &prompt, string &variable, const function<bool(const string &)> &isValid = [](const string &) { return true; });

void GenerateNoteEnum();
void GenerateNoteVector();
void GenerateNoteConversionCases();
string getSuffix(int keyLabelNumber);

void tests1();
void tests2();