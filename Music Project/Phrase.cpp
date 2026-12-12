#include "Phrase.h"
#include <regex>

Phrase::Phrase(vector<Note*> upperVoice, vector<Note*> lowerVoice, string key, string timeSignature) : upperVoice(upperVoice), lowerVoice(lowerVoice) {
	this->key = verifyKey(key);

	this->timeSignature = verifyTimeSignature(timeSignature);
}

void Phrase::setKey(string key) {
	this->key = verifyKey(key);
}

void Phrase::setTimeSignature(string timeSignature) {
	this->timeSignature = verifyTimeSignature(timeSignature);
}

string Phrase::verifyKey(string key) {
	for (auto &letter : key) {
		letter = tolower(letter);
	}

	if (key.at(0) < 'a' || key.at(0) > 'g') {
		throw runtime_error("Invalid key letter passed to phrase class!");
	}

	if (key.length() == 1) return key;

	if (key.length() != 3) throw runtime_error("Invalid key length passed to phrase class!");
	
	if (key.substr(1, 2) == "es" || key.substr(1, 2) == "is") return key;

	throw runtime_error("Invalid key passed to phrase class!");
}

string Phrase::verifyTimeSignature(string timeSignature) {
	static const regex beatsOverPowerOfTwo("[1-9][0-9]*/(1|2|4|8|16|32|64)");
	if (!regex_match(timeSignature, beatsOverPowerOfTwo)) throw runtime_error("Invalid time signature passed to phrase class!");

	return timeSignature;
}
