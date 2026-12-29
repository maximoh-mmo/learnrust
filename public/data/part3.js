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
        body: 'Rust splits errors into two explicit categories: <strong>unrecoverable</strong> bugs that stop the program with <code>panic!</code>, and <strong>recoverable</strong> failures returned as <code>Result&lt;T, E&gt;</code>.',
        points: [
          '<strong><code>panic!("msg")</code>:</strong> Immediately stops execution when a bug or broken invariant makes continuing unsafe.',
          '<strong><code>Result&lt;T, E&gt;</code>:</strong> An enum (<code>Ok(T)</code> or <code>Err(E)</code>) for expected failures like missing files or bad user input.',
          '<strong>No hidden exceptions:</strong> Any function that can fail announces it right in its return type.'
        ],
        code: 'fn safe_divide(a: f64, b: f64) -> Result<f64, &\'static str> {\n    if b == 0.0 {\n        Err("cannot divide by zero")\n    } else {\n        Ok(a / b)\n    }\n}',
        beginner: {
          title: 'Why doesn’t Rust have try/catch exceptions?',
          body: 'With exceptions, it’s easy to forget that a helper function can throw and crash your app in production. Returning <code>Result</code> makes failure paths impossible to miss — the compiler reminds you to handle them.'
        }
      },
      {
        heading: 'Quick Prototyping: unwrap() vs. expect()',
        body: 'When prototyping or when failure is genuinely impossible, <code>.expect("reason")</code> unwraps <code>Ok</code> or panics with your custom message.',
        points: [
          '<strong><code>.unwrap()</code>:</strong> Returns the inner <code>Ok</code> value or panics with a generic message.',
          '<strong><code>.expect("why")</code>:</strong> Preferred over <code>unwrap()</code> because it explains <em>why</em> you expected success if it ever panics.',
          '<strong>Avoid in user-facing inputs:</strong> Never <code>unwrap()</code> untrusted input — return <code>Result</code> or handle <code>Err</code> cleanly.'
        ],
        code: 'let port: u16 = "8080".parse().expect("hardcoded port must be valid");\nprintln!("Listening on port {port}");',
        beginner: {
          title: 'Is using .expect() bad?',
          body: 'Not when learning, writing tests, or parsing a hardcoded constant you control! Just avoid calling <code>.unwrap()</code> or <code>.expect()</code> on text typed by a user or data read from the network.'
        }
      },
      {
        heading: 'Handling Result with match & Fallback Methods',
        body: 'Use <code>match</code> to inspect both <code>Ok</code> and <code>Err</code>, or use short combinators like <code>.unwrap_or(...)</code> and <code>.unwrap_or_else(...)</code> for defaults.',
        points: [
          '<strong><code>match</code>:</strong> Gives full control over recovery, logging, or retry behavior.',
          '<strong><code>.unwrap_or(default)</code>:</strong> Uses a fallback value on <code>Err</code> without writing a full <code>match</code>.',
          '<strong><code>.is_ok()</code> / <code>.is_err()</code>:</strong> Handy boolean checks (especially in unit tests).'
        ],
        code: 'let parsed: i32 = "not_a_num".parse().unwrap_or(0); // falls back to 0\n\nmatch "42".parse::<i32>() {\n    Ok(n) => println!("Parsed {n}"),\n    Err(e) => println!("Invalid number: {e}"),\n}',
        beginner: {
          title: 'You can even match specific kinds of errors',
          body: 'When working with files (<code>std::fs::File::open</code>), you can match on <code>err.kind()</code> to create a missing file automatically while returning other errors (like permission denied) to the caller.'
        }
      },
      {
        heading: 'Propagating Errors with ? and map_err',
        body: 'The <strong><code>?</code> operator</strong> unwraps <code>Ok(v)</code> or returns <code>Err(e.into())</code> early from the function, eliminating nested <code>match</code> pyramids.',
        points: [
          '<strong>On <code>Ok(v)</code>:</strong> Evaluates directly to <code>v</code> so execution continues.',
          '<strong>On <code>Err(e)</code>:</strong> Immediately returns <code>Err</code> from the enclosing function (converting error types via <code>From</code> if implemented).',
          '<strong><code>.map_err(...)</code>:</strong> Converts one error type into another (e.g. <code>ParseIntError</code> → <code>String</code>) right before <code>?</code>.'
        ],
        code: 'fn parse_positive(s: &str) -> Result<u32, String> {\n    let n: i32 = s.trim().parse().map_err(|e| format!("{e}"))?;\n    if n <= 0 {\n        return Err("number must be positive".to_string());\n    }\n    Ok(n as u32)\n}',
        beginner: {
          title: 'Read `?` as "unwrap this, or pass the error upstairs"',
          body: 'Think of <code>?</code> as a tiny shortcut for:<br><code>match expr { Ok(v) =&gt; v, Err(e) =&gt; return Err(e.into()) }</code>.<br>You can only use <code>?</code> inside a function whose return type is compatible (a <code>Result</code> or an <code>Option</code>).'
        },
        callout: { type: 'tip', text: 'The <code>?</code> operator also works inside functions returning <strong><code>Option&lt;T&gt;</code></strong>: on <code>Some(v)</code> it yields <code>v</code>, and on <code>None</code> it returns <code>None</code> early.' }
      },
      {
        heading: 'When to Panic vs. Return Result',
        body: 'Default to returning <code>Result&lt;T, E&gt;</code> in libraries and real apps so callers can decide how to recover, reserving <code>panic!</code> for broken invariants and tests.',
        points: [
          '<strong>Return <code>Result</code>:</strong> Missing files, invalid user input, network drops, parsing errors.',
          '<strong>Use <code>panic!</code>:</strong> Programmer bugs, impossible states, test assertions, or quick prototypes.',
          '<strong>Type-level safety:</strong> Custom types (like a validated <code>Guess(1..=100)</code> struct) prevent invalid values from spreading through your program.'
        ],
        code: 'pub struct Port(u16);\n\nimpl Port {\n    pub fn new(value: u16) -> Result<Self, &\'static str> {\n        if value == 0 { Err("port cannot be 0") } else { Ok(Self(value)) }\n    }\n}',
        beginner: {
          title: 'Notice how custom structs reduce error checks',
          body: 'If you validate a value once in <code>Port::new(...)</code> and keep its inner field private, every function taking a <code>Port</code> knows for sure it is valid — no repeated <code>if port == 0</code> checks everywhere!'
        }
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
      },
      {
        q: 'What does `.map_err(|e| format!("{e}"))` do before `?`?',
        options: ['Ignores all errors', 'Transforms the Err value into a String so it matches the function’s Result<T, String> return type', 'Panics immediately', 'Retries the operation'],
        answer: 1,
        explain: 'map_err converts the error variant without touching Ok values, making ? compatible with your function’s error type.'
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
    },
    extraExercises: [
      {
        id: 'ex09_option_q',
        title: 'errors3: Propagate Option with ?',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `last_char_of_first_line(text: &str) -> Option<char>` using the `?` operator.',
        instructions: 'Use `text.lines().next()?` to get the first line, then `.chars().last()` to get its last character.',
        starterCode: `fn last_char_of_first_line(text: &str) -> Option<char> {
    // TODO: Use ? with Option methods
    let _ = text;
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_last_char() {
        assert_eq!(last_char_of_first_line("Hello\nRust"), Some('o'));
        assert_eq!(last_char_of_first_line(""), None);
        assert_eq!(last_char_of_first_line("\nhi"), None);
    }
}
`,
        hints: [
          'Call `text.lines().next()?` to unwrap the first line (or return `None` early).',
          'Then chain `.chars().last()`.'
        ],
        solution: `fn last_char_of_first_line(text: &str) -> Option<char> {
    text.lines().next()?.chars().last()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_last_char() {
        assert_eq!(last_char_of_first_line("Hello\nRust"), Some('o'));
        assert_eq!(last_char_of_first_line(""), None);
        assert_eq!(last_char_of_first_line("\nhi"), None);
    }
}
`,
        errorTips: {}
      }
    ]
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
        heading: 'Generic Functions & Structs',
        body: '<strong>Generics</strong> let you write functions, structs, and enums once using placeholder types like <code>T</code> instead of duplicating code for <code>i32</code>, <code>f64</code>, and <code>String</code>.',
        points: [
          '<strong>Angle-bracket syntax:</strong> Declare type parameters right after the name: <code>struct Wrapper&lt;T&gt; { value: T }</code>.',
          '<strong>Already familiar:</strong> You have already used generics with <code>Option&lt;T&gt;</code>, <code>Result&lt;T, E&gt;</code>, and <code>Vec&lt;T&gt;</code>.',
          '<strong>Methods on generics:</strong> Write <code>impl&lt;T&gt; Wrapper&lt;T&gt; { ... }</code> so methods work for any <code>T</code>.'
        ],
        code: 'struct Point<T> {\n    x: T,\n    y: T,\n}\n\nimpl<T> Point<T> {\n    fn x(&self) -> &T {\n        &self.x\n    }\n}\n\nlet ints = Point { x: 5, y: 10 };\nlet floats = Point { x: 1.5, y: 4.2 };',
        beginner: {
          title: 'Why is `<T>` written twice in `impl<T> Point<T>`?',
          body: 'The first <code>&lt;T&gt;</code> after <code>impl</code> declares "I am introducing a generic placeholder named <code>T</code>." The second <code>&lt;T&gt;</code> in <code>Point&lt;T&gt;</code> uses it! Without the first one, Rust lets you write concrete methods just for one type, like <code>impl Point&lt;f64&gt;</code>.'
        }
      },
      {
        heading: 'Zero-Cost Monomorphization',
        body: 'Rust generics have <strong>zero runtime overhead</strong> because the compiler generates specialized machine code for every concrete type you actually use (<strong>monomorphization</strong>).',
        points: [
          '<strong>Compile-time expansion:</strong> Using <code>Option&lt;i32&gt;</code> and <code>Option&lt;f64&gt;</code> compiles down to two tailored, fast concrete types.',
          '<strong>No boxing required:</strong> Unlike some languages, generic values stay right on the stack with no extra heap allocations.'
        ],
        code: '// You write one generic function, and rustc generates fast versions\n// for each type you call it with (i32, char, etc.):\nfn largest<T: PartialOrd>(list: &[T]) -> &T {\n    let mut best = &list[0];\n    for item in list {\n        if item > best { best = item; }\n    }\n    best\n}',
        beginner: {
          title: 'Fast as hand-written code, clean as a template',
          body: 'Monomorphization simply means Rust does the copy-pasting for each type behind the scenes while compiling — so you get clean reusable code <em>and</em> full native speed.'
        }
      },
      {
        heading: 'Defining & Implementing Traits',
        body: 'A <strong>trait</strong> defines shared behavior (like an interface) that multiple types can implement, optionally with <strong>default method implementations</strong>.',
        points: [
          '<strong>Define:</strong> <code>trait Summary { fn summarize(&amp;self) -&gt; String; }</code>.',
          '<strong>Implement:</strong> <code>impl Summary for Article { ... }</code>.',
          '<strong>Default methods:</strong> Give a method a body inside the trait; types can keep it with an empty <code>impl Summary for Note {}</code> or override it.'
        ],
        code: 'trait Summary {\n    fn summarize(&self) -> String {\n        String::from("(Read more...)") // default implementation\n    }\n}\n\nstruct Article { title: String }\nstruct Note;\n\nimpl Summary for Article {\n    fn summarize(&self) -> String { self.title.clone() }\n}\nimpl Summary for Note {} // uses default!',
        beginner: {
          title: 'Traits vs. inheritance in OOP languages',
          body: 'Rust does not use class inheritance. Instead, you compose behavior with <strong>traits</strong> ("any type that can summarize itself" or "any type that can be compared with <code>&gt;</code>"). Even types from other libraries can gain your traits!'
        }
      },
      {
        heading: 'Trait Bounds, impl Trait & where Clauses',
        body: 'Use <strong>trait bounds</strong> to require that a generic type supports the operations your function needs (like <code>PartialOrd</code> for <code>&gt;</code> or <code>Display</code> for printing).',
        points: [
          '<strong><code>impl Trait</code> shorthand:</strong> Cleanest for simple parameters: <code>fn notify(item: &amp;impl Summary)</code>.',
          '<strong>Explicit generic bound:</strong> <code>fn notify&lt;T: Summary + Display&gt;(a: &amp;T, b: &amp;T)</code> forces both parameters to be the <em>exact same</em> type.',
          '<strong><code>where</code> clause:</strong> Moves long trait bounds onto a separate line so function signatures stay readable.'
        ],
        code: 'use std::fmt::Display;\n\n// Short form:\nfn notify(item: &impl Summary) {\n    println!("Breaking: {}", item.summarize());\n}\n\n// Readable `where` clause for multiple bounds:\nfn announce<T>(item: &T)\nwhere\n    T: Summary + Display,\n{\n    println!("{item}: {}", item.summarize());\n}',
        beginner: {
          title: 'Why did `fn largest<T>(list: &[T])` fail without `: PartialOrd`?',
          body: 'Because <code>T</code> could be <em>anything</em> — even a struct that has no concept of "greater than"! Adding <code>T: PartialOrd</code> tells Rust: "only allow types that know how to compare themselves with <code>&gt;</code>."'
        }
      },
      {
        heading: 'Understanding Lifetimes (\'a) Visually',
        body: 'A <strong>lifetime annotation</strong> (like <code>\'a</code>) tells the compiler how the borrow scopes of input and output references relate so a returned reference can never dangle.',
        points: [
          '<strong>Does NOT change runtime behavior:</strong> Lifetimes never extend how long data lives — they only describe relationships for the borrow checker.',
          '<strong>When needed:</strong> When a function takes multiple references and returns a reference, Rust needs to know which input it borrows from.',
          '<strong>Structs with references:</strong> A struct storing a reference must declare a lifetime: <code>struct Excerpt&lt;\'a&gt; { part: &amp;\'a str }</code>.'
        ],
        code: '// Both inputs and the returned slice share lifetime `\'a`:\n// the returned &str stays valid as long as BOTH x and y stay valid.\nfn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str {\n    if x.len() >= y.len() { x } else { y }\n}\n\nstruct Excerpt<\'a> {\n    part: &\'a str,\n}',
        beginner: {
          title: 'Read `\'a` simply as "the same scope"',
          body: 'Without <code>\'a</code> in <code>longest(x, y)</code>, the compiler doesn’t know whether the returned slice points into <code>x</code> or into <code>y</code> — so it can’t verify it won’t outlive its owner. Writing <code>&amp;\'a str</code> on both inputs and the output promises: "the returned slice lives no longer than the shorter of <code>x</code> and <code>y</code>."'
        }
      },
      {
        heading: 'Lifetime Elision Rules & \'static',
        body: 'You rarely have to write lifetimes by hand because Rust applies three predictable <strong>elision rules</strong> automatically — plus the special <code>\'static</code> lifetime for program-long data.',
        points: [
          '<strong>Rule 1:</strong> Every input reference parameter gets its own lifetime.',
          '<strong>Rule 2:</strong> If there is exactly one input lifetime, it is automatically assigned to all output references (e.g. <code>fn first_word(s: &amp;str) -&gt; &amp;str</code>).',
          '<strong>Rule 3:</strong> In methods taking <code>&amp;self</code> or <code>&amp;mut self</code>, <code>self</code>’s lifetime is assigned to all output references.'
        ],
        code: '// No lifetime needed (Rule 2: only one input reference!):\nfn first_byte(s: &str) -> &str {\n    &s[..1]\n}\n\n// `\'static` lives for the entire duration of the program:\nlet banner: &\'static str = "Welcome to Rust";',
        beginner: {
          title: 'Don’t add `\'static` just to silence a compiler error!',
          body: 'When beginners see a lifetime error, the compiler sometimes suggests <code>\'static</code>. Usually what you actually want is either a proper <code>\'a</code> annotation linking input to output, or returning an owned <code>String</code> instead of a borrowed <code>&amp;str</code>.'
        },
        callout: { type: 'important', text: '<code>\'static</code> means a reference can live for the entire program (such as string literals baked into the binary).' }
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
      },
      {
        q: 'Why does `fn first_word(s: &str) -> &str` NOT require an explicit `\'a` lifetime?',
        options: ['&str is always \'static', 'Lifetime elision Rule 2 assigns the single input lifetime to the output automatically', 'Slices bypass the borrow checker', 'Only structs need lifetimes'],
        answer: 1,
        explain: 'When there is exactly one input lifetime, Rust automatically gives that lifetime to the returned reference.'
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
      },
      {
        id: 'ex10_generics',
        title: 'generics1: Generic Wrapper Struct',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Make `Wrapper` generic over type `T` so it can wrap both `u32` and `&str` values.',
        instructions: 'Update `struct Wrapper` and its `impl` block to accept any type `T`.',
        starterCode: `// TODO: Make Wrapper generic over T
struct Wrapper {
    value: u32,
}

impl Wrapper {
    fn new(value: u32) -> Self {
        Self { value }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_generic_wrapper() {
        assert_eq!(Wrapper::new(42).value, 42);
        assert_eq!(Wrapper::new("Rust").value, "Rust");
    }
}
`,
        hints: [
          'Define `struct Wrapper<T> { value: T }`.',
          'Update the impl header to `impl<T> Wrapper<T>` and change `value: u32` to `value: T`.'
        ],
        solution: `struct Wrapper<T> {
    value: T,
}

impl<T> Wrapper<T> {
    fn new(value: T) -> Self {
        Self { value }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_generic_wrapper() {
        assert_eq!(Wrapper::new(42).value, 42);
        assert_eq!(Wrapper::new("Rust").value, "Rust");
    }
}
`,
        errorTips: {}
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
        body: 'Rust includes a zero-setup test runner via <code>cargo test</code>, with unit tests living right next to your code inside <code>#[cfg(test)]</code>.',
        points: [
          '<strong><code>#[test]</code>:</strong> Marks a function so <code>cargo test</code> runs it automatically.',
          '<strong><code>#[cfg(test)]</code>:</strong> Tells the compiler to build the test module <em>only</em> when testing — never bloating release binaries.',
          '<strong>Private access:</strong> Unit tests in the same file can test both public and private functions via <code>use super::*;</code>.'
        ],
        code: 'fn add(a: i32, b: i32) -> i32 { a + b }\n\n#[cfg(test)]\nmod tests {\n    use super::*;\n\n    #[test]\n    fn adds_two_numbers() {\n        assert_eq!(add(2, 3), 5);\n    }\n}',
        beginner: {
          title: 'What is `#[cfg(test)]`?',
          body: '<code>cfg</code> stands for "configuration". Putting <code>#[cfg(test)]</code> on <code>mod tests</code> means "only compile this module when running <code>cargo test</code>" — which keeps your regular <code>cargo build</code> fast and small.'
        }
      },
      {
        heading: 'Assertions: assert!, assert_eq!, and assert_ne!',
        body: 'Use built-in assertion macros to check conditions and print helpful diagnostic diffs when a test fails.',
        points: [
          '<strong><code>assert!(cond)</code>:</strong> Passes when <code>cond</code> is <code>true</code>.',
          '<strong><code>assert_eq!(left, right)</code>:</strong> Prints both values if they differ (requires <code>PartialEq + Debug</code>).',
          '<strong>Custom failure messages:</strong> Pass extra format args like <code>assert!(ok, "expected valid user: {name}")</code>.'
        ],
        code: 'assert!(2 + 2 == 4);\nassert_eq!("rust".len(), 4);\nassert_ne!(10, 20);\nassert!(true, "custom context message: {}", 42);',
        beginner: {
          title: 'Why prefer assert_eq!(a, b) over assert!(a == b)?',
          body: 'When <code>assert!(a == b)</code> fails, it only says "assertion failed". When <code>assert_eq!(a, b)</code> fails, it prints <code>left: 4, right: 5</code> so you immediately see what went wrong!'
        }
      },
      {
        heading: 'Testing Expected Panics (#[should_panic])',
        body: 'Annotate a test with <code>#[should_panic(expected = "...")]</code> to verify that invalid input triggers a panic with the expected error message.',
        points: [
          '<strong>Plain <code>#[should_panic]</code>:</strong> Passes if <em>any</em> panic occurs (can hide unrelated bugs!).',
          '<strong><code>expected = "..."</code>:</strong> Safer — checks that the panic message contains your substring.'
        ],
        code: '#[test]\n#[should_panic(expected = "greater than 100")]\nfn rejects_large_guess() {\n    Guess::new(200);\n}',
        beginner: {
          title: 'Why include `expected = "..."`?',
          body: 'Without <code>expected</code>, a test could accidentally panic from an array index bug on line 1 and still falsely "pass"! Checking the message ensures it panicked for the exact reason you intended.'
        }
      },
      {
        heading: 'Returning Result<(), E> from Tests',
        body: 'A <code>#[test]</code> function can return <code>Result&lt;(), E&gt;</code> instead of panicking, letting you use the <code>?</code> operator right inside tests.',
        points: [
          '<strong>Pass vs. fail:</strong> Returning <code>Ok(())</code> passes the test; returning <code>Err(e)</code> fails it and prints <code>e</code>.',
          '<strong>Note:</strong> You cannot combine <code>#[should_panic]</code> on a test that returns <code>Result</code>.'
        ],
        code: '#[test]\nfn parses_valid_number() -> Result<(), String> {\n    let n: i32 = "42".parse().map_err(|e| format!("{e}"))?;\n    assert_eq!(n, 42);\n    Ok(())\n}',
        beginner: {
          title: 'Why `Ok(())` with double parentheses?',
          body: 'The outer <code>Ok(...)</code> wraps the success value, and the inner <code>()</code> is the empty unit value (since tests don’t return a computed number — just "succeeded" or "failed with error").'
        }
      },
      {
        heading: 'Running, Filtering & Integration Tests',
        body: '<code>cargo test</code> runs tests in parallel by default, supports filtering by name, and runs black-box <strong>integration tests</strong> placed in a top-level <code>tests/</code> folder.',
        points: [
          '<strong>Filter by name:</strong> <code>cargo test divide</code> runs only tests containing "divide".',
          '<strong>Show <code>println!</code> output:</strong> <code>cargo test -- --show-output</code> (or <code>--nocapture</code>).',
          '<strong>Sequential &amp; ignored:</strong> <code>-- --test-threads=1</code> runs one at a time; mark slow tests <code>#[ignore]</code> and run them with <code>-- --ignored</code>.'
        ],
        code: 'cargo test                     # run all unit + integration + doc tests\ncargo test divide              # run tests matching "divide"\ncargo test -- --show-output    # print stdout even for passing tests\ncargo test -- --test-threads=1 # run sequentially',
        beginner: {
          title: 'Why are there two dashes (`--`) in `cargo test -- --show-output`?',
          body: 'Flags <em>before</em> <code>--</code> go to Cargo itself; flags <em>after</em> <code>--</code> are forwarded to the compiled test binary.'
        }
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
      },
      {
        q: 'Where do integration tests (which test only your crate’s public API) live in a Cargo project?',
        options: ['src/integration.rs', 'A top-level tests/ directory next to src/', 'target/tests/', 'Cargo.toml'],
        answer: 1,
        explain: 'Each file in the top-level tests/ directory is compiled as a separate crate testing your library’s public API.'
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
    },
    extraExercises: [
      {
        id: 'ex11_result_test',
        title: 'tests3: Write a Result-Returning Test',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Complete the `Result<(), String>` test using `?` to verify `parse_port("8080")`.',
        instructions: 'Call `parse_port("8080")?`, check it equals `8080` with `assert_eq!`, and return `Ok(())`.',
        starterCode: `fn parse_port(s: &str) -> Result<u16, String> {
    let p: u16 = s.parse().map_err(|e| format!("{e}"))?;
    if p == 0 {
        return Err("port cannot be 0".into());
    }
    Ok(p)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_port() -> Result<(), String> {
        // TODO: Unwrap parse_port("8080") with ?, assert it equals 8080, and return Ok(())
        Err("not implemented".into())
    }
}
`,
        hints: [
          'Write `let port = parse_port("8080")?;`.',
          'Check `assert_eq!(port, 8080);` and finish with `Ok(())`.'
        ],
        solution: `fn parse_port(s: &str) -> Result<u16, String> {
    let p: u16 = s.parse().map_err(|e| format!("{e}"))?;
    if p == 0 {
        return Err("port cannot be 0".into());
    }
    Ok(p)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_port() -> Result<(), String> {
        let port = parse_port("8080")?;
        assert_eq!(port, 8080);
        Ok(())
    }
}
`,
        errorTips: {}
      }
    ]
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
        heading: 'Reading Command-Line Arguments (env::args)',
        body: 'Command-line arguments arrive via <code>std::env::args()</code>, where index <code>0</code> is the program’s own path and user arguments start at index <code>1</code>.',
        points: [
          '<strong><code>env::args().collect()</code>:</strong> Turns the argument iterator into a <code>Vec&lt;String&gt;</code>.',
          '<strong>Index 0:</strong> Always the binary name (e.g. <code>target/debug/minigrep</code>); your real inputs start at <code>args[1]</code>.'
        ],
        code: 'use std::env;\n\nlet args: Vec<String> = env::args().collect();\n// Running: cargo run -- rust poem.txt\n// args[0] = binary path, args[1] = "rust", args[2] = "poem.txt"',
        beginner: {
          title: 'What is the `--` in `cargo run -- rust poem.txt`?',
          body: 'It separates Cargo’s own flags from the arguments meant for <em>your</em> program, so <code>rust</code> and <code>poem.txt</code> are handed directly to <code>env::args()</code>.'
        }
      },
      {
        heading: 'Building a Validated Config Struct',
        body: 'Group CLI settings into a <code>Config</code> struct with a <code>Config::build(args)</code> constructor that returns <code>Result&lt;Config, &amp;\'static str&gt;</code>.',
        points: [
          '<strong>Clean error messages:</strong> Returns a friendly <code>Err("not enough arguments")</code> instead of crashing with an ugly index panic.',
          '<strong>Easy to test:</strong> Passing a slice <code>&amp;[String]</code> lets unit tests verify argument validation without spawning a real process.'
        ],
        code: 'pub struct Config {\n    pub query: String,\n    pub file_path: String,\n}\n\nimpl Config {\n    pub fn build(args: &[String]) -> Result<Self, &\'static str> {\n        if args.len() < 3 {\n            return Err("usage: minigrep <query> <file_path>");\n        }\n        Ok(Self { query: args[1].clone(), file_path: args[2].clone() })\n    }\n}',
        beginner: {
          title: 'Why name it `build` instead of `new`?',
          body: 'By Rust convention, programmers expect <code>new()</code> to never fail. When a constructor validates input and returns a <code>Result</code>, naming it <code>build()</code> signals clearly that it might return <code>Err</code>.'
        }
      },
      {
        heading: 'Separating main.rs & lib.rs (stdout vs. stderr)',
        body: 'Keep <code>src/main.rs</code> thin for process plumbing, put reusable logic in <code>src/lib.rs</code>, and print errors to <strong><code>stderr</code> via <code>eprintln!</code></strong>.',
        points: [
          '<strong><code>src/main.rs</code>:</strong> Parses args, calls <code>minigrep::run(config)</code>, prints errors with <code>eprintln!</code>, and exits via <code>process::exit(1)</code>.',
          '<strong><code>src/lib.rs</code>:</strong> Holds <code>Config</code>, <code>run()</code>, and pure <code>search()</code> functions that are trivial to unit-test.',
          '<strong><code>eprintln!</code> vs. <code>println!</code>:</strong> Sending errors to <code>stderr</code> ensures redirected output (<code>minigrep rust file.txt &gt; out.txt</code>) never gets polluted with error text.'
        ],
        code: '// In src/main.rs:\nlet config = Config::build(&args).unwrap_or_else(|err| {\n    eprintln!("Problem parsing arguments: {err}");\n    std::process::exit(1);\n});',
        beginner: {
          title: 'Why does separating stdout and stderr matter?',
          body: 'In a terminal, <code>stdout</code> (<code>println!</code>) is your program’s real output (which users might save to a file or pipe into another command), while <code>stderr</code> (<code>eprintln!</code>) always stays visible on screen for warnings and error messages.'
        }
      },
      {
        heading: 'Reading Files & Environment Variables',
        body: 'Read a whole text file into a <code>String</code> with <code>std::fs::read_to_string</code> and check optional environment toggles with <code>std::env::var</code>.',
        points: [
          '<strong><code>fs::read_to_string(&amp;path)?</code>:</strong> Opens, reads UTF-8 text, and closes the file automatically — propagating I/O errors with <code>?</code>.',
          '<strong><code>env::var("IGNORE_CASE").is_ok()</code>:</strong> Returns <code>true</code> whenever the environment variable is set.'
        ],
        code: 'use std::{env, error::Error, fs};\n\nlet ignore_case = env::var("IGNORE_CASE").is_ok();\n// Box<dyn Error> accepts any standard error type:\nfn run(path: &str) -> Result<String, Box<dyn Error>> {\n    let contents = fs::read_to_string(path)?;\n    Ok(contents)\n}',
        beginner: {
          title: 'What is `Box<dyn Error>`?',
          body: 'For now, read <code>Box&lt;dyn Error&gt;</code> simply as <strong>"any kind of standard Rust error"</strong>. It lets a single function use <code>?</code> on file errors, parse errors, and more without defining a custom error enum yet. (You will learn <code>Box</code> and <code>dyn</code> in Chapters 15 and 17.)'
        }
      },
      {
        heading: 'Test-Driven Search Logic (TDD)',
        body: 'Keeping text search pure (taking <code>&amp;str</code> instead of reading files directly) makes it effortless to build with <strong>Test-Driven Development</strong>.',
        points: [
          '<strong>Lifetime <code>\'a</code>:</strong> Returned slices in <code>Vec&lt;&amp;\'a str&gt;</code> borrow directly from <code>contents</code>, not <code>query</code>.',
          '<strong>Case-insensitive search:</strong> Call <code>query.to_lowercase()</code> once before the loop, then check <code>line.to_lowercase().contains(&amp;query)</code>.'
        ],
        code: 'pub fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str> {\n    contents.lines().filter(|line| line.contains(query)).collect()\n}',
        beginner: {
          title: 'Why not read the file inside `search()`?',
          body: 'If <code>search()</code> takes plain strings, you can write fast unit tests with 3-line test strings directly in code — no temporary files on disk required!'
        },
        callout: { type: 'tip', text: 'For case-insensitive matching, lowercase <code>query</code> once before iterating so you don’t allocate a fresh lowercase copy on every single line.' }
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
      },
      {
        q: 'In `let args: Vec<String> = std::env::args().collect();`, what is stored at `args[0]`?',
        options: ['The first user flag', 'The program/executable path itself', 'The current working directory', 'The environment variable IGNORE_CASE'],
        answer: 1,
        explain: 'args[0] is the binary name/path; user-supplied arguments start at args[1].'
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
    },
    extraExercises: [
      {
        id: 'ex12_config',
        title: 'minigrep2: Parse CLI Args into Config',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `Config::build(args: &[String])` so it validates argument count and returns `Ok(Config)` or `Err`.',
        instructions: 'Require at least 3 elements (`args[0]` is program name, `args[1]` is `query`, `args[2]` is `file_path`).',
        starterCode: `#[derive(Debug, PartialEq)]
struct Config {
    query: String,
    file_path: String,
}

impl Config {
    fn build(args: &[String]) -> Result<Self, &'static str> {
        // TODO: Validate args.len() >= 3 and return Ok(Self { query, file_path })
        let _ = args;
        Err("not implemented")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_config_build() {
        let ok_args = vec!["minigrep".into(), "rust".into(), "poem.txt".into()];
        assert_eq!(
            Config::build(&ok_args),
            Ok(Config { query: "rust".into(), file_path: "poem.txt".into() })
        );
        let short_args = vec!["minigrep".into(), "rust".into()];
        assert!(Config::build(&short_args).is_err());
    }
}
`,
        hints: [
          'Check `if args.len() < 3 { return Err("not enough arguments"); }`.',
          'Return `Ok(Self { query: args[1].clone(), file_path: args[2].clone() })`.'
        ],
        solution: `#[derive(Debug, PartialEq)]
struct Config {
    query: String,
    file_path: String,
}

impl Config {
    fn build(args: &[String]) -> Result<Self, &'static str> {
        if args.len() < 3 {
            return Err("not enough arguments");
        }
        Ok(Self {
            query: args[1].clone(),
            file_path: args[2].clone(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_config_build() {
        let ok_args = vec!["minigrep".into(), "rust".into(), "poem.txt".into()];
        assert_eq!(
            Config::build(&ok_args),
            Ok(Config { query: "rust".into(), file_path: "poem.txt".into() })
        );
        let short_args = vec!["minigrep".into(), "rust".into()];
        assert!(Config::build(&short_args).is_err());
    }
}
`,
        errorTips: {}
      }
    ]
  }
];
