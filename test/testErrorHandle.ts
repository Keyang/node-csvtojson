import {Converter} from "../src/Converter";
import CSVError from "../src/CSVError";
var assert = require("assert");
var fs = require("fs");

describe("Converter error handling", function() {
  it("should handle quote not closed", function(done) {
    var rs = fs.createReadStream(__dirname + "/data/dataWithUnclosedQuotes");
    var conv = new Converter({});
    conv.on("error", function(err:CSVError) {
      assert(err.err === "unclosed_quote");
      done();
    });
    rs.pipe(conv);
  });
 

  it ("should handle column number mismatched error", function(done) {
    var rs = fs.createReadStream(__dirname + "/data/dataWithMismatchedColumn");
    var conv = new Converter({
      checkColumn:true
    });
    var tested = false;
    conv.on("error", function(err:CSVError) {
      if (tested === false) {
        assert(err.err === "column_mismatched");
        tested = true;
        // done();
      }
    });
    conv.on('done',function() {
      assert(tested);
      done();
    });
    rs.pipe(conv);
  });

  it("should treat quote not closed as column_mismatched when alwaysSplitAtEOL is true", function(done) {
    var rs = fs.createReadStream(__dirname + "/data/dataWithUnclosedQuotes");
    var conv = new Converter({
      checkColumn:true,
      alwaysSplitAtEOL:true,
    });
    var tested = false;
    conv.on("error", function(err:CSVError) {
      if (tested === false) {
        assert(err.err === "column_mismatched");
        tested = true;
      }
    });
    conv.on('done',function() {
      assert(tested);
      done();
    });
    rs.pipe(conv);
  });

  it("should reject the conversion promise with the original column parser error", function() {
    const reason = new Error("unknown category");
    const conv = new Converter({ colParser: { category: () => { throw reason; } } });
    return Promise.resolve(conv.fromString("category\nblue\n")).then(
      () => assert.fail("conversion unexpectedly fulfilled"),
      (err) => assert.strictEqual(err, reason)
    );
  });

  it("should reject the conversion promise on a checked column-count mismatch", function() {
    const conv = new Converter({ checkColumn: true });
    return Promise.resolve(conv.fromString("name,count\nblue,1\ngreen,2,3\n")).then(
      () => assert.fail("conversion unexpectedly fulfilled"),
      (err) => assert.strictEqual(err.err, "column_mismatched")
    );
  });
});
