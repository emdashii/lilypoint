#include "ExportToFile.h"
#include <cstdlib>
#include <iostream>
#include <fstream>
#include "Note.h"


ExportToFile::ExportToFile(string fileName, string musicTitle, string composer) : title(musicTitle), composer(composer) {
	setFileName(fileName);
}

void ExportToFile::addPhrase(Phrase phrase) {
	phrases.push_back(phrase);
}

void ExportToFile::setFileName(string fileName) {
	verifyEnding(fileName);

	while (exists(fileName)) {
		cout << "Warning a file already exists with the chosen output filename: " << fileName << "!" << endl
			<< "Please enter a different filename: " << endl;
		string newFileName;
		getline(cin, newFileName);
		if (newFileName.empty()) newFileName = fileName;
		verifyEnding(newFileName);
		fileName = newFileName;
	}

	this->fileName = fileName;
}

void ExportToFile::WriteOutput() {

	ofstream outputFileStream(fileName);

	if (!outputFileStream) {
		throw runtime_error("Couldn't open file for output!");
	}

	outputFileStream << "\\version \"" << LILYPOND_VERSION << "\"" << endl << endl;

	outputFileStream << "\\header {" << endl
		<< "title = \"" << title << "\"" << endl
		<< "composer = \"" << composer << "\"" << endl
		<< "tagline = \"Written By Caleb Nelson and Elliott Claus's Counterpoint Generation Program\"" << endl
		<< "}" << endl
		<< "\\paper {" << endl
		<< "	system-system-spacing.basic-distance = #16" << endl
		<< "}" << endl << endl << endl;

	int numPhrases = 0;
	for (auto phrase : phrases) {
		writePhrase(phrase, ++numPhrases, outputFileStream);
	}

	outputFileStream << "\\score {" << endl
		<< "	<<" << endl
		<< "		<<" << endl
		<< "			\\new Voice = \"one\" {" << endl;
	for (int i = 1; i <= numPhrases; i++) {
		outputFileStream << "				\\\"topPhrase" << i << "\"" << endl;
	}
	outputFileStream << "			}" << endl;

	outputFileStream << "			>>" << endl
		<< "			\\new Voice = \"one\" {" << endl;
	for (int i = 1; i <= numPhrases; i++) {
		outputFileStream << "				\\\"bottomPhrase" << i << "\"" << endl;
	}
	outputFileStream << "			}" << endl;

	outputFileStream << "	>>" << endl
		<< "		\\layout{}" << endl
		<< "		\\midi{}" << endl
		<< "}" << endl;

	outputFileStream.close();

	cout << "Final output file successfully created!" << endl;
}

void ExportToFile::writePhrase(Phrase phrase, int phraseNumber, ofstream& outputFileStream) {
	string topPhraseName = "\"topPhrase" + to_string(phraseNumber) + "\"";
	string bottomPhraseName = "\"bottomPhrase" + to_string(phraseNumber) + "\"";

	outputFileStream << "% Phrase " << phraseNumber << endl;
	outputFileStream << topPhraseName << " = { \\clef \"treble\" \\key " << phrase.getKey() << " \\major \\time " << phrase.getTimeSig() << endl;
	for (auto note : phrase.getUpperVoice()) {
		outputFileStream << " " << convertNoteToOutput(*note);
	}
	outputFileStream << "\\bar \"||\" }" << endl;

	outputFileStream << bottomPhraseName << " = { \\clef \"treble\" \\key " << phrase.getKey() << " \\major \\time " << phrase.getTimeSig() << endl;
	for (auto note : phrase.getLowerVoice()) {
		outputFileStream << " " << convertNoteToOutput(*note);
	}
	outputFileStream << "}" << endl;
}

bool ExportToFile::exists(const string& fileName) {
	ifstream fileStream(fileName.c_str());
	return fileStream.good();
}

void ExportToFile::verifyEnding(string &fileName) {
	if (fileName.length() < 4) {
		fileName += ".txt";
	}
	else if (fileName.compare(fileName.length() - 4, fileName.length(), ".txt")) {
		fileName += ".txt";
	}
}

