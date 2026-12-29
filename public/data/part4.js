window.LEARN_RUST_PARTS = window.LEARN_RUST_PARTS || {};
window.LEARN_RUST_PARTS.part4 = [
  {
    id: 13,
    part: 4,
    partTitle: 'Idiomatic & Concurrent Rust',
    title: 'Functional Language Features',
    subtitle: 'Closures, iterator adapters, lazy evaluation, and zero-cost pipelines',
    duration: '25 min',
    tags: ['closures', 'Iterator', 'map', 'filter'],
    sections: [
      {
        heading: 'Writing Closures (|x| ...)',
        body: 'A <strong>closure</strong> is an anonymous inline function (<code>|x| x + 1</code>) that infers types automatically and can capture variables from its surrounding scope.',
        points: [
          '<strong>Syntax:</strong> Parameters go inside pipes <code>|a, b|</code> instead of parentheses; braces are optional for single expressions.',
          '<strong>Type inference:</strong> Unlike <code>fn</code>, you rarely need to annotate closure parameter or return types.',
          '<strong>Environment capture:</strong> Closures can read variables defined right above them without passing them as extra arguments.'
        ],
        code: 'let factor = 3;\nlet scale = |n| n * factor; // captures `factor` from surrounding scope!\n\nprintln!("{}", scale(4));   // 12\nprintln!("{}", scale(10));  // 30',
        beginner: {
          title: 'How is a closure different from a regular `fn`?',
          body: 'A regular <code>fn</code> is standalone — it can only see its own parameters. A closure is like a tiny helper function you write on the spot that can also reach out and use local variables like <code>factor</code> from the surrounding function.'
        }
      },
      {
        heading: 'How Closures Capture: Fn, FnMut, FnOnce & move',
        body: 'Depending on how a closure uses captured variables, Rust automatically implements <code>Fn</code>, <code>FnMut</code>, or <code>FnOnce</code> — and <code>move ||</code> forces ownership transfer.',
        points: [
          '<strong><code>Fn</code>:</strong> Borrows immutably (or captures nothing) — can be called any number of times.',
          '<strong><code>FnMut</code>:</strong> Borrows mutably so it can change captured values — requires <code>let mut</code> on the closure.',
          '<strong><code>FnOnce</code>:</strong> Consumes/moves captured values — can be called <strong>at most once</strong>.',
          '<strong><code>move || ...</code>:</strong> Forces the closure to take ownership of captured values (essential when spawning threads).'
        ],
        code: 'let mut count = 0;\nlet mut inc = || count += 1; // implements FnMut\ninc();\ninc();\nassert_eq!(count, 2);\n\nlet name = String::from("Rust");\nlet consume = move || println!("{name}"); // takes ownership of `name`\nconsume();',
        beginner: {
          title: 'Do I have to choose Fn / FnMut / FnOnce when writing a closure?',
          body: 'No! Rust figures it out automatically based on what your closure body does. You only write <code>Fn</code>, <code>FnMut</code>, or <code>FnOnce</code> when writing a function that <em>accepts</em> a closure as a parameter.'
        }
      },
      {
        heading: 'Iterators: iter(), iter_mut() & into_iter()',
        body: 'Every iterator implements the <code>Iterator</code> trait with one core method: <code>next(&amp;mut self) -&gt; Option&lt;Self::Item&gt;</code>, yielding <code>Some(item)</code> until <code>None</code>.',
        points: [
          '<strong><code>v.iter()</code>:</strong> Borrows each element immutably (<code>&amp;T</code>) — keeps <code>v</code> intact.',
          '<strong><code>v.iter_mut()</code>:</strong> Borrows each element mutably (<code>&amp;mut T</code>) for in-place updates.',
          '<strong><code>v.into_iter()</code>:</strong> Takes ownership of each element (<code>T</code>) and consumes <code>v</code>.'
        ],
        code: 'let nums = vec![10, 20, 30];\nlet mut it = nums.iter();\nassert_eq!(it.next(), Some(&10));\nassert_eq!(it.next(), Some(&20));\nassert_eq!(it.next(), Some(&30));\nassert_eq!(it.next(), None);',
        beginner: {
          title: 'That’s what `for x in nums` actually uses under the hood!',
          body: 'Every <code>for</code> loop in Rust simply calls <code>.into_iter()</code> and repeatedly calls <code>.next()</code> until it gets <code>None</code>.'
        }
      },
      {
        heading: 'Lazy Adapters & Consuming Adapters',
        body: 'Iterators are <strong>lazy</strong>: chaining adapters like <code>.filter()</code> and <code>.map()</code> does <em>zero work</em> until a <strong>consuming adapter</strong> like <code>.collect()</code> or <code>.sum()</code> runs the pipeline.',
        points: [
          '<strong>Iterator adapters (lazy):</strong> <code>.filter(...)</code>, <code>.map(...)</code>, <code>.take(n)</code>, <code>.enumerate()</code> return a new iterator.',
          '<strong>Consuming adapters (eager):</strong> <code>.collect()</code>, <code>.sum()</code>, <code>.count()</code>, <code>.any(...)</code>, <code>.find(...)</code> drive the iterator to produce a final value.',
          '<strong>Zero-cost speed:</strong> The compiler fuses pipelines into tight loops with no intermediate temporary vectors.'
        ],
        code: 'let sum_even_squares: i32 = (1..=6)\n    .filter(|n| n % 2 == 0) // keep 2, 4, 6\n    .map(|n| n * n)         // transform to 4, 16, 36\n    .sum();                 // consumes pipeline -> 56',
        beginner: {
          title: 'Why do you sometimes see `|&&n|` in `.filter()`?',
          body: '<code>nums.iter()</code> yields <code>&amp;i32</code>, and <code>.filter()</code> passes a reference to <em>that</em> item (<code>&amp;&amp;i32</code>) so it doesn’t move the item while checking it. Writing <code>|&amp;&amp;n|</code> (or calling <code>.copied()</code> first!) cleanly unwraps the plain <code>i32</code>.'
        },
        callout: { type: 'tip', text: 'Rust compiles iterator pipelines into tight machine-code loops with no extra heap allocations — matching hand-written imperative loops.' }
      },
      {
        heading: 'Choosing Between Loops and Iterators',
        body: 'Both styles are idiomatic in Rust: use <strong>iterator pipelines</strong> for clean data transformations, and <code>for</code> loops for complex control flow or early returns.',
        points: [
          '<strong>Prefer iterators:</strong> Filtering, mapping, summing, or collecting sequences (<code>filter</code> → <code>map</code> → <code>collect</code>).',
          '<strong>Prefer <code>for</code> loops:</strong> Early <code>return</code> / <code>break</code> with <code>?</code>, multiple mutable accumulators, or side effects that read clearer step-by-step.'
        ],
        code: '// Clean pipeline:\nlet doubled: Vec<i32> = [1, 2, 3].iter().map(|&x| x * 2).collect();\n\n// Clear imperative loop when returning early with `?`:\nfn parse_all(items: &[&str]) -> Result<Vec<i32>, std::num::ParseIntError> {\n    let mut out = Vec::new();\n    for s in items { out.push(s.parse()?); }\n    Ok(out)\n}',
        beginner: {
          title: 'You never have to force an iterator if a `for` loop reads clearer',
          body: 'Readability wins every time. Start with whichever feels clearest, and use iterator chains once <code>.filter()</code> / <code>.map()</code> / <code>.collect()</code> feel natural.'
        }
      }
    ],
    quiz: [
      {
        q: 'When does an iterator chain like `v.iter().map(|x| x * 2)` actually execute?',
        options: ['Immediately when .map() is called', 'Only when consumed (e.g. .collect(), .sum(), or a for loop)', 'At compile time', 'On a background thread'],
        answer: 1,
        explain: 'Rust iterators are lazy; adapters do no work until a consuming adapter pulls values through.'
      },
      {
        q: 'What does the `move` keyword do before a closure `move || ...`?',
        options: ['Runs the closure asynchronously', 'Forces the closure to take ownership of captured values', 'Makes the closure immutable', 'Allocates the closure on the heap'],
        answer: 1,
        explain: 'move transfers ownership of captured environment variables into the closure (essential for threads).'
      },
      {
        q: 'Which closure trait can be called at most once because it consumes captured values?',
        options: ['Fn', 'FnMut', 'FnOnce', 'Copy'],
        answer: 2,
        explain: 'FnOnce moves captured values out of its body, so it can only be invoked once.'
      },
      {
        q: 'Which method creates an iterator that yields immutable references (`&T`) without consuming a `Vec<T>`?',
        options: ['v.into_iter()', 'v.iter()', 'v.iter_mut()', 'v.drain()'],
        answer: 1,
        explain: 'v.iter() borrows each element as &T so v remains usable afterward.'
      }
    ],
    exercise: {
      id: 'ex13_iterators',
      title: 'iterators2: Functional Pipeline',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Use iterator adapters (no manual `for` loop mutation) to implement `sum_even_squares`.',
      instructions: 'Filter `nums` to even numbers, square each, and sum them.',
      starterCode: `fn sum_even_squares(nums: &[i32]) -> i32 {
    // TODO: Use .iter(), .filter(), .map(), .sum()
    let _ = nums;
    0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sum_even_squares() {
        assert_eq!(sum_even_squares(&[1, 2, 3, 4, 5, 6]), 56);
        assert_eq!(sum_even_squares(&[1, 3, 5]), 0);
    }
}
`,
      hints: [
        'Start with `nums.iter().filter(|&&n| n % 2 == 0)`.',
        'Chain `.map(|&n| n * n).sum()`.'
      ],
      solution: `fn sum_even_squares(nums: &[i32]) -> i32 {
    nums.iter()
        .filter(|&&n| n % 2 == 0)
        .map(|&n| n * n)
        .sum()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sum_even_squares() {
        assert_eq!(sum_even_squares(&[1, 2, 3, 4, 5, 6]), 56);
        assert_eq!(sum_even_squares(&[1, 3, 5]), 0);
    }
}
`,
      errorTips: {}
    },
    extraExercises: [
      {
        id: 'ex13_closures',
        title: 'closures1: Custom Filter Closure',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `keep_matching` taking a closure predicate `F: Fn(&i32) -> bool`.',
        instructions: 'Filter `nums` using `predicate` and collect matching numbers into a `Vec<i32>`.',
        starterCode: `fn keep_matching<F>(nums: &[i32], predicate: F) -> Vec<i32>
where
    F: Fn(&i32) -> bool,
{
    // TODO: Filter nums using predicate and collect into Vec<i32>
    let _ = (nums, predicate);
    vec![]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_keep_matching() {
        let min = 10;
        let out = keep_matching(&[3, 10, 15, 7, 22], |&n| n >= min);
        assert_eq!(out, vec![10, 15, 22]);
    }
}
`,
        hints: [
          'Call `nums.iter().copied().filter(|n| predicate(n)).collect()`.'
        ],
        solution: `fn keep_matching<F>(nums: &[i32], predicate: F) -> Vec<i32>
where
    F: Fn(&i32) -> bool,
{
    nums.iter().copied().filter(|n| predicate(n)).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_keep_matching() {
        let min = 10;
        let out = keep_matching(&[3, 10, 15, 7, 22], |&n| n >= min);
        assert_eq!(out, vec![10, 15, 22]);
    }
}
`,
        errorTips: {}
      }
    ]
  },
  {
    id: 14,
    part: 4,
    partTitle: 'Idiomatic & Concurrent Rust',
    title: 'More About Cargo and Crates.io',
    subtitle: 'Release profiles, workspaces, doc comments, and pub use re-exports',
    duration: '15 min',
    tags: ['Cargo', 'workspaces', 'doc tests', 'pub use'],
    sections: [
      {
        heading: 'Customizing Build Speed vs. Runtime Speed (Profiles)',
        body: 'Cargo separates <strong>dev</strong> builds (fast compilation) from <strong>release</strong> builds (maximum speed), and you can tune both in <code>Cargo.toml</code>.',
        points: [
          '<strong><code>[profile.dev]</code>:</strong> Used by <code>cargo build</code>; defaults to <code>opt-level = 0</code> so recompiles finish quickly.',
          '<strong><code>[profile.release]</code>:</strong> Used by <code>cargo build --release</code>; defaults to <code>opt-level = 3</code> for full optimizations.'
        ],
        code: '# In Cargo.toml:\n[profile.dev]\nopt-level = 1      # slightly faster debug runs\n\n[profile.release]\nopt-level = 3      # maximum runtime optimization',
        beginner: {
          title: 'Why is `cargo build --release` slower to compile?',
          body: 'Because the compiler spends extra seconds analyzing and optimizing your code (inlining functions, removing unused paths, vectorizing loops) so the final executable runs dramatically faster.'
        }
      },
      {
        heading: 'Doc Comments (/// and //!) & Runnable Doc Tests',
        body: 'Write API docs in Markdown with <code>///</code> (for the next item) or <code>//!</code> (for the enclosing crate/module) — and <code>cargo test</code> automatically runs your doc examples!',
        points: [
          '<strong><code>cargo doc --open</code>:</strong> Builds searchable local HTML documentation for your crate and all dependencies.',
          '<strong>Executable doc tests:</strong> Any fenced code block inside <code>///</code> is compiled and tested by <code>cargo test</code> so docs never go stale.'
        ],
        code: '//! Tiny math utilities.\n\n/// Adds one to the number given.\n///\n/// # Examples\n/// ```\n/// assert_eq!(6, add_one(5));\n/// ```\npub fn add_one(x: i32) -> i32 { x + 1 }',
        beginner: {
          title: 'Doc comments double as free unit tests',
          body: 'Whenever you change how a function behaves, running <code>cargo test</code> immediately tells you if any code example in your documentation broke!'
        }
      },
      {
        heading: 'Clean Public APIs with pub use Re-Exports',
        body: 'Writing <code>pub use internal::Item;</code> at the top of your crate re-exports deeply nested items under a short, ergonomic path.',
        points: [
          '<strong>Cleaner imports:</strong> Callers write <code>use art::PrimaryColor;</code> instead of <code>use art::kinds::PrimaryColor;</code>.',
          '<strong>Safe refactoring:</strong> You can reorganize internal modules later without breaking external callers.'
        ],
        code: 'pub use self::kinds::PrimaryColor;\npub use self::utils::mix;',
        beginner: {
          title: 'Think of `pub use` as a front-desk shortcut',
          body: 'Your warehouse (internal modules) can have as many aisles as you need, while <code>pub use</code> puts the items users actually want right on the front counter.'
        }
      },
      {
        heading: 'Cargo Workspaces for Multi-Crate Projects',
        body: 'A <strong>Cargo workspace</strong> groups related crates in one repository so they share a single <code>Cargo.lock</code> and compiled <code>target/</code> folder.',
        points: [
          '<strong>Single <code>target/</code>:</strong> Shared dependencies compile once instead of once per sub-crate.',
          '<strong>Run a specific crate:</strong> <code>cargo run -p my_cli</code> or test everything with <code>cargo test --workspace</code>.'
        ],
        code: '# Root Cargo.toml:\n[workspace]\nresolver = "2"\nmembers = ["my_core", "my_cli"]',
        beginner: {
          title: 'When do I need a workspace?',
          body: 'When your project grows into multiple tightly connected crates (for example, a shared library crate + a CLI binary + a web server) that you want to develop and version together.'
        }
      },
      {
        heading: 'Publishing & Semantic Versioning (SemVer)',
        body: 'Share open-source crates on <code>crates.io</code> with <code>cargo publish</code>, following <strong>Semantic Versioning</strong> (<code>MAJOR.MINOR.PATCH</code>).',
        points: [
          '<strong>Required metadata:</strong> Set <code>name</code>, <code>version</code>, <code>description</code>, and <code>license</code> in <code>Cargo.toml</code>.',
          '<strong>SemVer rules:</strong> Bump <code>PATCH</code> for bug fixes, <code>MINOR</code> for backwards-compatible additions, and <code>MAJOR</code> for breaking changes.',
          '<strong><code>cargo yank</code>:</strong> Prevents new projects from picking up a broken version without deleting existing lockfiles.'
        ],
        code: '[package]\nname = "my_cool_crate"\nversion = "0.1.0"\nedition = "2021"\ndescription = "Helpful utilities"\nlicense = "MIT OR Apache-2.0"',
        beginner: {
          title: 'Why is `MIT OR Apache-2.0` so common in Rust?',
          body: 'Rust itself is dual-licensed under MIT and Apache-2.0, so most crates on <code>crates.io</code> follow the same convention for maximum compatibility.'
        }
      }
    ],
    quiz: [
      {
        q: 'Which comment syntax generates API documentation with `cargo doc`?',
        options: ['//', '/* */', '/// (or //! for inner module docs)', '##'],
        answer: 2,
        explain: 'Triple-slash /// documents the following item; //! documents the enclosing crate/module.'
      },
      {
        q: 'What is a key benefit of a Cargo workspace?',
        options: ['It removes the borrow checker', 'Member crates share a single Cargo.lock and compiled target directory', 'It deploys to crates.io automatically', 'It replaces Rust tests with JS tests'],
        answer: 1,
        explain: 'Workspaces keep dependencies consistent and avoid recompiling shared deps per crate.'
      },
      {
        q: 'What does `pub use internal::Widget;` at the crate root accomplish?',
        options: ['Deletes Widget', 'Re-exports Widget so callers can import it via a cleaner top-level path', 'Makes Widget immutable', 'Disables doc tests'],
        answer: 1,
        explain: 'pub use decouples your internal module layout from your public API.'
      },
      {
        q: 'What happens to code examples placed inside `///` doc comments when you run `cargo test`?',
        options: ['They are ignored', 'They are compiled and executed as doc tests', 'They are deleted in release mode', 'They only run with cargo doc'],
        answer: 1,
        explain: 'Cargo compiles and runs fenced Rust examples in doc comments automatically during `cargo test`.'
      }
    ],
    exercise: {
      id: 'ex14_cargo_api',
      title: 'api1: Clean Re-Export with pub use',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Re-export `PrimaryColor` and `mix` from the `art` module using `pub use` so consumers can access `art::PrimaryColor` and `art::mix` directly.',
      instructions: 'Add `pub use` statements inside `mod art` without moving the inner modules.',
      starterCode: `mod art {
    // TODO: Re-export PrimaryColor from kinds and mix from utils

    pub mod kinds {
        #[derive(Debug, PartialEq)]
        pub enum PrimaryColor {
            Red,
            Yellow,
            Blue,
        }
    }

    pub mod utils {
        use super::kinds::PrimaryColor;
        pub fn mix(c1: PrimaryColor, c2: PrimaryColor) -> &'static str {
            match (c1, c2) {
                (PrimaryColor::Red, PrimaryColor::Yellow) => "Orange",
                (PrimaryColor::Yellow, PrimaryColor::Blue) => "Green",
                _ => "Mixed",
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::art::{mix, PrimaryColor};

    #[test]
    fn test_reexport() {
        assert_eq!(mix(PrimaryColor::Red, PrimaryColor::Yellow), "Orange");
    }
}
`,
      hints: [
        'Add `pub use self::kinds::PrimaryColor;` inside `mod art`.',
        'Add `pub use self::utils::mix;` inside `mod art`.'
      ],
      solution: `mod art {
    pub use self::kinds::PrimaryColor;
    pub use self::utils::mix;

    pub mod kinds {
        #[derive(Debug, PartialEq)]
        pub enum PrimaryColor {
            Red,
            Yellow,
            Blue,
        }
    }

    pub mod utils {
        use super::kinds::PrimaryColor;
        pub fn mix(c1: PrimaryColor, c2: PrimaryColor) -> &'static str {
            match (c1, c2) {
                (PrimaryColor::Red, PrimaryColor::Yellow) => "Orange",
                (PrimaryColor::Yellow, PrimaryColor::Blue) => "Green",
                _ => "Mixed",
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::art::{mix, PrimaryColor};

    #[test]
    fn test_reexport() {
        assert_eq!(mix(PrimaryColor::Red, PrimaryColor::Yellow), "Orange");
    }
}
`,
      errorTips: {
        E0432: 'Unresolved import — make sure `PrimaryColor` and `mix` are re-exported with `pub use`.'
      }
    }
  },
  {
    id: 15,
    part: 4,
    partTitle: 'Idiomatic & Concurrent Rust',
    title: 'Smart Pointers',
    subtitle: 'Box<T>, Deref, Drop, Rc<T>, and RefCell<T> interior mutability',
    duration: '25 min',
    tags: ['Box', 'Rc', 'RefCell', 'Drop'],
    sections: [
      {
        heading: 'What Makes a Smart Pointer? (Deref & Drop)',
        body: 'Unlike plain references (<code>&amp;T</code>) that only borrow data, <strong>smart pointers</strong> are structs that <em>own</em> the data they point to and implement <code>Deref</code> and <code>Drop</code>.',
        points: [
          '<strong><code>Deref</code>:</strong> Lets a smart pointer act like a regular reference with <code>*</code> (and powers automatic <em>deref coercion</em>, e.g. <code>&amp;String</code> → <code>&amp;str</code>).',
          '<strong><code>Drop</code>:</strong> Automatically runs cleanup code (freeing heap memory, closing files, releasing locks) when the value leaves scope.',
          '<strong>Already used:</strong> <code>String</code> and <code>Vec&lt;T&gt;</code> are smart pointers too!'
        ],
        code: 'struct CustomGuard(&\'static str);\n\nimpl Drop for CustomGuard {\n    fn drop(&mut self) {\n        println!("Cleaning up {}", self.0);\n    }\n}\n\n{\n    let _g = CustomGuard("temp resource");\n} // `drop()` runs automatically right here!',
        beginner: {
          title: 'You don’t need `delete` or `finally` blocks',
          body: 'Because <code>Drop</code> runs automatically at the closing <code>}</code> (even if a function returns early with <code>?</code>), Rust cleans up memory, files, and locks deterministically without forgetting.'
        }
      },
      {
        heading: 'Box<T>: Heap Allocation & Recursive Types',
        body: '<code>Box&lt;T&gt;</code> stores a single owned value on the heap behind a fixed-size stack pointer, making recursive data structures possible.',
        points: [
          '<strong>Known size:</strong> A recursive enum like <code>Cons(i32, List)</code> would have infinite stack size; wrapping the inner list in <code>Box&lt;List&gt;</code> gives it a known pointer size.',
          '<strong>Zero overhead access:</strong> Dereference a <code>Box&lt;T&gt;</code> with <code>*b</code> or call methods on it directly.'
        ],
        code: 'enum List {\n    Cons(i32, Box<List>),\n    Nil,\n}\n\nlet b = Box::new(5);\nassert_eq!(*b, 5);',
        beginner: {
          title: 'Why can’t Rust size a recursive enum without Box?',
          body: 'Imagine a box that contains another box of the exact same size, forever — it would take infinite space! Putting a <code>Box&lt;List&gt;</code> inside stores just a tiny fixed-size address pointing to the next node on the heap.'
        }
      },
      {
        heading: 'Rc<T>: Single-Threaded Shared Ownership',
        body: '<code>Rc&lt;T&gt;</code> (Reference Counted) allows <strong>multiple owners</strong> to share immutable data on a single thread and frees it when the last owner drops.',
        points: [
          '<strong>Cheap clones:</strong> <code>Rc::clone(&amp;a)</code> only increments a counter — it never deep-copies the data.',
          '<strong>Inspect count:</strong> <code>Rc::strong_count(&amp;a)</code> tells you how many owners currently exist.',
          '<strong>Cycle safety:</strong> Pair with <code>Weak&lt;T&gt;</code> when building parent/child graphs so reference cycles don’t leak memory.'
        ],
        code: 'use std::rc::Rc;\n\nlet shared = Rc::new(String::from("config"));\nlet handle1 = Rc::clone(&shared);\nlet handle2 = Rc::clone(&shared);\nassert_eq!(Rc::strong_count(&shared), 3);',
        beginner: {
          title: 'Analogy: Turning off the TV when the last person leaves the room',
          body: '<code>Rc&lt;T&gt;</code> counts how many people are watching the TV. Each <code>Rc::clone</code> adds 1 viewer; each drop subtracts 1. Only when the count reaches <code>0</code> does Rust turn off the TV (free the data).'
        }
      },
      {
        heading: 'RefCell<T>: Interior Mutability at Runtime',
        body: '<code>RefCell&lt;T&gt;</code> lets you mutate data even through an immutable <code>&amp;self</code> reference by checking Rust’s borrow rules at <strong>runtime</strong> instead of compile time.',
        points: [
          '<strong><code>.borrow()</code> / <code>.borrow_mut()</code>:</strong> Returns smart-pointer guards that enforce "one mutable OR many immutable borrows".',
          '<strong>Runtime panic on violation:</strong> Holding two active <code>.borrow_mut()</code> guards simultaneously panics at runtime.',
          '<strong>Common combo:</strong> <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> enables multiple owners that can also mutate shared data on a single thread.'
        ],
        code: 'use std::cell::RefCell;\n\nlet log = RefCell::new(vec!["boot"]);\nlog.borrow_mut().push("ready"); // mutates even though `log` is not `mut`!\nassert_eq!(log.borrow().len(), 2);',
        beginner: {
          title: 'When is RefCell actually useful?',
          body: 'Classic examples are mock loggers in unit tests (where a trait method takes <code>&amp;self</code>, not <code>&amp;mut self</code>, yet your test wants to record every call) and single-threaded caches or graphs.'
        },
        callout: { type: 'important', text: '<code>Rc&lt;T&gt;</code> and <code>RefCell&lt;T&gt;</code> are strictly <strong>single-threaded</strong>. For multi-threaded sharing, Chapter 16 introduces <code>Arc&lt;T&gt;</code> and <code>Mutex&lt;T&gt;</code>.' }
      },
      {
        heading: 'Smart Pointer Quick Picker',
        body: 'Choose the simplest pointer that matches your ownership and mutability needs — always start with plain ownership or <code>&amp;T</code> before reaching for smart pointers.',
        points: [
          '<strong>Single owner on heap / recursive type:</strong> <code>Box&lt;T&gt;</code>.',
          '<strong>Multiple read-only owners (1 thread):</strong> <code>Rc&lt;T&gt;</code>.',
          '<strong>Mutate through <code>&amp;T</code> (1 thread):</strong> <code>RefCell&lt;T&gt;</code> (or <code>Rc&lt;RefCell&lt;T&gt;&gt;</code>).',
          '<strong>Shared across OS threads:</strong> <code>Arc&lt;T&gt;</code> / <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> (next chapter!).'
        ],
        beginner: {
          title: 'Rule of thumb for beginners',
          body: 'Most everyday Rust code only needs normal values, <code>&amp;T</code>, <code>&amp;mut T</code>, <code>Vec</code>, and <code>String</code>. Reach for <code>Box</code>, <code>Rc</code>, or <code>RefCell</code> only when the compiler or data structure specifically calls for them.'
        }
      }
    ],
    quiz: [
      {
        q: 'Why does a recursive enum like `enum List { Cons(i32, List), Nil }` fail to compile without `Box`?',
        options: ['Enums cannot hold i32', 'It would have infinite size on the stack', 'List must implement Copy', 'Recursion is forbidden in Rust'],
        answer: 1,
        explain: 'Box<List> introduces indirection so Rust knows the fixed pointer size at compile time.'
      },
      {
        q: 'Which smart pointer allows multiple owners of the same immutable data on a single thread?',
        options: ['Box<T>', 'Rc<T>', 'Mutex<T>', 'Option<T>'],
        answer: 1,
        explain: 'Rc<T> (Reference Counted) tracks active owners and drops the data when the count reaches zero.'
      },
      {
        q: 'What happens if you call `.borrow_mut()` twice simultaneously on a `RefCell<T>`?',
        options: ['Compile error', 'It panics at runtime', 'It silently overwrites memory', 'It blocks the thread'],
        answer: 1,
        explain: 'RefCell enforces Rust borrowing rules dynamically at runtime and panics on violation.'
      },
      {
        q: 'What does `Rc::clone(&a)` do to the underlying value inside `Rc<T>`?',
        options: ['Performs a deep copy on the heap', 'Increments the reference count without copying the inner data', 'Moves `a` and invalidates it', 'Locks a mutex'],
        answer: 1,
        explain: 'Rc::clone is O(1) — it only increments the strong reference counter.'
      }
    ],
    exercise: {
      id: 'ex15_smart_pointers',
      title: 'box1: Recursive Linked List Length',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Fix the recursive `List` definition using `Box<List>` and compute its length.',
      instructions: 'Wrap the recursive `List` in `Box<List>` and implement `len(&self)`.',
      starterCode: `enum List {
    // TODO: Wrap the recursive List in Box<List>
    Cons(i32, List),
    Nil,
}

impl List {
    fn len(&self) -> usize {
        // TODO: Recursively count Cons nodes
        0
    }
}

#[cfg(test)]
mod tests {
    use super::List::{Cons, Nil};

    #[test]
    fn test_list_len() {
        let list = Cons(1, Box::new(Cons(2, Box::new(Cons(3, Box::new(Nil))))));
        assert_eq!(list.len(), 3);
        assert_eq!(Nil.len(), 0);
    }
}
`,
      hints: [
        'Change `Cons(i32, List)` to `Cons(i32, Box<List>)`.',
        'Match `self`: `List::Cons(_, tail) => 1 + tail.len(), List::Nil => 0`.'
      ],
      solution: `enum List {
    Cons(i32, Box<List>),
    Nil,
}

impl List {
    fn len(&self) -> usize {
        match self {
            List::Cons(_, tail) => 1 + tail.len(),
            List::Nil => 0,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::List::{Cons, Nil};

    #[test]
    fn test_list_len() {
        let list = Cons(1, Box::new(Cons(2, Box::new(Cons(3, Box::new(Nil))))));
        assert_eq!(list.len(), 3);
        assert_eq!(Nil.len(), 0);
    }
}
`,
      errorTips: {
        E0072: 'Recursive type has infinite size! Wrap the inner `List` with `Box<List>`.'
      }
    },
    extraExercises: [
      {
        id: 'ex15_refcell',
        title: 'refcell1: Interior Mutability Log',
        difficulty: 'Medium',
        mode: 'test',
        prompt: 'Record messages inside `Logger` through an immutable `&self` method using `RefCell<Vec<String>>`.',
        instructions: 'Push `msg.to_string()` into `self.entries.borrow_mut()`.',
        starterCode: `use std::cell::RefCell;

struct Logger {
    entries: RefCell<Vec<String>>,
}

impl Logger {
    fn new() -> Self {
        Self { entries: RefCell::new(vec![]) }
    }

    fn log(&self, msg: &str) {
        // TODO: Mutate entries via borrow_mut()
        let _ = msg;
    }

    fn count(&self) -> usize {
        self.entries.borrow().len()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_logger() {
        let logger = Logger::new();
        logger.log("started");
        logger.log("ready");
        assert_eq!(logger.count(), 2);
    }
}
`,
        hints: [
          'Use `self.entries.borrow_mut().push(msg.to_string());`.'
        ],
        solution: `use std::cell::RefCell;

struct Logger {
    entries: RefCell<Vec<String>>,
}

impl Logger {
    fn new() -> Self {
        Self { entries: RefCell::new(vec![]) }
    }

    fn log(&self, msg: &str) {
        self.entries.borrow_mut().push(msg.to_string());
    }

    fn count(&self) -> usize {
        self.entries.borrow().len()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_logger() {
        let logger = Logger::new();
        logger.log("started");
        logger.log("ready");
        assert_eq!(logger.count(), 2);
    }
}
`,
        errorTips: {}
      },
      {
        id: 'ex15_rc',
        title: 'rc1: Shared Ownership with Rc<T>',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `share_n_times` returning a `Vec<Rc<String>>` containing `n` shared handles to the same `Rc<String>`.',
        instructions: 'Create one `Rc::new(String::from(text))` and push `Rc::clone(&root)` `n` times.',
        starterCode: `use std::rc::Rc;

fn share_n_times(text: &str, n: usize) -> Vec<Rc<String>> {
    // TODO: Create one Rc<String> and clone the handle n times
    let _ = (text, n);
    vec![]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_share_rc() {
        let handles = share_n_times("shared", 3);
        assert_eq!(handles.len(), 3);
        assert_eq!(Rc::strong_count(&handles[0]), 3);
        assert_eq!(*handles[2], "shared");
    }
}
`,
        hints: [
          'Start with `let root = Rc::new(String::from(text));`.',
          'Return `(0..n).map(|_| Rc::clone(&root)).collect()` (note `root` drops at the end of the function, leaving `strong_count == n`).'
        ],
        solution: `use std::rc::Rc;

fn share_n_times(text: &str, n: usize) -> Vec<Rc<String>> {
    let root = Rc::new(String::from(text));
    (0..n).map(|_| Rc::clone(&root)).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_share_rc() {
        let handles = share_n_times("shared", 3);
        assert_eq!(handles.len(), 3);
        assert_eq!(Rc::strong_count(&handles[0]), 3);
        assert_eq!(*handles[2], "shared");
    }
}
`,
        errorTips: {}
      }
    ]
  },
  {
    id: 16,
    part: 4,
    partTitle: 'Idiomatic & Concurrent Rust',
    title: 'Fearless Concurrency',
    subtitle: 'Threads, move closures, mpsc channels, and Arc<Mutex<T>>',
    duration: '25 min',
    tags: ['thread', 'mpsc', 'Arc', 'Mutex'],
    sections: [
      {
        heading: 'Spawning Threads, move Closures & join()',
        body: 'Spawn OS threads with <code>std::thread::spawn(move || { ... })</code> and wait for them to finish by calling <code>handle.join().unwrap()</code>.',
        points: [
          '<strong>Why <code>move</code>:</strong> A spawned thread could outlive the function that started it, so it must <em>own</em> any variables it captures.',
          '<strong><code>join()</code>:</strong> Blocks until the worker thread finishes; without it, exiting <code>main()</code> kills background threads early.'
        ],
        code: 'use std::thread;\n\nlet msg = String::from("hello from worker");\nlet handle = thread::spawn(move || {\n    println!("{msg}");\n    42 // threads can return a value!\n});\nlet answer = handle.join().unwrap(); // 42',
        beginner: {
          title: 'What is a thread?',
          body: 'A thread is an independent worker executing instructions alongside your main program (often on a separate CPU core). Rust calls concurrency "fearless" because the ownership rules stop whole classes of multi-threaded crashes at compile time.'
        }
      },
      {
        heading: 'Message Passing with mpsc Channels',
        body: 'Threads can communicate safely without shared memory by sending owned values through a channel created with <code>std::sync::mpsc::channel()</code>.',
        points: [
          '<strong><code>mpsc</code> = multiple producer, single consumer:</strong> Clone the sender (<code>tx.clone()</code>) for multiple threads feeding one receiver (<code>rx</code>).',
          '<strong>Ownership transfer:</strong> Calling <code>tx.send(val)</code> moves <code>val</code> into the channel so the sender cannot accidentally modify it afterward.',
          '<strong>Iterating <code>rx</code>:</strong> <code>for msg in rx</code> receives messages until every sender is dropped.'
        ],
        code: 'use std::sync::mpsc;\nuse std::thread;\n\nlet (tx, rx) = mpsc::channel();\nthread::spawn(move || {\n    tx.send(String::from("ping")).unwrap();\n});\nprintln!("Got: {}", rx.recv().unwrap());',
        beginner: {
          title: 'Channel analogy: A conveyor belt between workers',
          body: 'Once Worker A puts a box onto the belt (<code>tx.send(box)</code>), Worker A no longer holds it — Worker B receives exclusive ownership at the other end (<code>rx.recv()</code>), making race conditions impossible!'
        }
      },
      {
        heading: 'Shared State with Mutex<T> & RAII Unlocking',
        body: 'A <code>Mutex&lt;T&gt;</code> protects shared mutable data so only one thread can access it at a time, automatically unlocking when its guard leaves scope.',
        points: [
          '<strong><code>.lock().unwrap()</code>:</strong> Blocks until the lock is free and returns a <code>MutexGuard</code> smart pointer.',
          '<strong>Automatic unlock:</strong> Thanks to <code>Drop</code>, you can never forget to unlock a <code>Mutex</code> — it unlocks at the closing <code>}</code>.'
        ],
        code: 'use std::sync::Mutex;\n\nlet m = Mutex::new(5);\n{\n    let mut num = m.lock().unwrap();\n    *num = 6;\n} // `num` drops here -> Mutex is automatically unlocked!\nprintln!("{m:?}");',
        beginner: {
          title: 'Think of a Mutex as a talking stick',
          body: 'Only the thread holding the talking stick (<code>MutexGuard</code>) can edit the value. When that block ends, Rust automatically puts the stick back so the next waiting thread can grab it.'
        }
      },
      {
        heading: 'Sharing Across Threads: Arc<Mutex<T>> & OnceLock',
        body: 'Wrap a <code>Mutex&lt;T&gt;</code> in <code>Arc&lt;T&gt;</code> (Atomic Reference Counting) to share mutable state safely across multiple threads, or use <code>OnceLock&lt;T&gt;</code> for one-time global setup.',
        points: [
          '<strong><code>Arc&lt;T&gt;</code>:</strong> Thread-safe twin of <code>Rc&lt;T&gt;</code> — call <code>Arc::clone(&amp;counter)</code> before spawning each thread.',
          '<strong><code>OnceLock&lt;T&gt;</code> (Rust 1.70+):</strong> Thread-safe write-once cell ideal for lazy global configuration.'
        ],
        code: 'use std::sync::{Arc, Mutex};\nuse std::thread;\n\nlet counter = Arc::new(Mutex::new(0));\nlet c = Arc::clone(&counter);\nlet handle = thread::spawn(move || {\n    let mut num = c.lock().unwrap();\n    *num += 1;\n});\nhandle.join().unwrap();\nlet final_count = *counter.lock().unwrap();',
        beginner: {
          title: 'Why not just use Rc<Mutex<T>>?',
          body: '<code>Rc</code> uses a regular counter that isn’t safe when two CPU cores increment it at the exact same nanosecond. If you try to send an <code>Rc</code> to another thread, Rust catches it immediately and tells you to use <code>Arc</code> instead.'
        },
        callout: { type: 'important', text: 'In Rust 2021, bind <code>let result = *counter.lock().unwrap(); result</code> to a local variable before returning from the function where <code>counter</code> was created so the lock guard drops before <code>counter</code>.' }
      },
      {
        heading: 'Send and Sync: Compile-Time Race Prevention',
        body: 'Rust enforces thread safety through two automatic marker traits: <code>Send</code> (safe to move to another thread) and <code>Sync</code> (safe to share <code>&amp;T</code> across threads).',
        points: [
          '<strong><code>Send</code>:</strong> Almost all types are <code>Send</code>; <code>Rc&lt;T&gt;</code> is a famous exception.',
          '<strong><code>Sync</code>:</strong> Types where <code>&amp;T</code> is <code>Send</code> (<code>Mutex&lt;T&gt;</code> is <code>Sync</code>; <code>RefCell&lt;T&gt;</code> is not).',
          '<strong>Compiler-enforced:</strong> You rarely implement these manually — structs made of <code>Send</code>/<code>Sync</code> fields inherit them automatically.'
        ],
        beginner: {
          title: 'Why this matters even if you never implement Send/Sync',
          body: 'If you ever see a compiler error saying <code>Rc&lt;...&gt; cannot be sent between threads safely</code>, you now know immediately: swap <code>Rc</code> → <code>Arc</code> and <code>RefCell</code> → <code>Mutex</code>!'
        }
      }
    ],
    quiz: [
      {
        q: 'Why must you use `Arc<Mutex<T>>` instead of `Rc<RefCell<T>>` when sharing mutable state across threads?',
        options: ['Arc is faster than Rc', 'Rc is not thread-safe (uses non-atomic counting); Arc and Mutex are Send + Sync', 'RefCell only works with integers', 'Mutex cannot be used on the main thread'],
        answer: 1,
        explain: 'Arc uses atomic operations and Mutex enforces safe exclusive access across threads.'
      },
      {
        q: 'What does `mpsc` stand for in `std::sync::mpsc::channel`?',
        options: ['Multi-process shared cache', 'Multiple producer, single consumer', 'Mutable pointer safe copy', 'Managed parallel stream channel'],
        answer: 1,
        explain: 'You can clone the sender (tx) for multiple producers, delivering to one receiver (rx).'
      },
      {
        q: 'When is a `MutexGuard` automatically unlocked in Rust?',
        options: ['You must call mutex.unlock() manually', 'Automatically when the guard goes out of scope (Drop)', 'When the program exits', 'After 1 second'],
        answer: 1,
        explain: 'RAII / Drop releases the lock automatically, preventing forgotten unlocks.'
      },
      {
        q: 'What happens if you try to use a variable after sending it into a channel with `tx.send(msg)`?',
        options: ['It clones msg automatically', 'Compile error — ownership of msg moved into the channel', 'It returns None', 'It locks the receiver'],
        answer: 1,
        explain: 'Sending moves ownership through the channel so two threads cannot race on the same value.'
      }
    ],
    exercise: {
      id: 'ex16_threads',
      title: 'threads2: Concurrent Counter with Arc<Mutex<T>>',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Fix the shared counter so 5 threads each increment it safely to a final value of 5.',
      instructions: 'Clone the `Arc` before moving it into each thread, lock the `Mutex`, and increment.',
      starterCode: `use std::sync::{Arc, Mutex};
use std::thread;

fn count_with_threads(n: usize) -> usize {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..n {
        let counter_clone = Arc::clone(&counter);
        let handle = thread::spawn(move || {
            // TODO: Lock counter_clone and increment the inner usize
            let _ = counter_clone;
        });
        handles.push(handle);
    }

    for h in handles {
        h.join().unwrap();
    }

    let result = *counter.lock().unwrap();
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_threads() {
        assert_eq!(count_with_threads(5), 5);
    }
}
`,
      hints: [
        'Call `let mut num = counter_clone.lock().unwrap();`.',
        'Increment with `*num += 1;`.'
      ],
      solution: `use std::sync::{Arc, Mutex};
use std::thread;

fn count_with_threads(n: usize) -> usize {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..n {
        let counter_clone = Arc::clone(&counter);
        let handle = thread::spawn(move || {
            let mut num = counter_clone.lock().unwrap();
            *num += 1;
        });
        handles.push(handle);
    }

    for h in handles {
        h.join().unwrap();
    }

    let result = *counter.lock().unwrap();
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_threads() {
        assert_eq!(count_with_threads(5), 5);
    }
}
`,
      errorTips: {
        E0382: 'Remember to use `Arc::clone(&counter)` inside the loop so each thread gets its own owned handle.'
      }
    },
    extraExercises: [
      {
        id: 'ex16_channel',
        title: 'channels1: Sum Results via mpsc Channel',
        difficulty: 'Medium',
        mode: 'test',
        prompt: 'Spawn one thread per number in `nums` that sends `n * 2` over an `mpsc` channel, then sum all received values.',
        instructions: 'Clone `tx` for each spawned thread, drop the original `tx` so `rx` closes, and return `rx.iter().sum()`.',
        starterCode: `use std::sync::mpsc;
use std::thread;

fn double_and_sum_parallel(nums: Vec<i32>) -> i32 {
    let (tx, rx) = mpsc::channel();
    for n in nums {
        let tx_clone = tx.clone();
        thread::spawn(move || {
            // TODO: Send n * 2 through tx_clone
            let _ = (tx_clone, n);
        });
    }
    drop(tx); // close original sender so rx ends once workers finish
    rx.iter().sum()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_channel_sum() {
        assert_eq!(double_and_sum_parallel(vec![1, 2, 3, 4]), 20);
        assert_eq!(double_and_sum_parallel(vec![]), 0);
    }
}
`,
        hints: [
          'Inside the spawned closure, call `tx_clone.send(n * 2).unwrap();`.'
        ],
        solution: `use std::sync::mpsc;
use std::thread;

fn double_and_sum_parallel(nums: Vec<i32>) -> i32 {
    let (tx, rx) = mpsc::channel();
    for n in nums {
        let tx_clone = tx.clone();
        thread::spawn(move || {
            tx_clone.send(n * 2).unwrap();
        });
    }
    drop(tx);
    rx.iter().sum()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_channel_sum() {
        assert_eq!(double_and_sum_parallel(vec![1, 2, 3, 4]), 20);
        assert_eq!(double_and_sum_parallel(vec![]), 0);
    }
}
`,
        errorTips: {}
      }
    ]
  }
];
