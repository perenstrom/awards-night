-- Films without a TMDB poster were saved with the missing path appended to the
-- poster base URL, which has no trailing slash: ".../w342null", not ".../w342/null".
UPDATE "films" SET "poster_url" = NULL WHERE "poster_url" ~ '(null|undefined)$';
