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
        heading: 'Closures: Anonymous Functions That Capture Environment',
        body: 'Closures (<code>|x| x + 1</code>) infer parameter/return types and capture surrounding variables automatically by borrowing immutably (<code>Fn</code>), borrowing mutably (<code>FnMut</code>), or taking ownership (<code>FnOnce</code> / <code>move</code>).'
      },
      {
        heading: 'Lazy Iterators',
        body: 'Iterators do <strong>nothing</strong> until consumed by a consuming adapter like <code>.collect()</code>, <code>.sum()</code>, or <code>.fold()</code>. Chaining <code>.filter()</code>, <code>.map()</code>, and <code>.sum()</code> compiles down to loops as fast as hand-written C.',
        code: 'let sum_even_squares: i32 = (1..=6)\n    .filter(|n| n % 2 == 0)\n    .map(|n| n * n)\n    .sum();'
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
    }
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
        heading: 'Release Profiles & Workspaces',
        body: 'Cargo tunes optimizations via <code>[profile.dev]</code> and <code>[profile.release]</code> in <code>Cargo.toml</code>. Large multi-crate projects share one <code>Cargo.lock</code> and <code>target/</code> directory using <strong>Cargo workspaces</strong>.'
      },
      {
        heading: 'Documentation Comments as Tests',
        body: 'Use <code>///</code> doc comments to generate HTML docs via <code>cargo doc --open</code>. Code examples inside doc comments are automatically compiled and run by <code>cargo test</code> so docs never drift out of date!',
        code: '/// Adds one to the number given.\n///\n/// # Examples\n/// ```\n/// assert_eq!(6, add_one(5));\n/// ```\npub fn add_one(x: i32) -> i32 { x + 1 }'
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
      prompt: 'Re-export `color` and `mix` from the `art` module using `pub use` so consumers can access `art::PrimaryColor` directly.',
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
        body: '<code>Box&lt;T&gt;</code> stores data on the heap while keeping a fixed-size pointer on the stack. This makes recursive types like cons lists and trees possible because the compiler knows their exact size.'
      },
      {
        heading: 'Rc<T> and RefCell<T>',
        body: '<code>Rc&lt;T&gt;</code> enables single-threaded <strong>shared ownership</strong> via reference counting (<code>Rc::clone</code> only bumps the count). <code>RefCell&lt;T&gt;</code> moves borrow checking from compile time to runtime, enabling <strong>interior mutability</strong>.',
        code: 'enum List {\n    Cons(i32, Box<List>),\n    Nil,\n}'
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
    }
}
`,
      errorTips: {
        E0072: 'Recursive type has infinite size! Wrap the inner `List` with `Box<List>`.'
      }
    }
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
        body: 'Rust uses 1:1 OS threads via <code>std::thread::spawn</code>. Use <code>move ||</code> so spawned threads own the data they reference, and call <code>handle.join().unwrap()</code> to wait for completion.'
      },
      {
        heading: 'Shared-State Concurrency with Arc<Mutex<T>>',
        body: '<code>Rc&lt;T&gt;</code> is not thread-safe (not <code>Send</code>/<code>Sync</code>). Across threads, pair <strong><code>Arc&lt;T&gt;</code></strong> (Atomic Reference Counting) with <strong><code>Mutex&lt;T&gt;</code></strong> (mutual exclusion). Rust’s type system makes data races a <em>compile-time error</em>.',
        code: 'let counter = Arc::new(Mutex::new(0));\nlet c = Arc::clone(&counter);\nlet handle = thread::spawn(move || {\n    let mut num = c.lock().unwrap();\n    *num += 1;\n});'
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
