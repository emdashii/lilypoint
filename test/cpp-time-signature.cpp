#include "Phrase.h"
#include <stdexcept>

int main(int, char* argv[]) {
	Phrase phrase;
	string results;
	try { phrase.setTimeSignature(argv[1]); results += "set "; } catch (runtime_error&) { results += "throw "; }
	try { Phrase({}, {}, "c", argv[1]); results += "set"; } catch (runtime_error&) { results += "throw"; }
	cout << results << endl;
}
