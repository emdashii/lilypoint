#include "SpeciesTwo.h"



SpeciesTwo::SpeciesTwo()
{
}


SpeciesTwo::~SpeciesTwo()
{
}

int SpeciesTwo::chooseNextNote() {
	if ((noteTwoBefore - noteBefore) == 2) {
		return noteBefore + 1;
	}
	else if ((noteTwoBefore - noteBefore) == -2) {
		return noteTwoBefore + 1;
	}
	else if ((noteTwoBefore - noteBefore) == 1) {
		return noteTwoBefore + 1;
	}
	else if ((noteTwoBefore - noteBefore) == -1) {
		return noteTwoBefore - 1;
	}
	else if ((noteTwoBefore - noteBefore) < 0) {
		return noteBefore + 1;
	}
	else if ((noteTwoBefore - noteBefore) > 0) {
		return noteBefore - 1;
	}
	else {
		return noteTwoBefore + 1;
	}
}
