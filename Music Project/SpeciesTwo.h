#pragma once
#include "Species.h"
using namespace::std;

class SpeciesTwo : public Species {
public:
	SpeciesTwo();
	~SpeciesTwo();
	int chooseNextNote();
};

