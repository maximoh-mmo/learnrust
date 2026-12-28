window.LEARN_RUST_PARTS = window.LEARN_RUST_PARTS || {};
window.LEARN_RUST_PARTS.part5 = [
  {
    id: 17,
    part: 5,
    partTitle: 'Mastery & Systems',
    title: 'Object-Oriented Programming Features',
    subtitle: 'Encapsulation, trait objects (dyn Trait), and the state pattern',
    duration: '20 min',
    tags: ['dyn Trait', 'encapsulation', 'polymorphism'],
    sections: [
      {
        heading: 'Encapsulation Without Classes',
        body: 'Rust does not have <code>class</code> inheritance, yet it supports encapsulation cleanly through <strong>modules</strong> and <strong>private-by-default struct fields</strong>. Keep internal fields private and expose only the intended public methods (<code>pub fn</code>) so callers can rely on stable invariants without mutating internal state directly.'
      },
      {
        heading: 'Trait Objects (dyn Trait) for Dynamic Dispatch',
        body: 'Generics (<code>Vec&lt;T&gt; where T: Draw</code>) use static dispatch and require every element to have the <em>exact same concrete type</em>. By contrast, a <strong>trait object</strong> like <code>Vec&lt;Box&lt;dyn Draw&gt;&gt;</code> can hold <strong>heterogeneous types</strong> implementing <code>Draw</code> in a single collection. Under the hood, a trait object is a <strong>fat pointer</strong> (one pointer to the data, one pointer to a <strong>vtable</strong> of method pointers), performing dynamic dispatch at runtime.',
        code: 'trait Draw {\n    fn draw(&self) -> String;\n}\nfn render(items: &[Box<dyn Draw>]) -> Vec<String> {\n    items.iter().map(|i| i.draw()).collect()\n}',
        callout: { type: 'tip', text: 'Prefer generics when you know the concrete type at compile time (zero overhead via monomorphization). Reach for <code>dyn Trait</code> when a collection must mix multiple concrete types at runtime.' }
      },
      {
        heading: 'State Pattern & Type-State Encoding',
        body: 'You can implement the classic OOP state pattern with a <code>Box&lt;dyn State&gt;</code> field inside a struct, swapping states at runtime. In idiomatic Rust, you often go one step further with <strong>type-state encoding</strong> (separate structs per state, like <code>DraftPost</code> → <code>PendingReviewPost</code> → <code>Post</code>), turning invalid state transitions into compile-time errors.'
      }
    ],
    quiz: [
      {
        q: 'What is the main advantage of `Vec<Box<dyn Draw>>` over `Vec<T> where T: Draw`?',
        options: ['Faster compile times only', 'It can hold heterogeneous types implementing Draw in the same Vec', 'It avoids heap allocation', 'It works without defining a trait'],
        answer: 1,
        explain: 'Generics force every element in Vec<T> to be the exact same concrete type; dyn Draw permits mixed types.'
      },
      {
        q: 'What kind of dispatch does `dyn Trait` use?',
        options: ['Static (monomorphized)', 'Dynamic dispatch via a vtable at runtime', 'Macro expansion', 'Compile-time reflection'],
        answer: 1,
        explain: 'A trait object is a fat pointer (data pointer + vtable pointer) dispatched dynamically.'
      },
      {
        q: 'How does Rust achieve encapsulation without classes?',
        options: ['Using the private keyword', 'Modules + private-by-default struct fields with pub methods', 'Only via unsafe blocks', 'Encapsulation is impossible in Rust'],
        answer: 1,
        explain: 'Modules and field privacy expose only the intended public methods.'
      }
    ],
    exercise: {
      id: 'ex17_trait_objects',
      title: 'oop1: Implement a Trait Object Collection',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Implement `Shape::describe` for `Circle` and `Square`, then render a mixed `Vec<Box<dyn Shape>>`.',
      instructions: 'Implement the `Shape` trait on both structs and return descriptions from `describe_all`.',
      starterCode: `trait Shape {
    fn describe(&self) -> &'static str;
}

struct Circle;
struct Square;

// TODO: Implement Shape for Circle ("circle") and Square ("square")

fn describe_all(shapes: &[Box<dyn Shape>]) -> Vec<&'static str> {
    shapes.iter().map(|s| s.describe()).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_shapes() {
        let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Circle), Box::new(Square)];
        assert_eq!(describe_all(&shapes), vec!["circle", "square"]);
    }
}
`,
      hints: [
        'Write `impl Shape for Circle { fn describe(&self) -> &\'static str { "circle" } }`.',
        'Do the same for `Square` returning `"square"`.'
      ],
      solution: `trait Shape {
    fn describe(&self) -> &'static str;
}

struct Circle;
struct Square;

impl Shape for Circle {
    fn describe(&self) -> &'static str {
        "circle"
    }
}

impl Shape for Square {
    fn describe(&self) -> &'static str {
        "square"
    }
}

fn describe_all(shapes: &[Box<dyn Shape>]) -> Vec<&'static str> {
    shapes.iter().map(|s| s.describe()).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_shapes() {
        let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Circle), Box::new(Square)];
        assert_eq!(describe_all(&shapes), vec!["circle", "square"]);
    }
}
`,
      errorTips: {
        E0277: 'Implement the `Shape` trait for both `Circle` and `Square`.'
      }
    }
  },
  {
    id: 18,
    part: 5,
    partTitle: 'Mastery & Systems',
    title: 'Patterns and Matching',
    subtitle: 'Destructuring, match guards, ranges, and @ bindings',
    duration: '20 min',
    tags: ['patterns', 'guards', 'destructuring', '@'],
    sections: [
      {
        heading: 'Where Patterns Appear & Refutability',
        body: 'Patterns are a first-class syntax used across Rust: <code>match</code> arms, <code>if let</code>, <code>while let</code>, <code>for</code> loops, <code>let</code> bindings, and function parameters. Patterns are either <strong>irrefutable</strong> (always match, like <code>let x = 5;</code>) or <strong>refutable</strong> (can fail to match, like <code>if let Some(x) = opt</code>).'
      },
      {
        heading: 'Destructuring & Ignoring with ..',
        body: 'You can unpack structs, enums, and tuples directly inside a pattern. Use <code>_</code> to ignore a single value, or <strong><code>..</code></strong> to ignore all remaining fields in a struct or tuple so you only bind the values you care about.',
        code: 'struct Point { x: i32, y: i32, z: i32 }\nlet p = Point { x: 1, y: 2, z: 3 };\nlet Point { x, .. } = p; // binds x = 1, ignores y and z'
      },
      {
        heading: 'Ranges, OR Patterns, Guards & @ Bindings',
        body: 'Rust gives you expressive tools for concise matching:<br>• <strong>OR patterns:</strong> <code>1 | 2 =&gt; ...</code> matches multiple literals.<br>• <strong>Inclusive ranges:</strong> <code>200..=299 =&gt; "ok"</code> matches a range of numbers or chars.<br>• <strong>Match guards:</strong> an extra <code>if</code> condition placed right after a pattern (e.g. <code>Some(x) if x &gt; 5 =&gt; ...</code>).<br>• <strong><code>@</code> bindings:</strong> test a value against a pattern <em>and</em> bind it to a variable in one step (e.g. <code>id @ 1..=10</code>).',
        code: 'match msg {\n    Message::Hello { id: id_var @ 3..=7 } => format!("Range: {id_var}"),\n    Message::Hello { id } if id > 100 => format!("Large: {id}"),\n    Message::Hello { id } => format!("Other: {id}"),\n}'
      },
      {
        heading: 'while let Conditional Loops & Parameter Patterns',
        body: '<strong><code>while let</code></strong> keeps looping as long as a pattern continues to match — perfect for draining a stack or channel (<code>while let Some(top) = stack.pop() { ... }</code>). You can even destructure tuples or structs right inside function parameters (<code>fn print_coords(&(x, y): &amp;(i32, i32))</code>).'
      }
    ],
    quiz: [
      {
        q: 'What is a match guard in Rust?',
        options: ['A macro that protects against panics', 'An extra `if` condition placed after a pattern in a match arm', 'A lifetime bound on match', 'A wildcard _ arm'],
        answer: 1,
        explain: 'Match guards allow arbitrary boolean conditions beyond structural matching.'
      },
      {
        q: 'What does `..` do inside a struct destructuring pattern like `Point { x, .. }`?',
        options: ['Clones the remaining fields', 'Ignores all remaining fields', 'Creates a range from x to infinity', 'Causes a compile error'],
        answer: 1,
        explain: '.. skips the rest of the fields so you only bind what you need.'
      },
      {
        q: 'What does `id @ 1..=10` do in a pattern?',
        options: ['Tests if id is in 1..=10 AND binds the matched value to `id`', 'Replaces id with 10', 'Creates an array', 'Throws if out of range'],
        answer: 0,
        explain: 'The @ operator lets you simultaneously test a value against a pattern and bind it to a variable.'
      }
    ],
    exercise: {
      id: 'ex18_patterns',
      title: 'patterns1: Match Ranges & Guards',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Classify an HTTP status code using range patterns in `classify_status`.',
      instructions: '200..=299 -> "ok", 400..=499 -> "client_error", 500..=599 -> "server_error", otherwise -> "other".',
      starterCode: `fn classify_status(code: u16) -> &'static str {
    // TODO: Match inclusive ranges
    match code {
        _ => "other",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_status() {
        assert_eq!(classify_status(199), "other");
        assert_eq!(classify_status(200), "ok");
        assert_eq!(classify_status(299), "ok");
        assert_eq!(classify_status(301), "other");
        assert_eq!(classify_status(399), "other");
        assert_eq!(classify_status(400), "client_error");
        assert_eq!(classify_status(499), "client_error");
        assert_eq!(classify_status(500), "server_error");
        assert_eq!(classify_status(599), "server_error");
        assert_eq!(classify_status(600), "other");
    }
}
`,
      hints: [
        'Use inclusive range arms like `200..=299 => "ok",`.',
        'Keep `_ => "other"` as the final fallback arm.'
      ],
      solution: `fn classify_status(code: u16) -> &'static str {
    match code {
        200..=299 => "ok",
        400..=499 => "client_error",
        500..=599 => "server_error",
        _ => "other",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_status() {
        assert_eq!(classify_status(199), "other");
        assert_eq!(classify_status(200), "ok");
        assert_eq!(classify_status(299), "ok");
        assert_eq!(classify_status(301), "other");
        assert_eq!(classify_status(399), "other");
        assert_eq!(classify_status(400), "client_error");
        assert_eq!(classify_status(499), "client_error");
        assert_eq!(classify_status(500), "server_error");
        assert_eq!(classify_status(599), "server_error");
        assert_eq!(classify_status(600), "other");
    }
}
`,
      errorTips: {}
    }
  },
  {
    id: 19,
    part: 5,
    partTitle: 'Mastery & Systems',
    title: 'Advanced Features',
    subtitle: 'unsafe superpowers, operator overloading, newtypes, and macros',
    duration: '25 min',
    tags: ['unsafe', 'Add', 'newtype', 'macro_rules!'],
    sections: [
      {
        heading: 'What unsafe Actually Allows',
        body: 'Entering an <code>unsafe { ... }</code> block does <strong>not</strong> turn off the borrow checker or type system! Instead, it unlocks five specific low-level operations that the compiler cannot verify on its own: dereferencing raw pointers (<code>*const T</code> / <code>*mut T</code>), calling unsafe functions or C FFI, accessing/modifying mutable statics, implementing unsafe traits, and reading union fields. Keep unsafe blocks as small as possible behind safe abstractions.'
      },
      {
        heading: 'Operator Overloading (std::ops) & Associated Types',
        body: 'Traits in <code>std::ops</code> let you overload operators like <code>+</code> cleanly. Implementing <strong><code>std::ops::Add</code></strong> defines an associated type <code>type Output</code> and an <code>add(self, other)</code> method.',
        code: 'use std::ops::Add;\n#[derive(Debug, PartialEq)]\nstruct Point { x: i32, y: i32 }\nimpl Add for Point {\n    type Output = Point;\n    fn add(self, o: Point) -> Point { Point { x: self.x + o.x, y: self.y + o.y } }\n}'
      },
      {
        heading: 'The Newtype Pattern & Orphan Rule',
        body: 'Rust’s <em>orphan rule</em> prevents implementing an external trait on an external type (for example, implementing <code>fmt::Display</code> directly on <code>Vec&lt;String&gt;</code>). The idiomatic workaround is the <strong>newtype pattern</strong>: wrap the external type in a local single-field tuple struct (<code>struct Wrapper(Vec&lt;String&gt;);</code>) and implement the trait on <code>Wrapper</code> with zero runtime cost.'
      },
      {
        heading: 'Function Pointers, Supertraits, ! & Macros',
        body: 'Regular functions can be passed as function pointers (<code>fn(i32) -&gt; i32</code>). Traits can require another trait via <strong>supertraits</strong> (<code>trait OutlinePrint: fmt::Display</code>). The <strong>never type (<code>!</code>)</strong> marks diverging expressions (like <code>return</code> or <code>panic!</code>), and <code>?Sized</code> relaxes the default <code>Sized</code> bound for dynamically sized types like <code>str</code>. For compile-time code generation, Rust supports declarative macros (<code>macro_rules!</code>) and <strong>procedural macros</strong> (custom <code>derive</code>, attribute-like, and function-like macros).'
      }
    ],
    quiz: [
      {
        q: 'Does entering an `unsafe` block disable the Rust borrow checker?',
        options: ['Yes, all safety checks turn off', 'No, it only unlocks 5 specific low-level operations', 'Only inside release builds', 'Only for raw pointers'],
        answer: 1,
        explain: 'The borrow checker and type system remain active even inside unsafe blocks.'
      },
      {
        q: 'Which standard trait do you implement to overload the `+` operator?',
        options: ['std::ops::Plus', 'std::ops::Add', 'std::cmp::Sum', 'std::core::Add'],
        answer: 1,
        explain: 'std::ops::Add defines the + operator with an associated Output type.'
      },
      {
        q: 'What is the "newtype pattern" commonly used for in Rust?',
        options: ['Bypassing the orphan rule to implement external traits on external types', 'Creating garbage-collected objects', 'Writing unsafe C bindings', 'Replacing structs with tuples'],
        answer: 0,
        explain: 'Wrapping an external type in a local tuple struct (struct Wrapper(Vec<String>);) enables implementing external traits on it.'
      }
    ],
    exercise: {
      id: 'ex19_advanced',
      title: 'advanced1: Overload + for Point',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Implement `std::ops::Add` for `Point` so `p1 + p2` adds their coordinates.',
      instructions: 'Set `type Output = Point;` and return a new `Point` with summed `x` and `y`.',
      starterCode: `use std::ops::Add;

#[derive(Debug, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

impl Add for Point {
    type Output = Point;

    fn add(self, other: Point) -> Point {
        // TODO: Add coordinates
        Point { x: 0, y: 0 }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_point_add() {
        let a = Point { x: 2, y: 3 };
        let b = Point { x: 5, y: 7 };
        assert_eq!(a + b, Point { x: 7, y: 10 });
    }
}
`,
      hints: [
        'Return `Point { x: self.x + other.x, y: self.y + other.y }`.'
      ],
      solution: `use std::ops::Add;

#[derive(Debug, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

impl Add for Point {
    type Output = Point;

    fn add(self, other: Point) -> Point {
        Point {
            x: self.x + other.x,
            y: self.y + other.y,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_point_add() {
        let a = Point { x: 2, y: 3 };
        let b = Point { x: 5, y: 7 };
        assert_eq!(a + b, Point { x: 7, y: 10 });
    }
}
`,
      errorTips: {}
    }
  },
  {
    id: 20,
    part: 5,
    partTitle: 'Mastery & Systems',
    title: 'Final Project: Multithreaded Web Server',
    subtitle: 'TCP listeners, HTTP parsing, ThreadPool, and graceful shutdown',
    duration: '30 min',
    tags: ['TcpListener', 'ThreadPool', 'HTTP', 'Drop'],
    sections: [
      {
        heading: 'Listening on TCP & Parsing HTTP/1.1 Requests',
        body: 'Rust’s standard library provides <code>std::net::TcpListener</code> and <code>TcpStream</code>. Bind to an address (e.g. <code>TcpListener::bind("127.0.0.1:7878")</code>), iterate over incoming connections, and read the request line (such as <code>GET / HTTP/1.1</code>) using <code>BufReader</code>. An HTTP/1.1 response consists of a status line, headers (like <code>Content-Length</code>), a mandatory <strong>blank line separator (<code>\\r\\n\\r\\n</code>)</strong>, and the response body.',
        code: 'let response = format!(\n    "{status_line}\\r\\nContent-Length: {}\\r\\n\\r\\n{body}",\n    body.len()\n);'
      },
      {
        heading: 'Bounded ThreadPool Architecture',
        body: 'Calling <code>thread::spawn</code> for every incoming request lets a burst of traffic exhaust OS threads and memory (a DoS vulnerability). Instead, a fixed-size <strong><code>ThreadPool</code></strong> spawns <code>N</code> worker threads once at startup. All workers share one receiving end of a channel wrapped in <code>Arc&lt;Mutex&lt;mpsc::Receiver&lt;Job&gt;&gt;&gt;</code>, where each job is a boxed closure (<code>Box&lt;dyn FnOnce() + Send + \'static&gt;</code>).'
      },
      {
        heading: 'Graceful Shutdown with Drop',
        body: 'When the <code>ThreadPool</code> goes out of scope, <strong><code>impl Drop for ThreadPool</code></strong> closes the channel by dropping the <code>Sender</code>. Each worker’s <code>recv()</code> call immediately returns <code>Err</code>, signaling the worker loop to break cleanly after finishing its current job. The pool then calls <code>.join()</code> on every worker thread so no in-flight request is abruptly killed.',
        callout: { type: 'tip', text: 'This final project brings the whole Book together: ownership, <code>Result</code>, closures, trait objects (<code>Box&lt;dyn FnOnce()&gt;</code>), smart pointers (<code>Arc&lt;Mutex&lt;T&gt;&gt;</code>), channels (<code>mpsc</code>), and RAII cleanup (<code>Drop</code>).' }
      }
    ],
    quiz: [
      {
        q: 'Why does the final project use a fixed-size ThreadPool instead of calling thread::spawn for every request?',
        options: ['TCP sockets only allow 4 threads', 'To bound resource usage and avoid thread-exhaustion DoS attacks', 'mpsc cannot run in threads', 'ThreadPool avoids compiling HTTP'],
        answer: 1,
        explain: 'A bounded worker pool prevents malicious traffic from exhausting OS threads/memory.'
      },
      {
        q: 'How do workers know to shut down gracefully when `ThreadPool` is dropped?',
        options: ['They loop forever until SIGKILL', 'The pool drops the channel Sender, causing recv() to return Err so workers break and join', 'Each worker times out after 1ms', 'Using unsafe pointer zeroing'],
        answer: 1,
        explain: 'Dropping the Sender closes the channel cleanly, letting each worker finish its current job and exit.'
      },
      {
        q: 'In an HTTP/1.1 response, what separates headers from the response body?',
        options: ['A single space', 'A blank line (\\r\\n\\r\\n)', 'A semicolon', '---'],
        answer: 1,
        explain: 'HTTP/1.1 separates the header block from the message body with CRLF CRLF (\\r\\n\\r\\n).'
      }
    ],
    exercise: {
      id: 'ex20_http_router',
      title: 'capstone1: Route HTTP Request Lines',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Implement `handle_request(request_line: &str)` to return a valid HTTP/1.1 response string.',
      instructions: 'For `"GET / HTTP/1.1"` return status `HTTP/1.1 200 OK` and body `"Hello, Rust!"`. For anything else return `HTTP/1.1 404 NOT FOUND` and body `"Not Found"`. Format with `Content-Length` and `\\r\\n\\r\\n`.',
      starterCode: `fn handle_request(request_line: &str) -> String {
    // TODO: Match request_line and build HTTP/1.1 response
    let _ = request_line;
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_http_router() {
        let ok = handle_request("GET / HTTP/1.1");
        assert!(ok.starts_with("HTTP/1.1 200 OK\\r\\n"));
        assert!(ok.contains("Content-Length: 12\\r\\n\\r\\nHello, Rust!"));

        let nf = handle_request("GET /nope HTTP/1.1");
        assert!(nf.starts_with("HTTP/1.1 404 NOT FOUND\\r\\n"));
        assert!(nf.contains("Content-Length: 9\\r\\n\\r\\nNot Found"));
    }
}
`,
      hints: [
        'Use `let (status, body) = match request_line { "GET / HTTP/1.1" => ("HTTP/1.1 200 OK", "Hello, Rust!"), _ => ("HTTP/1.1 404 NOT FOUND", "Not Found") };`.',
        'Format with `format!("{status}\\r\\nContent-Length: {}\\r\\n\\r\\n{body}", body.len())`.'
      ],
      solution: `fn handle_request(request_line: &str) -> String {
    let (status, body) = match request_line {
        "GET / HTTP/1.1" => ("HTTP/1.1 200 OK", "Hello, Rust!"),
        _ => ("HTTP/1.1 404 NOT FOUND", "Not Found"),
    };
    format!("{status}\\r\\nContent-Length: {}\\r\\n\\r\\n{body}", body.len())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_http_router() {
        let ok = handle_request("GET / HTTP/1.1");
        assert!(ok.starts_with("HTTP/1.1 200 OK\\r\\n"));
        assert!(ok.contains("Content-Length: 12\\r\\n\\r\\nHello, Rust!"));

        let nf = handle_request("GET /nope HTTP/1.1");
        assert!(nf.starts_with("HTTP/1.1 404 NOT FOUND\\r\\n"));
        assert!(nf.contains("Content-Length: 9\\r\\n\\r\\nNot Found"));
    }
}
`,
      errorTips: {}
    }
  },
  {
    id: 21,
    part: 5,
    partTitle: 'Mastery & Systems',
    title: 'Bonus: Async Rust & Futures',
    subtitle: 'async/await, the Future trait, cooperative polling, and modern runtimes',
    duration: '25 min',
    tags: ['async', 'await', 'Future', 'Pin'],
    sections: [
      {
        heading: 'Why Async Exists Alongside OS Threads',
        body: 'OS threads (Chapter 16) excel at CPU-bound parallelism, but each thread consumes significant memory and scheduling overhead. <strong>Async Rust</strong> lets you multiplex thousands of I/O-bound tasks (HTTP requests, sockets, timers) onto a small pool of threads by yielding cooperatively whenever a task is waiting on I/O.'
      },
      {
        heading: 'The Future Trait & Lazy Execution',
        body: 'An <code>async fn</code> does <em>not</em> execute immediately when called — it returns a lazy state machine implementing <code>std::future::Future</code>, whose core method is <code>poll(self: Pin&lt;&amp;mut Self&gt;, cx: &amp;mut Context&lt;\'_&gt;) -&gt; Poll&lt;Self::Output&gt;</code>. Nothing runs until an <strong>executor/runtime</strong> (such as Tokio or async-std) polls it to <code>Poll::Ready(value)</code>.',
        code: 'async fn greet() -> &\'static str {\n    "Hello, async Rust!"\n}\n\n// In a runtime like Tokio:\n// let msg = greet().await;'
      },
      {
        heading: 'Rust 2023 Milestone: async fn in Traits',
        body: 'In December 2023 (<strong>Rust 1.75</strong>), Rust stabilized native <code>async fn</code> and return-position <code>impl Trait</code> inside traits — removing the long-standing requirement for the external <code>#[async_trait]</code> macro in many everyday APIs.',
        callout: { type: 'tip', text: 'Rust’s standard library defines <code>Future</code> and <code>async</code>/<code>.await</code> syntax, but intentionally leaves the runtime/executor choice to crates like <code>tokio</code> so you can pick what fits embedded, CLI, or web workloads.' }
      }
    ],
    quiz: [
      {
        q: 'What happens when you call an `async fn` without `.await`ing or passing it to an executor?',
        options: ['It runs immediately on a background thread', 'It returns a lazy Future and does no work yet', 'It blocks the main thread', 'It panics at runtime'],
        answer: 1,
        explain: 'Rust futures are lazy — they only make progress when polled by an executor or awaited.'
      },
      {
        q: 'What are the two variants of `std::task::Poll<T>` returned by `Future::poll`?',
        options: ['Ok and Err', 'Some and None', 'Ready(T) and Pending', 'Done and Waiting'],
        answer: 2,
        explain: 'poll returns Poll::Ready(val) when complete or Poll::Pending when waiting to be woken.'
      },
      {
        q: 'Why does Rust not include a single built-in async runtime in std?',
        options: ['Async is deprecated', 'So applications can choose runtimes suited to servers, embedded systems, or single-threaded loops', 'Futures only work in tests', 'OS threads cannot coexist with async'],
        answer: 1,
        explain: 'Keeping runtimes in ecosystem crates (like Tokio) avoids forcing one scheduling model on every target.'
      }
    ],
    exercise: {
      id: 'ex21_async_poll',
      title: 'async1: Implement a Manual Future Poll',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Implement a tiny synchronous poller that drives a `Future` returning `Poll::Ready(self.0)` without external crates.',
      instructions: 'Implement `Future` for `ReadyValue` so `poll` returns `Poll::Ready(self.0)`.',
      starterCode: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll, RawWaker, RawWakerVTable, Waker};

struct ReadyValue(i32);

impl Future for ReadyValue {
    type Output = i32;

    fn poll(self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<Self::Output> {
        // TODO: Return Poll::Ready with the inner value
        Poll::Pending
    }
}

fn block_on_ready<F: Future>(mut fut: F) -> F::Output {
    fn clone(_: *const ()) -> RawWaker { RawWaker::new(std::ptr::null(), &VTABLE) }
    fn noop(_: *const ()) {}
    static VTABLE: RawWakerVTable = RawWakerVTable::new(clone, noop, noop, noop);
    let waker = unsafe { Waker::from_raw(RawWaker::new(std::ptr::null(), &VTABLE)) };
    let mut cx = Context::from_waker(&waker);
    let mut pinned = unsafe { Pin::new_unchecked(&mut fut) };
    loop {
        if let Poll::Ready(val) = pinned.as_mut().poll(&mut cx) {
            return val;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ready_future() {
        assert_eq!(block_on_ready(ReadyValue(42)), 42);
        assert_eq!(block_on_ready(ReadyValue(7)), 7);
    }
}
`,
      hints: [
        'Inside `poll`, return `Poll::Ready(self.0)`.'
      ],
      solution: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll, RawWaker, RawWakerVTable, Waker};

struct ReadyValue(i32);

impl Future for ReadyValue {
    type Output = i32;

    fn poll(self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<Self::Output> {
        Poll::Ready(self.0)
    }
}

fn block_on_ready<F: Future>(mut fut: F) -> F::Output {
    fn clone(_: *const ()) -> RawWaker { RawWaker::new(std::ptr::null(), &VTABLE) }
    fn noop(_: *const ()) {}
    static VTABLE: RawWakerVTable = RawWakerVTable::new(clone, noop, noop, noop);
    let waker = unsafe { Waker::from_raw(RawWaker::new(std::ptr::null(), &VTABLE)) };
    let mut cx = Context::from_waker(&waker);
    let mut pinned = unsafe { Pin::new_unchecked(&mut fut) };
    loop {
        if let Poll::Ready(val) = pinned.as_mut().poll(&mut cx) {
            return val;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ready_future() {
        assert_eq!(block_on_ready(ReadyValue(42)), 42);
        assert_eq!(block_on_ready(ReadyValue(7)), 7);
    }
}
`,
      errorTips: {}
    }
  }
];
