/**
 * Add solution-shaped starter code for every problem × every language.
 * Each starter includes input parsing but leaves the solution empty.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('../src/models/problem');

/* ═══════════════════════════════════════════════════════════════
   STARTER CODE PER PROBLEM, PER LANGUAGE
   Each starter handles the input parsing for that specific problem.
   ═══════════════════════════════════════════════════════════════ */

const STARTERS = {

  'Two Sum': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target; cin >> target;

    // Your solution here — print two indices separated by space

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);
    int nums[10000];
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    int target; scanf("%d", &target);

    // Your solution here — printf two indices separated by space

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();

        // Your solution here — print two indices separated by space
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const nums = lines[1].split(" ").map(Number);
    const target = parseInt(lines[2]);

    // Your solution here — console.log two indices separated by space
});`,
    'Python': `n = int(input())
nums = list(map(int, input().split()))
target = int(input())

# Your solution here — print two indices separated by space`,
    'Go': `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    reader := bufio.NewReader(os.Stdin)
    var n int
    fmt.Fscan(reader, &n)
    nums := make([]int, n)
    for i := 0; i < n; i++ {
        fmt.Fscan(reader, &nums[i])
    }
    var target int
    fmt.Fscan(reader, &target)

    // Your solution here — fmt.Println two indices separated by space
    _ = nums
    _ = target
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = it.next().unwrap().parse().unwrap();
    let nums: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();
    let target: i64 = it.next().unwrap().parse().unwrap();

    // Your solution here — println! two indices separated by space
    let _ = (nums, target);
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const n: number = parseInt(lines[0]);
    const nums: number[] = lines[1].split(" ").map(Number);
    const target: number = parseInt(lines[2]);

    // Your solution here — console.log two indices separated by space
});`
  },

  'Reverse Array': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    // Your solution here — print the reversed array

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);
    int arr[100000];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);

    // Your solution here — printf the reversed array

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        // Your solution here — print the reversed array
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    // Your solution here — console.log the reversed array
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

# Your solution here — print the reversed array`,
    'Go': `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    reader := bufio.NewReader(os.Stdin)
    var n int
    fmt.Fscan(reader, &n)
    arr := make([]int, n)
    for i := 0; i < n; i++ {
        fmt.Fscan(reader, &arr[i])
    }

    // Your solution here — fmt.Println the reversed array
    _ = arr
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = it.next().unwrap().parse().unwrap();
    let arr: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();

    // Your solution here — println! the reversed array
    let _ = arr;
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const n: number = parseInt(lines[0]);
    const arr: number[] = lines[1].split(" ").map(Number);

    // Your solution here — console.log the reversed array
});`
  },

  'Maximum Subarray Sum': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    // Your solution here — print the maximum subarray sum (Kadane's algorithm)

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);
    int arr[100000];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);

    // Your solution here — printf the maximum subarray sum

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        // Your solution here — print the maximum subarray sum
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    // Your solution here — console.log the maximum subarray sum
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

# Your solution here — print the maximum subarray sum`,
    'Go': `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    reader := bufio.NewReader(os.Stdin)
    var n int
    fmt.Fscan(reader, &n)
    arr := make([]int, n)
    for i := 0; i < n; i++ {
        fmt.Fscan(reader, &arr[i])
    }

    // Your solution here — fmt.Println the maximum subarray sum
    _ = arr
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = it.next().unwrap().parse().unwrap();
    let arr: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();

    // Your solution here — println! the maximum subarray sum
    let _ = arr;
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const n: number = parseInt(lines[0]);
    const arr: number[] = lines[1].split(" ").map(Number);

    // Your solution here — console.log the maximum subarray sum
});`
  },

  'Palindrome Check': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;

    // Your solution here — print "true" or "false"

    return 0;
}`,
    'C': `#include <stdio.h>
#include <string.h>

int main() {
    char s[100001];
    scanf("%s", s);

    // Your solution here — printf "true" or "false"

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next();

        // Your solution here — print "true" or "false"
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (s) => {

    // Your solution here — console.log "true" or "false"

});`,
    'Python': `s = input()

