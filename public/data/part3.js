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
        body: 'Use <code>panic!</code> only when a program encounters an unrecoverable bug or invalid invariant. For expected failures (missing files, bad input, network errors), return <code>Result&lt;T, E&gt;</code>.'
      },
      {
        heading: 'Propagating Errors with ?',
        body: 'The <code>?</code> operator unwraps an <code>Ok</code> value or returns the <code>Err</code> early from the current function (converting the error type via <code>From</code> if needed). It turns nested <code>match</code> pyramids into flat, readable code.',
        code: 'fn parse_positive(s: &str) -> Result<u32, String> {\n    let n: i32 = s.trim().parse().map_err(|e| format!("{e}"))?;\n    if n <= 0 {\n        return Err("number must be positive".to_string());\n    }\n    Ok(n as u32)\n}'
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
        body: 'Generics (<code>fn largest&lt;T: PartialOrd&gt;(list: &amp;[T]) -&gt; &amp;T</code>) let you write type-independent algorithms. Rust performs <strong>monomorphization</strong> at compile time, generating specialized machine code for each concrete type with zero runtime overhead.'
      },
      {
        heading: 'Traits: Shared Behavior',
        body: 'Traits define capabilities (like interfaces in other languages). You can constrain generic types using trait bounds (<code>T: Display + Clone</code>) or <code>where</code> clauses, and even provide default method implementations.'
      },
      {
        heading: 'Lifetimes: Preventing Dangling References',
        body: 'Lifetime annotations like <code>\'a</code> do <em>not</em> change how long values live — they describe the relationship between input and output reference lifetimes so the borrow checker can prove references stay valid.',
        code: 'fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str {\n    if x.len() >= y.len() { x } else { y }\n}'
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
      instructions: 'Add lifetime parameter `\'a` linking both input slices to the returned slice.',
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
    }
}
`,
      errorTips: {
        E0106: 'Missing lifetime specifier! Link the input and output references with `\'a`.'
      }
    }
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
        heading: 'Built-In Test Harness',
        body: 'Rust has first-class testing built into <code>cargo test</code>. Mark functions with <code>#[test]</code> inside a <code>#[cfg(test)] mod tests</code> block so test code is excluded from normal release builds.'
      },
      {
        heading: 'Assertions & Expected Panics',
        body: 'Use <code>assert!</code>, <code>assert_eq!</code>, and <code>assert_ne!</code> to verify behavior. For error paths that must panic, annotate with <code>#[should_panic(expected = "...")]</code>.',
        code: '#[test]\n#[should_panic(expected = "greater than 100")]\nfn rejects_large_guess() {\n    Guess::new(200);\n}'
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
        body: 'In idiomatic Rust CLIs (like <em>minigrep</em> from The Book), keep <code>main.rs</code> tiny: parse args into a <code>Config</code> struct, call <code>run(config)</code> in <code>lib.rs</code>, print errors to <code>stderr</code> via <code>eprintln!</code>, and exit with a non-zero status code.'
      },
      {
        heading: 'Writing Testable Core Logic',
        body: 'Pure functions like <code>search&lt;\'a&gt;(query: &amp;str, contents: &amp;\'a str) -&gt; Vec&lt;&amp;\'a str&gt;</code> require no filesystem access, making them trivial to test with TDD.',
        code: 'fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str> {\n    contents.lines().filter(|l| l.contains(query)).collect()\n}'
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
