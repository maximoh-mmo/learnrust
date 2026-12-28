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
        heading: 'Defining and Instantiating Structs',
        body: 'Structs let you group related values under meaningful named fields, creating custom data types. You can access fields with dot notation (<code>rect.width</code>). If the whole struct binding is marked <code>mut</code>, you can mutate any field (Rust does not allow marking individual fields mutable). Two ergonomic shortcuts reduce boilerplate: <strong>field init shorthand</strong> (write <code>width</code> instead of <code>width: width</code> when names match) and <strong>struct update syntax</strong> (<code>..other</code> copies remaining fields from another instance).',
        code: 'struct Rectangle {\n    width: u32,\n    height: u32,\n}\n\nlet r1 = Rectangle { width: 30, height: 50 };\nlet r2 = Rectangle { width: 10, ..r1 }; // copies height: 50'
      },
      {
        heading: 'Tuple Structs & Unit-Like Structs',
        body: 'When naming every field would be noisy, <strong>tuple structs</strong> give a tuple a distinct type name (e.g. <code>struct Color(i32, i32, i32);</code> and <code>struct Point(i32, i32, i32);</code> — different types even though both hold three <code>i32</code>s). <strong>Unit-like structs</strong> have no fields at all (<code>struct AlwaysEqual;</code>) and are useful when you want to implement behavior/traits on a type without storing data.'
      },
      {
        heading: 'Adding Traits Automatically with #[derive(...)]',
        body: 'By default, custom structs do not know how to print themselves with <code>println!</code> because there are many ways to format a struct. The <code>#[derive(...)]</code> attribute asks the compiler to auto-generate standard trait implementations for you. In particular, <strong><code>#[derive(Debug)]</code></strong> implements the <code>Debug</code> trait, enabling developer-facing output via <strong><code>{:?}</code></strong> (single-line) and <strong><code>{:#?}</code></strong> (pretty multi-line), as well as the <code>dbg!</code> macro. You can derive multiple traits at once, such as <code>#[derive(Debug, Clone, PartialEq)]</code>.',
        code: '#[derive(Debug, Clone)]\nstruct Rectangle {\n    width: u32,\n    height: u32,\n}\n\nlet rect = Rectangle { width: 30, height: 50 };\nprintln!("rect = {rect:?}");   // Rectangle { width: 30, height: 50 }\nprintln!("pretty = {rect:#?}"); // indented multi-line output',
        callout: { type: 'tip', text: 'Unlike <code>{}</code> (which requires the user-facing <code>Display</code> trait you implement manually), <code>{:?}</code> works immediately on any type annotated with <code>#[derive(Debug)]</code>.' }
      },
      {
        heading: 'Methods and Associated Functions (impl)',
        body: 'You attach functions to a struct inside an <code>impl</code> block. <strong>Methods</strong> take a receiver as their first parameter:<br>• <code>&amp;self</code> — borrows immutably (best default when only reading fields).<br>• <code>&amp;mut self</code> — borrows mutably (when modifying fields).<br>• <code>self</code> — takes ownership and consumes the struct (rare; used for builders/conversions).<br><strong>Associated functions</strong> (like constructors) omit <code>self</code> and are called via the type namespace with <code>::</code>, such as <code>Rectangle::square(10)</code> or <code>String::new()</code>.',
        code: 'impl Rectangle {\n    fn square(size: u32) -> Self {     // associated function (no self)\n        Self { width: size, height: size }\n    }\n    fn area(&self) -> u32 {            // method (immutable borrow)\n        self.width * self.height\n    }\n}\nlet sq = Rectangle::square(10);        // called with ::\nlet a = sq.area();                     // called with .'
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
    }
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
        heading: 'Enums Carrying Data (Algebraic Data Types)',
        body: 'Whereas a struct says "a value has field A <em>and</em> field B," an <strong>enum</strong> says "a value is <em>one of</em> these variants." Each variant in a Rust enum can independently hold no data (unit), tuple data, or named struct fields — letting you model rich domain states tightly without sprawling class hierarchies.',
        code: 'enum Message {\n    Quit,                       // unit variant\n    Move { x: i32, y: i32 },    // named struct-like variant\n    Write(String),              // tuple-like variant\n}'
      },
      {
        heading: 'No null — Only Option<T>',
        body: 'Rust intentionally has no <code>null</code> value. Whenever a value might be absent, the standard library uses <code>Option&lt;T&gt;</code>, defined as <code>enum Option&lt;T&gt; { Some(T), None }</code>. Because <code>Option&lt;i32&gt;</code> and <code>i32</code> are different types, the compiler forces you to explicitly handle the <code>None</code> case before using the inner value — eliminating null-pointer crashes.'
      },
      {
        heading: 'Exhaustive match & the _ Catch-All Pattern',
        body: 'A <code>match</code> expression inspects a value against arms from top to bottom and binds any inner data carried by variants. Rust requires matches to be <strong>exhaustive</strong> (every variant covered). When you want a default branch for remaining cases without naming them, use the wildcard pattern <code>_</code>.',
        code: 'match msg {\n    Message::Move { x, y } => println!("Move to ({x}, {y})"),\n    Message::Write(text) => println!("Text: {text}"),\n    _ => println!("Other message"), // catch-all for Quit\n}'
      },
      {
        heading: 'Concise Control with if let, let else & Combinators',
        body: 'When you only care about matching <strong>one specific pattern</strong> and want to ignore everything else, <code>if let</code> removes the boilerplate of a single-arm <code>match</code> plus <code>_ =&gt; ()</code>. Stabilized in Rust 1.65, <strong><code>let ... else</code></strong> goes even further for early returns: bind the happy path in the outer scope or diverge (<code>return</code>/<code>continue</code>/<code>break</code>) in the <code>else</code> block. For simple transformations on <code>Option&lt;T&gt;</code>, helper methods like <code>.map(|n| n * 2)</code> and <code>.unwrap_or(0)</code> keep code concise.',
        code: 'if let Some(max) = config_max {\n    println!("Max is {max}");\n}\n\nlet Some(num) = input.parse::<i32>().ok() else {\n    return; // else block must diverge!\n};\nlet doubled = Some(num).map(|n| n * 2);'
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
        body: 'As projects grow, Rust structures code in three layers:<br>• <strong>Packages</strong> — one or more crates described by a <code>Cargo.toml</code>.<br>• <strong>Crates</strong> — the compilation unit (a binary crate with <code>src/main.rs</code> or a library crate with <code>src/lib.rs</code>).<br>• <strong>Modules</strong> (<code>mod</code>) — namespaces inside a crate that group related items and control privacy. Declaring <code>mod foo;</code> tells Rust to load that module from <code>src/foo.rs</code> (or <code>src/foo/mod.rs</code>).'
      },
      {
        heading: 'Paths: crate::, super::, and use',
        body: 'You refer to items using either an <strong>absolute path</strong> starting from the crate root (<code>crate::kitchen::cook</code>) or a <strong>relative path</strong> from the current module. Use <strong><code>super::</code></strong> to step up one level to the parent module (like <code>..</code> in a filesystem). To avoid repeating long paths, bring items into scope with <code>use</code> — supporting nested paths (<code>use std::{cmp::Ordering, io};</code>), renaming with <code>as</code> (<code>use std::io::Result as IoResult;</code>), and globs (<code>use std::collections::*;</code>, mainly for tests).',
        code: 'mod kitchen {\n    pub fn cook() -> &\'static str { "Pasta" }\n}\n\nmod dining {\n    pub fn serve() -> &\'static str {\n        super::kitchen::cook() // step up to parent module\n    }\n}\n\nuse kitchen::cook;'
      },
      {
        heading: 'Privacy Rules: Structs vs. Enums',
        body: '<strong>Everything inside a module is private by default</strong> — parent modules cannot see inside child modules unless you mark items <code>pub</code>. Watch the subtle rule for types:<br>• On a <strong><code>pub struct</code></strong>, every field stays <strong>private by default</strong> and must be marked <code>pub</code> individually if callers should read/write it directly.<br>• On a <strong><code>pub enum</code></strong>, all of its variants are automatically <strong>public</strong> (since an enum is useless if callers cannot match its variants).',
        callout: { type: 'important', text: 'Marking a struct <code>pub struct Order { item: String }</code> lets outsiders hold an <code>Order</code>, but <code>order.item</code> remains private unless declared <code>pub item: String</code>.' }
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
    }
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
        body: '<code>Vec&lt;T&gt;</code> stores a homogeneous, growable list on the heap. Create one with <code>vec![1, 2, 3]</code> or <code>Vec::new()</code> and append with <code>.push(val)</code>. Indexing with <code>v[99]</code> panics if out of bounds, whereas <strong><code>v.get(99)</code></strong> returns <code>Option&lt;&amp;T&gt;</code> — yielding <code>Some(&amp;val)</code> when valid or <code>None</code> when out of bounds.',
        code: 'let mut v = vec![10, 20, 30];\nv.push(40);\nassert_eq!(v.get(1), Some(&20));\nassert_eq!(v.get(99), None); // safe — no panic!'
      },
      {
        heading: 'UTF-8 Strings (String vs. &str)',
        body: '<code>String</code> is a heap-allocated wrapper around <code>Vec&lt;u8&gt;</code> guaranteed to hold valid UTF-8. Because Unicode characters can occupy anywhere from <strong>1 to 4 bytes</strong>, constant-time character indexing (<code>s[0]</code>) is impossible and forbidden by the compiler. Use <code>.chars()</code> to iterate over Unicode scalar values, <code>.bytes()</code> for raw bytes, and <code>format!("{a}-{b}")</code> to combine strings without moving ownership.'
      },
      {
        heading: 'Hash Maps & the Entry API',
        body: '<code>HashMap&lt;K, V&gt;</code> lives in <code>std::collections::HashMap</code>. Inserting owned values like <code>String</code> moves them into the map. To insert a default value <em>only if a key is missing</em> and then update it in a single lookup, use <strong><code>map.entry(key).or_insert(default)</code></strong>. Crucially, <code>or_insert</code> returns a <strong>mutable reference (<code>&amp;mut V</code>)</strong> to the value stored inside the map — so you dereference it with <code>*</code> to mutate it in place.',
        code: 'use std::collections::HashMap;\nlet mut counts = HashMap::new();\nfor word in text.split_whitespace() {\n    let count: &mut usize = counts.entry(word.to_string()).or_insert(0);\n    *count += 1; // dereference &mut usize to increment\n}',
        callout: { type: 'tip', text: 'If you write <code>*counts.entry(k).or_insert(0) += 1;</code>, Rust looks up the key once instead of calling <code>contains_key</code> followed by <code>insert</code>.' }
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
      }
    ]
  }
];
