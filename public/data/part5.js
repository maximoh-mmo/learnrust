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
        heading: 'Trait Objects for Dynamic Dispatch',
        body: 'Unlike generics (static dispatch, homogeneous collections), <strong>trait objects</strong> like <code>Vec&lt;Box&lt;dyn Draw&gt;&gt;</code> let you store different concrete types implementing the same trait in one collection, dispatching calls dynamically at runtime.'
      },
      {
        heading: 'Idiomatic State Pattern',
        body: 'Rust supports both classic OOP state objects and <strong>type-state encoding</strong>, where invalid state transitions become compile-time errors instead of runtime checks.',
        code: 'trait Draw {\n    fn draw(&self) -> String;\n}\nfn render(items: &[Box<dyn Draw>]) -> Vec<String> {\n    items.iter().map(|i| i.draw()).collect()\n}'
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
        heading: 'All the Places Patterns Can Be Used',
        body: 'Patterns appear everywhere in Rust: <code>match</code> arms, <code>if let</code>, <code>while let</code>, <code>for</code> loops, <code>let</code> bindings, and function parameters.'
      },
      {
        heading: 'Match Guards & Ranges',
        body: 'Add extra conditions with match guards (<code>Some(x) if x &gt; 5 =&gt; ...</code>), match inclusive ranges (<code>1..=5</code>), ignore unused fields with <code>..</code>, and bind matched values with <code>@</code>.',
        code: 'match msg {\n    Message::Hello { id: id_var @ 3..=7 } => format!("Range: {id_var}"),\n    Message::Hello { id } => format!("Other: {id}"),\n}'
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
        assert_eq!(classify_status(200), "ok");
        assert_eq!(classify_status(204), "ok");
        assert_eq!(classify_status(404), "client_error");
        assert_eq!(classify_status(503), "server_error");
        assert_eq!(classify_status(301), "other");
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
        assert_eq!(classify_status(200), "ok");
        assert_eq!(classify_status(204), "ok");
        assert_eq!(classify_status(404), "client_error");
        assert_eq!(classify_status(503), "server_error");
        assert_eq!(classify_status(301), "other");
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
        body: 'An <code>unsafe</code> block does <strong>not</strong> disable the borrow checker! It unlocks five specific superpowers: dereferencing raw pointers, calling unsafe functions/FFI, accessing mutable statics, implementing unsafe traits, and reading union fields.'
      },
      {
        heading: 'Operator Overloading & Declarative Macros',
        body: 'Implement traits from <code>std::ops</code> (like <code>Add</code>) to overload operators cleanly. With <code>macro_rules!</code>, you can define custom compile-time syntax like <code>vec!</code>.',
        code: 'use std::ops::Add;\n#[derive(Debug, PartialEq)]\nstruct Point { x: i32, y: i32 }\nimpl Add for Point {\n    type Output = Point;\n    fn add(self, o: Point) -> Point { Point { x: self.x + o.x, y: self.y + o.y } }\n}'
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
        heading: 'Building HTTP Responses Over TCP',
        body: 'Rust’s standard library includes <code>std::net::TcpListener</code> and <code>TcpStream</code>. Reading the request line (e.g. <code>GET / HTTP/1.1</code>) lets you route requests and return properly formatted status lines, <code>Content-Length</code> headers, and bodies.'
      },
      {
        heading: 'Bounded ThreadPool & Graceful Shutdown',
        body: 'Spawning an unbounded thread per request invites DoS attacks. A <strong>ThreadPool</strong> spawns a fixed number of worker threads reading jobs from a shared <code>Arc&lt;Mutex&lt;mpsc::Receiver&lt;Job&gt;&gt;&gt;</code>. Dropping the sender in <code>impl Drop for ThreadPool</code> cleanly signals every worker to exit and join.',
        code: 'let response = format!(\n    "{status_line}\\r\\nContent-Length: {}\\r\\n\\r\\n{body}",\n    body.len()\n);'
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
  }
];
