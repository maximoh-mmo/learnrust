window.LEARN_RUST_PARTS = window.LEARN_RUST_PARTS || {};
window.LEARN_RUST_PARTS.part2 = [
  {
    id: 5,
    part: 2,
    partTitle: 'Structuring Programs',
    title: 'Using Structs to Structure Related Data',
    subtitle: 'Structs, tuple structs, methods, and impl blocks',
    duration: '20 min',
    tags: ['struct', 'impl', 'methods', 'derive'],
    sections: [
      {
        heading: 'Defining and Creating Structs',
        body: 'A <strong>struct</strong> groups related values under meaningful named fields so you can model real-world concepts as your own custom types.',
        points: [
          '<strong>Definition:</strong> Declared with <code>struct Name { field: Type, ... }</code> using <code>PascalCase</code>.',
          '<strong>Dot access:</strong> Read or update fields with <code>rect.width</code>.',
          '<strong>Whole-value mutability:</strong> Mark the entire binding <code>let mut</code> to edit fields — Rust does not allow marking single fields mutable.'
        ],
        code: 'struct Rectangle {\n    width: u32,\n    height: u32,\n}\n\nlet mut rect = Rectangle { width: 30, height: 50 };\nrect.width = 40; // allowed because `rect` is `mut`\nprintln!("{}x{}", rect.width, rect.height);',
        beginner: {
          title: 'How is a struct different from a tuple?',
          body: 'In a tuple like <code>(30, 50)</code>, you have to remember whether <code>.0</code> is width or height. A struct gives each piece a clear name (<code>width</code>, <code>height</code>) and its own type name (<code>Rectangle</code>) so the compiler catches mix-ups automatically.'
        }
      },
      {
        heading: 'Field Shorthand & Struct Update Syntax',
        body: 'Rust gives you two shortcuts to build structs with less repetition: <strong>field init shorthand</strong> and <strong>struct update syntax</strong> (<code>..other</code>).',
        points: [
          '<strong>Field init shorthand:</strong> When a variable has the same name as a field, write <code>width</code> instead of <code>width: width</code>.',
          '<strong>Update syntax (<code>..other</code>):</strong> Copies all remaining fields from an existing struct instance.',
          '<strong>Ownership note:</strong> If any copied field is a heap type (like <code>String</code>), <code>..other</code> moves that field out of <code>other</code>.'
        ],
        code: 'struct User {\n    username: String,\n    active: bool,\n    sign_ins: u64,\n}\n\nfn build_user(username: String) -> User {\n    User { username, active: true, sign_ins: 1 } // shorthand for `username: username`\n}\n\nlet u1 = build_user(String::from("ada"));\nlet u2 = User { username: String::from("lin"), ..u1 }; // copies active & sign_ins (both Copy!)',
        beginner: {
          title: 'Why is u1 still valid in the example above?',
          body: 'Because we provided a brand-new <code>username</code> for <code>u2</code>, <code>..u1</code> only copied <code>active</code> (<code>bool</code>) and <code>sign_ins</code> (<code>u64</code>), which are <code>Copy</code> types! If <code>u2</code> had reused <code>u1.username</code> via <code>..u1</code>, that <code>String</code> would have moved into <code>u2</code>.'
        }
      },
      {
        heading: 'Tuple Structs & Unit-Like Structs',
        body: 'When field names aren’t needed, <strong>tuple structs</strong> give a tuple a distinct type name, and <strong>unit-like structs</strong> hold no fields at all.',
        points: [
          '<strong>Tuple structs:</strong> e.g. <code>struct Color(u8, u8, u8);</code> — accessed with <code>.0</code>, <code>.1</code>, <code>.2</code>.',
          '<strong>Type safety:</strong> <code>Color(0, 0, 0)</code> and <code>Point(0, 0, 0)</code> are completely distinct types even though both hold three numbers.',
          '<strong>Unit-like structs:</strong> <code>struct Marker;</code> — useful when implementing behavior (traits) without storing data.'
        ],
        code: 'struct Color(u8, u8, u8);\nstruct Point(i32, i32, i32);\nstruct AlwaysEqual; // unit-like struct (no fields)\n\nlet black = Color(0, 0, 0);\nlet origin = Point(0, 0, 0);\nprintln!("Red channel: {}", black.0);',
        beginner: {
          title: 'When would you use a tuple struct?',
          body: 'Think of wrapping a single number for safety, like <code>struct Meters(f64);</code> and <code>struct Seconds(f64);</code>. Now you can never accidentally pass seconds into a function expecting meters!'
        }
      },
      {
        heading: 'Printing Structs with #[derive(Debug)]',
        body: 'Annotating a struct with <code>#[derive(Debug)]</code> automatically generates developer-friendly printing with <code>{:?}</code>, <code>{:#?}</code>, and <code>dbg!</code>.',
        points: [
          '<strong><code>#[derive(...)]</code>:</strong> Tells the compiler to auto-generate standard traits like <code>Debug</code>, <code>Clone</code>, and <code>PartialEq</code>.',
          '<strong><code>{:?}</code> vs. <code>{:#?}</code>:</strong> Single-line debug print vs. indented multi-line pretty print.',
          '<strong><code>dbg!(&amp;val)</code>:</strong> Prints the file, line number, expression, and value to stderr — great for quick debugging.'
        ],
        code: '#[derive(Debug, Clone, PartialEq)]\nstruct Rectangle {\n    width: u32,\n    height: u32,\n}\n\nlet rect = Rectangle { width: 30, height: 50 };\nprintln!("rect = {rect:?}");    // Rectangle { width: 30, height: 50 }\nprintln!("pretty = {rect:#?}"); // indented multi-line output',
        beginner: {
          title: 'Why doesn’t println!("{rect}") work out of the box?',
          body: 'Plain <code>{}</code> is for user-facing display, and Rust doesn’t guess how you want a custom struct formatted for end users. Adding <code>#[derive(Debug)]</code> above your struct unlocks <code>{:?}</code> immediately for inspecting values while coding.'
        },
        callout: { type: 'tip', text: 'You can derive several traits at once: <code>#[derive(Debug, Clone, PartialEq)]</code> is a common starter combo for data structs.' }
      },
      {
        heading: 'Adding Methods Inside an impl Block',
        body: 'Attach behavior directly to a struct inside an <code>impl</code> block by writing <strong>methods</strong> whose first parameter is <code>&amp;self</code>, <code>&amp;mut self</code>, or <code>self</code>.',
        points: [
          '<strong><code>&amp;self</code>:</strong> Borrows the struct immutably — the best default for methods that only read fields.',
          '<strong><code>&amp;mut self</code>:</strong> Borrows mutably so the method can modify fields in place.',
          '<strong><code>self</code>:</strong> Takes ownership and consumes the struct (used for builders or type conversions).'
        ],
        code: 'impl Rectangle {\n    fn area(&self) -> u32 {\n        self.width * self.height\n    }\n\n    fn scale(&mut self, factor: u32) {\n        self.width *= factor;\n        self.height *= factor;\n    }\n}\n\nlet mut r = Rectangle { width: 3, height: 4 };\nprintln!("area = {}", r.area()); // 12\nr.scale(2);                      // now 6x8',
        beginner: {
          title: 'What is `self`?',
          body: '<code>self</code> refers to the specific struct instance the method was called on (just like <code>this</code> in JavaScript/Java or <code>self</code> in Python). Writing <code>&amp;self</code> is shorthand for <code>self: &amp;Self</code>, meaning "borrow this <code>Rectangle</code> without taking ownership."'
        }
      },
      {
        heading: 'Associated Functions (Constructors with ::)',
        body: 'Functions inside an <code>impl</code> block that do <strong>not</strong> take <code>self</code> are <strong>associated functions</strong> — commonly used as constructors and called with <code>::</code>.',
        points: [
          '<strong><code>Self</code> alias:</strong> Inside <code>impl Rectangle</code>, capital <code>Self</code> is a shorthand for <code>Rectangle</code>.',
          '<strong>Calling with <code>::</code>:</strong> Call associated functions on the type name, e.g. <code>Rectangle::square(10)</code> or <code>String::new()</code>.',
          '<strong>Multiple <code>impl</code> blocks:</strong> You are allowed to split methods across more than one <code>impl</code> block if helpful.'
        ],
        code: 'impl Rectangle {\n    fn new(width: u32, height: u32) -> Self {\n        Self { width, height }\n    }\n\n    fn square(size: u32) -> Self {\n        Self { width: size, height: size }\n    }\n}\n\nlet sq = Rectangle::square(10); // called with `::`\nlet area = sq.area();           // method called with `.`',
        beginner: {
          title: 'Dot (.) vs. double colon (::) cheat rule',
          body: 'Use <code>::</code> when calling a function on a <strong>Type name</strong> (<code>Rectangle::square(10)</code>). Use <code>.</code> when calling a method on a <strong>value/variable</strong> (<code>sq.area()</code>).'
        }
      }
    ],
    quiz: [
      {
        q: 'How do you call an associated function `square` defined inside `impl Rectangle` without a `self` parameter?',
        options: ['Rectangle.square(10)', 'Rectangle::square(10)', 'new Rectangle(10)', 'square::Rectangle(10)'],
        answer: 1,
        explain: 'Associated functions are namespaced by the type and called with the :: syntax.'
      },
      {
        q: 'What does #[derive(Debug)] enable on a struct?',
        options: ['Automatic equality checks', 'Formatting with {:?} and {:#?}', 'JSON serialization', 'Thread safety'],
        answer: 1,
        explain: 'The Debug trait enables developer-facing printing via {:?} and pretty {:#?}.'
      },
      {
        q: 'If a method only reads fields of a struct, which receiver should it normally take?',
        options: ['self', '&self', '&mut self', 'Box<Self>'],
        answer: 1,
        explain: 'Taking &self borrows immutably so the caller keeps ownership of the struct.'
      },
      {
        q: 'Inside `impl Rectangle`, what does capital `Self` refer to?',
        options: ['The current instance value', 'The type `Rectangle` itself', 'The parent module', 'A mutable reference'],
        answer: 1,
        explain: 'Capital Self is an alias for the type the impl block is for (Rectangle), whereas lowercase self is the instance.'
      }
    ],
    exercise: {
      id: 'ex05_structs',
      title: 'structs2: Rectangle Methods',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Implement `area` and `can_hold` methods on `Rectangle`.',
      instructions: '`area(&self)` returns width * height. `can_hold(&self, other: &Rectangle)` returns true if both width and height are strictly greater than `other`.',
      starterCode: `#[derive(Debug)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn area(&self) -> u32 {
        // TODO
        0
    }

    fn can_hold(&self, other: &Rectangle) -> bool {
        // TODO
        false
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rectangle() {
        let r1 = Rectangle { width: 30, height: 50 };
        let r2 = Rectangle { width: 10, height: 40 };
        let same = Rectangle { width: 30, height: 50 };
        let same_width = Rectangle { width: 30, height: 40 };
        let same_height = Rectangle { width: 10, height: 50 };
        assert_eq!(r1.area(), 1500);
        assert_eq!(r2.area(), 400);
        assert!(r1.can_hold(&r2));
        assert!(!r2.can_hold(&r1));
        assert!(!r1.can_hold(&same));
        assert!(!r1.can_hold(&same_width));
        assert!(!r1.can_hold(&same_height));
    }
}
`,
      hints: [
        'area simply returns `self.width * self.height`.',
        'can_hold returns `self.width > other.width && self.height > other.height`.'
      ],
      solution: `#[derive(Debug)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn area(&self) -> u32 {
        self.width * self.height
    }

    fn can_hold(&self, other: &Rectangle) -> bool {
        self.width > other.width && self.height > other.height
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rectangle() {
        let r1 = Rectangle { width: 30, height: 50 };
        let r2 = Rectangle { width: 10, height: 40 };
        let same = Rectangle { width: 30, height: 50 };
        let same_width = Rectangle { width: 30, height: 40 };
        let same_height = Rectangle { width: 10, height: 50 };
        assert_eq!(r1.area(), 1500);
        assert_eq!(r2.area(), 400);
        assert!(r1.can_hold(&r2));
        assert!(!r2.can_hold(&r1));
        assert!(!r1.can_hold(&same));
        assert!(!r1.can_hold(&same_width));
        assert!(!r1.can_hold(&same_height));
    }
}
`,
      errorTips: {}
    },
    extraExercises: [
      {
        id: 'ex05_constructor',
        title: 'structs3: Square Constructor & Mutable Method',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement an associated function `Rectangle::square(size)` and a mutable method `scale(&mut self, factor)`.',
        instructions: '`square(size: u32) -> Self` builds a Rectangle with equal width and height. `scale(&mut self, factor: u32)` multiplies both dimensions by `factor`.',
        starterCode: `#[derive(Debug, PartialEq)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn square(size: u32) -> Self {
        // TODO: Return a square Rectangle
        let _ = size;
        Self { width: 0, height: 0 }
    }

    fn scale(&mut self, factor: u32) {
        // TODO: Multiply width and height by factor
        let _ = factor;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_square_and_scale() {
        let mut sq = Rectangle::square(5);
        assert_eq!(sq, Rectangle { width: 5, height: 5 });
        sq.scale(3);
        assert_eq!(sq, Rectangle { width: 15, height: 15 });
    }
}
`,
        hints: [
          'In `square`, return `Self { width: size, height: size }`.',
          'In `scale`, update `self.width *= factor;` and `self.height *= factor;`.'
        ],
        solution: `#[derive(Debug, PartialEq)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn square(size: u32) -> Self {
        Self { width: size, height: size }
    }

    fn scale(&mut self, factor: u32) {
        self.width *= factor;
        self.height *= factor;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_square_and_scale() {
        let mut sq = Rectangle::square(5);
        assert_eq!(sq, Rectangle { width: 5, height: 5 });
        sq.scale(3);
        assert_eq!(sq, Rectangle { width: 15, height: 15 });
    }
}
`,
        errorTips: {}
      }
    ]
  },
  {
    id: 6,
    part: 2,
    partTitle: 'Structuring Programs',
    title: 'Enums and Pattern Matching',
    subtitle: 'Algebraic data types, Option<T>, match, and if let',
    duration: '25 min',
    tags: ['enum', 'Option', 'match', 'if let'],
    sections: [
      {
        heading: 'Defining Enums That Carry Data',
        body: 'While a struct says a value has field A <em>and</em> field B, an <strong>enum</strong> says a value is <em>one of</em> several variants — and each variant can hold its own data.',
        points: [
          '<strong>Unit variant:</strong> Carries no data (e.g. <code>Message::Quit</code>).',
          '<strong>Tuple variant:</strong> Carries positional data (e.g. <code>Message::Write(String)</code>).',
          '<strong>Struct variant:</strong> Carries named fields (e.g. <code>Message::Move { x: i32, y: i32 }</code>).'
        ],
        code: 'enum Message {\n    Quit,                       // no data\n    Move { x: i32, y: i32 },    // named fields\n    Write(String),              // single String\n}\n\nlet m1 = Message::Quit;\nlet m2 = Message::Write(String::from("hello"));',
        beginner: {
          title: 'Why are Rust enums so powerful?',
          body: 'In many languages, an enum is just a list of numbers. In Rust, each choice can carry the <em>exact</em> data that belongs to that case — so impossible combinations (like a "Quit" message carrying x/y coordinates) simply cannot exist in your code.'
        }
      },
      {
        heading: 'Attaching Methods to Enums',
        body: 'Just like structs, enums can have <code>impl</code> blocks with methods that inspect <code>self</code> using <code>match</code>.',
        points: [
          '<strong>Same syntax:</strong> Write <code>impl MyEnum { fn describe(&amp;self) { ... } }</code>.',
          '<strong>Clean organization:</strong> Keeps all behavior for an enum right next to its variants.'
        ],
        code: 'impl Message {\n    fn label(&self) -> &\'static str {\n        match self {\n            Message::Quit => "quit",\n            Message::Move { .. } => "move",\n            Message::Write(_) => "write",\n        }\n    }\n}',
        beginner: {
          title: 'What do `{ .. }` and `(_)` mean inside match?',
          body: 'They mean "I know this variant holds fields, and I intentionally don’t need their values right now." <code>..</code> skips any named fields in a struct variant, and <code>_</code> skips a single positional value.'
        }
      },
      {
        heading: 'No null — Only Option<T>',
        body: 'Rust intentionally has no <code>null</code>; instead, a value that might be absent has type <code>Option&lt;T&gt;</code>, which is either <code>Some(value)</code> or <code>None</code>.',
        points: [
          '<strong>Built into the prelude:</strong> Use <code>Some(...)</code> and <code>None</code> directly without any <code>use</code> import.',
          '<strong>Type safety:</strong> <code>Option&lt;i32&gt;</code> and <code>i32</code> are different types, so you cannot accidentally add a missing value.',
          '<strong>Explicit handling:</strong> You must check for <code>None</code> before using the inner value — eliminating null-pointer crashes.'
        ],
        code: 'let some_number: Option<i32> = Some(5);\nlet no_number: Option<i32> = None; // type annotation needed for bare None\n\nfn plus_one(x: Option<i32>) -> Option<i32> {\n    match x {\n        Some(n) => Some(n + 1),\n        None => None,\n    }\n}',
        beginner: {
          title: 'Think of Option<T> as a gift box that might be empty',
          body: 'A plain <code>i32</code> is a number sitting in your hand — guaranteed to be there. An <code>Option&lt;i32&gt;</code> is a box that either contains <code>Some(number)</code> or is empty (<code>None</code>). Rust makes you open the box and decide what to do if it’s empty.'
        }
      },
      {
        heading: 'Exhaustive match & Binding Inner Data',
        body: 'A <code>match</code> expression checks arms top-to-bottom, binds inner values to variables, and requires <strong>every possible variant</strong> to be covered.',
        points: [
          '<strong>Pattern binding:</strong> Arms like <code>Message::Write(text) =&gt; ...</code> unwrap the inner value into <code>text</code>.',
          '<strong>Exhaustive:</strong> Forgetting a variant causes a compile error (<code>E0004</code>) instead of a silent runtime bug.',
          '<strong>Catch-all <code>_</code>:</strong> Handles all remaining variants at the end when you don’t need their value.'
        ],
        code: 'fn handle(msg: Message) {\n    match msg {\n        Message::Move { x, y } => println!("Move to ({x}, {y})"),\n        Message::Write(text) => println!("Text: {text}"),\n        _ => println!("Other message"), // handles Quit\n    }\n}',
        beginner: {
          title: 'Order matters in match arms!',
          body: 'Rust checks arms from top to bottom and stops at the first match. Always put a catch-all arm like <code>_</code> at the very bottom — otherwise it would swallow the arms underneath it.'
        }
      },
      {
        heading: 'Concise Control with if let & let ... else',
        body: 'When you only care about <strong>one pattern</strong>, use <code>if let</code> for conditional blocks or <code>let ... else</code> for clean early returns.',
        points: [
          '<strong><code>if let</code>:</strong> Sugar for a 1-arm <code>match</code> that ignores every other variant.',
          '<strong><code>let ... else</code> (Rust 1.65+):</strong> Binds the happy path in the outer scope; the <code>else</code> block must diverge (<code>return</code>, <code>break</code>, or <code>continue</code>).',
          '<strong>Option helpers:</strong> Methods like <code>.map(|n| n * 2)</code> and <code>.unwrap_or(0)</code> handle common transforms in one line.'
        ],
        code: 'let config_max = Some(10u8);\n\n// Only act on `Some`, ignore `None`:\nif let Some(max) = config_max {\n    println!("Max is {max}");\n}\n\n// Unwrap or return early:\nfn double_or_zero(val: Option<i32>) -> i32 {\n    let Some(n) = val else { return 0; };\n    n * 2\n}\n\n// Quick helper methods:\nlet fallback = None.unwrap_or(42); // 42',
        beginner: {
          title: 'When should I choose match vs. if let vs. let ... else?',
          body: '• Use <strong><code>match</code></strong> when you want the compiler to verify you handled <em>every</em> case.<br>• Use <strong><code>if let</code></strong> when you only want to run code for <em>one</em> case.<br>• Use <strong><code>let ... else</code></strong> at the top of a function to bail out early if a value is <code>None</code> or <code>Err</code>.'
        }
      }
    ],
    quiz: [
      {
        q: 'Why does Rust use Option<T> instead of null?',
        options: ['Option<T> is faster than integers', 'The compiler forces you to handle the absence case explicitly', 'null is reserved for macros', 'Enums cannot be stored on the stack'],
        answer: 1,
        explain: 'Option<T> encodes possible absence in the type system, preventing null dereference bugs.'
      },
      {
        q: 'When is `if let` a good choice over `match`?',
        options: ['When you need exhaustiveness checking on every variant', 'When you only care about matching one specific pattern', 'When returning from main()', 'When matching floats'],
        answer: 1,
        explain: 'if let is syntactic sugar for a match that handles one arm and ignores the rest.'
      },
      {
        q: 'Can different variants of the same enum hold completely different data types?',
        options: ['Yes, e.g. struct-like, tuple-like, and unit variants', 'No, all variants must have the same size and type', 'Only with generics', 'Only using unsafe'],
        answer: 0,
        explain: 'Each enum variant can independently define unit, tuple, or named struct fields.'
      },
      {
        q: 'In `let Some(n) = val else { ... };`, what is required of the `else` block?',
        options: ['It must return `Some(0)`', 'It must diverge (e.g., return, break, continue, or panic)', 'It must be empty', 'It must assign `n = 0`'],
        answer: 1,
        explain: 'Because `n` is bound in the surrounding scope after `let ... else`, the `else` block must exit that scope so `n` is always initialized.'
      }
    ],
    exercise: {
      id: 'ex06_enums',
      title: 'enums2: Match Coin Values & Option',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Implement `value_in_cents` and `double_if_present`.',
      instructions: 'Penny=1, Nickel=5, Dime=10, Quarter=25. `double_if_present` doubles `Some(n)` and keeps `None` as `None`.',
      starterCode: `enum Coin {
    Penny,
    Nickel,
    Dime,
    Quarter,
}

fn value_in_cents(coin: Coin) -> u8 {
    // TODO: Match each Coin variant
    match coin {
        Coin::Penny => 1,
        _ => 0,
    }
}

fn double_if_present(num: Option<i32>) -> Option<i32> {
    // TODO: Return Some(n * 2) or None
    num
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coins_and_option() {
        assert_eq!(value_in_cents(Coin::Penny), 1);
        assert_eq!(value_in_cents(Coin::Nickel), 5);
        assert_eq!(value_in_cents(Coin::Dime), 10);
        assert_eq!(value_in_cents(Coin::Quarter), 25);
        assert_eq!(double_if_present(Some(6)), Some(12));
        assert_eq!(double_if_present(None), None);
    }
}
`,
      hints: [
        'Match all four Coin variants explicitly.',
        'For double_if_present, use `match num { Some(n) => Some(n * 2), None => None }` or `num.map(|n| n * 2)`.'
      ],
      solution: `enum Coin {
    Penny,
    Nickel,
    Dime,
    Quarter,
}

fn value_in_cents(coin: Coin) -> u8 {
    match coin {
        Coin::Penny => 1,
        Coin::Nickel => 5,
        Coin::Dime => 10,
        Coin::Quarter => 25,
    }
}

fn double_if_present(num: Option<i32>) -> Option<i32> {
    match num {
        Some(n) => Some(n * 2),
        None => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coins_and_option() {
        assert_eq!(value_in_cents(Coin::Penny), 1);
        assert_eq!(value_in_cents(Coin::Nickel), 5);
        assert_eq!(value_in_cents(Coin::Dime), 10);
        assert_eq!(value_in_cents(Coin::Quarter), 25);
        assert_eq!(double_if_present(Some(6)), Some(12));
        assert_eq!(double_if_present(None), None);
    }
}
`,
      errorTips: {
        E0004: 'Non-exhaustive match! Handle every variant of `Coin` or `Option`.'
      }
    },
    extraExercises: [
      {
        id: 'ex06_let_else',
        title: 'enums3: Early Return with let ... else',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Use `let ... else` to unwrap `Option<i32>` and return `-1` when `None`.',
        instructions: 'Replace the placeholder inside `positive_or_default` using `let Some(n) = val else { return -1; };`.',
        starterCode: `fn positive_or_default(val: Option<i32>) -> i32 {
    // TODO: Use let Some(n) = val else { ... };
    let _ = val;
    0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_let_else() {
        assert_eq!(positive_or_default(Some(7)), 7);
        assert_eq!(positive_or_default(Some(-4)), 4);
        assert_eq!(positive_or_default(None), -1);
    }
}
`,
        hints: [
          'Start with `let Some(n) = val else { return -1; };`.',
          'Return `n.abs()` on the next line.'
        ],
        solution: `fn positive_or_default(val: Option<i32>) -> i32 {
    let Some(n) = val else {
        return -1;
    };
    n.abs()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_let_else() {
        assert_eq!(positive_or_default(Some(7)), 7);
        assert_eq!(positive_or_default(Some(-4)), 4);
        assert_eq!(positive_or_default(None), -1);
    }
}
`,
        errorTips: {}
      }
    ]
  },
  {
    id: 7,
    part: 2,
    partTitle: 'Structuring Programs',
    title: 'Managing Growing Projects',
    subtitle: 'Packages, crates, modules, paths, pub, and use',
    duration: '20 min',
    tags: ['mod', 'pub', 'use', 'super'],
    sections: [
      {
        heading: 'Packages, Crates, and Modules',
        body: 'Rust organizes growing codebases in three layers: <strong>packages</strong> contain <strong>crates</strong>, and crates are split into <strong>modules</strong>.',
        points: [
          '<strong>Package:</strong> Your whole Cargo project described by a <code>Cargo.toml</code>.',
          '<strong>Crate:</strong> One compiled unit — either a binary crate (<code>src/main.rs</code>) or a library crate (<code>src/lib.rs</code>).',
          '<strong>Module (<code>mod</code>):</strong> A namespace inside a crate that groups related code and controls what is private vs. public.'
        ],
        code: '// Typical Cargo project layout:\n// my_app/\n// ├── Cargo.toml      <- Package manifest\n// └── src/\n//     ├── main.rs     <- Binary crate root\n//     ├── lib.rs      <- Optional library crate root\n//     └── kitchen.rs  <- Loaded by `mod kitchen;`',
        beginner: {
          title: 'Just remember: Folder → Crate → Module',
          body: 'Don’t worry about memorizing terminology on day one. A <strong>package</strong> is your project folder, a <strong>crate</strong> is the compiled program or library, and a <strong>module</strong> is how you split your code into tidy sections (inside one file or across multiple <code>.rs</code> files).'
        }
      },
      {
        heading: 'Organizing Code with mod',
        body: 'Write <code>mod name { ... }</code> to define an inline module, or <code>mod name;</code> (with a semicolon) to load it from <code>src/name.rs</code>.',
        points: [
          '<strong>Inline modules:</strong> Great for small groupings and unit tests (<code>mod tests { ... }</code>).',
          '<strong>Multi-file modules:</strong> Writing <code>mod kitchen;</code> in <code>src/main.rs</code> tells Rust to look for <code>src/kitchen.rs</code>.',
          '<strong>Nested modules:</strong> Modules can live inside other modules to mirror your domain structure.'
        ],
        code: 'mod front_of_house {\n    pub mod hosting {\n        pub fn add_to_waitlist() {}\n    }\n}',
        beginner: {
          title: 'Why doesn’t Rust auto-load every .rs file in src/?',
          body: 'In Rust, you explicitly declare <code>mod foo;</code> in the crate root so the module tree is crystal clear — no mystery files silently running at startup.'
        }
      },
      {
        heading: 'Navigating Paths: crate::, relative, and super::',
        body: 'Call items inside modules using absolute paths from <code>crate::</code>, relative paths from the current module, or <code>super::</code> to step up one parent level.',
        points: [
          '<strong><code>crate::...</code>:</strong> Starts from the root of your crate (like <code>/</code> in a filesystem).',
          '<strong>Relative path:</strong> Starts from the current module (e.g. <code>hosting::seat()</code>).',
          '<strong><code>super::</code>:</strong> Steps up to the parent module (like <code>..</code> in a filesystem).'
        ],
        code: 'mod kitchen {\n    pub fn cook() -> &\'static str { "Pasta" }\n}\n\nmod dining {\n    pub fn serve() -> &\'static str {\n        super::kitchen::cook() // step up to parent, then into kitchen\n    }\n}',
        beginner: {
          title: 'Why do unit tests always start with `use super::*;`?',
          body: 'Because <code>mod tests { ... }</code> is a child module nested inside your file! Writing <code>use super::*;</code> steps up one level to the parent module and brings all your functions under test into scope.'
        }
      },
      {
        heading: 'Privacy Rules: Private by Default, Structs vs. Enums',
        body: 'Everything inside a Rust module is <strong>private by default</strong> — add <code>pub</code> to expose items, remembering that struct fields stay private individually while enum variants become public automatically.',
        points: [
          '<strong>Private by default:</strong> Parent modules cannot peek inside child modules unless items are marked <code>pub</code> (children <em>can</em> see parents).',
          '<strong><code>pub struct</code>:</strong> Each field is still private unless marked <code>pub field: Type</code>.',
          '<strong><code>pub enum</code>:</strong> All variants are automatically public once the enum is <code>pub</code>.'
        ],
        code: 'mod bakery {\n    pub struct Toast {\n        pub bread: String, // public field\n        secret_jam: String, // private field!\n    }\n\n    impl Toast {\n        pub fn rye() -> Self {\n            Self { bread: "Rye".into(), secret_jam: "Peach".into() }\n        }\n    }\n}',
        beginner: {
          title: 'Why are struct fields private even when the struct is pub?',
          body: 'Keeping internal fields private lets a library guarantee invariants (for example, ensuring a password is always hashed or a rectangle’s state stays valid) by requiring callers to construct values through a <code>pub fn new(...)</code> constructor.'
        },
        callout: { type: 'important', text: 'If a module has a <code>pub fn</code> inside a private <code>mod</code>, callers still cannot reach it — every link along the path must be <code>pub</code>.' }
      },
      {
        heading: 'Importing Cleanly with use, as & Nested Paths',
        body: 'Use <code>use</code> to create shorter local names, <code>as</code> to resolve naming collisions, nested braces to group imports, and <code>pub use</code> to re-export items.',
        points: [
          '<strong>Idiomatic <code>use</code>:</strong> Bring functions in via their parent module (<code>hosting::seat()</code>) and structs/enums directly (<code>use std::collections::HashMap;</code>).',
          '<strong>Aliases:</strong> Rename conflicting types with <code>use std::io::Result as IoResult;</code>.',
          '<strong>Nested paths:</strong> Combine imports from one crate with <code>use std::{cmp::Ordering, io};</code>.'
        ],
        code: 'use std::{cmp::Ordering, io::Result as IoResult};\nuse crate::front_of_house::hosting;\n\n// Re-export so external callers can use `my_crate::hosting` directly:\npub use crate::front_of_house::hosting as public_hosting;',
        beginner: {
          title: 'Does `use` copy code or make my binary bigger?',
          body: 'Not at all! <code>use</code> simply creates a local shortcut name inside the current scope — just like a bookmark.'
        }
      }
    ],
    quiz: [
      {
        q: 'By default, items inside a Rust module are:',
        options: ['Public to the whole crate', 'Private to the module (and its descendants)', 'Public to external crates', 'Read-only constants'],
        answer: 1,
        explain: 'Privacy is default in Rust; you opt into visibility using the `pub` keyword.'
      },
      {
        q: 'Which keyword refers to the parent module in a relative path?',
        options: ['parent', 'up', 'super', 'outer'],
        answer: 2,
        explain: 'super:: resolves to the parent module, similar to .. in filesystem paths.'
      },
      {
        q: 'If a struct is marked `pub struct Order { item: String }`, is `order.item` accessible from outside the module?',
        options: ['Yes, making the struct pub makes all fields pub', 'No, struct fields remain private unless marked pub individually', 'Only if Order derives Debug', 'Only in tests'],
        answer: 1,
        explain: 'Unlike enum variants, struct fields are private by default even when the struct itself is pub.'
      },
      {
        q: 'What does `use std::io::Result as IoResult;` do?',
        options: ['Creates a new enum', 'Imports `std::io::Result` under the local alias `IoResult`', 'Makes `std::io::Result` private', 'Converts errors into strings'],
        answer: 1,
        explain: '`as` lets you rename an imported item locally to avoid name collisions with other `Result` types.'
      }
    ],
    exercise: {
      id: 'ex07_modules',
      title: 'modules1: Fix Visibility Errors',
      difficulty: 'Easy',
      mode: 'test',
      prompt: 'Fix the module visibility so the test can call `front_of_house::hosting::seat_guest()`.',
      instructions: 'Add `pub` to the right module and function without renaming them.',
      starterCode: `mod front_of_house {
    mod hosting {
        fn seat_guest() -> &'static str {
            "Welcome!"
        }
    }
}

#[cfg(test)]
mod tests {
    use super::front_of_house;

    #[test]
    fn test_visibility() {
        assert_eq!(front_of_house::hosting::seat_guest(), "Welcome!");
    }
}
`,
      hints: [
        'Both `mod hosting` and `fn seat_guest` are private right now.',
        'Add `pub` before `mod hosting` and before `fn seat_guest`.'
      ],
      solution: `mod front_of_house {
    pub mod hosting {
        pub fn seat_guest() -> &'static str {
            "Welcome!"
        }
    }
}

#[cfg(test)]
mod tests {
    use super::front_of_house;

    #[test]
    fn test_visibility() {
        assert_eq!(front_of_house::hosting::seat_guest(), "Welcome!");
    }
}
`,
      errorTips: {
        E0603: 'Module or function is private! Add `pub` to make it visible outside its module.'
      }
    },
    extraExercises: [
      {
        id: 'ex07_pub_struct',
        title: 'modules2: Public Struct Fields & super::',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Expose `Ticket.seat` publicly and make `box_office::issue` call `super::pricing::base_price()`.',
        instructions: '1. Mark `seat` as `pub`. 2. Implement `box_office::issue` using `super::pricing::base_price()`.',
        starterCode: `mod pricing {
    pub fn base_price() -> u32 {
        25
    }
}

mod box_office {
    pub struct Ticket {
        seat: &'static str,
        pub price: u32,
    }

    pub fn issue(seat: &'static str) -> Ticket {
        // TODO: Use super::pricing::base_price() for price
        Ticket { seat, price: 0 }
    }
}

#[cfg(test)]
mod tests {
    use super::box_office;

    #[test]
    fn test_ticket() {
        let t = box_office::issue("A12");
        assert_eq!(t.seat, "A12");
        assert_eq!(t.price, 25);
    }
}
`,
        hints: [
          'Change `seat: &\'static str` to `pub seat: &\'static str`.',
          'Replace `price: 0` with `price: super::pricing::base_price()`.'
        ],
        solution: `mod pricing {
    pub fn base_price() -> u32 {
        25
    }
}

mod box_office {
    pub struct Ticket {
        pub seat: &'static str,
        pub price: u32,
    }

    pub fn issue(seat: &'static str) -> Ticket {
        Ticket { seat, price: super::pricing::base_price() }
    }
}

#[cfg(test)]
mod tests {
    use super::box_office;

    #[test]
    fn test_ticket() {
        let t = box_office::issue("A12");
        assert_eq!(t.seat, "A12");
        assert_eq!(t.price, 25);
    }
}
`,
        errorTips: {
          E0616: 'Field is private! Mark `seat` with `pub` inside `struct Ticket`.'
        }
      }
    ]
  },
  {
    id: 8,
    part: 2,
    partTitle: 'Structuring Programs',
    title: 'Common Collections',
    subtitle: 'Vectors (Vec<T>), UTF-8 Strings, and HashMaps',
    duration: '25 min',
    tags: ['Vec', 'String', 'HashMap', 'entry'],
    sections: [
      {
        heading: 'Vectors (Vec<T>): Growable Lists',
        body: '<code>Vec&lt;T&gt;</code> stores a variable-length list of values of the same type on the heap, growing automatically as you push items.',
        points: [
          '<strong>Creation:</strong> Use the <code>vec![1, 2, 3]</code> macro or <code>Vec::new()</code>.',
          '<strong>Updating:</strong> Call <code>.push(val)</code> to add to the end and <code>.pop()</code> to remove and return <code>Option&lt;T&gt;</code>.',
          '<strong>Iterating:</strong> Loop read-only with <code>for x in &amp;v</code> or mutably with <code>for x in &amp;mut v { *x += 1; }</code>.'
        ],
        code: 'let mut nums = vec![10, 20, 30];\nnums.push(40);\n\nfor n in &mut nums {\n    *n += 1; // dereference `&mut i32` to edit in place\n}\nprintln!("{nums:?}"); // [11, 21, 31, 41]',
        beginner: {
          title: 'Array `[i32; 3]` vs. Vector `Vec<i32>`',
          body: 'An array’s length is locked forever at compile time. A <code>Vec</code> lives on the heap and can grow or shrink as your program runs — making it the go-to list type in Rust.'
        }
      },
      {
        heading: 'Safe Vector Indexing (v[i] vs. v.get(i))',
        body: 'Indexing with <code>v[i]</code> panics if the index is out of bounds, while <code>v.get(i)</code> safely returns <code>Option&lt;&amp;T&gt;</code>.',
        points: [
          '<strong><code>v[1]</code>:</strong> Convenient when you know the index is valid; crashes immediately if out of bounds.',
          '<strong><code>v.get(99)</code>:</strong> Returns <code>Some(&amp;val)</code> or <code>None</code> — never panics.',
          '<strong>Borrow safety:</strong> You cannot hold a reference like <code>let first = &amp;v[0];</code> and call <code>v.push(4)</code> at the same time (pushing might reallocate the vector in memory!).'
        ],
        code: 'let v = vec![10, 20, 30];\nassert_eq!(v.get(1), Some(&20));\nassert_eq!(v.get(99), None); // safe — no panic!\n\n// Combine with .copied().unwrap_or(default):\nlet safe_val = v.get(99).copied().unwrap_or(0); // 0',
        beginner: {
          title: 'Why does `.copied()` appear in `v.get(1).copied().unwrap_or(0)`?',
          body: '<code>v.get(1)</code> returns <code>Option&lt;&amp;i32&gt;</code> (a borrow pointing inside the vector). Calling <code>.copied()</code> turns <code>Option&lt;&amp;i32&gt;</code> into an owned <code>Option&lt;i32&gt;</code> so <code>.unwrap_or(0)</code> can return a plain <code>i32</code>.'
        }
      },
      {
        heading: 'UTF-8 Strings: String vs. &str & Building Text',
        body: '<code>String</code> is an owned, growable UTF-8 text buffer on the heap, whereas <code>&amp;str</code> is a borrowed view into UTF-8 text.',
        points: [
          '<strong>Creating Strings:</strong> <code>String::from("hi")</code> or <code>"hi".to_string()</code>.',
          '<strong>Appending:</strong> <code>s.push_str(" world")</code> appends a slice; <code>s.push(\'!\')</code> appends one <code>char</code>.',
          '<strong>Combining cleanly:</strong> Prefer <code>format!("{a}-{b}")</code> — unlike <code>+</code>, it never moves ownership of your variables.'
        ],
        code: 'let mut greeting = String::from("Hello");\ngreeting.push_str(", Rust");\ngreeting.push(\'!\');\n\nlet a = String::from("tic");\nlet b = String::from("tac");\nlet combined = format!("{a}-{b}"); // `a` and `b` are still valid!',
        beginner: {
          title: 'When should I use `format!` instead of `+`?',
          body: 'Almost always! Writing <code>a + &amp;b</code> consumes (moves) <code>a</code>, which surprises beginners. <code>format!("{a}-{b}")</code> borrows every input and reads just like <code>println!</code>.'
        }
      },
      {
        heading: 'Why s[0] Doesn’t Compile (.chars() vs. .bytes())',
        body: 'Because UTF-8 characters vary from <strong>1 to 4 bytes</strong>, Rust forbids direct indexing like <code>s[0]</code> and asks you to iterate explicitly with <code>.chars()</code> or <code>.bytes()</code>.',
        points: [
          '<strong><code>s.len()</code>:</strong> Counts <em>bytes</em>, NOT human characters (e.g. <code>"🦀".len()</code> is <code>4</code>!).',
          '<strong><code>s.chars()</code>:</strong> Iterates over Unicode scalar values (<code>"🦀".chars().count()</code> is <code>1</code>).',
          '<strong><code>s.bytes()</code>:</strong> Iterates over raw <code>u8</code> bytes when working with binary protocols.'
        ],
        code: 'let word = "café 🦀";\nprintln!("bytes: {}", word.len());          // 10 bytes\nprintln!("chars: {}", word.chars().count()); // 6 characters\n\nfor ch in word.chars() {\n    print!("[{ch}]");\n}',
        beginner: {
          title: 'Why not just let s[0] return the first letter?',
          body: 'With variable-width UTF-8, finding the 100th character requires scanning from the start (not instant O(1) lookup), and grabbing byte 0 of an emoji would slice it in half into invalid text. Making you pick <code>.chars()</code> or <code>.bytes()</code> prevents subtle international-text bugs.'
        }
      },
      {
        heading: 'Hash Maps (HashMap<K, V>): Key-Value Storage',
        body: '<code>HashMap&lt;K, V&gt;</code> stores key-value pairs for fast lookup and lives in <code>std::collections::HashMap</code>.',
        points: [
          '<strong>Import required:</strong> Not in the prelude — start with <code>use std::collections::HashMap;</code>.',
          '<strong>Inserting &amp; reading:</strong> <code>map.insert(k, v)</code> stores a pair (overwriting existing keys); <code>map.get(&amp;k)</code> returns <code>Option&lt;&amp;V&gt;</code>.',
          '<strong>Ownership:</strong> Inserting an owned <code>String</code> moves it into the map; <code>Copy</code> values like <code>i32</code> are copied.'
        ],
        code: 'use std::collections::HashMap;\n\nlet mut scores = HashMap::new();\nscores.insert(String::from("Blue"), 10);\nscores.insert(String::from("Yellow"), 50);\n\nlet blue = scores.get("Blue").copied().unwrap_or(0); // 10',
        beginner: {
          title: 'Note: HashMap iteration order is randomized',
          body: 'If you loop over a <code>HashMap</code>, keys appear in an unpredictable order (for security against hash-flooding attacks). If you need sorted keys, Rust also provides <code>BTreeMap</code> in <code>std::collections</code>.'
        }
      },
      {
        heading: 'Updating Maps with the Entry API',
        body: 'Use <code>map.entry(key).or_insert(default)</code> to insert a value only if the key is missing and immediately get a <code>&amp;mut V</code> to update it in one lookup.',
        points: [
          '<strong>Single lookup:</strong> Faster and cleaner than checking <code>contains_key</code> and then calling <code>insert</code>.',
          '<strong>Returns <code>&amp;mut V</code>:</strong> Dereference with <code>*</code> to modify the stored value in place.',
          '<strong>Classic pattern:</strong> <code>*counts.entry(word).or_insert(0) += 1;</code> counts frequencies in one line.'
        ],
        code: 'use std::collections::HashMap;\n\nlet text = "rust is fast and rust is safe";\nlet mut counts = HashMap::new();\nfor word in text.split_whitespace() {\n    let count: &mut usize = counts.entry(word.to_string()).or_insert(0);\n    *count += 1; // dereference &mut usize to increment\n}',
        beginner: {
          title: 'What is the asterisk `*` in `*count += 1`?',
          body: '<code>count</code> is a mutable <em>reference</em> (<code>&amp;mut usize</code>) pointing to the number inside the map. The <code>*</code> (dereference operator) follows that pointer to the actual number so <code>+= 1</code> can add 1 to it.'
        },
        callout: { type: 'tip', text: 'You can shorten those two lines into one idiomatic line: <code>*counts.entry(word.to_string()).or_insert(0) += 1;</code>.' }
      }
    ],
    quiz: [
      {
        q: 'Why does Rust reject indexing a String with s[0]?',
        options: ['Strings are immutable', 'UTF-8 characters have variable byte lengths, so O(1) char indexing is impossible', 'Strings are stored in HashMaps', 'Only &str can be indexed'],
        answer: 1,
        explain: 'A single Unicode scalar value may occupy 1 to 4 UTF-8 bytes.'
      },
      {
        q: 'What does vec.get(99) return if vec only has 3 elements?',
        options: ['Panics immediately', 'None', '0', 'Err("out of bounds")'],
        answer: 1,
        explain: 'get() safely returns Option<&T>, yielding None when out of bounds.'
      },
      {
        q: 'What does map.entry(key).or_insert(0) return?',
        options: ['A copy of the value', 'A mutable reference (&mut V) to the value in the map', 'Option<V>', 'bool'],
        answer: 1,
        explain: 'or_insert returns &mut V so you can modify it directly with *count += 1.'
      },
      {
        q: 'What does `"🦀".len()` return compared to `"🦀".chars().count()`?',
        options: ['Both return 1', 'len() returns 4 (bytes) while chars().count() returns 1', 'len() returns 1 while chars().count() returns 4', 'It fails to compile'],
        answer: 1,
        explain: 'String::len() counts UTF-8 bytes (4 for the crab emoji), whereas .chars().count() counts Unicode scalar values (1).'
      }
    ],
    exercise: {
      id: 'ex08_collections',
      title: 'hashmap1: Word Frequency Counter',
      difficulty: 'Medium',
      mode: 'test',
      prompt: 'Complete `count_words` using `HashMap::entry` and `or_insert`.',
      instructions: 'Split `text` by whitespace and increment each word’s count in the returned HashMap.',
      starterCode: `use std::collections::HashMap;

fn count_words(text: &str) -> HashMap<String, usize> {
    let mut map = HashMap::new();
    for word in text.split_whitespace() {
        // TODO: Use map.entry(...).or_insert(0) and increment it
        let _ = word;
    }
    map
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_word_count() {
        let counts = count_words("rust is fast and rust is safe");
        assert_eq!(counts.get("rust"), Some(&2));
        assert_eq!(counts.get("is"), Some(&2));
        assert_eq!(counts.get("safe"), Some(&1));
        assert_eq!(counts.get("missing"), None);
    }
}
`,
      hints: [
        'Use `let entry = map.entry(word.to_string()).or_insert(0);`.',
        'Dereference and increment with `*entry += 1;`.'
      ],
      solution: `use std::collections::HashMap;

fn count_words(text: &str) -> HashMap<String, usize> {
    let mut map = HashMap::new();
    for word in text.split_whitespace() {
        *map.entry(word.to_string()).or_insert(0) += 1;
    }
    map
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_word_count() {
        let counts = count_words("rust is fast and rust is safe");
        assert_eq!(counts.get("rust"), Some(&2));
        assert_eq!(counts.get("is"), Some(&2));
        assert_eq!(counts.get("safe"), Some(&1));
        assert_eq!(counts.get("missing"), None);
    }
}
`,
      errorTips: {
        E0308: 'Remember the map keys are `String`, so convert `&str` with `word.to_string()`.'
      }
    },
    extraExercises: [
      {
        id: 'ex08_vec_stats',
        title: 'vecs1: Safe Lookup & Sum with Vec',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `safe_get_or_zero` and `sum_vec` without panicking on empty or short vectors.',
        instructions: 'Use `.get(idx)` with `.copied().unwrap_or(0)` and `.iter().sum()`.',
        starterCode: `fn safe_get_or_zero(nums: &[i32], idx: usize) -> i32 {
    // TODO: Safely index nums without panicking
    let _ = (nums, idx);
    0
}

fn sum_vec(nums: &[i32]) -> i32 {
    // TODO: Sum all elements
    let _ = nums;
    0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_vec_helpers() {
        let v = vec![10, 20, 30];
        assert_eq!(safe_get_or_zero(&v, 1), 20);
        assert_eq!(safe_get_or_zero(&v, 99), 0);
        assert_eq!(sum_vec(&v), 60);
        assert_eq!(sum_vec(&[]), 0);
    }
}
`,
        hints: [
          '`nums.get(idx).copied().unwrap_or(0)` safely handles out-of-bounds indices.',
          '`nums.iter().sum()` returns 0 for an empty slice.'
        ],
        solution: `fn safe_get_or_zero(nums: &[i32], idx: usize) -> i32 {
    nums.get(idx).copied().unwrap_or(0)
}

fn sum_vec(nums: &[i32]) -> i32 {
    nums.iter().sum()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_vec_helpers() {
        let v = vec![10, 20, 30];
        assert_eq!(safe_get_or_zero(&v, 1), 20);
        assert_eq!(safe_get_or_zero(&v, 99), 0);
        assert_eq!(sum_vec(&v), 60);
        assert_eq!(sum_vec(&[]), 0);
    }
}
`,
        errorTips: {}
      },
      {
        id: 'ex08_utf8_chars',
        title: 'strings1: UTF-8 Character Count & format!',
        difficulty: 'Easy',
        mode: 'test',
        prompt: 'Implement `format_tag(label: &str)` returning `"{label} ({char_count} chars)"` using Unicode character count, not byte length.',
        instructions: 'Count characters with `label.chars().count()` and format the result with `format!`.',
        starterCode: `fn format_tag(label: &str) -> String {
    // TODO: Count UTF-8 characters (not bytes!) and format "{label} ({count} chars)"
    let _ = label;
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_format_tag() {
        assert_eq!(format_tag("rust"), "rust (4 chars)");
        assert_eq!(format_tag("café"), "café (4 chars)");
        assert_eq!(format_tag("🦀"), "🦀 (1 chars)");
    }
}
`,
        hints: [
          'Use `let count = label.chars().count();` rather than `label.len()`.',
          'Return `format!("{label} ({count} chars)")`.'
        ],
        solution: `fn format_tag(label: &str) -> String {
    let count = label.chars().count();
    format!("{label} ({count} chars)")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_format_tag() {
        assert_eq!(format_tag("rust"), "rust (4 chars)");
        assert_eq!(format_tag("café"), "café (4 chars)");
        assert_eq!(format_tag("🦀"), "🦀 (1 chars)");
    }
}
`,
        errorTips: {}
      }
    ]
  }
];
