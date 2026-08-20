// Standalone Node check for the Morphism data layer (no browser needed).
// Run with:  node tests/data.mjs   (after `npm install`)
import fs from 'node:fs';
import path from 'node:path';
import Morphism from 'morphism';
import {
  profileSchema,
  experienceSchema,
  workSchema,
  projectsSchema,
  academicSchema,
} from '../src/schemas.js';

// morphism ships as a CommonJS bundle; the function lives on the default export.
const { morphism } = Morphism;

let failures = 0;
const dir = path.resolve('public/data');
const read = (n) => JSON.parse(fs.readFileSync(path.join(dir, `${n}.json`), 'utf8'));

function ok(cond, msg) {
  if (cond) console.log('  \u2713', msg);
  else {
    console.error('  \u2717', msg);
    failures++;
  }
}

console.log('--- profile.json ---');
const profile = morphism(profileSchema, read('profile'));
ok(profile.name === 'Vishnu Kumar', `name mapped -> ${profile.name}`);
ok(profile.contactLinks.length === 4, 'contactLinks aggregated to 4');
ok(profile.contactLinks[0].label === 'GitHub', 'GitHub is first contact');
ok(profile.contactLinks[3].icon === 'phone', 'Phone is last contact');
ok(profile.contactLinks.every((c) => c.href), 'every contact has an href');
ok(profile.skillGroups.length === 4, 'skill groups = 4');
ok(profile.skillGroups[0].label === 'Languages', 'first group is Languages');

console.log('--- experience.json ---');
const exp = morphism(experienceSchema, read('experience'));
ok(Array.isArray(exp) && exp.length === 3, 'experience -> array of 3');
ok(exp[0].role === 'Lead Full-Stack Engineer', 'role mapped from position');
ok(exp[0].period === 'Mar 2022 \u2014 Present', `current period -> ${exp[0].period}`);
ok(exp[1].period === 'Jun 2020 \u2014 Feb 2022', `past period -> ${exp[1].period}`);
ok(/ yr$/.test(exp[0].years), `years computed -> ${exp[0].years}`);
ok(Array.isArray(exp[0].tags) && exp[0].tags.length, 'tech tags array present');

console.log('--- work.json ---');
const work = morphism(workSchema, read('work'));
ok(work.length === 3, 'work -> array of 3');
ok(work[0].links.length === 2 && work[0].links[0].label === 'Live demo', 'links normalised to array');
ok(Array.isArray(work[2].gallery), 'gallery present');

console.log('--- projects.json ---');
const projects = morphism(projectsSchema, read('projects'));
ok(projects.length === 4, 'projects -> array of 4');
ok(projects[0].tags.includes('Open Source'), 'tags mapped');
ok(projects[3].links.length === 2, 'project links array length 2');

console.log('--- academic.json ---');
const acad = morphism(academicSchema, read('academic'));
ok(acad.length === 5, 'academic -> array of 5');
ok(acad[0].type === 'degree' && acad[0].title === 'B.Tech Computer Science & Engineering', 'degree title derived');
ok(acad[0].period === 'Aug 2016 \u2014 May 2020', `degree period -> ${acad[0].period}`);
ok(acad[0].subtitle === 'First Class with Distinction', 'degree grade as subtitle');
ok(acad[1].type === 'certification' && acad[1].institution === 'Google Cloud', 'cert issuer derived');
ok(acad[1].period === 'Nov 2021', `cert period -> ${acad[1].period}`);
ok(acad[1].subtitle.startsWith('Credential'), 'cert subtitle derived');

console.log(`\n${failures === 0 ? 'ALL PASSED' : failures + ' FAILED'}`);
if (failures > 0) process.exit(1);
