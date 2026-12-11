#pragma once
#include "Note.h"
#include "Phrase.h"
#include <string>
#include <vector>

using namespace std;

const string LILYPOND_VERSION = "2.26.0";

class ExportToFile {
public:
	ExportToFile(string fileName, string musicTitle, string composer);
	ExportToFile() = default;

	void addPhrase(Phrase phrase);
	void setFileName(string fileName);
	void forceSetFileName(string fileName) { verifyEnding(fileName); this->fileName = fileName; }
	void setComposer(string composer) { this->composer = composer; }
	void setTitle(string title) { this->title = title; }

	void WriteOutput();

private:
	string fileName;
	string title;
	string composer;
	vector<Phrase> phrases;

	string convertNoteToOutput(Note note) const;
	void writePhrase(Phrase phrase, int phraseNumber, ofstream &outputFileStream);
	static bool exists(const string& fileName);
	void verifyEnding(string &fileName);
};
