window.LEARN_RUST_PARTS = window.LEARN_RUST_PARTS || {};
window.LEARN_RUST_PARTS.part3 = [
  {
    id: 9,
    part: 3,
    partTitle: 'Reliability & Abstraction',
    title: 'Error Handling',
    subtitle: 'Unrecoverable panic!, recoverable Result, and the ? operator',
    duration: '20 min',
    tags: ['Result', 'panic!', '?', 'From'],
    sections: [
      {
        heading: 'Recoverable vs. Unrecoverable Errors',
        body: 'Rust splits errors into two clear categories:<br>• <strong>Unrecoverable errors (<code>panic!</code>)</strong> — bugs or broken invariants (like out-of-bounds indexing) where execution cannot safely continue.<br>• <strong>Recoverable errors (<code>Result&lt;T, E&gt;</code>)</strong> — expected failures (missing files, invalid input, network drops) that callers should inspect and handle.'
      },
      {
        heading: 'unwrap() vs. expect()',
        body: 'When prototyping or when you can prove an operation cannot fail, <code>.unwrap()</code> extracts the <code>Ok</code> value or panics with a generic message. Prefer <strong><code>.expect("clear reason")</code></strong> over <code>.unwrap()</code> because it documents your invariant and prints your custom message if the assumption ever breaks.',
        code: 'let port: u16 = "8080".parse().expect("hardcoded port must be valid");'
      },
      {
        heading: 'Propagating Errors with ? and map_err',
        body: 'The <strong><code>?</code> operator</strong> eliminates nested <code>match</code> pyramids. On <code>Ok(v)</code> it unwraps to <code>v</code>; on <code>Err(e)</code> it returns <code>Err(e.into())</code> early from the enclosing function (converting error types via the <code>From</code> trait if implemented). When the error types do not implement <code>From</code>, convert them explicitly with <strong><code>.map_err(...)</code></strong> before applying <code>?</code>.',
        code: 'fn parse_positive(s: &str) -> Result<u32, String> {\n    let n: i32 = s.trim().parse().map_err(|e| format!("{e}"))?;\n    if n <= 0 {\n        return Err("number must be positive".to_string());\n    }\n    Ok(n as u32)\n}',
        callout: { type: 'tip', text: 'The <code>?</code> operator also works inside functions returning <strong><code>Option&lt;T&gt;</code></strong>: on <code>Some(v)</code> it yields <code>v</code>, and on <code>None</code> it returns <code>None</code> early.' }
      },
      {
        heading: 'When to Panic vs. Return Result',
        body: 'In production libraries, default to returning <code>Result&lt;T, E&gt;</code> so callers decide how to recover. Reserve <code>panic!</code> for truly impossible states, broken invariants inside tests/prototypes, or contracts where continuing could corrupt data. Using custom error enums (or traits like <code>std::error::Error</code>) lets callers match specific failure cases cleanly.'
      }
    ],
    quiz: [
      {
        q: 'What does the `?` operator do when applied to an `Err(e)` value inside a function returning `Result`?',
        options: ['It panics with the error message', 'It logs the error and continues', 'It returns `Err(e.into())` early from the function', 'It converts the error into None'],
        answer: 2,
        explain: 'The ? operator propagates the error early (using From::from to convert types if necessary).'
      },
      {
        q: 'Which method provides a clearer panic message than .unwrap() when prototyping?',
        options: ['.assert()', '.expect("reason")', '.try_unwrap()', '.fail("reason")'],
        answer: 1,
        explain: 'expect() documents the invariant and shows your custom context message if it panics.'
      },
      {
        q: 'Can the `?` operator also be used inside functions returning `Option<T>`?',
        options: ['Yes, returning None early on None', 'No, only with Result', 'Only inside main()', 'Only with nightly Rust'],
        answer: 0,
        explain: '? works on Option<T> as well as Result<T, E>.'
      }
    ],
    exercise: {
      id: 'ex09_errors',
      title: 'errors2: Propagate with ? and Validate',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Implement `parse_and_double` returning `Result<u32, String>`.',
      instructions: 'Parse `input` as `i32` (mapping parse errors to `String`), reject negative numbers with an `Err`, and otherwise return `Ok((n * 2) as u32)`.',
      starterCode: `fn parse_and_double(input: &str) -> Result<u32, String> {
    // TODO: Parse input, handle errors, reject negatives
    Err("not implemented".to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_and_double() {
        assert_eq!(parse_and_double("21"), Ok(42));
        assert_eq!(parse_and_double(" 5 "), Ok(10));
        assert_eq!(parse_and_double("0"), Ok(0));
        assert!(parse_and_double("-3").is_err());
        assert!(parse_and_double("abc").is_err());
    }
}
`,
      hints: [
        'Use `let n: i32 = input.trim().parse().map_err(|e| format!("{e}"))?;`.',
        'Check `if n < 0 { return Err("negative".into()); }` then return `Ok((n * 2) as u32)`.'
      ],
      solution: `fn parse_and_double(input: &str) -> Result<u32, String> {
    let n: i32 = input.trim().parse().map_err(|e| format!("{e}"))?;
    if n < 0 {
        return Err("number must be non-negative".to_string());
    }
    Ok((n * 2) as u32)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_and_double() {
        assert_eq!(parse_and_double("21"), Ok(42));
        assert_eq!(parse_and_double(" 5 "), Ok(10));
        assert_eq!(parse_and_double("0"), Ok(0));
        assert!(parse_and_double("-3").is_err());
        assert!(parse_and_double("abc").is_err());
    }
}
`,
      errorTips: {
        E0277: 'Use `.map_err(|e| format!("{e}"))?` to convert `ParseIntError` into `String`.'
      }
    }
  },
  {
    id: 10,
    part: 3,
    partTitle: 'Reliability & Abstraction',
    title: 'Generic Types, Traits, and Lifetimes',
    subtitle: 'Reusable code with zero runtime cost and explicit borrow scopes',
    duration: '30 min',
    tags: ['generics', 'trait', 'lifetimes', 'impl Trait'],
    sections: [
      {
        heading: 'Generics & Monomorphization',
        body: 'Generics let you write reusable structs, enums, and functions over placeholder types like <code>T</code> (for example, <code>Option&lt;T&gt;</code> and <code>Result&lt;T, E&gt;</code>). Crucially, generics carry <strong>zero runtime performance cost</strong>: Rust performs <strong>monomorphization</strong> at compile time, generating concrete machine code for each specific type you actually use.',
        code: 'fn largest<T: PartialOrd>(list: &[T]) -> &T {\n    let mut best = &list[0];\n    for item in list {\n        if item > best { best = item; }\n    }\n    best\n}'
      },
      {
        heading: 'Traits: Shared Behavior, Defaults & Bounds',
        body: 'A <strong>trait</strong> defines shared behavior (similar to an interface) and can include <strong>default method implementations</strong> that types may inherit or override. You can constrain generic types with <strong>trait bounds</strong> — such as <code>T: PartialOrd</code> to enable <code>&gt;</code>/<code>&lt;</code> comparisons, or <code>T: Display + Clone</code> — using inline bounds, <code>impl Trait</code> shorthand, or a <code>where</code> clause. Standard traits like <code>Display</code>, <code>Default</code>, and <code>From</code>/<code>Into</code> power ergonomic conversions and formatting across the ecosystem.',
        code: 'trait Summary {\n    fn summarize(&self) -> String {\n        String::from("(Read more...)") // default impl\n    }\n}\n\nfn notify(item: &impl Summary) {\n    println!("Breaking: {}", item.summarize());\n}'
      },
      {
        heading: 'Lifetimes: Relating Borrow Scopes & Elision Rules',
        body: 'Every reference in Rust has a lifetime — the scope for which it is valid. Structs holding references must declare them explicitly (<code>struct Excerpt&lt;\'a&gt; { part: &amp;\'a str }</code>). For functions, three <strong>lifetime elision rules</strong> let the compiler infer lifetimes in common cases: (1) each input reference gets its own lifetime, (2) if there is exactly one input lifetime, it is assigned to all output lifetimes, and (3) if a method takes <code>&amp;self</code> or <code>&amp;mut self</code>, its lifetime is assigned to all outputs. When ambiguity remains, annotate explicitly with <code>\'a</code>.',
        code: 'fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str {\n    if x.len() >= y.len() { x } else { y }\n}',
        callout: { type: 'important', text: 'The special lifetime <code>\'static</code> means a reference can live for the entire duration of the program (for example, string literals baked into the binary).' }
      }
    ],
    quiz: [
      {
        q: 'What runtime performance cost do Rust generics incur compared to hand-written duplicate functions?',
        options: ['Dynamic dispatch overhead on every call', 'Zero — Rust monomorphizes generics at compile time', 'Extra heap allocations', 'Garbage collection pauses'],
        answer: 1,
        explain: 'Monomorphization compiles specialized versions for each concrete type used.'
      },
      {
        q: 'What does a lifetime annotation like \'a in fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str do?',
        options: ['Extends the lifetime of the shorter string', 'Allocates the return value on the heap', 'Tells the compiler the returned reference is valid as long as both inputs are valid', 'Disables the borrow checker'],
        answer: 2,
        explain: 'Lifetimes relate borrow scopes to guarantee no dangling references; they never alter runtime lifetimes.'
      },
      {
        q: 'Which trait bound is required to compare two generic values using the `>` operator?',
        options: ['Eq', 'PartialOrd', 'Copy', 'Display'],
        answer: 1,
        explain: 'PartialOrd provides <, <=, >, and >= comparisons.'
      }
    ],
    exercise: {
      id: 'ex10_lifetimes',
      title: 'lifetimes1: Annotate longest()',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Fix the missing lifetime specifier in `longest` so the borrow checker is happy.',
      instructions: 'Add lifetime parameter `\'a` linking both input slices to the returned slice. Return `x` if both slices have the same length.',
      starterCode: `// TODO: Add lifetime annotations
fn longest(x: &str, y: &str) -> &str {
    if x.len() >= y.len() {
        x
    } else {
        y
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_longest() {
        let a = String::from("rust");
        let b = "cargo";
        assert_eq!(longest(a.as_str(), b), "cargo");
        assert_eq!(longest("alpha", "beta"), "alpha");
        assert_eq!(longest("first", "other"), "first");
    }
}
`,
      hints: [
        'Declare `<\'a>` right after the function name: `fn longest<\'a>(...)`.',
        'Annotate both parameters and the return type as `&\'a str`.'
      ],
      solution: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() {
        x
    } else {
        y
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_longest() {
        let a = String::from("rust");
        let b = "cargo";
        assert_eq!(longest(a.as_str(), b), "cargo");
        assert_eq!(longest("alpha", "beta"), "alpha");
        assert_eq!(longest("first", "other"), "first");
    }
}
`,
      errorTips: {
        E0106: 'Missing lifetime specifier! Link the input and output references with `\'a`.'
      }
    },
    extraExercises: [
      {
        id: 'ex10_traits',
        title: 'traits1: Default Method & Trait Bound',
        difficulty: 'Medium',
        mode: 'test',
        prompt: 'Implement `Summary` for `Article` and use the default `headline` method on `Note`.',
        instructions: 'Override `headline` for `Article` to return `self.title`, and keep the default impl for `Note`.',
        starterCode: `trait Summary {
    fn headline(&self) -> String {
        String::from("Untitled note")
    }
}

struct Article {
    title: String,
}

struct Note;

// TODO: Implement Summary for Article (returning self.title.clone()) and Note (using default)

fn preview(item: &impl Summary) -> String {
    format!("Read: {}", item.headline())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_summary() {
        let a = Article { title: String::from("Rust 2023") };
        let n = Note;
        assert_eq!(preview(&a), "Read: Rust 2023");
        assert_eq!(preview(&n), "Read: Untitled note");
    }
}
`,
        hints: [
          'For Article: `impl Summary for Article { fn headline(&self) -> String { self.title.clone() } }`.',
          'For Note: `impl Summary for Note {}` uses the default implementation.'
        ],
        solution: `trait Summary {
    fn headline(&self) -> String {
        String::from("Untitled note")
    }
}

struct Article {
    title: String,
}

struct Note;

impl Summary for Article {
    fn headline(&self) -> String {
        self.title.clone()
    }
}

impl Summary for Note {}

fn preview(item: &impl Summary) -> String {
    format!("Read: {}", item.headline())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_summary() {
        let a = Article { title: String::from("Rust 2023") };
        let n = Note;
        assert_eq!(preview(&a), "Read: Rust 2023");
        assert_eq!(preview(&n), "Read: Untitled note");
    }
}
`,
        errorTips: {
          E0277: 'Make sure both `Article` and `Note` implement `Summary`.'
        }
      }
    ]
  },
  {
    id: 11,
    part: 3,
    partTitle: 'Reliability & Abstraction',
    title: 'Writing Automated Tests',
    subtitle: '#[test], assertions, should_panic, and test organization',
    duration: '15 min',
    tags: ['#[test]', 'assert_eq!', 'should_panic', 'cfg(test)'],
    sections: [
      {
        heading: 'Built-In Test Harness & #[cfg(test)]',
        body: 'Rust includes a full test runner via <code>cargo test</code>. Unit tests live alongside your code inside a module marked <strong><code>#[cfg(test)]</code></strong>, which tells <code>rustc</code> to compile that module <em>only</em> when running tests — keeping test code out of normal release binaries. Individual test functions are marked with <code>#[test]</code>. Integration tests live in a top-level <code>tests/</code> directory and only call your public API.'
      },
      {
        heading: 'Assertions & Expected Panics',
        body: 'Use <code>assert!(cond)</code> for boolean checks, <strong><code>assert_eq!(left, right)</code></strong> when you want both values printed on mismatch, and <code>assert_ne!(a, b)</code> for inequality. To test error paths that must panic, annotate the test with <code>#[should_panic(expected = "...")]</code> to verify the panic message contains that substring.',
        code: '#[test]\n#[should_panic(expected = "greater than 100")]\nfn rejects_large_guess() {\n    Guess::new(200);\n}'
      },
      {
        heading: 'Returning Result<(), E> from Tests',
        body: 'A <code>#[test]</code> function does not have to return <code>()</code> and panic on failure. It can also return <strong><code>Result&lt;(), E&gt;</code></strong>: returning <code>Ok(())</code> passes the test, returning <code>Err(e)</code> fails it, and you can use the <code>?</code> operator right inside the test body.',
        code: '#[test]\nfn parses_valid_number() -> Result<(), String> {\n    let n: i32 = "42".parse().map_err(|e| format!("{e}"))?;\n    assert_eq!(n, 42);\n    Ok(())\n}'
      },
      {
        heading: 'Running & Filtering Tests',
        body: 'By default, <code>cargo test</code> runs tests in parallel and captures output from passing tests. Useful flags include <code>cargo test name_part</code> (filter by name), <code>cargo test -- --show-output</code> (print stdout even on pass), and <code>cargo test -- --test-threads=1</code> (run sequentially when sharing state). You can mark slow tests with <code>#[ignore]</code> and run them on demand via <code>cargo test -- --ignored</code>.'
      }
    ],
    quiz: [
      {
        q: 'Why do unit test modules carry the #[cfg(test)] attribute?',
        options: ['To run tests in parallel', 'So they are only compiled during testing, not release builds', 'To enable assert_eq!', 'To suppress compiler warnings'],
        answer: 1,
        explain: '#[cfg(test)] tells rustc to compile the module only when running tests.'
      },
      {
        q: 'Which assertion prints both left and right values when a test fails?',
        options: ['assert!(a == b)', 'assert_eq!(a, b)', 'check!(a, b)', 'expect_eq!(a, b)'],
        answer: 1,
        explain: 'assert_eq! displays both the left and right values on mismatch, making debugging easier.'
      },
      {
        q: 'Can a #[test] function return Result<(), E> instead of panicking?',
        options: ['Yes, returning Err fails the test and enables using ? inside tests', 'No, tests must return ()', 'Only in integration tests', 'Only with #[should_panic]'],
        answer: 0,
        explain: 'Returning Result allows concise ? usage in tests.'
      }
    ],
    exercise: {
      id: 'ex11_tests',
      title: 'tests2: Assert Equality & Expected Panic',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Fix the unit tests so they accurately verify `divide` (including division by zero).',
      instructions: 'Use `assert_eq!` for the normal case and `#[should_panic]` for dividing by zero.',
      starterCode: `fn divide(a: i32, b: i32) -> i32 {
    if b == 0 {
        panic!("cannot divide by zero");
    }
    a / b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_divide_ok() {
        // TODO: Fix expected value
        assert_eq!(divide(20, 4), 4);
    }

    #[test]
    // TODO: Add attribute expecting panic with message "cannot divide by zero"
    fn test_divide_by_zero() {
        divide(10, 0);
    }
}
`,
      hints: [
        '20 / 4 is 5.',
        'Add `#[should_panic(expected = "cannot divide by zero")]` above `fn test_divide_by_zero()`.'
      ],
      solution: `fn divide(a: i32, b: i32) -> i32 {
    if b == 0 {
        panic!("cannot divide by zero");
    }
    a / b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_divide_ok() {
        assert_eq!(divide(20, 4), 5);
    }

    #[test]
    #[should_panic(expected = "cannot divide by zero")]
    fn test_divide_by_zero() {
        divide(10, 0);
    }
}
`,
      errorTips: {}
    }
  },
  {
    id: 12,
    part: 3,
    partTitle: 'Reliability & Abstraction',
    title: 'An I/O Project: Building a CLI Tool',
    subtitle: 'minigrep architecture: Config, separation of concerns, and search()',
    duration: '25 min',
    tags: ['CLI', 'Config', 'Result', 'TDD'],
    sections: [
      {
        heading: 'Separating main.rs and lib.rs',
        body: 'In idiomatic Rust CLIs (like <em>minigrep</em> from <em>The Book</em>), keep <code>src/main.rs</code> thin so it only handles process plumbing:<br>• Parse command-line arguments from <code>std::env::args()</code> into a <code>Config</code> struct (plus optional flags from environment variables via <code>std::env::var</code>).<br>• Call <code>minigrep::run(config)</code> in <code>src/lib.rs</code>, where core logic is directly unit-testable and reusable.<br>• Write errors to <strong><code>stderr</code> via <code>eprintln!</code></strong> (keeping piped <code>stdout</code> clean) and exit with <code>std::process::exit(1)</code>.'
      },
      {
        heading: 'Writing Testable Core Logic with TDD',
        body: 'By keeping file I/O (<code>fs::read_to_string</code>) separate from text matching, functions like <code>search&lt;\'a&gt;(query: &amp;str, contents: &amp;\'a str) -&gt; Vec&lt;&amp;\'a str&gt;</code> are completely pure and trivial to drive with unit tests. Note the lifetime <code>\'a</code>: every returned line slice borrows directly from <code>contents</code>, not <code>query</code>.',
        code: 'fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str> {\n    contents.lines().filter(|l| l.contains(query)).collect()\n}',
        callout: { type: 'tip', text: 'For case-insensitive matching, call <code>query.to_lowercase()</code> once before iterating, then compare against <code>line.to_lowercase().contains(&amp;query)</code>.' }
      },
      {
        heading: 'Environment Variables & Struct Constructors',
        body: 'Rather than scattering argument parsing inside <code>main()</code>, define a <code>Config::build(args)</code> associated function that returns <code>Result&lt;Config, &amp;\'static str&gt;</code>. Read optional configuration flags like <code>IGNORE_CASE</code> with <code>std::env::var("IGNORE_CASE").is_ok()</code> so users can toggle behavior without changing CLI arguments.',
        code: 'let ignore_case = std::env::var("IGNORE_CASE").is_ok();\n\n// Usage:\n// IGNORE_CASE=1 cargo run -- rust poem.txt'
      }
    ],
    quiz: [
      {
        q: 'Where should CLI error messages normally be written so piped stdout stays clean?',
        options: ['stdout via println!', 'stderr via eprintln!', 'A temporary file', 'Panicked directly'],
        answer: 1,
        explain: 'eprintln! writes to standard error, keeping standard output clean for piping.'
      },
      {
        q: 'Why does minigrep put core logic into lib.rs instead of keeping everything inside main.rs?',
        options: ['main.rs cannot use structs', 'Library functions are directly unit-testable and reusable', 'lib.rs compiles faster', 'main.rs cannot return errors'],
        answer: 1,
        explain: 'Separating concerns keeps binary glue minimal and core logic easy to test.'
      },
      {
        q: 'Which lifetime connects the returned lines in `search` to `contents`?',
        options: ['The lifetime of query', 'The lifetime of contents', '\'static', 'No lifetime is needed'],
        answer: 1,
        explain: 'Each returned &str slice borrows directly from `contents`.'
      }
    ],
    exercise: {
      id: 'ex12_minigrep',
      title: 'minigrep1: Implement Case-Sensitive & Insensitive Search',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Implement `search` and `search_case_insensitive` for our mini CLI grep tool.',
      instructions: 'Return every line in `contents` containing `query` (respecting case in `search`, ignoring case in `search_case_insensitive`).',
      starterCode: `fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    // TODO: Return matching lines
    vec![]
}

fn search_case_insensitive<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    // TODO: Match ignoring ASCII/Unicode case
    vec![]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_search() {
        let contents = "Rust:\nsafe, fast, productive.\nPick three.\nTrust me.";
        assert_eq!(search("duct", contents), vec!["safe, fast, productive."]);
        assert!(search("RUST", contents).is_empty());
        assert_eq!(
            search_case_insensitive("rUsT", contents),
            vec!["Rust:", "Trust me."]
        );
    }
}
`,
      hints: [
        'In `search`, iterate with `contents.lines().filter(|line| line.contains(query)).collect()`.',
        'In `search_case_insensitive`, lowercase `query` once outside the loop and compare against `line.to_lowercase()`.'
      ],
      solution: `fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    contents
        .lines()
        .filter(|line| line.contains(query))
        .collect()
}

fn search_case_insensitive<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let query = query.to_lowercase();
    contents
        .lines()
        .filter(|line| line.to_lowercase().contains(&query))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_search() {
        let contents = "Rust:\nsafe, fast, productive.\nPick three.\nTrust me.";
        assert_eq!(search("duct", contents), vec!["safe, fast, productive."]);
        assert!(search("RUST", contents).is_empty());
        assert_eq!(
            search_case_insensitive("rUsT", contents),
            vec!["Rust:", "Trust me."]
        );
    }
}
`,
      errorTips: {}
    }
  }
];
