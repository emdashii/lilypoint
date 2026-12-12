#include <iostream>
#include <sstream>
#include "HelperFunctions.h"

void getInput(const string& prompt, int& variable, const function<bool(int)>& isValid) {
	string line;
	getInput(prompt, line, [&](const string& text) {
		istringstream answer(text);
		return answer >> variable && (answer >> ws).eof() && isValid(variable);
	});
}

void getInput(const string& prompt, string& variable, const function<bool(const string&)>& isValid) {
	while (true) {
		cout << prompt;
		if (!getline(cin, variable)) throw runtime_error("Input ended before every question was answered!");
		if (isValid(variable)) return;
		cout << "Invalid input! Please try again." << endl;
	}
}

void GenerateNoteEnum() {
	char letter = 'A';
	int keyNumber = 0;
	int keyLabelNumber = 0;

	for (; keyNumber < 88; keyNumber++) {

		if (letter == 'H') letter = 'A';
		if (letter == 'C') keyLabelNumber++;

		cout << "Note_" << letter << keyLabelNumber << " = " << keyNumber << "," << endl;

		if (letter != 'B' && letter != 'E' && keyNumber < 87) {
			keyNumber++;
			cout << "Note_" << letter << keyLabelNumber << "_sharp" << " = " << keyNumber << "," << endl;
			char nextLetter = letter + 1;
			if (nextLetter == 'H') nextLetter = 'A';
			cout << "Note_" << nextLetter << keyLabelNumber << "_flat" << " = " << keyNumber << "," << endl;
		}

		letter++;
	}
}

void GenerateNoteVector() {
	char letter = 'A';
	int keyNumber = 0;
	int keyLabelNumber = 0;

	for (; keyNumber < 88; keyNumber++) {

		if (letter == 'H') letter = 'A';
		if (letter == 'C') keyLabelNumber++;

		cout << "make_pair(\"Note_" << letter << keyLabelNumber << "\", " << keyNumber << ")," << endl;

		if (letter != 'B' && letter != 'E' && keyNumber < 87) {
			keyNumber++;
			cout << "make_pair(\"Note_" << letter << keyLabelNumber << "_sharp" << "\", " << keyNumber << ")," << endl;
			char nextLetter = letter + 1;
			if (nextLetter == 'H') nextLetter = 'A';
			cout << "make_pair(\"Note_" << nextLetter << keyLabelNumber << "_flat" << "\", " << keyNumber << ")," << endl;
		}

		letter++;
	}
}

void GenerateNoteConversionCases() {
	char letter = 'A';
	int keyNumber = 0;
	int keyLabelNumber = 0;

	cout << "string noteLengthString = to_string(note.getLength());" << endl;

	for (; keyNumber < 88; keyNumber++) {

		if (letter == 'H') letter = 'A';
		if (letter == 'C') keyLabelNumber++;

		cout << "case Note_" << letter << keyLabelNumber << ":" << endl;
		cout << "	return \"" << static_cast<char>(tolower(letter)) << getSuffix(keyLabelNumber) << "\" + noteLengthString;" << endl;

		if (letter != 'B' && letter != 'E' && keyNumber < 87) {
			keyNumber++;
			cout << "case Note_" << letter << keyLabelNumber << "_sharp:" << endl;
			cout << "	return \"" << static_cast<char>(tolower(letter)) << "is" << getSuffix(keyLabelNumber) << "\" + noteLengthString;" << endl;
		}

		letter++;
	}
}

string getSuffix(int keyLabelNumber) {
	switch (keyLabelNumber) {
		case 0:
			return ",,,";
			break;
		case 1:
			return ",,";
			break;
		case 2:
			return ",";
			break;
		case 3:
			return "";
			break;
		case 4:
			return "'";
			break;
		case 5:
			return "''";
			break;
		case 6:
			return "'''";
			break;
		case 7:
			return "''''";
			break;
		case 8:
			return "'''''";
			break;
		default:
			throw runtime_error("Error could not get proper suffix when converting NoteType to output for lily pond!");
	}
}
