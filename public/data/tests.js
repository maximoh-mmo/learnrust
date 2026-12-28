window.LEARN_RUST_TESTS = [
  {
    id: 'test-1',
    afterChapter: 4,
    title: 'Knowledge Test 1: Foundations',
    subtitle: 'Covers Chapters 1–4 (Cargo, Guessing Game, Concepts, Ownership)',
    passingScore: 80,
    questions: [
      {
        q: 'Which Cargo command builds and immediately runs your binary in debug mode?',
        options: ['cargo build', 'cargo run', 'cargo check', 'cargo start'],
        answer: 1,
        explain: 'cargo run compiles (if needed) and executes the resulting binary.'
      },
      {
        q: 'In Rust, variables declared with `let x = 5;` are:',
        options: ['Mutable by default', 'Immutable by default', 'Stored on the heap', 'Global constants'],
        answer: 1,
        explain: 'Immutability is default; add `mut` to mutate in place.'
      },
      {
        q: 'Why does `let s1 = String::from("a"); let s2 = s1; println!("{s1}");` fail to compile?',
        options: ['String cannot be printed', 'Ownership of the String moved from s1 to s2', 'Missing mut on s1', 'Println needs a semicolon'],
        answer: 1,
        explain: 'Move semantics prevent double-free bugs on heap-allocated types like String.'
      },
      {
        q: 'What is the return value of a block ending with a semicolon like `{ let x = 3; x + 1; }`?',
        options: ['4', '3', '() (the unit type)', 'Option<i32>'],
        answer: 2,
        explain: 'A trailing semicolon turns the expression into a statement returning unit `()`.'
      },
      {
        q: 'Which rule is enforced by Rust’s borrow checker at compile time?',
        options: ['Only one immutable reference at a time', 'Either one mutable reference OR any number of immutable references', 'Heap values must be cloned before printing', 'Slices own their data'],
        answer: 1,
        explain: 'XOR mutability (aliasing OR mutability, never both) prevents data races and iterator invalidation.'
      }
    ]
  },
  {
    id: 'test-2',
    afterChapter: 8,
    title: 'Knowledge Test 2: Data & Structure',
    subtitle: 'Covers Chapters 5–8 (Structs, Enums, Modules, Collections)',
    passingScore: 80,
    questions: [
      {
        q: 'How do you define an associated function (like `Rectangle::square`) on a struct?',
        options: ['Inside `impl Rectangle` without a `self` parameter', 'Using the `static` keyword', 'Inside a separate `mod`', 'With `&mut self`'],
        answer: 0,
        explain: 'Functions in impl blocks without `self` are associated functions called via Type::fn().'
      },
      {
        q: 'What happens if a `match` expression forgets to handle `None` for an `Option<i32>`?',
        options: ['Returns 0 automatically', 'Compile error (non-exhaustive patterns)', 'Panics only if None occurs', 'Converts to Result'],
        answer: 1,
        explain: 'Exhaustiveness checking ensures every enum variant is accounted for.'
      },
      {
        q: 'What is the default visibility of items inside a Rust module?',
        options: ['Public to the crate', 'Private to the module', 'Public to child modules only? No — private to outside modules', 'Public to all crates'],
        answer: 1,
        explain: 'Items are private by default; mark them `pub` to expose them to parent/external modules.'
      },
      {
        q: 'Why can you NOT index a Rust `String` with `s[0]`?',
        options: ['Strings are immutable', 'UTF-8 chars vary from 1 to 4 bytes, so direct char indexing is ambiguous/O(n)', 'Strings do not implement Drop', 'Only Vec<i32> can be indexed'],
        answer: 1,
        explain: 'Use .chars() or slice on valid UTF-8 boundaries instead.'
      },
      {
        q: 'Which HashMap pattern inserts a default value only if the key is missing and returns `&mut V`?',
        options: ['map.put_default(k, 0)', 'map.entry(k).or_insert(0)', 'map.get_or_create(k, 0)', 'map.insert_new(k, 0)'],
        answer: 1,
        explain: 'The Entry API performs a single lookup and returns a mutable reference to the value.'
      }
    ]
  },
  {
    id: 'test-3',
    afterChapter: 12,
    title: 'Knowledge Test 3: Abstraction & Testing',
    subtitle: 'Covers Chapters 9–12 (Errors, Generics/Traits/Lifetimes, Testing, CLI)',
    passingScore: 80,
    questions: [
      {
        q: 'What does the `?` operator do on an `Ok(v)` value?',
        options: ['Panics', 'Returns early with Ok(v)', 'Unwraps and yields `v`', 'Wraps it in Some(v)'],
        answer: 2,
        explain: 'On Ok(v), `?` evaluates to `v`; on Err(e), it returns Err(e.into()) early.'
      },
      {
        q: 'How does Rust achieve zero runtime cost for generic functions?',
        options: ['JIT compilation', 'Monomorphization at compile time', 'Garbage collection', 'Dynamic boxing'],
        answer: 1,
        explain: 'The compiler generates concrete specialized versions for every type actually used.'
      },
      {
        q: 'Do lifetime annotations (`\'a`) change how long values actually live in memory?',
        options: ['Yes, they delay Drop', 'No, they only describe relationships between borrowed lifetimes for the compiler', 'Yes, they move values to the heap', 'Only inside unsafe blocks'],
        answer: 1,
        explain: 'Lifetimes are purely compile-time constraints preventing dangling references.'
      },
      {
        q: 'Which attribute asserts that a test panics with a specific substring?',
        options: ['#[expect_fail]', '#[should_panic(expected = "...")]', '#[assert_panic]', '#[cfg(panic)]'],
        answer: 1,
        explain: '#[should_panic(expected = "...")] verifies both that a panic occurred and its message.'
      },
      {
        q: 'In idiomatic CLI tools like `minigrep`, where should error messages be printed?',
        options: ['stdout via println!', 'stderr via eprintln!', 'A global static string', 'Silent exit 0'],
        answer: 1,
        explain: 'Writing errors to stderr keeps stdout clean for pipes and redirection.'
      }
    ]
  },
  {
    id: 'test-4',
    afterChapter: 16,
    title: 'Knowledge Test 4: Idiomatic & Concurrent Rust',
    subtitle: 'Covers Chapters 13–16 (Iterators, Cargo, Smart Pointers, Concurrency)',
    passingScore: 80,
    questions: [
      {
        q: 'What must you call for an iterator chain like `nums.iter().filter(...).map(...)` to run?',
        options: ['A consuming adapter like .collect() or .sum()', '.start()', '.exec()', 'Nothing — it runs eagerly'],
        answer: 0,
        explain: 'Iterators are lazy until consumed.'
      },
      {
        q: 'What special bonus do code blocks inside `///` doc comments get when you run `cargo test`?',
        options: ['They are syntax-highlighted only', 'They are compiled and executed as doc tests', 'They are ignored', 'They run in release mode only'],
        answer: 1,
        explain: 'Doc tests keep documentation examples verified and up to date.'
      },
      {
        q: 'Which smart pointer is used to give a recursive type (like a tree or cons list) a known compile-time size?',
        options: ['RefCell<T>', 'Box<T>', 'String', 'Cell<T>'],
        answer: 1,
        explain: 'Box<T> puts the inner value on the heap behind a fixed-size pointer.'
      },
      {
        q: 'Which combination safely shares mutable state across multiple threads?',
        options: ['Rc<RefCell<T>>', 'Arc<Mutex<T>>', 'Box<RefCell<T>>', 'Rc<T>'],
        answer: 1,
        explain: 'Arc provides atomic reference counting and Mutex provides synchronized mutable access.'
      },
      {
        q: 'What happens automatically when a `MutexGuard` goes out of scope?',
        options: ['Deadlock occurs', 'The Mutex is unlocked via Drop', 'The thread panics', 'The data is erased'],
        answer: 1,
        explain: 'RAII guarantees the lock is released even on early return or panic.'
      }
    ]
  },
  {
    id: 'test-5',
    afterChapter: 20,
    title: 'Knowledge Test 5: Rust Mastery Capstone',
    subtitle: 'Covers Chapters 17–20 (OOP/dyn Trait, Patterns, Advanced, Web Server)',
    passingScore: 80,
    questions: [
      {
        q: 'When should you prefer `Vec<Box<dyn Trait>>` over `Vec<T> where T: Trait`?',
        options: ['When all elements have the exact same type', 'When the collection must store different concrete types at runtime', 'When avoiding heap allocation', 'Never — dyn Trait is deprecated'],
        answer: 1,
        explain: 'Trait objects allow heterogeneous collections via dynamic dispatch.'
      },
      {
        q: 'What does `x @ 10..=20` do inside a `match` arm?',
        options: ['Only checks membership', 'Tests the range AND binds the matched value to `x`', 'Creates an iterator', 'Mutates `x`'],
        answer: 1,
        explain: '@ bindings test a pattern and bind the matched value simultaneously.'
      },
      {
        q: 'Which statement about `unsafe` Rust is TRUE?',
        options: ['It completely disables the borrow checker', 'It enables 5 specific low-level operations while keeping normal Rust checks active', 'It is required for threads', 'It makes Rust slower'],
        answer: 1,
        explain: 'unsafe narrows the surface area you must manually audit to those 5 superpowers.'
      },
      {
        q: 'Why does the Book’s web server use a bounded `ThreadPool`?',
        options: ['TcpListener cannot accept >1 connection', 'To prevent unbounded thread spawning under heavy load / DoS', 'Because Mutex only works in pools', 'HTTP requires 4 threads'],
        answer: 1,
        explain: 'A fixed pool keeps memory and CPU usage bounded.'
      },
      {
        q: 'How does the `ThreadPool` trigger graceful shutdown of its workers inside `Drop`?',
        options: ['Kills the OS process', 'Drops the channel sender so workers stop receiving jobs, then joins each thread', 'Calls unsafe free()', 'Ignores running workers'],
        answer: 1,
        explain: 'Closing the channel lets workers finish in-flight work and exit cleanly.'
      }
    ]
  }
];
