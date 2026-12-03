import browserslist from 'browserslist';
import {browserslistToTargets} from 'lightningcss';

export const targets = browserslistToTargets(browserslist(undefined, {path: new URL('..', import.meta.url).pathname}));

export const drafts = {customMedia: true};