# Your solution here — print "true" or "false"`,
    'Go': `package main

import "fmt"

func main() {
    var s string
    fmt.Scan(&s)

    // Your solution here — fmt.Println "true" or "false"
    _ = s
}`,
    'Rust': `use std::io;

fn main() {
    let mut s = String::new();
    io::stdin().read_line(&mut s).unwrap();
    let s = s.trim();

    // Your solution here — println! "true" or "false"
    let _ = s;
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (s: string) => {

    // Your solution here — console.log "true" or "false"

});`
  },

  'Merge Two Sorted Arrays': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int m; cin >> m;
    vector<int> b(m);
    for (int i = 0; i < m; i++) cin >> b[i];

    // Your solution here — print the merged sorted array

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);
    int a[100000];
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int m; scanf("%d", &m);
    int b[100000];
    for (int i = 0; i < m; i++) scanf("%d", &b[i]);

    // Your solution here — printf the merged sorted array

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int m = sc.nextInt();
        int[] b = new int[m];
        for (int i = 0; i < m; i++) b[i] = sc.nextInt();

        // Your solution here — print the merged sorted array
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const a = lines[1].split(" ").map(Number);
    const m = parseInt(lines[2]);
    const b = lines[3].split(" ").map(Number);

    // Your solution here — console.log the merged sorted array
});`,
    'Python': `n = int(input())
a = list(map(int, input().split()))
m = int(input())
b = list(map(int, input().split()))

# Your solution here — print the merged sorted array`,
    'Go': `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    reader := bufio.NewReader(os.Stdin)
    var n int
    fmt.Fscan(reader, &n)
    a := make([]int, n)
    for i := 0; i < n; i++ { fmt.Fscan(reader, &a[i]) }
    var m int
    fmt.Fscan(reader, &m)
    b := make([]int, m)
    for i := 0; i < m; i++ { fmt.Fscan(reader, &b[i]) }

    // Your solution here — fmt.Println the merged sorted array
    _, _ = a, b
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = it.next().unwrap().parse().unwrap();
    let a: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();
    let m: usize = it.next().unwrap().parse().unwrap();
    let b: Vec<i64> = (0..m).map(|_| it.next().unwrap().parse().unwrap()).collect();

    // Your solution here — println! the merged sorted array
    let _ = (a, b);
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const n: number = parseInt(lines[0]);
    const a: number[] = lines[1].split(" ").map(Number);
    const m: number = parseInt(lines[2]);
    const b: number[] = lines[3].split(" ").map(Number);

    // Your solution here — console.log the merged sorted array
});`
  },

  'Climbing Stairs': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;

    // Your solution here — print the number of distinct ways

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);

    // Your solution here — printf the number of distinct ways

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        // Your solution here — print the number of distinct ways
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l) => {
    const n = parseInt(l);

    // Your solution here — console.log the number of distinct ways
});`,
    'Python': `n = int(input())

# Your solution here — print the number of distinct ways`,
    'Go': `package main

import "fmt"

func main() {
    var n int
    fmt.Scan(&n)

    // Your solution here — fmt.Println the number of distinct ways
    _ = n
}`,
    'Rust': `use std::io;

fn main() {
    let mut s = String::new();
    io::stdin().read_line(&mut s).unwrap();
    let n: u64 = s.trim().parse().unwrap();

    // Your solution here — println! the number of distinct ways
    let _ = n;
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l: string) => {
    const n: number = parseInt(l);

    // Your solution here — console.log the number of distinct ways
});`
  },

  'Fibonacci Number': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;

    // Your solution here — print F(n)

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);

    // Your solution here — printf F(n)

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        // Your solution here — print F(n)
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l) => {
    const n = parseInt(l);

    // Your solution here — console.log F(n)
});`,
    'Python': `n = int(input())

# Your solution here — print F(n)`,
    'Go': `package main

import "fmt"

func main() {
    var n int
    fmt.Scan(&n)

    // Your solution here — fmt.Println F(n)
    _ = n
}`,
    'Rust': `use std::io;

fn main() {
    let mut s = String::new();
    io::stdin().read_line(&mut s).unwrap();
    let n: u64 = s.trim().parse().unwrap();

    // Your solution here — println! F(n)
    let _ = n;
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l: string) => {
    const n: number = parseInt(l);

    // Your solution here — console.log F(n)
});`
  },

  'Longest Common Subsequence': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s1, s2;
    cin >> s1 >> s2;

    // Your solution here — print the length of the LCS

    return 0;
}`,
    'C': `#include <stdio.h>
