# Saved sources for the atlas case page

The figures on /projects/transit-atlas are typed into
`src/content/atlasFacts.ts`. The unit tests (`npm run test`) compare the
ridership tables, the model figures and the comparability counts with the
files here, so one of those typed wrong fails the tests.

## ntd-rail-monthly.json

The federal pull the three ridership tables were summed from. It is the answer
data.transportation.gov gave, on the date in its `retrieved` field, to the one
request `scripts/reproduce-rail-recovery.mjs` makes: National Transit Database
monthly ridership, dataset 8bui-9xvu, public domain. The header names the
dataset, the date, the years, the modes and the request. Then come the agency
names, one to a line, and one line for each agency, mode and month:
`[ntd_id, mode, year, month, upt]`. The lines are sorted and the counts are
stored as numbers. Otherwise the file holds the answer as it came, except that
the spaces at the end of a few agency names are removed.

`node scripts/reproduce-rail-recovery.mjs --saved` checks the page against this
file and makes no request. It exits 1 if any total on the page differs from
the file.

To refresh it, which asks the federal site again and replaces the file:

    node scripts/reproduce-rail-recovery.mjs --save

It replaces the file only when the answer has records and the comparison still
holds. Otherwise it leaves the file as it was and exits 1.

The page states the retrieval date, so after a refresh the tables and
`NTD.retrieved` in `atlasFacts.ts` have to be brought up to date by hand. The
unit tests list what differs.

## atlas-0dbb955/

What the World Transit Atlas's two scripts print at commit 0dbb955, the commit
the page names. `ridership_model.txt` is the output of
`tools/ridership_model.py`, and `comparability.txt` is the output of
`tools/comparability.py`.

To refresh them, run each script from the top folder of the atlas at that
commit and save what it prints here:

    PYTHONDONTWRITEBYTECODE=1 python3 -B tools/ridership_model.py > <this repository>/scripts/data/atlas-0dbb955/ridership_model.txt
    PYTHONDONTWRITEBYTECODE=1 python3 -B tools/comparability.py > <this repository>/scripts/data/atlas-0dbb955/comparability.txt

Leave out `--write`: it makes `comparability.py` write two CSV files into the
atlas, and it changes what the script prints.

When the page moves to another atlas commit, `ATLAS.commit` changes and the
output goes in a folder named for the new commit. With `ATLAS_REPO` set to a
copy of the atlas, `npx vitest run src/content/atlasFacts` runs both scripts
again (it needs python3 with numpy) and fails if they print anything other
than what is saved here.
