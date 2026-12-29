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
        body: 'Rust has no <code>class</code> inheritance, yet delivers clean encapsulation through <strong>modules</strong>, private-by-default fields, and public methods.',
        points: [
          '<strong>Hidden state:</strong> Keep struct fields private so invariants (like a cached average) stay consistent.',
          '<strong>Public interface:</strong> Expose only controlled <code>pub fn</code> methods to update and inspect state.'
        ],
        code: 'pub struct AveragedCollection {\n    list: Vec<i32>,   // private\n    average: f64,     // private, always kept in sync\n}\n\nimpl AveragedCollection {\n    pub fn average(&self) -> f64 { self.average }\n}',
        beginner: {
          title: 'Coming from OOP (Java / Python / C#)?',
          body: 'In Rust, you combine <strong>structs</strong> (data), <strong>impl blocks</strong> (methods), <strong>privacy</strong> (encapsulation), and <strong>traits</strong> (polymorphism) instead of inheritance trees.'
        }
      },
      {
        heading: 'Trait Objects (dyn Trait) for Mixed Types',
        body: 'A <strong>trait object</strong> like <code>Box&lt;dyn Draw&gt;</code> lets a single collection hold <strong>different concrete types</strong> that all implement the same trait.',
        points: [
          '<strong>Heterogeneous collections:</strong> <code>Vec&lt;Box&lt;dyn Draw&gt;&gt;</code> can store a <code>Button</code>, <code>Slider</code>, and <code>TextBox</code> together.',
          '<strong>Dynamic dispatch:</strong> Under the hood, <code>dyn Trait</code> is a <em>fat pointer</em> (data pointer + vtable of method pointers) resolved at runtime.'
        ],
        code: 'trait Draw {\n    fn draw(&self) -> String;\n}\n\nfn render(items: &[Box<dyn Draw>]) -> Vec<String> {\n    items.iter().map(|i| i.draw()).collect()\n}',
        beginner: {
          title: 'Why does `dyn Trait` need `Box<...>` or `&...`?',
          body: 'Because different structs implementing <code>Draw</code> can have different sizes in memory! Wrapping them behind a pointer (<code>Box&lt;dyn Draw&gt;</code> or <code>&amp;dyn Draw</code>) gives every element the exact same pointer size so it can live in a <code>Vec</code>.'
        }
      },
      {
        heading: 'Generics (Static Dispatch) vs. dyn Trait (Dynamic)',
        body: 'Prefer <strong>generics</strong> when every item has one concrete type known at compile time; reach for <strong><code>dyn Trait</code></strong> when you need mixed types at runtime.',
        points: [
          '<strong><code>Vec&lt;T&gt; where T: Draw</code>:</strong> Zero runtime cost (monomorphized), but every element must be the exact same concrete type.',
          '<strong><code>Vec&lt;Box&lt;dyn Draw&gt;&gt;</code>:</strong> Small vtable lookup cost, maximum flexibility for plugins and UI trees.'
        ],
        beginner: {
          title: 'Simple rule of thumb',
          body: 'Start with generics (<code>impl Trait</code> / <code>&lt;T: Trait&gt;</code>). Switch to <code>Box&lt;dyn Trait&gt;</code> or <code>&amp;dyn Trait</code> when you need a single list or variable to hold <em>multiple different types</em> implementing that trait.'
        },
        callout: { type: 'tip', text: 'Generics give maximum speed via monomorphization; <code>dyn Trait</code> gives runtime polymorphism across mixed types.' }
      },
      {
        heading: 'State Pattern & Type-State Encoding',
        body: 'You can model workflows either dynamically with a <code>Box&lt;dyn State&gt;</code> field or statically with <strong>type-state structs</strong> so invalid transitions cannot even compile.',
        points: [
          '<strong>Runtime state pattern:</strong> Stores <code>Option&lt;Box&lt;dyn State&gt;&gt;</code> inside one struct and swaps states at runtime.',
          '<strong>Idiomatic Rust type-state:</strong> Separate structs (<code>DraftPost</code> → <code>PendingReview</code> → <code>PublishedPost</code>) where consuming methods (<code>self</code>) advance the state.'
        ],
        code: 'struct Draft { text: String }\nstruct Published { text: String }\n\nimpl Draft {\n    fn publish(self) -> Published {\n        Published { text: self.text } // consumes Draft -> cannot reuse!\n    }\n}\nimpl Published {\n    fn content(&self) -> &str { &self.text }\n}',
        beginner: {
          title: 'Why is type-state so popular in Rust?',
          body: 'Because <code>Draft</code> doesn’t even <em>have</em> a <code>.content()</code> method — you literally cannot forget to publish a post before reading its public content; the compiler catches it before your code runs!'
        }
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
      },
      {
        q: 'What is the key benefit of the Rust type-state pattern (e.g., Draft -> Published)?',
        options: ['It eliminates all structs', 'Invalid state transitions become compile-time errors instead of runtime bugs', 'It skips ownership checks', 'It requires Box<dyn Any>'],
        answer: 1,
        explain: 'Encoding states as distinct types means methods only exist on states where calling them is valid.'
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
    },
    extraExercises: [
      {
        id: 'ex17_typestate',
        title: 'oop2: Compile-Time Type-State Workflow',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `DraftPost::request_review(self)` and `PendingReviewPost::approve(self)` so only a published `Post` exposes `.content()`.',
        instructions: 'Consume `self` in each transition to move the `content` String into the next state struct.',
        starterCode: `struct DraftPost {
    content: String,
}

struct PendingReviewPost {
    content: String,
}

struct Post {
    content: String,
}

impl DraftPost {
    fn new(text: &str) -> Self {
        Self { content: text.to_string() }
    }

    fn request_review(self) -> PendingReviewPost {
        // TODO: Move self.content into PendingReviewPost
        let _ = self;
        PendingReviewPost { content: String::new() }
    }
}

impl PendingReviewPost {
    fn approve(self) -> Post {
        // TODO: Move self.content into Post
        let _ = self;
        Post { content: String::new() }
    }
}

impl Post {
    fn content(&self) -> &str {
        &self.content
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_typestate_post() {
        let draft = DraftPost::new("Rust type-state works!");
        let review = draft.request_review();
        let post = review.approve();
        assert_eq!(post.content(), "Rust type-state works!");
    }
}
`,
        hints: [
          'In `request_review`, return `PendingReviewPost { content: self.content }`.',
          'In `approve`, return `Post { content: self.content }`.'
        ],
        solution: `struct DraftPost {
    content: String,
}

struct PendingReviewPost {
    content: String,
}

struct Post {
    content: String,
}

impl DraftPost {
    fn new(text: &str) -> Self {
        Self { content: text.to_string() }
    }

    fn request_review(self) -> PendingReviewPost {
        PendingReviewPost { content: self.content }
    }
}

impl PendingReviewPost {
    fn approve(self) -> Post {
        Post { content: self.content }
    }
}

impl Post {
    fn content(&self) -> &str {
        &self.content
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_typestate_post() {
        let draft = DraftPost::new("Rust type-state works!");
        let review = draft.request_review();
        let post = review.approve();
        assert_eq!(post.content(), "Rust type-state works!");
    }
}
`,
        errorTips: {}
      }
    ]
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
        body: 'Patterns work across Rust — in <code>match</code>, <code>if let</code>, <code>while let</code>, <code>for</code>, <code>let</code>, and function parameters — and are either <strong>irrefutable</strong> or <strong>refutable</strong>.',
        points: [
          '<strong>Irrefutable:</strong> Always matches any value (e.g. <code>let x = 5;</code> or <code>let (a, b) = pair;</code>). Required by plain <code>let</code> and <code>for</code>.',
          '<strong>Refutable:</strong> Might fail to match (e.g. <code>Some(x)</code>). Requires conditional forms like <code>if let</code>, <code>while let</code>, <code>let ... else</code>, or <code>match</code>.'
        ],
        code: 'let (x, y) = (10, 20);           // irrefutable: always matches\nif let Some(v) = Some(42) {      // refutable: handles Option\n    println!("Got {v}");\n}',
        beginner: {
          title: 'Why can’t you write `let Some(x) = maybe_num;`?',
          body: 'Because if <code>maybe_num</code> is <code>None</code>, <code>x</code> wouldn’t exist! Rust requires a refutable pattern to say what happens when it doesn’t match — using <code>if let</code>, <code>let ... else</code>, or <code>match</code>.'
        }
      },
      {
        heading: 'Destructuring Structs, Tuples & Ignoring with ..',
        body: 'Unpack structs, enums, and tuples directly in patterns, using <code>_</code> to skip one value or <code>..</code> to skip all remaining fields.',
        points: [
          '<strong>Struct unpacking:</strong> <code>let Point { x, y } = p;</code> binds fields directly into variables.',
          '<strong>Skip the rest:</strong> <code>Point { x, .. }</code> binds only <code>x</code> and ignores all other fields cleanly.'
        ],
        code: 'struct Point { x: i32, y: i32, z: i32 }\nlet p = Point { x: 1, y: 2, z: 3 };\n\nlet Point { x, .. } = p;   // binds x = 1, ignores y and z\nlet (first, .., last) = (10, 20, 30, 40); // first=10, last=40',
        beginner: {
          title: 'Use `_` vs. `..` cleanly',
          body: '<code>_</code> ignores exactly <em>one</em> position (like <code>(first, _, third)</code>), while <code>..</code> ignores <em>any number</em> of remaining fields or tuple elements.'
        }
      },
      {
        heading: 'OR Patterns (|), Ranges (..=) & Match Guards',
        body: 'Combine literal choices with <code>|</code>, match inclusive ranges with <code>..=</code>, and add extra boolean checks with <strong>match guards</strong> (<code>if cond</code>).',
        points: [
          '<strong>OR pattern:</strong> <code>1 | 2 =&gt; "one or two"</code>.',
          '<strong>Inclusive range:</strong> <code>200..=299 =&gt; "ok"</code> works on integers and <code>char</code> (<code>\'a\'..=\'z\'</code>).',
          '<strong>Match guard:</strong> An extra <code>if</code> condition after the pattern (e.g. <code>Some(x) if x % 2 == 0 =&gt; ...</code>).'
        ],
        code: 'let status: u16 = 404;\nlet label = match status {\n    200..=299 => "ok",\n    400 | 404 => "common client error",\n    code if code >= 500 => "server error",\n    _ => "other",\n};',
        beginner: {
          title: 'Why are match guards so useful?',
          body: 'A normal pattern checks shape/equality; a match guard lets you add any extra Rust condition (like comparing against another variable: <code>Some(n) if n == threshold</code>).'
        }
      },
      {
        heading: 'Testing & Binding Simultaneously with @',
        body: 'The <strong><code>@</code> binding</strong> lets you check that a value fits a pattern (like a range) <em>and</em> capture the matched value into a variable in one step.',
        points: [
          '<strong>Syntax:</strong> <code>name @ pattern</code> (e.g. <code>id @ 1..=10</code>).',
          '<strong>Best use:</strong> When you need to both validate a range and print or compute with the exact matched number.'
        ],
        code: 'enum Event { Ping { id: u32 } }\nlet ev = Event::Ping { id: 5 };\n\nlet msg = match ev {\n    Event::Ping { id: id_var @ 1..=10 } => format!("Low id: {id_var}"),\n    Event::Ping { id } => format!("Other id: {id}"),\n};',
        beginner: {
          title: 'Read `id @ 1..=10` as "call it `id` if it falls in 1..=10"',
          body: 'Without <code>@</code>, matching <code>1..=10 =&gt;</code> checks the range but doesn’t give you a variable holding the exact number! Adding <code>n @ 1..=10</code> gives you both.'
        }
      },
      {
        heading: 'while let Loops & Parameter Destructuring',
        body: 'Use <code>while let</code> to loop as long as a pattern matches (ideal for popping stacks or reading channels), and destructure tuples directly in function parameters.',
        points: [
          '<strong><code>while let Some(top) = stack.pop()</code>:</strong> Runs until <code>.pop()</code> returns <code>None</code>.',
          '<strong>Parameter destructuring:</strong> <code>fn dist(&amp;(x, y): &amp;(i32, i32))</code> unpacks arguments right in the signature.'
        ],
        code: 'let mut stack = vec![1, 2, 3];\nwhile let Some(top) = stack.pop() {\n    println!("Popped {top}"); // prints 3, 2, 1\n}\n\nfn sum_pair(&(a, b): &(i32, i32)) -> i32 { a + b }',
        beginner: {
          title: 'Cleanest way to drain a stack or queue',
          body: 'Instead of checking <code>while !stack.is_empty()</code> and calling <code>stack.pop().unwrap()</code>, <code>while let Some(top) = stack.pop()</code> is safer, shorter, and needs zero <code>unwrap()</code>!'
        }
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
      },
      {
        q: 'When does `while let Some(x) = stack.pop()` stop looping?',
        options: ['After 1 iteration', 'As soon as stack.pop() returns None', 'Only when break is called', 'Never'],
        answer: 1,
        explain: 'while let repeats as long as the pattern matches and exits cleanly on the first mismatch (None).'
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
    },
    extraExercises: [
      {
        id: 'ex18_guards_at',
        title: 'patterns2: Match Guards & @ Bindings',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `describe_score(score: Option<i32>) -> String` using `@` bindings and a match guard.',
        instructions: 'Return `"missing"` for `None`, `"top: {n}"` for `Some(n @ 90..=100)`, `"even: {n}"` for other even `Some(n)`, and `"odd: {n}"` for other odd `Some(n)`.',
        starterCode: `fn describe_score(score: Option<i32>) -> String {
    // TODO: Match None, Some(n @ 90..=100), even guard, and odd fallback
    match score {
        None => "missing".to_string(),
        _ => "TODO".to_string(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_describe_score() {
        assert_eq!(describe_score(None), "missing");
        assert_eq!(describe_score(Some(95)), "top: 95");
        assert_eq!(describe_score(Some(80)), "even: 80");
        assert_eq!(describe_score(Some(73)), "odd: 73");
    }
}
`,
        hints: [
          'Put `Some(n @ 90..=100) => format!("top: {n}"),` first.',
          'Then `Some(n) if n % 2 == 0 => format!("even: {n}"),` and `Some(n) => format!("odd: {n}"),`.'
        ],
        solution: `fn describe_score(score: Option<i32>) -> String {
    match score {
        None => "missing".to_string(),
        Some(n @ 90..=100) => format!("top: {n}"),
        Some(n) if n % 2 == 0 => format!("even: {n}"),
        Some(n) => format!("odd: {n}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_describe_score() {
        assert_eq!(describe_score(None), "missing");
        assert_eq!(describe_score(Some(95)), "top: 95");
        assert_eq!(describe_score(Some(80)), "even: 80");
        assert_eq!(describe_score(Some(73)), "odd: 73");
    }
}
`,
        errorTips: {}
      }
    ]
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
        heading: 'What unsafe Actually Unlocks (5 Superpowers)',
        body: 'An <code>unsafe { ... }</code> block does <strong>not</strong> disable the borrow checker — it only unlocks five specific low-level operations that you guarantee are memory-safe.',
        points: [
          '<strong>1. Dereference raw pointers</strong> (<code>*const T</code> / <code>*mut T</code>).',
          '<strong>2. Call an <code>unsafe fn</code></strong> or C foreign function interface (FFI).',
          '<strong>3. Access or modify a mutable static</strong> variable.',
          '<strong>4. Implement an <code>unsafe trait</code></strong> (like custom <code>Send</code>/<code>Sync</code>) or <strong>5. access fields of a <code>union</code></strong>.'
        ],
        code: 'let mut num = 5;\nlet r = &num as *const i32; // creating a raw pointer is safe\nunsafe {\n    println!("raw pointer value: {}", *r); // dereferencing requires unsafe\n}',
        beginner: {
          title: 'Keep `unsafe` tiny and wrap it in a safe API',
          body: 'You will rarely need <code>unsafe</code> in everyday Rust apps. When systems code does need it (like calling a C library), the idiomatic pattern is to isolate those few lines inside a small safe wrapper function so callers never touch <code>unsafe</code>.'
        }
      },
      {
        heading: 'Operator Overloading (std::ops) & Associated Types',
        body: 'Traits in <code>std::ops</code> let your custom types support operators like <code>+</code>, <code>-</code>, and <code>*</code> cleanly using an <strong>associated type</strong> (<code>type Output</code>).',
        points: [
          '<strong><code>std::ops::Add</code>:</strong> Defines <code>type Output</code> and <code>fn add(self, other) -&gt; Self::Output</code>.',
          '<strong>Associated types vs. generics:</strong> An associated type means there is one clear output type for a given <code>impl</code>, avoiding extra type annotations at call sites.'
        ],
        code: 'use std::ops::Add;\n\n#[derive(Debug, PartialEq)]\nstruct Point { x: i32, y: i32 }\n\nimpl Add for Point {\n    type Output = Point;\n    fn add(self, other: Point) -> Point {\n        Point { x: self.x + other.x, y: self.y + other.y }\n    }\n}',
        beginner: {
          title: 'Now `p1 + p2` works just like numbers!',
          body: 'Whenever Rust sees <code>a + b</code>, it simply calls <code>Add::add(a, b)</code> under the hood — no magic, just standard traits.'
        }
      },
      {
        heading: 'The Newtype Pattern & the Orphan Rule',
        body: 'To implement an external trait (like <code>fmt::Display</code>) on an external type (like <code>Vec&lt;String&gt;</code>), wrap it in a local single-field tuple struct called a <strong>newtype</strong>.',
        points: [
          '<strong>Orphan rule:</strong> You can implement a trait on a type only if <em>either</em> the trait or the type is local to your crate.',
          '<strong>Zero runtime cost:</strong> <code>struct Wrapper(Vec&lt;String&gt;);</code> compiles down to the exact same memory layout as the inner type.'
        ],
        code: 'use std::fmt;\n\nstruct Wrapper(Vec<String>);\n\nimpl fmt::Display for Wrapper {\n    fn fmt(&self, f: &mut fmt::Formatter<\'_>) -> fmt::Result {\n        write!(f, "[{}]", self.0.join(", "))\n    }\n}',
        beginner: {
          title: 'Why does the orphan rule exist?',
          body: 'Imagine two different libraries both trying to define how <code>Vec&lt;String&gt;</code> prints with <code>Display</code> — Rust wouldn’t know which one to pick! Wrapping it in your own <code>Wrapper(...)</code> avoids any conflict.'
        }
      },
      {
        heading: 'Function Pointers, Supertraits & the Never Type (!)',
        body: 'Rust supports passing regular functions as <code>fn(...)</code> pointers, requiring parent traits via <strong>supertraits</strong>, and marking diverging expressions with the <strong>never type (<code>!</code>)</strong>.',
        points: [
          '<strong>Function pointers:</strong> <code>fn(i32) -&gt; i32</code> passes a plain named function (and automatically implements <code>Fn</code>, <code>FnMut</code>, and <code>FnOnce</code>).',
          '<strong>Supertraits:</strong> <code>trait OutlinePrint: fmt::Display</code> requires implementors to also implement <code>Display</code>.',
          '<strong>Never type (<code>!</code>):</strong> Expressions like <code>return</code>, <code>continue</code>, <code>break</code>, and <code>panic!</code> have type <code>!</code>, which coerces to any type.'
        ],
        code: 'fn add_one(x: i32) -> i32 { x + 1 }\n\nfn do_twice(f: fn(i32) -> i32, arg: i32) -> i32 {\n    f(arg) + f(arg)\n}\nassert_eq!(do_twice(add_one, 5), 12);',
        beginner: {
          title: 'That’s why `Err(_) => continue` worked inside `let guess: u32 = match ...`!',
          body: 'Because <code>continue</code> has the never type <code>!</code> (it never finishes evaluating to a value), Rust lets one <code>match</code> arm return <code>u32</code> while the other arm runs <code>continue</code> or <code>return</code>.'
        }
      },
      {
        heading: 'Declarative (macro_rules!) & Procedural Macros',
        body: 'Macros generate Rust code at compile time — either by pattern-matching syntax with <code>macro_rules!</code> or by transforming token streams in <strong>procedural macros</strong>.',
        points: [
          '<strong>Declarative macros:</strong> Defined with <code>macro_rules!</code> (like <code>vec![1, 2, 3]</code>) to accept variable argument counts.',
          '<strong>Procedural macros:</strong> Power <code>#[derive(Serialize)]</code>, attribute macros (<code>#[tokio::main]</code>), and function-like macros.'
        ],
        code: 'macro_rules! say_twice {\n    ($msg:expr) => {\n        println!("{}", $msg);\n        println!("{}", $msg);\n    };\n}',
        beginner: {
          title: 'You don’t need to write macros to be productive in Rust',
          body: 'Most Rust developers <em>use</em> macros every day (<code>println!</code>, <code>vec!</code>, <code>format!</code>, <code>#[derive(...)]</code>) and only write custom macros when regular functions and generics genuinely can’t eliminate repetition.'
        }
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
      },
      {
        q: 'What is the type of diverging expressions like `return`, `continue`, or `panic!()`?',
        options: ['()', 'Option<()>', 'The never type `!`', 'Box<dyn Error>'],
        answer: 2,
        explain: 'The never type `!` represents computations that never produce a value, allowing them to coerce into any expected branch type.'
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
    },
    extraExercises: [
      {
        id: 'ex19_newtype',
        title: 'advanced2: Newtype Display Wrapper',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `fmt::Display` for the newtype `CsvList(Vec<&\'static str>)` so it formats as `"[a, b, c]"`.',
        instructions: 'Use `write!(f, "[{}]", self.0.join(", "))` inside `impl fmt::Display for CsvList`.',
        starterCode: `use std::fmt;

struct CsvList(Vec<&'static str>);

impl fmt::Display for CsvList {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        // TODO: Format inner Vec joined by ", " inside square brackets
        write!(f, "TODO")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_csv_display() {
        let list = CsvList(vec!["rust", "cargo", "clippy"]);
        assert_eq!(format!("{list}"), "[rust, cargo, clippy]");
        assert_eq!(format!("{}", CsvList(vec![])), "[]");
    }
}
`,
        hints: [
          'Join the inner slice with `self.0.join(", ")`.',
          'Write `write!(f, "[{}]", self.0.join(", "))`.'
        ],
        solution: `use std::fmt;

struct CsvList(Vec<&'static str>);

impl fmt::Display for CsvList {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "[{}]", self.0.join(", "))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_csv_display() {
        let list = CsvList(vec!["rust", "cargo", "clippy"]);
        assert_eq!(format!("{list}"), "[rust, cargo, clippy]");
        assert_eq!(format!("{}", CsvList(vec![])), "[]");
    }
}
`,
        errorTips: {}
      }
    ]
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
        heading: 'Listening on TCP with TcpListener & TcpStream',
        body: 'Rust’s standard library ships built-in TCP networking via <code>std::net::TcpListener</code> and <code>TcpStream</code> — no external crates needed to accept browser connections.',
        points: [
          '<strong><code>TcpListener::bind("127.0.0.1:7878")</code>:</strong> Opens a local TCP socket.',
          '<strong><code>listener.incoming()</code>:</strong> Yields each connecting client’s <code>TcpStream</code> as a <code>Result</code>.'
        ],
        code: 'use std::net::TcpListener;\n\nlet listener = TcpListener::bind("127.0.0.1:7878").unwrap();\nfor stream in listener.incoming() {\n    let _stream = stream.unwrap();\n    println!("Connection established!");\n}',
        beginner: {
          title: 'What is `127.0.0.1:7878`?',
          body: '<code>127.0.0.1</code> is your own computer’s local loopback address ("localhost"), and <code>7878</code> is the port number (spelling "RUST" on a phone keypad!).'
        }
      },
      {
        heading: 'Parsing HTTP/1.1 Requests & Formatting Responses',
        body: 'Read the first request line (such as <code>GET / HTTP/1.1</code>) using <code>BufReader</code>, and reply with a status line, <code>Content-Length</code> header, blank line (<code>\\r\\n\\r\\n</code>), and body.',
        points: [
          '<strong>Request line:</strong> <code>METHOD PATH HTTP/1.1</code> (e.g. <code>GET / HTTP/1.1</code>).',
          '<strong>Mandatory separator:</strong> HTTP/1.1 separates headers from the body with two CRLF sequences (<code>\\r\\n\\r\\n</code>).',
          '<strong><code>Content-Length</code>:</strong> Tells the browser how many body bytes to read.'
        ],
        code: 'let status_line = "HTTP/1.1 200 OK";\nlet body = "Hello, Rust!";\nlet response = format!(\n    "{status_line}\\r\\nContent-Length: {}\\r\\n\\r\\n{body}",\n    body.len()\n);',
        beginner: {
          title: 'Why `\\r\\n` instead of just `\\n`?',
          body: 'The HTTP/1.1 specification requires Carriage Return + Line Feed (<code>\\r\\n</code>) at the end of every header line, followed by an empty line (<code>\\r\\n\\r\\n</code>) before the response body starts.'
        }
      },
      {
        heading: 'Bounded ThreadPool Architecture',
        body: 'Instead of calling <code>thread::spawn</code> per request (which risks thread exhaustion), a fixed-size <strong><code>ThreadPool</code></strong> dispatches jobs over a shared channel to <code>N</code> pre-spawned workers.',
        points: [
          '<strong>Job type alias:</strong> <code>type Job = Box&lt;dyn FnOnce() + Send + \'static&gt;;</code> stores any closure to run on a worker thread.',
          '<strong>Shared receiver:</strong> Wrap <code>mpsc::Receiver&lt;Job&gt;</code> in <code>Arc&lt;Mutex&lt;...&gt;&gt;</code> so workers take turns pulling the next job safely.'
        ],
        code: 'type Job = Box<dyn FnOnce() + Send + \'static>;\n// Pool holds: sender: Option<mpsc::Sender<Job>>\n// Each worker shares: Arc<Mutex<mpsc::Receiver<Job>>>',
        beginner: {
          title: 'See how everything from Chapters 13–17 connects here!',
          body: '<code>Box&lt;dyn FnOnce() + Send + \'static&gt;</code> looks intense at first glance, yet you already learned every piece: <code>Box</code> (heap, Ch.15), <code>dyn FnOnce()</code> (closure trait object, Ch.13 &amp; 17), <code>Send</code> (safe to move across threads, Ch.16), and <code>\'static</code> (no temporary borrowed refs, Ch.10).'
        }
      },
      {
        heading: 'Graceful Shutdown with Drop',
        body: 'Implementing <code>Drop</code> on <code>ThreadPool</code> drops the channel <code>Sender</code>, signaling every worker’s <code>recv()</code> to return <code>Err</code> so all threads finish cleanly and <code>.join()</code>.',
        points: [
          '<strong>Close channel first:</strong> <code>drop(self.sender.take());</code> wakes waiting workers with <code>Err</code>.',
          '<strong>Wait for completion:</strong> Loop through every worker and call <code>thread.join().unwrap()</code> so no in-flight HTTP response gets cut off mid-write.'
        ],
        code: 'impl Drop for ThreadPool {\n    fn drop(&mut self) {\n        drop(self.sender.take()); // signal workers to exit\n        for worker in &mut self.workers {\n            if let Some(handle) = worker.thread.take() {\n                handle.join().unwrap();\n            }\n        }\n    }\n}',
        beginner: {
          title: 'Why wrap `sender` and `thread` in `Option<...>`?',
          body: 'Because <code>drop(&amp;mut self)</code> only gives you a mutable borrow, not ownership! Calling <code>.take()</code> moves the value out of an <code>Option</code> and leaves <code>None</code> behind so we can drop the sender and call <code>handle.join()</code> cleanly.'
        },
        callout: { type: 'tip', text: 'This capstone brings the entire curriculum together: ownership, <code>Result</code>, closures, trait objects, <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>, channels, and <code>Drop</code>.' }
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
      },
      {
        q: 'Why are `sender` and `worker.thread` wrapped in `Option<...>` inside `ThreadPool`?',
        options: ['So `.take()` can move them out during `Drop::drop(&mut self)`', 'Because TCP sockets require Option', 'To allow null pointers', 'To make them Copy'],
        answer: 0,
        explain: 'Option::take() moves the inner value out through &mut self and leaves None behind so Drop can close the channel and join each thread.'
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
        heading: 'Threads vs. Async: When to Use Each',
        body: 'Use <strong>OS threads</strong> for heavy CPU computation across cores, and <strong>async Rust</strong> to handle thousands of concurrent I/O-bound tasks (network sockets, HTTP calls, timers) with minimal memory.',
        points: [
          '<strong>OS threads:</strong> Great for parallel math, image encoding, or small fixed pools; each thread has its own stack.',
          '<strong>Async tasks:</strong> Lightweight state machines that yield cooperatively while waiting on I/O, letting a few threads juggle tens of thousands of connections.'
        ],
        beginner: {
          title: 'Kitchen analogy for async vs. threads',
          body: 'OS threads are like hiring multiple chefs. Async is like one smart chef who puts a pot of water on to boil and immediately starts chopping vegetables instead of staring at the pot until it boils!'
        }
      },
      {
        heading: 'async / .await Syntax & Lazy Futures',
        body: 'Marking a function <code>async fn</code> makes it return a <strong>lazy <code>Future</code></strong> that does no work until you <code>.await</code> it or pass it to an executor.',
        points: [
          '<strong>Lazy by design:</strong> Calling <code>fetch_data()</code> without <code>.await</code> does nothing (and triggers a compiler warning).',
          '<strong><code>.await</code>:</strong> Suspends the current async task if the inner future isn’t ready yet, freeing the thread for other tasks.'
        ],
        code: 'async fn greet(name: &str) -> String {\n    format!("Hello, {name}!")\n}\n\nasync fn welcome() -> String {\n    let msg = greet("async Rust").await;\n    msg.to_uppercase()\n}',
        beginner: {
          title: 'Notice `.await` goes at the END (postfix)!',
          body: 'Unlike JavaScript or Python (<code>await foo()</code>), Rust writes <code>foo().await</code> so you can chain it cleanly with <code>?</code> and methods: <code>fetch().await?.text().await?</code>.'
        }
      },
      {
        heading: 'Inside the Future Trait (Poll::Ready vs. Poll::Pending)',
        body: 'Under the hood, every <code>async</code> block compiles to a state machine implementing <code>std::future::Future</code> with one method: <code>poll(...) -&gt; Poll&lt;Self::Output&gt;</code>.',
        points: [
          '<strong><code>Poll::Ready(val)</code>:</strong> The future finished and produced its output.',
          '<strong><code>Poll::Pending</code>:</strong> Still waiting on I/O; the runtime will wake it later via the <code>Waker</code> in <code>Context</code>.',
          '<strong><code>Pin&lt;&amp;mut Self&gt;</code>:</strong> Ensures self-referential async state machines cannot move in memory while suspended.'
        ],
        code: 'use std::future::Future;\nuse std::pin::Pin;\nuse std::task::{Context, Poll};\n\nstruct ReadyValue(i32);\n\nimpl Future for ReadyValue {\n    type Output = i32;\n    fn poll(self: Pin<&mut Self>, _cx: &mut Context<\'_>) -> Poll<i32> {\n        Poll::Ready(self.0)\n    }\n}',
        beginner: {
          title: 'Do I normally write `poll()` and `Pin` by hand?',
          body: 'Almost never! You write clean <code>async fn</code> and <code>.await</code> code 99% of the time. Implementing a tiny manual <code>Future</code> once simply demystifies what the compiler builds behind the scenes.'
        }
      },
      {
        heading: 'Async Runtimes (Tokio) & async fn in Traits',
        body: 'Rust’s standard library provides <code>Future</code> and <code>async</code>/<code>.await</code>, while ecosystem runtimes like <strong>Tokio</strong> drive them — and Rust 1.75 stabilized native <code>async fn</code> in traits.',
        points: [
          '<strong>Choose your runtime:</strong> <code>tokio</code> (web servers/CLIs), <code>embassy</code> (embedded microcontrollers), or <code>smol</code> (lightweight).',
          '<strong>Rust 1.75+ milestone:</strong> Native <code>async fn</code> in traits removes the need for the external <code>#[async_trait]</code> macro in most cases.'
        ],
        code: '// With the `tokio` crate in Cargo.toml:\n// #[tokio::main]\n// async fn main() {\n//     let msg = welcome().await;\n//     println!("{msg}");\n// }',
        beginner: {
          title: 'Why isn’t Tokio built into `std`?',
          body: 'Rust runs everywhere — from tiny microcontrollers with 32 KB of RAM to 128-core cloud servers. Keeping the executor in a crate lets each environment pick the scheduler that fits best.'
        },
        callout: { type: 'tip', text: 'Rust’s standard library defines <code>Future</code> and <code>async</code>/<code>.await</code> syntax, while crates like <code>tokio</code> provide the multi-threaded executor and async I/O drivers.' }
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
      },
      {
        q: 'How is `.await` written in Rust when awaiting an async function call `fetch()`?',
        options: ['await fetch()', 'fetch().await', 'async(fetch())', 'poll!(fetch())'],
        answer: 1,
        explain: 'Rust uses postfix `.await`, which chains cleanly with `?` and methods like `fetch().await?`.'
      }
    ],
    exercise: {
      id: 'ex21_async_poll',
      title: 'async1: Implement a Manual Future Poll',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Implement `Future` for `ReadyValue` so `poll` returns `Poll::Ready(self.0)` without external crates.',
      instructions: 'Replace `Poll::Pending` with `Poll::Ready(self.0)`.',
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
    for _ in 0..10 {
        if let Poll::Ready(val) = pinned.as_mut().poll(&mut cx) {
            return val;
        }
    }
    panic!("Future never returned Poll::Ready");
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
    for _ in 0..10 {
        if let Poll::Ready(val) = pinned.as_mut().poll(&mut cx) {
            return val;
        }
    }
    panic!("Future never returned Poll::Ready");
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
    },
    extraExercises: [
      {
        id: 'ex21_async_fn',
        title: 'async2: Compose async Functions with .await',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Complete `async fn shout_greeting(name: &str)` by awaiting `greet(name)` and returning it in uppercase.',
        instructions: 'Call `greet(name).await` and convert to uppercase with `.to_uppercase()`.',
        starterCode: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll, RawWaker, RawWakerVTable, Waker};

async fn greet(name: &str) -> String {
    format!("Hello, {name}!")
}

async fn shout_greeting(name: &str) -> String {
    // TODO: Await greet(name) and return the uppercase String
    let _ = name;
    String::new()
}

fn block_on_ready<F: Future>(mut fut: F) -> F::Output {
    fn clone(_: *const ()) -> RawWaker { RawWaker::new(std::ptr::null(), &VTABLE) }
    fn noop(_: *const ()) {}
    static VTABLE: RawWakerVTable = RawWakerVTable::new(clone, noop, noop, noop);
    let waker = unsafe { Waker::from_raw(RawWaker::new(std::ptr::null(), &VTABLE)) };
    let mut cx = Context::from_waker(&waker);
    let mut pinned = unsafe { Pin::new_unchecked(&mut fut) };
    match pinned.as_mut().poll(&mut cx) {
        Poll::Ready(v) => v,
        Poll::Pending => panic!("expected Ready future"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_async_await() {
        assert_eq!(block_on_ready(shout_greeting("Rust")), "HELLO, RUST!");
    }
}
`,
        hints: [
          'Write `greet(name).await.to_uppercase()`.'
        ],
        solution: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll, RawWaker, RawWakerVTable, Waker};

async fn greet(name: &str) -> String {
    format!("Hello, {name}!")
}

async fn shout_greeting(name: &str) -> String {
    greet(name).await.to_uppercase()
}

fn block_on_ready<F: Future>(mut fut: F) -> F::Output {
    fn clone(_: *const ()) -> RawWaker { RawWaker::new(std::ptr::null(), &VTABLE) }
    fn noop(_: *const ()) {}
    static VTABLE: RawWakerVTable = RawWakerVTable::new(clone, noop, noop, noop);
    let waker = unsafe { Waker::from_raw(RawWaker::new(std::ptr::null(), &VTABLE)) };
    let mut cx = Context::from_waker(&waker);
    let mut pinned = unsafe { Pin::new_unchecked(&mut fut) };
    match pinned.as_mut().poll(&mut cx) {
        Poll::Ready(v) => v,
        Poll::Pending => panic!("expected Ready future"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_async_await() {
        assert_eq!(block_on_ready(shout_greeting("Rust")), "HELLO, RUST!");
    }
}
`,
        errorTips: {}
      }
    ]
  }
];