#include <string.h>

int main() {
    char s1[1001], s2[1001];
    scanf("%s %s", s1, s2);

    // Your solution here — printf the length of the LCS

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s1 = sc.next();
        String s2 = sc.next();

        // Your solution here — print the length of the LCS
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const s1 = lines[0];
    const s2 = lines[1];

    // Your solution here — console.log the length of the LCS
});`,
    'Python': `s1 = input()
s2 = input()

# Your solution here — print the length of the LCS`,
    'Go': `package main

import "fmt"

func main() {
    var s1, s2 string
    fmt.Scan(&s1)
    fmt.Scan(&s2)

    // Your solution here — fmt.Println the length of the LCS
    _, _ = s1, s2
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let s1: &str = it.next().unwrap();
    let s2: &str = it.next().unwrap();

    // Your solution here — println! the length of the LCS
    let _ = (s1, s2);
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const s1: string = lines[0];
    const s2: string = lines[1];

    // Your solution here — console.log the length of the LCS
});`
  },

  'Sort an Array': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    // Your solution here — print the sorted array

    return 0;
}`,
    'C': `#include <stdio.h>
#include <stdlib.h>

int main() {
    int n; scanf("%d", &n);
    int arr[100000];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);

    // Your solution here — printf the sorted array

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        // Your solution here — print the sorted array
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    // Your solution here — console.log the sorted array
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

# Your solution here — print the sorted array`,
    'Go': `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    reader := bufio.NewReader(os.Stdin)
    var n int
    fmt.Fscan(reader, &n)
    arr := make([]int, n)
    for i := 0; i < n; i++ { fmt.Fscan(reader, &arr[i]) }

    // Your solution here — fmt.Println the sorted array
    _ = arr
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = it.next().unwrap().parse().unwrap();
    let arr: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();

    // Your solution here — println! the sorted array
    let _ = arr;
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const n: number = parseInt(lines[0]);
    const arr: number[] = lines[1].split(" ").map(Number);

    // Your solution here — console.log the sorted array
});`
  },

  'Container With Most Water': {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];

    // Your solution here — print the maximum area (two-pointer technique)

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);
    int height[100000];
    for (int i = 0; i < n; i++) scanf("%d", &height[i]);

    // Your solution here — printf the maximum area

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] height = new int[n];
        for (int i = 0; i < n; i++) height[i] = sc.nextInt();

        // Your solution here — print the maximum area
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const height = lines[1].split(" ").map(Number);

    // Your solution here — console.log the maximum area
});`,
    'Python': `n = int(input())
height = list(map(int, input().split()))

# Your solution here — print the maximum area`,
    'Go': `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    reader := bufio.NewReader(os.Stdin)
    var n int
    fmt.Fscan(reader, &n)
    height := make([]int, n)
    for i := 0; i < n; i++ { fmt.Fscan(reader, &height[i]) }

    // Your solution here — fmt.Println the maximum area
    _ = height
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = it.next().unwrap().parse().unwrap();
    let height: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();

    // Your solution here — println! the maximum area
    let _ = height;
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const n: number = parseInt(lines[0]);
    const height: number[] = lines[1].split(" ").map(Number);

    // Your solution here — console.log the maximum area
});`
  }

};

/* ═══════════════════════════════════════════════════════════════
   MAIN
   ═══════════════════════════════════════════════════════════════ */

async function main() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.DB_CONNECT_STRING);
  console.log('Connected.\n');

  for (const [title, langs] of Object.entries(STARTERS)) {
    const problem = await Problem.findOne({ title });
    if (!problem) {
      console.log(`  ⏭ Not found: ${title}`);
      continue;
    }

    // Replace startCode entirely with problem-specific starters
    problem.startCode = Object.entries(langs).map(([language, initialCode]) => ({
      language, initialCode
    }));

    await problem.save();
    console.log(`  ✓ Updated: ${title} (${Object.keys(langs).length} languages)`);
  }

  console.log('\nDone!');
  await mongoose.disconnect();
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
