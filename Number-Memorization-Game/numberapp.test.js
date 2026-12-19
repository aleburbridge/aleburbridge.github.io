const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const game = { document: { getElementById: () => ({}) } };
vm.runInNewContext(fs.readFileSync(__dirname + "/numberapp.js", "utf8"), game);

function canGenerate(sequence) {
    const prefix = [];
    for (const digit of Array.from(sequence, Number)) {
        if (!game.availableDigits(prefix).includes(digit)) return false;
        prefix.push(digit);
    }
    return true;
}

test("all ten digits can start a round, including zero and nine", () => {
    assert.equal(game.availableDigits([]).join(""), "0123456789");
    assert.ok(canGenerate("0582740"));
});

test("no digit repeats within six positions or forms a recently used pair", () => {
    for (const sequence of ["058258", "99", "1212", "058270", "05827405"]) {
        assert.ok(!canGenerate(sequence), sequence);
    }
});

test("three-digit runs are excluded, including skips and wraparound", () => {
    for (const sequence of ["123", "987", "357", "864", "369", "890", "109"]) {
        assert.ok(!canGenerate(sequence), sequence);
    }
});

test("long rounds retain multiple choices and keep the rules across boundaries", () => {
    const sequence = [];
    for (let i = 0; i < 1000; i++) {
        const choices = game.availableDigits(sequence);
        assert.ok(choices.length >= 3);
        for (const digit of choices) {
            assert.ok(!sequence.slice(-5).includes(digit));
            const pair = sequence.slice(-1).concat(digit).join("");
            assert.ok(!sequence.slice(-10).join("").includes(pair));
        }
        sequence.push(choices[i % choices.length]);
    }
});
