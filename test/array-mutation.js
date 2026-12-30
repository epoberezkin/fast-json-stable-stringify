'use strict';

var test = require('tape');
var stringify = require('../');

function check(name, createArray, expected) {
    test(name, function (t) {
        t.plan(2);
        t.equal(JSON.stringify(createArray()), expected, 'native JSON output');
        t.equal(stringify(createArray()), expected, 'stable JSON output');
    });
}

check('ignore elements appended by toJSON', function () {
    var array = [{ toJSON: function () {
        array.push(3);
        return 1;
    } }, 2];
    return array;
}, '[1,2]');

check('retain positions removed by toJSON', function () {
    var array = [{ toJSON: function () {
        array.length = 1;
        return 1;
    } }, 2, 3];
    return array;
}, '[1,null,null]');

check('ignore elements appended by a getter', function () {
    var array = [1, 2];
    Object.defineProperty(array, '0', { get: function () {
        array.push(3);
        return 1;
    } });
    return array;
}, '[1,2]');

check('retain positions removed by a getter in a nested array', function () {
    var array = [1, 2, 3];
    Object.defineProperty(array, '0', { get: function () {
        array.length = 1;
        return 1;
    } });
    return [array];
}, '[[1,null,null]]');

check('read updated values within the original length', function () {
    var array = [{ toJSON: function () {
        array[1] = 4;
        return 1;
    } }, 2];
    return array;
}, '[1,4]');
