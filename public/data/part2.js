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
        body: 'Structs group related values under named fields. You can use <strong>field init shorthand</strong> when variable names match field names, and <strong>struct update syntax</strong> (<code>..other</code>) to copy remaining fields.',
        code: '#[derive(Debug, Clone)]\nstruct Rectangle {\n    width: u32,\n    height: u32,\n}'
      },
      {
        heading: 'Methods and Associated Functions',
        body: 'Attach behavior with an <code>impl</code> block. Methods take <code>&amp;self</code>, <code>&amp;mut self</code>, or <code>self</code>. Associated functions (like constructors) omit <code>self</code> and are called with <code>::</code>.',
        code: 'impl Rectangle {\n    fn square(size: u32) -> Self {\n        Self { width: size, height: size }\n    }\n    fn area(&self) -> u32 {\n        self.width * self.height\n    }\n}'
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
        assert_eq!(r1.area(), 1500);
        assert!(r1.can_hold(&r2));
        assert!(!r2.can_hold(&r1));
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
        assert_eq!(r1.area(), 1500);
        assert!(r1.can_hold(&r2));
        assert!(!r2.can_hold(&r1));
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
        heading: 'Enums Carrying Data',
        body: 'Rust enums are true algebraic data types: each variant can carry different types and amounts of data. This replaces sprawling class hierarchies with tight, exhaustive models.',
        code: 'enum Message {\n    Quit,\n    Move { x: i32, y: i32 },\n    Write(String),\n}'
      },
      {
        heading: 'No null — Only Option<T>',
        body: 'Rust eliminates the billion-dollar mistake (<code>null</code>). A value that might be absent has type <code>Option&lt;T&gt;</code>, with variants <code>Some(T)</code> and <code>None</code>. You must unwrap or match it before using <code>T</code>.'
      },
      {
        heading: 'Concise Control with if let',
        body: 'When you only care about a single pattern and want to ignore the rest, <code>if let</code> removes boilerplate compared to a full <code>match</code>.',
        code: 'if let Some(max) = config_max {\n    println!("Max is {max}");\n}'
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
    }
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
        heading: 'The Module System',
        body: 'Rust organizes code with <strong>packages</strong> (Cargo.toml), <strong>crates</strong> (binary or library compilation units), and <strong>modules</strong> (<code>mod</code>) for grouping and privacy. Everything inside a module is <strong>private by default</strong>.'
      },
      {
        heading: 'Paths and Privacy Rules',
        body: 'Use <code>pub</code> to expose items to parent or external modules. Navigate relative to the current module, up one level with <code>super::</code>, or from the crate root with <code>crate::</code>. Bring paths into scope cleanly with <code>use</code>.',
        code: 'mod kitchen {\n    pub fn cook() -> &\'static str { "Pasta" }\n}\n\nuse kitchen::cook;'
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
        heading: 'Vectors: Growable Lists',
        body: '<code>Vec&lt;T&gt;</code> stores a homogeneous, heap-allocated sequence. Access safely with <code>.get(idx)</code> which returns <code>Option&lt;&amp;T&gt;</code> instead of panicking on out-of-bounds indices.'
      },
      {
        heading: 'UTF-8 Strings',
        body: '<code>String</code> is a wrapper over <code>Vec&lt;u8&gt;</code> containing valid UTF-8. Because characters can span multiple bytes, Rust forbids direct integer indexing (<code>s[0]</code>). Iterate with <code>.chars()</code> or <code>.bytes()</code> instead.'
      },
      {
        heading: 'Hash Maps and the Entry API',
        body: '<code>HashMap&lt;K, V&gt;</code> maps keys to values. The <code>entry().or_insert()</code> pattern is the idiomatic way to insert or update a count in one lookup.',
        code: 'use std::collections::HashMap;\nlet mut counts = HashMap::new();\nfor word in text.split_whitespace() {\n    *counts.entry(word).or_insert(0) += 1;\n}'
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
    }
  }
];
