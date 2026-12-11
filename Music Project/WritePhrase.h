#pragma once
#include "Note.h"
#include "Phrase.h"
#include <vector>
using namespace std;

class WritePhrase {
public:
	WritePhrase(string key, int phraseLength);
	WritePhrase(string key, int phraseLength, int speciesType, int beatsPerMeasure);

	static void setSeed(int seed);
	int getPhraseLength() const { return phraseLength; }
	int getBeatsPerMeasure() const { return beatsPerMeasure; }
	int getSpeciesType() const { return speciesType; }
	int getTotalLength() const { return phraseLength * beatsPerMeasure; }

	void setLength(int length) { phraseLength = length; }
	void setBeatsPerMeasure(int beatsPerMeasure) { this->beatsPerMeasure = beatsPerMeasure; }
	void setSpeciesType(int speciesType) { this->speciesType = speciesType; }
	Phrase getPhrase();

	void writeThePhrase();
	void printPhraseI();
	void printPhraseN();
	void calculateInterval();
	
	string getKey();
	string getTimeSignature();

	Note* convertIntToNote(int num);
	Note* convertIntToNoteTwo(int num);
	int convertScaleDegreeToHalfStep(int halfStep);
	Note convertKeyToNote();
	void setKey(string key) { this->key = key; }

private:
	string key;
	int phraseLength;
	int beatsPerMeasure = 4;
	int speciesType = 1;
	void writeLowerVoice();
	void writeUpperVoiceOne();
	void writeUpperVoiceTwo();
	void writeLowerVoiceTwo();

	Phrase phraseN;
	vector<int> upperVoiceI;
	vector<int> lowerVoiceI;
	
	vector<string> intervalStrings;
};
