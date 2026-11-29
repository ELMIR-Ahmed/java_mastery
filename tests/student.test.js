import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Student } from '../src/domain/entities/Student.js';
import { ValidationError } from '../src/domain/errors/ValidationError.js';
import { ProfileService } from '../src/domain/services/ProfileService.js';
import { inMemoryStores } from './helpers.js';

test('crée un étudiant valide en normalisant les espaces', () => {
  const student = Student.create({ firstName: '  Salma ', lastName: 'El   Amrani' });
  assert.equal(student.firstName, 'Salma');
  assert.equal(student.lastName, 'El Amrani');
  assert.equal(student.fullName, 'Salma El Amrani');
  assert.equal(student.initials, 'SE');
});

test('accepte les accents, tirets et apostrophes', () => {
  assert.doesNotThrow(() => Student.create({ firstName: 'Anne-Sophie', lastName: "D'Hérouville" }));
});

test('refuse les champs vides, trop courts ou avec des chiffres', () => {
  try {
    Student.create({ firstName: '', lastName: 'A' });
    assert.fail('une ValidationError était attendue');
  } catch (error) {
    assert.ok(error instanceof ValidationError);
    assert.equal(error.fieldErrors.firstName, 'Saisissez votre prénom.');
    assert.match(error.fieldErrors.lastName, /au moins 2 caractères/);
  }
  assert.throws(() => Student.create({ firstName: 'Yassine2', lastName: 'Alaoui' }), ValidationError);
});

test('un étudiant est immuable', () => {
  const student = Student.create({ firstName: 'Omar', lastName: 'Bennani' });
  assert.throws(() => { student.firstName = 'Autre'; }, TypeError);
});

test('ProfileService conserve la date de création lors d’une modification', () => {
  const stores = inMemoryStores();
  const service = new ProfileService(stores.students);
  assert.equal(service.hasProfile(), false);
  const first = service.saveProfile({ firstName: 'Omar', lastName: 'Bennani' });
  const updated = service.saveProfile({ firstName: 'Omar', lastName: 'Tazi' });
  assert.equal(updated.createdAt, first.createdAt);
  assert.equal(service.currentStudent().lastName, 'Tazi');
});
