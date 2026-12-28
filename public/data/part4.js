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
        heading: 'Closures & Capturing Rules (Fn, FnMut, FnOnce)',
        body: 'Closures (<code>|x| x + 1</code>) are anonymous functions that infer parameter/return types and capture variables from their surrounding scope. Depending on how a closure uses captured values, it implements one or more of three traits:<br>• <strong><code>FnOnce</code></strong> — consumes/moves captured values out of its body, so it can be called <strong>at most once</strong>.<br>• <strong><code>FnMut</code></strong> — mutably borrows captured values and can be called repeatedly.<br>• <strong><code>Fn</code></strong> — immutably borrows (or captures nothing) and can be called repeatedly without mutation.<br>Adding the <strong><code>move</code></strong> keyword before a closure (<code>move || ...</code>) forces it to take ownership of captured values — essential when spawning threads.'
      },
      {
        heading: 'Lazy Iterators & Zero-Cost Pipelines',
        body: 'An iterator implements the <code>Iterator</code> trait with a single core method, <code>next(&amp;mut self) -&gt; Option&lt;Self::Item&gt;</code>. Iterators are <strong>lazy</strong>: chaining adapters like <code>.filter()</code> and <code>.map()</code> does <em>no work at all</em> until a <strong>consuming adapter</strong> (such as <code>.collect()</code>, <code>.sum()</code>, or a <code>for</code> loop) pulls items through. Use <code>.iter()</code> to borrow elements (<code>&amp;T</code>), <code>.iter_mut()</code> to borrow mutably (<code>&amp;mut T</code>), or <code>.into_iter()</code> to consume and take ownership.',
        code: 'let sum_even_squares: i32 = (1..=6)\n    .filter(|n| n % 2 == 0)\n    .map(|n| n * n)\n    .sum(); // consuming adapter executes the pipeline -> 56',
        callout: { type: 'tip', text: 'Rust compiles iterator pipelines into tight machine-code loops with no heap allocations — matching the speed of hand-written imperative loops.' }
      },
      {
        heading: 'Choosing Between Loops and Iterators',
        body: 'Both styles are idiomatic in Rust. Prefer <strong>iterator pipelines</strong> when transforming, filtering, or folding sequences cleanly (<code>filter</code> → <code>map</code> → <code>collect</code> / <code>sum</code>), and reach for explicit <code>for</code> loops when you need complex early exits, multiple mutable accumulators, or side effects that read more clearly step-by-step.'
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
        heading: 'Release Profiles & Cargo Workspaces',
        body: 'Cargo controls optimization levels through profiles in <code>Cargo.toml</code> (e.g. <code>[profile.dev]</code> defaults to <code>opt-level = 0</code> for fast builds, while <code>[profile.release]</code> defaults to <code>opt-level = 3</code> for speed). When a project splits into multiple crates, a <strong>Cargo workspace</strong> (<code>[workspace] members = [...]</code>) lets every member share a single <code>Cargo.lock</code> and compiled <code>target/</code> directory so shared dependencies are consistent and compiled only once.'
      },
      {
        heading: 'Documentation Comments (/// and //!) as Tests',
        body: 'Triple-slash <strong><code>///</code></strong> doc comments document the item that follows them (and generate HTML docs via <code>cargo doc --open</code>), while inner doc comments <strong><code>//!</code></strong> document the enclosing module or crate itself. Even better, fenced code examples inside doc comments are automatically compiled and run by <code>cargo test</code> as <strong>doc tests</strong>, keeping docs accurate.',
        code: '//! Tiny math utilities.\n\n/// Adds one to the number given.\n///\n/// # Examples\n/// ```\n/// assert_eq!(6, add_one(5));\n/// ```\npub fn add_one(x: i32) -> i32 { x + 1 }'
      },
      {
        heading: 'Clean Public APIs with pub use Re-Exports',
        body: 'Your internal module structure rarely needs to match what external users type. Writing <strong><code>pub use internal::Widget;</code></strong> at the crate root (or top-level module) <strong>re-exports</strong> the item through a shorter, cleaner path so you can refactor internals freely without breaking callers.',
        code: 'pub use self::kinds::PrimaryColor;\npub use self::utils::mix;'
      },
      {
        heading: 'Publishing & Semantic Versioning',
        body: 'Before publishing to <code>crates.io</code> with <code>cargo publish</code>, ensure <code>Cargo.toml</code> includes metadata (<code>description</code>, <code>license</code>, and a unique package <code>name</code>). Cargo relies on <strong>SemVer</strong> (<code>MAJOR.MINOR.PATCH</code>): bump PATCH for bug fixes, MINOR for backwards-compatible features, and MAJOR for breaking API changes.'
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
        heading: 'Box<T>: Heap Allocation & Recursive Types',
        body: 'Smart pointers are structs that own data and usually implement two core traits: <strong><code>Deref</code></strong> (allowing them to behave like regular references via <code>*</code>) and <strong><code>Drop</code></strong> (running custom cleanup code automatically when they leave scope). The simplest smart pointer is <strong><code>Box&lt;T&gt;</code></strong>, which stores data on the heap behind a fixed-size stack pointer. This lets you define recursive types (like cons lists or trees) whose size would otherwise be infinite at compile time.',
        code: 'enum List {\n    Cons(i32, Box<List>),\n    Nil,\n}'
      },
      {
        heading: 'Rc<T>: Single-Threaded Shared Ownership',
        body: 'Sometimes a single value must have multiple owners (such as nodes in a graph). <strong><code>Rc&lt;T&gt;</code></strong> (Reference Counted) tracks how many handles exist to immutable data on a <strong>single thread</strong>; calling <code>Rc::clone(&amp;a)</code> simply increments the counter without deep-copying, and the value is dropped when the count hits zero. (To break reference cycles that leak memory, pair with <code>Weak&lt;T&gt;</code>.)'
      },
      {
        heading: 'RefCell<T>: Interior Mutability',
        body: '<strong><code>RefCell&lt;T&gt;</code></strong> enables <em>interior mutability</em> — mutating data even when you only hold an immutable reference. It enforces Rust’s exact borrowing rules at <strong>runtime</strong> instead of compile time: calling <code>.borrow()</code> gives an immutable guard, and <code>.borrow_mut()</code> gives a mutable guard. If you violate the rules (for example, holding two simultaneous <code>.borrow_mut()</code> guards), the program <strong>panics at runtime</strong>.',
        callout: { type: 'important', text: 'Because <code>Rc&lt;T&gt;</code> and <code>RefCell&lt;T&gt;</code> are not thread-safe, use them only on a single thread. Chapter 16 introduces their thread-safe counterparts: <code>Arc&lt;T&gt;</code> and <code>Mutex&lt;T&gt;</code>.' }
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
        heading: 'Spawning Threads & Joining',
        body: 'Rust uses 1:1 OS threads via <code>std::thread::spawn</code>. Because a spawned thread may outlive the current stack frame, use a <strong><code>move ||</code></strong> closure so the thread takes ownership of captured values. Call <code>handle.join().unwrap()</code> to wait for the thread to finish before <code>main</code> exits.',
        code: 'let msg = String::from("hello");\nlet handle = std::thread::spawn(move || {\n    println!("{msg}");\n});\nhandle.join().unwrap();'
      },
      {
        heading: 'Message Passing with mpsc Channels',
        body: 'Instead of sharing memory directly, threads can communicate by passing owned values through a channel: <code>std::sync::mpsc::channel()</code>. <strong><code>mpsc</code></strong> stands for <strong>multiple producer, single consumer</strong> — you can clone the transmitter (<code>tx</code>) so many threads send messages into one receiver (<code>rx</code>).',
        code: 'use std::sync::mpsc;\nlet (tx, rx) = mpsc::channel();\nstd::thread::spawn(move || { tx.send("ping").unwrap(); });\nprintln!("{}", rx.recv().unwrap());'
      },
      {
        heading: 'Shared-State Concurrency: Arc<Mutex<T>> & OnceLock',
        body: '<code>Rc&lt;T&gt;</code> and <code>RefCell&lt;T&gt;</code> are <em>not</em> thread-safe because they do not implement the <strong><code>Send</code></strong> (safe to move across threads) or <strong><code>Sync</code></strong> (safe to share references across threads) marker traits. Across threads, pair <strong><code>Arc&lt;T&gt;</code></strong> (Atomic Reference Counting) with <strong><code>Mutex&lt;T&gt;</code></strong> (mutual exclusion). Calling <code>.lock().unwrap()</code> returns a <code>MutexGuard</code> smart pointer — and thanks to <code>Drop</code> (RAII), the lock is <strong>automatically unlocked when the guard goes out of scope</strong>. For one-time thread-safe lazy initialization (stabilized in Rust 1.70), use <strong><code>std::sync::OnceLock&lt;T&gt;</code></strong>.',
        code: 'let counter = Arc::new(Mutex::new(0));\nlet c = Arc::clone(&counter);\nlet handle = thread::spawn(move || {\n    let mut num = c.lock().unwrap();\n    *num += 1;\n}); // MutexGuard drops here -> lock released automatically!',
        callout: { type: 'important', text: 'In Rust edition 2021, avoid returning <code>*counter.lock().unwrap()</code> as the tail expression of the same block where <code>counter</code> is declared — bind it to a local variable first (<code>let result = *counter.lock().unwrap(); result</code>) so the guard drops before <code>counter</code>.' }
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
    }
  }
];
