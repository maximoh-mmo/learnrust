window.LEARN_RUST_PARTS = window.LEARN_RUST_PARTS || {};
window.LEARN_RUST_PARTS.part1 = [
  {
    id: 1,
    part: 1,
    partTitle: 'Foundations',
    title: 'Getting Started',
    subtitle: 'Installation, Hello World, rustc, and Cargo',
    duration: '15 min',
    tags: ['rustc', 'cargo', 'macros'],
    sections: [
      {
        heading: 'How Rust Programs Compile',
        body: 'Rust is an <strong>ahead-of-time compiled</strong> language: you pass source files to <code>rustc</code> and it produces a standalone native executable binary. Unlike interpreted languages, you can distribute that binary directly and the user does not need Rust installed to run it. During compilation, <code>rustc</code> also checks types, memory safety, and borrowing rules so entire classes of bugs are caught before your code ever runs.',
        code: 'fn main() {\n    println!("Hello, world!");\n}\n\n// Compile and run manually:\n// $ rustc main.rs\n// $ ./main',
        callout: { type: 'tip', text: 'Notice the exclamation mark in <code>println!</code> — it invokes a Rust <strong>macro</strong>, not a regular function. Macros expand into generated Rust code at compile time, which is why <code>println!</code> can accept a variable number of arguments and validate format strings statically.' }
      },
      {
        heading: 'Anatomy of a Basic Program',
        body: 'Every executable binary starts in <code>fn main()</code>, which takes no parameters and returns nothing (the unit type <code>()</code>). Function bodies and blocks are wrapped in curly braces (<code>{}</code>), statements end with semicolons (<code>;</code>), and standard Rust formatting uses 4 spaces for indentation (automated by <code>rustfmt</code>).',
        code: 'fn main() {\n    let language = "Rust";\n    println!("Hello, {language}!");\n}'
      },
      {
        heading: 'Cargo: Build System & Package Manager',
        body: 'Calling <code>rustc</code> directly only scales to tiny single-file programs. For real projects you use <strong>Cargo</strong>, which creates a standard layout: <code>Cargo.toml</code> (manifest describing package name, Rust <strong>edition</strong>, and dependencies), <code>Cargo.lock</code> (pinned exact versions for reproducible builds), <code>src/main.rs</code> (your code), and <code>target/</code> (build output).',
        code: 'cargo new hello_cargo\ncd hello_cargo\ncargo check            # fast compile check, no binary produced\ncargo build            # compiles debug binary to target/debug/\ncargo run              # compiles (if needed) and runs\ncargo build --release  # optimized binary in target/release/',
        callout: { type: 'tip', text: 'Get in the habit of running <code>cargo check</code> while iterating: because it skips linking the final executable, it is noticeably faster than <code>cargo build</code>.' }
      },
      {
        heading: 'Editions & Tooling',
        body: 'Rust ships backwards-compatible language <strong>editions</strong> (such as 2021 and 2024) configured in <code>Cargo.toml</code>. Built-in tools come standard alongside <code>rustc</code>: <code>cargo fmt</code> formats code consistently and <code>cargo clippy</code> catches common mistakes and unidiomatic patterns.'
      }
    ],
    quiz: [
      {
        q: 'What does the exclamation mark (!) in println!("Hello") signify?',
        options: ['It calls a macro rather than a regular function', 'It panics if printing fails', 'It marks the statement as unsafe', 'It forces a flush to stderr'],
        answer: 0,
        explain: 'The ! indicates a macro invocation. Regular functions do not have a trailing !.'
      },
      {
        q: 'Which Cargo command checks that your code compiles quickly without producing an executable?',
        options: ['cargo verify', 'cargo check', 'cargo dry-run', 'cargo lint'],
        answer: 1,
        explain: 'cargo check skips generating the final binary, making it much faster during active development.'
      },
      {
        q: 'Which function is always the entry point of a Rust executable binary?',
        options: ['start()', 'init()', 'main()', 'run()'],
        answer: 2,
        explain: 'Every executable Rust binary begins execution in fn main().'
      }
    ],
    exercise: {
      id: 'ex01_hello',
      title: 'intro1: Fix Hello World',
      difficulty: 'Starter',
      mode: 'run',
      expectedOutput: 'Hello, Rust!',
      prompt: 'Fix the syntax error and macro call so the program prints "Hello, Rust!".',
      instructions: 'Rust macros need an exclamation mark (!), and statements must end with a semicolon.',
      starterCode: `fn main() {
    // TODO: Fix the macro call and print "Hello, Rust!"
    println("Hello, world!")
}
`,
      hints: [
        'In Rust, println is a macro, so it must be written as println!(...).',
        'Add a semicolon at the end of the statement and change the message to "Hello, Rust!".'
      ],
      solution: `fn main() {
    println!("Hello, Rust!");
}
`,
      errorTips: {
        E0423: 'Looks like you called a macro without `!` — try `println!(...)` instead of `println(...)`.'
      }
    }
  },
  {
    id: 2,
    part: 1,
    partTitle: 'Foundations',
    title: 'Programming a Guessing Game',
    subtitle: 'Variables, Result, match, and loops in action',
    duration: '20 min',
    tags: ['let mut', 'match', 'Result', 'loop'],
    sections: [
      {
        heading: 'Variables, Mutability & Reading Input',
        body: 'In Rust, variables are <strong>immutable by default</strong>. To modify a binding in place, opt in explicitly with <code>let mut</code>. In the classic guessing game, you create a growable, empty UTF-8 buffer using the associated function <code>String::new()</code> and pass a mutable reference (<code>&amp;mut guess</code>) into <code>io::stdin().read_line(...)</code>.',
        code: 'use std::io;\n\nlet mut guess = String::new();\nio::stdin()\n    .read_line(&mut guess)\n    .expect("Failed to read line");'
      },
      {
        heading: 'Handling Potential Failure with Result',
        body: 'Both reading input and parsing text into a number can fail, so Rust returns a <code>Result&lt;T, E&gt;</code> enum with two variants: <code>Ok(value)</code> for success and <code>Err(error)</code> for failure. Ignoring a <code>Result</code> produces a compiler warning. While prototyping you can call <code>.expect("message")</code> to crash loudly on errors, or use <code>match</code> to recover cleanly.',
        code: '// .trim() strips leading/trailing whitespace and newlines (\\n, \\r\\n)\n// before .parse() converts the text into a u32:\nlet guess: u32 = match guess.trim().parse() {\n    Ok(num) => num,\n    Err(_) => {\n        println!("Please type a valid number.");\n        return;\n    }\n};',
        callout: { type: 'important', text: 'Always call <code>.trim()</code> before <code>.parse()</code> on user input! Pressing Enter appends a newline (<code>\\n</code> or <code>\\r\\n</code>), which would otherwise make <code>.parse()</code> return <code>Err</code>.' }
      },
      {
        heading: 'External Crates & Loops',
        body: 'In <em>The Book</em>, the secret number comes from the external <code>rand</code> crate added under <code>[dependencies]</code> in <code>Cargo.toml</code>. A <code>loop { ... }</code> repeats guesses indefinitely, using <code>continue</code> to re-prompt on invalid input and <code>break</code> to exit once the player wins.'
      },
      {
        heading: 'Comparing Values with Ordering and match',
        body: 'Calling <code>guess.cmp(&amp;secret)</code> returns a <code>std::cmp::Ordering</code> enum with three variants: <code>Ordering::Less</code>, <code>Ordering::Greater</code>, and <code>Ordering::Equal</code>. A <code>match</code> expression checks a value against each pattern (arm) and is strictly <strong>exhaustive</strong> — if you omit any variant, the compiler rejects the code.',
        code: 'use std::cmp::Ordering;\n\nfn check(guess: i32, secret: i32) -> &\'static str {\n    match guess.cmp(&secret) {\n        Ordering::Less => "Too small!",\n        Ordering::Greater => "Too big!",\n        Ordering::Equal => "You win!",\n    }\n}'
      }
    ],
    quiz: [
      {
        q: 'What are the two variants of Rust’s standard Result<T, E> enum?',
        options: ['Some and None', 'Ok and Err', 'Success and Fail', 'True and False'],
        answer: 1,
        explain: 'Result<T, E> encodes either success with Ok(T) or failure with Err(E).'
      },
      {
        q: 'What happens if you omit an arm in a match expression on std::cmp::Ordering?',
        options: ['Rust silently ignores the missing case', 'It panics at runtime', 'The compiler rejects the code (non-exhaustive patterns)', 'It returns () automatically'],
        answer: 2,
        explain: 'match must be exhaustive: every variant of Ordering must be handled.'
      },
      {
        q: 'Which method removes leading/trailing whitespace and newlines from a string slice before parsing?',
        options: ['.strip()', '.trim()', '.chomp()', '.clean()'],
        answer: 1,
        explain: 'str::trim() removes whitespace including \\n and \\r\\n.'
      }
    ],
    exercise: {
      id: 'ex02_guess',
      title: 'guess1: Complete the Comparison Matcher',
      difficulty: 'Starter',
      mode: 'test',
      prompt: 'Implement check_guess using match and std::cmp::Ordering so all tests pass.',
      instructions: 'Return "Too small!", "Too big!", or "You win!" by matching guess.cmp(&secret).',
      starterCode: `use std::cmp::Ordering;

fn check_guess(guess: i32, secret: i32) -> &'static str {
    // TODO: Complete all Ordering arms
    match guess.cmp(&secret) {
        Ordering::Less => "Too small!",
        _ => "TODO",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_guess_outcomes() {
        assert_eq!(check_guess(10, 42), "Too small!");
        assert_eq!(check_guess(99, 42), "Too big!");
        assert_eq!(check_guess(42, 42), "You win!");
    }
}
`,
      hints: [
        'Handle Ordering::Less, Ordering::Greater, and Ordering::Equal.',
        'Replace the wildcard _ arm with Ordering::Greater => "Too big!" and Ordering::Equal => "You win!".'
      ],
      solution: `use std::cmp::Ordering;

fn check_guess(guess: i32, secret: i32) -> &'static str {
    match guess.cmp(&secret) {
        Ordering::Less => "Too small!",
        Ordering::Greater => "Too big!",
        Ordering::Equal => "You win!",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_guess_outcomes() {
        assert_eq!(check_guess(10, 42), "Too small!");
        assert_eq!(check_guess(99, 42), "Too big!");
        assert_eq!(check_guess(42, 42), "You win!");
    }
}
`,
      errorTips: {
        E0004: 'Non-exhaustive pattern: make sure every variant of `Ordering` is covered.'
      }
    }
  },
  {
    id: 3,
    part: 1,
    partTitle: 'Foundations',
    title: 'Common Programming Concepts',
    subtitle: 'Mutability, shadowing, data types, functions, and control flow',
    duration: '25 min',
    tags: ['mut', 'shadowing', 'expressions', 'loops'],
    sections: [
      {
        heading: 'Mutability, Constants, and Shadowing',
        body: 'Rust gives you three distinct ways to bind values:<br>• <strong>Immutable by default</strong> (<code>let x = 5;</code>) — prevents accidental mutation.<br>• <strong>Mutable variables</strong> (<code>let mut x = 5;</code>) — lets you reassign a new value of the <em>same type</em> in place.<br>• <strong>Constants</strong> (<code>const MAX: u32 = 100;</code>) — always immutable, require an explicit type annotation, and must be known at compile time.<br>• <strong>Shadowing</strong> (<code>let x = x.len();</code>) — declares a brand-new binding with the same name, which means you can transform a value and even <em>change its type</em>.',
        code: 'let spaces = "   ";           // &str\nlet spaces = spaces.len();    // usize (shadowing changed the type!)'
      },
      {
        heading: 'Scalar & Compound Data Types',
        body: 'Rust is statically typed. Its four scalar types are <strong>integers</strong> (<code>i32</code> default, <code>u32</code>, <code>i64</code>, <code>usize</code>, etc.; readable underscores like <code>1_000_000</code> are allowed), <strong>floating-point numbers</strong> (<code>f64</code> default, <code>f32</code>), <strong>booleans</strong> (<code>bool</code>), and <strong>characters</strong> (<code>char</code>, 4-byte Unicode scalar values). In debug builds, integer overflow panics; use explicit methods like <code>wrapping_add</code>, <code>checked_add</code>, or <code>saturating_add</code> when overflow behavior matters. Its two primitive compound types are fixed-length <strong>tuples</strong> (mixed types, e.g. <code>(i32, f64, bool)</code>) and fixed-length <strong>arrays</strong> (single type, e.g. <code>[i32; 5]</code>).'
      },
      {
        heading: 'Functions, Statements vs. Expressions',
        body: 'Function parameters and return types must always be annotated. Inside a block, <strong>statements</strong> perform an action and return nothing (<code>()</code>, the unit type), whereas <strong>expressions</strong> evaluate to a value. Adding a semicolon turns an expression into a statement — that is why the final line of a function without a semicolon becomes its return value.',
        code: 'fn plus_one(x: i32) -> i32 {\n    x + 1  // no semicolon -> expression -> returned!\n}\n// Writing `x + 1;` would evaluate to () and fail to compile.'
      },
      {
        heading: 'Control Flow & Loops',
        body: 'An <code>if</code> condition must be strictly <code>bool</code> — Rust never treats integers like <code>1</code> or <code>0</code> as truthy/falsy. Because <code>if</code> and <code>loop</code> are expressions, they can return values. Rust provides three loops: <code>loop</code> (infinite until <code>break</code>, can return a value via <code>break val</code>), <code>while</code> (conditional), and <code>for</code> (safe iteration over ranges like <code>1..=5</code> or collections).',
        code: 'let number = if condition { 5 } else { 6 };\n\nfor n in 1..=3 {\n    println!("{n}");\n}'
      }
    ],
    quiz: [
      {
        q: 'Which is true about shadowing compared to mut?',
        options: ['Shadowing lets you change the variable’s type using the same name', 'Shadowing mutates memory in place', 'mut allows changing a variable’s type', 'const can be shadowed at runtime'],
        answer: 0,
        explain: 'Shadowing creates a brand-new binding with let, so it can have a different type (e.g., &str -> usize).'
      },
      {
        q: 'Why does fn add(a: i32, b: i32) -> i32 { a + b; } fail to compile?',
        options: ['Missing return keyword', 'The trailing semicolon makes the block evaluate to (), not i32', 'i32 cannot be added', 'Parameters must be mut'],
        answer: 1,
        explain: 'Removing the semicolon after a + b turns it into a return expression of type i32.'
      },
      {
        q: 'What is the type required for an if condition in Rust?',
        options: ['i32 or bool', 'Any non-zero value', 'Strictly bool', 'Option<T>'],
        answer: 2,
        explain: 'Rust does not automatically coerce integers or pointers to booleans.'
      }
    ],
    exercise: {
      id: 'ex03_concepts',
      title: 'variables2: Mutability & Return Expression',
      difficulty: 'Starter',
      mode: 'test',
      prompt: 'Fix the mutability error and trailing semicolon so double_and_add passes all tests.',
      instructions: '1. Make `total` mutable. 2. Return the final expression without a semicolon.',
      starterCode: `fn double_and_add(x: i32, extra: i32) -> i32 {
    let total = x * 2;
    total += extra;
    total;
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_double_and_add() {
        assert_eq!(double_and_add(5, 3), 13);
        assert_eq!(double_and_add(0, 7), 7);
    }
}
`,
      hints: [
        'Add `mut` in `let mut total = x * 2;`.',
        'Remove the semicolon on the last line `total` so it returns i32.'
      ],
      solution: `fn double_and_add(x: i32, extra: i32) -> i32 {
    let mut total = x * 2;
    total += extra;
    total
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_double_and_add() {
        assert_eq!(double_and_add(5, 3), 13);
        assert_eq!(double_and_add(0, 7), 7);
    }
}
`,
      errorTips: {
        E0384: 'You cannot assign twice to an immutable variable. Add `mut` when declaring it with `let mut`.',
        E0308: 'Type mismatch! Check if a trailing semicolon turned your return value into `()`.'
      }
    }
  },
  {
    id: 4,
    part: 1,
    partTitle: 'Foundations',
    title: 'Understanding Ownership',
    subtitle: 'Move semantics, borrowing, references, and slices',
    duration: '30 min',
    tags: ['ownership', 'borrow checker', 'references', 'slices'],
    sections: [
      {
        heading: 'Stack, Heap, and the Three Rules of Ownership',
        body: 'Most languages either make you manually free memory (C/C++) or run a garbage collector at runtime (Java/Python/Go). Rust takes a third path — <strong>ownership</strong> checked entirely at compile time:<br>1. Each value in Rust has a single <strong>owner</strong>.<br>2. There can only be one owner at a time.<br>3. When the owner goes out of scope, the value is automatically <strong>dropped</strong> (memory freed).<br>Fixed-size values live cheaply on the <strong>stack</strong>; growable values like <code>String</code> and <code>Vec&lt;T&gt;</code> store their data on the <strong>heap</strong>.'
      },
      {
        heading: 'Move Semantics vs. Copy & Clone',
        body: 'Assigning a heap-owning value like <code>String</code> to another variable <strong>moves</strong> ownership rather than duplicating heap memory, invalidating the original variable so both cannot double-free it. Stack-only scalar types (<code>i32</code>, <code>f64</code>, <code>bool</code>, <code>char</code>) implement the <code>Copy</code> trait and are copied trivially instead. If you genuinely need a second deep copy of heap data, call <code>.clone()</code> explicitly.',
        code: 'let s1 = String::from("hi");\nlet s2 = s1;          // s1 is MOVED into s2 (s1 is now invalid)\n// println!("{s1}");  // compile error E0382: borrow of moved value\n\nlet s3 = s2.clone();  // explicit deep copy; both s2 and s3 are valid'
      },
      {
        heading: 'References and Borrowing',
        body: 'Passing values by ownership into every helper function would be tedious. Instead, pass a <strong>reference</strong> (borrowing without taking ownership): <code>&amp;T</code> for an immutable read-only borrow, or <code>&amp;mut T</code> for an exclusive mutable borrow.<br>The borrow checker enforces one core invariant: at any point where references overlap in use, you may have <strong>either one <code>&amp;mut T</code> OR any number of <code>&amp;T</code></strong> — never both. It also forbids <strong>dangling references</strong> (returning a reference to a local value that will be dropped).',
        code: 'fn calculate_length(s: &String) -> usize {\n    s.len()\n} // s goes out of scope, does NOT own the String -> nothing is dropped.',
        callout: { type: 'important', text: 'This aliasing rule eliminates data races and iterator invalidation at compile time — before your code ever executes.' }
      },
      {
        heading: 'The Slice Type (&str and &[T])',
        body: 'Slices borrow a contiguous portion of a collection or string without copying or taking ownership. A string literal like <code>"hello"</code> has type <code>&amp;str</code> (a slice pointing into the compiled binary). Always prefer <code>&amp;str</code> over <code>&amp;String</code> in function parameters: thanks to deref coercion, callers can pass either string literals or <code>&amp;String</code> references seamlessly.',
        code: 'let nums = [10, 20, 30, 40];\nlet mid: &[i32] = &nums[1..3];  // borrows [20, 30]\n\nfn first_word(s: &str) -> &str {\n    s.split_whitespace().next().unwrap_or("")\n}'
      }
    ],
    quiz: [
      {
        q: 'What happens when you write: let s1 = String::from("hi"); let s2 = s1; println!("{s1}");',
        options: ['It prints "hi"', 'Compile error E0382: borrow of moved value s1', 'It clones s1 automatically', 'It prints an empty string'],
        answer: 1,
        explain: 'String is moved from s1 to s2 so there is no double-free. s1 is invalidated.'
      },
      {
        q: 'Which borrowing combination is ALLOWED at the same time in Rust?',
        options: ['Two &mut T references to the same value', 'One &mut T and one &T overlapping in use', 'Multiple &T immutable references to the same value', 'Returning a reference to a local stack variable'],
        answer: 2,
        explain: 'Any number of immutable (&T) borrows can coexist, preventing unexpected mutation.'
      },
      {
        q: 'Why is fn first_word(s: &str) -> &str preferred over fn first_word(s: &String) -> &str?',
        options: ['It runs faster using unsafe code', 'It accepts both &String and string literals (&str)', 'It clones the string automatically', '&String cannot be borrowed'],
        answer: 1,
        explain: '&str is more general and works seamlessly with literals, slices, and &String via deref coercion.'
      }
    ],
    exercise: {
      id: 'ex04_ownership',
      title: 'move_semantics1: Borrow Instead of Move',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Fix the ownership error so `summarize` can read `title` and `main`/tests can still use `title` afterward.',
      instructions: 'Change `word_count` to borrow `&str` (or `&String`) instead of taking ownership of `String`.',
      starterCode: `fn word_count(s: String) -> usize {
    s.split_whitespace().count()
}

fn summarize(title: &str) -> (String, usize) {
    let owned = String::from(title);
    let count = word_count(owned);
    // ERROR: owned was moved into word_count!
    (owned, count)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_summarize() {
        let (title, count) = summarize("Ownership makes Rust safe");
        assert_eq!(title, "Ownership makes Rust safe");
        assert_eq!(count, 4);
    }
}
`,
      hints: [
        'Change the parameter of word_count from `s: String` to `s: &str`.',
        'Pass `&owned` when calling `word_count(&owned)`.'
      ],
      solution: `fn word_count(s: &str) -> usize {
    s.split_whitespace().count()
}

fn summarize(title: &str) -> (String, usize) {
    let owned = String::from(title);
    let count = word_count(&owned);
    (owned, count)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_summarize() {
        let (title, count) = summarize("Ownership makes Rust safe");
        assert_eq!(title, "Ownership makes Rust safe");
        assert_eq!(count, 4);
    }
}
`,
      errorTips: {
        E0382: 'Value moved! Borrow it with `&` instead of transferring ownership into the helper function.'
      }
    },
    extraExercises: [
      {
        id: 'ex04_slices',
        title: 'slices1: Return First Word as &str',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `first_word(s: &str) -> &str` without allocating a new String.',
        instructions: 'Return the slice up to the first space byte, or the whole slice if there are no spaces.',
        starterCode: `fn first_word(s: &str) -> &str {
    // TODO: Return a slice of s up to the first space
    let _ = s;
    ""
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_first_word() {
        assert_eq!(first_word("hello rust"), "hello");
        assert_eq!(first_word("single"), "single");
        assert_eq!(first_word(""), "");
    }
}
`,
        hints: [
          'Convert to bytes with `let bytes = s.as_bytes();` or use `s.find(\' \')`.',
          'With `s.find(\' \')`: `match s.find(\' \') { Some(i) => &s[..i], None => s }`.'
        ],
        solution: `fn first_word(s: &str) -> &str {
    match s.find(' ') {
        Some(i) => &s[..i],
        None => s,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_first_word() {
        assert_eq!(first_word("hello rust"), "hello");
        assert_eq!(first_word("single"), "single");
        assert_eq!(first_word(""), "");
    }
}
`,
        errorTips: {}
      }
    ]
  }
];
