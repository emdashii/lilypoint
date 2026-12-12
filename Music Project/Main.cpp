#include <iostream>
#include <vector>
#include <string>
#include <ctime>
#include <cstring>
#include <set>
#include "ExportToFile.h"
#include "WritePhrase.h"
#include "HelperFunctions.h"

using namespace std;

string getArg(int argc, char* argv[], const string& name) {
	for (int i = 1; i < argc - 1; i++) {
		if (string(argv[i]) == name) {
			return string(argv[i + 1]);
		}
	}
	return "";
}

int main(int argc, char* argv[]) {

	string seedArg = getArg(argc, argv, "--seed");
	if (!seedArg.empty()) {
		string keyArg = getArg(argc, argv, "--key");
		string speciesArg = getArg(argc, argv, "--species");
		string measuresArg = getArg(argc, argv, "--measures");
		string beatsArg = getArg(argc, argv, "--beats");
		string outputArg = getArg(argc, argv, "--output");

		if (keyArg.empty() || speciesArg.empty() || measuresArg.empty() || beatsArg.empty() || outputArg.empty()) {
			cerr << "Usage: counterpoint --seed SEED --key KEY --species SPECIES --measures N --beats N --output FILE" << endl;
			return 1;
		}

		int seed = stoi(seedArg);
		int species = stoi(speciesArg);
		int measures = stoi(measuresArg);
		int beats = stoi(beatsArg);

		WritePhrase::setSeed(seed);

		WritePhrase phrase(keyArg, measures, species, beats);
		phrase.writeThePhrase();

		ExportToFile myFileExport;
		myFileExport.addPhrase(phrase.getPhrase());
		myFileExport.forceSetFileName(outputArg);
		myFileExport.setComposer("Comparison Test");
		myFileExport.setTitle("Comparison Test");
		myFileExport.WriteOutput();

		return 0;
	}

	WritePhrase::setSeed(static_cast<unsigned>(time(0)));

	int numPhrasesDesired;
	string keyDesired;
	int lengthDesired;
	int speciesTypeDesired;
	int beatsPerMeasureDesired;
	string fileNameDesired;
	string authorInfoDesired;
	string titleDesired;

	ExportToFile myFileExport;

	const set<string> keys = { "C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B" };
	const set<int> beatsPerMeasure = { 2, 3, 4, 6, 9 };
	auto isPositive = [](int number) { return number > 0; };

	try {
		getInput("Enter the number of phrases you want: ", numPhrasesDesired, isPositive);
		for (int i = 0; i < numPhrasesDesired; i++) {
			cout << "Choose specifics for phrase " << to_string(i + 1) << ":" << endl;
			cout << "	Options for Key: C, Db, D, Eb, E, F, F#, G, Ab, A, Bb, B" << endl;
			getInput("	Enter the key you want phrase " + to_string(i + 1) + " to be in: ", keyDesired, [&](const string& key) { return keys.count(key) > 0; });
			getInput("	Which species type would you like phrase " + to_string(i + 1) + " to be (0, 1 or 2): ", speciesTypeDesired, [](int species) { return species >= 0 && species <= 2; });
			getInput("	Enter how many measures you want phrase " + to_string(i + 1) + " to consist of: ", lengthDesired, isPositive);
			getInput("	Enter how many notes you want per measure for phrase " + to_string(i + 1) + " (2, 3, 4, 6 or 9): ", beatsPerMeasureDesired, [&](int beats) { return beatsPerMeasure.count(beats) > 0; });

			WritePhrase phrase(keyDesired, lengthDesired, speciesTypeDesired, beatsPerMeasureDesired);
			phrase.writeThePhrase();
			myFileExport.addPhrase(phrase.getPhrase());
		}
		getInput("Enter your desired output filename: ", fileNameDesired);
		getInput("Enter the composer of this piece: ", authorInfoDesired);
		getInput("Enter the title for this piece: ", titleDesired);

		myFileExport.setFileName(fileNameDesired);
		myFileExport.setComposer(authorInfoDesired);
		myFileExport.setTitle(titleDesired);
		myFileExport.WriteOutput();
	}
	catch (runtime_error& exception) {
		cout << exception.what() << endl;
	}

	return 0;
}
