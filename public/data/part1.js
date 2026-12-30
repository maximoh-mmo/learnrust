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
        heading: 'Installing Rust & What rustup Does',
        body: 'Rust is installed through <strong>rustup</strong>, a small command-line manager that sets up both the Rust compiler (<code>rustc</code>) and its project tool (<code>cargo</code>).',
        points: [
          '<strong><code>rustup</code>:</strong> Installs and updates Rust toolchains on Windows, macOS, and Linux.',
          '<strong><code>rustc</code>:</strong> The compiler that turns your <code>.rs</code> source files into an executable program.',
          '<strong><code>cargo</code>:</strong> The build tool and package manager you will use for almost every Rust project.'
        ],
        code: '# Verify your installation in a terminal:\nrustc --version\ncargo --version\n\n# Update to the latest stable Rust anytime:\nrustup update',
        beginner: {
          title: 'Never installed a compiler before?',
          body: 'Unlike a web browser that runs JavaScript directly, Rust needs a translator called a <strong>compiler</strong> to turn the text you write into a program your computer can run. Visit <a href="https://rustup.rs" target="_blank" rel="noopener noreferrer"><code>rustup.rs</code></a> to install it with one command — or keep using this site’s built-in Coding Lab right away with zero setup.'
        }
      },
      {
        heading: 'Your First Program, Line by Line',
        body: 'Every executable Rust program starts inside <code>fn main()</code> and runs statements inside curly braces <code>{ }</code>.',
        points: [
          '<strong><code>fn main()</code>:</strong> Defines the starting function that Rust automatically runs first.',
          '<strong><code>{ ... }</code>:</strong> Curly braces wrap the body (instructions) of the function.',
          '<strong><code>;</code>:</strong> Most instructions (called <em>statements</em>) end with a semicolon.',
          '<strong><code>// ...</code>:</strong> A comment for human readers — the compiler completely ignores it.'
        ],
        code: '// A single-line comment explaining the program\nfn main() {\n    println!("Hello, world!");\n}',
        beginner: {
          title: 'Breaking down every symbol in Hello World',
          body: 'Read it like a short recipe: <code>fn</code> means "here comes a function", <code>main</code> is its required name, <code>()</code> means it takes no inputs, and everything between <code>{</code> and <code>}</code> runs top-to-bottom. Text inside double quotes like <code>"Hello, world!"</code> is called a <strong>string literal</strong>. Indenting by 4 spaces is standard Rust style so blocks stay easy to read.'
        }
      },
      {
        heading: 'Printing Values & Macros (!)',
        body: 'Use <code>let</code> to name a value and <code>println!</code> with <code>{}</code> placeholders to display text and variables.',
        points: [
          '<strong><code>let name = "Rust";</code>:</strong> Binds a value to a variable name.',
          '<strong><code>"{name}"</code> or <code>"{}"</code>:</strong> Inserts a variable’s value right into the printed text.',
          '<strong>Trailing <code>!</code>:</strong> Marks a <strong>macro</strong> rather than a regular function.'
        ],
        code: 'fn main() {\n    let language = "Rust";\n    let year = 2021;\n    println!("Hello, {language}!");\n    println!("Using Rust {} edition.", year);\n}',
        beginner: {
          title: 'Why does println! have an exclamation mark?',
          body: 'In Rust, regular functions take a fixed number of arguments. Because printing might take 0, 1, or 10 values, <code>println!</code> is written as a <strong>macro</strong> — a helper that expands into real Rust code during compilation and checks that your <code>{}</code> placeholders match your values before the program even runs.'
        },
        callout: { type: 'tip', text: 'Forgetting the <code>!</code> (writing <code>println(...)</code> instead of <code>println!(...)</code>) is the #1 first-day Rust typo — you will fix it in this chapter’s Coding Lab.' }
      },
      {
        heading: 'Compiling & Reading Compiler Errors',
        body: 'Rust is <strong>ahead-of-time compiled</strong>: <code>rustc</code> checks your types and memory safety first, then builds a standalone native executable.',
        points: [
          '<strong>Standalone output:</strong> You can share the compiled binary and others can run it without installing Rust.',
          '<strong>Errors before running:</strong> Typos, mismatched types, and unsafe memory use are caught at compile time.',
          '<strong>Helpful diagnostics:</strong> Every error shows the exact file, line arrow, explanation, and often a ready-to-paste fix.'
        ],
        code: '# Compile and run a single file manually:\nrustc main.rs\n./main\n\n# Example compiler error anatomy:\n# error[E0423]: expected function, found macro `println`\n#  --> src/main.rs:2:5\n#   |\n# 2 |     println("Hello");\n#   |     ^^^^^^^ help: use `!` to invoke the macro: `println!`',
        beginner: {
          title: 'Treat compiler errors as a friendly coach',
          body: 'If you see red error output, don’t panic! Read the <strong>first</strong> error from top to bottom: look at the <code>--&gt;</code> line number, the <code>^^^</code> underline showing the exact spot, and any <code>help:</code> line at the bottom. You can also run <code>rustc --explain E0423</code> for a full mini-lesson on any error code.'
        }
      },
      {
        heading: 'Creating Real Projects with Cargo',
        body: 'For anything beyond a single scratch file, <strong>Cargo</strong> creates a standard project folder, tracks dependencies, and runs your builds.',
        points: [
          '<strong><code>Cargo.toml</code>:</strong> Project manifest listing the name, Rust edition, and external libraries (called <em>crates</em>).',
          '<strong><code>src/main.rs</code>:</strong> Where your Rust source code lives.',
          '<strong><code>Cargo.lock</code> &amp; <code>target/</code>:</strong> Auto-generated files for exact dependency versions and compiled build output.'
        ],
        code: '# Create and run a new Cargo project:\ncargo new hello_cargo\ncd hello_cargo\n\ncargo check            # fast compile check (no binary produced)\ncargo build            # compiles debug binary to target/debug/\ncargo run              # compiles (if needed) and runs\ncargo build --release  # fast, optimized binary in target/release/\n\n# Inside Cargo.toml:\n# [package]\n# name = "hello_cargo"\n# version = "0.1.0"\n# edition = "2021"\n# [dependencies]',
        beginner: {
          title: 'Which Cargo command should I run while learning?',
          body: 'Use <code>cargo check</code> whenever you just want to ask "does my code compile?" — it skips building the final file so it is noticeably faster. Use <code>cargo run</code> when you want to see your program’s output. Save <code>cargo build --release</code> for when you want maximum speed.'
        },
        callout: { type: 'tip', text: 'Get in the habit of running <code>cargo check</code> frequently while coding — small, frequent checks make errors much easier to spot.' }
      },
      {
        heading: 'Editions & Built-in Tooling',
        body: 'Rust includes official formatting and linting tools out of the box, plus backwards-compatible <strong>editions</strong> configured in <code>Cargo.toml</code>.',
        points: [
          '<strong><code>cargo fmt</code>:</strong> Automatically formats indentation, spacing, and line breaks to standard Rust style.',
          '<strong><code>cargo clippy</code>:</strong> A built-in linter that spots common bugs and suggests cleaner Rust idioms.',
          '<strong>Editions (2021 / 2024):</strong> Opt-in language milestones that keep older code compiling while unlocking new ergonomics.'
        ],
        code: 'cargo fmt      # auto-format every .rs file in your project\ncargo clippy   # check for common mistakes and style improvements',
        beginner: {
          title: 'Do I have to memorize Rust formatting rules?',
          body: 'Not at all! Running <code>cargo fmt</code> (or enabling "Format on Save" in your editor) keeps your code tidy automatically, and <code>cargo clippy</code> teaches you idiomatic Rust as you go.'
        }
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
      },
      {
        q: 'Which file in a Cargo project lists your package name, Rust edition, and dependencies?',
        options: ['src/main.rs', 'Cargo.toml', 'target/config.json', 'rustup.ini'],
        answer: 1,
        explain: 'Cargo.toml is the project manifest that configures metadata, edition, and [dependencies].'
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
    },
    extraExercises: [
      {
        id: 'ex01_format',
        title: 'intro2: Variables & Formatted Printing',
        difficulty: 'Starter',
        mode: 'run',
        expectedOutput: 'Learning Rust 2021!',
        prompt: 'Bind `lang` to "Rust" and `edition` to 2021, then print "Learning Rust 2021!" using println!.',
        instructions: 'Use `let` for both variables and `{}` or `{lang}` placeholders inside `println!`.',
        starterCode: `fn main() {
    let lang = "TODO";
    let edition = 0;
    // TODO: Update the values above and print "Learning Rust 2021!"
    println!("Learning {lang} {edition}!");
}
`,
        hints: [
          'Change `lang` to `"Rust"` and `edition` to `2021`.',
          'Make sure the printed output matches `Learning Rust 2021!` exactly.'
        ],
        solution: `fn main() {
    let lang = "Rust";
    let edition = 2021;
    println!("Learning {lang} {edition}!");
}
`,
        errorTips: {}
      }
    ]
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
        heading: 'Bringing Libraries Into Scope (use)',
        body: 'Rust automatically loads a tiny set of everyday tools (the <strong>prelude</strong>), and you import anything else from the standard library with <code>use</code>.',
        points: [
          '<strong>Automatic prelude:</strong> Essentials like <code>String</code>, <code>Option</code>, and <code>Result</code> are ready without any import.',
          '<strong><code>use std::io;</code>:</strong> Brings the input/output module into scope so you can read from the keyboard.',
          '<strong><code>::</code> path separator:</strong> Navigates inside modules and types (like folders in a file path).'
        ],
        code: 'use std::io; // Import input/output tools from Rust’s standard library\n\nfn main() {\n    println!("Guess the number!");\n}',
        beginner: {
          title: 'What is the standard library (std)?',
          body: 'Think of <code>std</code> as the toolbox that ships with Rust. To keep your code uncluttered, Rust only puts the most common items on your workbench automatically (the prelude). Writing <code>use std::io;</code> simply pulls the keyboard/screen tools out of the toolbox.'
        }
      },
      {
        heading: 'Storing Input with let mut and String::new()',
        body: 'Variables in Rust are <strong>immutable by default</strong>, so you write <code>let mut</code> when a variable needs to change.',
        points: [
          '<strong><code>let x = 5;</code>:</strong> Immutable — its value cannot be changed later.',
          '<strong><code>let mut guess = ...;</code>:</strong> Mutable — explicitly allowed to be updated.',
          '<strong><code>String::new()</code>:</strong> Creates a new, empty, growable piece of UTF-8 text.'
        ],
        code: 'let secret = 42;             // immutable (never changes)\nlet mut guess = String::new(); // mutable empty String buffer',
        beginner: {
          title: 'What does :: in String::new() mean?',
          body: 'The double colon <code>::</code> means <code>new</code> is an <strong>associated function</strong> belonging to the <code>String</code> type itself (not to one specific string value). Calling <code>String::new()</code> hands you a fresh, empty text box that can grow as the user types characters into it.'
        }
      },
      {
        heading: 'Reading Keyboard Input (&mut Sneak Peek)',
        body: 'Call <code>io::stdin().read_line(&amp;mut guess)</code> to append a line of keyboard input into your mutable <code>String</code>.',
        points: [
          '<strong><code>io::stdin()</code>:</strong> Gets a handle to standard input (the keyboard).',
          '<strong><code>&amp;mut guess</code>:</strong> Passes a <em>mutable reference</em> so <code>read_line</code> can write into <code>guess</code> without taking ownership of it.',
          '<strong>Appends text:</strong> <code>read_line</code> adds whatever the user typed (including the Enter newline) onto <code>guess</code>.'
        ],
        code: 'use std::io;\n\nlet mut guess = String::new();\nio::stdin()\n    .read_line(&mut guess)\n    .expect("Failed to read line");',
        beginner: {
          title: 'Why the &mut in front of guess?',
          body: 'The <code>&amp;</code> means "lend this variable instead of giving it away" (a <strong>reference</strong>). References are also immutable by default, so we write <code>&amp;mut guess</code> to say: "here is temporary permission to edit my <code>guess</code> string." You will master references in Chapter 4.'
        }
      },
      {
        heading: 'Handling Potential Failure with Result',
        body: 'Operations that might fail return a <code>Result</code> with two outcomes: <code>Ok(value)</code> for success or <code>Err(error)</code> for failure.',
        points: [
          '<strong>No silent failures:</strong> Ignoring a <code>Result</code> triggers a compiler warning.',
          '<strong><code>.expect("msg")</code>:</strong> Quick prototyping shortcut — returns the <code>Ok</code> value or crashes with your message on <code>Err</code>.',
          '<strong><code>match</code>:</strong> Lets you handle <code>Ok</code> and <code>Err</code> cleanly without crashing.'
        ],
        code: '// Result has two variants: Ok(value) and Err(error)\n// Prototyping: crash with a clear message if reading fails:\nio::stdin()\n    .read_line(&mut guess)\n    .expect("Failed to read line");',
        beginner: {
          title: 'Think of Result as a sealed two-outcome box',
          body: 'Whenever something interacts with the outside world (keyboard, files, parsing user text), it might fail. Rust wraps the outcome in a <code>Result</code> box that holds <strong>either</strong> <code>Ok(answer)</code> <strong>or</strong> <code>Err(reason)</code>. You must open the box before using the answer — which prevents accidental crashes from unchecked errors.'
        }
      },
      {
        heading: 'Turning Text Into a Number (.trim().parse())',
        body: 'Strip trailing newline characters with <code>.trim()</code>, convert text to a number with <code>.parse()</code>, and handle invalid input using <code>match</code>.',
        points: [
          '<strong><code>.trim()</code>:</strong> Removes spaces and the hidden <code>\\n</code> / <code>\\r\\n</code> added when the user presses Enter.',
          '<strong><code>let guess: u32 = ...</code>:</strong> The type annotation <code>u32</code> (unsigned 32-bit integer) tells <code>.parse()</code> what kind of number to build.',
          '<strong>Shadowing:</strong> Reusing the name <code>guess</code> with a new <code>let</code> replaces the old <code>String</code> with a <code>u32</code>.'
        ],
        code: 'let guess: u32 = match guess.trim().parse() {\n    Ok(num) => num, // valid number -> store it in guess\n    Err(_) => {\n        println!("Please type a valid number.");\n        return;\n    }\n};',
        beginner: {
          title: 'What does Err(_) mean?',
          body: 'The underscore <code>_</code> is a <strong>catch-all wildcard</strong>. Writing <code>Err(_)</code> means "if parsing failed for <em>any</em> reason (like the user typing <code>abc</code>), I don’t need the error details — just run the code after <code>=&gt;</code>."'
        },
        callout: { type: 'important', text: 'Always call <code>.trim()</code> before <code>.parse()</code> on user input! Without it, the trailing newline from pressing Enter makes <code>.parse()</code> fail every time.' }
      },
      {
        heading: 'Comparing Values with Ordering and match',
        body: 'Calling <code>guess.cmp(&amp;secret)</code> returns a <code>std::cmp::Ordering</code> enum (<code>Less</code>, <code>Greater</code>, or <code>Equal</code>), which you inspect with an exhaustive <code>match</code>.',
        points: [
          '<strong>Three variants:</strong> <code>Ordering::Less</code>, <code>Ordering::Greater</code>, and <code>Ordering::Equal</code>.',
          '<strong>Match arms:</strong> Each arm has the form <code>Pattern =&gt; result,</code> and Rust picks the first one that matches.',
          '<strong>Exhaustive checking:</strong> If you forget one of the three variants, the compiler refuses to compile until every case is handled.'
        ],
        code: 'use std::cmp::Ordering;\n\nfn check_guess(guess: i32, secret: i32) -> &\'static str {\n    match guess.cmp(&secret) {\n        Ordering::Less => "Too small!",\n        Ordering::Greater => "Too big!",\n        Ordering::Equal => "You win!",\n    }\n}',
        beginner: {
          title: 'Wait — what is -> &\'static str in that function?',
          body: 'Don’t let the apostrophe scare you! For now, just read <code>-&gt; &amp;\'static str</code> as <strong>"this function returns a built-in text literal like <code>"Too small!"</code>"</strong>. The <code>\'static</code> lifetime simply tells Rust those fixed text messages live for the entire program. You will learn lifetimes in detail later in Chapter 10.'
        }
      },
      {
        heading: 'Repeating with loop & Adding External Crates',
        body: 'Wrap the game turn inside <code>loop { ... }</code> using <code>continue</code> to skip bad input and <code>break</code> to exit on a win; add external libraries like <code>rand</code> in <code>Cargo.toml</code>.',
        points: [
          '<strong><code>loop { ... }</code>:</strong> Repeats forever until a <code>break</code> statement runs.',
          '<strong><code>continue</code>:</strong> Jumps straight back to the top of the loop (great for re-prompting after invalid text).',
          '<strong>External crates:</strong> Adding <code>rand = "0.8"</code> under <code>[dependencies]</code> in <code>Cargo.toml</code> lets Cargo download and compile it automatically.'
        ],
        code: '// In Cargo.toml:\n// [dependencies]\n// rand = "0.8"\n\n// Game loop structure:\nloop {\n    let mut guess = String::new();\n    io::stdin().read_line(&mut guess).expect("Failed to read");\n\n    let guess: u32 = match guess.trim().parse() {\n        Ok(num) => num,\n        Err(_) => continue, // invalid input -> ask again\n    };\n\n    match guess.cmp(&secret) {\n        Ordering::Less => println!("Too small!"),\n        Ordering::Greater => println!("Too big!"),\n        Ordering::Equal => {\n            println!("You win!");\n            break; // exit the loop!\n        }\n    }\n}',
        beginner: {
          title: 'Notice why `let mut guess = String::new()` is inside the loop',
          body: 'Because <code>read_line</code> <em>appends</em> to the string instead of replacing it, creating a fresh empty <code>guess</code> inside the <code>loop</code> ensures the previous round’s text is cleared before reading the next guess.'
        }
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
      },
      {
        q: 'Inside a guessing-game loop, what does `continue` do when `parse()` returns `Err(_)`?',
        options: ['Exits the entire program', 'Skips the rest of the current turn and starts the next loop iteration', 'Turns the invalid text into 0', 'Crashes with a panic'],
        answer: 1,
        explain: 'continue immediately jumps back to the top of the loop so the player can enter another guess.'
      }
    ],
    exercise: {
      id: 'ex02_guess',
      title: 'guess1: Complete the Comparison Matcher',
      difficulty: 'Starter',
      mode: 'test',
      prompt: 'Implement check_guess using match and std::cmp::Ordering so all tests pass.',
      instructions: 'Return "Too small!", "Too big!", or "You win!" by matching guess.cmp(&secret). (The return type `&\'static str` just means a fixed string literal.)',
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
    },
    extraExercises: [
      {
        id: 'ex02_parse',
        title: 'guess2: Trim & Parse User Input',
        difficulty: 'Starter',
        mode: 'test',
        prompt: 'Implement `parse_guess` so it trims whitespace/newlines and parses the text into a `u32`, returning `Ok(num)` or `Err("invalid")`.',
        instructions: 'Call `.trim().parse::<u32>()` and `match` on `Ok(n)` and `Err(_)`.',
        starterCode: `fn parse_guess(raw: &str) -> Result<u32, &'static str> {
    // TODO: Trim whitespace/newlines, parse into u32, and match Ok / Err
    let _ = raw;
    Err("invalid")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_guess() {
        assert_eq!(parse_guess("42\n"), Ok(42));
        assert_eq!(parse_guess("  7 \r\n"), Ok(7));
        assert_eq!(parse_guess("abc\n"), Err("invalid"));
    }
}
`,
        hints: [
          'First strip whitespace and newlines with `raw.trim()`.',
          'Match on `raw.trim().parse::<u32>()`: `Ok(n) => Ok(n)` and `Err(_) => Err("invalid")`.'
        ],
        solution: `fn parse_guess(raw: &str) -> Result<u32, &'static str> {
    match raw.trim().parse::<u32>() {
        Ok(n) => Ok(n),
        Err(_) => Err("invalid"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_guess() {
        assert_eq!(parse_guess("42\n"), Ok(42));
        assert_eq!(parse_guess("  7 \r\n"), Ok(7));
        assert_eq!(parse_guess("abc\n"), Err("invalid"));
    }
}
`,
        errorTips: {
          E0308: 'Make sure the Ok branch returns `Ok(n)` and the Err branch returns `Err("invalid")`.'
        }
      }
    ]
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
        heading: 'Variables: Immutable by Default vs. mut',
        body: 'In Rust, variables declared with <code>let</code> cannot be reassigned unless you explicitly opt in with <code>let mut</code>.',
        points: [
          '<strong>Immutable (<code>let x = 5;</code>):</strong> Guarantees the value won’t change accidentally later in the function.',
          '<strong>Mutable (<code>let mut x = 5;</code>):</strong> Allows reassigning a new value of the <em>same type</em> in place.',
          '<strong>Same-type rule:</strong> Even with <code>mut</code>, you cannot assign text to an integer variable.'
        ],
        code: 'let x = 5;\n// x = 6;        // compile error E0384: cannot assign twice to immutable variable\n\nlet mut score = 10;\nscore = 15;       // OK because `score` is marked `mut`\nscore += 5;       // now 20',
        beginner: {
          title: 'Why not make every variable mutable?',
          body: 'When reading a long function, knowing a variable is immutable means you never have to wonder "did something 40 lines down silently overwrite this?" Adding <code>mut</code> acts like a clear signpost saying "watch out, this value changes."'
        }
      },
      {
        heading: 'Constants (const) and Shadowing',
        body: 'Beyond <code>let</code> and <code>let mut</code>, Rust provides compile-time <strong>constants</strong> (<code>const</code>) and <strong>shadowing</strong> (re-declaring a name with a new <code>let</code>).',
        points: [
          '<strong><code>const</code>:</strong> Always immutable, requires an explicit type (e.g. <code>u32</code>), and must be a fixed value known at compile time.',
          '<strong>Shadowing:</strong> Writing <code>let x = ...</code> again creates a brand-new variable with the same name.',
          '<strong>Type changes allowed:</strong> Unlike <code>mut</code>, shadowing lets you transform a value into a completely different type.'
        ],
        code: 'const MAX_POINTS: u32 = 100_000; // underscores make big numbers readable\n\nlet spaces = "   ";              // type: &str\nlet spaces = spaces.len();       // type: usize (shadowing changed the type!)\n\nlet x = 5;\nlet x = x + 1;                   // new immutable binding = 6',
        beginner: {
          title: 'mut vs. shadowing in one sentence',
          body: '<code>mut</code> edits the <em>same</em> box (so the type must stay the same), whereas <strong>shadowing</strong> throws away the old label and sticks that same name onto a brand-new box (which can hold a different type, and stays immutable afterward).'
        }
      },
      {
        heading: 'Scalar Types: Numbers, Booleans, and Characters',
        body: 'Rust is statically typed and has four built-in single-value (<strong>scalar</strong>) types: integers, floating-point numbers, booleans, and characters.',
        points: [
          '<strong>Integers:</strong> Signed (<code>i8</code>..<code>i128</code>, default <code>i32</code>), unsigned (<code>u8</code>..<code>u128</code>), and pointer-sized (<code>isize</code>/<code>usize</code> for indexes and lengths).',
          '<strong>Floats:</strong> Decimal numbers — <code>f64</code> (default, higher precision) and <code>f32</code>.',
          '<strong>Booleans (<code>bool</code>):</strong> Strictly <code>true</code> or <code>false</code>.',
          '<strong>Characters (<code>char</code>):</strong> Single quotes (<code>\'a\'</code>, <code>\'🦀\'</code>) representing one 4-byte Unicode scalar value.'
        ],
        code: 'let count: i32 = -42;          // signed integer (can be negative)\nlet age: u32 = 25;             // unsigned integer (0 or positive)\nlet price: f64 = 19.99;        // floating-point number\nlet is_ready: bool = true;     // boolean\nlet badge: char = \'🦀\';        // single quotes for char; double quotes for strings!',
        beginner: {
          title: 'Single quotes vs. double quotes (and integer overflow)',
          body: 'In Rust, <code>\'a\'</code> (single quotes) is always a single <code>char</code>, while <code>"a"</code> (double quotes) is a string. Also, if a number exceeds its type’s max (like adding 1 to <code>255u8</code>), debug builds panic so bugs don’t hide silently; when you want explicit behavior, use methods like <code>wrapping_add</code>, <code>checked_add</code>, or <code>saturating_add</code>.'
        }
      },
      {
        heading: 'Compound Types: Tuples and Arrays',
        body: 'Group multiple values together using fixed-length <strong>tuples</strong> (mixed types) or fixed-length <strong>arrays</strong> (all one type).',
        points: [
          '<strong>Tuples:</strong> Written with parentheses <code>(i32, f64, bool)</code>; read values by destructuring or dot-index (<code>tup.0</code>).',
          '<strong>Arrays:</strong> Written with square brackets <code>[i32; 5]</code>; every element has the same type and length never changes.',
          '<strong>Safe indexing:</strong> Accessing an out-of-bounds array index panics cleanly instead of reading garbage memory.'
        ],
        code: '// Tuple: mixed types, fixed length\nlet user: (&str, u32, bool) = ("Ada", 36, true);\nlet (name, age, active) = user; // destructuring\nlet first_field = user.0;       // "Ada"\n\n// Array: same type, fixed length\nlet scores: [i32; 3] = [10, 20, 30];\nlet zeros = [0; 5];             // [0, 0, 0, 0, 0]\nlet second = scores[1];         // 20 (indexing starts at 0)',
        beginner: {
          title: 'When do I use a tuple vs. an array vs. a Vec?',
          body: 'Use a <strong>tuple</strong> to quickly return 2–3 related values of different types from a function. Use an <strong>array</strong> when you know the exact count up front (like 12 months). When a list needs to grow or shrink while running, you will use a <code>Vec</code> (covered in Chapter 8).'
        }
      },
      {
        heading: 'Writing Functions & Parameters',
        body: 'Functions are declared with <code>fn</code> in <code>snake_case</code>, and every parameter and return value must declare its type.',
        points: [
          '<strong>Parameters:</strong> Written as <code>name: Type</code> separated by commas.',
          '<strong>Return type:</strong> Announced after an arrow <code>-&gt; Type</code> (omit it if the function returns nothing).',
          '<strong>Order doesn’t matter:</strong> Rust lets you define helper functions above or below <code>main()</code>.'
        ],
        code: 'fn greet(name: &str, times: u32) {\n    println!("Hi {name} (x{times})");\n}\n\nfn multiply(a: i32, b: i32) -> i32 {\n    a * b\n}\n\nfn main() {\n    greet("Rustacean", 2);\n    let result = multiply(6, 7); // 42\n    println!("Result: {result}");\n}',
        beginner: {
          title: 'Why must function types always be written out?',
          body: 'Inside a function body, Rust usually guesses variable types for you. On function signatures, writing types explicitly acts as a clear contract so both humans and the compiler immediately know what goes in and what comes out.'
        }
      },
      {
        heading: 'Statements vs. Expressions (The Semicolon Rule)',
        body: '<strong>Statements</strong> perform an action and produce nothing (<code>()</code>), while <strong>expressions</strong> evaluate to a value — and adding a semicolon turns an expression into a statement.',
        points: [
          '<strong>Statements:</strong> e.g. <code>let x = 5;</code> — cannot be assigned to another variable.',
          '<strong>Expressions:</strong> Math (<code>x + 1</code>), function calls, and <code>{ ... }</code> blocks evaluate to a value.',
          '<strong>Implicit return:</strong> The final expression of a function (with <em>no trailing semicolon</em>) is its return value; use <code>return val;</code> only for early exits.'
        ],
        code: 'fn plus_one(x: i32) -> i32 {\n    x + 1  // NO semicolon -> expression -> returned as i32!\n}\n\n// Block expression:\nlet y = {\n    let base = 3;\n    base + 1  // evaluates to 4 (no semicolon)\n};\n\n// Careful! Adding `;` turns `x + 1` into `()` (empty unit value):\n// fn broken(x: i32) -> i32 { x + 1; }  // compile error E0308!',
        beginner: {
          title: 'The #1 semicolon trap for beginners',
          body: 'If you ever see <code>expected i32, found ()</code> on a function return, look at the very last line of the function! You almost certainly put a <code>;</code> at the end of the return expression. Delete that single semicolon and it compiles.'
        },
        callout: { type: 'important', text: '<code>()</code> is called the <strong>unit type</strong> — Rust’s way of saying "no meaningful value". A trailing semicolon turns any expression into <code>()</code>.' }
      },
      {
        heading: 'Making Decisions with if, else if, and else',
        body: 'An <code>if</code> condition must be strictly <code>bool</code>, and because <code>if</code> is an expression, you can assign its result directly to a variable.',
        points: [
          '<strong>No truthy/falsy shortcuts:</strong> Writing <code>if number</code> fails — write <code>if number != 0</code> instead.',
          '<strong>Operators:</strong> Comparisons (<code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>) and logic (<code>&amp;&amp;</code> AND, <code>||</code> OR, <code>!</code> NOT).',
          '<strong>Matching branch types:</strong> When using <code>let x = if ...</code>, both branches must evaluate to the same type.'
        ],
        code: 'let temp = 22;\nif temp >= 30 {\n    println!("Hot");\n} else if temp >= 18 {\n    println!("Warm");\n} else {\n    println!("Cool");\n}\n\n// `if` as an expression:\nlet is_member = true;\nlet ticket_price = if is_member { 10 } else { 20 };',
        beginner: {
          title: 'No parentheses needed around if conditions',
          body: 'Unlike C, Java, or JavaScript, Rust writes <code>if x &gt; 5 { ... }</code> without parentheses around the condition. Also notice there is no separate ternary operator (<code>a ? b : c</code>) — <code>if a { b } else { c }</code> does the exact same job clearly.'
        }
      },
      {
        heading: 'Repeating Work: loop, while, and for',
        body: 'Rust gives you three loop keywords: <code>loop</code> for unconditional repetition, <code>while</code> for conditional loops, and <code>for</code> for safe iteration over ranges and collections.',
        points: [
          '<strong><code>loop</code>:</strong> Runs until <code>break</code> — and can return a value via <code>break value;</code>.',
          '<strong><code>while cond</code>:</strong> Repeats as long as a boolean condition stays <code>true</code>.',
          '<strong><code>for item in ...</code>:</strong> The safest, most common loop; use <code>1..4</code> (1, 2, 3) or <code>1..=4</code> (1, 2, 3, 4).'
        ],
        code: '// 1. `loop` returning a value via `break`\nlet mut tries = 0;\nlet doubled = loop {\n    tries += 1;\n    if tries == 3 { break tries * 2; } // evaluates to 6\n};\n\n// 2. `while` loop\nlet mut n = 3;\nwhile n > 0 {\n    println!("{n}...");\n    n -= 1;\n}\n\n// 3. `for` loop over a range and an array\nfor i in 1..=3 { println!("Step {i}"); } // prints 1, 2, 3\nlet items = ["a", "b", "c"];\nfor item in items { println!("{item}"); }',
        beginner: {
          title: 'Exclusive (..) vs. inclusive (..=) ranges',
          body: '<code>1..4</code> stops <em>before</em> 4 (giving <code>1, 2, 3</code>), while adding an equals sign <code>1..=4</code> includes 4 (giving <code>1, 2, 3, 4</code>). Prefer <code>for</code> over manually indexing an array with <code>while</code> — it is impossible to accidentally step past the end!'
        }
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
      },
      {
        q: 'Which numbers does `for n in 1..4` iterate over?',
        options: ['1, 2, 3, 4', '0, 1, 2, 3', '1, 2, 3', '2, 3, 4'],
        answer: 2,
        explain: '1..4 is half-open (excludes the upper bound 4). Use 1..=4 to include 4.'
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
    },
    extraExercises: [
      {
        id: 'ex03_control_flow',
        title: 'control1: if Expressions & Inclusive for Loops',
        difficulty: 'Starter',
        mode: 'test',
        prompt: 'Complete `classify_temp` using `if / else if / else` and `sum_to` using a `for` loop over an inclusive range `1..=n`.',
        instructions: '1. Return "cold" (< 10), "mild" (10..=24), or "hot" (>= 25). 2. Sum all integers from 1 through `n` inclusive.',
        starterCode: `fn classify_temp(celsius: i32) -> &'static str {
    // TODO: Return "cold" if < 10, "mild" if < 25, otherwise "hot"
    let _ = celsius;
    "TODO"
}

fn sum_to(n: u32) -> u32 {
    let mut total = 0;
    // TODO: Loop over 1..=n and add each number to total
    let _ = n;
    total
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_classify_temp() {
        assert_eq!(classify_temp(5), "cold");
        assert_eq!(classify_temp(18), "mild");
        assert_eq!(classify_temp(30), "hot");
    }

    #[test]
    fn test_sum_to() {
        assert_eq!(sum_to(0), 0);
        assert_eq!(sum_to(5), 15);
    }
}
`,
        hints: [
          'Use `if celsius < 10 { "cold" } else if celsius < 25 { "mild" } else { "hot" }`.',
          'For `sum_to`, write `for i in 1..=n { total += i; }` and return `total` without a semicolon.'
        ],
        solution: `fn classify_temp(celsius: i32) -> &'static str {
    if celsius < 10 {
        "cold"
    } else if celsius < 25 {
        "mild"
    } else {
        "hot"
    }
}

fn sum_to(n: u32) -> u32 {
    let mut total = 0;
    for i in 1..=n {
        total += i;
    }
    total
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_classify_temp() {
        assert_eq!(classify_temp(5), "cold");
        assert_eq!(classify_temp(18), "mild");
        assert_eq!(classify_temp(30), "hot");
    }

    #[test]
    fn test_sum_to() {
        assert_eq!(sum_to(0), 0);
        assert_eq!(sum_to(5), 15);
    }
}
`,
        errorTips: {
          E0308: 'All branches of an `if` expression must return the same type, and make sure there is no trailing semicolon on your return expression.'
        }
      }
    ]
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
        heading: 'Stack, Heap, Scope & the 3 Rules of Ownership',
        body: 'Rust manages memory automatically without a garbage collector by enforcing three compile-time <strong>ownership rules</strong> tied to variable scope.',
        points: [
          '<strong>Rule 1:</strong> Every value in Rust has a single <strong>owner</strong> (a variable).',
          '<strong>Rule 2:</strong> There can only be <strong>one owner at a time</strong>.',
          '<strong>Rule 3:</strong> When the owner goes out of <strong>scope</strong> (the closing <code>}</code>), the value is automatically <strong>dropped</strong> (freed).'
        ],
        code: '{\n    let msg = String::from("hello"); // `msg` comes into scope (heap memory allocated)\n    println!("{msg}");               // valid here\n} // `}` ends the scope -> Rust automatically frees `msg` here!\n// println!("{msg}");                // error: `msg` no longer exists',
        beginner: {
          title: 'What are the Stack and the Heap?',
          body: 'Imagine two places to store things:<br>• The <strong>stack</strong> is like a stack of trays — super fast, for values whose exact size is known up front (like <code>i32</code> or <code>bool</code>).<br>• The <strong>heap</strong> is like asking a restaurant host for a table big enough for your group — used for data that can grow or shrink at runtime (like <code>String</code>).<br>Ownership ensures every heap allocation is cleaned up <em>once</em> and <em>on time</em>, with zero manual <code>free()</code> calls and zero garbage-collector pauses.'
        }
      },
      {
        heading: 'Copy vs. Move (and .clone())',
        body: 'Assigning a simple stack value like <code>i32</code> <strong>copies</strong> it, whereas assigning a heap-owning value like <code>String</code> <strong>moves</strong> ownership and invalidates the old variable.',
        points: [
          '<strong><code>Copy</code> types:</strong> Small stack-only types (<code>i32</code>, <code>f64</code>, <code>bool</code>, <code>char</code>) are cheaply copied — both variables stay valid.',
          '<strong>Move semantics:</strong> Heap types (<code>String</code>, <code>Vec</code>) transfer ownership on <code>=</code> so two variables never try to free the same memory twice.',
          '<strong><code>.clone()</code>:</strong> Explicitly duplicates heap data when you truly need two independent copies.'
        ],
        code: '// Stack scalar -> COPIED (both x and y stay valid)\nlet x = 5;\nlet y = x;\nprintln!("{x}, {y}"); // OK!\n\n// Heap String -> MOVED (s1 is invalidated)\nlet s1 = String::from("hi");\nlet s2 = s1;\n// println!("{s1}");  // compile error E0382: borrow of moved value\n\n// Explicit deep copy when you really want two Strings:\nlet s3 = s2.clone();\nprintln!("{s2}, {s3}"); // both valid!',
        beginner: {
          title: 'Why doesn’t Rust just copy Strings automatically?',
          body: 'A <code>String</code> could hold 5 bytes or 50 megabytes of text! If Rust silently copied heap data on every assignment, your code could become slow without you realizing it. Moving is instant (just transfers ownership), and writing <code>.clone()</code> makes expensive copies visible.'
        }
      },
      {
        heading: 'Ownership with Functions',
        body: 'Passing a value into a function follows the exact same move-or-copy rules as assigning it with <code>=</code>.',
        points: [
          '<strong>Passing a <code>String</code>:</strong> Moves ownership into the function; the caller can no longer use that variable afterward.',
          '<strong>Passing an <code>i32</code>:</strong> Copies the number; the caller can keep using it.',
          '<strong>Returning a value:</strong> Transfers ownership back out to the caller.'
        ],
        code: 'fn take_ownership(text: String) {\n    println!("{text}");\n} // `text` is dropped right here!\n\nfn main() {\n    let title = String::from("Rust");\n    take_ownership(title); // ownership MOVES into the function\n    // println!("{title}"); // error E0382: `title` was moved!\n}',
        beginner: {
          title: 'Wait — that sounds inconvenient!',
          body: 'You’re right! Having to return every <code>String</code> just to keep using it would be exhausting. That is the exact problem <strong>borrowing</strong> (next section) solves — letting a function read or edit your value <em>without</em> taking ownership of it.'
        }
      },
      {
        heading: 'Immutable Borrowing (&T): Look, Don’t Take',
        body: 'Prefix a value with <code>&amp;</code> to create an <strong>immutable reference</strong>, letting a function read data without taking ownership.',
        points: [
          '<strong><code>&amp;s</code> at call site, <code>&amp;String</code> or <code>&amp;str</code> in parameter:</strong> Lends read-only access.',
          '<strong>Owner keeps ownership:</strong> When the reference goes out of scope, nothing is dropped.',
          '<strong>Multiple readers allowed:</strong> You can lend as many immutable <code>&amp;T</code> references at once as you want.'
        ],
        code: 'fn word_count(s: &str) -> usize {\n    s.split_whitespace().count()\n} // `s` is just a borrow -> nothing is dropped!\n\nfn main() {\n    let owned = String::from("Ownership makes Rust safe");\n    let count = word_count(&owned); // borrow `owned` with `&`\n    println!("\'{owned}\' has {count} words."); // `owned` is still valid!\n}',
        beginner: {
          title: 'The library-book analogy for borrowing',
          body: 'Ownership is like owning a book. Giving someone <code>&amp;book</code> is like letting them read over your shoulder: they can see every page, they cannot scribble in it, and when they walk away, you still own the book.'
        }
      },
      {
        heading: 'Mutable Borrowing (&mut T) & the Borrow Checker Rules',
        body: 'Use <code>&amp;mut</code> to lend temporary write access — subject to Rust’s golden rule: <strong>either one <code>&amp;mut T</code> OR any number of <code>&amp;T</code></strong> at the same time.',
        points: [
          '<strong>Mutating through a borrow:</strong> Both the variable (<code>let mut s</code>) and the reference (<code>&amp;mut s</code>) must be marked <code>mut</code>.',
          '<strong>No aliasing + mutation:</strong> You cannot have two active <code>&amp;mut</code> borrows, or mix <code>&amp;</code> and <code>&amp;mut</code> whose uses overlap.',
          '<strong>No dangling references:</strong> Rust forbids returning a reference to a local variable that will be dropped when the function ends.'
        ],
        code: 'fn add_exclaim(s: &mut String) {\n    s.push_str("!");\n}\n\nfn main() {\n    let mut greeting = String::from("Hello");\n    add_exclaim(&mut greeting); // exclusive mutable borrow\n    println!("{greeting}");     // "Hello!"\n\n    // Borrow conflict example (overlapping borrows):\n    // let r1 = &greeting;\n    // let r2 = &mut greeting;  // error E0502 while `r1` is still used below!\n    // println!("{r1} {r2}");\n}',
        beginner: {
          title: 'Why can’t I have a reader and a writer at the same time?',
          body: 'Imagine reading a list while someone else deletes items out from under you — in other languages that causes crashes or scrambled data. Rust’s <strong>borrow checker</strong> prevents this at compile time. Note that a borrow ends as soon as its <em>last use</em> finishes, so sequential borrows (read first, finish reading, then mutate) work seamlessly!'
        },
        callout: { type: 'important', text: 'One mutable borrow OR many immutable borrows — never both overlapping. This single rule prevents data races and iterator invalidation before your code ever runs.' }
      },
      {
        heading: 'Slices (&str and &[T]): Borrowing Part of a Value',
        body: 'A <strong>slice</strong> borrows a contiguous window of a string (<code>&amp;str</code>) or collection (<code>&amp;[T]</code>) without copying any data.',
        points: [
          '<strong>Range syntax:</strong> <code>&amp;s[0..5]</code> (or shorthand <code>&amp;s[..5]</code>), <code>&amp;s[6..]</code> (to the end), and <code>&amp;s[..]</code> (entire string).',
          '<strong>String literals are slices:</strong> <code>"hello"</code> already has type <code>&amp;str</code>.',
          '<strong>Prefer <code>&amp;str</code> over <code>&amp;String</code> in parameters:</strong> Callers can pass either a <code>&amp;String</code> or a string literal <code>"hi"</code> effortlessly.'
        ],
        code: 'let text = String::from("hello rust");\nlet first = &text[..5];   // "hello" (index 0 up to 5)\nlet second = &text[6..];  // "rust"  (index 6 to end)\n\nlet nums = [10, 20, 30, 40];\nlet middle: &[i32] = &nums[1..3]; // borrows [20, 30]\n\n// Using `find` + slice syntax to get text before a space:\nfn first_word(s: &str) -> &str {\n    match s.find(\' \') {\n        Some(idx) => &s[..idx],\n        None => s,\n    }\n}',
        beginner: {
          title: 'What is `Some(idx)` / `None` in `s.find(\' \')`?',
          body: '<code>s.find(\' \')</code> searches for the first space. Because a string might <em>not</em> contain a space, it returns an <code>Option</code>: either <code>Some(idx)</code> with the byte position of the space, or <code>None</code> if there isn’t one. Matching on both lets you safely slice <code>&amp;s[..idx]</code> or return the whole string <code>s</code>! (You will dive deeper into <code>Option</code> in Chapter 6.)'
        }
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
        explain: '&str is more general and works seamlessly with literals, slices, and &String.'
      },
      {
        q: 'Given `let nums = [10, 20, 30, 40];`, what does the slice `&nums[1..3]` borrow?',
        options: ['[10, 20, 30]', '[20, 30]', '[20, 30, 40]', '[10, 20]'],
        answer: 1,
        explain: 'Range 1..3 starts at index 1 (20) and stops before index 3, yielding [20, 30].'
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
      },
      {
        id: 'ex04_mut_borrow',
        title: 'borrow1: Mutate In Place with &mut',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Fix `shout` and its call site so it appends "!!!" to the caller’s String in place using a mutable reference.',
        instructions: 'Change `shout` to accept `&mut String`, make `msg` mutable, and pass `&mut msg`.',
        starterCode: `fn shout(s: &String) {
    // ERROR: cannot mutate through an immutable reference!
    s.push_str("!!!");
}

fn make_excited(input: &str) -> String {
    let msg = String::from(input);
    shout(&msg);
    msg
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_make_excited() {
        assert_eq!(make_excited("rust"), "rust!!!");
        assert_eq!(make_excited("go"), "go!!!");
    }
}
`,
        hints: [
          'Change `fn shout(s: &String)` to `fn shout(s: &mut String)`.',
          'Declare `let mut msg = String::from(input);` and call `shout(&mut msg);`.'
        ],
        solution: `fn shout(s: &mut String) {
    s.push_str("!!!");
}

fn make_excited(input: &str) -> String {
    let mut msg = String::from(input);
    shout(&mut msg);
    msg
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_make_excited() {
        assert_eq!(make_excited("rust"), "rust!!!");
        assert_eq!(make_excited("go"), "go!!!");
    }
}
`,
        errorTips: {
          E0596: 'Cannot borrow as mutable: mark the variable `let mut` and pass `&mut` to a `&mut String` parameter.'
        }
      }
    ]
  }
];
