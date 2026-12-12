#include <iostream>
#include <limits>
#include "HelperFunctions.h"
#include "ExportToFile.h"
#include "WritePhrase.h"

void getInput(const string& prompt, int& variable, const function<bool(int)>& isValid) {
	while (true) {
		cout << prompt;
		bool parsed = static_cast<bool>(cin >> variable);
		if (cin.eof() && !parsed) throw runtime_error("Input ended before every question was answered!");
		cin.clear();
		cin.ignore(numeric_limits<streamsize>::max(), '\n');
		if (parsed && isValid(variable)) return;
		cout << "Invalid input! Please try again." << endl;
	}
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

void tests1() {
	Note note1(Note_C4, 4);
	Note note2(Note_C4, 2);
	Note note3(Note_D4, 4);
	Note note4(Note_D4, 2);

	const vector<Note*> upperPhrase1 = {&note1, &note2};
	const vector<Note*> lowerPhrase1 = {&note3, &note4};
	const vector<Note*> upperPhrase2 = {&note2, &note1};
	const vector<Note*> lowerPhrase2 = {&note4, &note3};

	Phrase phrase1(upperPhrase1, lowerPhrase1);
	Phrase phrase2(upperPhrase2, lowerPhrase2);

	ExportToFile exportTest("lilyPondOutput1", "noice title", "caleb is a great composer");
	exportTest.addPhrase(phrase1);
	exportTest.addPhrase(phrase2);
	exportTest.WriteOutput();
}

void tests2() {
	WritePhrase phrase1("C", 3);
	phrase1.writeThePhrase();
	phrase1.printPhraseI();
	phrase1.calculateInterval();
	cout << endl;
	phrase1.printPhraseN();
	cout << endl;

	WritePhrase phrase2("D", 3);
	phrase2.setSpeciesType(0);
	phrase2.writeThePhrase();
	phrase2.printPhraseI();
	phrase2.calculateInterval();
	cout << endl;
	phrase2.printPhraseN();

	WritePhrase phrase3("Bb", 3);
	phrase3.writeThePhrase();
	phrase3.printPhraseI();
	phrase3.calculateInterval();
	cout << endl;
	phrase3.printPhraseN();
	cout << endl;

	WritePhrase phrase4("F", 4);
	phrase4.setSpeciesType(0);
	phrase4.writeThePhrase();
	phrase4.printPhraseI();
	phrase4.calculateInterval();
	cout << endl;
	phrase4.printPhraseN();

	WritePhrase phrase5("C", 4);
	phrase4.setSpeciesType(2);
	phrase4.writeThePhrase();
	phrase4.printPhraseI();
	cout << endl;
	phrase4.printPhraseN();

	Phrase phrase11(phrase1.getPhrase().getUpperVoice(), phrase1.getPhrase().getLowerVoice(), phrase1.getKey(), phrase1.getTimeSignature());
	Phrase phrase22(phrase2.getPhrase().getUpperVoice(), phrase2.getPhrase().getLowerVoice(), phrase2.getKey(), phrase2.getTimeSignature());
	Phrase phrase33(phrase3.getPhrase().getUpperVoice(), phrase3.getPhrase().getLowerVoice(), phrase3.getKey(), phrase3.getTimeSignature());
	Phrase phrase44(phrase4.getPhrase().getUpperVoice(), phrase4.getPhrase().getLowerVoice(), phrase4.getKey(), phrase4.getTimeSignature());
	Phrase phrase55(phrase5.getPhrase().getUpperVoice(), phrase5.getPhrase().getLowerVoice(), phrase5.getKey(), phrase5.getTimeSignature());
	
	ExportToFile exportTest("lilyPondOutput1.9", "SpeciesTwo test part 1", "TheProgram (duh)");
	exportTest.addPhrase(phrase11);
	exportTest.addPhrase(phrase22);
	exportTest.addPhrase(phrase33);
	exportTest.addPhrase(phrase44);
	exportTest.WriteOutput();
}
