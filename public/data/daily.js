window.LEARN_RUST_DAILY = [
  {
    id: 'daily-fizzbuzz',
    title: 'FizzBuzz Label',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Return "FizzBuzz" for multiples of 15, "Fizz" for 3, "Buzz" for 5, or the number as a String.',
    instructions: 'Implement `fizzbuzz(n: u32) -> String` using `match` on `(n % 3, n % 5)`.',
    starterCode: `fn fizzbuzz(n: u32) -> String {
    // TODO: Match (n % 3, n % 5)
    let _ = n;
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fizzbuzz() {
        assert_eq!(fizzbuzz(1), "1");
        assert_eq!(fizzbuzz(3), "Fizz");
        assert_eq!(fizzbuzz(5), "Buzz");
        assert_eq!(fizzbuzz(15), "FizzBuzz");
        assert_eq!(fizzbuzz(22), "22");
    }
}
`,
    hints: [
      'Match `(n % 3, n % 5)`: `(0, 0) => "FizzBuzz".to_string()`, `(0, _) => "Fizz".to_string()`, `(_, 0) => "Buzz".to_string()`, `_ => n.to_string()`.'
    ],
    solution: `fn fizzbuzz(n: u32) -> String {
    match (n % 3, n % 5) {
        (0, 0) => String::from("FizzBuzz"),
        (0, _) => String::from("Fizz"),
        (_, 0) => String::from("Buzz"),
        _ => n.to_string(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fizzbuzz() {
        assert_eq!(fizzbuzz(1), "1");
        assert_eq!(fizzbuzz(3), "Fizz");
        assert_eq!(fizzbuzz(5), "Buzz");
        assert_eq!(fizzbuzz(15), "FizzBuzz");
        assert_eq!(fizzbuzz(22), "22");
    }
}
`
  },
  {
    id: 'daily-palindrome',
    title: 'Alphanumeric Palindrome',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Return `true` if `s` reads the same forwards and backwards, ignoring case and non-alphanumeric chars.',
    instructions: 'Filter `s.chars()` with `.filter(|c| c.is_alphanumeric())`, lowercase, and compare against its reverse.',
    starterCode: `fn is_palindrome(s: &str) -> bool {
    // TODO: Ignore case and punctuation
    let _ = s;
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_palindrome() {
        assert!(is_palindrome("racecar"));
        assert!(is_palindrome("A man, a plan, a canal: Panama"));
        assert!(!is_palindrome("rust"));
        assert!(is_palindrome(""));
    }
}
`,
    hints: [
      'Collect cleaned chars: `let cleaned: Vec<char> = s.chars().filter(|c| c.is_alphanumeric()).flat_map(|c| c.to_lowercase()).collect();`.',
      'Compare `cleaned.iter().eq(cleaned.iter().rev())`.'
    ],
    solution: `fn is_palindrome(s: &str) -> bool {
    let cleaned: Vec<char> = s
        .chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect();
    cleaned.iter().eq(cleaned.iter().rev())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_palindrome() {
        assert!(is_palindrome("racecar"));
        assert!(is_palindrome("A man, a plan, a canal: Panama"));
        assert!(!is_palindrome("rust"));
        assert!(is_palindrome(""));
    }
}
`
  },
  {
    id: 'daily-reverse-words',
    title: 'Reverse Word Order',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Reverse the order of words in a sentence, collapsing extra whitespace.',
    instructions: 'Use `split_whitespace().rev()` and join with a single space.',
    starterCode: `fn reverse_words(s: &str) -> String {
    // TODO
    let _ = s;
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_reverse_words() {
        assert_eq!(reverse_words("hello world rust"), "rust world hello");
        assert_eq!(reverse_words("  spaced   out  "), "out spaced");
        assert_eq!(reverse_words(""), "");
    }
}
`,
    hints: [
      'Collect `s.split_whitespace().rev().collect::<Vec<&str>>().join(" ")`.'
    ],
    solution: `fn reverse_words(s: &str) -> String {
    s.split_whitespace()
        .rev()
        .collect::<Vec<&str>>()
        .join(" ")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_reverse_words() {
        assert_eq!(reverse_words("hello world rust"), "rust world hello");
        assert_eq!(reverse_words("  spaced   out  "), "out spaced");
        assert_eq!(reverse_words(""), "");
    }
}
`
  },
  {
    id: 'daily-vowel-count',
    title: 'Count ASCII Vowels',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Count the number of ASCII vowels (a, e, i, o, u — case-insensitive) in a string slice.',
    instructions: 'Use `chars()`, `to_ascii_lowercase()`, and `matches!`.',
    starterCode: `fn count_vowels(s: &str) -> usize {
    // TODO
    let _ = s;
    0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_vowels() {
        assert_eq!(count_vowels("LearnRust"), 3);
        assert_eq!(count_vowels("AEIOU"), 5);
        assert_eq!(count_vowels("rhythm"), 0);
    }
}
`,
    hints: [
      '`s.chars().filter(|c| matches!(c.to_ascii_lowercase(), \'a\' | \'e\' | \'i\' | \'o\' | \'u\')).count()`.'
    ],
    solution: `fn count_vowels(s: &str) -> usize {
    s.chars()
        .filter(|c| matches!(c.to_ascii_lowercase(), 'a' | 'e' | 'i' | 'o' | 'u'))
        .count()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_vowels() {
        assert_eq!(count_vowels("LearnRust"), 3);
        assert_eq!(count_vowels("AEIOU"), 5);
        assert_eq!(count_vowels("rhythm"), 0);
    }
}
`
  },
  {
    id: 'daily-anagram',
    title: 'Anagram Checker',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Return `true` if `a` and `b` are anagrams (same letters with same counts, ignoring case and spaces).',
    instructions: 'Sort the lowercased non-whitespace chars of each string and compare.',
    starterCode: `fn are_anagrams(a: &str, b: &str) -> bool {
    // TODO
    let _ = (a, b);
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_anagrams() {
        assert!(are_anagrams("listen", "silent"));
        assert!(are_anagrams("Dormitory", "Dirty room"));
        assert!(!are_anagrams("rust", "trust"));
    }
}
`,
    hints: [
      'Write a small helper that filters `c.is_alphanumeric()`, lowercases, collects into `Vec<char>`, and calls `.sort_unstable()`.'
    ],
    solution: `fn normalize(s: &str) -> Vec<char> {
    let mut chars: Vec<char> = s
        .chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect();
    chars.sort_unstable();
    chars
}

fn are_anagrams(a: &str, b: &str) -> bool {
    normalize(a) == normalize(b)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_anagrams() {
        assert!(are_anagrams("listen", "silent"));
        assert!(are_anagrams("Dormitory", "Dirty room"));
        assert!(!are_anagrams("rust", "trust"));
    }
}
`
  },
  {
    id: 'daily-sum-digits',
    title: 'Digital Root',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Repeatedly sum the base-10 digits of `n` until a single digit (0–9) remains.',
    instructions: 'Loop while `n >= 10`, replacing `n` with the sum of its digits.',
    starterCode: `fn digital_root(mut n: u64) -> u64 {
    // TODO
    n
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_digital_root() {
        assert_eq!(digital_root(0), 0);
        assert_eq!(digital_root(9), 9);
        assert_eq!(digital_root(16), 7);
        assert_eq!(digital_root(942), 6);
        assert_eq!(digital_root(493193), 2);
    }
}
`,
    hints: [
      'Inside `while n >= 10`, sum `n % 10` while dividing `n /= 10`.'
    ],
    solution: `fn digital_root(mut n: u64) -> u64 {
    while n >= 10 {
        let mut sum = 0;
        while n > 0 {
            sum += n % 10;
            n /= 10;
        }
        n = sum;
    }
    n
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_digital_root() {
        assert_eq!(digital_root(0), 0);
        assert_eq!(digital_root(9), 9);
        assert_eq!(digital_root(16), 7);
        assert_eq!(digital_root(942), 6);
        assert_eq!(digital_root(493193), 2);
    }
}
`
  },
  {
    id: 'daily-dedup-sorted',
    title: 'Unique Sorted Numbers',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Return a sorted `Vec<i32>` containing each distinct number from `nums` once.',
    instructions: 'Clone to a `Vec`, call `.sort_unstable()`, then `.dedup()`.',
    starterCode: `fn unique_sorted(nums: &[i32]) -> Vec<i32> {
    // TODO
    let _ = nums;
    vec![]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_unique_sorted() {
        assert_eq!(unique_sorted(&[3, 1, 2, 1, 3, 0]), vec![0, 1, 2, 3]);
        assert_eq!(unique_sorted(&[]), vec![]);
    }
}
`,
    hints: [
      '`let mut out = nums.to_vec(); out.sort_unstable(); out.dedup(); out`'
    ],
    solution: `fn unique_sorted(nums: &[i32]) -> Vec<i32> {
    let mut out = nums.to_vec();
    out.sort_unstable();
    out.dedup();
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_unique_sorted() {
        assert_eq!(unique_sorted(&[3, 1, 2, 1, 3, 0]), vec![0, 1, 2, 3]);
        assert_eq!(unique_sorted(&[]), vec![]);
    }
}
`
  },
  {
    id: 'daily-balanced-parens',
    title: 'Balanced Parentheses',
    difficulty: 'Medium',
    mode: 'test',
    prompt: 'Return `true` if `()`, `[]`, and `{}` brackets are properly nested and balanced.',
    instructions: 'Use a `Vec<char>` as a stack; ignore non-bracket characters.',
    starterCode: `fn is_balanced(s: &str) -> bool {
    // TODO
    let _ = s;
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_balanced() {
        assert!(is_balanced("([{}])"));
        assert!(is_balanced("fn main() { let v = [1, 2]; }"));
        assert!(!is_balanced("([)]"));
        assert!(!is_balanced("((("));
        assert!(!is_balanced(")"));
    }
}
`,
    hints: [
      'Push opening brackets onto a `Vec<char>`. On closing brackets, check `stack.pop()` matches the expected opener.'
    ],
    solution: `fn is_balanced(s: &str) -> bool {
    let mut stack = Vec::new();
    for ch in s.chars() {
        match ch {
            '(' | '[' | '{' => stack.push(ch),
            ')' => if stack.pop() != Some('(') { return false; },
            ']' => if stack.pop() != Some('[') { return false; },
            '}' => if stack.pop() != Some('{') { return false; },
            _ => {}
        }
    }
    stack.is_empty()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_balanced() {
        assert!(is_balanced("([{}])"));
        assert!(is_balanced("fn main() { let v = [1, 2]; }"));
        assert!(!is_balanced("([)]"));
        assert!(!is_balanced("((("));
        assert!(!is_balanced(")"));
    }
}
`
  },
  {
    id: 'daily-two-sum',
    title: 'Two Sum Indices',
    difficulty: 'Medium',
    mode: 'test',
    prompt: 'Find two distinct indices `(i, j)` with `i < j` such that `nums[i] + nums[j] == target`.',
    instructions: 'Use a `HashMap<i32, usize>` for O(n) lookup and return `Option<(usize, usize)>`.',
    starterCode: `use std::collections::HashMap;

fn two_sum(nums: &[i32], target: i32) -> Option<(usize, usize)> {
    // TODO
    let _ = (nums, target, HashMap::<i32, usize>::new());
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_two_sum() {
        assert_eq!(two_sum(&[2, 7, 11, 15], 9), Some((0, 1)));
        assert_eq!(two_sum(&[3, 2, 4], 6), Some((1, 2)));
        assert_eq!(two_sum(&[1, 2, 3], 10), None);
    }
}
`,
    hints: [
      'For each `(idx, &val)`, look up `let need = target - val;` in `seen` before inserting `(val, idx)`.'
    ],
    solution: `use std::collections::HashMap;

fn two_sum(nums: &[i32], target: i32) -> Option<(usize, usize)> {
    let mut seen = HashMap::new();
    for (i, &val) in nums.iter().enumerate() {
        let need = target - val;
        if let Some(&j) = seen.get(&need) {
            return Some((j, i));
        }
        seen.insert(val, i);
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_two_sum() {
        assert_eq!(two_sum(&[2, 7, 11, 15], 9), Some((0, 1)));
        assert_eq!(two_sum(&[3, 2, 4], 6), Some((1, 2)));
        assert_eq!(two_sum(&[1, 2, 3], 10), None);
    }
}
`
  },
  {
    id: 'daily-rle',
    title: 'Run-Length Encoding',
    difficulty: 'Medium',
    mode: 'test',
    prompt: 'Compress consecutive identical characters as `<char><count>`, e.g. `"aaabbc"` -> `"a3b2c1"`.',
    instructions: 'Return an empty `String` for empty input.',
    starterCode: `fn rle_encode(s: &str) -> String {
    // TODO
    let _ = s;
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rle() {
        assert_eq!(rle_encode("aaabbc"), "a3b2c1");
        assert_eq!(rle_encode("abcd"), "a1b1c1d1");
        assert_eq!(rle_encode(""), "");
    }
}
`,
    hints: [
      'Track `current: char` and `count: usize`, pushing `format!("{current}{count}")` whenever the character changes and once at the end.'
    ],
    solution: `fn rle_encode(s: &str) -> String {
    let mut chars = s.chars();
    let Some(mut current) = chars.next() else {
        return String::new();
    };
    let mut count = 1usize;
    let mut out = String::new();
    for ch in chars {
        if ch == current {
            count += 1;
        } else {
            out.push(current);
            out.push_str(&count.to_string());
            current = ch;
            count = 1;
        }
    }
    out.push(current);
    out.push_str(&count.to_string());
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rle() {
        assert_eq!(rle_encode("aaabbc"), "a3b2c1");
        assert_eq!(rle_encode("abcd"), "a1b1c1d1");
        assert_eq!(rle_encode(""), "");
    }
}
`
  },
  {
    id: 'daily-prime',
    title: 'Prime Number Check',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Return `true` if `n` is prime (only divisible by 1 and itself).',
    instructions: 'Numbers `< 2` are not prime. Check divisors up to `sqrt(n)`.',
    starterCode: `fn is_prime(n: u64) -> bool {
    // TODO
    let _ = n;
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_prime() {
        assert!(!is_prime(0));
        assert!(!is_prime(1));
        assert!(is_prime(2));
        assert!(is_prime(17));
        assert!(!is_prime(18));
        assert!(is_prime(97));
    }
}
`,
    hints: [
      'Loop `let mut d = 2;` while `d * d <= n`, returning `false` if `n % d == 0`.'
    ],
    solution: `fn is_prime(n: u64) -> bool {
    if n < 2 {
        return false;
    }
    let mut d = 2;
    while d * d <= n {
        if n % d == 0 {
            return false;
        }
        d += 1;
    }
    true
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_prime() {
        assert!(!is_prime(0));
        assert!(!is_prime(1));
        assert!(is_prime(2));
        assert!(is_prime(17));
        assert!(!is_prime(18));
        assert!(is_prime(97));
    }
}
`
  },
  {
    id: 'daily-flatten',
    title: 'Chunk a Slice',
    difficulty: 'Easy',
    mode: 'test',
    prompt: 'Split a slice into owned chunks of length `size` (last chunk may be shorter).',
    instructions: 'Return empty `Vec` if `size == 0` or `nums` is empty.',
    starterCode: `fn chunk_slice(nums: &[i32], size: usize) -> Vec<Vec<i32>> {
    // TODO
    let _ = (nums, size);
    vec![]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_chunk() {
        assert_eq!(chunk_slice(&[1, 2, 3, 4, 5], 2), vec![vec![1, 2], vec![3, 4], vec![5]]);
        assert_eq!(chunk_slice(&[1, 2], 0), Vec::<Vec<i32>>::new());
        assert_eq!(chunk_slice(&[], 3), Vec::<Vec<i32>>::new());
    }
}
`,
    hints: [
      'Handle `if size == 0 { return vec![]; }`, then use `nums.chunks(size).map(|c| c.to_vec()).collect()`.'
    ],
    solution: `fn chunk_slice(nums: &[i32], size: usize) -> Vec<Vec<i32>> {
    if size == 0 {
        return vec![];
    }
    nums.chunks(size).map(|c| c.to_vec()).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_chunk() {
        assert_eq!(chunk_slice(&[1, 2, 3, 4, 5], 2), vec![vec![1, 2], vec![3, 4], vec![5]]);
        assert_eq!(chunk_slice(&[1, 2], 0), Vec::<Vec<i32>>::new());
        assert_eq!(chunk_slice(&[], 3), Vec::<Vec<i32>>::new());
    }
}
`
  },
  {
    id: 'daily-title-case',
    title: 'Snake Case to Camel',
    difficulty: 'Medium',
    mode: 'test',
    prompt: 'Convert `snake_case` identifiers into `camelCase` (e.g. `"hello_rust_world"` -> `"helloRustWorld"`).',
    instructions: 'Split on `_`, lowercase the first non-empty word, and capitalize the first letter of subsequent words.',
    starterCode: `fn snake_to_camel(s: &str) -> String {
    // TODO
    let _ = s;
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_camel() {
        assert_eq!(snake_to_camel("hello_rust_world"), "helloRustWorld");
        assert_eq!(snake_to_camel("simple"), "simple");
        assert_eq!(snake_to_camel("MAX_SIZE"), "maxSize");
    }
}
`,
    hints: [
      'Split on `\'_\'`, skip empty parts, lowercase the first part, and uppercase only the first `char` of each remaining part.'
    ],
    solution: `fn snake_to_camel(s: &str) -> String {
    let mut out = String::new();
    for (idx, part) in s.split('_').filter(|p| !p.is_empty()).enumerate() {
        let lower = part.to_lowercase();
        if idx == 0 {
            out.push_str(&lower);
        } else {
            let mut chars = lower.chars();
            if let Some(first) = chars.next() {
                for up in first.to_uppercase() {
                    out.push(up);
                }
                out.push_str(chars.as_str());
            }
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_camel() {
        assert_eq!(snake_to_camel("hello_rust_world"), "helloRustWorld");
        assert_eq!(snake_to_camel("simple"), "simple");
        assert_eq!(snake_to_camel("MAX_SIZE"), "maxSize");
    }
}
`
  },
  {
    id: 'daily-max-subarray',
    title: 'Maximum Subarray Sum',
    difficulty: 'Medium',
    mode: 'test',
    prompt: 'Return the largest contiguous subarray sum (Kadane’s algorithm), or `None` if `nums` is empty.',
    instructions: 'Track `current` and `best`, starting both at `nums[0]`.',
    starterCode: `fn max_subarray_sum(nums: &[i32]) -> Option<i32> {
    // TODO
    let _ = nums;
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_kadane() {
        assert_eq!(max_subarray_sum(&[-2, 1, -3, 4, -1, 2, 1, -5, 4]), Some(6));
        assert_eq!(max_subarray_sum(&[-5, -2, -8]), Some(-2));
        assert_eq!(max_subarray_sum(&[]), None);
    }
}
`,
    hints: [
      'For each `&x` in `&nums[1..]`: `current = x.max(current + x); best = best.max(current);`.'
    ],
    solution: `fn max_subarray_sum(nums: &[i32]) -> Option<i32> {
    let (&first, rest) = nums.split_first()?;
    let mut current = first;
    let mut best = first;
    for &x in rest {
        current = x.max(current + x);
        best = best.max(current);
    }
    Some(best)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_kadane() {
        assert_eq!(max_subarray_sum(&[-2, 1, -3, 4, -1, 2, 1, -5, 4]), Some(6));
        assert_eq!(max_subarray_sum(&[-5, -2, -8]), Some(-2));
        assert_eq!(max_subarray_sum(&[]), None);
    }
}
`
  }
];