string ExportToFile::convertNoteToOutput(Note note) const {
	const string noteLengthString = to_string(note.getLength());
	switch (note.getNote()) {
	case Note_A0:
		return "a,,," + noteLengthString;
	case Note_A0_sharp:
		return "ais,,," + noteLengthString;
	case Note_B0:
		return "b,,," + noteLengthString;
	case Note_C1:
		return "c,," + noteLengthString;
	case Note_C1_sharp:
		return "cis,," + noteLengthString;
	case Note_D1:
		return "d,," + noteLengthString;
	case Note_D1_sharp:
		return "dis,," + noteLengthString;
	case Note_E1:
		return "e,," + noteLengthString;
	case Note_F1:
		return "f,," + noteLengthString;
	case Note_F1_sharp:
		return "fis,," + noteLengthString;
	case Note_G1:
		return "g,," + noteLengthString;
	case Note_G1_sharp:
		return "gis,," + noteLengthString;
	case Note_A1:
		return "a,," + noteLengthString;
	case Note_A1_sharp:
		return "ais,," + noteLengthString;
	case Note_B1:
		return "b,," + noteLengthString;
	case Note_C2:
		return "c," + noteLengthString;
	case Note_C2_sharp:
		return "cis," + noteLengthString;
	case Note_D2:
		return "d," + noteLengthString;
	case Note_D2_sharp:
		return "dis," + noteLengthString;
	case Note_E2:
		return "e," + noteLengthString;
	case Note_F2:
		return "f," + noteLengthString;
	case Note_F2_sharp:
		return "fis," + noteLengthString;
	case Note_G2:
		return "g," + noteLengthString;
	case Note_G2_sharp:
		return "gis," + noteLengthString;
	case Note_A2:
		return "a," + noteLengthString;
	case Note_A2_sharp:
		return "ais," + noteLengthString;
	case Note_B2:
		return "b," + noteLengthString;
	case Note_C3:
		return "c" + noteLengthString;
	case Note_C3_sharp:
		return "cis" + noteLengthString;
	case Note_D3:
		return "d" + noteLengthString;
	case Note_D3_sharp:
		return "dis" + noteLengthString;
	case Note_E3:
		return "e" + noteLengthString;
	case Note_F3:
		return "f" + noteLengthString;
	case Note_F3_sharp:
		return "fis" + noteLengthString;
	case Note_G3:
		return "g" + noteLengthString;
	case Note_G3_sharp:
		return "gis" + noteLengthString;
	case Note_A3:
		return "a" + noteLengthString;
	case Note_A3_sharp:
		return "ais" + noteLengthString;
	case Note_B3:
		return "b" + noteLengthString;
	case Note_C4:
		return "c'" + noteLengthString;
	case Note_C4_sharp:
		return "cis'" + noteLengthString;
	case Note_D4:
		return "d'" + noteLengthString;
	case Note_D4_sharp:
		return "dis'" + noteLengthString;
	case Note_E4:
		return "e'" + noteLengthString;
	case Note_F4:
		return "f'" + noteLengthString;
	case Note_F4_sharp:
		return "fis'" + noteLengthString;
	case Note_G4:
		return "g'" + noteLengthString;
	case Note_G4_sharp:
		return "gis'" + noteLengthString;
	case Note_A4:
		return "a'" + noteLengthString;
	case Note_A4_sharp:
		return "ais'" + noteLengthString;
	case Note_B4:
		return "b'" + noteLengthString;
	case Note_C5:
		return "c''" + noteLengthString;
	case Note_C5_sharp:
		return "cis''" + noteLengthString;
	case Note_D5:
		return "d''" + noteLengthString;
	case Note_D5_sharp:
		return "dis''" + noteLengthString;
	case Note_E5:
		return "e''" + noteLengthString;
	case Note_F5:
		return "f''" + noteLengthString;
	case Note_F5_sharp:
		return "fis''" + noteLengthString;
	case Note_G5:
		return "g''" + noteLengthString;
	case Note_G5_sharp:
		return "gis''" + noteLengthString;
	case Note_A5:
		return "a''" + noteLengthString;
	case Note_A5_sharp:
		return "ais''" + noteLengthString;
	case Note_B5:
		return "b''" + noteLengthString;
	case Note_C6:
		return "c'''" + noteLengthString;
	case Note_C6_sharp:
		return "cis'''" + noteLengthString;
	case Note_D6:
		return "d'''" + noteLengthString;
	case Note_D6_sharp:
		return "dis'''" + noteLengthString;
	case Note_E6:
		return "e'''" + noteLengthString;
	case Note_F6:
		return "f'''" + noteLengthString;
	case Note_F6_sharp:
		return "fis'''" + noteLengthString;
	case Note_G6:
		return "g'''" + noteLengthString;
	case Note_G6_sharp:
		return "gis'''" + noteLengthString;
	case Note_A6:
		return "a'''" + noteLengthString;
	case Note_A6_sharp:
		return "ais'''" + noteLengthString;
	case Note_B6:
		return "b'''" + noteLengthString;
	case Note_C7:
		return "c''''" + noteLengthString;
	case Note_C7_sharp:
		return "cis''''" + noteLengthString;
	case Note_D7:
		return "d''''" + noteLengthString;
	case Note_D7_sharp:
		return "dis''''" + noteLengthString;
	case Note_E7:
		return "e''''" + noteLengthString;
	case Note_F7:
		return "f''''" + noteLengthString;
	case Note_F7_sharp:
		return "fis''''" + noteLengthString;
	case Note_G7:
		return "g''''" + noteLengthString;
	case Note_G7_sharp:
		return "gis''''" + noteLengthString;
	case Note_A7:
		return "a''''" + noteLengthString;
	case Note_A7_sharp:
		return "ais''''" + noteLengthString;
	case Note_B7:
		return "b''''" + noteLengthString;
	case Note_C8:
		return "c'''''" + noteLengthString;
	default:
		throw runtime_error("Error, could not convert note to proper output for lily pond!");
	}
}